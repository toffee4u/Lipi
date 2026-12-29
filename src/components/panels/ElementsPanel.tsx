import React from 'react';
import {
  Eye, EyeOff, Lock, Unlock, Trash2, Copy, ArrowUp, ArrowDown, Group, Ungroup,
  Type, Heading, Square, Circle, Minus, ArrowUpRight, Highlighter, Image as ImgIcon, Check, X,
} from '../icons';
import { useLipiStore } from '../../store/useLipiStore';

export const ElementsPanel: React.FC = () => {
  const {
    document: doc,
    activePageIndex,
    selectedObjectIds,
    selectObjects,
    stageObject,
    pendingObject,
    updatePendingObject,
    confirmPendingObject,
    cancelPendingObject,
    updateObject,
    deleteSelectedObjects,
    duplicateSelectedObjects,
    reorderObjectZ,
    groupSelectedObjects,
    ungroupSelectedObjects,
    toolColor,
    setToolColor,
    toolSize,
    setToolSize,
    toolOpacity,
    setToolOpacity,
    setEditingDiagram,
    setActiveModal,
  } = useLipiStore();

  const pageObjs = [...doc.objects]
    .filter((o) => o.pageIndex === activePageIndex)
    .sort((a, b) => b.zIndex - a.zIndex);

  const selected = pageObjs.find((o) => selectedObjectIds.includes(o.id));

  const addQuick = (kind: 'text' | 'heading' | 'rect' | 'circle' | 'line' | 'arrow' | 'highlight') => {
    const base = { pageIndex: activePageIndex, x: 120, y: 180, rotation: 0, locked: false, visible: true };
    if (kind === 'text') stageObject({ ...base, type: 'text', name: 'Text block', width: 220, height: 48, content: 'Editable note', fontSize: 22, color: toolColor });
    else if (kind === 'heading') stageObject({ ...base, type: 'heading', name: 'Heading block', width: 260, height: 52, content: 'Section Heading', fontSize: 30, color: toolColor });
    else if (kind === 'highlight') stageObject({ ...base, type: 'highlight', name: 'Highlighter box', width: 220, height: 28, color: '#d4b44a', opacity: 0.34 });
    else stageObject({ ...base, type: 'shape', name: `${kind} shape`, shapeKind: kind, width: kind === 'line' || kind === 'arrow' ? 160 : 120, height: kind === 'line' || kind === 'arrow' ? 24 : 80, color: toolColor, strokeWidth: 2 });
  };

  const handleImageAdd = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    e.target.value = '';
    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = String(reader.result);
      const img = new Image();
      img.onload = () => {
        const w = Math.min(340, img.naturalWidth || 260);
        const h = Math.round((w * (img.naturalHeight || 180)) / Math.max(1, img.naturalWidth || 260));
        stageObject({ type: 'image', pageIndex: activePageIndex, name: file.name, x: 120, y: 200, width: w, height: h, rotation: 0, locked: false, visible: true, imageSrc: dataUrl });
      };
      img.src = dataUrl;
    };
    reader.readAsDataURL(file);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
      {pendingObject && (
        <div className="lipi-pending-card" role="status" aria-live="polite">
          <div className="field-row">
            <span style={{ fontSize: 12, fontWeight: 600, color: 'var(--text-primary)' }}>
              Confirm: {pendingObject.name}
            </span>
            <span className="badge">
              {pendingObject.needsNewPage ? `New Pg ${pendingObject.pageIndex + 1}` : `Pg ${pendingObject.pageIndex + 1}`}
            </span>
          </div>
          <p style={{ margin: 0, fontSize: 11, color: 'var(--text-secondary)', lineHeight: 1.4 }}>
            Placed in an empty spot with no overlap. Drag the preview anywhere on the page before confirming.
          </p>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 6 }}>
            <div className="field">
              <span className="field-label">X</span>
              <input type="number" className="input" value={Math.round(pendingObject.x)} onChange={(e) => updatePendingObject({ x: Number(e.target.value) })} />
            </div>
            <div className="field">
              <span className="field-label">Y</span>
              <input type="number" className="input" value={Math.round(pendingObject.y)} onChange={(e) => updatePendingObject({ y: Number(e.target.value) })} />
            </div>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 6 }}>
            <button type="button" className="btn btn-sm btn-primary" onClick={confirmPendingObject}>
              <Check size={12} /> Confirm Add
            </button>
            <button type="button" className="btn btn-sm" onClick={cancelPendingObject}>
              <X size={12} /> Cancel
            </button>
          </div>
        </div>
      )}

      {/* Add Elements */}
      <div className="section-group">
        <p className="section-group-title">Insert Element</p>
        <div className="paper-grid">
          <button type="button" className="btn btn-sm" onClick={() => addQuick('text')}><Type size={12} /> Text</button>
          <button type="button" className="btn btn-sm" onClick={() => addQuick('heading')}><Heading size={12} /> Heading</button>
          <button type="button" className="btn btn-sm" onClick={() => addQuick('rect')}><Square size={12} /> Rectangle</button>
          <button type="button" className="btn btn-sm" onClick={() => addQuick('circle')}><Circle size={12} /> Circle</button>
          <button type="button" className="btn btn-sm" onClick={() => addQuick('line')}><Minus size={12} /> Line</button>
          <button type="button" className="btn btn-sm" onClick={() => addQuick('arrow')}><ArrowUpRight size={12} /> Arrow</button>
          <button type="button" className="btn btn-sm" onClick={() => addQuick('highlight')}><Highlighter size={12} /> Highlight</button>
          <label className="btn btn-sm" style={{ cursor: 'pointer' }}>
            <ImgIcon size={12} /> Image
            <input type="file" accept="image/png,image/jpeg,image/webp" onChange={handleImageAdd} style={{ display: 'none' }} />
          </label>
        </div>
      </div>

      {/* Freehand Tool Brush Settings */}
      <div className="section-group">
        <p className="section-group-title">Drawing Brush</p>
        <div className="field-row">
          <span className="field-label">Stroke color</span>
          <input type="color" value={toolColor} onChange={(e) => setToolColor(e.target.value)} style={{ width: 32, height: 22, padding: 1, border: '1px solid var(--border)', borderRadius: 4, background: 'transparent' }} />
        </div>
        <div className="field">
          <div className="field-row"><span className="field-label">Size</span><span className="field-value">{toolSize} px</span></div>
          <input type="range" min={1} max={18} step={0.5} value={toolSize} onChange={(e) => setToolSize(Number(e.target.value))} />
        </div>
        <div className="field">
          <div className="field-row"><span className="field-label">Opacity</span><span className="field-value">{Math.round(toolOpacity * 100)}%</span></div>
          <input type="range" min={0.15} max={1} step={0.05} value={toolOpacity} onChange={(e) => setToolOpacity(Number(e.target.value))} />
        </div>
      </div>

      {/* Selected Object Inspector */}
      {selected && (
        <div className="section-group">
          <div className="field-row">
            <p className="section-group-title">Selected: {selected.name}</p>
            <div style={{ display: 'flex', gap: 3 }}>
              <button type="button" className="btn btn-ghost btn-icon" style={{ width: 24, height: 24 }} onClick={duplicateSelectedObjects} title="Duplicate"><Copy size={12} /></button>
              <button type="button" className="btn btn-ghost btn-icon" style={{ width: 24, height: 24 }} onClick={deleteSelectedObjects} title="Delete"><Trash2 size={12} /></button>
            </div>
          </div>

          <input className="input" value={selected.name} onChange={(e) => updateObject(selected.id, { name: e.target.value }, true)} aria-label="Object name" />

          {selected.type === 'diagram' && (
            <button
              type="button"
              className="btn btn-sm btn-primary"
              onClick={() => {
                setEditingDiagram(selected.id, null);
                setActiveModal('diagramEditor');
              }}
            >
              Edit Diagram Elements
            </button>
          )}

          {(selected.type === 'text' || selected.type === 'heading') && (
            <textarea className="textarea-sm" rows={2} value={selected.content || ''} onChange={(e) => updateObject(selected.id, { content: e.target.value }, true)} aria-label="Object text content" />
          )}

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 6 }}>
            <div className="field"><span className="field-label">X</span><input type="number" className="input" value={Math.round(selected.x)} onChange={(e) => updateObject(selected.id, { x: Number(e.target.value) }, true)} /></div>
            <div className="field"><span className="field-label">Y</span><input type="number" className="input" value={Math.round(selected.y)} onChange={(e) => updateObject(selected.id, { y: Number(e.target.value) }, true)} /></div>
            <div className="field"><span className="field-label">Width</span><input type="number" className="input" value={Math.round(selected.width)} onChange={(e) => updateObject(selected.id, { width: Math.max(20, Number(e.target.value)) }, true)} /></div>
            <div className="field"><span className="field-label">Height</span><input type="number" className="input" value={Math.round(selected.height)} onChange={(e) => updateObject(selected.id, { height: Math.max(16, Number(e.target.value)) }, true)} /></div>
          </div>

          <div className="field">
            <div className="field-row"><span className="field-label">Rotation</span><span className="field-value">{selected.rotation}°</span></div>
            <input type="range" min={-180} max={180} step={1} value={selected.rotation} onChange={(e) => updateObject(selected.id, { rotation: Number(e.target.value) }, true)} />
          </div>

          <div className="chip-grid">
            <button type="button" className="btn btn-sm" onClick={() => reorderObjectZ(selected.id, 'forward')}><ArrowUp size={12} /> Forward</button>
            <button type="button" className="btn btn-sm" onClick={() => reorderObjectZ(selected.id, 'backward')}><ArrowDown size={12} /> Back</button>
            <button type="button" className="btn btn-sm" onClick={() => reorderObjectZ(selected.id, 'front')}>Front</button>
            <button type="button" className="btn btn-sm" onClick={() => reorderObjectZ(selected.id, 'back')}>Bottom</button>
          </div>
          {selectedObjectIds.length >= 2 && (
            <button type="button" className="btn btn-sm" onClick={groupSelectedObjects}><Group size={12} /> Group selected</button>
          )}
          {selected.groupId && (
            <button type="button" className="btn btn-sm" onClick={ungroupSelectedObjects}><Ungroup size={12} /> Ungroup</button>
          )}
        </div>
      )}

      {/* Layers List */}
      <div className="section-group">
        <p className="section-group-title">Layers (Page {activePageIndex + 1} · {pageObjs.length})</p>
        {pageObjs.length === 0 ? (
          <p style={{ fontSize: 11.5, color: 'var(--text-muted)', margin: 0 }}>
            No positioned objects on this page yet. Insert a shape, image, JSON diagram, or draw with the canvas pen tool.
          </p>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
            {pageObjs.map((o) => {
              const isSel = selectedObjectIds.includes(o.id);
              return (
                <div
                  key={o.id}
                  className={`field-row list-card ${isSel ? 'active' : ''}`}
                  style={{ flexDirection: 'row', padding: '6px 8px', alignItems: 'center' }}
                  onClick={() => selectObjects([o.id])}
                >
                  <span style={{ fontSize: 11.5, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', flex: 1 }}>
                    {o.name}
                  </span>
                  <button type="button" className="btn btn-ghost btn-icon" style={{ width: 22, height: 22 }} onClick={(e) => { e.stopPropagation(); updateObject(o.id, { visible: !o.visible }); }} aria-label="Toggle visibility">
                    {o.visible ? <Eye size={12} /> : <EyeOff size={12} />}
                  </button>
                  <button type="button" className="btn btn-ghost btn-icon" style={{ width: 22, height: 22 }} onClick={(e) => { e.stopPropagation(); updateObject(o.id, { locked: !o.locked }); }} aria-label="Toggle lock">
                    {o.locked ? <Lock size={12} /> : <Unlock size={12} />}
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
