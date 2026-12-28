import React, { useState } from 'react';
import { Code2, Copy, Edit3, Plus, Upload } from 'lucide-react';
import { useLipiStore } from '../../store/useLipiStore';
import { BTECH_DIAGRAMS, BTECH_SUBJECTS, SKETCH_AI_PROMPT } from '../../data/btechDiagrams';
import { SNIPPETS } from '../../ui/snippets.js';
import { sanitizeSvg, renderMermaidToSvg } from '../../engines/diagram-engine/svgSanitizer';

export const DiagramsPanel: React.FC = () => {
  const {
    document: doc,
    insertIntoSource,
    addObject,
    activePageIndex,
    setActiveModal,
    setEditingDiagram,
    showToast,
  } = useLipiStore();

  const [subject, setSubject] = useState<string>('All');
  const [query, setQuery] = useState('');
  const [showSketchPrompt, setShowSketchPrompt] = useState(false);
  const [mermaidCode, setMermaidCode] = useState('flowchart LR\n  A[Input] --> B[Lipi Engine]\n  B --> C[Handwritten PDF]');

  const q = query.trim().toLowerCase();
  const filteredBtech = BTECH_DIAGRAMS.filter((d) => {
    if (subject !== 'All' && d.subject !== subject) return false;
    if (!q) return true;
    return `${d.title} ${d.desc} ${d.subject}`.toLowerCase().includes(q);
  });

  const extraSnippets = SNIPPETS.filter((s) => {
    if (subject !== 'All' || !q) return false;
    return `${s.title} ${s.desc} ${s.category}`.toLowerCase().includes(q);
  });

  const copySketchPrompt = async () => {
    try {
      await navigator.clipboard.writeText(SKETCH_AI_PROMPT);
      showToast('Copied Sketch AI prompt — paste into any AI for notes!', 'success');
    } catch {
      setShowSketchPrompt(true);
      showToast('Clipboard blocked — copy directly from the box.', 'warning');
    }
  };

  const handleSvgUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    e.target.value = '';
    const raw = await file.text();
    const res = sanitizeSvg(raw);
    if (res.blocked) {
      showToast(res.warnings.join(' '), 'error');
      return;
    }
    insertIntoSource(`[DIAGRAM: svg | ${res.svg.replace(/\r?\n/g, ' ')}]`);
    showToast(`Imported sanitized SVG "${file.name}"`, res.warnings.length ? 'warning' : 'success');
  };

  const handleInsertMermaid = async () => {
    try {
      const res = await renderMermaidToSvg(mermaidCode);
      if (res.blocked) {
        showToast(res.warnings.join(' '), 'error');
        return;
      }
      insertIntoSource(`[DIAGRAM: svg | ${res.svg.replace(/\r?\n/g, ' ')}]`);
      showToast('Converted Mermaid diagram to handwritten SVG!', 'success');
    } catch (err) {
      showToast(`Mermaid error: ${(err as Error).message}`, 'error');
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
      {/* Visual & JSON Editor Actions */}
      <div className="section-group">
        <p className="section-group-title">Create & Edit Diagrams</p>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 6 }}>
          <button
            type="button"
            className="btn btn-sm btn-primary"
            onClick={() => {
              setEditingDiagram(null, null);
              setActiveModal('diagramEditor');
            }}
          >
            <Edit3 size={12} /> Visual Editor
          </button>
          <button type="button" className="btn btn-sm" onClick={() => setActiveModal('jsonDiagram')}>
            <Code2 size={12} /> JSON Editor
          </button>
        </div>
        <span style={{ fontSize: 10.5, color: 'var(--text-muted)' }}>
          All diagram labels automatically match your selected handwriting ({doc.handwriting.fontFamily}).
        </span>
      </div>

      {/* Sketch Notes AI Prompt */}
      <div className="section-group">
        <div className="field-row">
          <p className="section-group-title">Sketch Prompt (For AI Notes)</p>
          <button type="button" className="btn btn-sm" onClick={copySketchPrompt}>
            <Copy size={12} /> Copy Prompt
          </button>
        </div>
        <p style={{ margin: 0, fontSize: 11.5, color: 'var(--text-secondary)' }}>
          Copy this prompt and give it to any AI to generate proper B.Tech handwritten notes with humanized <code>[sketch:]</code> diagrams.
        </p>
        <button type="button" className="btn btn-ghost btn-sm" style={{ alignSelf: 'flex-start' }} onClick={() => setShowSketchPrompt((v) => !v)}>
          {showSketchPrompt ? 'Hide prompt' : 'Preview prompt'}
        </button>
        {showSketchPrompt && (
          <textarea className="textarea-sm" rows={7} readOnly value={SKETCH_AI_PROMPT} aria-label="Sketch AI prompt" />
        )}
      </div>

      {/* Indian B.Tech Subject-Wise Diagrams */}
      <div className="section-group">
        <p className="section-group-title">B.Tech Subject Diagrams ({filteredBtech.length})</p>
        <input
          type="search"
          className="input"
          placeholder="Search PN junction, OSI, RLC, BST, ER…"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
        <div className="chip-grid">
          {BTECH_SUBJECTS.map((subj) => (
            <button
              key={subj}
              type="button"
              className={`chip ${subject === subj ? 'active' : ''}`}
              onClick={() => setSubject(subj)}
            >
              {subj}
            </button>
          ))}
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 6, maxHeight: 420, overflowY: 'auto' }}>
          {filteredBtech.map((entry) => (
            <div key={entry.id} className="list-card" style={{ cursor: 'default' }}>
              <div className="field-row">
                <span style={{ fontSize: 12, fontWeight: 600 }}>{entry.title}</span>
                <span className="badge" style={{ fontSize: 9.5 }}>{entry.kind === 'json' ? 'Editable' : 'Sketch'}</span>
              </div>
              <span style={{ fontSize: 10.5, color: 'var(--text-muted)' }}>
                <strong>{entry.subject}</strong> · {entry.desc}
              </span>
              <div style={{ display: 'flex', gap: 6, marginTop: 4 }}>
                <button
                  type="button"
                  className="btn btn-sm btn-primary"
                  onClick={() => {
                    if (entry.kind === 'json' && entry.diagram) {
                      const w = Math.min(540, entry.diagram.width);
                      addObject({
                        type: 'diagram',
                        pageIndex: activePageIndex,
                        name: entry.title,
                        x: 110,
                        y: 520,
                        width: w,
                        height: Math.round((w * entry.diagram.height) / entry.diagram.width),
                        rotation: 0,
                        locked: false,
                        visible: true,
                        diagram: structuredClone(entry.diagram),
                      });
                      showToast(`Added "${entry.title}" to page`, 'success');
                    } else if (entry.snippet) {
                      insertIntoSource(entry.snippet);
                      showToast(`Inserted "${entry.title}" sketch`, 'success');
                    }
                  }}
                >
                  <Plus size={12} /> Insert
                </button>
                {entry.kind === 'json' && entry.diagram && (
                  <button
                    type="button"
                    className="btn btn-sm"
                    onClick={() => {
                      setEditingDiagram(null, structuredClone(entry.diagram!));
                      setActiveModal('diagramEditor');
                    }}
                  >
                    <Edit3 size={12} /> Edit
                  </button>
                )}
              </div>
            </div>
          ))}

          {extraSnippets.map((item) => (
            <button
              key={item.id}
              type="button"
              className="list-card"
              onClick={() => {
                insertIntoSource(item.snippet);
                showToast(`Inserted "${item.title}"`, 'success');
              }}
            >
              <div className="field-row">
                <span style={{ fontSize: 12, fontWeight: 600 }}>{item.title}</span>
                <span className="badge" style={{ fontSize: 9.5 }}>{item.category}</span>
              </div>
              <span style={{ fontSize: 10.5, color: 'var(--text-muted)' }}>{item.desc}</span>
            </button>
          ))}
        </div>
      </div>

      {/* SVG & Mermaid Import */}
      <div className="section-group">
        <p className="section-group-title">SVG & Mermaid Import</p>
        <label className="btn btn-sm" style={{ cursor: 'pointer' }}>
          <Upload size={12} /> Import SVG File (Sanitized)
          <input type="file" accept=".svg" onChange={handleSvgUpload} style={{ display: 'none' }} />
        </label>
        <textarea className="textarea-sm" rows={3} value={mermaidCode} onChange={(e) => setMermaidCode(e.target.value)} aria-label="Mermaid diagram definition" />
        <button type="button" className="btn btn-sm" onClick={handleInsertMermaid}>
          Convert Mermaid to Handwritten SVG
        </button>
      </div>
    </div>
  );
};
