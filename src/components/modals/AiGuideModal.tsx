import React, { useState } from 'react';
import { X, Copy, Download, Upload } from 'lucide-react';
import { useLipiStore } from '../../store/useLipiStore';
import { DIAGRAM_JSON_EXAMPLES, validateDiagramJson } from '../../schemas/diagramSchema';
import { SAMPLE_FULL_DOCUMENT_JSON, validateDocumentJson } from '../../schemas/documentSchema';

const PROMPTS = [
  {
    title: 'Handwritten Study Notes (Multi-Page JSON)',
    prompt: 'Create a valid Lipi full-document JSON (schemaVersion: 1, type: "lipi-document") about [TOPIC]. Include headings, concise paragraphs, LaTeX math using $...$ and $$...$$, page breaks using ---PAGE---, and one embedded diagram JSON object. Output ONLY valid JSON.',
  },
  {
    title: 'Scientific / Electronics JSON Diagram',
    prompt: 'Generate a Lipi Diagram JSON (schemaVersion: 1, type: "diagram") illustrating [DIAGRAM TOPIC]. Supported element types include rectangle, rounded_rect, circle, ellipse, line, polyline, arrow, double_arrow, resistor, capacitor, inductor, voltage_source, ground, switch, diode, zener, led, transformer, pn_junction, lens, axes, text, math. Use from/to IDs for connectors. Output ONLY valid JSON.',
  },
  {
    title: 'Mathematical Derivation Notes (Lipi Markup)',
    prompt: 'Write plain Lipi/Lipi notes explaining [THEOREM]. Use # headings, inline $...$ math, single-line $$...$$ display math, and [sketch: ...] blocks for plots or geometric figures. Do not use unsupported LaTeX packages.',
  },
];

export const AiGuideModal: React.FC = () => {
  const { activeModal, setActiveModal, replaceDocument, addObject, activePageIndex, document: doc, showToast } = useLipiStore();
  const [tab, setTab] = useState<'prompts' | 'import' | 'schemas'>('prompts');
  const [pasteJson, setPasteJson] = useState('');
  const [validationMsg, setValidationMsg] = useState<{ ok: boolean; text: string } | null>(null);

  if (activeModal !== 'aiguide') return null;

  const copyText = async (txt: string, label: string) => {
    try {
      await navigator.clipboard.writeText(txt);
      showToast(`Copied ${label}`, 'success');
    } catch {
      showToast('Clipboard permission unavailable.', 'warning');
    }
  };

  const handleValidateAndImport = () => {
    try {
      const parsed = JSON.parse(pasteJson);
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
          x: 90,
          y: 220,
          width: Math.min(560, res.data.width),
          height: Math.round((Math.min(560, res.data.width) * res.data.height) / res.data.width),
          rotation: 0,
          locked: false,
          visible: true,
          diagram: res.data,
        });
        setValidationMsg({ ok: true, text: `Imported diagram "${res.data.title}"!` });
        showToast(`Imported diagram "${res.data.title}"`, 'success');
      } else {
        const res = validateDocumentJson(parsed);
        if (!res.ok || !res.data) {
          setValidationMsg({ ok: false, text: res.errors.join(' | ') });
          return;
        }
        replaceDocument({ ...doc, ...res.data, schemaVersion: 1, type: 'lipi-document' } as typeof doc);
        setValidationMsg({ ok: true, text: `Imported full notebook "${res.data.title || 'Untitled'}"!` });
        showToast('Imported AI-generated Lipi notebook!', 'success');
      }
    } catch (e) {
      setValidationMsg({ ok: false, text: `Invalid JSON: ${(e as Error).message}` });
    }
  };

  const handleDownloadSkill = async () => {
    try {
      const resp = await fetch(`/skills/lipi-notes/SKILL.md?t=${Date.now()}`, { cache: 'no-store' });
      if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
      const text = await resp.text();
      const blob = new Blob([text], { type: 'text/markdown;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'lipi-notes-SKILL.md';
      a.click();
      setTimeout(() => URL.revokeObjectURL(url), 3000);
      showToast('Downloaded Lipi Agent Skill.', 'success');
    } catch {
      showToast('Could not fetch SKILL.md in current environment.', 'warning');
    }
  };

  return (
    <div className="lipi-modal-backdrop" onClick={() => setActiveModal(null)} role="dialog" aria-modal="true" aria-label="Offline AI Guide">
      <div className="lipi-modal lipi-modal-lg" onClick={(e) => e.stopPropagation()}>
        <div className="lipi-modal-head">
          <div>
            <h2 className="lipi-modal-title">AI Guide — Offline Schemas & Prompts</h2>
            <p style={{ margin: '2px 0 0', fontSize: 11.5, color: 'var(--text-muted)' }}>
              Copy a prompt into ChatGPT, Claude, or Gemini, then paste the resulting JSON here — no API key required.
            </p>
          </div>
          <button type="button" className="btn btn-ghost btn-icon" onClick={() => setActiveModal(null)} aria-label="Close"><X size={16} /></button>
        </div>

        <div style={{ display: 'flex', gap: 6, padding: '10px 16px', borderBottom: '1px solid var(--border)' }}>
          <button type="button" className={`chip ${tab === 'prompts' ? 'active' : ''}`} onClick={() => setTab('prompts')}>Prompts</button>
          <button type="button" className={`chip ${tab === 'import' ? 'active' : ''}`} onClick={() => setTab('import')}>Import AI JSON</button>
          <button type="button" className={`chip ${tab === 'schemas' ? 'active' : ''}`} onClick={() => setTab('schemas')}>JSON Examples</button>
          <button type="button" className="btn btn-sm" style={{ marginLeft: 'auto' }} onClick={handleDownloadSkill}>
            <Download size={12} /> Download Agent Skill
          </button>
        </div>

        <div className="lipi-modal-body">
          {tab === 'prompts' && PROMPTS.map((p) => (
            <div key={p.title} className="section-group">
              <div className="field-row">
                <strong>{p.title}</strong>
                <button type="button" className="btn btn-sm" onClick={() => copyText(p.prompt, 'prompt')}>
                  <Copy size={12} /> Copy
                </button>
              </div>
              <p style={{ margin: 0, fontSize: 12, color: 'var(--text-secondary)', lineHeight: 1.55 }}>{p.prompt}</p>
            </div>
          ))}

          {tab === 'import' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              <textarea
                className="textarea-sm"
                rows={12}
                placeholder="Paste a Lipi Diagram JSON or Full-Document JSON (schemaVersion: 1) here…"
                value={pasteJson}
                onChange={(e) => setPasteJson(e.target.value)}
              />
              {validationMsg && (
                <div className={`badge ${validationMsg.ok ? 'badge-success' : 'badge-error'}`} style={{ padding: '8px 10px', borderRadius: 6, whiteSpace: 'normal' }}>
                  {validationMsg.text}
                </div>
              )}
              <div style={{ display: 'flex', gap: 8 }}>
                <button type="button" className="btn btn-primary" onClick={handleValidateAndImport}>
                  <Upload size={14} /> Validate & Import
                </button>
                <button type="button" className="btn" onClick={() => setPasteJson(JSON.stringify(SAMPLE_FULL_DOCUMENT_JSON, null, 2))}>
                  Load Complete Notebook Example
                </button>
                <button type="button" className="btn" onClick={() => setPasteJson(JSON.stringify(DIAGRAM_JSON_EXAMPLES[1], null, 2))}>
                  Load PN Junction Example
                </button>
              </div>
            </div>
          )}

          {tab === 'schemas' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              <div className="section-group">
                <div className="field-row">
                  <strong>Diagram JSON v1 Example</strong>
                  <button type="button" className="btn btn-sm" onClick={() => copyText(JSON.stringify(DIAGRAM_JSON_EXAMPLES[0], null, 2), 'Diagram JSON')}>
                    <Copy size={12} /> Copy Schema
                  </button>
                </div>
                <pre style={{ margin: 0, fontSize: 11, fontFamily: 'var(--font-mono)', overflowX: 'auto', color: 'var(--text-secondary)' }}>
                  {JSON.stringify(DIAGRAM_JSON_EXAMPLES[0], null, 2)}
                </pre>
              </div>
              <div className="section-group">
                <div className="field-row">
                  <strong>Full-Document JSON v1 Example</strong>
                  <button type="button" className="btn btn-sm" onClick={() => copyText(JSON.stringify(SAMPLE_FULL_DOCUMENT_JSON, null, 2), 'Document JSON')}>
                    <Copy size={12} /> Copy Schema
                  </button>
                </div>
                <pre style={{ margin: 0, fontSize: 11, fontFamily: 'var(--font-mono)', overflowX: 'auto', color: 'var(--text-secondary)' }}>
                  {JSON.stringify(SAMPLE_FULL_DOCUMENT_JSON, null, 2)}
                </pre>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
