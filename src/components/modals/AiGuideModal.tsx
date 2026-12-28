import React, { useRef, useState } from 'react';
import { X, Copy, Upload, FileJson } from 'lucide-react';
import { useLipiStore } from '../../store/useLipiStore';
import { DIAGRAM_JSON_EXAMPLES, validateDiagramJson } from '../../schemas/diagramSchema';
import { validateDocumentJson } from '../../schemas/documentSchema';
import { PromptAndExamples } from '../PromptAndExamples';

const DIAGRAM_SCHEMA_TEMPLATE = `{
  "schemaVersion": 1,
  "type": "diagram",
  "id": "my-diagram",
  "title": "My Diagram",
  "width": 620,
  "height": 300,
  "style": {
    "renderMode": "handwritten",
    "strokeColor": "#1b3b8c",
    "strokeWidth": 1.8,
    "roughness": 0.6,
    "fontFamily": "Caveat",
    "fontSize": 19,
    "seed": 4219
  },
  "elements": [
    { "id": "a", "type": "rounded_rect", "x": 40, "y": 100, "width": 140, "height": 64, "text": "Start" },
    { "id": "b", "type": "rounded_rect", "x": 260, "y": 100, "width": 140, "height": 64, "text": "Process" },
    { "id": "c1", "type": "arrow", "from": "a", "to": "b", "label": "flow" }
  ]
}`;

export const AiGuideModal: React.FC = () => {
  const { activeModal, setActiveModal, replaceDocument, addObject, activePageIndex, document: doc, showToast } = useLipiStore();
  const [pasteJson, setPasteJson] = useState('');
  const [validationMsg, setValidationMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  if (activeModal !== 'aiguide') return null;

  const copySchema = async () => {
    try {
      await navigator.clipboard.writeText(DIAGRAM_SCHEMA_TEMPLATE);
      showToast('Copied Diagram JSON format.', 'success');
    } catch {
      showToast('Clipboard unavailable — select and copy from the box below.', 'warning');
    }
  };

  const importJsonText = (raw: string) => {
    try {
      const parsed = JSON.parse(raw);
      if (parsed.type === 'diagram' || Array.isArray(parsed.elements)) {
        const res = validateDiagramJson(parsed);
        if (!res.ok || !res.data) {
          setValidationMsg({ ok: false, text: res.errors.join(' | ') });
          return;
        }
        addObject({
          type: 'diagram',
          pageIndex: activePageIndex,
          name: res.data.title,
          x: 110,
          y: 220,
          width: Math.min(540, res.data.width),
          height: Math.round((Math.min(540, res.data.width) * res.data.height) / res.data.width),
          rotation: 0,
          locked: false,
          visible: true,
          diagram: res.data,
        });
        setValidationMsg({ ok: true, text: `Imported "${res.data.title}" — drag, resize, or edit it on the canvas.` });
        showToast(`Imported diagram "${res.data.title}"`, 'success');
        setActiveModal(null);
      } else {
        const res = validateDocumentJson(parsed);
        if (!res.ok || !res.data) {
          setValidationMsg({ ok: false, text: res.errors.join(' | ') });
          return;
        }
        replaceDocument({ ...doc, ...res.data, schemaVersion: 1, type: 'lipi-document' } as typeof doc);
        showToast(`Imported "${res.data.title || 'Notebook'}"`, 'success');
        setActiveModal(null);
      }
    } catch (e) {
      setValidationMsg({ ok: false, text: `Invalid JSON: ${(e as Error).message}` });
    }
  };

  const handleFilePick = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    e.target.value = '';
    const txt = await file.text();
    setPasteJson(txt);
    importJsonText(txt);
  };

  return (
    <div className="lipi-modal-backdrop" onClick={() => setActiveModal(null)} role="dialog" aria-modal="true" aria-label="Import diagram JSON">
      <div className="lipi-modal lipi-modal-lg" onClick={(e) => e.stopPropagation()}>
        <div className="lipi-modal-head">
          <div>
            <h2 className="lipi-modal-title">Import Diagrams via JSON</h2>
            <p style={{ margin: '3px 0 0', fontSize: 12, color: 'var(--text-secondary)' }}>
              Convert any diagram, circuit, flowchart, or scientific sketch into the JSON format below, then paste or upload it here to edit directly on your page.
            </p>
          </div>
          <button type="button" className="btn btn-ghost btn-icon" onClick={() => setActiveModal(null)} aria-label="Close">
            <X size={16} />
          </button>
        </div>

        <div className="lipi-modal-body" style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: 14 }}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              <div className="field-row">
                <strong style={{ fontSize: 12.5 }}>Paste or Upload JSON</strong>
                <div style={{ display: 'flex', gap: 6 }}>
                  <input ref={fileRef} type="file" accept=".json,application/json" onChange={handleFilePick} style={{ display: 'none' }} />
                  <button type="button" className="btn btn-sm" onClick={() => fileRef.current?.click()}>
                    <FileJson size={12} /> Open .json
                  </button>
                </div>
              </div>
              <textarea
                className="textarea-sm"
                rows={7}
                placeholder="Paste your diagram JSON here…"
                value={pasteJson}
                onChange={(e) => {
                  setPasteJson(e.target.value);
                  setValidationMsg(null);
                }}
                spellCheck={false}
              />
              {validationMsg && (
                <div className={`badge ${validationMsg.ok ? 'badge-success' : 'badge-error'}`} style={{ padding: '8px 10px', borderRadius: 6, whiteSpace: 'normal' }}>
                  {validationMsg.text}
                </div>
              )}
              <div className="chip-grid">
                <button type="button" className="btn btn-primary btn-sm" disabled={!pasteJson.trim()} onClick={() => importJsonText(pasteJson)}>
                  <Upload size={12} /> Import &amp; Edit
                </button>
                <button type="button" className="btn btn-sm" onClick={() => setPasteJson(JSON.stringify(DIAGRAM_JSON_EXAMPLES[1], null, 2))}>
                  PN Junction
                </button>
                <button type="button" className="btn btn-sm" onClick={() => setPasteJson(JSON.stringify(DIAGRAM_JSON_EXAMPLES[2], null, 2))}>
                  RC Circuit
                </button>
                <button type="button" className="btn btn-sm" onClick={() => setPasteJson(JSON.stringify(DIAGRAM_JSON_EXAMPLES[0], null, 2))}>
                  Process Flow
                </button>
              </div>
            </div>

            <div className="section-group" style={{ gap: 8 }}>
              <div className="field-row">
                <strong style={{ fontSize: 12.5 }}>Diagram JSON Format (v1)</strong>
                <button type="button" className="btn btn-sm" onClick={copySchema}>
                  <Copy size={12} /> Copy Format
                </button>
              </div>
              <p style={{ margin: 0, fontSize: 11.5, color: 'var(--text-secondary)', lineHeight: 1.5 }}>
                Supported elements: <code>rectangle</code>, <code>rounded_rect</code>, <code>circle</code>, <code>ellipse</code>, <code>polygon</code>, <code>line</code>, <code>polyline</code>, <code>arrow</code>, <code>double_arrow</code>, <code>axes</code>, <code>text</code>, <code>math</code>, <code>resistor</code>, <code>capacitor</code>, <code>inductor</code>, <code>voltage_source</code>, <code>ground</code>, <code>switch</code>, <code>diode</code>, <code>zener</code>, <code>led</code>, <code>transformer</code>, <code>pn_junction</code>, <code>lens</code>.
              </p>
              <pre style={{ margin: 0, fontSize: 10.5, fontFamily: 'var(--font-mono)', overflow: 'auto', maxHeight: 165, padding: 8, borderRadius: 6, background: 'var(--bg-input)', border: '1px solid var(--border)', color: 'var(--text-secondary)' }}>
                {DIAGRAM_SCHEMA_TEMPLATE}
              </pre>
            </div>
          </div>

          <PromptAndExamples
            layout="modal"
            onLoadDiagramJson={(json) => {
              setPasteJson(json);
              setValidationMsg(null);
            }}
          />
        </div>
      </div>
    </div>
  );
};
