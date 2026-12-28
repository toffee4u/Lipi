import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Search, Star, Upload } from 'lucide-react';
import { useLipiStore } from '../../store/useLipiStore';
import {
  FONT_CATEGORIES,
  getAllFonts,
  ensureFontLoaded,
  registerCustomFont,
} from '../../engines/handwriting-engine/provider';
import { INK_PROFILES } from '../../core/config.js';

export const HandwritingPanel: React.FC = () => {
  const {
    document: doc,
    selectFont,
    selectInkProfile,
    updateDoc,
    favoriteFonts,
    toggleFavoriteFont,
    recentFonts,
    showToast,
  } = useLipiStore();

  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('all');
  const [previewText, setPreviewText] = useState('Make digital feel human.');
  const [previewSize, setPreviewSize] = useState(22);
  const [customTick, setCustomTick] = useState(0);
  const fileRef = useRef<HTMLInputElement>(null);

  const allFonts = useMemo(() => getAllFonts(), [customTick]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return allFonts.filter((f) => {
      if (category === 'favorites' && !favoriteFonts.includes(f.family)) return false;
      if (category === 'recent' && !recentFonts.includes(f.family)) return false;
      if (category !== 'all' && category !== 'favorites' && category !== 'recent' && f.category !== category) return false;
      if (!q) return true;
      return `${f.family} ${f.label} ${f.category} ${f.tags.join(' ')}`.toLowerCase().includes(q);
    });
  }, [allFonts, query, category, favoriteFonts, recentFonts]);

  // Lazy-load visible font subset (first 14 matching cards) for real handwriting previews
  useEffect(() => {
    filtered.slice(0, 14).forEach((f) => {
      ensureFontLoaded(f.family);
    });
  }, [filtered]);

  const handleUploadFont = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    e.target.value = '';
    try {
      const entry = await registerCustomFont(file);
      setCustomTick((n) => n + 1);
      selectFont(entry.family, false);
      showToast(`Loaded custom font "${entry.label}"`, 'success');
    } catch (err) {
      showToast((err as Error).message, 'error');
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
      {/* Writing Instrument & Ink Studio */}
      <div className="section-group">
        <p className="section-group-title">Writing Instrument & Ink</p>
        <div className="ink-swatches">
          {Object.entries(INK_PROFILES).map(([key, prof]) => (
            <button
              key={key}
              type="button"
              className={`ink-swatch-btn ${doc.ink.profileKey === key ? 'active' : ''}`}
              onClick={() => selectInkProfile(key)}
            >
              <span className="ink-dot" style={{ background: prof.color }} />
              <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{prof.name}</span>
            </button>
          ))}
        </div>

        <div className="field-row" style={{ marginTop: 4 }}>
          <label className="field-label" htmlFor="lipiInkColor">Custom ink color</label>
          <input
            id="lipiInkColor"
            type="color"
            value={doc.ink.customColor}
            onChange={(e) => updateDoc((d) => ({ ...d, ink: { ...d.ink, customColor: e.target.value } }), { coalesce: true })}
            style={{ width: 34, height: 24, border: '1px solid var(--border)', borderRadius: 4, background: 'transparent', padding: 1, cursor: 'pointer' }}
          />
        </div>

        <div className="field">
          <div className="field-row">
            <span className="field-label">Opacity</span>
            <span className="field-value">{Math.round(doc.ink.opacity * 100)}%</span>
          </div>
          <input type="range" min={0.2} max={1} step={0.02} value={doc.ink.opacity} onChange={(e) => updateDoc((d) => ({ ...d, ink: { ...d.ink, opacity: Number(e.target.value) } }), { coalesce: true })} />
        </div>

        <div className="field">
          <div className="field-row">
            <span className="field-label">Stroke thickness</span>
            <span className="field-value">{doc.ink.thickness.toFixed(2)}×</span>
          </div>
          <input type="range" min={0.6} max={2} step={0.05} value={doc.ink.thickness} onChange={(e) => updateDoc((d) => ({ ...d, ink: { ...d.ink, thickness: Number(e.target.value) } }), { coalesce: true })} />
        </div>

        <div className="field">
          <div className="field-row">
            <span className="field-label">Pencil grain</span>
            <span className="field-value">{Math.round(doc.ink.grain * 100)}%</span>
          </div>
          <input type="range" min={0} max={0.9} step={0.02} value={doc.ink.grain} onChange={(e) => updateDoc((d) => ({ ...d, ink: { ...d.ink, grain: Number(e.target.value) } }), { coalesce: true })} />
        </div>

        <div className="field">
          <div className="field-row">
            <span className="field-label">Feathering / bleed</span>
            <span className="field-value">{Math.round(doc.ink.feathering * 100)}%</span>
          </div>
          <input type="range" min={0} max={0.5} step={0.02} value={doc.ink.feathering} onChange={(e) => updateDoc((d) => ({ ...d, ink: { ...d.ink, feathering: Number(e.target.value), bleeding: Number(e.target.value) * 0.7 } }), { coalesce: true })} />
        </div>
      </div>

      {/* 56+ Handwriting Styles Browser */}
      <div className="section-group">
        <div className="field-row">
          <p className="section-group-title">Handwriting Styles ({allFonts.length})</p>
          <input ref={fileRef} type="file" accept=".ttf,.otf,.woff2,.woff" onChange={handleUploadFont} style={{ display: 'none' }} />
          <button type="button" className="btn btn-sm" onClick={() => fileRef.current?.click()}>
            <Upload size={12} />
            <span>Upload</span>
          </button>
        </div>

        <div style={{ position: 'relative' }}>
          <Search size={13} style={{ position: 'absolute', left: 9, top: 9, color: 'var(--text-muted)' }} />
          <input
            type="search"
            className="input"
            style={{ paddingLeft: 28 }}
            placeholder="Search real handwriting styles…"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </div>

        <div className="field">
          <input
            type="text"
            className="input"
            placeholder="Custom preview text…"
            value={previewText}
            onChange={(e) => setPreviewText(e.target.value)}
            aria-label="Custom font preview text"
          />
          <div className="field-row">
            <span className="field-label">Preview size</span>
            <span className="field-value">{previewSize} px</span>
          </div>
          <input type="range" min={14} max={34} step={1} value={previewSize} onChange={(e) => setPreviewSize(Number(e.target.value))} />
        </div>

        <div className="chip-grid">
          <button type="button" className={`chip ${category === 'favorites' ? 'active' : ''}`} onClick={() => setCategory('favorites')}>
            Favorites ({favoriteFonts.length})
          </button>
          <button type="button" className={`chip ${category === 'recent' ? 'active' : ''}`} onClick={() => setCategory('recent')}>
            Recent
          </button>
          {FONT_CATEGORIES.slice(0, 10).map((cat) => (
            <button key={cat.id} type="button" className={`chip ${category === cat.id ? 'active' : ''}`} onClick={() => setCategory(cat.id)}>
              {cat.label}
            </button>
          ))}
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 6, maxHeight: 420, overflowY: 'auto', paddingRight: 2 }}>
          {filtered.map((font) => {
            const active = doc.handwriting.fontFamily === font.family;
            const fav = favoriteFonts.includes(font.family);
            return (
              <div
                key={font.id}
                role="button"
                tabIndex={0}
                className={`list-card ${active ? 'active' : ''}`}
                onClick={async () => {
                  await ensureFontLoaded(font.family);
                  selectFont(font.family, font.cursive);
                }}
                onKeyDown={async (e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    await ensureFontLoaded(font.family);
                    selectFont(font.family, font.cursive);
                  }
                }}
              >
                <div className="field-row">
                  <span style={{ fontSize: 11.5, fontWeight: 600 }}>{font.family}</span>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                    <span className="badge" style={{ fontSize: 9.5 }}>{font.cursive ? 'Cursive' : font.label}</span>
                    <button
                      type="button"
                      className="btn btn-ghost btn-icon"
                      style={{ width: 22, height: 22 }}
                      aria-label={fav ? `Remove ${font.family} from favorites` : `Favorite ${font.family}`}
                      onClick={(e) => {
                        e.stopPropagation();
                        toggleFavoriteFont(font.family);
                      }}
                    >
                      <Star size={12} fill={fav ? 'var(--litchi)' : 'none'} color={fav ? 'var(--litchi)' : 'var(--text-muted)'} />
                    </button>
                  </div>
                </div>
                <div
                  style={{
                    fontFamily: `"${font.family}", sans-serif`,
                    fontSize: Math.round(previewSize * (font.scale || 1)),
                    lineHeight: 1.25,
                    color: 'var(--text-primary)',
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                    whiteSpace: 'nowrap',
                  }}
                >
                  {previewText || 'Handwriting sample'}
                </div>
              </div>
            );
          })}
          {filtered.length === 0 && (
            <div style={{ fontSize: 12, color: 'var(--text-muted)', padding: '12px 4px' }}>
              No handwriting styles match your filter.
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
