/**
 * Lipi Photorealistic A4 Notebook Paper, Environmental Backdrop, Local Folds,
 * Shared Lighting & Real Camera Mode Post-Processor (`src/render/paper.js`)
 *
 * Works tightly with `src/engines/paper-engine/a4Pipeline.ts` so:
 * - Paper texture, ruling, clipped ink, folds, and bending live on the notebook canvas.
 * - Environmental backgrounds render full-bleed inside the EXACT A4 canvas underneath.
 * - Shared lighting & Real Camera Mode affect both notebook and background consistently.
 */

import * as noiseMod from '../core/noise.js';
import {
  BACKGROUND_FRAME_PRESETS,
  DEFAULT_PAPER_EFFECTS,
  getPaperPreset,
} from '../engines/paper-engine/presets.js';
import { getTextureImage } from '../engines/paper-engine/textures.ts';
import {
  drawCutoutCornerFold,
  resolveCornerKey,
} from '../engines/paper-engine/a4Pipeline.ts';

export const PAGE_SEED_STRIDE = 1009;

function pageSeedFor(opts, pageIndex) {
  return (opts.handSeed || 4219) + pageIndex * PAGE_SEED_STRIDE;
}

function getNoiseHash(n, seed = 4219) {
  if (noiseMod.noise && typeof noiseMod.noise.hash === 'function') {
    return noiseMod.noise.hash(n + seed * 0.13);
  }
  const x = Math.sin(n * 12.9898 + seed * 78.233) * 43758.5453;
  return x - Math.floor(x);
}

function effVal(effects, valKey, toggleKey) {
  if (toggleKey && effects[toggleKey] === false) return 0;
  return Math.max(0, Number(effects[valKey] ?? 0));
}

function drawImageCover(ctx, img, x, y, w, h, seed = 0) {
  const iw = img.naturalWidth || img.width || 1;
  const ih = img.naturalHeight || img.height || 1;
  const scale = Math.max(w / iw, h / ih);
  const sw = w / scale;
  const sh = h / scale;
  const maxOx = Math.max(0, iw - sw);
  const maxOy = Math.max(0, ih - sh);
  const ox = maxOx * getNoiseHash(11, seed) * 0.35;
  const oy = maxOy * getNoiseHash(29, seed) * 0.35;
  ctx.drawImage(img, ox, oy, sw, sh, x, y, w, h);
}

let noiseTileCanvas = null;
function getNoiseTile() {
  if (typeof document === 'undefined') return null;
  if (noiseTileCanvas) return noiseTileCanvas;
  const c = document.createElement('canvas');
  c.width = 160;
  c.height = 160;
  const nctx = c.getContext('2d');
  const img = nctx.createImageData(160, 160);
  for (let i = 0; i < img.data.length; i += 4) {
    const v = 128 + Math.round(((Math.sin(i * 12.9898) * 43758.5453) % 1) * 42);
    img.data[i] = v;
    img.data[i + 1] = v;
    img.data[i + 2] = v + (i % 12 === 0 ? 4 : -2);
    img.data[i + 3] = 255;
  }
  nctx.putImageData(img, 0, 0);
  noiseTileCanvas = c;
  return c;
}

/**
 * Layer 01 & 02 — Draws the selected environmental background filling the ENTIRE A4 canvas,
 * with subtle depth-of-field softness and material-aware ambient vignette.
 */
export function drawEnvironmentalBackdrop(ctx, width, height, frameType = 'indian_bed', pageSeed = 4219, opts = {}) {
  const effects = { ...DEFAULT_PAPER_EFFECTS, ...(opts.paperEffects || {}) };
  ctx.save();

  const dof = Number(effects.depthOfField ?? 0);
  if (dof >= 0.04 && typeof ctx.filter === 'string') {
    ctx.filter = `blur(${(dof * 3.2).toFixed(2)}px)`;
  }

  let drawnPhoto = false;
  if (frameType === 'custom_bg' && opts.customBgImage && opts.customBgImage.complete) {
    try {
      drawImageCover(ctx, opts.customBgImage, -6, -6, width + 12, height + 12, pageSeed);
      drawnPhoto = true;
    } catch { /* fallback below */ }
  } else {
    const preset = BACKGROUND_FRAME_PRESETS.find((b) => b.id === frameType) || BACKGROUND_FRAME_PRESETS[0];
    if (preset?.textureUrl) {
      const img = getTextureImage(preset.textureUrl);
      if (img) {
        drawImageCover(ctx, img, -6, -6, width + 12, height + 12, pageSeed);
        drawnPhoto = true;
      }
    }
  }

  if (!drawnPhoto) {
    const preset = BACKGROUND_FRAME_PRESETS.find((b) => b.id === frameType);
    ctx.fillStyle = preset?.swatch || '#cdc9c0';
    ctx.fillRect(0, 0, width, height);
  }

  ctx.filter = 'none';

  // Subtle ambient vignette on outer table/bed edges so notebook dominates visually
  const outerVig = ctx.createRadialGradient(
    width * 0.5, height * 0.5, Math.min(width, height) * 0.36,
    width * 0.5, height * 0.5, Math.max(width, height) * 0.72
  );
  outerVig.addColorStop(0, 'rgba(0,0,0,0)');
  outerVig.addColorStop(1, 'rgba(18, 16, 14, 0.24)');
  ctx.fillStyle = outerVig;
  ctx.fillRect(0, 0, width, height);

  ctx.restore();
}

/**
 * Legacy helper alias kept for compatibility.
 */
export function drawSurfaceBorderFrame(ctx, totalW, totalH, _pad, frameType = 'indian_bed', pageSeed = 4219, opts = {}) {
  drawEnvironmentalBackdrop(ctx, totalW, totalH, frameType, pageSeed, opts);
}

/**
 * Layers 05 & 06 — Draws the physical A4 paper texture, grain, fibers, ruling, headers/footers & binding.
 */
export function drawPaperBackground(ctx, width, height, lineSpacing, topMargin, leftMargin, opts = {}, pageIndex = 0) {
  const pageSeed = pageSeedFor(opts, pageIndex);
  const preset = getPaperPreset(opts.paperStyle || 'classic_white_photo');
  const customPaper = opts.paperCustom || {};
  const effects = { ...DEFAULT_PAPER_EFFECTS, ...(opts.paperEffects || {}) };
  const isRaw = Boolean(opts.compareRawPaper);

  const bg = isRaw ? '#ffffff' : (customPaper.bgColor || preset.bg || '#f7f6f2');
  const lineColor = customPaper.lineColor || preset.lineColor || 'rgba(116, 169, 216, 0.52)';
  const marginColor = customPaper.marginColor || preset.marginColor || 'rgba(219, 105, 118, 0.58)';
  const lineWidth = Number(customPaper.lineThickness) > 0 ? Number(customPaper.lineThickness) : (preset.lineWidth || 1.0);
  const spacing = Number(customPaper.lineSpacing) > 10 ? Number(customPaper.lineSpacing) : (lineSpacing || preset.lineSpacing || 34);
  const gridStep = Number(customPaper.gridSpacing) > 6 ? Number(customPaper.gridSpacing) : (preset.gridSpacing || Math.max(12, spacing / 2));
  const dotStep = Number(customPaper.dotSpacing) > 6 ? Number(customPaper.dotSpacing) : gridStep;

  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, width, height);

  if (isRaw) return;

  if (preset.photoBacked && preset.textureUrl) {
    const img = getTextureImage(preset.textureUrl);
    if (img) {
      ctx.save();
      drawImageCover(ctx, img, 0, 0, width, height, pageSeed);
      if (customPaper.bgColor && customPaper.bgColor !== preset.bg) {
        ctx.globalCompositeOperation = 'multiply';
        ctx.globalAlpha = 0.45;
        ctx.fillStyle = customPaper.bgColor;
        ctx.fillRect(0, 0, width, height);
      }
      ctx.restore();
    }
  }

  if (opts.customPaperImage && typeof opts.customPaperImage === 'object') {
    try {
      ctx.save();
      drawImageCover(ctx, opts.customPaperImage, 0, 0, width, height, pageSeed);
      ctx.restore();
    } catch { /* ignore */ }
  }

  // Subtle aging / discoloration
  const discol = preset.vintageTone
    ? Math.max(0.26, effVal(effects, 'discoloration', 'discolorationOn'))
    : effVal(effects, 'discoloration', 'discolorationOn');
  if (discol > 0.02 && !opts.cleanPrintable) {
    ctx.save();
    const edgeGrad = ctx.createRadialGradient(
      width * 0.5, height * 0.48, Math.min(width, height) * 0.22,
      width * 0.5, height * 0.5, Math.max(width, height) * 0.74
    );
    edgeGrad.addColorStop(0, `rgba(210, 186, 138, ${Math.min(0.12, discol * 0.12)})`);
    edgeGrad.addColorStop(1, `rgba(148, 112, 68, ${Math.min(0.36, discol * 0.30)})`);
    ctx.fillStyle = edgeGrad;
    ctx.fillRect(0, 0, width, height);
    ctx.restore();
  }

  // Fine paper fibers & grain
  const grainAmt = opts.cleanPrintable ? 0 : effVal(effects, 'grain', 'grainOn');
  if ((grainAmt > 0.03 && !preset.photoBacked) || grainAmt > 0.22 || preset.heavyGrain || preset.fiberFlecks) {
    ctx.save();
    const effGrain = preset.heavyGrain ? Math.max(0.45, grainAmt) : grainAmt;
    const count = Math.round(280 + effGrain * 560);
    ctx.globalAlpha = Math.min(0.11, preset.photoBacked ? effGrain * 0.045 : effGrain * 0.075);
    ctx.fillStyle = preset.vintageTone ? '#5c4932' : '#4a4740';
    for (let i = 0; i < count; i++) {
      const rx = getNoiseHash(i * 19.1, pageSeed) * width;
      const ry = getNoiseHash(i * 37.7, pageSeed) * height;
      ctx.fillRect(rx, ry, 1 + getNoiseHash(i * 7.3, pageSeed) * 2.4, 1);
    }
    if (preset.fiberFlecks) {
      ctx.globalAlpha = 0.20;
      ctx.fillStyle = '#736652';
      for (let i = 0; i < 150; i++) {
        ctx.fillRect(getNoiseHash(i * 51.3, pageSeed + 9) * width, getNoiseHash(i * 23.9, pageSeed + 9) * height, 1.5 + getNoiseHash(i, pageSeed) * 3, 1.1);
      }
    }
    ctx.restore();
  }

  const pattern = preset.pattern || 'plain';
  const bottomStop = height - (customPaper.marginBottom ?? preset.marginBottom ?? 35);
  const mX = customPaper.marginLeft ?? leftMargin;

  // Procedural rulings ONLY for non-photo patterns
  if (pattern !== 'photo') {
    ctx.save();
    if (pattern === 'ruled' || pattern === 'cornell' || pattern === 'exam' || pattern === 'assignment') {
      ctx.strokeStyle = lineColor;
      ctx.lineWidth = lineWidth;
      for (let y = topMargin; y < bottomStop; y += spacing) {
        ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(width, y); ctx.stroke();
      }
      if (preset.header) {
        ctx.strokeStyle = lineColor;
        ctx.lineWidth = Math.max(1.2, lineWidth * 1.15);
        ctx.beginPath(); ctx.moveTo(0, topMargin - spacing); ctx.lineTo(width, topMargin - spacing);
        if (pattern === 'exam' || pattern === 'assignment') {
          ctx.moveTo(0, topMargin - spacing + 3.5); ctx.lineTo(width, topMargin - spacing + 3.5);
        }
        ctx.stroke();
      }
      if (pattern === 'exam' || pattern === 'assignment') {
        ctx.font = '500 11px Inter, sans-serif';
        ctx.fillStyle = 'rgba(84, 78, 72, 0.72)';
        const labelY = Math.max(28, topMargin - spacing - 14);
        ctx.fillText(pattern === 'exam' ? 'Name: ____________________   Roll No: __________   Date: _________' : 'Title: _____________________   Course: _________   Date: _________', Math.max(mX + 8, 96), labelY);
      }
      if ((preset.singleMargin || preset.doubleMargin || pattern === 'cornell') && marginColor !== 'transparent') {
        const ruleX = pattern === 'cornell' ? Math.max(198, Math.min(230, mX - 10)) : mX;
        ctx.strokeStyle = marginColor;
        ctx.lineWidth = 1.15;
        ctx.beginPath(); ctx.moveTo(ruleX, 0); ctx.lineTo(ruleX, height);
        if (preset.doubleMargin || (pattern === 'ruled' && opts.paperStyle === 'ruled_margin')) {
          ctx.moveTo(ruleX + 4, 0); ctx.lineTo(ruleX + 4, height);
        }
        ctx.stroke();
      }
      if (preset.rightMarginRule && marginColor !== 'transparent') {
        const rx = width - (customPaper.marginRight ?? preset.marginRight ?? 46);
        ctx.strokeStyle = marginColor; ctx.lineWidth = 1.05;
        ctx.beginPath(); ctx.moveTo(rx, 0); ctx.lineTo(rx, height); ctx.stroke();
      }
      if (pattern === 'cornell') {
        const sumY = height - Math.max(96, preset.marginBottom || 112);
        ctx.strokeStyle = marginColor; ctx.lineWidth = 1.25;
        ctx.beginPath(); ctx.moveTo(0, sumY); ctx.lineTo(width, sumY); ctx.stroke();
        ctx.fillStyle = 'rgba(130, 88, 96, 0.55)';
        ctx.font = '600 10px Inter, sans-serif';
        ctx.fillText('CUES', 24, topMargin - spacing + 18);
        ctx.fillText('SUMMARY', 24, sumY + 18);
      }
    } else if (pattern === 'double_line') {
      ctx.strokeStyle = lineColor; ctx.lineWidth = lineWidth;
      const inner = Math.max(9, spacing * 0.34);
      for (let y = topMargin; y < bottomStop; y += spacing) {
        ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(width, y); ctx.moveTo(0, y - inner); ctx.lineTo(width, y - inner); ctx.stroke();
      }
      if (marginColor !== 'transparent') {
        ctx.strokeStyle = marginColor;
        ctx.beginPath(); ctx.moveTo(mX, 0); ctx.lineTo(mX, height); ctx.stroke();
      }
    } else if (pattern === 'four_line') {
      const gap = Math.max(7, Math.min(11, spacing * 0.22));
      for (let y = topMargin; y < bottomStop; y += spacing) {
        ctx.strokeStyle = marginColor; ctx.lineWidth = 0.85;
        ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(width, y); ctx.moveTo(0, y - gap * 3); ctx.lineTo(width, y - gap * 3); ctx.stroke();
        ctx.strokeStyle = lineColor; ctx.lineWidth = 0.8;
        ctx.beginPath(); ctx.moveTo(0, y - gap); ctx.lineTo(width, y - gap); ctx.moveTo(0, y - gap * 2); ctx.lineTo(width, y - gap * 2); ctx.stroke();
      }
    } else if (pattern === 'grid' || pattern === 'engineering' || pattern === 'coordinate' || pattern === 'lab') {
      ctx.strokeStyle = lineColor; ctx.lineWidth = lineWidth;
      for (let y = topMargin - gridStep * 2; y < height; y += gridStep) { if (y >= 0) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(width, y); ctx.stroke(); } }
      for (let x = 0; x < width; x += gridStep) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, height); ctx.stroke(); }
      if (pattern === 'engineering' || pattern === 'coordinate' || pattern === 'lab') {
        ctx.strokeStyle = marginColor; ctx.lineWidth = lineWidth * 1.15;
        const major = gridStep * 5;
        for (let y = topMargin - gridStep * 2; y < height; y += major) { if (y >= 0) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(width, y); ctx.stroke(); } }
        for (let x = 0; x < width; x += major) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, height); ctx.stroke(); }
      }
      if (pattern === 'coordinate') {
        const cx = Math.round(width / 2 / gridStep) * gridStep;
        const cy = Math.round(height / 2 / gridStep) * gridStep;
        ctx.strokeStyle = 'rgba(54, 68, 96, 0.72)'; ctx.lineWidth = 1.6;
        ctx.beginPath(); ctx.moveTo(0, cy); ctx.lineTo(width, cy); ctx.moveTo(cx, 0); ctx.lineTo(cx, height); ctx.stroke();
      }
      if (pattern === 'lab') {
        ctx.strokeStyle = marginColor; ctx.lineWidth = 1.2;
        ctx.strokeRect(36, 30, width - 72, height - 68);
        ctx.fillStyle = 'rgba(72, 92, 84, 0.68)'; ctx.font = '600 10px Inter, sans-serif';
        ctx.fillText('EXPERIMENT / PROJECT:', 48, 52);
        ctx.fillText('DATE:', width - 210, 52);
        ctx.fillText('SIGNATURE: ____________________', width - 260, height - 44);
      }
    } else if (pattern === 'dot') {
      ctx.fillStyle = lineColor;
      const r = Math.max(0.85, lineWidth * 0.9);
      for (let y = Math.max(24, topMargin - dotStep); y < height - 24; y += dotStep) {
        for (let x = 28; x < width - 24; x += dotStep) { ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill(); }
      }
    } else if (pattern === 'isometric') {
      ctx.strokeStyle = lineColor; ctx.lineWidth = lineWidth;
      const dx = (gridStep * Math.sqrt(3)) / 2;
      for (let x = -height; x < width + height; x += dx) {
        ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x + height * Math.sqrt(3), height); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x - height * Math.sqrt(3), height); ctx.stroke();
      }
      for (let x = 0; x < width; x += dx) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, height); ctx.stroke(); }
    }
    ctx.restore();
  }

  if (customPaper.headerText) {
    ctx.fillStyle = 'rgba(78, 72, 68, 0.72)'; ctx.font = '500 12px Inter, sans-serif';
    ctx.fillText(customPaper.headerText, mX + 6, 36);
  }
  if (customPaper.footerText) {
    ctx.fillStyle = 'rgba(78, 72, 68, 0.65)'; ctx.font = '500 11px Inter, sans-serif';
    ctx.fillText(customPaper.footerText, mX + 6, height - 22);
  }

  const showHoles = (preset.holes && effects.mode !== 'clean_no_holes') || effects.punchedHoles > 0.2;
  if (showHoles) {
    const holeAlpha = effects.punchedHoles > 0 ? Math.min(1, effects.punchedHoles) : 0.92;
    for (const [hIdx, hy] of [130, height / 2, height - 130].entries()) {
      ctx.save();
      ctx.globalAlpha = holeAlpha;
      ctx.beginPath();
      ctx.arc(32, hy + (getNoiseHash(hIdx * 11, pageSeed) - 0.5) * 2.2, 11, 0, Math.PI * 2);
      ctx.fillStyle = opts.uiTheme === 'light' ? '#ddd8d2' : '#29292d';
      ctx.fill();
      ctx.strokeStyle = 'rgba(0,0,0,0.22)'; ctx.lineWidth = 1; ctx.stroke();
      ctx.restore();
    }
  }

  if (effects.spiralBinding > 0.08) {
    ctx.save();
    for (let i = 1; i < Math.floor(height / 36); i++) {
      const sy = i * 36;
      ctx.globalAlpha = Math.min(1, effects.spiralBinding * 0.95);
      ctx.fillStyle = '#333138';
      ctx.beginPath(); ctx.arc(24, sy, 6, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#5a5761'; ctx.lineWidth = 3.2;
      ctx.beginPath(); ctx.arc(8, sy, 18, -0.55, 0.55); ctx.stroke();
    }
    ctx.restore();
  }
}

export function drawColumnDividers(ctx, width, height, layout = {}) {
  const cols = Number(layout.cols || 1);
  if (cols < 2) return;
  const marginLeft = layout.marginLeft ?? 46;
  const marginRight = layout.marginRight ?? 36;
  const colGap = layout.colGap ?? 24;
  const marginTop = layout.marginTop ?? 76;
  const marginBottom = layout.marginBottom ?? 46;
  const usable = width - marginLeft - marginRight;
  const colW = (usable - (cols - 1) * colGap) / cols;

  ctx.save();
  ctx.strokeStyle = 'rgba(116, 169, 216, 0.34)';
  ctx.lineWidth = 1.1;
  ctx.setLineDash([7, 6]);
  for (let i = 1; i < cols; i++) {
    const x = marginLeft + i * (colW + colGap) - colGap * 0.5;
    ctx.beginPath(); ctx.moveTo(x, marginTop - 22); ctx.lineTo(x, height - marginBottom); ctx.stroke();
  }
  ctx.restore();
}

/**
 * Layer 10 — Applies LOCAL paper surface folds, wrinkles, binding shadow, edge curl,
 * edge imperfections, and triangular cutout corner fold strictly on the notebook canvas.
 */
export function applyLocalNotebookSurfaceEffects(ctx, width, height, opts = {}, pageIndex = 0) {
  if (opts.compareRawPaper || opts.cleanPrintable) return;
  const effects = { ...DEFAULT_PAPER_EFFECTS, ...(opts.paperEffects || {}) };
  const pageSeed = pageSeedFor(opts, pageIndex);
  const preset = getPaperPreset(opts.paperStyle || 'classic_white_photo');

  // Binding curvature inner shadow along left spine
  const bindingCurve = effVal(effects, 'pageCurvature', 'bindingCurvatureOn');
  if (bindingCurve > 0.03) {
    const span = 42 + bindingCurve * 44;
    const g = ctx.createLinearGradient(0, 0, span, 0);
    g.addColorStop(0, `rgba(24, 22, 20, ${0.24 * bindingCurve})`);
    g.addColorStop(0.45, `rgba(28, 25, 22, ${0.08 * bindingCurve})`);
    g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, span, height);
  }

  // Edge curl shading along outer edges
  const curl = effVal(effects, 'edgeCurl', 'edgeCurlOn');
  if (curl > 0.03) {
    const cr = ctx.createLinearGradient(width - 44, 0, width, 0);
    cr.addColorStop(0, 'rgba(0,0,0,0)');
    cr.addColorStop(0.6, `rgba(255,255,252,${curl * 0.16})`);
    cr.addColorStop(1, `rgba(36,32,26,${curl * 0.22})`);
    ctx.fillStyle = cr;
    ctx.fillRect(width - 44, 0, 44, height);

    const cb = ctx.createLinearGradient(0, height - 40, 0, height);
    cb.addColorStop(0, 'rgba(0,0,0,0)');
    cb.addColorStop(0.65, `rgba(255,255,252,${curl * 0.14})`);
    cb.addColorStop(1, `rgba(36,32,26,${curl * 0.20})`);
    ctx.fillStyle = cb;
    ctx.fillRect(0, height - 40, width, 40);
  }

  // Paper creases (horizontal / vertical / diagonal)
  const creaseAmt = effVal(effects, 'paperCrease', 'paperCreaseOn');
  const hFold = Math.max(effects.horizontalFold || 0, creaseAmt * 0.72);
  if (hFold > 0.04) {
    const fy = height * (0.48 + (getNoiseHash(3, pageSeed) - 0.5) * 0.04);
    const a = Math.min(0.34, hFold * 0.28);
    const g = ctx.createLinearGradient(0, fy - 14, 0, fy + 14);
    g.addColorStop(0, 'rgba(0,0,0,0)');
    g.addColorStop(0.45, `rgba(30,28,24,${a * 0.5})`);
    g.addColorStop(0.5, `rgba(255,255,252,${a * 0.7})`);
    g.addColorStop(0.55, `rgba(30,28,24,${a * 0.78})`);
    g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, fy - 14, width, 28);
  }
  const vFold = Math.max(effects.verticalFold || 0, creaseAmt * 0.45);
  if (vFold > 0.04) {
    const fx = width * 0.5;
    const a = Math.min(0.30, vFold * 0.26);
    const g = ctx.createLinearGradient(fx - 14, 0, fx + 14, 0);
    g.addColorStop(0, 'rgba(0,0,0,0)');
    g.addColorStop(0.46, `rgba(30,28,24,${a * 0.46})`);
    g.addColorStop(0.5, `rgba(255,255,252,${a * 0.62})`);
    g.addColorStop(0.54, `rgba(30,28,24,${a * 0.72})`);
    g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g;
    ctx.fillRect(fx - 14, 0, 28, height);
  }

  // Minor natural folds (randomized gentle positions)
  const mf = effVal(effects, 'minorFold', 'minorFoldOn');
  if (mf > 0.03) {
    ctx.save();
    const creases = [
      [width * 0.02, height * (0.20 + getNoiseHash(1, pageSeed) * 0.08), width * 0.34, height * 0.16],
      [width * 0.68, height * 0.04, width * 0.98, height * (0.18 + getNoiseHash(2, pageSeed) * 0.06)],
      [width * 0.0, height * 0.74, width * 0.26, height * 0.86],
      [width * 0.76, height * 0.78, width * 1.0, height * 0.64],
    ];
    creases.forEach(([x1, y1, x2, y2], idx) => {
      const jy = (getNoiseHash(idx * 17.1, pageSeed + 5) - 0.5) * 20;
      ctx.strokeStyle = `rgba(36, 32, 26, ${mf * 0.11})`;
      ctx.lineWidth = 2.6;
      ctx.beginPath(); ctx.moveTo(x1, y1); ctx.quadraticCurveTo((x1 + x2) / 2, (y1 + y2) / 2 + jy, x2, y2); ctx.stroke();
      ctx.strokeStyle = `rgba(255, 255, 250, ${mf * 0.18})`;
      ctx.lineWidth = 1.3;
      ctx.beginPath(); ctx.moveTo(x1, y1 - 1.3); ctx.quadraticCurveTo((x1 + x2) / 2, (y1 + y2) / 2 + jy - 1.3, x2, y2 - 1.3); ctx.stroke();
    });
    ctx.restore();
  }

  // Subtle paper wrinkles
  const wr = effVal(effects, 'wrinkles', 'wrinklesOn');
  if (wr > 0.03) {
    ctx.save();
    const n = Math.round(5 + wr * 14);
    for (let i = 0; i < n; i++) {
      const wx = getNoiseHash(i * 17.3, pageSeed + 31) * width;
      const wy = getNoiseHash(i * 29.7, pageSeed + 31) * height;
      const len = 42 + getNoiseHash(i * 7.1, pageSeed) * 128;
      const ang = getNoiseHash(i * 13.3, pageSeed) * Math.PI * 2;
      ctx.strokeStyle = `rgba(32, 30, 26, ${wr * 0.075})`;
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(wx, wy);
      ctx.quadraticCurveTo(wx + Math.cos(ang) * len * 0.5 + 9, wy + Math.sin(ang) * len * 0.5 - 6, wx + Math.cos(ang) * len, wy + Math.sin(ang) * len);
      ctx.stroke();
    }
    ctx.restore();
  }

  // Subtle physical paper border definition
  ctx.strokeStyle = 'rgba(60, 52, 44, 0.15)';
  ctx.lineWidth = 1;
  ctx.strokeRect(0.5, 0.5, width - 1, height - 1);

  // Edge imperfections along outer right edge
  const edgeImp = effVal(effects, 'edgeImperfections', 'edgeImperfectionsOn');
  if (edgeImp > 0.05 || effects.tornEdge > 0.08) {
    const amt = Math.max(edgeImp * 0.35, effects.tornEdge || 0);
    ctx.save();
    if (opts.transparentEdges) {
      ctx.globalCompositeOperation = 'destination-out';
    } else {
      ctx.fillStyle = opts.uiTheme === 'light' ? '#e7e2d9' : '#26262a';
    }
    ctx.beginPath();
    ctx.moveTo(width, 0);
    for (let y = 0; y <= height; y += 16) {
      ctx.lineTo(width - getNoiseHash(y * 0.7, pageSeed + 88) * 6.5 * amt, y);
    }
    ctx.lineTo(width, height);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  // Realistic triangular cutout folded corner (transparent cutout reveals real bed/table underneath!)
  const earAmt = effVal(effects, 'foldedCorner', 'cornerFoldOn') || Number(effects.dogEar || 0);
  if (earAmt > 0.04) {
    const corner = resolveCornerKey(effects.cornerFoldPosition, pageSeed);
    const foldPx = Math.round(18 + earAmt * 42);
    drawCutoutCornerFold(
      ctx,
      width,
      height,
      corner,
      foldPx,
      preset.bg || '#f5f4ef',
      Boolean(opts.transparentEdges),
      opts.uiTheme === 'light' ? '#e7e2d9' : '#26262a'
    );
  }
}

/**
 * Layer 12A — Shared lighting applied consistently over BOTH notebook and environmental background
 * (10 lighting presets, brightness, contrast, exposure, color temp, white balance, direction,
 * intensity, falloff, ambient brightness, highlight intensity, refined non-orange night study lamp).
 */
export function applySharedSceneLighting(ctx, width, height, opts = {}) {
  if (opts.compareRawPaper || opts.cleanPrintable) return;
  const effects = { ...DEFAULT_PAPER_EFFECTS, ...(opts.paperEffects || {}) };

  const lightDir = ((Number(effects.lightDirection ?? 325) - 90) * Math.PI) / 180;
  const falloff = Math.max(0, Number(effects.lightFalloff ?? 0.12));
  const highlight = Math.max(0, Number(effects.highlightIntensity ?? 0.18));
  const intensity = Math.max(0.4, Math.min(1.5, Number(effects.lightIntensity ?? 1.0)));

  // Soft directional illumination & falloff (Window-Side / Morning Sunlight / Room LED)
  if (falloff > 0.03) {
    const fx = width * (0.5 + Math.cos(lightDir) * 0.28);
    const fy = height * (0.5 + Math.sin(lightDir) * 0.28);
    const lamp = ctx.createRadialGradient(fx, fy, width * 0.14, width * 0.5, height * 0.52, Math.max(width, height) * 0.88);
    lamp.addColorStop(0, `rgba(255, 253, 248, ${Math.min(0.14, highlight * 0.30 * intensity)})`);
    lamp.addColorStop(0.58, `rgba(24, 24, 30, ${falloff * 0.12})`);
    lamp.addColorStop(1, `rgba(14, 16, 24, ${Math.min(0.44, falloff * 0.30)})`);
    ctx.fillStyle = lamp;
    ctx.fillRect(0, 0, width, height);
  }

  // Color temperature + white balance shift
  const temp = Number(effects.lightTemperature ?? 0) + Number(effects.whiteBalance ?? 0);
  if (Math.abs(temp) > 0.025) {
    ctx.save();
    ctx.fillStyle = temp > 0
      ? `rgba(255, 212, 148, ${Math.min(0.16, temp * 0.22)})`
      : `rgba(156, 198, 248, ${Math.min(0.16, Math.abs(temp) * 0.22)})`;
    ctx.fillRect(0, 0, width, height);
    ctx.restore();
  }

  // Exposure + brightness + ambient shift
  const expShift = Number(effects.lightExposure ?? 0) + Number(effects.lightBrightness ?? 0) + Number(effects.ambientBrightness ?? 0) * 0.6;
  if (Math.abs(expShift) > 0.02) {
    ctx.save();
    ctx.fillStyle = expShift > 0
      ? `rgba(255, 255, 252, ${Math.min(0.20, expShift * 0.38)})`
      : `rgba(12, 14, 18, ${Math.min(0.28, Math.abs(expShift) * 0.48)})`;
    ctx.fillRect(0, 0, width, height);
    ctx.restore();
  }

  // Refined Night Study Lamp (warm soft desk lamp cone, crisp readable blue ink, no heavy orange cast)
  const nl = Number(effects.nightLight ?? 0);
  if (nl > 0.03) {
    ctx.save();
    const lamp = ctx.createRadialGradient(
      width * 0.82, height * 0.14, width * 0.08,
      width * 0.72, height * 0.28, Math.max(width, height) * 0.90
    );
    lamp.addColorStop(0, `rgba(255, 224, 162, ${nl * 0.24})`);
    lamp.addColorStop(0.45, `rgba(232, 196, 134, ${nl * 0.10})`);
    lamp.addColorStop(0.80, `rgba(34, 34, 52, ${nl * 0.24})`);
    lamp.addColorStop(1, `rgba(16, 16, 28, ${nl * 0.40})`);
    ctx.fillStyle = lamp;
    ctx.fillRect(0, 0, width, height);
    ctx.restore();
  }
}

/**
 * Legacy combined hook kept intact so any direct caller keeps working.
 */
export function applyCameraLightingAndSpine(ctx, width, height, opts = {}, pageIndex = 0) {
  applyLocalNotebookSurfaceEffects(ctx, width, height, opts, pageIndex);
  applySharedSceneLighting(ctx, width, height, opts);
}

/**
 * Layer 12B — Real Camera Mode post-processing on the final A4 canvas.
 * Preserves exact A4 output dimensions and NEVER rotates or crops notebook corners!
 */
export function applyCameraPostProcess(canvas, effects = {}, seed = 4219) {
  if (!canvas || typeof document === 'undefined' || effects.cameraEnabled === false) return;
  const sNoise = Number(effects.sensorNoise ?? 0);
  const vig = Number(effects.vignette ?? 0);
  const wbVar = Number(effects.whiteBalanceVariation ?? 0);
  const expVar = Number(effects.exposureVariation ?? 0);
  const contrast = Number(effects.lightContrast ?? 0);
  const motion = Number(effects.motionBlur ?? 0);
  const edgeSoft = Number(effects.edgeSoftness ?? 0);

  if (sNoise < 0.015 && vig < 0.015 && wbVar < 0.02 && expVar < 0.02 && contrast < 0.06 && motion < 0.03 && edgeSoft < 0.08) {
    return;
  }

  const w = canvas.width;
  const h = canvas.height;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  // Extremely subtle handheld motion ghost (without cropping canvas)
  if (motion >= 0.03) {
    const snap = document.createElement('canvas');
    snap.width = w; snap.height = h;
    snap.getContext('2d').drawImage(canvas, 0, 0);
    ctx.save();
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.globalAlpha = Math.min(0.14, motion * 0.22);
    ctx.drawImage(snap, motion * 3.0, motion * 1.2);
    ctx.restore();
  }

  ctx.save();
  ctx.setTransform(1, 0, 0, 1, 0, 0);

  // Subtle photographic sensor grain tile
  if (sNoise >= 0.015) {
    const tile = getNoiseTile();
    if (tile) {
      const pat = ctx.createPattern(tile, 'repeat');
      if (pat) {
        ctx.globalCompositeOperation = 'overlay';
        ctx.globalAlpha = Math.min(0.14, sNoise * 0.26);
        ctx.fillStyle = pat;
        ctx.fillRect(0, 0, w, h);
        ctx.globalCompositeOperation = 'source-over';
      }
    }
  }

  // Mild optical lens vignette
  if (vig >= 0.015) {
    const vg = ctx.createRadialGradient(
      w * 0.5, h * 0.48, Math.min(w, h) * 0.30,
      w * 0.5, h * 0.5, Math.max(w, h) * 0.74
    );
    vg.addColorStop(0, 'rgba(0,0,0,0)');
    vg.addColorStop(1, `rgba(18, 16, 16, ${Math.min(0.34, vig * 0.48)})`);
    ctx.fillStyle = vg;
    ctx.fillRect(0, 0, w, h);
  }

  // Subtle white-balance & exposure jitter across multi-page documents
  if (wbVar >= 0.025) {
    const shift = (getNoiseHash(47, seed) - 0.5) * wbVar;
    ctx.fillStyle = shift >= 0
      ? `rgba(255, 224, 180, ${Math.min(0.06, Math.abs(shift) * 0.30)})`
      : `rgba(185, 212, 255, ${Math.min(0.06, Math.abs(shift) * 0.30)})`;
    ctx.fillRect(0, 0, w, h);
  }

  if (expVar >= 0.025) {
    const ev = (getNoiseHash(83, seed) - 0.5) * expVar;
    ctx.fillStyle = ev >= 0 ? `rgba(255,255,255,${Math.min(0.05, Math.abs(ev) * 0.26)})` : `rgba(0,0,0,${Math.min(0.05, Math.abs(ev) * 0.26)})`;
    ctx.fillRect(0, 0, w, h);
  }

  if (contrast >= 0.06) {
    ctx.globalCompositeOperation = 'soft-light';
    ctx.globalAlpha = Math.min(0.16, contrast * 0.32);
    ctx.fillStyle = '#808080';
    ctx.fillRect(0, 0, w, h);
  }

  ctx.restore();
}

export default {
  drawEnvironmentalBackdrop,
  drawSurfaceBorderFrame,
  drawPaperBackground,
  drawColumnDividers,
  applyLocalNotebookSurfaceEffects,
  applySharedSceneLighting,
  applyCameraLightingAndSpine,
  applyCameraPostProcess,
};
