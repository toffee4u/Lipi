/**
 * Lipi Non-Destructive Handwriting Correction Engine
 * Pure deterministic rendering helpers for realistic pen mistakes, cross-outs,
 * rewritten replacements, carets, correction arrows, accidental marks, ink smudges,
 * and pencil eraser marks. NEVER modifies source text or scientific/math content.
 */

export const CORRECTION_STYLES = [
  { id: 'single_line', label: 'Single-Line Cut' },
  { id: 'double_line', label: 'Double-Line Strike' },
  { id: 'multi_scratch', label: 'Multiple Pen Scratches' },
  { id: 'crossed_letter', label: 'Crossed-Out Letter' },
  { id: 'crossed_word', label: 'Crossed-Out Word (Zigzag)' },
  { id: 'rewrite_beside', label: 'Rewrite Beside Original' },
  { id: 'rewrite_above', label: 'Rewrite Above Original' },
  { id: 'caret_insert', label: 'Caret Insertion (^)' },
  { id: 'correction_arrow', label: 'Correction Arrow' },
  { id: 'overwritten_letter', label: 'Overwritten Letter' },
  { id: 'ink_dots', label: 'Small Ink Dots' },
  { id: 'accidental_stroke', label: 'Accidental Pen Stroke' },
  { id: 'ink_smudge', label: 'Subtle Ink Smudge' },
  { id: 'eraser_mark', label: 'Pencil Eraser Mark' },
];

export const DEFAULT_CORRECTION_SETTINGS = {
  autoEnabled: false, // Disabled by default per spec Section 10
  frequency: 0.04,
  allowedStyles: ['single_line', 'double_line', 'multi_scratch', 'rewrite_above', 'caret_insert', 'ink_dots'],
  strokeIntensity: 0.72,
  replacementPosition: 'above', // 'above' | 'beside'
  seed: 7319,
};

function hash(n, seed = 7319) {
  const x = Math.sin(n * 12.9898 + seed * 78.233) * 43758.5453;
  return x - Math.floor(x);
}

/**
 * Draws a natural hand-drawn correction effect over `[x, y, width, fontSize]` on Canvas2D.
 */
export function drawCorrectionEffect(ctx, {
  style = 'single_line',
  x = 0,
  y = 0,
  width = 48,
  fontSize = 24,
  replacement = '',
  intensity = 0.72,
  inkColor = '#1b3b8c',
  alpha = 0.92,
  seed = 7319,
  fontFamily = 'Caveat',
  drawTextFn = null,
}) {
  const midY = y - fontSize * 0.27;
  const w = Math.max(10, width);
  const h1 = hash(x + y * 0.7, seed);
  const h2 = hash(x * 1.3 + y, seed + 17);
  const lw = Math.max(1.1, fontSize * 0.052 * (0.7 + intensity * 0.55));

  ctx.save();
  ctx.strokeStyle = inkColor;
  ctx.fillStyle = inkColor;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.globalAlpha = Math.min(1, alpha * (0.78 + intensity * 0.22));
  ctx.lineWidth = lw;

  switch (style) {
    case 'single_line': {
      ctx.beginPath();
      ctx.moveTo(x - 3, midY + (h1 - 0.5) * 3.5);
      ctx.quadraticCurveTo(x + w * 0.5, midY + (h2 - 0.5) * 4, x + w + 4, midY + (h1 - 0.5) * 3);
      ctx.stroke();
      break;
    }

    case 'double_line': {
      for (const dy of [-2.8, 2.8]) {
        ctx.beginPath();
        ctx.moveTo(x - 3, midY + dy + (h1 - 0.5) * 2.5);
        ctx.quadraticCurveTo(x + w * 0.5, midY + dy + (h2 - 0.5) * 3.2, x + w + 4, midY + dy + (h2 - 0.5) * 2.5);
        ctx.stroke();
      }
      break;
    }

    case 'multi_scratch': {
      const passes = Math.max(2, Math.round(2 + intensity * 2));
      for (let p = 0; p < passes; p++) {
        const yOff = (p - (passes - 1) / 2) * 3.4;
        const hp = hash(p * 19.3 + x, seed);
        ctx.beginPath();
        ctx.moveTo(x - 3, midY + yOff + (hp - 0.5) * 4);
        ctx.bezierCurveTo(
          x + w * 0.32, midY - 4.5 + yOff + hp * 3,
          x + w * 0.68, midY + 4.5 + yOff - hp * 3,
          x + w + 4, midY + yOff + (hp - 0.5) * 4
        );
        ctx.stroke();
      }
      break;
    }

    case 'crossed_letter': {
      const lx = x + w * 0.35;
      const lwChar = Math.max(9, fontSize * 0.38);
      ctx.beginPath();
      ctx.moveTo(lx - 2, midY + fontSize * 0.2);
      ctx.lineTo(lx + lwChar + 2, midY - fontSize * 0.25);
      ctx.moveTo(lx - 1, midY - fontSize * 0.22);
      ctx.lineTo(lx + lwChar + 1, midY + fontSize * 0.22);
      ctx.stroke();
      break;
    }

    case 'crossed_word': {
      const zigs = Math.max(4, Math.floor(w / 7));
      ctx.beginPath();
      ctx.moveTo(x - 2, midY);
      for (let i = 1; i <= zigs; i++) {
        const px = x + (w * i) / zigs;
        const py = midY + (i % 2 === 0 ? -5.5 : 5.5) * (0.7 + hash(i * 11, seed) * 0.5);
        ctx.lineTo(px, py);
      }
      ctx.stroke();
      break;
    }

    case 'rewrite_above': {
      // Strike original cleanly then write replacement above
      ctx.beginPath();
      ctx.moveTo(x - 2, midY + (h1 - 0.5) * 2.5);
      ctx.lineTo(x + w + 2, midY - (h2 - 0.5) * 2.5);
      ctx.stroke();
      if (replacement) {
        const repFs = fontSize * 0.82;
        if (typeof drawTextFn === 'function') {
          drawTextFn(ctx, replacement, x + 2, y - fontSize * 0.78, repFs);
        } else {
          ctx.font = `400 ${repFs}px "${fontFamily}"`;
          ctx.fillText(replacement, x + 2, y - fontSize * 0.78);
        }
      }
      break;
    }

    case 'rewrite_beside': {
      ctx.beginPath();
      ctx.moveTo(x - 2, midY + (h1 - 0.5) * 2.5);
      ctx.lineTo(x + w + 2, midY + (h2 - 0.5) * 2.5);
      ctx.stroke();
      if (replacement) {
        if (typeof drawTextFn === 'function') {
          drawTextFn(ctx, replacement, x + w + 8, y - 1, fontSize * 0.94);
        } else {
          ctx.font = `400 ${fontSize * 0.94}px "${fontFamily}"`;
          ctx.fillText(replacement, x + w + 8, y - 1);
        }
      }
      break;
    }

    case 'caret_insert': {
      const cx = x + w * 0.5;
      const tipY = y - fontSize * 0.06;
      ctx.beginPath();
      ctx.moveTo(cx - 6, tipY + 8);
      ctx.lineTo(cx, tipY - 2);
      ctx.lineTo(cx + 6, tipY + 8);
      ctx.stroke();
      if (replacement) {
        const repFs = fontSize * 0.84;
        if (typeof drawTextFn === 'function') {
          drawTextFn(ctx, replacement, cx - replacement.length * repFs * 0.22, y - fontSize * 0.76, repFs);
        } else {
          ctx.font = `400 ${repFs}px "${fontFamily}"`;
          ctx.fillText(replacement, cx - replacement.length * repFs * 0.22, y - fontSize * 0.76);
        }
      }
      break;
    }

    case 'correction_arrow': {
      const sx = x + w * 0.5;
      const sy = y - fontSize * 0.65;
      const ex = sx + Math.max(24, fontSize * 1.1);
      const ey = sy - fontSize * 0.35;
      ctx.beginPath();
      ctx.moveTo(sx, y - fontSize * 0.42);
      ctx.quadraticCurveTo(sx + 4, sy - 6, ex, ey);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(ex - 6, ey - 3);
      ctx.lineTo(ex, ey);
      ctx.lineTo(ex - 5, ey + 5);
      ctx.stroke();
      if (replacement) {
        const repFs = fontSize * 0.82;
        if (typeof drawTextFn === 'function') {
          drawTextFn(ctx, replacement, ex + 4, ey + 5, repFs);
        } else {
          ctx.font = `400 ${repFs}px "${fontFamily}"`;
          ctx.fillText(replacement, ex + 4, ey + 5);
        }
      }
      break;
    }

    case 'overwritten_letter': {
      ctx.globalAlpha = Math.min(1, alpha * 0.96);
      ctx.font = `600 ${fontSize * 1.02}px "${fontFamily}"`;
      const ch = (replacement || 'a')[0];
      ctx.fillText(ch, x + 0.5, y - 0.5);
      ctx.fillText(ch, x + 1.2, y + 0.2);
      break;
    }

    case 'ink_dots': {
      const count = Math.max(1, Math.round(1 + intensity * 2.5));
      for (let i = 0; i < count; i++) {
        const dx = x + hash(i * 7.1 + x, seed) * w;
        const dy = y - fontSize * 0.1 + (hash(i * 13.7 + y, seed) - 0.5) * fontSize * 0.45;
        const r = 0.7 + hash(i * 23.1, seed) * 1.15;
        ctx.globalAlpha = alpha * (0.45 + hash(i * 5.9, seed) * 0.4);
        ctx.beginPath();
        ctx.arc(dx, dy, r, 0, Math.PI * 2);
        ctx.fill();
      }
      break;
    }

    case 'accidental_stroke': {
      const sx = x + w * hash(x, seed);
      const sy = y - fontSize * 0.18;
      ctx.globalAlpha = alpha * 0.55;
      ctx.lineWidth = lw * 0.75;
      ctx.beginPath();
      ctx.moveTo(sx, sy);
      ctx.quadraticCurveTo(sx + 5, sy + 6, sx + 9 + h1 * 8, sy + 2 + h2 * 7);
      ctx.stroke();
      break;
    }

    case 'ink_smudge': {
      const smX = x + w * 0.5;
      const smY = midY + 2;
      ctx.globalAlpha = Math.min(0.22, intensity * 0.20);
      const grad = ctx.createRadialGradient(smX, smY, 1, smX, smY, Math.max(12, w * 0.48));
      grad.addColorStop(0, inkColor);
      grad.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.ellipse(smX, smY, Math.max(14, w * 0.45), Math.max(5, fontSize * 0.26), -0.08, 0, Math.PI * 2);
      ctx.fill();
      break;
    }

    case 'eraser_mark': {
      // Pale smudged graphite & light paper sheen where pencil was rubbed out
      ctx.globalAlpha = Math.min(0.55, intensity * 0.52);
      ctx.fillStyle = 'rgba(245, 242, 232, 0.78)';
      ctx.beginPath();
      ctx.ellipse(x + w * 0.5, midY, w * 0.56, fontSize * 0.42, (h1 - 0.5) * 0.12, 0, Math.PI * 2);
      ctx.fill();
      // Faint rubbed graphite flecks
      ctx.fillStyle = 'rgba(72, 74, 80, 0.18)';
      for (let i = 0; i < 12; i++) {
        const fx = x + hash(i * 19.1, seed) * w;
        const fy = midY + (hash(i * 31.3, seed) - 0.5) * fontSize * 0.55;
        ctx.fillRect(fx, fy, 2.2, 1);
      }
      break;
    }

    default:
      break;
  }

  ctx.restore();
}

/**
 * Generates deterministic non-destructive auto-corrections for a list of words
 * when auto mode is enabled. Never targets numbers, formulas, or scientific tokens.
 */
export function selectAutoCorrectionStyle(word, wordIndex, settings = DEFAULT_CORRECTION_SETTINGS) {
  if (!settings?.autoEnabled) return null;
  const clean = String(word || '').trim();
  if (clean.length < 3) return null;
  // Never alter math/scientific tokens or numbers
  if (/[0-9=+\-*/^_\\$()[\]{}α-ωΑ-Ω]/.test(clean)) return null;
  const seed = Number(settings.seed) || 7319;
  const r = hash(wordIndex * 43.17 + clean.length * 7.3, seed);
  if (r >= (Number(settings.frequency) || 0.04)) return null;
  const allowed = Array.isArray(settings.allowedStyles) && settings.allowedStyles.length > 0
    ? settings.allowedStyles
    : ['single_line', 'multi_scratch', 'ink_dots'];
  const pick = allowed[Math.floor(hash(wordIndex * 91.7, seed + 5) * allowed.length)];
  return { style: pick, seed: seed + wordIndex * 13 };
}
