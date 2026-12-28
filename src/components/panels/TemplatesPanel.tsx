import React, { useState } from 'react';
import { Star, Plus } from 'lucide-react';
import { useLipiStore } from '../../store/useLipiStore';
import { LIPI_TEMPLATES, TEMPLATE_CATEGORIES } from '../../data/templates';
import { ensureFontLoaded } from '../../engines/handwriting-engine/provider';

export const TemplatesPanel: React.FC = () => {
  const {
    document: doc,
    updateDoc,
    selectFont,
    selectInkProfile,
    favoriteTemplates,
    toggleFavoriteTemplate,
    customTemplates,
    saveCustomTemplate,
    showToast,
  } = useLipiStore();

  const [cat, setCat] = useState<string>('All');
  const [query, setQuery] = useState('');
  const [newTitle, setNewTitle] = useState('');

  const filtered = LIPI_TEMPLATES.filter((t) => {
    if (cat === 'Favorites' && !favoriteTemplates.includes(t.id)) return false;
    if (cat !== 'All' && cat !== 'Favorites' && t.category !== cat) return false;
    if (!query.trim()) return true;
    return `${t.title} ${t.description} ${t.category}`.toLowerCase().includes(query.toLowerCase());
  });

  const applyTemplate = async (tpl: { title: string; content: string; fontFamily: string; paperId: string; inkKey: string; pageSize?: string }) => {
    await ensureFontLoaded(tpl.fontFamily);
    selectFont(tpl.fontFamily, false);
    selectInkProfile(tpl.inkKey);
    updateDoc((d) => ({
      ...d,
      title: tpl.title,
      source: tpl.content,
      paper: { ...d.paper, presetId: tpl.paperId, sizeId: tpl.pageSize || 'a4' },
    }));
    showToast(`Applied template "${tpl.title}"`, 'success');
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
      <div className="section-group">
        <p className="section-group-title">Save Current as Template</p>
        <div className="field-row">
          <input className="input" placeholder="Template name…" value={newTitle} onChange={(e) => setNewTitle(e.target.value)} />
          <button
            type="button"
            className="btn btn-sm btn-primary"
            onClick={() => {
              if (!newTitle.trim()) return showToast('Enter a template name.', 'warning');
              saveCustomTemplate({ title: newTitle.trim(), content: doc.source });
              setNewTitle('');
              showToast('Saved custom template!', 'success');
            }}
          >
            <Plus size={12} /> Save
          </button>
        </div>
      </div>

      {customTemplates.length > 0 && (
        <div className="section-group">
          <p className="section-group-title">Your Templates ({customTemplates.length})</p>
          {customTemplates.map((ct) => (
            <button key={ct.id} type="button" className="list-card" onClick={() => applyTemplate(ct)}>
              <span style={{ fontSize: 12, fontWeight: 600 }}>{ct.title}</span>
              <span style={{ fontSize: 10.5, color: 'var(--text-muted)' }}>{ct.fontFamily} · {ct.paperId}</span>
            </button>
          ))}
        </div>
      )}

      <div className="section-group">
        <p className="section-group-title">Editable Templates ({LIPI_TEMPLATES.length})</p>
        <input type="search" className="input" placeholder="Search templates…" value={query} onChange={(e) => setQuery(e.target.value)} />
        <div className="chip-grid">
          <button type="button" className={`chip ${cat === 'Favorites' ? 'active' : ''}`} onClick={() => setCat('Favorites')}>Favorites</button>
          {TEMPLATE_CATEGORIES.map((c) => (
            <button key={c} type="button" className={`chip ${cat === c ? 'active' : ''}`} onClick={() => setCat(c)}>{c}</button>
          ))}
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 6, maxHeight: 460, overflowY: 'auto' }}>
          {filtered.map((t) => {
            const fav = favoriteTemplates.includes(t.id);
            return (
              <div key={t.id} className="list-card" role="button" tabIndex={0} onClick={() => applyTemplate(t)}>
                <div className="field-row">
                  <span style={{ fontSize: 12, fontWeight: 600 }}>{t.title}</span>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                    <span className="badge" style={{ fontSize: 9.5 }}>{t.category}</span>
                    <button
                      type="button"
                      className="btn btn-ghost btn-icon"
                      style={{ width: 22, height: 22 }}
                      aria-label="Favorite template"
                      onClick={(e) => { e.stopPropagation(); toggleFavoriteTemplate(t.id); }}
                    >
                      <Star size={12} fill={fav ? 'var(--litchi)' : 'none'} color={fav ? 'var(--litchi)' : 'var(--text-muted)'} />
                    </button>
                  </div>
                </div>
                <span style={{ fontSize: 10.5, color: 'var(--text-muted)' }}>{t.description}</span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
