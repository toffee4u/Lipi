/**
 * Lipi Photorealistic Paper, Environmental Background, Shadow, Lighting & Camera Compositor (`src/render/paper.js`)
 * Composites real 2K photorealistic paper & background assets (with graceful procedural fallback),
 * all 12 physical paper effects, realistic directional/contact/AO/photographer shadows,
 * 10 lighting presets, and smartphone camera post-processing (tilt, perspective, sensor noise,
 * vignette, white-balance tint, edge softness/motion blur).
 */

import * as noiseMod from '../core/noise.js';
import {
  BACKGROUND_FRAME_PRESETS,
  DEFAULT_PAPER_EFFECTS,
  getPaperPreset,
} from '../engines/paper-engine/presets.js';
import { getTextureImage } from '../engines/paper-engine/textures.ts';

export const PAGE_SEED_STRIDE = 1009;

function pageSeedFor(opts, pageIndex) {
  return (opts.handSeed || 4219) + pageIndex * PAGE_SEED_STRIDE;
}

function getNoiseHash(n, seed = 4219) {
  if (noiseMod.noise && typeof noiseMod.noise.hash === 'function') {
    return noiseMod.noise.hash(n + seed * 0.13);
  }
  if (typeof noiseMod.hash === 'function') {
    return noiseMod.hash(n + seed * 0.13);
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
  // Tiny deterministic crop variance across multi-page documents
  const maxOx = Math.max(0, iw - sw);
  const maxOy = Math.max(0, ih - sh);
  const ox = maxOx * getNoiseHash(11, seed) * 0.35;
  const oy = maxOy * getNoiseHash(29, seed) * 0.35;
  ctx.drawImage(img, ox, oy, sw, sh, x, y, w, h);
}

// Reusable cached sensor noise tile for fast per-frame camera grain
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
    const v = 128 + Math.round((Math.sin(i * 12.9898) * 43758.5453 % 1) * 42);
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
 * Draws the optional realistic environmental background around all four edges of the page,
 * plus paper edge thickness rim, ambient occlusion, and directional contact drop shadows.
 */
export function drawSurfaceBorderFrame(ctx, totalW, totalH, pad, frameType = 'indian_bed', pageSeed = 4219, opts = {}) {
  const pageW = totalW - pad * 2;
  const pageH = totalH - pad * 2;
  const effects = { ...DEFAULT_PAPER_EFFECTS, ...(opts.paperEffects || {}) };
  ctx.save();

  // 1. Draw real photographic background asset (or custom uploaded photo)
  let drawnPhoto = false;
  if (frameType === 'custom_bg' && opts.customBgImage && opts.customBgImage.complete) {
    try {
      drawImageCover(ctx, opts.customBgImage, 0, 0, totalW, totalH, pageSeed);
      drawnPhoto = true;
    } catch { /* fallback below */ }
  } else {
    const preset = BACKGROUND_FRAME_PRESETS.find((b) => b.id === frameType) || BACKGROUND_FRAME_PRESETS[0];
    if (preset?.textureUrl) {
      const img = getTextureImage(preset.textureUrl);
      if (img) {
        drawImageCover(ctx, img, 0, 0, totalW, totalH, pageSeed);
        drawnPhoto = true;
      }
    }
  }

  // Fallback while texture loads or in headless non-image contexts
  if (!drawnPhoto) {
    const preset = BACKGROUND_FRAME_PRESETS.find((b) => b.id === frameType);
    ctx.fillStyle = preset?.swatch || '#cdc9c0';
    ctx.fillRect(0, 0, totalW, totalH);
  }

  // Subtle ambient vignette on outer table/bed surface so notebook remains hero
  const outerVig = ctx.createRadialGradient(
    totalW * 0.5, totalH * 0.5, Math.min(pageW, pageH) * 0.42,
    totalW * 0.5, totalH * 0.5, Math.max(totalW, totalH) * 0.72
  );
  outerVig.addColorStop(0, 'rgba(0,0,0,0)');
  outerVig.addColorStop(1, 'rgba(18, 16, 14, 0.22)');
  ctx.fillStyle = outerVig;
  ctx.fillRect(0, 0, totalW, totalH);

  // 2. Realistic directional drop shadow + contact shadow + ambient occlusion
  const shDirRad = ((Number(effects.shadowDirection ?? 325) - 90) * Math.PI) / 180;
  const shDist = (Number(effects.shadowDistance ?? 0.26) * 18) + 2;
  const shOpacity = Math.max(0.06, Math.min(0.65, Number(effects.shadowOpacity ?? 0.24) + Number(effects.shadowIntensity ?? 0.22) * 0.55));
  const shSoft = Math.max(6, Math.round(Number(effects.shadowSoftness ?? 0.55) * 28));

  if (effects.contactShadowOn !== false) {
    ctx.save();
    ctx.shadowColor = `rgba(14, 12, 10, ${Math.min(0.55, shOpacity)})`;
    ctx.shadowBlur = shSoft;
    ctx.shadowOffsetX = Math.cos(shDirRad) * shDist;
    ctx.shadowOffsetY = Math.sin(shDirRad) * shDist;
    ctx.fillStyle = '#eceae4';
    ctx.fillRect(pad, pad, pageW, pageH);
    ctx.restore();
  }

  if (effects.ambientOcclusionOn !== false) {
    ctx.save();
    ctx.shadowColor = `rgba(10, 8, 6, ${Math.min(0.45, shOpacity * 0.72)})`;
    ctx.shadowBlur = 5;
    ctx.shadowOffsetX = 0;
    ctx.shadowOffsetY = 1.5;
    ctx.fillStyle = '#f2f0ea';
    ctx.fillRect(pad, pad, pageW, pageH);
    ctx.restore();
  }

  // 3. Paper thickness physical rim (layered subtle edge steps at bottom & right)
  const thickness = effVal(effects, 'paperThickness', 'paperThicknessOn');
  if (thickness > 0.05) {
    const layers = Math.max(1, Math.round(thickness * 4));
    for (let i = layers; i >= 1; i--) {
      ctx.fillStyle = i % 2 === 0 ? '#dcd8ce' : '#e8e4da';
      ctx.fillRect(pad + i * 0.9, pad + i * 1.15, pageW, pageH);
    }
  }

  ctx.restore();
}

/**
 * Draws a physical paper substrate (2K photo texture or procedural ruling),
 * optional custom background image, headers/footers, holes & binding.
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

  // Base fill
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, width, height);

  if (isRaw) return;

  // Draw photorealistic 2K texture if this is a photo-backed paper preset
  if (preset.photoBacked && preset.textureUrl) {
    const img = getTextureImage(preset.textureUrl);
    if (img) {
      ctx.save();
      drawImageCover(ctx, img, 0, 0, width, height, pageSeed);
      // Optional tint blend if user overrode paper background color
      if (customPaper.bgColor && customPaper.bgColor !== preset.bg) {
        ctx.globalCompositeOperation = 'multiply';
        ctx.globalAlpha = 0.45;
        ctx.fillStyle = customPaper.bgColor;
        ctx.fillRect(0, 0, width, height);
      }
      ctx.restore();
    }
  }

  // Custom uploaded paper background image
  if (opts.customPaperImage && typeof opts.customPaperImage === 'object') {
    try {
      ctx.save();
      drawImageCover(ctx, opts.customPaperImage, 0, 0, width, height, pageSeed);
      ctx.restore();
    } catch { /* ignore */ }
  }

  // Discoloration / aging wash
  const discol = preset.vintageTone
    ? Math.max(0.28, effVal(effects, 'discoloration', 'discolorationOn'))
    : effVal(effects, 'discoloration', 'discolorationOn');
  if (discol > 0.02) {
    ctx.save();
    const edgeGrad = ctx.createRadialGradient(
      width * 0.5, height * 0.48, Math.min(width, height) * 0.22,
      width * 0.5, height * 0.5, Math.max(width, height) * 0.74
    );
    edgeGrad.addColorStop(0, `rgba(210, 186, 138, ${Math.min(0.14, discol * 0.14)})`);
    edgeGrad.addColorStop(1, `rgba(148, 112, 68, ${Math.min(0.42, discol * 0.36)})`);
    ctx.fillStyle = edgeGrad;
    ctx.fillRect(0, 0, width, height);
    ctx.restore();
  }

  // Extra fine paper fiber grain
  const grainAmt = effVal(effects, 'grain', 'grainOn');
  if ((grainAmt > 0.04 && !preset.photoBacked) || grainAmt > 0.26 || preset.heavyGrain || preset.fiberFlecks) {
    ctx.save();
    const effGrain = preset.heavyGrain ? Math.max(0.5, grainAmt) : grainAmt;
    const count = Math.round(280 + effGrain * 560);
    ctx.globalAlpha = Math.min(0.12, (preset.photoBacked ? effGrain * 0.05 : effGrain * 0.08));
    ctx.fillStyle = preset.vintageTone ? '#5c4932' : '#4a4740';
    for (let i = 0; i < count; i++) {
      const rx = getNoiseHash(i * 19.1, pageSeed) * width;
      const ry = getNoiseHash(i * 37.7, pageSeed) * height;
      const rw = 1 + getNoiseHash(i * 7.3, pageSeed) * 2.4;
      ctx.fillRect(rx, ry, rw, 1);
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
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(width, y);
        ctx.stroke();
      }
      if (preset.header) {
        ctx.strokeStyle = lineColor;
        ctx.lineWidth = Math.max(1.2, lineWidth * 1.15);
        ctx.beginPath();
        ctx.moveTo(0, topMargin - spacing);
        ctx.lineTo(width, topMargin - spacing);
        if (pattern === 'exam' || pattern === 'assignment') {
          ctx.moveTo(0, topMargin - spacing + 3.5);
          ctx.lineTo(width, topMargin - spacing + 3.5);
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
        ctx.beginPath();
        ctx.moveTo(ruleX, 0);
        ctx.lineTo(ruleX, height);
        if (preset.doubleMargin || (pattern === 'ruled' && opts.paperStyle === 'ruled_margin')) {
          ctx.moveTo(ruleX + 4, 0);
          ctx.lineTo(ruleX + 4, height);
        }
        ctx.stroke();
      }
      if (preset.rightMarginRule && marginColor !== 'transparent') {
        const rx = width - (customPaper.marginRight ?? preset.marginRight ?? 46);
        ctx.strokeStyle = marginColor;
        ctx.lineWidth = 1.05;
        ctx.beginPath();
        ctx.moveTo(rx, 0);
        ctx.lineTo(rx, height);
        ctx.stroke();
      }
      if (pattern === 'cornell') {
        const sumY = height - Math.max(96, preset.marginBottom || 112);
        ctx.strokeStyle = marginColor;
        ctx.lineWidth = 1.25;
        ctx.beginPath();
        ctx.moveTo(0, sumY);
        ctx.lineTo(width, sumY);
        ctx.stroke();
        ctx.fillStyle = 'rgba(130, 88, 96, 0.55)';
        ctx.font = '600 10px Inter, sans-serif';
        ctx.fillText('CUES', 24, topMargin - spacing + 18);
        ctx.fillText('SUMMARY', 24, sumY + 18);
      }
    } else if (pattern === 'double_line') {
      ctx.strokeStyle = lineColor;
      ctx.lineWidth = lineWidth;
      const inner = Math.max(9, spacing * 0.34);
      for (let y = topMargin; y < bottomStop; y += spacing) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(width, y);
        ctx.moveTo(0, y - inner);
        ctx.lineTo(width, y - inner);
        ctx.stroke();
      }
      if (marginColor !== 'transparent') {
        ctx.strokeStyle = marginColor;
        ctx.beginPath();
        ctx.moveTo(mX, 0);
        ctx.lineTo(mX, height);
        ctx.stroke();
      }
    } else if (pattern === 'four_line') {
      const gap = Math.max(7, Math.min(11, spacing * 0.22));
      for (let y = topMargin; y < bottomStop; y += spacing) {
        ctx.strokeStyle = marginColor;
        ctx.lineWidth = 0.85;
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(width, y);
        ctx.moveTo(0, y - gap * 3);
        ctx.lineTo(width, y - gap * 3);
        ctx.stroke();
        ctx.strokeStyle = lineColor;
        ctx.lineWidth = 0.8;
        ctx.beginPath();
        ctx.moveTo(0, y - gap);
        ctx.lineTo(width, y - gap);
        ctx.moveTo(0, y - gap * 2);
        ctx.lineTo(width, y - gap * 2);
        ctx.stroke();
      }
    } else if (pattern === 'grid' || pattern === 'engineering' || pattern === 'coordinate' || pattern === 'lab') {
      ctx.strokeStyle = lineColor;
      ctx.lineWidth = lineWidth;
      for (let y = topMargin - gridStep * 2; y < height; y += gridStep) {
        if (y < 0) continue;
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(width, y);
        ctx.stroke();
      }
      for (let x = 0; x < width; x += gridStep) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, height);
        ctx.stroke();
      }
      if (pattern === 'engineering' || pattern === 'coordinate' || pattern === 'lab') {
        ctx.strokeStyle = marginColor;
        ctx.lineWidth = lineWidth * 1.15;
        const major = gridStep * 5;
        for (let y = topMargin - gridStep * 2; y < height; y += major) {
          if (y < 0) continue;
          ctx.beginPath();
          ctx.moveTo(0, y);
          ctx.lineTo(width, y);
          ctx.stroke();
        }
        for (let x = 0; x < width; x += major) {
          ctx.beginPath();
          ctx.moveTo(x, 0);
          ctx.lineTo(x, height);
          ctx.stroke();
        }
      }
      if (pattern === 'coordinate') {
        const cx = Math.round(width / 2 / gridStep) * gridStep;
        const cy = Math.round(height / 2 / gridStep) * gridStep;
        ctx.strokeStyle = 'rgba(54, 68, 96, 0.72)';
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(0, cy);
        ctx.lineTo(width, cy);
        ctx.moveTo(cx, 0);
        ctx.lineTo(cx, height);
        ctx.stroke();
      }
      if (pattern === 'lab') {
        ctx.strokeStyle = marginColor;
        ctx.lineWidth = 1.2;
        ctx.strokeRect(36, 30, width - 72, height - 68);
        ctx.fillStyle = 'rgba(72, 92, 84, 0.68)';
        ctx.font = '600 10px Inter, sans-serif';
        ctx.fillText('EXPERIMENT / PROJECT:', 48, 52);
        ctx.fillText('DATE:', width - 210, 52);
        ctx.fillText('SIGNATURE: ____________________', width - 260, height - 44);
      }
    } else if (pattern === 'dot') {
      ctx.fillStyle = lineColor;
      const r = Math.max(0.85, lineWidth * 0.9);
      for (let y = Math.max(24, topMargin - dotStep); y < height - 24; y += dotStep) {
        for (let x = 28; x < width - 24; x += dotStep) {
          ctx.beginPath();
          ctx.arc(x, y, r, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    } else if (pattern === 'isometric') {
      ctx.strokeStyle = lineColor;
      ctx.lineWidth = lineWidth;
      const step = gridStep;
      const dx = (step * Math.sqrt(3)) / 2;
      for (let x = -height; x < width + height; x += dx) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x + height * Math.sqrt(3), height);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x - height * Math.sqrt(3), height);
        ctx.stroke();
      }
      for (let x = 0; x < width; x += dx) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, height);
        ctx.stroke();
      }
    }
    ctx.restore();
  }

  // Optional header & footer text
  if (customPaper.headerText) {
    ctx.fillStyle = 'rgba(78, 72, 68, 0.72)';
    ctx.font = '500 12px Inter, sans-serif';
    ctx.fillText(customPaper.headerText, mX + 6, 36);
  }
  if (customPaper.footerText) {
    ctx.fillStyle = 'rgba(78, 72, 68, 0.65)';
    ctx.font = '500 11px Inter, sans-serif';
    ctx.fillText(customPaper.footerText, mX + 6, height - 22);
  }

  // Punched holes
  const showHoles = (preset.holes && effects.mode !== 'clean_no_holes') || effects.punchedHoles > 0.2;
  if (showHoles) {
    const holeAlpha = effects.punchedHoles > 0 ? Math.min(1, effects.punchedHoles) : 0.92;
    const holeYs = [130, height / 2, height - 130];
    for (let hIdx = 0; hIdx < holeYs.length; hIdx++) {
      const hy = holeYs[hIdx] + (getNoiseHash(hIdx * 11, pageSeed) - 0.5) * 2.2;
      ctx.save();
      ctx.globalAlpha = holeAlpha;
      ctx.beginPath();
      ctx.arc(32, hy, 11, 0, Math.PI * 2);
      ctx.fillStyle = opts.uiTheme === 'light' ? '#ddd8d2' : '#29292d';
      ctx.fill();
      ctx.strokeStyle = 'rgba(0,0,0,0.22)';
      ctx.lineWidth = 1;
      ctx.stroke();
      ctx.restore();
    }
  }

  // Spiral / notebook binding
  if (effects.spiralBinding > 0.08) {
    ctx.save();
    const count = Math.floor(height / 36);
    for (let i = 1; i < count; i++) {
      const sy = i * 36;
      ctx.globalAlpha = Math.min(1, effects.spiralBinding * 0.95);
      ctx.fillStyle = '#333138';
      ctx.beginPath();
      ctx.arc(24, sy, 6, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#5a5761';
      ctx.lineWidth = 3.2;
      ctx.beginPath();
      ctx.arc(8, sy, 18, -0.55, 0.55);
      ctx.stroke();
    }
    ctx.restore();
  } else if (effects.notebookBinding > 0.08) {
    ctx.save();
    const bindGrad = ctx.createLinearGradient(0, 0, 26, 0);
    bindGrad.addColorStop(0, `rgba(28, 25, 32, ${0.42 * effects.notebookBinding})`);
    bindGrad.addColorStop(1, 'rgba(28, 25, 32, 0)');
    ctx.fillStyle = bindGrad;
    ctx.fillRect(0, 0, 26, height);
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
    ctx.beginPath();
    ctx.moveTo(x, marginTop - 22);
    ctx.lineTo(x, height - marginBottom);
    ctx.stroke();
  }
  ctx.restore();
}

/**
 * Applies all 12 physical paper effects, directional/corner/crease/photographer shadows,
 * and 10 physically inspired lighting modes directly over the composited page+ink canvas.
 */
export function applyCameraLightingAndSpine(ctx, width, height, opts = {}, pageIndex = 0) {
  if (opts.compareRawPaper) return;
  const effects = { ...DEFAULT_PAPER_EFFECTS, ...(opts.paperEffects || {}) };
  const isClean = effects.mode === 'clean' && !opts._forceRealistic;
  const pageSeed = pageSeedFor(opts, pageIndex);

  // 1. Binding curvature shadow along left spine
  const bindingCurve = isClean ? 0 : effVal(effects, 'pageCurvature', 'bindingCurvatureOn');
  if (bindingCurve > 0.03) {
    const span = 44 + bindingCurve * 44;
    const spineGrad = ctx.createLinearGradient(0, 0, span, 0);
    spineGrad.addColorStop(0, `rgba(24, 22, 20, ${0.26 * bindingCurve})`);
    spineGrad.addColorStop(0.45, `rgba(28, 25, 22, ${0.09 * bindingCurve})`);
    spineGrad.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = spineGrad;
    ctx.fillRect(0, 0, span, height);
  }

  // 2. Edge curl shading along outer right/bottom borders
  const curl = effVal(effects, 'edgeCurl', 'edgeCurlOn');
  if (curl > 0.03) {
    const cr = ctx.createLinearGradient(width - 42, 0, width, 0);
    cr.addColorStop(0, 'rgba(0,0,0,0)');
    cr.addColorStop(0.6, `rgba(255,255,252,${curl * 0.16})`);
    cr.addColorStop(1, `rgba(38,34,28,${curl * 0.24})`);
    ctx.fillStyle = cr;
    ctx.fillRect(width - 42, 0, 42, height);

    const cb = ctx.createLinearGradient(0, height - 38, 0, height);
    cb.addColorStop(0, 'rgba(0,0,0,0)');
    cb.addColorStop(0.65, `rgba(255,255,252,${curl * 0.14})`);
    cb.addColorStop(1, `rgba(38,34,28,${curl * 0.22})`);
    ctx.fillStyle = cb;
    ctx.fillRect(0, height - 38, width, 38);
  }

  // 3. Horizontal & vertical fold creases + general Paper Crease
  const creaseAmt = effVal(effects, 'paperCrease', 'paperCreaseOn');
  const hFold = Math.max(effects.horizontalFold || 0, creaseAmt * 0.72);
  if (hFold > 0.04) {
    const fy = height * (0.48 + (getNoiseHash(3, pageSeed) - 0.5) * 0.04);
    const a = Math.min(0.36, hFold * 0.30);
    const g = ctx.createLinearGradient(0, fy - 14, 0, fy + 14);
    g.addColorStop(0, 'rgba(0,0,0,0)');
    g.addColorStop(0.45, `rgba(30,28,24,${a * 0.52})`);
    g.addColorStop(0.5, `rgba(255,255,252,${a * 0.70})`);
    g.addColorStop(0.55, `rgba(30,28,24,${a * 0.80})`);
    g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, fy - 14, width, 28);
  }
  const vFold = Math.max(effects.verticalFold || 0, creaseAmt * 0.45);
  if (vFold > 0.04) {
    const fx = width * 0.5;
    const a = Math.min(0.32, vFold * 0.28);
    const g = ctx.createLinearGradient(fx - 14, 0, fx + 14, 0);
    g.addColorStop(0, 'rgba(0,0,0,0)');
    g.addColorStop(0.46, `rgba(30,28,24,${a * 0.48})`);
    g.addColorStop(0.5, `rgba(255,255,252,${a * 0.62})`);
    g.addColorStop(0.54, `rgba(30,28,24,${a * 0.74})`);
    g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g;
    ctx.fillRect(fx - 14, 0, 28, height);
  }
  if (effects.diagonalCrease > 0.04) {
    ctx.save();
    ctx.strokeStyle = `rgba(35, 32, 28, ${effects.diagonalCrease * 0.20})`;
    ctx.lineWidth = 2.0;
    ctx.beginPath();
    ctx.moveTo(width * 0.14, 0);
    ctx.lineTo(width, height * 0.72);
    ctx.stroke();
    ctx.strokeStyle = `rgba(255, 255, 250, ${effects.diagonalCrease * 0.26})`;
    ctx.lineWidth = 1.3;
    ctx.beginPath();
    ctx.moveTo(width * 0.14 + 2, 0);
    ctx.lineTo(width, height * 0.72 + 2);
    ctx.stroke();
    ctx.restore();
  }

  // 4. Minor Fold Effect (soft organic page-turning marks)
  const mf = effVal(effects, 'minorFold', 'minorFoldOn');
  if (mf > 0.03) {
    ctx.save();
    const creases = [
      [width * 0.02, height * 0.24, width * 0.34, height * 0.16],
      [width * 0.70, height * 0.04, width * 0.98, height * 0.20],
      [width * 0.0, height * 0.74, width * 0.26, height * 0.86],
      [width * 0.76, height * 0.78, width * 1.0, height * 0.64],
    ];
    creases.forEach(([x1, y1, x2, y2], idx) => {
      const jy = (getNoiseHash(idx * 17.1, pageSeed + 5) - 0.5) * 22;
      ctx.strokeStyle = `rgba(36, 32, 26, ${mf * 0.11})`;
      ctx.lineWidth = 2.8;
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.quadraticCurveTo((x1 + x2) / 2, (y1 + y2) / 2 + jy, x2, y2);
      ctx.stroke();
      ctx.strokeStyle = `rgba(255, 255, 250, ${mf * 0.18})`;
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(x1, y1 - 1.4);
      ctx.quadraticCurveTo((x1 + x2) / 2, (y1 + y2) / 2 + jy - 1.4, x2, y2 - 1.4);
      ctx.stroke();
    });
    ctx.restore();
  }

  // 5. Subtle Paper Wrinkles
  const wr = effVal(effects, 'wrinkles', 'wrinklesOn');
  if (wr > 0.03) {
    ctx.save();
    const n = Math.round(5 + wr * 14);
    for (let i = 0; i < n; i++) {
      const wx = getNoiseHash(i * 17.3, pageSeed + 31) * width;
      const wy = getNoiseHash(i * 29.7, pageSeed + 31) * height;
      const len = 42 + getNoiseHash(i * 7.1, pageSeed) * 130;
      const ang = getNoiseHash(i * 13.3, pageSeed) * Math.PI * 2;
      const ex = wx + Math.cos(ang) * len;
      const ey = wy + Math.sin(ang) * len;
      ctx.strokeStyle = `rgba(32, 30, 26, ${wr * 0.08})`;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(wx, wy);
      ctx.quadraticCurveTo((wx + ex) / 2 + 10, (wy + ey) / 2 - 7, ex, ey);
      ctx.stroke();
    }
    ctx.restore();
  }

  // 6. Corner Fold / Dog-ear
  const earAmt = effVal(effects, 'foldedCorner', 'cornerFoldOn') || Number(effects.dogEar || 0);
  if (earAmt > 0.06) {
    const ear = Math.round(24 + earAmt * 44);
    ctx.save();
    ctx.fillStyle = opts.uiTheme === 'light' ? '#e8e4dd' : '#26262a';
    ctx.beginPath();
    ctx.moveTo(width - ear, 0);
    ctx.lineTo(width, 0);
    ctx.lineTo(width, ear);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = 'rgba(0,0,0,0.16)';
    ctx.beginPath();
    ctx.moveTo(width - ear, 0);
    ctx.lineTo(width - ear - 4, ear + 5);
    ctx.lineTo(width, ear);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#ece7db';
    ctx.strokeStyle = 'rgba(80,72,62,0.28)';
    ctx.lineWidth = 0.8;
    ctx.beginPath();
    ctx.moveTo(width - ear, 0);
    ctx.lineTo(width - ear, ear);
    ctx.lineTo(width, ear);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  // 7. Edge Imperfections & Torn Edge
  const edgeImp = effVal(effects, 'edgeImperfections', 'edgeImperfectionsOn');
  if (edgeImp > 0.05 || effects.tornEdge > 0.08) {
    const amt = Math.max(edgeImp * 0.45, effects.tornEdge || 0);
    ctx.save();
    ctx.fillStyle = opts.uiTheme === 'light' ? '#e8e4dd' : '#26262a';
    ctx.beginPath();
    ctx.moveTo(width, 0);
    for (let y = 0; y <= height; y += 16) {
      ctx.lineTo(width - getNoiseHash(y * 0.7, pageSeed + 88) * 7.5 * amt, y);
    }
    ctx.lineTo(width, height);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  // 8. Directional & Optional Photographer / Smartphone Shadow
  const shInt = Math.max(Number(effects.shadowIntensity ?? 0), Number(effects.shadowEffect ?? 0));
  if (shInt > 0.03) {
    const dirRad = ((Number(effects.shadowDirection ?? 325) - 90) * Math.PI) / 180;
    const ox = Math.cos(dirRad);
    const oy = Math.sin(dirRad);
    ctx.save();
    const g = ctx.createLinearGradient(
      width * (0.5 - ox * 0.55), height * (0.5 - oy * 0.55),
      width * (0.5 + ox * 0.65), height * (0.5 + oy * 0.65)
    );
    g.addColorStop(0, 'rgba(0,0,0,0)');
    g.addColorStop(0.55, `rgba(24, 24, 30, ${shInt * 0.10})`);
    g.addColorStop(1, `rgba(18, 20, 28, ${shInt * 0.24})`);
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, width, height);
    ctx.restore();
  }

  if (effects.photographerShadowOn && Number(effects.photographerShadow || 0) > 0.03) {
    const ps = Math.min(1, Number(effects.photographerShadow));
    const handGrad = ctx.createRadialGradient(
      width * 0.16, height * 0.96, width * 0.06,
      width * 0.30, height * 0.88, width * 0.58
    );
    handGrad.addColorStop(0, `rgba(14, 16, 22, ${ps * 0.34})`);
    handGrad.addColorStop(0.55, `rgba(20, 22, 28, ${ps * 0.14})`);
    handGrad.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = handGrad;
    ctx.fillRect(0, 0, width, height);
  }

  // 9. Realistic Lighting Engine (10 modes + Brightness/Contrast/Exposure/Temp/Direction/Falloff)
  const lightDir = ((Number(effects.lightDirection ?? 325) - 90) * Math.PI) / 180;
  const falloff = Math.max(0, Number(effects.lightFalloff ?? 0.14));
  if (falloff > 0.03 && !isClean) {
    const fx = width * (0.5 + Math.cos(lightDir) * 0.24);
    const fy = height * (0.5 + Math.sin(lightDir) * 0.24);
    const lamp = ctx.createRadialGradient(
      fx, fy, width * 0.16,
      width * 0.5, height * 0.52, Math.max(width, height) * 0.86
    );
    lamp.addColorStop(0, 'rgba(255, 253, 248, 0.03)');
    lamp.addColorStop(0.62, `rgba(26, 26, 32, ${falloff * 0.14})`);
    lamp.addColorStop(1, `rgba(16, 18, 26, ${Math.min(0.46, falloff * 0.34)})`);
    ctx.fillStyle = lamp;
    ctx.fillRect(0, 0, width, height);
  }

  // Color temperature tint (-0.6 cool blue ↔ +0.6 warm tungsten)
  const temp = Number(effects.lightTemperature ?? 0);
  if (Math.abs(temp) > 0.03) {
    ctx.save();
    if (temp > 0) {
      ctx.fillStyle = `rgba(255, 200, 118, ${Math.min(0.24, temp * 0.28)})`;
    } else {
      ctx.fillStyle = `rgba(156, 198, 248, ${Math.min(0.20, Math.abs(temp) * 0.24)})`;
    }
    ctx.fillRect(0, 0, width, height);
    ctx.restore();
  }

  // Exposure & brightness wash
  const expShift = Number(effects.lightExposure ?? 0) + Number(effects.lightBrightness ?? 0);
  if (Math.abs(expShift) > 0.02) {
    ctx.save();
    if (expShift > 0) {
      ctx.fillStyle = `rgba(255, 255, 252, ${Math.min(0.22, expShift * 0.42)})`;
    } else {
      ctx.fillStyle = `rgba(12, 12, 16, ${Math.min(0.28, Math.abs(expShift) * 0.52)})`;
    }
    ctx.fillRect(0, 0, width, height);
    ctx.restore();
  }

  // Dedicated Night Study Lamp warm cone
  const nl = Number(effects.nightLight ?? 0);
  if (nl > 0.04) {
    ctx.save();
    const lamp = ctx.createRadialGradient(
      width * 0.84, height * 0.12, width * 0.06,
      width * 0.72, height * 0.28, Math.max(width, height) * 0.88
    );
    lamp.addColorStop(0, `rgba(255, 210, 128, ${nl * 0.30})`);
    lamp.addColorStop(0.45, `rgba(232, 174, 88, ${nl * 0.14})`);
    lamp.addColorStop(0.82, `rgba(38, 36, 56, ${nl * 0.28})`);
    lamp.addColorStop(1, `rgba(18, 18, 32, ${nl * 0.44})`);
    ctx.fillStyle = lamp;
    ctx.fillRect(0, 0, width, height);
    ctx.restore();
  }

  // Delicate paper border definition
  ctx.strokeStyle = 'rgba(60, 52, 44, 0.14)';
  ctx.lineWidth = 1;
  ctx.strokeRect(0.5, 0.5, width - 1, height - 1);

  // Scanner look highlight boost
  if (effects.scannerLook > 0.04) {
    ctx.save();
    ctx.fillStyle = `rgba(255, 255, 255, ${effects.scannerLook * 0.14})`;
    ctx.fillRect(0, 0, width, height);
    ctx.restore();
  }
}

/**
 * Optional Smartphone Camera post-processing pass on the final composited canvas:
 * subtle rotation, perspective wedge simulation, sensor grain tile, vignette, white-balance jitter.
 */
export function applyCameraPostProcess(canvas, effects = {}, seed = 4219) {
  if (!canvas || typeof document === 'undefined') return;
  const rot = Number(effects.cameraRotation ?? 0);
  const persp = Number(effects.cameraPerspective ?? 0);
  const sNoise = Number(effects.sensorNoise ?? 0);
  const vig = Number(effects.vignette ?? 0);
  const motion = Number(effects.motionBlur ?? 0);
  const wbVar = Number(effects.whiteBalanceVariation ?? 0);
  const contrast = Number(effects.lightContrast ?? 0);

  if (Math.abs(rot) < 0.08 && persp < 0.02 && sNoise < 0.02 && vig < 0.02 && motion < 0.02 && wbVar < 0.02) {
    return;
  }

  const w = canvas.width;
  const h = canvas.height;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  // Snapshot once ONLY when geometric transform (rotation/perspective/motion) is requested
  if (Math.abs(rot) >= 0.08 || persp >= 0.02 || motion >= 0.04) {
    const snap = document.createElement('canvas');
    snap.width = w;
    snap.height = h;
    snap.getContext('2d').drawImage(canvas, 0, 0);

    ctx.save();
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.fillStyle = '#2a2826';
    ctx.fillRect(0, 0, w, h);

    const rad = (rot * Math.PI) / 180;
    const zoomFix = 1 + Math.abs(Math.sin(rad)) * 0.14 + persp * 0.08;
    ctx.translate(w / 2, h / 2);
    ctx.rotate(rad);
    ctx.scale(zoomFix, zoomFix);
    ctx.translate(-w / 2, -h / 2);

    if (persp >= 0.02) {
      // Smooth horizontal strip perspective trapezoid (top slightly narrower than bottom)
      const strips = 48;
      const sh = h / strips;
      const taper = Math.min(0.11, persp * 0.09);
      for (let i = 0; i < strips; i++) {
        const t = i / strips;
        const inset = w * taper * (1 - t);
        ctx.drawImage(snap, 0, i * sh, w, sh + 1, inset, i * sh, w - inset * 2, sh + 1);
      }
    } else {
      ctx.drawImage(snap, 0, 0);
    }

    // Ultra-subtle handheld motion blur ghost
    if (motion >= 0.04) {
      ctx.globalAlpha = Math.min(0.16, motion * 0.22);
      ctx.drawImage(snap, motion * 4, motion * 1.5);
    }
    ctx.restore();
  }

  ctx.save();
  ctx.setTransform(1, 0, 0, 1, 0, 0);

  // Subtle photographic sensor noise tile
  if (sNoise >= 0.03) {
    const tile = getNoiseTile();
    if (tile) {
      const pat = ctx.createPattern(tile, 'repeat');
      if (pat) {
        ctx.globalCompositeOperation = 'overlay';
        ctx.globalAlpha = Math.min(0.16, sNoise * 0.22);
        ctx.fillStyle = pat;
        ctx.fillRect(0, 0, w, h);
        ctx.globalCompositeOperation = 'source-over';
      }
    }
  }

  // Subtle optical vignette
  if (vig >= 0.03) {
    const vg = ctx.createRadialGradient(
      w * 0.5, h * 0.48, Math.min(w, h) * 0.28,
      w * 0.5, h * 0.5, Math.max(w, h) * 0.74
    );
    vg.addColorStop(0, 'rgba(0,0,0,0)');
    vg.addColorStop(1, `rgba(18, 16, 16, ${Math.min(0.38, vig * 0.46)})`);
    ctx.fillStyle = vg;
    ctx.fillRect(0, 0, w, h);
  }

  // Micro white-balance variation across pages
  if (wbVar >= 0.03) {
    const shift = (getNoiseHash(47, seed) - 0.5) * wbVar;
    ctx.fillStyle = shift >= 0
      ? `rgba(255, 224, 180, ${Math.min(0.08, Math.abs(shift) * 0.35)})`
      : `rgba(185, 212, 255, ${Math.min(0.08, Math.abs(shift) * 0.35)})`;
    ctx.fillRect(0, 0, w, h);
  }

  // Gentle contrast curve emulation
  if (contrast >= 0.08) {
    ctx.globalCompositeOperation = 'soft-light';
    ctx.globalAlpha = Math.min(0.18, contrast * 0.36);
    ctx.fillStyle = '#808080';
    ctx.fillRect(0, 0, w, h);
  }

  ctx.restore();
}

export default {
  drawSurfaceBorderFrame,
  drawPaperBackground,
  drawColumnDividers,
  applyCameraLightingAndSpine,
  applyCameraPostProcess,
};
