/**
 * Lipi Photorealistic A4 Notebook Rendering Engine — Geometry & 12-Layer Compositing Pipeline
 * Pure TypeScript module (Canvas 2D + exact deterministic geometry; unit-testable headless).
 *
 * Guarantees:
 * - Mandatory A4 portrait dimensions (210 × 297 mm; 2480 × 3508 @ 300 DPI; 4961 × 7016 @ 600 DPI).
 * - Identical A4 canvas size with Environmental Background OFF (100% paper) or ON (~94% paper + narrow border).
 * - All 4 notebook corners strictly inside the A4 frame under any rotation/perspective/offset.
 * - Strict writable-area clipping mask (margins + binding + folded-corner safe triangle).
 */

export const A4_CONSTANTS = {
  WIDTH_MM: 210,
  HEIGHT_MM: 297,
  ASPECT: 210 / 297,
  LOGICAL_W: 840, // Exact 4 × 210 mm
  LOGICAL_H: 1188, // Exact 4 × 297 mm
  EXPORT_300_W: 2480,
  EXPORT_300_H: 3508,
  EXPORT_600_W: 4961,
  EXPORT_600_H: 7016,
  PDF_PT_W: (210 / 25.4) * 72,
  PDF_PT_H: (297 / 25.4) * 72,
} as const;

export type Point2D = { x: number; y: number };
export type CornerKey = 'top-left' | 'top-right' | 'bottom-left' | 'bottom-right';
export type CornerSetting = CornerKey | 'random';
export type SurfaceMaterial = 'fabric' | 'wood' | 'stone' | 'neutral';

export interface NotebookQuadResult {
  corners: [Point2D, Point2D, Point2D, Point2D]; // TL, TR, BR, BL
  center: Point2D;
  scale: number;
  rotationDeg: number;
  offsetX: number;
  offsetY: number;
  perspective: number;
  allCornersVisible: boolean;
  widthCoverage: number;
  heightCoverage: number;
  marginsPx: { left: number; right: number; top: number; bottom: number };
  borderPct: { left: number; right: number; top: number; bottom: number };
}

function detHash(n: number, seed: number): number {
  const x = Math.sin(n * 12.9898 + seed * 78.233) * 43758.5453;
  return x - Math.floor(x);
}

function clamp(v: number, lo: number, hi: number): number {
  return Math.max(lo, Math.min(hi, v));
}

export function resolveCornerKey(setting: CornerSetting | string | undefined, seed: number): CornerKey {
  if (setting === 'top-left' || setting === 'top-right' || setting === 'bottom-left' || setting === 'bottom-right') {
    return setting;
  }
  const list: CornerKey[] = ['top-right', 'bottom-right', 'bottom-left', 'top-left'];
  const idx = Math.floor(detHash(71.3, seed) * list.length) % list.length;
  return list[idx];
}

export function getBgMaterial(frameType: string): SurfaceMaterial {
  if (frameType.includes('bed')) return 'fabric';
  if (frameType.includes('marble')) return 'stone';
  if (frameType.includes('table') || frameType.includes('desk')) return 'wood';
  return 'neutral';
}

export function getFoldedCornerGeometry(
  w: number,
  h: number,
  corner: CornerKey,
  foldPx: number
): { corner: CornerKey; tip: Point2D; p1: Point2D; p2: Point2D; flapApex: Point2D; size: number } {
  const s = clamp(foldPx, 12, Math.min(w, h) * 0.14);
  if (corner === 'top-left') {
    return { corner, tip: { x: 0, y: 0 }, p1: { x: s, y: 0 }, p2: { x: 0, y: s }, flapApex: { x: s * 0.92, y: s * 0.92 }, size: s };
  }
  if (corner === 'bottom-left') {
    return { corner, tip: { x: 0, y: h }, p1: { x: 0, y: h - s }, p2: { x: s, y: h }, flapApex: { x: s * 0.92, y: h - s * 0.92 }, size: s };
  }
  if (corner === 'bottom-right') {
    return { corner, tip: { x: w, y: h }, p1: { x: w - s, y: h }, p2: { x: w, y: h - s }, flapApex: { x: w - s * 0.92, y: h - s * 0.92 }, size: s };
  }
  // top-right default
  return { corner: 'top-right', tip: { x: w, y: 0 }, p1: { x: w - s, y: 0 }, p2: { x: w, y: s }, flapApex: { x: w - s * 0.92, y: s * 0.92 }, size: s };
}

/**
 * Builds the exact writable-area polygon inside a page, respecting margins, binding clearance,
 * and reserving a safe area clear of any active folded corner triangle.
 */
export function computeWritableClipPolygon(
  w: number,
  h: number,
  margins: { left: number; top: number; right: number; bottom: number },
  fold?: { corner: CornerKey; size: number } | null
): Point2D[] {
  const l = clamp(margins.left, 8, w * 0.4);
  const t = clamp(margins.top, 8, h * 0.35);
  const r = clamp(w - margins.right, l + 40, w - 8);
  const b = clamp(h - margins.bottom, t + 40, h - 8);

  if (!fold || fold.size <= 0) {
    return [
      { x: l, y: t },
      { x: r, y: t },
      { x: r, y: b },
      { x: l, y: b },
    ];
  }

  const pad = fold.size + 10;
  // Cut chamfer triangle off whichever corner is folded so ink NEVER lands on a folded corner
  if (fold.corner === 'top-left' && l < pad && t < pad) {
    return [{ x: Math.max(l, pad), y: t }, { x: r, y: t }, { x: r, y: b }, { x: l, y: b }, { x: l, y: Math.max(t, pad) }];
  }
  if (fold.corner === 'top-right' && r > w - pad && t < pad) {
    return [{ x: l, y: t }, { x: Math.min(r, w - pad), y: t }, { x: r, y: Math.max(t, pad) }, { x: r, y: b }, { x: l, y: b }];
  }
  if (fold.corner === 'bottom-right' && r > w - pad && b > h - pad) {
    return [{ x: l, y: t }, { x: r, y: t }, { x: r, y: Math.min(b, h - pad) }, { x: Math.min(r, w - pad), y: b }, { x: l, y: b }];
  }
  if (fold.corner === 'bottom-left' && l < pad && b > h - pad) {
    return [{ x: l, y: t }, { x: r, y: t }, { x: r, y: b }, { x: Math.max(l, pad), y: b }, { x: l, y: Math.min(b, h - pad) }];
  }
  return [
    { x: l, y: t },
    { x: r, y: t },
    { x: r, y: b },
    { x: l, y: b },
  ];
}

/**
 * Pure geometry solver returning the transformed 4-corner notebook quadrilateral inside an A4 canvas.
 * Guarantees ALL four corners remain strictly inside the A4 frame with visible background on all 4 sides
 * whenever Environmental Background is enabled!
 */
export function computeNotebookQuad(
  canvasW: number,
  canvasH: number,
  opts: {
    bgFrameEnabled?: boolean;
    cleanPrintable?: boolean;
    bgVisibility?: number; // 0.015 .. 0.08 (default 0.03 = ~3% border per side → ~94% width)
    notebookScale?: number; // optional user override (0.8 .. 1.0)
    rotationDeg?: number; // manual rotation (-12 .. +12)
    offsetX?: number; // -0.05 .. +0.05 of width
    offsetY?: number; // -0.05 .. +0.05 of height
    perspective?: number; // 0 .. 1
    randomizationIntensity?: number; // 0 .. 1
    placementLocked?: boolean;
    placementSeed?: number;
  } = {}
): NotebookQuadResult {
  const modeB = Boolean(opts.bgFrameEnabled) && !opts.cleanPrintable;
  if (!modeB) {
    return {
      corners: [
        { x: 0, y: 0 },
        { x: canvasW, y: 0 },
        { x: canvasW, y: canvasH },
        { x: 0, y: canvasH },
      ],
      center: { x: canvasW / 2, y: canvasH / 2 },
      scale: 1,
      rotationDeg: 0,
      offsetX: 0,
      offsetY: 0,
      perspective: 0,
      allCornersVisible: true,
      widthCoverage: 1,
      heightCoverage: 1,
      marginsPx: { left: 0, right: 0, top: 0, bottom: 0 },
      borderPct: { left: 0, right: 0, top: 0, bottom: 0 },
    };
  }

  const seed = Number(opts.placementSeed ?? 4219);
  const vis = clamp(Number(opts.bgVisibility ?? 0.03), 0.015, 0.09);
  const randInt = opts.placementLocked ? 0 : clamp(Number(opts.randomizationIntensity ?? 0.65), 0, 1);

  // Subtle natural casual rotation (-3°..+3° default randomized, plus user override)
  const randRot = (detHash(13.7, seed) * 2 - 1) * 3.0 * randInt;
  const rotDeg = clamp(Number(opts.rotationDeg ?? 0) + randRot, -15, 15);
  const rad = (rotDeg * Math.PI) / 180;
  const cos = Math.cos(rad);
  const sin = Math.sin(rad);

  // Subtle asymmetric placement jitter inside safe bounds
  const randDx = (detHash(29.1, seed) * 2 - 1) * 0.010 * randInt;
  const randDy = (detHash(43.9, seed) * 2 - 1) * 0.008 * randInt;
  const reqDx = (Number(opts.offsetX ?? 0) + randDx) * canvasW;
  const reqDy = (Number(opts.offsetY ?? 0) + randDy) * canvasH;

  const persp = clamp(Number(opts.perspective ?? 0.03), 0, 1);
  // Subtle realistic smartphone top-edge convergence (keep handwriting razor crisp!)
  const perspTaper = persp * 0.038;

  // Target width coverage: e.g. vis=0.03 → 0.94 (94% of A4 canvas width)
  const userScale = opts.notebookScale ? clamp(Number(opts.notebookScale), 0.72, 0.99) : 1 - vis * 2;
  const minPadX = Math.max(12, canvasW * Math.max(vis * 0.6, 0.016));
  const minPadY = Math.max(14, canvasH * Math.max(vis * 0.6, 0.016));

  const projectUnit = (scale: number, cx: number, cy: number): [Point2D, Point2D, Point2D, Point2D] => {
    const hw = (canvasW * scale) / 2;
    const hh = (canvasH * scale) / 2;
    const topHalf = hw * (1 - perspTaper);
    const local: [Point2D, Point2D, Point2D, Point2D] = [
      { x: -topHalf, y: -hh },
      { x: topHalf, y: -hh },
      { x: hw, y: hh },
      { x: -hw, y: hh },
    ];
    return local.map((p) => ({
      x: cx + p.x * cos - p.y * sin,
      y: cy + p.x * sin + p.y * cos,
    })) as [Point2D, Point2D, Point2D, Point2D];
  };

  // Compute maximum scale so rotated+perspective corners strictly fit inside [minPad, W-minPad]
  const unitCorners = projectUnit(1, 0, 0);
  const maxAbsX = Math.max(...unitCorners.map((p) => Math.abs(p.x)));
  const maxAbsY = Math.max(...unitCorners.map((p) => Math.abs(p.y)));
  const safeMaxScale = Math.min(
    (canvasW / 2 - minPadX) / Math.max(1, maxAbsX),
    (canvasH / 2 - minPadY) / Math.max(1, maxAbsY)
  );
  const finalScale = clamp(Math.min(userScale, safeMaxScale), 0.65, 0.985);

  // Compute safe center bounds after scaling so ALL 4 corners always remain visible
  const scaledCorners0 = projectUnit(finalScale, 0, 0);
  const minX0 = Math.min(...scaledCorners0.map((p) => p.x));
  const maxX0 = Math.max(...scaledCorners0.map((p) => p.x));
  const minY0 = Math.min(...scaledCorners0.map((p) => p.y));
  const maxY0 = Math.max(...scaledCorners0.map((p) => p.y));

  const cxMin = minPadX - minX0;
  const cxMax = canvasW - minPadX - maxX0;
  const cyMin = minPadY - minY0;
  const cyMax = canvasH - minPadY - maxY0;

  const cx = cxMin <= cxMax ? clamp(canvasW / 2 + reqDx, cxMin, cxMax) : canvasW / 2;
  const cy = cyMin <= cyMax ? clamp(canvasH / 2 + reqDy, cyMin, cyMax) : canvasH / 2;

  const corners = projectUnit(finalScale, cx, cy);
  const minX = Math.min(...corners.map((p) => p.x));
  const maxX = Math.max(...corners.map((p) => p.x));
  const minY = Math.min(...corners.map((p) => p.y));
  const maxY = Math.max(...corners.map((p) => p.y));

  const marginsPx = {
    left: Math.max(0, minX),
    right: Math.max(0, canvasW - maxX),
    top: Math.max(0, minY),
    bottom: Math.max(0, canvasH - maxY),
  };

  return {
    corners,
    center: { x: cx, y: cy },
    scale: Number(finalScale.toFixed(4)),
    rotationDeg: Number(rotDeg.toFixed(2)),
    offsetX: Number(((cx - canvasW / 2) / canvasW).toFixed(4)),
    offsetY: Number(((cy - canvasH / 2) / canvasH).toFixed(4)),
    perspective: persp,
    allCornersVisible: corners.every((p) => p.x >= 0 && p.x <= canvasW && p.y >= 0 && p.y <= canvasH),
    widthCoverage: Number(((maxX - minX) / canvasW).toFixed(4)),
    heightCoverage: Number(((maxY - minY) / canvasH).toFixed(4)),
    marginsPx,
    borderPct: {
      left: Number(((marginsPx.left / canvasW) * 100).toFixed(2)),
      right: Number(((marginsPx.right / canvasW) * 100).toFixed(2)),
      top: Number(((marginsPx.top / canvasH) * 100).toFixed(2)),
      bottom: Number(((marginsPx.bottom / canvasH) * 100).toFixed(2)),
    },
  };
}

/**
 * Helper to trace a 4-corner polygon onto a 2D context.
 */
export function traceQuad(ctx: CanvasRenderingContext2D, corners: [Point2D, Point2D, Point2D, Point2D], dx = 0, dy = 0) {
  ctx.beginPath();
  ctx.moveTo(corners[0].x + dx, corners[0].y + dy);
  ctx.lineTo(corners[1].x + dx, corners[1].y + dy);
  ctx.lineTo(corners[2].x + dx, corners[2].y + dy);
  ctx.lineTo(corners[3].x + dx, corners[3].y + dy);
  ctx.closePath();
}

/**
 * Draws the transformed geometry-based shadows (contact, ambient occlusion, directional cast,
 * and optional smartphone/photographer shadow) responding to material type & light angle.
 */
export function drawNotebookGeometryShadows(
  ctx: CanvasRenderingContext2D,
  corners: [Point2D, Point2D, Point2D, Point2D],
  canvasW: number,
  canvasH: number,
  effects: Record<string, string | number | boolean>,
  material: SurfaceMaterial
) {
  const dirDeg = Number(effects.shadowDirection ?? effects.lightDirection ?? 325);
  // Shadow casts opposite to incoming light angle
  const castRad = ((dirDeg + 90) * Math.PI) / 180;
  const distBase = 3 + Number(effects.shadowDistance ?? 0.26) * 18;
  const spread = Number(effects.shadowSpread ?? 0.35);
  const soft = Math.max(4, Number(effects.shadowSoftness ?? 0.55) * 28);
  const shInt = Math.max(0, Number(effects.shadowIntensity ?? 0.15));
  const contact = Math.max(0, Number(effects.contactShadow ?? 0.25));
  const ao = Math.max(0, Number(effects.ambientOcclusion ?? 0.22));

  // Soft bedsheet absorbs edges more softly and casts slightly wider contact penumbra
  const matSoftMult = material === 'fabric' ? 1.45 : material === 'stone' ? 0.85 : 1.0;
  const matSpreadPx = material === 'fabric' ? 5 + spread * 8 : 2 + spread * 5;

  const scaleFromCenter = (pts: [Point2D, Point2D, Point2D, Point2D], padPx: number) => {
    const cx = (pts[0].x + pts[1].x + pts[2].x + pts[3].x) / 4;
    const cy = (pts[0].y + pts[1].y + pts[2].y + pts[3].y) / 4;
    return pts.map((p) => {
      const vx = p.x - cx;
      const vy = p.y - cy;
      const len = Math.max(1, Math.hypot(vx, vy));
      return { x: p.x + (vx / len) * padPx, y: p.y + (vy / len) * padPx };
    }) as [Point2D, Point2D, Point2D, Point2D];
  };

  ctx.save();

  // 1. Soft directional cast shadow
  if (shInt > 0.01) {
    const dx = Math.cos(castRad) * distBase * 0.72;
    const dy = Math.sin(castRad) * distBase * 0.72;
    ctx.save();
    ctx.shadowColor = `rgba(12, 10, 10, ${clamp(shInt * 1.15, 0.05, 0.52)})`;
    ctx.shadowBlur = soft * matSoftMult;
    ctx.shadowOffsetX = dx;
    ctx.shadowOffsetY = dy;
    traceQuad(ctx, scaleFromCenter(corners, matSpreadPx * 0.35));
    ctx.fillStyle = 'rgba(0,0,0,0.01)';
    ctx.fill();
    ctx.restore();
  }

  // 2. Contact shadow directly beneath physical notebook
  if (effects.contactShadowOn !== false && contact > 0.01) {
    ctx.save();
    ctx.shadowColor = `rgba(10, 8, 8, ${clamp(contact * 1.1, 0.06, 0.55)})`;
    ctx.shadowBlur = (material === 'fabric' ? 14 : 7) + soft * 0.28;
    ctx.shadowOffsetX = Math.cos(castRad) * 2.2;
    ctx.shadowOffsetY = Math.sin(castRad) * 2.6 + 1.2;
    traceQuad(ctx, corners);
    ctx.fillStyle = 'rgba(0,0,0,0.01)';
    ctx.fill();
    ctx.restore();
  }

  // 3. Subtle ambient occlusion ring hugging the page edge
  if (effects.ambientOcclusionOn !== false && ao > 0.01) {
    ctx.save();
    ctx.strokeStyle = `rgba(14, 12, 10, ${clamp(ao * 0.55, 0.04, 0.34)})`;
    ctx.lineWidth = material === 'fabric' ? 8 : 4.5;
    traceQuad(ctx, corners);
    ctx.stroke();
    ctx.restore();
  }

  // 4. Optional smartphone / photographer shadow (subtle sweeping silhouette over corner)
  if (effects.photographerShadowOn && Number(effects.photographerShadow ?? 0) > 0.02) {
    const ps = clamp(Number(effects.photographerShadow), 0, 1);
    const handGrad = ctx.createRadialGradient(
      canvasW * 0.16, canvasH * 0.96, canvasW * 0.04,
      canvasW * 0.28, canvasH * 0.88, canvasW * 0.58
    );
    handGrad.addColorStop(0, `rgba(14, 16, 22, ${ps * 0.32})`);
    handGrad.addColorStop(0.55, `rgba(20, 22, 28, ${ps * 0.12})`);
    handGrad.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = handGrad;
    ctx.fillRect(0, 0, canvasW, canvasH);
  }

  ctx.restore();
}

/**
 * Renders realistic stacked underlying pages + optional matte cloth/cardboard notebook cover rim
 * beneath the transformed notebook quadrilateral.
 */
export function drawStackedPagesAndCover(
  ctx: CanvasRenderingContext2D,
  corners: [Point2D, Point2D, Point2D, Point2D],
  thickness: number,
  showCover: boolean,
  scaleRatio: number
) {
  if (thickness <= 0.04 && !showCover) return;
  ctx.save();

  const unit = Math.max(0.6, scaleRatio);

  // Optional slightly wider matte dark-navy / charcoal notebook cover peeking gently beneath pages
  if (showCover) {
    const coverCorners: [Point2D, Point2D, Point2D, Point2D] = [
      { x: corners[0].x - 3 * unit, y: corners[0].y - 1.5 * unit },
      { x: corners[1].x + 2.5 * unit, y: corners[1].y - 1.5 * unit },
      { x: corners[2].x + 3.5 * unit, y: corners[2].y + 3 * unit },
      { x: corners[3].x - 3 * unit, y: corners[3].y + 3 * unit },
    ];
    traceQuad(ctx, coverCorners);
    ctx.fillStyle = '#333640';
    ctx.fill();
    ctx.strokeStyle = 'rgba(20,20,24,0.45)';
    ctx.lineWidth = 0.9 * unit;
    ctx.stroke();
  }

  if (thickness > 0.04) {
    const layers = clamp(Math.round(thickness * 5), 1, 5);
    for (let i = layers; i >= 1; i--) {
      const dx = i * 1.1 * unit;
      const dy = i * 1.35 * unit;
      traceQuad(ctx, corners, dx, dy);
      ctx.fillStyle = i % 2 === 0 ? '#dbd7cd' : '#eae6dc';
      ctx.fill();
      ctx.strokeStyle = 'rgba(92, 84, 72, 0.20)';
      ctx.lineWidth = 0.65 * unit;
      ctx.stroke();
    }
  }

  ctx.restore();
}

/**
 * Projects a rectangular canvas (`src`) onto an arbitrary convex 4-corner perspective quad `[TL, TR, BR, BL]`
 * using smooth horizontal affine strip mapping (fast, crisp, zero WebGL context loss risks).
 */
export function drawProjectedQuadImage(
  ctx: CanvasRenderingContext2D,
  src: HTMLCanvasElement,
  corners: [Point2D, Point2D, Point2D, Point2D],
  strips = 96
) {
  const [tl, tr, br, bl] = corners;
  const sw = src.width;
  const sh = src.height;
  const lerp = (a: Point2D, b: Point2D, t: number): Point2D => ({
    x: a.x + (b.x - a.x) * t,
    y: a.y + (b.y - a.y) * t,
  });

  // Fast exact affine path when corners are strictly axis-aligned rectangle (Mode A!)
  if (Math.abs(tl.y - tr.y) < 0.1 && Math.abs(bl.y - br.y) < 0.1 && Math.abs(tl.x - bl.x) < 0.1 && Math.abs(tr.x - br.x) < 0.1) {
    ctx.drawImage(src, tl.x, tl.y, tr.x - tl.x, bl.y - tl.y);
    return;
  }

  ctx.save();
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';
  for (let i = 0; i < strips; i++) {
    const t0 = i / strips;
    const t1 = (i + 1) / strips;
    const pTL = lerp(tl, bl, t0);
    const pTR = lerp(tr, br, t0);
    const pBL = lerp(tl, bl, t1);

    const sy0 = t0 * sh;
    const shStrip = (t1 - t0) * sh;
    const dyOverlap = i === strips - 1 ? 1.0 : 1.02; // prevent seams without spilling past bottom edge

    const a = (pTR.x - pTL.x) / sw;
    const b = (pTR.y - pTL.y) / sw;
    const c = ((pBL.x - pTL.x) / Math.max(0.001, shStrip)) * dyOverlap;
    const d = ((pBL.y - pTL.y) / Math.max(0.001, shStrip)) * dyOverlap;

    ctx.save();
    ctx.transform(a, b, c, d, pTL.x, pTL.y);
    ctx.drawImage(src, 0, sy0, sw, Math.max(1, shStrip + (i === strips - 1 ? 0 : 0.9)), 0, 0, sw, shStrip + (i === strips - 1 ? 0 : 0.9));
    ctx.restore();
  }
  ctx.restore();
}

/**
 * Applies ultra-gentle physical surface curvature directly across the combined
 * (paper + ruling + clipped handwriting) notebook canvas while anchoring outer
 * borders cleanly so bed/table edges never look sawtoothed or torn!
 */
export function applyCombinedSurfaceDeformation(
  notebookCanvas: HTMLCanvasElement,
  effects: Record<string, string | number | boolean>,
  material: SurfaceMaterial,
  seed: number
) {
  const bend = effects.paperBendingOn !== false ? Number(effects.paperBending ?? 0) : 0;
  const curve = effects.bindingCurvatureOn !== false ? Number(effects.pageCurvature ?? 0) : 0;
  if (bend < 0.06 && curve < 0.14) return;

  const w = notebookCanvas.width;
  const h = notebookCanvas.height;
  const snap = document.createElement('canvas');
  snap.width = w;
  snap.height = h;
  const sctx = snap.getContext('2d');
  if (!sctx) return;
  sctx.drawImage(notebookCanvas, 0, 0);

  const ctx = notebookCanvas.getContext('2d');
  if (!ctx) return;
  ctx.save();
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.clearRect(0, 0, w, h);
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';

  const softMult = material === 'fabric' ? 0.95 : material === 'stone' ? 0.45 : 0.65;
  const phase = detHash(91.7, seed) * Math.PI * 2;
  const strips = 64;
  const sw = w / strips;

  for (let i = 0; i < strips; i++) {
    const u = (i + 0.5) / strips;
    // Anchor u=0 and u=1 strictly to 0 so outer notebook silhouette stays crisp on bed & table
    const edgeAnchor = Math.sin(u * Math.PI);
    const spineLift = curve > 0.14 ? Math.sin(Math.min(1, u * 3.5) * Math.PI) * (1 - u) * curve * h * 0.0028 * edgeAnchor : 0;
    const midBend = bend > 0.05 ? Math.sin(u * Math.PI + phase * 0.08) * edgeAnchor * bend * softMult * h * 0.0018 : 0;
    const dy = spineLift + midBend;
    const dstH = h - Math.max(0, dy);
    ctx.drawImage(snap, i * sw, 0, sw + 0.6, h, i * sw, Math.max(0, dy), sw + 0.6, dstH);
  }
  ctx.restore();
}

export interface PlacementRect {
  x: number;
  y: number;
  width: number;
  height: number;
  pageIndex: number;
  visible?: boolean;
}

export interface EmptyPlacementResult {
  pageIndex: number;
  x: number;
  y: number;
  needsNewPage: boolean;
  overlapped: boolean;
}

/**
 * Pure non-overlapping empty-space finder for inserting elements/diagrams/equations.
 * - First scans the preferred page below any rendered text/diagram content and clear of existing objects.
 * - Next scans other existing pages for free space.
 * - If every existing page is occupied, targets a new blank page (`needsNewPage: true`) WITHOUT mutating state.
 */
export function findEmptyPlacement(params: {
  existingObjects: PlacementRect[];
  width: number;
  height: number;
  pageWidth?: number;
  pageHeight?: number;
  preferredPageIndex: number;
  totalPages: number;
  marginLeft?: number;
  marginRight?: number;
  marginTop?: number;
  marginBottom?: number;
  gap?: number;
  step?: number;
  contentBottomByPage?: Record<number, number>;
}): EmptyPlacementResult {
  const pageW = Math.max(240, Number(params.pageWidth ?? A4_CONSTANTS.LOGICAL_W));
  const pageH = Math.max(320, Number(params.pageHeight ?? A4_CONSTANTS.LOGICAL_H));
  const gap = Math.max(4, Number(params.gap ?? 12));
  const step = Math.max(12, Number(params.step ?? 20));
  const marginLeft = clamp(Number(params.marginLeft ?? 96), 24, pageW * 0.3);
  const marginRight = clamp(Number(params.marginRight ?? 40), 20, pageW * 0.25);
  const marginTop = clamp(Number(params.marginTop ?? 96), 24, pageH * 0.25);
  const marginBottom = clamp(Number(params.marginBottom ?? 52), 20, pageH * 0.2);

  const w = Math.min(Math.max(20, params.width), pageW - marginLeft - marginRight);
  const h = Math.min(Math.max(16, params.height), pageH - marginTop - marginBottom);

  const minX = marginLeft;
  const maxX = Math.max(minX, pageW - marginRight - w);
  const minY = marginTop;
  const maxY = Math.max(minY, pageH - marginBottom - h);

  const totalPages = Math.max(1, Math.floor(params.totalPages));
  const pref = clamp(Math.floor(params.preferredPageIndex), 0, totalPages - 1);
  const pageOrder = [pref];
  for (let p = 0; p < totalPages; p++) {
    if (p !== pref) pageOrder.push(p);
  }

  const overlaps = (
    x: number,
    y: number,
    rw: number,
    rh: number,
    o: { x: number; y: number; width: number; height: number }
  ) =>
    x < o.x + Math.abs(o.width) + gap &&
    x + rw + gap > o.x &&
    y < o.y + Math.abs(o.height) + gap &&
    y + rh + gap > o.y;

  for (const pIdx of pageOrder) {
    const obstacles: Array<{ x: number; y: number; width: number; height: number }> = params.existingObjects
      .filter((o) => o.pageIndex === pIdx && o.visible !== false)
      .map((o) => ({ x: o.x, y: o.y, width: Math.abs(o.width), height: Math.abs(o.height) }));

    const textBottom = Number(params.contentBottomByPage?.[pIdx] ?? 0);
    if (textBottom > marginTop) {
      obstacles.push({
        x: 0,
        y: 0,
        width: pageW,
        height: Math.min(pageH, textBottom),
      });
    }

    for (let y = minY; y <= maxY; y += step) {
      for (let x = minX; x <= maxX; x += step) {
        if (!obstacles.some((o) => overlaps(x, y, w, h, o))) {
          return {
            pageIndex: pIdx,
            x: Math.round(x),
            y: Math.round(y),
            needsNewPage: false,
            overlapped: false,
          };
        }
      }
    }
  }

  return {
    pageIndex: totalPages,
    x: Math.round(minX),
    y: Math.round(minY),
    needsNewPage: true,
    overlapped: false,
  };
}

/**
 * Renders a realistic triangular folded paper corner by erasing the outer tip to alpha=0
 * (revealing the real bedsheet/table beneath!), adding underside shadow, and drawing the folded flap.
 */
export function drawCutoutCornerFold(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  corner: CornerKey,
  foldPx: number,
  paperBgHex = '#f5f4ef',
  transparentBg = true,
  fallbackBackdrop = '#2b2a2e'
) {
  const g = getFoldedCornerGeometry(w, h, corner, foldPx);
  ctx.save();

  // Erase corner tip cleanly so underlying background / stacked pages show through
  if (transparentBg) {
    ctx.save();
    ctx.globalCompositeOperation = 'destination-out';
    ctx.beginPath();
    ctx.moveTo(g.tip.x, g.tip.y);
    ctx.lineTo(g.p1.x, g.p1.y);
    ctx.lineTo(g.p2.x, g.p2.y);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  } else {
    ctx.fillStyle = fallbackBackdrop;
    ctx.beginPath();
    ctx.moveTo(g.tip.x, g.tip.y);
    ctx.lineTo(g.p1.x, g.p1.y);
    ctx.lineTo(g.p2.x, g.p2.y);
    ctx.closePath();
    ctx.fill();
  }

  // Soft cast shadow directly beneath the lifted triangular flap
  ctx.save();
  ctx.fillStyle = 'rgba(20, 18, 16, 0.22)';
  ctx.beginPath();
  ctx.moveTo(g.p1.x, g.p1.y);
  ctx.lineTo(g.flapApex.x + (g.tip.x === 0 ? 4 : -4), g.flapApex.y + (g.tip.y === 0 ? 5 : -5));
  ctx.lineTo(g.p2.x, g.p2.y);
  ctx.closePath();
  ctx.fill();
  ctx.restore();

  // Underside paper triangle face with soft highlight gradient
  const fg = ctx.createLinearGradient(g.p1.x, g.p1.y, g.flapApex.x, g.flapApex.y);
  fg.addColorStop(0, '#e3dfd4');
  fg.addColorStop(0.65, paperBgHex);
  fg.addColorStop(1, '#d8d3c6');
  ctx.fillStyle = fg;
  ctx.strokeStyle = 'rgba(72, 66, 56, 0.28)';
  ctx.lineWidth = 0.85;
  ctx.beginPath();
  ctx.moveTo(g.p1.x, g.p1.y);
  ctx.lineTo(g.flapApex.x, g.flapApex.y);
  ctx.lineTo(g.p2.x, g.p2.y);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.restore();
}
