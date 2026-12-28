import React, { useEffect, useMemo, useRef, useState } from 'react';
import { X, Plus, Download, Wand2 } from 'lucide-react';
import { useLipiStore } from '../../store/useLipiStore';
import { DIAGRAM_JSON_EXAMPLES, validateDiagramJson } from '../../schemas/diagramSchema';
import { renderDiagramToCanvas, exportDiagramToSvg } from '../../engines/diagram-engine/jsonRenderer';

export const JsonDiagramModal: React.FC = () => {
  const { activeModal, setActiveModal, document: doc, addObject, activePageIndex, showToast } = useLipiStore();
  const [jsonText, setJsonText] = useState(() => JSON.stringify(DIAGRAM_JSON_EXAMPLES[0], null, 2));
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const validation = useMemo(() => validateDiagramJson(jsonText), [jsonText]);

  useEffect(() => {
    if (activeModal !== 'jsonDiagram' || !validation.ok || !validation.data || !canvasRef.current) return;
    const cv = canvasRef.current;
    cv.width = validation.data.width * 2;
    cv.height = validation.data.height * 2;
    const ctx = cv.getContext('2d');
    if (!ctx) return;
    ctx.setTransform(2, 0, 0, 2, 0, 0);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, validation.data.width, validation.data.height);
    renderDiagramToCanvas(ctx, validation.data, 0, 0, validation.data.width, validation.data.height, {
      fontFamily: doc.handwriting.fontFamily,
      strokeColor: doc.ink.customColor,
      forceDocumentStyle: true,
    });
  }, [activeModal, validation, doc.handwriting.fontFamily, doc.ink.customColor]);

  if (activeModal !== 'jsonDiagram') return null;

  const formatJson = () => {
    if (validation.data) setJsonText(JSON.stringify(validation.data, null, 2));
  };

  const downloadSvg = () => {
    if (!validation.data) return;
    const svg = exportDiagramToSvg(validation.data);
    const blob = new Blob([svg], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${validation.data.id || 'diagram'}.svg`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 3000);
  };

  return (
    <div className="lipi-modal-backdrop" onClick={() => setActiveModal(null)} role="dialog" aria-modal="true" aria-label="JSON Diagram Editor">
      <div className="lipi-modal lipi-modal-lg" onClick={(e) => e.stopPropagation()}>
        <div className="lipi-modal-head">
          <h2 className="lipi-modal-title">JSON Diagram Studio (schemaVersion: 1)</h2>
          <button type="button" className="btn btn-ghost btn-icon" onClick={() => setActiveModal(null)} aria-label="Close"><X size={16} /></button>
        </div>

        <div className="lipi-modal-body" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(290px, 1fr))', gap: 14 }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            <div className="field-row">
              <select
                className="select"
                aria-label="Load diagram example"
                onChange={(e) => {
                  const found = DIAGRAM_JSON_EXAMPLES.find((ex) => ex.id === e.target.value);
                  if (found) setJsonText(JSON.stringify(found, null, 2));
                }}
              >
                {DIAGRAM_JSON_EXAMPLES.map((ex) => (
                  <option key={ex.id} value={ex.id}>{ex.title}</option>
                ))}
              </select>
              <button type="button" className="btn btn-sm" onClick={formatJson} disabled={!validation.ok}>
                <Wand2 size={12} /> Format
              </button>
            </div>
            <textarea
              className="textarea-sm"
              rows={18}
              value={jsonText}
              onChange={(e) => setJsonText(e.target.value)}
              spellCheck={false}
              aria-label="Diagram JSON source"
            />
            {validation.errors.length > 0 && (
              <div className="badge badge-error" style={{ padding: 8, borderRadius: 6, whiteSpace: 'normal' }}>
                {validation.errors.join(' | ')}
              </div>
            )}
            {validation.warnings.length > 0 && (
              <div className="badge badge-warning" style={{ padding: 8, borderRadius: 6, whiteSpace: 'normal' }}>
                {validation.warnings.join(' | ')}
              </div>
            )}
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            <span className="field-label">Live Handwritten Preview</span>
            <div style={{ border: '1px solid var(--border)', borderRadius: 8, overflow: 'hidden', background: '#fcfaf2', display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: 260 }}>
              <canvas ref={canvasRef} style={{ width: '100%', height: 'auto', display: 'block' }} />
            </div>
          </div>
        </div>

        <div className="lipi-modal-foot">
          <button type="button" className="btn" disabled={!validation.ok} onClick={downloadSvg}>
            <Download size={13} /> Export SVG
          </button>
          <button
            type="button"
            className="btn btn-primary"
            disabled={!validation.ok || !validation.data}
            onClick={() => {
              if (!validation.data) return;
              addObject({
                type: 'diagram',
                pageIndex: activePageIndex,
                name: validation.data.title,
                x: 110,
                y: 660,
                width: Math.min(540, validation.data.width),
                height: Math.round((Math.min(560, validation.data.width) * validation.data.height) / validation.data.width),
                rotation: 0,
                locked: false,
                visible: true,
                diagram: validation.data,
              });
              showToast(`Inserted "${validation.data.title}" onto canvas`, 'success');
              setActiveModal(null);
            }}
          >
            <Plus size={13} /> Insert to Canvas
          </button>
        </div>
      </div>
    </div>
  );
};
