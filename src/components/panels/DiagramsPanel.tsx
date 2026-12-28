import React, { useState } from 'react';
import { Code2, Plus, Upload } from 'lucide-react';
import { useLipiStore } from '../../store/useLipiStore';
import { SNIPPETS, SNIPPET_CATEGORIES } from '../../ui/snippets.js';
import { DIAGRAM_JSON_EXAMPLES } from '../../schemas/diagramSchema';
import { sanitizeSvg, renderMermaidToSvg } from '../../engines/diagram-engine/svgSanitizer';

export const DiagramsPanel: React.FC = () => {
  const { insertIntoSource, addObject, activePageIndex, setActiveModal, showToast } = useLipiStore();
  const [cat, setCat] = useState('All');
  const [query, setQuery] = useState('');
  const [mermaidCode, setMermaidCode] = useState('flowchart LR\n  A[Input] --> B[Lipi Engine]\n  B --> C[Handwritten PDF]');

  const filtered = SNIPPETS.filter((s) => {
    if (cat !== 'All' && s.category !== cat) return false;
    if (!query.trim()) return true;
    return `${s.title} ${s.desc} ${s.category}`.toLowerCase().includes(query.toLowerCase());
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
      {/* JSON Diagram System */}
      <div className="section-group">
        <div className="field-row">
          <p className="section-group-title">JSON Diagrams (Editable)</p>
          <button type="button" className="btn btn-sm btn-primary" onClick={() => setActiveModal('jsonDiagram')}>
            <Code2 size={12} /> JSON Editor
          </button>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
          {DIAGRAM_JSON_EXAMPLES.map((ex) => (
            <button
              key={ex.id}
              type="button"
              className="list-card"
              onClick={() => {
                addObject({
                  type: 'diagram',
                  pageIndex: activePageIndex,
                  name: ex.title,
                  x: 110,
                  y: 660,
                  width: Math.min(540, ex.width),
                  height: Math.round((Math.min(540, ex.width) * ex.height) / ex.width),
                  rotation: 0,
                  locked: false,
                  visible: true,
                  diagram: structuredClone(ex),
                });
                showToast(`Added "${ex.title}" to Visual Canvas`, 'success');
              }}
            >
              <div className="field-row">
                <span style={{ fontSize: 12, fontWeight: 600 }}>{ex.title}</span>
                <Plus size={12} />
              </div>
              <span style={{ fontSize: 10.5, color: 'var(--text-muted)' }}>{ex.elements.length} elements · schema v1</span>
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
        <textarea className="textarea-sm" rows={4} value={mermaidCode} onChange={(e) => setMermaidCode(e.target.value)} aria-label="Mermaid diagram definition" />
        <button type="button" className="btn btn-sm" onClick={handleInsertMermaid}>
          Convert Mermaid to Handwritten SVG
        </button>
      </div>

      {/* Preserved Lipi Sketch & Scientific Library */}
      <div className="section-group">
        <p className="section-group-title">Scientific Sketch Library ({filtered.length})</p>
        <input type="search" className="input" placeholder="Search circuits, chemistry, optics, 3D…" value={query} onChange={(e) => setQuery(e.target.value)} />
        <div className="chip-grid">
          {SNIPPET_CATEGORIES.slice(0, 9).map((c) => (
            <button key={c} type="button" className={`chip ${cat === c ? 'active' : ''}`} onClick={() => setCat(c)}>
              {c}
            </button>
          ))}
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 6, maxHeight: 340, overflowY: 'auto' }}>
          {filtered.map((item) => (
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
    </div>
  );
};
