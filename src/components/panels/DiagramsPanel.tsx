import React, { useState } from 'react';
import { Code2, Edit3, Plus, Upload } from '../icons';
import { useLipiStore } from '../../store/useLipiStore';
import { BTECH_DIAGRAMS, BTECH_SUBJECTS } from '../../data/btechDiagrams';
import { sanitizeSvg, renderMermaidToSvg } from '../../engines/diagram-engine/svgSanitizer';
import { PromptAndExamples } from '../PromptAndExamples';

export const DiagramsPanel: React.FC = () => {
  const {
    insertIntoSource,
    stageObject,
    activePageIndex,
    setActiveModal,
    setEditingDiagram,
    setMobileSheet,
    setMobileTab,
    showToast,
  } = useLipiStore();

  const [subject, setSubject] = useState<string>('All');
  const [query, setQuery] = useState('');
  const [mermaidCode, setMermaidCode] = useState('flowchart LR\n  A[Input] --> B[Process]\n  B --> C[Output]');

  const q = query.trim().toLowerCase();
  const filteredBtech = BTECH_DIAGRAMS.filter((d) => {
    if (subject !== 'All' && d.subject !== subject) return false;
    if (!q) return true;
    return `${d.title} ${d.subject}`.toLowerCase().includes(q);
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
    showToast(`Imported SVG "${file.name}"`, 'success');
  };

  const handleInsertMermaid = async () => {
    try {
      const res = await renderMermaidToSvg(mermaidCode);
      if (res.blocked) {
        showToast(res.warnings.join(' '), 'error');
        return;
      }
      insertIntoSource(`[DIAGRAM: svg | ${res.svg.replace(/\r?\n/g, ' ')}]`);
      showToast('Inserted Mermaid diagram!', 'success');
    } catch (err) {
      showToast(`Mermaid error: ${(err as Error).message}`, 'error');
    }
  };

  const handleInsertEntry = (entry: (typeof BTECH_DIAGRAMS)[number]) => {
    if (entry.kind === 'json' && entry.diagram) {
      const w = Math.min(540, entry.diagram.width);
      stageObject({
        type: 'diagram',
        pageIndex: activePageIndex,
        name: entry.title,
        x: 110,
        y: 500,
        width: w,
        height: Math.round((w * entry.diagram.height) / entry.diagram.width),
        rotation: 0,
        locked: false,
        visible: true,
        diagram: structuredClone(entry.diagram),
      });
      return;
    } else if (entry.snippet) {
      insertIntoSource(entry.snippet);
      showToast(`Added "${entry.title}"`, 'success');
    }
    if (window.innerWidth < 1024) {
      setMobileSheet(null);
      setMobileTab('preview');
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
      {/* Quick Create Actions */}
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

      {/* Subject-Wise Visual Gallery — REAL rendered image previews, zero filler text */}
      <div className="section-group" style={{ gap: 9 }}>
        <div className="field-row">
          <p className="section-group-title">B.Tech Diagrams ({filteredBtech.length})</p>
        </div>

        <input
          type="search"
          className="input"
          placeholder="Search circuit, BST, OSI, Carnot…"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />

        <div className="chip-scroll-row" role="tablist" aria-label="B.Tech Subjects">
          {BTECH_SUBJECTS.map((subj) => (
            <button
              key={subj}
              type="button"
              role="tab"
              aria-selected={subject === subj}
              className={`chip ${subject === subj ? 'active' : ''}`}
              onClick={() => setSubject(subj)}
            >
              {subj}
            </button>
          ))}
        </div>

        <div className="diagram-gallery-grid">
          {filteredBtech.map((entry) => (
            <div key={entry.id} className="diagram-preview-card">
              <div className="diagram-preview-thumb-wrap">
                <img
                  src={`/textures/diagrams/${entry.id}.png`}
                  alt={entry.title}
                  className="diagram-preview-thumb"
                  loading="lazy"
                />
              </div>
              <span className="diagram-preview-title" title={`${entry.subject} — ${entry.title}`}>
                {entry.title}
              </span>
              <div className="diagram-preview-actions">
                <button
                  type="button"
                  className="btn btn-sm btn-primary"
                  onClick={() => handleInsertEntry(entry)}
                >
                  <Plus size={11} /> Insert
                </button>
                {entry.kind === 'json' && entry.diagram && (
                  <button
                    type="button"
                    className="btn btn-sm"
                    style={{ flex: '0 0 auto', padding: '0 8px' }}
                    aria-label={`Edit ${entry.title}`}
                    title="Open in Visual Editor"
                    onClick={() => {
                      setEditingDiagram(null, structuredClone(entry.diagram!));
                      setActiveModal('diagramEditor');
                    }}
                  >
                    <Edit3 size={11} />
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>

        {filteredBtech.length === 0 && (
          <p style={{ margin: '6px 0 0', fontSize: 11.5, color: 'var(--text-muted)', textAlign: 'center' }}>
            No matching diagrams found.
          </p>
        )}
      </div>

      {/* Collapsible SVG / Mermaid Import */}
      <details className="realism-accordion">
        <summary>Import SVG or Mermaid</summary>
        <div className="realism-accordion-body">
          <label className="btn btn-sm" style={{ cursor: 'pointer' }}>
            <Upload size={12} /> Upload SVG File
            <input type="file" accept=".svg" onChange={handleSvgUpload} style={{ display: 'none' }} />
          </label>
          <textarea
            className="textarea-sm"
            rows={3}
            value={mermaidCode}
            onChange={(e) => setMermaidCode(e.target.value)}
            aria-label="Mermaid diagram definition"
          />
          <button type="button" className="btn btn-sm" onClick={handleInsertMermaid}>
            Convert Mermaid
          </button>
        </div>
      </details>

      {/* Collapsible AI Prompts & Example Images */}
      <details className="realism-accordion">
        <summary>AI Prompts &amp; Examples</summary>
        <div className="realism-accordion-body">
          <PromptAndExamples layout="panel" />
        </div>
      </details>
    </div>
  );
};
