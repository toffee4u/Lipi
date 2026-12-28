import React, { useState } from 'react';
import { Code2, Edit3, Plus, Upload } from 'lucide-react';
import { useLipiStore } from '../../store/useLipiStore';
import { BTECH_DIAGRAMS, BTECH_SUBJECTS } from '../../data/btechDiagrams';
import { SNIPPETS } from '../../ui/snippets.js';
import { sanitizeSvg, renderMermaidToSvg } from '../../engines/diagram-engine/svgSanitizer';
import { PromptAndExamples } from '../PromptAndExamples';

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
  const [mermaidCode, setMermaidCode] = useState('flowchart LR\n  A[Input] --> B[Process]\n  B --> C[Handwritten PDF]');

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

      {/* Both Diagram JSON & Sketch Notes Prompts with Example Images */}
      <PromptAndExamples layout="panel" />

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
