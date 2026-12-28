import React, { useEffect, useRef, useState } from 'react';
import {
  X, Undo2, Redo2, Copy, Trash2, Save, Download, Code2, Frame, RotateCw,
} from 'lucide-react';
import { useLipiStore } from '../../store/useLipiStore';
import type { DiagramElement, DiagramElementType, LipiDiagram } from '../../schemas/diagramSchema';
import { validateDiagramJson } from '../../schemas/diagramSchema';
import { renderDiagramToCanvas, exportDiagramToSvg } from '../../engines/diagram-engine/jsonRenderer';
import { ensureFontLoaded } from '../../engines/handwriting-engine/provider';

const ADD_ELEMENTS: Array<{ type: DiagramElementType; label: string; defaults: Partial<DiagramElement> }> = [
  { type: 'rounded_rect', label: 'Rounded Box', defaults: { width: 130, height: 56, text: 'Box' } },
  { type: 'rectangle', label: 'Rectangle', defaults: { width: 130, height: 56, text: 'Block' } },
  { type: 'ellipse', label: 'Ellipse', defaults: { width: 130, height: 56, text: 'State' } },
  { type: 'circle', label: 'Circle', defaults: { radius: 28, text: 'O' } },
  { type: 'arrow', label: 'Arrow', defaults: { x2: 340, y2: 140, label: '' } },
  { type: 'double_arrow', label: 'Double Arrow', defaults: { x2: 340, y2: 140, label: '' } },
  { type: 'line', label: 'Line', defaults: { x2: 340, y2: 140 } },
  { type: 'text', label: 'Text', defaults: { text: 'Label', fontSize: 18 } },
  { type: 'math', label: 'Math', defaults: { latex: 'V = I R', fontSize: 17 } },
  { type: 'resistor', label: 'Resistor', defaults: { width: 96, label: 'R' } },
  { type: 'capacitor', label: 'Capacitor', defaults: { label: 'C' } },
  { type: 'inductor', label: 'Inductor', defaults: { width: 90, label: 'L' } },
  { type: 'voltage_source', label: 'Voltage Src', defaults: { radius: 26, label: 'Vs' } },
  { type: 'ground', label: 'Ground', defaults: {} },
  { type: 'switch', label: 'Switch', defaults: { width: 70, label: 'S1' } },
  { type: 'diode', label: 'Diode', defaults: { label: 'D1' } },
  { type: 'zener', label: 'Zener', defaults: { label: 'Vz' } },
  { type: 'led', label: 'LED', defaults: { label: 'LED' } },
  { type: 'npn', label: 'NPN BJT', defaults: { radius: 28, label: 'Q1' } },
  { type: 'transformer', label: 'Transformer', defaults: { width: 140, height: 100, label: 'Np:Ns' } },
  { type: 'logic_gate', label: 'Logic Gate', defaults: { width: 76, height: 52, gateKind: 'AND', text: 'AND' } },
  { type: 'pn_junction', label: 'PN Junction', defaults: { width: 340, height: 120, label: 'PN Junction' } },
  { type: 'lens', label: 'Lens', defaults: { height: 150, lensKind: 'convex', label: 'Lens' } },
  { type: 'axes', label: 'Axes', defaults: { width: 260, height: 150 } },
  { type: 'dimension', label: 'Dimension', defaults: { x2: 340, y2: 140, label: 'd' } },
];

function getHitBox(el: DiagramElement): { x: number; y: number; w: number; h: number } {
  if (el.type === 'circle' || el.type === 'voltage_source' || el.type === 'current_source' || el.type === 'npn' || el.type === 'pnp') {
    const r = el.radius ?? 28;
    return { x: (el.x ?? 120) - r, y: (el.y ?? 120) - r, w: r * 2, h: r * 2 };
  }
  if (el.type === 'line' || el.type === 'arrow' || el.type === 'double_arrow' || el.type === 'dimension') {
    const x1 = el.x ?? 120, y1 = el.y ?? 120, x2 = el.x2 ?? x1 + 100, y2 = el.y2 ?? y1;
    return { x: Math.min(x1, x2) - 8, y: Math.min(y1, y2) - 10, w: Math.max(24, Math.abs(x2 - x1) + 16), h: Math.max(24, Math.abs(y2 - y1) + 20) };
  }
  if (el.type === 'text' || el.type === 'math') {
    return { x: (el.x ?? 120) - 55, y: (el.y ?? 120) - 16, w: 110, h: 32 };
  }
  if (el.type === 'resistor' || el.type === 'inductor' || el.type === 'switch') {
    return { x: el.x ?? 120, y: (el.y ?? 120) - 18, w: el.width ?? 96, h: 36 };
  }
  if (el.type === 'capacitor' || el.type === 'diode' || el.type === 'zener' || el.type === 'led' || el.type === 'ground') {
    return { x: (el.x ?? 120) - 26, y: (el.y ?? 120) - 22, w: 52, h: 44 };
  }
  if (el.type === 'lens') {
    return { x: (el.x ?? 160) - 22, y: el.y ?? 50, w: 44, h: el.height ?? 160 };
  }
  return { x: el.x ?? 100, y: el.y ?? 100, w: el.width ?? 130, h: el.height ?? 56 };
}

export const DiagramEditorModal: React.FC = () => {
  const {
    activeModal,
    setActiveModal,
    document: doc,
    editingDiagramObjectId,
    editingDiagramDraft,
    setEditingDiagram,
    addObject,
    updateObject,
    activePageIndex,
    showToast,
  } = useLipiStore();

  const [draft, setDraft] = useState<LipiDiagram>({
    schemaVersion: 1,
    type: 'diagram',
    id: `diag-${Date.now()}`,
    title: 'Custom Handwritten Diagram',
    width: 640,
    height: 320,
    style: { renderMode: 'handwritten', strokeWidth: 1.8, roughness: 0.6, fontSize: 17, seed: 4219 },
    elements: [],
  });
  const [past, setPast] = useState<LipiDiagram[]>([]);
  const [future, setFuture] = useState<LipiDiagram[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [view, setView] = useState<'visual' | 'json'>('visual');
  const [jsonText, setJsonText] = useState('');
  const [matchDocStyle, setMatchDocStyle] = useState(true);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const wrapRef = useRef<HTMLDivElement>(null);
  const dragRef = useRef<{ id: string; mode: 'move' | 'resize' | 'rotate'; startX: number; startY: number; origEl: DiagramElement } | null>(null);

  useEffect(() => {
    if (activeModal !== 'diagramEditor') return;
    ensureFontLoaded(doc.handwriting.fontFamily);
    let initial: LipiDiagram;
    if (editingDiagramObjectId) {
      const obj = doc.objects.find((o) => o.id === editingDiagramObjectId);
      initial = obj?.diagram ? structuredClone(obj.diagram) : structuredClone(draft);
    } else if (editingDiagramDraft) {
      initial = structuredClone(editingDiagramDraft);
    } else {
      initial = {
        schemaVersion: 1,
        type: 'diagram',
        id: `diag-${Date.now()}`,
        title: 'Untitled Diagram',
        width: 640,
        height: 320,
        style: { renderMode: 'handwritten', strokeWidth: 1.8, roughness: 0.6, fontSize: 17, seed: doc.handwriting.seed },
        elements: [
          { id: 'n1', type: 'rounded_rect', x: 50, y: 120, width: 140, height: 60, text: 'Input' },
          { id: 'n2', type: 'rounded_rect', x: 250, y: 120, width: 140, height: 60, text: 'Process' },
          { id: 'n3', type: 'rounded_rect', x: 450, y: 120, width: 140, height: 60, text: 'Output' },
          { id: 'e1', type: 'arrow', from: 'n1', to: 'n2' },
          { id: 'e2', type: 'arrow', from: 'n2', to: 'n3' },
        ],
      };
    }
    setDraft(initial);
    setJsonText(JSON.stringify(initial, null, 2));
    setPast([]);
    setFuture([]);
    setSelectedId(initial.elements[0]?.id || null);
    setView('visual');
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeModal, editingDiagramObjectId, editingDiagramDraft]);

  useEffect(() => {
    if (activeModal !== 'diagramEditor' || !canvasRef.current) return;
    const cv = canvasRef.current;
    cv.width = draft.width * 2;
    cv.height = draft.height * 2;
    const ctx = cv.getContext('2d');
    if (!ctx) return;
    ctx.setTransform(2, 0, 0, 2, 0, 0);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, draft.width, draft.height);
    // Faint editor dot grid
    ctx.fillStyle = 'rgba(130,130,145,0.18)';
    for (let x = 20; x < draft.width; x += 20) {
      for (let y = 20; y < draft.height; y += 20) {
        ctx.fillRect(x, y, 1.2, 1.2);
      }
    }
    renderDiagramToCanvas(ctx, draft, 0, 0, draft.width, draft.height, {
      fontFamily: matchDocStyle ? doc.handwriting.fontFamily : draft.style?.fontFamily,
      strokeColor: matchDocStyle ? doc.ink.customColor : draft.style?.strokeColor,
      forceDocumentStyle: matchDocStyle,
    });
  }, [activeModal, draft, matchDocStyle, doc.handwriting.fontFamily, doc.ink.customColor]);

  if (activeModal !== 'diagramEditor') return null;

  const commit = (next: LipiDiagram, recordHistory = true) => {
    if (recordHistory) {
      setPast((p) => [...p.slice(-30), draft]);
      setFuture([]);
    }
    setDraft(next);
    setJsonText(JSON.stringify(next, null, 2));
  };

  const updateEl = (id: string, patch: Partial<DiagramElement>, record = false) => {
    const next = {
      ...draft,
      elements: draft.elements.map((e) => (e.id === id ? { ...e, ...patch } : e)),
    };
    commit(next, record);
  };

  const addEl = (preset: (typeof ADD_ELEMENTS)[number]) => {
    const id = `${preset.type}-${Math.floor(Math.random() * 9000) + 100}`;
    const newEl: DiagramElement = {
      id,
      type: preset.type,
      x: 220,
      y: 130,
      ...preset.defaults,
    };
    commit({ ...draft, elements: [...draft.elements, newEl] });
    setSelectedId(id);
  };

  const deleteSelected = () => {
    if (!selectedId) return;
    commit({
      ...draft,
      elements: draft.elements.filter((e) => e.id !== selectedId && e.from !== selectedId && e.to !== selectedId),
    });
    setSelectedId(null);
  };

  const duplicateSelected = () => {
    const src = draft.elements.find((e) => e.id === selectedId);
    if (!src) return;
    const nid = `${src.type}-${Math.floor(Math.random() * 9000) + 100}`;
    const clone: DiagramElement = { ...structuredClone(src), id: nid, x: (src.x ?? 100) + 24, y: (src.y ?? 100) + 24 };
    commit({ ...draft, elements: [...draft.elements, clone] });
    setSelectedId(nid);
  };

  const toLogical = (clientX: number, clientY: number) => {
    const rect = wrapRef.current?.getBoundingClientRect();
    if (!rect) return { x: 0, y: 0 };
    return {
      x: ((clientX - rect.left) / Math.max(1, rect.width)) * draft.width,
      y: ((clientY - rect.top) / Math.max(1, rect.height)) * draft.height,
    };
  };

  const startDrag = (e: React.PointerEvent, el: DiagramElement, mode: 'move' | 'resize' | 'rotate') => {
    e.stopPropagation();
    setSelectedId(el.id);
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
    setPast((p) => [...p.slice(-30), draft]);
    setFuture([]);
    const pt = toLogical(e.clientX, e.clientY);
    dragRef.current = { id: el.id, mode, startX: pt.x, startY: pt.y, origEl: structuredClone(el) };
  };

  const onMove = (e: React.PointerEvent) => {
    const d = dragRef.current;
    if (!d) return;
    const pt = toLogical(e.clientX, e.clientY);
    const dx = Math.round(pt.x - d.startX);
    const dy = Math.round(pt.y - d.startY);
    const o = d.origEl;
    if (d.mode === 'move') {
      const patch: Partial<DiagramElement> = { x: (o.x ?? 0) + dx, y: (o.y ?? 0) + dy };
      if (o.x2 !== undefined) patch.x2 = o.x2 + dx;
      if (o.y2 !== undefined) patch.y2 = o.y2 + dy;
      if (Array.isArray(o.points)) patch.points = o.points.map(([px, py]) => [px + dx, py + dy]);
      updateEl(d.id, patch, false);
    } else if (d.mode === 'rotate') {
      const hb = getHitBox(o);
      const cx = hb.x + hb.w / 2;
      const cy = hb.y + hb.h / 2;
      const deg = (Math.atan2(pt.y - cy, pt.x - cx) * 180) / Math.PI + 90;
      updateEl(d.id, { rotation: Math.round(deg) }, false);
    } else {
      updateEl(d.id, {
        width: Math.max(28, (o.width ?? 120) + dx),
        height: Math.max(24, (o.height ?? 56) + dy),
        radius: o.radius !== undefined ? Math.max(14, o.radius + Math.round((dx + dy) / 4)) : undefined,
      }, false);
    }
  };

  const endDrag = () => { dragRef.current = null; };

  const handleSaveToPage = () => {
    const finalDiagram: LipiDiagram = {
      ...draft,
      style: {
        ...draft.style,
        fontFamily: matchDocStyle ? doc.handwriting.fontFamily : (draft.style?.fontFamily || doc.handwriting.fontFamily),
        strokeColor: matchDocStyle ? doc.ink.customColor : (draft.style?.strokeColor || doc.ink.customColor),
      },
    };
    if (editingDiagramObjectId) {
      updateObject(editingDiagramObjectId, { name: finalDiagram.title, diagram: finalDiagram });
      showToast(`Updated diagram "${finalDiagram.title}"`, 'success');
    } else {
      const w = Math.min(560, finalDiagram.width);
      addObject({
        type: 'diagram',
        pageIndex: activePageIndex,
        name: finalDiagram.title,
        x: 110,
        y: 520,
        width: w,
        height: Math.round((w * finalDiagram.height) / Math.max(1, finalDiagram.width)),
        rotation: 0,
        locked: false,
        visible: true,
        diagram: finalDiagram,
      });
      showToast(`Added "${finalDiagram.title}" to page`, 'success');
    }
    setEditingDiagram(null, null);
    setActiveModal(null);
  };

  const selected = draft.elements.find((e) => e.id === selectedId);
  const nonConnectorIds = draft.elements.filter((e) => !['arrow', 'double_arrow', 'line', 'connector'].includes(e.type)).map((e) => e.id);
  const jsonCheck = validateDiagramJson(jsonText);

  return (
    <div className="lipi-modal-backdrop" onClick={() => setActiveModal(null)} role="dialog" aria-modal="true" aria-label="Visual Diagram Editor">
      <div className="lipi-modal" style={{ width: 'min(1180px, 100%)', maxHeight: '92vh' }} onClick={(e) => e.stopPropagation()}>
        <div className="lipi-modal-head">
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
            <h2 className="lipi-modal-title">Diagram Editor</h2>
            <input
              className="input"
              style={{ width: 220, padding: '4px 8px', fontSize: 12.5 }}
              value={draft.title}
              onChange={(e) => commit({ ...draft, title: e.target.value }, false)}
              aria-label="Diagram title"
            />
            <div className="lipi-segmented">
              <button type="button" className={view === 'visual' ? 'active' : ''} onClick={() => setView('visual')}><Frame size={12} /> Visual</button>
              <button type="button" className={view === 'json' ? 'active' : ''} onClick={() => { setJsonText(JSON.stringify(draft, null, 2)); setView('json'); }}><Code2 size={12} /> JSON</button>
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            <button type="button" className="btn btn-icon btn-sm" disabled={!past.length} onClick={() => { setFuture((f) => [draft, ...f]); setDraft(past[past.length - 1]); setPast((p) => p.slice(0, -1)); }} title="Undo"><Undo2 size={14} /></button>
            <button type="button" className="btn btn-icon btn-sm" disabled={!future.length} onClick={() => { setPast((p) => [...p, draft]); setDraft(future[0]); setFuture((f) => f.slice(1)); }} title="Redo"><Redo2 size={14} /></button>
            <button type="button" className="btn btn-ghost btn-icon" onClick={() => { setEditingDiagram(null, null); setActiveModal(null); }} aria-label="Close"><X size={16} /></button>
          </div>
        </div>

        {view === 'visual' ? (
          <div style={{ flex: 1, minHeight: 420, display: 'grid', gridTemplateColumns: '170px minmax(0, 1fr) 250px', overflow: 'hidden' }}>
            {/* Left Element Palette */}
            <div style={{ borderRight: '1px solid var(--border)', background: 'var(--bg-secondary)', padding: 10, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: 5 }}>
              <span className="section-group-title" style={{ marginBottom: 4 }}>Add Elements</span>
              {ADD_ELEMENTS.map((item) => (
                <button key={item.type} type="button" className="btn btn-sm" style={{ justifyContent: 'flex-start' }} onClick={() => addEl(item)}>
                  + {item.label}
                </button>
              ))}
            </div>

            {/* Center Interactive Canvas */}
            <div style={{ background: 'var(--bg-canvas-well)', padding: 18, overflow: 'auto', display: 'flex', alignItems: 'center', justifyContent: 'center' }} onPointerMove={onMove} onPointerUp={endDrag}>
              <div
                ref={wrapRef}
                style={{ position: 'relative', width: '100%', maxWidth: 680, aspectRatio: `${draft.width} / ${draft.height}`, background: '#fff', borderRadius: 4, boxShadow: 'var(--sheet-shadow)' }}
                onClick={() => setSelectedId(null)}
              >
                <canvas ref={canvasRef} style={{ width: '100%', height: '100%', display: 'block', borderRadius: 4 }} />
                {draft.elements.map((el) => {
                  const hb = getHitBox(el);
                  const isSel = el.id === selectedId;
                  return (
                    <div
                      key={el.id}
                      style={{
                        position: 'absolute',
                        left: `${(hb.x / draft.width) * 100}%`,
                        top: `${(hb.y / draft.height) * 100}%`,
                        width: `${(hb.w / draft.width) * 100}%`,
                        height: `${(hb.h / draft.height) * 100}%`,
                        border: isSel ? '1.5px solid var(--primary)' : '1px dashed transparent',
                        transform: el.rotation ? `rotate(${el.rotation}deg)` : undefined,
                        cursor: 'move',
                        touchAction: 'none',
                      }}
                      onClick={(e) => { e.stopPropagation(); setSelectedId(el.id); }}
                      onPointerDown={(e) => startDrag(e, el, 'move')}
                    >
                      {isSel && (
                        <>
                          <div className="lipi-rotate-stem" aria-hidden="true" />
                          <button
                            type="button"
                            className="lipi-rotate-handle"
                            title="Drag to rotate"
                            aria-label={`Rotate ${el.id}`}
                            onPointerDown={(e) => startDrag(e, el, 'rotate')}
                          >
                            <RotateCw size={11} />
                          </button>
                          <button
                            type="button"
                            className="lipi-delete-handle"
                            title="Remove element"
                            aria-label={`Remove ${el.id}`}
                            onPointerDown={(e) => e.stopPropagation()}
                            onClick={(e) => {
                              e.stopPropagation();
                              commit({
                                ...draft,
                                elements: draft.elements.filter((item) => item.id !== el.id && item.from !== el.id && item.to !== el.id),
                              });
                              setSelectedId(null);
                            }}
                          >
                            <X size={11} />
                          </button>
                          <div
                            className="lipi-resize-handle"
                            title="Drag to resize"
                            onPointerDown={(e) => startDrag(e, el, 'resize')}
                          />
                        </>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Right Inspector */}
            <div style={{ borderLeft: '1px solid var(--border)', background: 'var(--bg-secondary)', padding: 12, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: 10 }}>
              <div className="section-group">
                <p className="section-group-title">Diagram Style</p>
                <div className="chip-grid">
                  <button type="button" className={`chip ${(draft.style?.renderMode || 'handwritten') === 'handwritten' ? 'active' : ''}`} onClick={() => commit({ ...draft, style: { ...draft.style, renderMode: 'handwritten' } })}>Handwritten</button>
                  <button type="button" className={`chip ${draft.style?.renderMode === 'clean' ? 'active' : ''}`} onClick={() => commit({ ...draft, style: { ...draft.style, renderMode: 'clean' } })}>Clean</button>
                </div>
                <label className="field-row" style={{ cursor: 'pointer' }}>
                  <span className="field-label">Match document font & ink</span>
                  <input type="checkbox" checked={matchDocStyle} onChange={(e) => setMatchDocStyle(e.target.checked)} />
                </label>
                <div className="field">
                  <div className="field-row"><span className="field-label">Roughness</span><span className="field-value">{(draft.style?.roughness ?? 0.6).toFixed(2)}</span></div>
                  <input type="range" min={0} max={1.5} step={0.05} value={draft.style?.roughness ?? 0.6} onChange={(e) => commit({ ...draft, style: { ...draft.style, roughness: Number(e.target.value) } }, false)} />
                </div>
              </div>

              {selected ? (
                <div className="section-group">
                  <div className="field-row">
                    <p className="section-group-title">{selected.type} ({selected.id})</p>
                    <div style={{ display: 'flex', gap: 3 }}>
                      <button type="button" className="btn btn-ghost btn-icon" style={{ width: 22, height: 22 }} onClick={duplicateSelected} title="Duplicate"><Copy size={12} /></button>
                      <button type="button" className="btn btn-ghost btn-icon" style={{ width: 22, height: 22 }} onClick={deleteSelected} title="Delete"><Trash2 size={12} /></button>
                    </div>
                  </div>
                  {(selected.text !== undefined || ['rectangle', 'rounded_rect', 'ellipse', 'circle', 'text', 'logic_gate'].includes(selected.type)) && (
                    <div className="field">
                      <span className="field-label">Text</span>
                      <input className="input" value={selected.text || ''} onChange={(e) => updateEl(selected.id, { text: e.target.value })} />
                    </div>
                  )}
                  <div className="field">
                    <span className="field-label">Label / Caption</span>
                    <input className="input" value={selected.label || ''} onChange={(e) => updateEl(selected.id, { label: e.target.value })} />
                  </div>
                  {selected.type === 'logic_gate' && (
                    <select className="select" value={selected.gateKind || 'AND'} onChange={(e) => updateEl(selected.id, { gateKind: e.target.value as DiagramElement['gateKind'], text: e.target.value })}>
                      {['AND', 'OR', 'NOT', 'NAND', 'NOR', 'XOR'].map((g) => <option key={g} value={g}>{g}</option>)}
                    </select>
                  )}
                  {['arrow', 'double_arrow', 'connector'].includes(selected.type) && (
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 5 }}>
                      <div className="field">
                        <span className="field-label">From</span>
                        <select className="select" value={selected.from || ''} onChange={(e) => updateEl(selected.id, { from: e.target.value || undefined })}>
                          <option value="">(free)</option>
                          {nonConnectorIds.map((id) => <option key={id} value={id}>{id}</option>)}
                        </select>
                      </div>
                      <div className="field">
                        <span className="field-label">To</span>
                        <select className="select" value={selected.to || ''} onChange={(e) => updateEl(selected.id, { to: e.target.value || undefined })}>
                          <option value="">(free)</option>
                          {nonConnectorIds.map((id) => <option key={id} value={id}>{id}</option>)}
                        </select>
                      </div>
                    </div>
                  )}
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 5 }}>
                    <div className="field"><span className="field-label">X</span><input type="number" className="input" value={Math.round(selected.x ?? 0)} onChange={(e) => updateEl(selected.id, { x: Number(e.target.value) })} /></div>
                    <div className="field"><span className="field-label">Y</span><input type="number" className="input" value={Math.round(selected.y ?? 0)} onChange={(e) => updateEl(selected.id, { y: Number(e.target.value) })} /></div>
                    <div className="field"><span className="field-label">W</span><input type="number" className="input" value={Math.round(selected.width ?? 120)} onChange={(e) => updateEl(selected.id, { width: Math.max(20, Number(e.target.value)) })} /></div>
                    <div className="field"><span className="field-label">H</span><input type="number" className="input" value={Math.round(selected.height ?? 56)} onChange={(e) => updateEl(selected.id, { height: Math.max(16, Number(e.target.value)) })} /></div>
                  </div>
                  <div className="field-row">
                    <span className="field-label">Stroke color</span>
                    <input type="color" value={selected.strokeColor || doc.ink.customColor} onChange={(e) => updateEl(selected.id, { strokeColor: e.target.value })} style={{ width: 32, height: 22, padding: 1, border: '1px solid var(--border)', borderRadius: 4, background: 'transparent' }} />
                  </div>
                  <label className="field-row" style={{ cursor: 'pointer' }}>
                    <span className="field-label">Dashed stroke</span>
                    <input type="checkbox" checked={Boolean(selected.dashed)} onChange={(e) => updateEl(selected.id, { dashed: e.target.checked })} />
                  </label>
                </div>
              ) : (
                <p style={{ fontSize: 11.5, color: 'var(--text-muted)', margin: 0 }}>
                  Click any shape on the diagram to drag, resize, change labels, connect arrows, or delete it.
                </p>
              )}
            </div>
          </div>
        ) : (
          <div className="lipi-modal-body">
            <textarea
              className="textarea-sm"
              rows={18}
              value={jsonText}
              onChange={(e) => {
                setJsonText(e.target.value);
                const r = validateDiagramJson(e.target.value);
                if (r.ok && r.data) setDraft(r.data);
              }}
              spellCheck={false}
            />
            {!jsonCheck.ok && (
              <div className="badge badge-error" style={{ padding: 8, borderRadius: 6 }}>{jsonCheck.errors.join(' | ')}</div>
            )}
          </div>
        )}

        <div className="lipi-modal-foot">
          <button
            type="button"
            className="btn"
            onClick={() => {
              const svg = exportDiagramToSvg(draft);
              const blob = new Blob([svg], { type: 'image/svg+xml;charset=utf-8' });
              const url = URL.createObjectURL(blob);
              const a = document.createElement('a');
              a.href = url;
              a.download = `${draft.id || 'diagram'}.svg`;
              a.click();
              setTimeout(() => URL.revokeObjectURL(url), 3000);
            }}
          >
            <Download size={13} /> Export SVG
          </button>
          <button type="button" className="btn btn-primary" onClick={handleSaveToPage}>
            <Save size={13} /> {editingDiagramObjectId ? 'Update Diagram' : 'Save to Page'}
          </button>
        </div>
      </div>
    </div>
  );
};
