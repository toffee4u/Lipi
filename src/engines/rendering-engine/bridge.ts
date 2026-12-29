/**
 * Lipi Unified Rendering Engine Bridge
 * Connects Lipi's reactive document store to its ES module
 * handwriting, math AST, sketch, diagram, spatial layout, and physical paper engines —
 * plus Lipi's non-destructive correction layer, JSON diagram renderer, and freehand vector strokes!
 */

import rough from 'roughjs';
import { getStroke } from 'perfect-freehand';
import { HI_DPI, INK_PROFILES } from '../../core/config.js';
import { noise } from '../../core/noise.js';
import { setHandSeed, setInkKey } from '../../core/state.js';
import { drawHandwrittenWord } from '../../render/glyph.js';
import {
  drawEnvironmentalBackdrop,
  drawPaperBackground,
  drawColumnDividers,
  applyLocalNotebookSurfaceEffects,
  applySharedSceneLighting,
  applyCameraPostProcess,
} from '../../render/paper.js';
import {
  A4_CONSTANTS,
  applyCombinedSurfaceDeformation,
  computeNotebookQuad,
  computeWritableClipPolygon,
  drawNotebookGeometryShadows,
  drawProjectedQuadImage,
  drawStackedPagesAndCover,
  getBgMaterial,
  resolveCornerKey,
} from '../paper-engine/a4Pipeline';
import { parseLatexToAST } from '../../render/math/parser.js';
import { measureMathAST } from '../../render/math/measure.js';
import { renderMathAST } from '../../render/math/renderer.js';
import { renderHandSketchedDiagram, parseDiagramSpec } from '../../render/diagrams/index.js';
import { estimateGraphHeight } from '../../render/diagrams/graph.js';
import { measureSketch } from '../../render/sketch/engine.js';
import { PAGE_PRESETS, parsePageDirective, SpatialExclusionManager, resolveDiagramWidth } from '../../render/spatialLayout.js';
import { clearGlyphAtlasCache } from '../../render/glyph.js';
import { getPaperPreset } from '../paper-engine/presets.js';
import { drawCorrectionEffect, selectAutoCorrectionStyle } from '../correction-engine/index.js';
import { renderDiagramToCanvas } from '../diagram-engine/jsonRenderer';
import type { LipiDocument, LipiCanvasObject } from '../../schemas/documentSchema';

// Ensure global rough is available for diagram sub-modules.
if (typeof window !== 'undefined' && !(window as unknown as { rough?: unknown }).rough) {
  (window as unknown as { rough: unknown }).rough = rough;
}

function collapseSketchBlocks(text: string): string {
  const lines = String(text ?? '').split('\n');
  const out: string[] = [];
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    const match = line.match(/^(\s*)\[sketch:\s*(.*)$/i);
    if (!match) {
      out.push(line);
      continue;
    }
    let body = match[2];
    if (body.trimEnd().endsWith(']')) {
      body = body.trimEnd().slice(0, -1);
    } else {
      const chunks = [body];
      let closing = -1;
      for (let j = i + 1; j < lines.length; j++) {
        const next = lines[j].trimEnd();
        if (next.endsWith(']')) {
          chunks.push(next.slice(0, -1));
          closing = j;
          break;
        }
        chunks.push(lines[j]);
      }
      if (closing === -1) {
        out.push(line);
        continue;
      }
      body = chunks.join('\n');
      i = closing;
    }
    out.push(`${match[1]}[DIAGRAM: sketch | body=${encodeURIComponent(body)}]`);
  }
  return out.join('\n');
}

function collapseDisplayMathBlocks(text: string): string {
  const lines = String(text ?? '').split('\n');
  const out: string[] = [];
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    if (line.trim() === '$$') {
      const chunks: string[] = [];
      let closing = -1;
      for (let j = i + 1; j < lines.length; j++) {
        const next = lines[j];
        if (next.trim().endsWith('$$')) {
          chunks.push(next.slice(0, next.lastIndexOf('$$')));
          closing = j;
          break;
        }
        chunks.push(next);
      }
      if (closing !== -1) {
        out.push(`$$ ${chunks.join(' ').trim()} $$`);
        i = closing;
        continue;
      }
    }
    out.push(line);
  }
  return out.join('\n');
}

function extractPageDirective(rawText: string) {
  const lines = String(rawText ?? '').split('\n');
  const kept: string[] = [];
  let cfg: Record<string, unknown> | null = null;
  for (const line of lines) {
    if (!cfg) {
      const parsed = parsePageDirective(line);
      if (parsed) {
        cfg = parsed;
        continue;
      }
    }
    kept.push(line);
  }
  return { cfg, text: kept.join('\n') };
}

function estimateDiagramHeight(specStr: string, fontFamily: string, availWidth: number): number {
  const { diagType, params: rawParams } = parseDiagramSpec(specStr);
  const params = rawParams as Record<string, string>;
  if (diagType === 'sketch') return Math.max(110, measureSketch(params.body || '', availWidth, fontFamily).height + 24);
  if (diagType === 'bitfield' || params.fields || params.bits) return 118;
  if (diagType === 'kmap' || params.ones) return 224;
  if (diagType === 'grid' || diagType === 'table') {
    if (params.cells) return params.pointers ? 124 : 88;
    const rows = (params.rows || '').split(';').filter(Boolean).length;
    return Math.max(96, (rows + 1) * 34 + 28);
  }
  if (diagType === 'tree') return 180;
  if (diagType === 'graph') return estimateGraphHeight(params, availWidth);
  if (diagType === 'list' || params.list) return 76;
  if (diagType === 'svg') return (parseFloat(params.height) || 195) + 24;
  if (diagType === 'schematic' || diagType === 'circuit' || diagType === 'flipflop' || diagType === 'dfa') return 200;
  if (diagType === 'canvas2d' || diagType === 'plot' || diagType === 'geometry') return 210;
  return 175;
}

export interface RenderedPageResult {
  pageIndex: number;
  width: number;
  height: number;
  framePad: number;
  canvas: HTMLCanvasElement;
  notebookQuad?: ReturnType<typeof computeNotebookQuad>;
  writableRect?: { left: number; top: number; right: number; bottom: number };
  contentBottomY?: number;
}

export interface RenderDocumentOutput {
  pages: RenderedPageResult[];
  pageCount: number;
  glyphCount: number;
  wordCount: number;
  elapsedMs: number;
  warnings: string[];
}

function drawFreehandObject(ctx: CanvasRenderingContext2D, obj: LipiCanvasObject) {
  if (!obj.points || obj.points.length < 2) return;
  const strokePts = getStroke(
    obj.points.map((p) => [p.x, p.y, p.pressure ?? 0.5]),
    {
      size: Math.max(1.5, obj.strokeWidth || 3),
      thinning: 0.45,
      smoothing: 0.6,
      streamline: 0.55,
      simulatePressure: obj.points.every((p) => p.pressure === undefined),
    }
  );
  if (strokePts.length < 2) return;
  ctx.save();
  ctx.globalAlpha = obj.opacity ?? 0.92;
  ctx.fillStyle = obj.color || '#1b3b8c';
  ctx.beginPath();
  ctx.moveTo(strokePts[0][0], strokePts[0][1]);
  for (let i = 1; i < strokePts.length; i++) {
    ctx.lineTo(strokePts[i][0], strokePts[i][1]);
  }
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

export function clearRenderCaches() {
  clearGlyphAtlasCache();
}

export function renderLipiCanvasObject(
  ctx: CanvasRenderingContext2D,
  obj: LipiCanvasObject,
  fallbackFont: string,
  fallbackInk: string,
  imageCache?: Map<string, HTMLImageElement>,
  paperBg = '#fcfaf2'
) {
  if (!obj.visible) return;
  ctx.save();
  ctx.globalAlpha = obj.opacity ?? 1;
  const cx = obj.x + obj.width / 2;
  const cy = obj.y + obj.height / 2;
  if (obj.rotation) {
    ctx.translate(cx, cy);
    ctx.rotate((obj.rotation * Math.PI) / 180);
    ctx.translate(-cx, -cy);
  }

  switch (obj.type) {
    case 'text':
    case 'heading': {
      const fs = obj.fontSize || (obj.type === 'heading' ? 30 : 22);
      ctx.fillStyle = obj.color || fallbackInk;
      ctx.font = `${obj.type === 'heading' ? '600' : '400'} ${fs}px "${obj.fontFamily || fallbackFont}", "Kalam", sans-serif`;
      const lines = (obj.content || '').split('\n');
      lines.forEach((ln, i) => ctx.fillText(ln, obj.x + 6, obj.y + fs + i * fs * 1.32));
      break;
    }
    case 'equation': {
      try {
        const ast = parseLatexToAST(obj.latex || obj.content || '');
        const rc = rough.canvas(ctx.canvas);
        renderMathAST(ctx, rc, ast, obj.x + 8, obj.y + obj.height * 0.58, obj.fontSize || 24, { count: 5000 }, {
          fontFamily: obj.fontFamily || fallbackFont,
          inkKey: 'ballpoint_blue',
          customInkColor: obj.color || fallbackInk,
          glyphWarp: 0.35,
          baselineDrift: 0.2,
          pressureVar: 0.4,
          slantAngle: -2,
          diagRoughness: 0.4,
          diagBowing: 0.4,
          singlePassStroke: true,
        });
      } catch {
        ctx.fillStyle = obj.color || fallbackInk;
        ctx.font = '16px "JetBrains Mono", monospace';
        ctx.fillText(obj.latex || obj.content || '', obj.x + 6, obj.y + 24);
      }
      break;
    }
    case 'diagram': {
      if (obj.diagram) {
        ctx.save();
        ctx.fillStyle = paperBg;
        ctx.fillRect(obj.x, obj.y, obj.width, obj.height);
        ctx.restore();
        renderDiagramToCanvas(ctx, obj.diagram, obj.x, obj.y, obj.width, obj.height, {
          fontFamily: fallbackFont,
          strokeColor: fallbackInk,
          forceDocumentStyle: true,
        });
      }
      break;
    }
    case 'shape': {
      const rc = rough.canvas(ctx.canvas);
      const ro = { stroke: obj.color || fallbackInk, strokeWidth: obj.strokeWidth || 2, roughness: 0.55, seed: obj.zIndex * 19 + 7, fill: obj.fillColor, disableMultiStroke: true };
      if (obj.shapeKind === 'circle') rc.ellipse(cx, cy, obj.width, obj.height, ro);
      else if (obj.shapeKind === 'line') rc.line(obj.x, obj.y, obj.x + obj.width, obj.y + obj.height, ro);
      else if (obj.shapeKind === 'arrow') {
        rc.line(obj.x, obj.y, obj.x + obj.width, obj.y + obj.height, ro);
        const ang = Math.atan2(obj.height, obj.width);
        ctx.strokeStyle = obj.color || fallbackInk;
        ctx.lineWidth = obj.strokeWidth || 2;
        ctx.beginPath();
        ctx.moveTo(obj.x + obj.width, obj.y + obj.height);
        ctx.lineTo(obj.x + obj.width - 12 * Math.cos(ang - 0.45), obj.y + obj.height - 12 * Math.sin(ang - 0.45));
        ctx.moveTo(obj.x + obj.width, obj.y + obj.height);
        ctx.lineTo(obj.x + obj.width - 12 * Math.cos(ang + 0.45), obj.y + obj.height - 12 * Math.sin(ang + 0.45));
        ctx.stroke();
      } else {
        rc.rectangle(obj.x, obj.y, obj.width, obj.height, ro);
      }
      break;
    }
    case 'highlight': {
      ctx.fillStyle = obj.color || '#d4b44a';
      ctx.globalAlpha = obj.opacity ?? 0.32;
      ctx.fillRect(obj.x, obj.y, obj.width, obj.height);
      break;
    }
    case 'freehand': {
      drawFreehandObject(ctx, obj);
      break;
    }
    case 'image': {
      if (obj.imageSrc) {
        const cached = imageCache?.get(obj.imageSrc);
        if (cached && cached.complete) {
          ctx.drawImage(cached, obj.x, obj.y, obj.width, obj.height);
        } else {
          const img = new Image();
          img.src = obj.imageSrc;
          if (imageCache) imageCache.set(obj.imageSrc, img);
          if (img.complete) ctx.drawImage(img, obj.x, obj.y, obj.width, obj.height);
        }
      }
      break;
    }
    default:
      break;
  }

  ctx.restore();
}

export function renderLipiDocument(
  doc: LipiDocument,
  opts: {
    uiTheme?: 'dark' | 'light';
    inspectVariance?: boolean;
    performanceMode?: boolean;
    existingCanvases?: HTMLCanvasElement[];
    imageCache?: Map<string, HTMLImageElement>;
    customPaperImage?: HTMLImageElement | null;
    customBgImage?: HTMLImageElement | null;
    compareRawPaper?: boolean;
    cleanPrintable?: boolean;
    exportDpi?: number; // overrides HI_DPI for exact 300/600 DPI A4 exports
    forceRealisticEffects?: boolean;
    renderObjects?: boolean;
  } = {}
): RenderDocumentOutput {
  const t0 = performance.now();
  const warnings: string[] = [];

  setHandSeed(doc.handwriting.seed);
  setInkKey(doc.ink.profileKey);
  noise.setSeed(doc.handwriting.seed);

  const paperPreset = getPaperPreset(doc.paper.presetId);
  const { cfg: pageCfg, text: docText } = extractPageDirective(doc.source);

  const basePresetId = (pageCfg?.preset as string) || doc.paper.sizeId || 'a4';
  let preset = { ...((PAGE_PRESETS as Record<string, typeof PAGE_PRESETS.a4>)[basePresetId] || PAGE_PRESETS.a4) };
  if (doc.paper.orientation === 'landscape' && preset.width < preset.height && basePresetId !== 'a3-landscape' && basePresetId !== 'chart-xl') {
    preset = { ...preset, width: preset.height, height: preset.width };
  }
  if (doc.paper.sizeId === 'custom' && doc.paper.customWidthMm && doc.paper.customHeightMm) {
    preset.width = Math.round((doc.paper.customWidthMm / 25.4) * 96);
    preset.height = Math.round((doc.paper.customHeightMm / 25.4) * 96);
  }
  if (pageCfg?.cols) preset.cols = Math.max(1, Math.min(6, Number(pageCfg.cols)));

  const W = preset.width;
  const H = preset.height;
  const cols = Math.max(1, Number(preset.cols) || 1);
  // Support exact physical DPI scale for 300/600 DPI A4 exports (2480×3508 / 4961×7016)
  const isA4Portrait = (basePresetId === 'a4' || basePresetId === 'a4-2col') && W < H;
  let dpr = opts.performanceMode ? 1 : HI_DPI;
  let outPxW = Math.round(W * dpr);
  let outPxH = Math.round(H * dpr);
  if (opts.exportDpi && opts.exportDpi >= 150) {
    if (isA4Portrait) {
      outPxW = Math.round((A4_CONSTANTS.WIDTH_MM / 25.4) * opts.exportDpi);
      outPxH = Math.round((A4_CONSTANTS.HEIGHT_MM / 25.4) * opts.exportDpi);
      dpr = outPxW / W;
    } else {
      dpr = opts.exportDpi / 96;
      outPxW = Math.round(W * dpr);
      outPxH = Math.round(H * dpr);
    }
  }
  const isLinedPaper =
    paperPreset.pattern === 'ruled' ||
    paperPreset.pattern === 'cornell' ||
    paperPreset.pattern === 'exam' ||
    paperPreset.pattern === 'assignment' ||
    paperPreset.pattern === 'double_line' ||
    paperPreset.pattern === 'four_line' ||
    doc.paper.presetId === 'white_ruled_photo' ||
    doc.paper.presetId === 'notebook_register_photo' ||
    doc.paper.presetId === 'math_graph_photo';
  const baselineOffset = isLinedPaper ? -2.5 : 0;

  const lineSpacing = doc.paper.lineSpacing || paperPreset.lineSpacing || 34;
  const topMargin = doc.paper.marginTop ?? paperPreset.marginTop ?? preset.marginTop;
  const bottomLimitY = H - (doc.paper.marginBottom ?? paperPreset.marginBottom ?? preset.marginBottom);
  const baseFontSize = doc.handwriting.fontFamily === 'Caveat' ? (isLinedPaper ? 26 : 27) : 23;

  const baseInk = (INK_PROFILES as Record<string, typeof INK_PROFILES.ballpoint_blue>)[doc.ink.profileKey] || INK_PROFILES.ballpoint_blue;
  const renderOpts = {
    fontFamily: doc.handwriting.fontFamily,
    fontWeight: doc.handwriting.fontWeight || '400',
    symbolFontFamily: doc.handwriting.symbolFontFamily || 'GFS Neohellenic Math',
    useSymbolPairing: doc.handwriting.useSymbolPairing !== false,
    glyphWarp: doc.handwriting.glyphWarp,
    baselineDrift: doc.handwriting.baselineDrift,
    pressureVar: doc.handwriting.pressureVar,
    slantAngle: doc.handwriting.slantAngle,
    slantVar: doc.handwriting.slantVar,
    charSizeVar: doc.handwriting.charSizeVar,
    letterRotation: doc.handwriting.letterRotation,
    wordRotation: doc.handwriting.wordRotation,
    charSpacing: doc.handwriting.charSpacing,
    wordSpacing: doc.handwriting.wordSpacing,
    lineDrift: doc.handwriting.lineDrift,
    opacityVar: doc.handwriting.opacityVar,
    writingRhythm: doc.handwriting.writingRhythm,
    writingSpeed: doc.handwriting.writingSpeed,
    imperfectionIntensity: doc.handwriting.imperfectionIntensity,
    enableLigatures: doc.handwriting.enableLigatures,
    preserveCursive: doc.handwriting.preserveCursive,
    // Strictly one handwriting font per document (paired with one symbol font for symbols only).
    sameFontAllographs: true,
    diagRoughness: 0.55,
    diagBowing: 0.58,
    singlePassStroke: true,
    paperStyle: doc.paper.presetId,
    paperCustom: {
      bgColor: doc.paper.bgColor,
      lineColor: doc.paper.lineColor,
      marginColor: doc.paper.marginColor,
      lineThickness: doc.paper.lineThickness,
      lineSpacing,
      gridSpacing: doc.paper.gridSpacing,
      dotSpacing: doc.paper.dotSpacing,
      marginLeft: doc.paper.marginLeft,
      marginRight: doc.paper.marginRight,
      marginTop: topMargin,
      marginBottom: doc.paper.marginBottom,
      headerText: doc.paper.headerText,
      footerText: doc.paper.footerText,
    },
    paperEffects: doc.paperEffects,
    paperGrain: Number(doc.paperEffects.grain ?? 0),
    camShadow: Number(doc.paperEffects.illuminationVar ?? 0),
    pageTilt: Number(doc.paperEffects.pageCurvature ?? 0),
    inkKey: doc.ink.profileKey,
    ink: baseInk,
    customInkColor: doc.ink.customColor || baseInk.color,
    inkOpacity: doc.ink.opacity,
    strokeThickness: doc.ink.thickness,
    inkGrain: doc.ink.grain,
    inkFeathering: doc.ink.feathering,
    inkBleeding: doc.ink.bleeding,
    handSeed: doc.handwriting.seed,
    inspectVariance: Boolean(opts.inspectVariance),
    uiTheme: opts.uiTheme || 'dark',
    customPaperImage: opts.customPaperImage || null,
    customBgImage: opts.customBgImage || null,
    compareRawPaper: Boolean(opts.compareRawPaper),
    cleanPrintable: Boolean(opts.cleanPrintable),
    transparentEdges: Boolean(doc.paperEffects?.bgFrameEnabled && !opts.cleanPrintable && !opts.compareRawPaper),
    _forceRealistic: Boolean(opts.forceRealisticEffects),
  };

  // Gently dampen vertical bounce on ruled/lined/grid sheets so handwriting sits cleanly on each rule.
  const wordRenderOpts = isLinedPaper
    ? {
        ...renderOpts,
        baselineDrift: Math.min(0.18, (doc.handwriting.baselineDrift || 0) * 0.22),
        lineDrift: Math.min(0.12, (doc.handwriting.lineDrift || 0) * 0.14),
      }
    : renderOpts;

  const marginLeft = doc.paper.marginLeft ?? (paperPreset.marginLeft && cols === 1 ? paperPreset.marginLeft : preset.marginLeft);
  const marginRight = doc.paper.marginRight ?? (paperPreset.marginRight && cols === 1 ? paperPreset.marginRight : preset.marginRight);
  const colGap = preset.colGap || 26;

  const columnBounds = (colIdx: number) => {
    const usableW = Math.max(120, W - marginLeft - marginRight);
    const colW = (usableW - (cols - 1) * colGap) / cols;
    const left = marginLeft + colIdx * (colW + colGap);
    return { left, right: left + colW, width: colW };
  };

  // MANDATORY A4: Output canvas dimensions STAY IDENTICAL whether background is ON or OFF!
  const modeB = Boolean(doc.paperEffects?.bgFrameEnabled && !opts.cleanPrintable && !opts.compareRawPaper);
  const frameType = String(doc.paperEffects?.bgFrameType || 'indian_bed');
  const bgMaterial = getBgMaterial(frameType);
  const totalW = W;
  const totalH = H;
  const framePad = 0;

  const surfaces: Array<{
    outCanvas: HTMLCanvasElement;
    outCtx: CanvasRenderingContext2D;
    notebookCanvas: HTMLCanvasElement;
    notebookCtx: CanvasRenderingContext2D;
    canvas: HTMLCanvasElement; // inkCanvas
    ctx: CanvasRenderingContext2D; // inkCtx
    rc: ReturnType<typeof rough.canvas>;
    quad: ReturnType<typeof computeNotebookQuad>;
  }> = [];

  const createSurface = (pageIdx: number) => {
    const outCanvas = opts.existingCanvases?.[pageIdx] || document.createElement('canvas');
    if (outCanvas.width !== outPxW || outCanvas.height !== outPxH) {
      outCanvas.width = outPxW;
      outCanvas.height = outPxH;
    }
    const outCtx = outCanvas.getContext('2d')!;

    // Separate high-res A4 notebook canvas (paper + ruling + strictly clipped ink + folds)
    const notebookCanvas = document.createElement('canvas');
    notebookCanvas.width = outPxW;
    notebookCanvas.height = outPxH;
    const notebookCtx = notebookCanvas.getContext('2d')!;
    notebookCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
    notebookCtx.clearRect(0, 0, W, H);
    drawPaperBackground(notebookCtx, W, H, lineSpacing, topMargin, marginLeft, renderOpts, pageIdx);
    drawColumnDividers(notebookCtx, W, H, { cols, marginLeft, marginRight, colGap, marginTop: topMargin, marginBottom: H - bottomLimitY });

    // Separate transparent ink layer (enables multiply fiber absorption + real previous-page bleed-through)
    const inkCanvas = document.createElement('canvas');
    inkCanvas.width = outPxW;
    inkCanvas.height = outPxH;
    const ctx = inkCanvas.getContext('2d')!;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, W, H);

    // Compute safe transformed quad inside A4 frame (all 4 corners strictly visible!)
    const eff = doc.paperEffects || {};
    const pageSeed = Number(eff.placementSeed ?? doc.handwriting.seed) + (eff.lockSceneAcrossPages ? 0 : pageIdx * 1009);
    const quad = computeNotebookQuad(W, H, {
      bgFrameEnabled: modeB,
      cleanPrintable: Boolean(opts.cleanPrintable),
      bgVisibility: Number(eff.bgVisibility ?? 0.03),
      notebookScale: Number(eff.notebookScale ?? 0) > 0 ? Number(eff.notebookScale) : undefined,
      rotationDeg: Number(eff.rotationDeg ?? 0),
      offsetX: Number(eff.offsetX ?? 0),
      offsetY: Number(eff.offsetY ?? 0),
      perspective: Number(eff.cameraPerspective ?? 0.03),
      randomizationIntensity: Number(eff.randomizationIntensity ?? 0.65),
      placementLocked: Boolean(eff.placementLocked),
      placementSeed: pageSeed,
    });

    const rc = rough.canvas(inkCanvas);
    const s = { outCanvas, outCtx, notebookCanvas, notebookCtx, canvas: inkCanvas, ctx, rc, quad };
    surfaces.push(s);
    return s;
  };

  const rawText = collapseDisplayMathBlocks(collapseSketchBlocks(docText));
  const rawLines = rawText.split('\n');
  const charCounterRef = { count: 1 };
  let wordCount = 0;

  let curPageIdx = 0;
  let curColIdx = 0;
  let curLineIdx = 0;
  let pendingShelfBottom: number | null = null;
  let surface = createSurface(curPageIdx);

  const makeSpatialManager = (colIdx: number) => {
    const b = columnBounds(colIdx);
    return new SpatialExclusionManager({
      colLeft: b.left,
      colRight: b.right,
      pageTop: topMargin,
      pageBottom: bottomLimitY,
      minTextWidth: Math.min(145, Math.max(92, b.width * 0.32)),
    });
  };
  let spatialMgr = makeSpatialManager(0);
  const contentBottoms: number[] = [];
  const markContentBottom = (pageIdx: number, y: number) => {
    contentBottoms[pageIdx] = Math.max(contentBottoms[pageIdx] || 0, Math.round(y));
  };
  const getBaselineY = (lineIdx: number) => topMargin + lineIdx * lineSpacing + baselineOffset;

  const advanceToNextColumn = () => {
    if (curColIdx + 1 < cols) {
      curColIdx++;
      curLineIdx = 0;
      pendingShelfBottom = null;
      spatialMgr = makeSpatialManager(curColIdx);
      return true;
    }
    return false;
  };

  const advanceToNextPage = () => {
    curPageIdx++;
    curColIdx = 0;
    curLineIdx = 0;
    pendingShelfBottom = null;
    surface = createSurface(curPageIdx);
    spatialMgr = makeSpatialManager(0);
  };

  const ensureVerticalSpace = (requiredPx: number) => {
    if (getBaselineY(curLineIdx) + requiredPx <= bottomLimitY) return;
    if (advanceToNextColumn()) return;
    advanceToNextPage();
  };

  const getTextSlot = () => {
    if (pendingShelfBottom != null) {
      const targetLine = Math.ceil((pendingShelfBottom + 4 - topMargin) / lineSpacing);
      if (targetLine > curLineIdx) curLineIdx = targetLine;
      pendingShelfBottom = null;
      spatialMgr.lastRowShelf = null;
    }
    let guard = 0;
    while (guard++ < 40) {
      const bandTop = getBaselineY(curLineIdx) - lineSpacing * 0.72;
      if (bandTop > bottomLimitY - lineSpacing * 0.5) {
        if (advanceToNextColumn()) continue;
        advanceToNextPage();
        continue;
      }
      const slot = spatialMgr.resolveTextLineSlot(bandTop, lineSpacing);
      const delta = Math.ceil((slot.y - bandTop) / lineSpacing);
      if (delta > 0) {
        curLineIdx += delta;
        continue;
      }
      return slot;
    }
    const b = columnBounds(curColIdx);
    return { x1: b.left, x2: b.right, width: b.width };
  };

  // Manual corrections map (by lowercase target word)
  const manualCorr = new Map(
    (doc.corrections?.manual || []).map((c) => [c.targetText.toLowerCase().trim(), c])
  );

  for (let l = 0; l < rawLines.length; l++) {
    let line = rawLines[l].trimEnd();

    if (/^(--+PAGE--+|\[\s*PAGE\s*BREAK\s*\])$/i.test(line.trim())) {
      advanceToNextPage();
      continue;
    }

    if (line.trim() === '') {
      if (getBaselineY(curLineIdx + 1) > bottomLimitY) {
        if (!advanceToNextColumn()) advanceToNextPage();
      } else {
        curLineIdx++;
      }
      continue;
    }

    const diagMatch = line.trim().match(/^\[DIAGRAM:\s*(.+)\]$/i);
    if (diagMatch) {
      const spec = diagMatch[1];
      const parsed = parseDiagramSpec(spec);
      const parsedParams = parsed.params as Record<string, unknown>;
      const layout = (parsedParams.layout as { place?: string; scale?: number; pad?: number }) || { place: 'auto', scale: 1, pad: 12 };
      const colB = columnBounds(curColIdx);
      let naturalW = colB.width;
      if (parsed.diagType === 'sketch') {
        naturalW = Math.max(100, measureSketch(String(parsedParams.body || ''), colB.width, renderOpts.fontFamily).width);
      } else {
        const expW = parseFloat(String(parsedParams.width || parsedParams.w || ''));
        if (Number.isFinite(expW) && expW > 0) naturalW = Math.min(colB.width, expW);
      }
      const drawW = resolveDiagramWidth({ naturalW, colWidth: colB.width, layout, scale: Number(layout.scale || 1) });
      let naturalH = estimateDiagramHeight(spec, renderOpts.fontFamily, drawW);
      if (parsed.diagType === 'sketch') {
        naturalH = Math.max(60, measureSketch(String(parsedParams.body || ''), drawW, renderOpts.fontFamily).height);
      }
      const pad = Number(layout.pad ?? 12);
      const topY = getBaselineY(curLineIdx) - lineSpacing * 0.62;
      if (layout.place !== 'xy' && topY + naturalH + pad > bottomLimitY && !spatialMgr.lastRowShelf) {
        if (!advanceToNextColumn()) advanceToNextPage();
      }
      const placed = spatialMgr.placeDiagram({
        naturalW: parsed.diagType !== 'sketch' ? Math.min(naturalW, columnBounds(curColIdx).width) : naturalW,
        naturalH,
        cursorY: getBaselineY(curLineIdx) - lineSpacing * 0.62,
        layout,
      }) as { x: number; y: number; w: number; h: number; obstacle?: { h: number }; isRowShelf?: boolean; isFloating?: boolean; shelfBottom?: number };
      try {
        const usedH = renderHandSketchedDiagram(surface.ctx, surface.rc, spec, placed.x, placed.y, placed.w, charCounterRef, renderOpts);
        if (placed.obstacle) placed.obstacle.h = Math.max(placed.obstacle.h, usedH);
        markContentBottom(curPageIdx, placed.y + Math.max(usedH, placed.h) + pad);
        if (placed.isRowShelf) {
          pendingShelfBottom = Math.max(pendingShelfBottom || 0, placed.shelfBottom || placed.y + usedH + pad);
        } else if (!placed.isFloating) {
          curLineIdx = Math.max(curLineIdx + 1, Math.ceil((placed.y + Math.max(usedH, placed.h) + pad - topMargin) / lineSpacing));
        }
      } catch (err) {
        warnings.push(`Diagram on line ${l + 1} failed to render: ${(err as Error).message}`);
      }
      continue;
    }

    const displayMathMatch = line.trim().match(/^\$\$(.+)\$\$$/);
    if (displayMathMatch) {
      try {
        const ast = parseLatexToAST(displayMathMatch[1].trim());
        const rawFs = baseFontSize * 1.04;
        const mRaw = measureMathAST(ast, rawFs, lineSpacing);
        ensureVerticalSpace(mRaw.height + 18);
        const slot = getTextSlot();
        const availW = slot.width - 24;
        const mScale = mRaw.width > availW ? Math.max(0.58, availW / Math.max(1, mRaw.width)) : 1.0;
        const effFs = rawFs * mScale;
        const m = mScale < 1 ? measureMathAST(ast, effFs, lineSpacing) : mRaw;
        curLineIdx += m.linesAbove;
        renderMathAST(surface.ctx, surface.rc, ast, slot.x1 + Math.max(12, (slot.width - m.width) * 0.24), getBaselineY(curLineIdx), effFs, charCounterRef, wordRenderOpts);
        markContentBottom(curPageIdx, getBaselineY(curLineIdx + m.linesBelow) + 12);
        curLineIdx += m.linesBelow;
      } catch (err) {
        warnings.push(`Math equation on line ${l + 1} could not parse: ${(err as Error).message}`);
      }
      continue;
    }

    let lineFontSize = baseFontSize;
    let underlineHeading = false;
    const headingMatch = line.match(/^(#{1,6})\s+(.*)$/);
    if (headingMatch) {
      const level = headingMatch[1].length;
      line = headingMatch[2];
      lineFontSize = baseFontSize * (level === 1 ? 1.18 : level === 2 ? 1.10 : 1.05);
      underlineHeading = true;
      ensureVerticalSpace(lineSpacing * (level === 1 ? 2 : 1.4));
    } else {
      ensureVerticalSpace(lineSpacing);
    }

    const textSlot = getTextSlot();
    let lineLeft = textSlot.x1;
    let lineRight = textSlot.x2;
    const normalized = line
      .replace(/~~([^~]+)~~/g, (_, inner: string) => `~~${inner.trim().replace(/\s+/g, '\u00A0')}~~`)
      .replace(/([(\[{])(\$[^$]+\$)/g, '$1 $2')
      .replace(/(\$[^$]+\$)([)\]},.;:!])/g, '$1 $2');
    const tokens = normalized.match(/(~~[^~]+~~|\$[^$]+\$|\S+)/g) || [];
    const startJitter = (noise.hash(curLineIdx * 31.7 + doc.handwriting.seed) - 0.3) * (isLinedPaper ? 2.5 : 8) * doc.handwriting.baselineDrift;
    let curX = Math.max(lineLeft + (isLinedPaper ? 8 : 10), lineLeft + 10 + startJitter);

    for (let t = 0; t < tokens.length; t++) {
      const tok = tokens[t];
      const slopeScale = isLinedPaper ? 0.1 : 1.0;
      const lineSlopeY = ((curX - lineLeft) / Math.max(1, lineRight - lineLeft)) * 4.2 * slopeScale * (noise.hash(curLineIdx * 11.3 + curPageIdx) - 0.42) * doc.handwriting.lineDrift;

      if (tok.startsWith('$') && tok.endsWith('$') && tok.length > 2) {
        try {
          const ast = parseLatexToAST(tok.slice(1, -1));
          const m = measureMathAST(ast, lineFontSize * 0.92, lineSpacing);
          if (curX + m.width > lineRight && curX > lineLeft + 30) {
            curLineIdx++;
            ensureVerticalSpace(m.height);
            const ns = getTextSlot();
            lineLeft = ns.x1; lineRight = ns.x2; curX = lineLeft + (isLinedPaper ? 8 : 12);
          }
          curX = renderMathAST(surface.ctx, surface.rc, ast, curX, getBaselineY(curLineIdx) + lineSlopeY, lineFontSize * 0.92, charCounterRef, wordRenderOpts);
          curX += lineFontSize * 0.32;
        } catch {
          curX += drawHandwrittenWord(surface.ctx, tok, curX, getBaselineY(curLineIdx) + lineSlopeY, lineFontSize, charCounterRef, wordRenderOpts, false);
        }
      } else {
        const isStruck = tok.startsWith('~~') && tok.endsWith('~~') && tok.length > 4;
        const cleanWord = (isStruck ? tok.slice(2, -2) : tok).replace(/\u00A0/g, ' ');
        const estW = cleanWord.length * lineFontSize * 0.46;
        if (curX + estW > lineRight && curX > lineLeft + 30) {
          curLineIdx++;
          ensureVerticalSpace(lineSpacing);
          const ns = getTextSlot();
          lineLeft = ns.x1; lineRight = ns.x2;
          curX = lineLeft + (isLinedPaper ? 8 : 12) + (noise.hash(curLineIdx * 19.3) - 0.5) * (isLinedPaper ? 2.5 : 6);
        }
        const wordStartX = curX;
        const wordY = getBaselineY(curLineIdx) + lineSlopeY;
        const wAdv = drawHandwrittenWord(surface.ctx, cleanWord, wordStartX, wordY, lineFontSize, charCounterRef, wordRenderOpts, isStruck);
        markContentBottom(curPageIdx, wordY + 12);
        wordCount++;

        // Non-destructive manual or auto correction overlay
        const strippedKey = cleanWord.toLowerCase().replace(/[.,;:!?()"']/g, '');
        const manual = manualCorr.get(strippedKey);
        if (manual) {
          drawCorrectionEffect(surface.ctx, {
            style: manual.style,
            x: wordStartX,
            y: wordY,
            width: wAdv,
            fontSize: lineFontSize,
            replacement: manual.replacement || '',
            intensity: manual.intensity ?? doc.corrections.strokeIntensity,
            inkColor: renderOpts.customInkColor,
            alpha: renderOpts.inkOpacity,
            seed: manual.seed ?? doc.corrections.seed + wordCount,
            fontFamily: renderOpts.fontFamily,
            drawTextFn: ((c: CanvasRenderingContext2D, txt: string, tx: number, ty: number, fs: number) =>
              drawHandwrittenWord(c, txt, tx, ty, fs, charCounterRef, renderOpts, false)) as unknown as null,
          });
        } else if (!isStruck && doc.corrections?.autoEnabled) {
          const auto = selectAutoCorrectionStyle(cleanWord, wordCount, doc.corrections);
          if (auto) {
            drawCorrectionEffect(surface.ctx, {
              style: auto.style,
              x: wordStartX,
              y: wordY,
              width: wAdv,
              fontSize: lineFontSize,
              intensity: doc.corrections.strokeIntensity,
              inkColor: renderOpts.customInkColor,
              alpha: renderOpts.inkOpacity,
              seed: auto.seed,
              fontFamily: renderOpts.fontFamily,
            });
          }
        }

        const spaceVar = 1.0 + (noise.hash(charCounterRef.count * 7.1) - 0.45) * 0.34 * doc.handwriting.glyphWarp;
        curX += wAdv + lineFontSize * 0.35 * spaceVar + (doc.handwriting.wordSpacing || 0) * 4;
      }
    }

    if (underlineHeading && surface.rc) {
      const yUnder = getBaselineY(curLineIdx) + (isLinedPaper ? 2.2 : 5);
      surface.rc.line(lineLeft + 8, yUnder, Math.min(lineRight, curX + 10), yUnder, {
        stroke: renderOpts.customInkColor,
        strokeWidth: 1.7,
        roughness: 0.36,
        disableMultiStroke: true,
        seed: charCounterRef.count++,
      });
    }
    curLineIdx++;
  }

  // Ensure manually added extra pages exist
  const declaredPages = Math.max(surfaces.length, doc.pages?.length || 1);
  while (surfaces.length < declaredPages) {
    createSurface(surfaces.length);
  }

  // Execute strict 12-layer A4 compositing pipeline per page
  const totalPages = surfaces.length;
  const eff = doc.paperEffects || {};
  const bleedOn = Boolean(!opts.cleanPrintable && eff.inkBleedThroughOn && Number(eff.inkBleedThrough || 0) > 0.01);
  const pressOn = Boolean(!opts.cleanPrintable && eff.penPressureImpressionsOn !== false && Number(eff.penPressureImpressions || 0) > 0.01);
  const absorbOn = eff.inkAbsorptionOn !== false;

  for (let idx = 0; idx < totalPages; idx++) {
    const s = surfaces[idx];
    const pageSeed = doc.handwriting.seed + idx * 1009;

    if (opts.renderObjects !== false && doc.objects?.length) {
      const pageObjs = doc.objects
        .filter((o) => o.pageIndex === idx)
        .sort((a, b) => a.zIndex - b.zIndex);
      for (const obj of pageObjs) {
        renderLipiCanvasObject(s.ctx, obj, renderOpts.fontFamily, renderOpts.customInkColor, opts.imageCache, doc.paper.bgColor || paperPreset.bg || '#f5f5f3');
      }
    }

    if (doc.paper.showPageNumbers && totalPages > 1) {
      drawHandwrittenWord(s.ctx, `Pg. ${idx + 1}/${totalPages}`, W - 118, 52, 17, { count: 9000 + idx * 37 }, renderOpts, false);
    }

    // Layer 07 — STRICT WRITABLE-AREA CLIPPING MASK (margins + binding clearance; corner fold removed)
    const foldOn = false;
    const foldSize = 0;
    const cornerKey = resolveCornerKey('top-right', pageSeed);
    const clipPoly = computeWritableClipPolygon(
      W,
      H,
      {
        left: Math.max(12, Math.min(marginLeft * 0.42, 48)),
        top: Math.max(16, Math.min(topMargin * 0.36, 40)),
        right: Math.max(12, Math.min(marginRight * 0.55, 28)),
        bottom: Math.max(14, Math.min((H - bottomLimitY) * 0.48, 30)),
      },
      foldOn ? { corner: cornerKey, size: foldSize } : null
    );

    // Layer 08 — Composite ink onto paper canvas inside strict clip mask + real previous-page bleed-through
    s.notebookCtx.save();
    s.notebookCtx.beginPath();
    clipPoly.forEach((pt, i) => (i === 0 ? s.notebookCtx.moveTo(pt.x, pt.y) : s.notebookCtx.lineTo(pt.x, pt.y)));
    s.notebookCtx.closePath();
    s.notebookCtx.clip();

    // Faint reverse-side bleed-through using ACTUAL previous page content (disabled by default!)
    if (bleedOn && idx > 0) {
      const prevInk = surfaces[idx - 1].canvas;
      s.notebookCtx.save();
      s.notebookCtx.globalAlpha = Math.min(0.08, Number(eff.inkBleedThrough) * 0.09);
      s.notebookCtx.translate(W, 0);
      s.notebookCtx.scale(-1, 1);
      s.notebookCtx.drawImage(prevInk, 0, 0, W, H);
      s.notebookCtx.restore();
    }

    // Subtle pen-pressure paper groove offset
    if (pressOn) {
      s.notebookCtx.save();
      s.notebookCtx.globalAlpha = Math.min(0.14, Number(eff.penPressureImpressions) * 0.24);
      s.notebookCtx.drawImage(s.canvas, 0.7, 0.9, W, H);
      s.notebookCtx.restore();
    }

    // Physical fiber absorption
    s.notebookCtx.save();
    if (absorbOn && !opts.compareRawPaper) {
      s.notebookCtx.globalCompositeOperation = 'multiply';
    }
    s.notebookCtx.drawImage(s.canvas, 0, 0, W, H);
    s.notebookCtx.restore();
    s.notebookCtx.restore();

    // Layer 09 — Combined surface deformation (gentle bending when floating on a surface; Mode A stays flush corner-to-corner)
    if (modeB && !opts.cleanPrintable && !opts.compareRawPaper) {
      applyCombinedSurfaceDeformation(s.notebookCanvas, eff, bgMaterial, pageSeed);
    }

    // Layer 10 — Local folds, wrinkles, edge curl, edge wear & transparent triangular corner cutout
    applyLocalNotebookSurfaceEffects(s.notebookCtx, W, H, renderOpts, idx);

    // Final A4 output composition (EXACTLY outPxW × outPxH!)
    s.outCtx.save();
    s.outCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
    s.outCtx.clearRect(0, 0, W, H);

    if (modeB) {
      // Layer 01 & 02 — Environmental background fills full A4 canvas
      drawEnvironmentalBackdrop(s.outCtx, W, H, frameType, pageSeed, renderOpts);
      // Layer 03 — Geometry-derived dynamic shadows from transformed notebook quad
      drawNotebookGeometryShadows(s.outCtx, s.quad.corners, W, H, eff, bgMaterial);
      // Layer 04 — Paper thickness stacked edges & optional cloth cover rim
      drawStackedPagesAndCover(
        s.outCtx,
        s.quad.corners,
        eff.paperThicknessOn !== false ? Number(eff.paperThickness ?? 0.20) : 0,
        Boolean(eff.showNotebookCover),
        s.quad.scale
      );
      // Layer 11 — Shared perspective/rotation projection of combined notebook canvas
      drawProjectedQuadImage(s.outCtx, s.notebookCanvas, s.quad.corners, 64);
    } else {
      // Mode A (Default) — Full 100% A4 notebook paper coverage
      s.outCtx.drawImage(s.notebookCanvas, 0, 0, W, H);
    }

    // Layer 12A — Shared scene lighting across notebook & background
    applySharedSceneLighting(s.outCtx, W, H, renderOpts);
    s.outCtx.restore();

    // Layer 12B — Real Camera Mode post-processing (preserves exact A4 output dimensions!)
    if (!opts.cleanPrintable && !opts.compareRawPaper && eff.cameraEnabled !== false) {
      applyCameraPostProcess(s.outCanvas, eff, pageSeed);
    }
  }

  return {
    pages: surfaces.map((s, idx) => ({
      pageIndex: idx,
      width: totalW,
      height: totalH,
      framePad,
      canvas: s.outCanvas,
      notebookQuad: s.quad,
      writableRect: {
        left: Math.max(12, Math.min(marginLeft * 0.42, 48)),
        top: Math.max(16, Math.min(topMargin * 0.36, 40)),
        right: W - Math.max(12, Math.min(marginRight * 0.55, 28)),
        bottom: H - Math.max(14, Math.min((H - bottomLimitY) * 0.48, 30)),
      },
      contentBottomY: contentBottoms[idx] || 0,
    })),
    pageCount: totalPages,
    glyphCount: charCounterRef.count - 1,
    wordCount,
    elapsedMs: Math.round(performance.now() - t0),
    warnings,
  };
}
