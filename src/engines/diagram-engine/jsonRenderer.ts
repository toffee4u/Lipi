/**
 * Lipi JSON Diagram Canvas & SVG Renderer
 * Renders validated schemaVersion: 1 diagrams in either 'handwritten' (Rough.js) or 'clean' mode,
 * with automatic anchor resolution so connectors update live when connected objects move.
 */

import rough from 'roughjs';
import type { DiagramElement, LipiDiagram } from '../../schemas/diagramSchema';

function getElementBounds(el: DiagramElement): { x: number; y: number; w: number; h: number } {
  if (el.type === 'circle' || el.type === 'voltage_source' || el.type === 'current_source') {
    const r = el.radius ?? 26;
    return { x: (el.x ?? 0) - r, y: (el.y ?? 0) - r, w: r * 2, h: r * 2 };
  }
  const w = el.width ?? (el.type === 'ground' ? 32 : el.type === 'resistor' ? 90 : 120);
  const h = el.height ?? (el.type === 'ground' ? 24 : el.type === 'resistor' ? 26 : 60);
  return { x: el.x ?? 0, y: el.y ?? 0, w, h };
}

export function resolveAnchorPoint(
  el: DiagramElement,
  other: DiagramElement | undefined,
  preferred?: 'n' | 's' | 'e' | 'w' | 'center'
): [number, number] {
  const b = getElementBounds(el);
  const cx = b.x + b.w / 2;
  const cy = b.y + b.h / 2;
  let anchor = preferred;
  if (!anchor && other) {
    const ob = getElementBounds(other);
    const ocx = ob.x + ob.w / 2;
    const ocy = ob.y + ob.h / 2;
    const dx = ocx - cx;
    const dy = ocy - cy;
    if (Math.abs(dx) >= Math.abs(dy)) {
      anchor = dx >= 0 ? 'e' : 'w';
    } else {
      anchor = dy >= 0 ? 's' : 'n';
    }
  }
  switch (anchor) {
    case 'n': return [cx, b.y];
    case 's': return [cx, b.y + b.h];
    case 'w': return [b.x, cy];
    case 'e': return [b.x + b.w, cy];
    default: return [cx, cy];
  }
}

function drawArrowHead(
  ctx: CanvasRenderingContext2D,
  x1: number, y1: number, x2: number, y2: number,
  color: string, size = 10
) {
  const ang = Math.atan2(y2 - y1, x2 - x1);
  ctx.save();
  ctx.strokeStyle = color;
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(x2, y2);
  ctx.lineTo(x2 - size * Math.cos(ang - 0.42), y2 - size * Math.sin(ang - 0.42));
  ctx.moveTo(x2, y2);
  ctx.lineTo(x2 - size * Math.cos(ang + 0.42), y2 - size * Math.sin(ang + 0.42));
  ctx.stroke();
  ctx.restore();
}

export function renderDiagramToCanvas(
  ctx: CanvasRenderingContext2D,
  diagram: LipiDiagram,
  ox = 0,
  oy = 0,
  targetW?: number,
  targetH?: number,
  userOverrides?: { fontFamily?: string; strokeColor?: string; roughness?: number; forceDocumentStyle?: boolean }
) {
  const scaleX = targetW ? targetW / Math.max(1, diagram.width) : 1;
  const scaleY = targetH ? targetH / Math.max(1, diagram.height) : 1;
  const style = diagram.style || {};
  const isHand = (style.renderMode || 'handwritten') === 'handwritten';
  const useDoc = userOverrides?.forceDocumentStyle !== false && (style.fontFamily === undefined || userOverrides?.forceDocumentStyle === true || Boolean(userOverrides?.fontFamily));
  const baseColor = (useDoc && userOverrides?.strokeColor) ? userOverrides.strokeColor : (style.strokeColor || '#1b3b8c');
  const baseWidth = style.strokeWidth || 1.8;
  const baseRough = isHand ? (userOverrides?.roughness ?? style.roughness ?? 0.65) : 0;
  const baseFont = (useDoc && userOverrides?.fontFamily) ? userOverrides.fontFamily : (style.fontFamily || 'Caveat');
  const baseFontSize = style.fontSize || 17;
  const baseSeed = style.seed ?? 12345;

  const rc = rough.canvas(ctx.canvas);
  const byId = new Map<string, DiagramElement>();
  const indexAll = (els: DiagramElement[]) => {
    for (const e of els) {
      byId.set(e.id, e);
      if (e.children) indexAll(e.children);
    }
  };
  indexAll(diagram.elements);

  ctx.save();
  ctx.translate(ox, oy);
  ctx.scale(scaleX, scaleY);
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  const drawLabel = (text: string, tx: number, ty: number, fs = baseFontSize, color = baseColor) => {
    ctx.save();
    ctx.fillStyle = color;
    ctx.font = `400 ${fs}px "${baseFont}", "Caveat", "Kalam", sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, tx, ty);
    ctx.restore();
  };

  const renderElement = (el: DiagramElement, seedIdx: number) => {
    const stroke = el.strokeColor || baseColor;
    const strokeWidth = el.strokeWidth || baseWidth;
    const fs = el.fontSize || baseFontSize;
    const rOpts = {
      stroke,
      strokeWidth,
      roughness: baseRough,
      bowing: isHand ? baseRough * 1.1 : 0,
      fill: el.fillColor,
      fillStyle: 'hachure' as const,
      disableMultiStroke: true,
      seed: baseSeed + seedIdx * 17,
      strokeLineDash: el.dashed ? [7, 5] : el.dotted ? [2, 5] : undefined,
    };

    const drawLine = (x1: number, y1: number, x2: number, y2: number, o = rOpts) => {
      if (isHand) {
        rc.line(x1, y1, x2, y2, o);
      } else {
        ctx.save();
        ctx.strokeStyle = o.stroke || stroke;
        ctx.lineWidth = o.strokeWidth || strokeWidth;
        if (o.strokeLineDash) ctx.setLineDash(o.strokeLineDash);
        ctx.beginPath();
        ctx.moveTo(x1, y1);
        ctx.lineTo(x2, y2);
        ctx.stroke();
        ctx.restore();
      }
    };

    const drawRect = (x: number, y: number, w: number, h: number, radius = 0) => {
      if (isHand && radius === 0) {
        rc.rectangle(x, y, w, h, rOpts);
      } else {
        ctx.save();
        ctx.strokeStyle = stroke;
        ctx.lineWidth = strokeWidth;
        if (rOpts.strokeLineDash) ctx.setLineDash(rOpts.strokeLineDash);
        const rr = Math.min(radius, w / 2, h / 2);
        ctx.beginPath();
        if (rr > 0) {
          ctx.roundRect(x, y, w, h, rr);
        } else {
          ctx.rect(x, y, w, h);
        }
        if (el.fillColor) {
          ctx.fillStyle = el.fillColor;
          ctx.fill();
        }
        ctx.stroke();
        ctx.restore();
        if (isHand && rr > 0) {
          // Subtle hand-drawn second pass wobble on rounded rect
          rc.path(`M ${x + rr} ${y} L ${x + w - rr} ${y} Q ${x + w} ${y} ${x + w} ${y + rr} L ${x + w} ${y + h - rr} Q ${x + w} ${y + h} ${x + w - rr} ${y + h} L ${x + rr} ${y + h} Q ${x} ${y + h} ${x} ${y + h - rr} L ${x} ${y + rr} Q ${x} ${y} ${x + rr} ${y}`, { ...rOpts, roughness: baseRough * 0.65 });
        }
      }
    };

    ctx.save();
    if (el.rotation && el.x !== undefined && el.y !== undefined) {
      const cx = el.x + (el.width ?? 0) / 2;
      const cy = el.y + (el.height ?? 0) / 2;
      ctx.translate(cx, cy);
      ctx.rotate((el.rotation * Math.PI) / 180);
      ctx.translate(-cx, -cy);
    }

    switch (el.type) {
      case 'rectangle':
      case 'rounded_rect': {
        const x = el.x ?? 0;
        const y = el.y ?? 0;
        const w = el.width ?? 120;
        const h = el.height ?? 60;
        drawRect(x, y, w, h, el.type === 'rounded_rect' ? 10 : 0);
        if (el.text) drawLabel(el.text, x + w / 2, y + h / 2, fs, stroke);
        if (el.label) drawLabel(el.label, x + w / 2, y + 16, Math.max(12, fs - 2), stroke);
        break;
      }

      case 'circle': {
        const cx = el.x ?? 60;
        const cy = el.y ?? 60;
        const r = el.radius ?? 32;
        if (isHand) rc.circle(cx, cy, r * 2, rOpts);
        else {
          ctx.strokeStyle = stroke; ctx.lineWidth = strokeWidth;
          ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.stroke();
        }
        if (el.text) drawLabel(el.text, cx, cy, fs, stroke);
        break;
      }

      case 'ellipse': {
        const x = el.x ?? 0;
        const y = el.y ?? 0;
        const w = el.width ?? 140;
        const h = el.height ?? 66;
        if (isHand) rc.ellipse(x + w / 2, y + h / 2, w, h, rOpts);
        else {
          ctx.strokeStyle = stroke; ctx.lineWidth = strokeWidth;
          ctx.beginPath(); ctx.ellipse(x + w / 2, y + h / 2, w / 2, h / 2, 0, 0, Math.PI * 2); ctx.stroke();
        }
        if (el.text) drawLabel(el.text, x + w / 2, y + h / 2, fs, stroke);
        break;
      }

      case 'polygon':
      case 'polyline': {
        if (Array.isArray(el.points) && el.points.length >= 2) {
          const pts = el.type === 'polygon' ? [...el.points, el.points[0]] : el.points;
          if (isHand) rc.linearPath(pts, rOpts);
          else {
            ctx.strokeStyle = stroke; ctx.lineWidth = strokeWidth;
            ctx.beginPath();
            pts.forEach(([px, py], idx) => (idx === 0 ? ctx.moveTo(px, py) : ctx.lineTo(px, py)));
            ctx.stroke();
          }
        }
        break;
      }

      case 'bezier': {
        const pts = el.points || [];
        const cp = el.controlPoints || [];
        if (pts.length >= 2 && cp.length >= 1) {
          const [sx, sy] = pts[0];
          const [ex, ey] = pts[pts.length - 1];
          const d = cp.length >= 2
            ? `M ${sx} ${sy} C ${cp[0][0]} ${cp[0][1]}, ${cp[1][0]} ${cp[1][1]}, ${ex} ${ey}`
            : `M ${sx} ${sy} Q ${cp[0][0]} ${cp[0][1]}, ${ex} ${ey}`;
          rc.path(d, rOpts);
        }
        break;
      }

      case 'line':
      case 'arrow':
      case 'double_arrow':
      case 'connector': {
        let x1 = el.x ?? 0;
        let y1 = el.y ?? 0;
        let x2 = el.x2 ?? x1 + 80;
        let y2 = el.y2 ?? y1;
        if (el.from && el.to) {
          const fe = byId.get(el.from);
          const te = byId.get(el.to);
          if (fe && te) {
            [x1, y1] = resolveAnchorPoint(fe, te, el.fromAnchor);
            [x2, y2] = resolveAnchorPoint(te, fe, el.toAnchor);
          }
        }
        drawLine(x1, y1, x2, y2);
        if (el.type === 'arrow' || el.type === 'double_arrow') {
          drawArrowHead(ctx, x1, y1, x2, y2, stroke);
        }
        if (el.type === 'double_arrow') {
          drawArrowHead(ctx, x2, y2, x1, y1, stroke);
        }
        if (el.label) {
          drawLabel(el.label, (x1 + x2) / 2, (y1 + y2) / 2 - 12, Math.max(12, fs - 3), stroke);
        }
        break;
      }

      case 'text':
      case 'math': {
        drawLabel(el.text || el.latex || '', el.x ?? 0, el.y ?? 0, fs, stroke);
        break;
      }

      case 'axes': {
        const x = el.x ?? 40;
        const y = el.y ?? 30;
        const w = el.width ?? 360;
        const h = el.height ?? 200;
        drawLine(x, y + h, x + w, y + h);
        drawArrowHead(ctx, x, y + h, x + w, y + h, stroke, 8);
        drawLine(x, y + h, x, y);
        drawArrowHead(ctx, x, y + h, x, y, stroke, 8);
        drawLabel('x', x + w + 12, y + h, Math.max(12, fs - 1), stroke);
        drawLabel('y', x, y - 12, Math.max(12, fs - 1), stroke);
        break;
      }

      case 'resistor': {
        const x = el.x ?? 0;
        const y = el.y ?? 0;
        const w = el.width ?? 100;
        const seg = w / 8;
        const pts: Array<[number, number]> = [[x, y], [x + seg, y]];
        for (let i = 0; i < 6; i++) {
          pts.push([x + seg * (1.5 + i), y + (i % 2 === 0 ? -10 : 10)]);
        }
        pts.push([x + w - seg, y], [x + w, y]);
        rc.linearPath(pts, rOpts);
        if (el.label) drawLabel(el.label, x + w / 2, y - 20, Math.max(12, fs - 2), stroke);
        break;
      }

      case 'capacitor': {
        const x = el.x ?? 0;
        const y = el.y ?? 0;
        const gap = 10;
        drawLine(x - 22, y - gap / 2, x + 22, y - gap / 2);
        drawLine(x - 22, y + gap / 2, x + 22, y + gap / 2);
        if (el.label) drawLabel(el.label, x + 56, y, Math.max(12, fs - 2), stroke);
        break;
      }

      case 'inductor': {
        const x = el.x ?? 0;
        const y = el.y ?? 0;
        const w = el.width ?? 90;
        const bumps = 4;
        const bw = w / bumps;
        ctx.strokeStyle = stroke; ctx.lineWidth = strokeWidth;
        for (let i = 0; i < bumps; i++) {
          ctx.beginPath();
          ctx.arc(x + bw * (i + 0.5), y, bw * 0.5, Math.PI, 0);
          ctx.stroke();
        }
        if (el.label) drawLabel(el.label, x + w / 2, y - 20, Math.max(12, fs - 2), stroke);
        break;
      }

      case 'voltage_source':
      case 'current_source': {
        const cx = el.x ?? 0;
        const cy = el.y ?? 0;
        const r = el.radius ?? 26;
        if (isHand) rc.circle(cx, cy, r * 2, rOpts);
        else { ctx.strokeStyle = stroke; ctx.lineWidth = strokeWidth; ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.stroke(); }
        if (el.type === 'voltage_source') {
          drawLabel('+', cx, cy - 8, 16, stroke);
          drawLabel('−', cx, cy + 9, 16, stroke);
        } else {
          drawLine(cx, cy + 12, cx, cy - 12);
          drawArrowHead(ctx, cx, cy + 12, cx, cy - 12, stroke, 7);
        }
        if (el.label) drawLabel(el.label, cx - r - 22, cy, Math.max(12, fs - 2), stroke);
        break;
      }

      case 'ground': {
        const x = el.x ?? 0;
        const y = el.y ?? 0;
        drawLine(x - 16, y, x + 16, y);
        drawLine(x - 10, y + 6, x + 10, y + 6);
        drawLine(x - 5, y + 12, x + 5, y + 12);
        break;
      }

      case 'switch': {
        const x = el.x ?? 0;
        const y = el.y ?? 0;
        const w = el.width ?? 70;
        drawLine(x, y, x + 12, y);
        drawLine(x + 12, y, x + w - 16, y - 16);
        drawLine(x + w - 12, y, x + w, y);
        if (el.label) drawLabel(el.label, x + w / 2, y - 24, Math.max(12, fs - 2), stroke);
        break;
      }

      case 'diode':
      case 'zener':
      case 'led': {
        const x = el.x ?? 0;
        const y = el.y ?? 0;
        const s = 18;
        rc.linearPath([[x - s, y - s], [x + s, y], [x - s, y + s], [x - s, y - s]], rOpts);
        drawLine(x + s, y - s, x + s, y + s);
        if (el.type === 'zener') {
          drawLine(x + s, y - s, x + s - 6, y - s - 4);
          drawLine(x + s, y + s, x + s + 6, y + s + 4);
        }
        if (el.type === 'led') {
          drawLine(x, y - 22, x + 10, y - 34);
          drawArrowHead(ctx, x, y - 22, x + 10, y - 34, stroke, 5);
        }
        if (el.label) drawLabel(el.label, x, y + 28, Math.max(12, fs - 2), stroke);
        break;
      }

      case 'transformer': {
        const x = el.x ?? 0;
        const y = el.y ?? 0;
        const w = el.width ?? 160;
        const h = el.height ?? 120;
        const midX = x + w / 2;
        // Core iron bars
        drawLine(midX - 5, y, midX - 5, y + h);
        drawLine(midX + 5, y, midX + 5, y + h);
        // Primary & secondary windings
        ctx.strokeStyle = stroke; ctx.lineWidth = strokeWidth;
        for (let i = 0; i < 4; i++) {
          const cy = y + 18 + i * ((h - 36) / 3);
          ctx.beginPath(); ctx.arc(midX - 24, cy, 12, -Math.PI / 2, Math.PI / 2); ctx.stroke();
          ctx.beginPath(); ctx.arc(midX + 24, cy, 12, Math.PI / 2, -Math.PI / 2); ctx.stroke();
        }
        drawLine(x, y + 22, midX - 24, y + 22);
        drawLine(x, y + h - 22, midX - 24, y + h - 22);
        drawLine(midX + 24, y + 22, x + w, y + 22);
        drawLine(midX + 24, y + h - 22, x + w, y + h - 22);
        if (el.label) drawLabel(el.label, midX, y - 16, fs, stroke);
        break;
      }

      case 'pn_junction': {
        const x = el.x ?? 80;
        const y = el.y ?? 60;
        const w = el.width ?? 420;
        const h = el.height ?? 140;
        const depW = w * 0.24;
        const depX = x + (w - depW) / 2;

        // Outer semiconductor block
        drawRect(x, y, w, h, 0);
        // P-type / N-type / Depletion boundaries
        drawLine(depX, y, depX, y + h, { ...rOpts, strokeLineDash: [6, 4] });
        drawLine(depX + depW, y, depX + depW, y + h, { ...rOpts, strokeLineDash: [6, 4] });

        // Soft matte shading inside depletion zone
        ctx.save();
        ctx.fillStyle = 'rgba(180, 155, 200, 0.16)';
        ctx.fillRect(depX, y + 1, depW, h - 2);
        ctx.restore();

        // Majority carriers: holes (circles) in P-region, electrons (-) in N-region
        ctx.save();
        ctx.strokeStyle = '#8f1d2c';
        ctx.lineWidth = 1.4;
        for (let r = 0; r < 3; r++) {
          for (let c = 0; c < 3; c++) {
            const hx = x + 28 + c * 38;
            const hy = y + 32 + r * 38;
            ctx.beginPath(); ctx.arc(hx, hy, 8, 0, Math.PI * 2); ctx.stroke();
            drawLabel('+', hx, hy + 0.5, 11, '#8f1d2c');
          }
        }
        ctx.restore();

        for (let r = 0; r < 3; r++) {
          for (let c = 0; c < 3; c++) {
            const ex = depX + depW + 30 + c * 38;
            const ey = y + 32 + r * 38;
            drawLabel('−', ex, ey, 16, '#1b3b8c');
          }
        }

        // Fixed acceptor (-) and donor (+) ions inside depletion layer
        for (let r = 0; r < 3; r++) {
          drawLabel('⊖', depX + 24, y + 34 + r * 36, 15, '#5b4b6b');
          drawLabel('⊕', depX + depW - 24, y + 34 + r * 36, 15, '#1c6950');
        }

        // Terminals & region labels
        drawLine(x - 45, y + h / 2, x, y + h / 2);
        drawLine(x + w, y + h / 2, x + w + 45, y + h / 2);
        drawLabel('P-type', x + (w - depW) / 4, y - 16, fs, '#8f1d2c');
        drawLabel('Depletion', depX + depW / 2, y - 16, Math.max(12, fs - 2), stroke);
        drawLabel('N-type', depX + depW + (w - depW) / 4, y - 16, fs, '#1b3b8c');
        drawLabel('Anode', x - 34, y + h / 2 - 14, 12, stroke);
        drawLabel('Cathode', x + w + 34, y + h / 2 - 14, 12, stroke);
        break;
      }

      case 'lens': {
        const cx = el.x ?? 300;
        const y = el.y ?? 40;
        const h = el.height ?? 180;
        const isConvex = el.lensKind !== 'concave';
        ctx.save();
        ctx.strokeStyle = stroke;
        ctx.lineWidth = strokeWidth;
        ctx.beginPath();
        ctx.moveTo(cx, y);
        ctx.quadraticCurveTo(cx + (isConvex ? 22 : -14), y + h / 2, cx, y + h);
        ctx.quadraticCurveTo(cx - (isConvex ? 22 : -14), y + h / 2, cx, y);
        ctx.stroke();
        ctx.restore();
        if (el.label) drawLabel(el.label, cx, y - 14, Math.max(12, fs - 2), stroke);
        break;
      }

      case 'logic_gate': {
        const x = el.x ?? 100;
        const y = el.y ?? 80;
        const w = el.width ?? 76;
        const h = el.height ?? 52;
        const kind = el.gateKind || 'AND';
        drawLine(x - 24, y + h * 0.3, x, y + h * 0.3);
        if (kind !== 'NOT') drawLine(x - 24, y + h * 0.7, x, y + h * 0.7);
        drawLine(x + w + (kind === 'NOT' || kind === 'NAND' || kind === 'NOR' ? 10 : 0), y + h / 2, x + w + 32, y + h / 2);
        if (kind === 'NOT') {
          rc.linearPath([[x, y], [x + w - 4, y + h / 2], [x, y + h], [x, y]], rOpts);
          rc.circle(x + w + 2, y + h / 2, 10, rOpts);
        } else if (kind === 'AND' || kind === 'NAND') {
          rc.path(`M ${x} ${y} L ${x + w * 0.55} ${y} A ${w * 0.45} ${h / 2} 0 0 1 ${x + w * 0.55} ${y + h} L ${x} ${y + h} Z`, rOpts);
          if (kind === 'NAND') rc.circle(x + w + 4, y + h / 2, 9, rOpts);
        } else {
          const d = `M ${x} ${y} Q ${x + w * 0.68} ${y} ${x + w} ${y + h / 2} Q ${x + w * 0.68} ${y + h} ${x} ${y + h} Q ${x + 14} ${y + h / 2} ${x} ${y}`;
          rc.path(d, rOpts);
          if (kind === 'XOR') rc.path(`M ${x - 8} ${y} Q ${x + 6} ${y + h / 2} ${x - 8} ${y + h}`, rOpts);
          if (kind === 'NOR') rc.circle(x + w + 4, y + h / 2, 9, rOpts);
        }
        drawLabel(el.text || kind, x + w * 0.46, y + h / 2, Math.max(12, fs - 3), stroke);
        break;
      }

      case 'npn':
      case 'pnp': {
        const cx = el.x ?? 180;
        const cy = el.y ?? 120;
        const r = el.radius ?? 30;
        rc.circle(cx, cy, r * 2, rOpts);
        // Base bar
        drawLine(cx - 10, cy - 16, cx - 10, cy + 16);
        // Base lead
        drawLine(cx - r - 18, cy, cx - 10, cy);
        // Collector lead
        drawLine(cx - 10, cy - 8, cx + 16, cy - 22);
        drawLine(cx + 16, cy - 22, cx + 16, cy - r - 16);
        // Emitter lead with arrow
        drawLine(cx - 10, cy + 8, cx + 16, cy + 22);
        drawLine(cx + 16, cy + 22, cx + 16, cy + r + 16);
        if (el.type === 'npn') drawArrowHead(ctx, cx - 10, cy + 8, cx + 15, cy + 21, stroke, 7);
        else drawArrowHead(ctx, cx + 15, cy + 21, cx - 9, cy + 8, stroke, 7);
        drawLabel(el.label || (el.type === 'npn' ? 'NPN' : 'PNP'), cx + r + 24, cy, Math.max(12, fs - 2), stroke);
        break;
      }

      case 'dimension': {
        const x1 = el.x ?? 40;
        const y1 = el.y ?? 120;
        const x2 = el.x2 ?? x1 + (el.width ?? 120);
        const y2 = el.y2 ?? y1;
        drawLine(x1, y1, x2, y2);
        drawArrowHead(ctx, x2, y2, x1, y1, stroke, 7);
        drawArrowHead(ctx, x1, y1, x2, y2, stroke, 7);
        if (el.label) drawLabel(el.label, (x1 + x2) / 2, (y1 + y2) / 2 - 12, Math.max(12, fs - 2), stroke);
        break;
      }

      case 'group': {
        if (Array.isArray(el.children)) {
          el.children.forEach((child, cIdx) => renderElement(child, seedIdx + cIdx + 10));
        }
        break;
      }

      default:
        break;
    }

    ctx.restore();
  };

  diagram.elements.forEach((el, idx) => renderElement(el, idx + 1));
  ctx.restore();
}

/**
 * Exports a LipiDiagram as clean, self-contained SVG markup.
 */
export function exportDiagramToSvg(diagram: LipiDiagram): string {
  const esc = (s: string) =>
    String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  const style = diagram.style || {};
  const color = style.strokeColor || '#1b3b8c';
  const sw = style.strokeWidth || 1.8;
  const font = style.fontFamily || 'Kalam';
  const fs = style.fontSize || 17;
  const byId = new Map(diagram.elements.map((e) => [e.id, e]));

  const parts: string[] = [];
  for (const el of diagram.elements) {
    const sc = el.strokeColor || color;
    switch (el.type) {
      case 'rectangle':
      case 'rounded_rect': {
        const x = el.x ?? 0, y = el.y ?? 0, w = el.width ?? 120, h = el.height ?? 60;
        const r = el.type === 'rounded_rect' ? 10 : 0;
        parts.push(`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${el.fillColor || 'none'}" stroke="${esc(sc)}" stroke-width="${sw}"/>`);
        if (el.text) parts.push(`<text x="${x + w / 2}" y="${y + h / 2 + 5}" text-anchor="middle" font-family="${esc(font)}, sans-serif" font-size="${el.fontSize || fs}" fill="${esc(sc)}">${esc(el.text)}</text>`);
        break;
      }
      case 'circle': {
        const cx = el.x ?? 0, cy = el.y ?? 0, r = el.radius ?? 26;
        parts.push(`<circle cx="${cx}" cy="${cy}" r="${r}" fill="${el.fillColor || 'none'}" stroke="${esc(sc)}" stroke-width="${sw}"/>`);
        break;
      }
      case 'ellipse': {
        const x = el.x ?? 0, y = el.y ?? 0, w = el.width ?? 140, h = el.height ?? 66;
        parts.push(`<ellipse cx="${x + w / 2}" cy="${y + h / 2}" rx="${w / 2}" ry="${h / 2}" fill="${el.fillColor || 'none'}" stroke="${esc(sc)}" stroke-width="${sw}"/>`);
        if (el.text) parts.push(`<text x="${x + w / 2}" y="${y + h / 2 + 5}" text-anchor="middle" font-family="${esc(font)}, sans-serif" font-size="${el.fontSize || fs}" fill="${esc(sc)}">${esc(el.text)}</text>`);
        break;
      }
      case 'line':
      case 'arrow':
      case 'double_arrow':
      case 'connector': {
        let x1 = el.x ?? 0, y1 = el.y ?? 0, x2 = el.x2 ?? x1 + 80, y2 = el.y2 ?? y1;
        if (el.from && el.to) {
          const fe = byId.get(el.from), te = byId.get(el.to);
          if (fe && te) {
            [x1, y1] = resolveAnchorPoint(fe, te, el.fromAnchor);
            [x2, y2] = resolveAnchorPoint(te, fe, el.toAnchor);
          }
        }
        parts.push(`<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${esc(sc)}" stroke-width="${sw}"${el.type === 'arrow' || el.type === 'double_arrow' ? ' marker-end="url(#lipi-arrow)"' : ''}/>`);
        if (el.label) parts.push(`<text x="${(x1 + x2) / 2}" y="${(y1 + y2) / 2 - 8}" text-anchor="middle" font-family="${esc(font)}, sans-serif" font-size="${Math.max(12, fs - 3)}" fill="${esc(sc)}">${esc(el.label)}</text>`);
        break;
      }
      case 'text':
      case 'math':
        parts.push(`<text x="${el.x ?? 0}" y="${el.y ?? 0}" text-anchor="middle" font-family="${esc(font)}, sans-serif" font-size="${el.fontSize || fs}" fill="${esc(sc)}">${esc(el.text || el.latex || '')}</text>`);
        break;
      default:
        break;
    }
  }

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${diagram.width} ${diagram.height}" width="${diagram.width}" height="${diagram.height}">
  <defs>
    <marker id="lipi-arrow" markerWidth="10" markerHeight="10" refX="9" refY="3" orient="auto">
      <path d="M0,0 L0,6 L9,3 z" fill="${esc(color)}"/>
    </marker>
  </defs>
  ${parts.join('\n  ')}
</svg>`;
}
