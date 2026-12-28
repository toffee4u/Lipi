/**
 * Lipi Advanced Paper Studio & Physical Stationery Compositor (`src/render/paper.js`)
 * Renders all 30+ customizable paper presets, intelligent baseline ruling,
 * column dividers for cheat-sheet layouts, and layered physical paper realism effects
 * (horizontal/vertical folds, diagonal creases, folded corners, dog-ears, wrinkles,
 * fiber grain, surface texture, edge shadows, spine curvature, notebook/spiral binding,
 * punched holes, torn edges, discoloration, illumination variation, scanner look).
 *
 * Keeps all legacy Lipi exports (`PAGE_SEED_STRIDE`, `drawPaperBackground`,
 * `drawColumnDividers`, `applyCameraLightingAndSpine`) 100% compatible.
 */

import * as noiseMod from '../core/noise.js';
import { getPaperPreset, DEFAULT_PAPER_EFFECTS } from '../engines/paper-engine/presets.js';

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

/**
 * Draws a physical paper substrate, ruling pattern, margins, header/footer boxes,
 * and optional custom background image for `pageIndex`.
 */
export function drawPaperBackground(ctx, width, height, lineSpacing, topMargin, leftMargin, opts = {}, pageIndex = 0) {
    const pageSeed = pageSeedFor(opts, pageIndex);
    const preset = getPaperPreset(opts.paperStyle || 'ruled_margin');
    const customPaper = opts.paperCustom || {};
    const effects = { ...DEFAULT_PAPER_EFFECTS, ...(opts.paperEffects || {}) };

    const bg = customPaper.bgColor || preset.bg || '#fcfaf2';
    const lineColor = customPaper.lineColor || preset.lineColor || 'rgba(116, 169, 216, 0.52)';
    const marginColor = customPaper.marginColor || preset.marginColor || 'rgba(219, 105, 118, 0.58)';
    const lineWidth = Number(customPaper.lineThickness) > 0 ? Number(customPaper.lineThickness) : (preset.lineWidth || 1.0);
    const spacing = Number(customPaper.lineSpacing) > 10 ? Number(customPaper.lineSpacing) : (lineSpacing || preset.lineSpacing || 34);
    const gridStep = Number(customPaper.gridSpacing) > 6 ? Number(customPaper.gridSpacing) : (preset.gridSpacing || Math.max(12, spacing / 2));
    const dotStep = Number(customPaper.dotSpacing) > 6 ? Number(customPaper.dotSpacing) : gridStep;

    // Base substrate fill
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, width, height);

    // Custom uploaded paper background image
    if (opts.customPaperImage && typeof opts.customPaperImage === 'object') {
        try {
            ctx.save();
            ctx.drawImage(opts.customPaperImage, 0, 0, width, height);
            ctx.restore();
        } catch { /* ignore broken image */ }
    }

    // Discoloration / vintage aging wash
    const discol = preset.vintageTone ? Math.max(0.28, effects.discoloration) : effects.discoloration;
    if (discol > 0.02) {
        ctx.save();
        const edgeGrad = ctx.createRadialGradient(
            width * 0.5, height * 0.48, Math.min(width, height) * 0.25,
            width * 0.5, height * 0.5, Math.max(width, height) * 0.72
        );
        edgeGrad.addColorStop(0, 'rgba(196, 166, 118, 0)');
        edgeGrad.addColorStop(1, `rgba(148, 112, 68, ${Math.min(0.45, discol * 0.36)})`);
        ctx.fillStyle = edgeGrad;
        ctx.fillRect(0, 0, width, height);
        ctx.restore();
    }

    // Surface fiber grain & recycled flecks
    const grainAmt = Math.max(opts.paperGrain ?? 0, effects.grain ?? 0);
    if (grainAmt > 0.04 || preset.heavyGrain || preset.fiberFlecks) {
        ctx.save();
        const effGrain = preset.heavyGrain ? Math.max(0.55, grainAmt) : grainAmt;
        const count = Math.round(280 + effGrain * 520);
        ctx.globalAlpha = Math.min(0.14, effGrain * 0.075);
        ctx.fillStyle = preset.vintageTone ? '#5c4932' : '#475569';
        for (let i = 0; i < count; i++) {
            const rx = getNoiseHash(i * 19.1, pageSeed) * width;
            const ry = getNoiseHash(i * 37.7, pageSeed) * height;
            const rw = 1 + getNoiseHash(i * 7.3, pageSeed) * 2.4;
            ctx.fillRect(rx, ry, rw, 1);
        }
        if (preset.fiberFlecks) {
            ctx.globalAlpha = 0.22;
            ctx.fillStyle = '#736652';
            for (let i = 0; i < 160; i++) {
                const fx = getNoiseHash(i * 51.3, pageSeed + 9) * width;
                const fy = getNoiseHash(i * 23.9, pageSeed + 9) * height;
                ctx.fillRect(fx, fy, 1.5 + getNoiseHash(i, pageSeed) * 3, 1.1);
            }
        }
        ctx.restore();
    }

    // Subtle paper surface cross-weave texture
    if (effects.surfaceTexture > 0.04) {
        ctx.save();
        ctx.strokeStyle = `rgba(92, 84, 72, ${effects.surfaceTexture * 0.032})`;
        ctx.lineWidth = 0.6;
        for (let y = 0; y < height; y += 6) {
            ctx.beginPath();
            ctx.moveTo(0, y);
            ctx.lineTo(width, y);
            ctx.stroke();
        }
        ctx.restore();
    }

    const pattern = preset.pattern || 'plain';
    const bottomStop = height - (customPaper.marginBottom ?? preset.marginBottom ?? 35);
    const mX = customPaper.marginLeft ?? leftMargin;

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

        // Exam / assignment header box fields
        if (pattern === 'exam' || pattern === 'assignment') {
            ctx.strokeStyle = marginColor;
            ctx.lineWidth = 0.9;
            ctx.font = '500 11px Inter, sans-serif';
            ctx.fillStyle = 'rgba(84, 78, 72, 0.72)';
            const labelY = Math.max(28, topMargin - spacing - 14);
            ctx.fillText(pattern === 'exam' ? 'Name: ____________________   Roll No: __________   Date: _________' : 'Title: _____________________   Course: _________   Date: _________', Math.max(mX + 8, 96), labelY);
        }

        // Left vertical margin rule
        if ((preset.singleMargin || preset.doubleMargin || pattern === 'cornell') && marginColor !== 'transparent') {
            const ruleX = pattern === 'cornell' ? Math.max(198, Math.min(230, mX - 10)) : mX;
            ctx.strokeStyle = marginColor;
            ctx.lineWidth = 1.15;
            ctx.beginPath();
            ctx.moveTo(ruleX, 0);
            ctx.lineTo(ruleX, height);
            if (preset.doubleMargin || pattern === 'ruled' && opts.paperStyle === 'ruled_margin') {
                ctx.moveTo(ruleX + 4, 0);
                ctx.lineTo(ruleX + 4, height);
            }
            ctx.stroke();
        }

        // Right vertical margin rule (double-margin notebook)
        if (preset.rightMarginRule && marginColor !== 'transparent') {
            const rx = width - (customPaper.marginRight ?? preset.marginRight ?? 46);
            ctx.strokeStyle = marginColor;
            ctx.lineWidth = 1.05;
            ctx.beginPath();
            ctx.moveTo(rx, 0);
            ctx.lineTo(rx, height);
            ctx.stroke();
        }

        // Cornell summary section rule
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
        // Major grid lines every 5 squares on engineering/coordinate/lab paper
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
        const dx = step * Math.sqrt(3) / 2;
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

    // Optional header & footer text
    const headerText = customPaper.headerText || '';
    const footerText = customPaper.footerText || '';
    if (headerText) {
        ctx.fillStyle = 'rgba(78, 72, 68, 0.72)';
        ctx.font = '500 12px Inter, sans-serif';
        ctx.fillText(headerText, mX + 6, 36);
    }
    if (footerText) {
        ctx.fillStyle = 'rgba(78, 72, 68, 0.65)';
        ctx.font = '500 11px Inter, sans-serif';
        ctx.fillText(footerText, mX + 6, height - 22);
    }

    // Punched holes (preset or physical effect slider)
    const showHoles = (preset.holes && effects.mode !== 'clean_no_holes') || effects.punchedHoles > 0.2;
    if (showHoles && (opts.paperStyle !== 'ruled_margin' || effects.mode === 'realistic' || preset.holes)) {
        const holeAlpha = effects.punchedHoles > 0 ? Math.min(1, effects.punchedHoles) : 0.92;
        const holeYs = [130, height / 2, height - 130];
        for (let hIdx = 0; hIdx < holeYs.length; hIdx++) {
            const hy = holeYs[hIdx] + (getNoiseHash(hIdx * 11, pageSeed) - 0.5) * 2.2;
            ctx.save();
            ctx.globalAlpha = holeAlpha;
            ctx.beginPath();
            ctx.arc(32, hy, 11, 0, Math.PI * 2);
            ctx.fillStyle = opts.uiTheme === 'light' ? '#ddd8d2' : '#242329';
            ctx.fill();
            ctx.strokeStyle = 'rgba(0,0,0,0.22)';
            ctx.lineWidth = 1;
            ctx.stroke();
            ctx.restore();
        }
    }

    // Notebook / spiral binding on left spine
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

    ctx.restore();
}

/**
 * Draws subtle hand-ruled vertical column dividers for cheat-sheet page presets.
 */
export function drawColumnDividers(ctx, width, height, layout = {}, opts = {}, pageIndex = 0) {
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
 * Applies physical paper realism overlay effects (folds, creases, dog-ear, wrinkles,
 * spine curvature, illumination variation, scanner look, edge shadows, torn edge).
 */
export function applyCameraLightingAndSpine(ctx, width, height, opts = {}, pageIndex = 0) {
    const effects = { ...DEFAULT_PAPER_EFFECTS, ...(opts.paperEffects || {}) };
    const isClean = effects.mode === 'clean' && !opts._forceRealistic;
    const pageTilt = isClean ? (opts.pageTilt ?? 0) * 0.35 : Math.max(opts.pageTilt ?? 0, effects.pageCurvature ?? 0);
    const camShadow = isClean ? (opts.camShadow ?? 0) * 0.25 : Math.max(opts.camShadow ?? 0, effects.illuminationVar ?? 0);
    const pageSeed = pageSeedFor(opts, pageIndex);

    // Spine curvature shadow
    if (pageTilt > 0.04) {
        const spineGrad = ctx.createLinearGradient(0, 0, 58, 0);
        spineGrad.addColorStop(0, `rgba(15, 23, 42, ${0.22 * pageTilt})`);
        spineGrad.addColorStop(0.5, `rgba(15, 23, 42, ${0.06 * pageTilt})`);
        spineGrad.addColorStop(1, 'rgba(15, 23, 42, 0)');
        ctx.fillStyle = spineGrad;
        ctx.fillRect(0, 0, 58, height);
    }

    // Horizontal fold crease
    if (effects.horizontalFold > 0.04) {
        const fy = height * 0.5;
        const a = Math.min(0.4, effects.horizontalFold * 0.32);
        const g = ctx.createLinearGradient(0, fy - 16, 0, fy + 16);
        g.addColorStop(0, 'rgba(0,0,0,0)');
        g.addColorStop(0.46, `rgba(30,28,24,${a * 0.55})`);
        g.addColorStop(0.5, `rgba(255,255,252,${a * 0.72})`);
        g.addColorStop(0.54, `rgba(30,28,24,${a * 0.85})`);
        g.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = g;
        ctx.fillRect(0, fy - 16, width, 32);
    }

    // Vertical fold crease
    if (effects.verticalFold > 0.04) {
        const fx = width * 0.5;
        const a = Math.min(0.38, effects.verticalFold * 0.30);
        const g = ctx.createLinearGradient(fx - 16, 0, fx + 16, 0);
        g.addColorStop(0, 'rgba(0,0,0,0)');
        g.addColorStop(0.47, `rgba(30,28,24,${a * 0.52})`);
        g.addColorStop(0.5, `rgba(255,255,252,${a * 0.65})`);
        g.addColorStop(0.53, `rgba(30,28,24,${a * 0.8})`);
        g.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = g;
        ctx.fillRect(fx - 16, 0, 32, height);
    }

    // Diagonal crease
    if (effects.diagonalCrease > 0.04) {
        ctx.save();
        ctx.strokeStyle = `rgba(35, 32, 28, ${effects.diagonalCrease * 0.22})`;
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.moveTo(width * 0.14, 0);
        ctx.lineTo(width, height * 0.72);
        ctx.stroke();
        ctx.strokeStyle = `rgba(255, 255, 250, ${effects.diagonalCrease * 0.28})`;
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.moveTo(width * 0.14 + 2, 0);
        ctx.lineTo(width, height * 0.72 + 2);
        ctx.stroke();
        ctx.restore();
    }

    // Subtle paper wrinkles
    if (effects.wrinkles > 0.04) {
        ctx.save();
        const n = Math.round(6 + effects.wrinkles * 14);
        for (let i = 0; i < n; i++) {
            const wx = getNoiseHash(i * 17.3, pageSeed + 31) * width;
            const wy = getNoiseHash(i * 29.7, pageSeed + 31) * height;
            const len = 45 + getNoiseHash(i * 7.1, pageSeed) * 140;
            const ang = getNoiseHash(i * 13.3, pageSeed) * Math.PI * 2;
            const ex = wx + Math.cos(ang) * len;
            const ey = wy + Math.sin(ang) * len;
            ctx.strokeStyle = `rgba(32, 30, 26, ${effects.wrinkles * 0.09})`;
            ctx.lineWidth = 1.6;
            ctx.beginPath();
            ctx.moveTo(wx, wy);
            ctx.quadraticCurveTo((wx + ex) / 2 + 12, (wy + ey) / 2 - 8, ex, ey);
            ctx.stroke();
        }
        ctx.restore();
    }

    // Folded corner / dog-ear (top-right)
    const earAmt = Math.max(effects.foldedCorner || 0, effects.dogEar || 0);
    if (earAmt > 0.08) {
        const ear = Math.round(28 + earAmt * 46);
        ctx.save();
        // Cut triangle backdrop
        ctx.fillStyle = opts.uiTheme === 'light' ? '#e8e4dd' : '#1e1d22';
        ctx.beginPath();
        ctx.moveTo(width - ear, 0);
        ctx.lineTo(width, 0);
        ctx.lineTo(width, ear);
        ctx.closePath();
        ctx.fill();
        // Shadow under flap
        ctx.fillStyle = 'rgba(0,0,0,0.16)';
        ctx.beginPath();
        ctx.moveTo(width - ear, 0);
        ctx.lineTo(width - ear - 4, ear + 5);
        ctx.lineTo(width, ear);
        ctx.closePath();
        ctx.fill();
        // Folded flap back face
        ctx.fillStyle = '#ede8dc';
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

    // Torn right/bottom edge accent
    if (effects.tornEdge > 0.08) {
        ctx.save();
        ctx.fillStyle = opts.uiTheme === 'light' ? '#e8e4dd' : '#1e1d22';
        ctx.beginPath();
        ctx.moveTo(width, 0);
        for (let y = 0; y <= height; y += 14) {
            const jag = getNoiseHash(y * 0.7, pageSeed + 88) * 9 * effects.tornEdge;
            ctx.lineTo(width - jag, y);
        }
        ctx.lineTo(width, height);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
    }

    // Natural edge shadow
    if (effects.edgeShadow > 0.04) {
        const es = effects.edgeShadow * 0.16;
        const topG = ctx.createLinearGradient(0, 0, 0, 26);
        topG.addColorStop(0, `rgba(25,22,20,${es})`);
        topG.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = topG;
        ctx.fillRect(0, 0, width, 26);
        const botG = ctx.createLinearGradient(0, height - 28, 0, height);
        botG.addColorStop(0, 'rgba(0,0,0,0)');
        botG.addColorStop(1, `rgba(25,22,20,${es})`);
        ctx.fillStyle = botG;
        ctx.fillRect(0, height - 28, width, 28);
    }

    // Overhead camera illumination variation & subtle scanner contrast look
    if (camShadow > 0.04) {
        const fx = width * (0.36 + (getNoiseHash(1, pageSeed) - 0.5) * 0.08);
        const fy = height * (0.34 + (getNoiseHash(2, pageSeed) - 0.5) * 0.08);
        const shadowGrad = ctx.createRadialGradient(
            fx, fy, width * 0.18,
            width * 0.55, height * 0.58, width * 0.92
        );
        shadowGrad.addColorStop(0, 'rgba(255, 253, 245, 0)');
        shadowGrad.addColorStop(0.65, `rgba(30, 35, 48, ${0.14 * camShadow})`);
        shadowGrad.addColorStop(1, `rgba(15, 20, 32, ${0.38 * camShadow})`);
        ctx.fillStyle = shadowGrad;
        ctx.fillRect(0, 0, width, height);
    }

    if (effects.scannerLook > 0.04) {
        ctx.save();
        ctx.fillStyle = `rgba(255, 255, 255, ${effects.scannerLook * 0.12})`;
        ctx.fillRect(0, 0, width, height);
        ctx.strokeStyle = `rgba(180, 184, 192, ${effects.scannerLook * 0.25})`;
        ctx.lineWidth = 1;
        ctx.strokeRect(2, 2, width - 4, height - 4);
        ctx.restore();
    }
}

export default { drawPaperBackground, drawColumnDividers, applyCameraLightingAndSpine };
