import React, { useState } from 'react';
import { Star, Plus, Trash2 } from '../icons';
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
    deleteCustomTemplate,
    setMobileSheet,
    setMobileTab,
    showToast,
  } = useLipiStore();

  const [cat, setCat] = useState<string>('All');
  const [query, setQuery] = useState('');
  const [newTitle, setNewTitle] = useState('');

  const filtered = LIPI_TEMPLATES.filter((t) => {
    if (cat === 'Favorites' && !favoriteTemplates.includes(t.id)) return false;
    if (cat !== 'All' && cat !== 'Favorites' && t.category !== cat) return false;
    if (!query.trim()) return true;
    return `${t.title} ${t.category}`.toLowerCase().includes(query.toLowerCase());
  });

  const applyTemplate = async (tpl: {
    title: string;
    content: string;
    fontFamily: string;
    paperId: string;
    inkKey: string;
    pageSize?: string;
  }) => {
    await ensureFontLoaded(tpl.fontFamily);
    selectFont(tpl.fontFamily, false);
    selectInkProfile(tpl.inkKey);
    updateDoc((d) => ({
      ...d,
      title: tpl.title,
      source: tpl.content,
      paper: { ...d.paper, presetId: tpl.paperId, sizeId: tpl.pageSize || 'a4' },
    }));
    showToast(`Applied "${tpl.title}"`, 'success');
    if (window.innerWidth < 1024) {
      setMobileSheet(null);
      setMobileTab('preview');
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
      <div className="section-group" style={{ gap: 7 }}>
        <p className="section-group-title" style={{ margin: 0 }}>Save Current</p>
        <div className="field-row" style={{ gap: 6 }}>
          <input
            className="input"
            placeholder="Template name…"
            value={newTitle}
            onChange={(e) => setNewTitle(e.target.value)}
          />
          <button
            type="button"
            className="btn btn-sm btn-primary"
            onClick={() => {
              if (!newTitle.trim()) return showToast('Enter a template name.', 'warning');
              saveCustomTemplate({ title: newTitle.trim(), content: doc.source });
              setNewTitle('');
              showToast('Template saved!', 'success');
            }}
          >
            <Plus size={12} /> Save
          </button>
        </div>
      </div>

      {customTemplates.length > 0 && (
        <div className="section-group" style={{ gap: 6 }}>
          <p className="section-group-title" style={{ margin: 0 }}>Saved ({customTemplates.length})</p>
          {customTemplates.map((ct) => (
            <div key={ct.id} className="list-card" style={{ flexDirection: 'row', alignItems: 'center', gap: 6, padding: '8px 10px' }} onClick={() => applyTemplate(ct)}>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontSize: 12, fontWeight: 600, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{ct.title}</div>
                <div style={{ fontSize: 10.5, color: 'var(--text-muted)' }}>{ct.fontFamily}</div>
              </div>
              <button
                type="button"
                className="btn btn-ghost btn-icon"
                style={{ width: 28, height: 28 }}
                aria-label={`Delete ${ct.title}`}
                onClick={(e) => {
                  e.stopPropagation();
                  deleteCustomTemplate(ct.id);
                  showToast('Deleted template.', 'info');
                }}
              >
                <Trash2 size={13} />
              </button>
            </div>
          ))}
        </div>
      )}

      <div className="section-group" style={{ gap: 9 }}>
        <p className="section-group-title" style={{ margin: 0 }}>Templates ({filtered.length})</p>
        <input
          type="search"
          className="input"
          placeholder="Search templates…"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
        <div className="chip-scroll-row" role="tablist" aria-label="Template categories">
          <button type="button" className={`chip ${cat === 'Favorites' ? 'active' : ''}`} onClick={() => setCat('Favorites')}>
            Favorites
          </button>
          {TEMPLATE_CATEGORIES.map((c) => (
            <button
              key={c}
              type="button"
              role="tab"
              aria-selected={cat === c}
              className={`chip ${cat === c ? 'active' : ''}`}
              onClick={() => setCat(c)}
            >
              {c}
            </button>
          ))}
        </div>

        <div className="diagram-gallery-grid">
          {filtered.map((t) => {
            const fav = favoriteTemplates.includes(t.id);
            return (
              <div key={t.id} className="diagram-preview-card">
                <div className="diagram-preview-thumb-wrap" style={{ aspectRatio: '3 / 4', padding: 0, cursor: 'pointer' }} onClick={() => applyTemplate(t)}>
                  <img
                    src={`/textures/templates/${t.id}.png`}
                    alt={t.title}
                    className="diagram-preview-thumb"
                    style={{ objectFit: 'cover', objectPosition: 'top center' }}
                    loading="lazy"
                  />
                </div>
                <span className="diagram-preview-title" title={t.title}>{t.title}</span>
                <div className="diagram-preview-actions">
                  <button type="button" className="btn btn-sm btn-primary" onClick={() => applyTemplate(t)}>
                    Use
                  </button>
                  <button
                    type="button"
                    className="btn btn-sm"
                    style={{ flex: '0 0 auto', padding: '0 7px' }}
                    aria-label="Favorite template"
                    onClick={() => toggleFavoriteTemplate(t.id)}
                  >
                    <Star size={12} color={fav ? 'var(--litchi)' : 'var(--text-muted)'} />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
