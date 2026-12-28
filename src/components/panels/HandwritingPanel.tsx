import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ExternalLink, Search, Sigma, Sparkles, Star, TrendingUp, Upload } from 'lucide-react';
import { useLipiStore } from '../../store/useLipiStore';
import {
  FONT_CATEGORIES,
  SYMBOL_FONTS,
  detectSymbolsInText,
  ensureFontLoaded,
  findFontMeta,
  getAllFonts,
  registerCustomFont,
} from '../../engines/handwriting-engine/provider';
import { INK_PROFILES } from '../../core/config.js';

const DEFAULT_PREVIEW = 'Make digital feel human.';

export const HandwritingPanel: React.FC = () => {
  const {
    document: doc,
    selectFont,
    setSymbolPairing,
    selectInkProfile,
    updateDoc,
    favoriteFonts,
    toggleFavoriteFont,
    recentFonts,
    showToast,
  } = useLipiStore();

  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('all');
  const [previewText, setPreviewText] = useState(DEFAULT_PREVIEW);
  const [previewSize, setPreviewSize] = useState(22);
  const [customTick, setCustomTick] = useState(0);
  const fileRef = useRef<HTMLInputElement>(null);

  const allFonts = useMemo(() => getAllFonts(), [customTick]);
  const detectedSymbols = useMemo(() => detectSymbolsInText(doc.source), [doc.source]);
  const activeFontMeta = useMemo(() => findFontMeta(doc.handwriting.fontFamily), [doc.handwriting.fontFamily, customTick]);
  const activeSymbolFont = doc.handwriting.symbolFontFamily || 'GFS Neohellenic Math';
  const symbolPairingOn = doc.handwriting.useSymbolPairing !== false;

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return allFonts.filter((f) => {
      if (category === 'favorites' && !favoriteFonts.includes(f.family)) return false;
      if (category === 'recent' && !recentFonts.includes(f.family)) return false;
      if (category === 'trending' && !f.trending) return false;
      if (category === 'math' && !f.mathSupport) return false;
      if (category === 'symbol' && !f.symbolSupport) return false;
      if (
        category !== 'all' &&
        category !== 'favorites' &&
        category !== 'recent' &&
        category !== 'trending' &&
        category !== 'math' &&
        category !== 'symbol' &&
        f.category !== category
      ) {
        return false;
      }
      if (!q) return true;
      return `${f.family} ${f.label} ${f.category} ${f.tags.join(' ')} ${f.mathSupport ? 'math' : ''} ${f.symbolSupport ? 'symbol' : ''} ${f.trending ? 'trending' : ''}`
        .toLowerCase()
        .includes(q);
    });
  }, [allFonts, query, category, favoriteFonts, recentFonts]);

  // Lazy-load visible font subset for authentic handwriting previews
  useEffect(() => {
    filtered.slice(0, 18).forEach((f) => {
      if (!f.externalOnly) ensureFontLoaded(f.family);
    });
  }, [filtered]);

  const handleUploadFont = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    e.target.value = '';
    try {
      const entry = await registerCustomFont(file);
      setCustomTick((n) => n + 1);
      selectFont(entry.family, false, '400');
      showToast(`Loaded custom font "${entry.label}"`, 'success');
    } catch (err) {
      showToast((err as Error).message, 'error');
    }
  };

  const handleQuickSelectFont = async (family: string) => {
    const meta = findFontMeta(family);
    if (!meta || meta.externalOnly) return;
    await ensureFontLoaded(meta.family);
    selectFont(meta.family, meta.cursive, meta.preferredWeight || '400');
    showToast(`Switched handwriting to ${meta.label === 'Kalam Light' ? 'Kalam Light' : meta.family}`, 'success');
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
      {/* Single Font + Symbol Font Pairing */}
      <div className="section-group">
        <div className="field-row">
          <p className="section-group-title">Font + Symbol Pairing</p>
          <span className="badge badge-symbol" style={{ fontSize: 9.5 }}>1 Font + 1 Symbol</span>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 6, fontSize: 11.5 }}>
          <div className="field-row">
            <span className="field-label">Handwriting font</span>
            <span style={{ fontWeight: 600, color: 'var(--text-primary)' }}>
              {doc.handwriting.fontFamily === 'Kalam' && doc.handwriting.fontWeight === '300'
                ? 'Kalam Light'
                : doc.handwriting.fontFamily}
              {activeFontMeta?.mathSupport && (
                <span className="badge badge-math" style={{ fontSize: 9, marginLeft: 5 }}>✓ MATH</span>
              )}
            </span>
          </div>

          <div className="field-row">
            <label className="field-label" htmlFor="lipiSymbolPairingToggle" style={{ display: 'flex', alignItems: 'center', gap: 6, cursor: 'pointer' }}>
              <input
                id="lipiSymbolPairingToggle"
                type="checkbox"
                checked={symbolPairingOn}
                onChange={(e) => setSymbolPairing(e.target.checked, activeSymbolFont)}
              />
              <span>Pair symbol font</span>
            </label>
            <span className="badge badge-symbol" style={{ fontSize: 9.5 }}>
              {symbolPairingOn ? `${activeSymbolFont} ✓` : 'Off'}
            </span>
          </div>

          {SYMBOL_FONTS.length > 0 && symbolPairingOn && (
            <select
              className="select"
              style={{ fontSize: 11.5, padding: '5px 8px' }}
              value={activeSymbolFont}
              aria-label="Symbol font"
              onChange={(e) => setSymbolPairing(true, e.target.value)}
            >
              {SYMBOL_FONTS.map((sf) => (
                <option key={sf.id} value={sf.family}>
                  {sf.family} — ✓ SYMBOL
                </option>
              ))}
            </select>
          )}
        </div>

        <p style={{ margin: 0, fontSize: 10.5, color: 'var(--text-muted)', lineHeight: 1.4 }}>
          Uses strictly <strong>one</strong> handwriting font across your notes — never two handwriting fonts mixed. Optionally pairs one dedicated symbol font for Greek and math glyphs only.
        </p>
      </div>

      {/* Auto-suggestion when document contains symbols */}
      {detectedSymbols.length > 0 && (
        <div className="lipi-symbol-banner" role="status" aria-live="polite">
          <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontWeight: 600 }}>
            <Sparkles size={13} />
            <span>Symbols detected ({detectedSymbols.slice(0, 6).join(' ')})</span>
          </div>
          <span style={{ color: 'var(--text-secondary)', lineHeight: 1.35 }}>
            Best pairings for crisp equations &amp; Greek glyphs (you can still pick any font):
          </span>
          <div className="chip-grid">
            {!symbolPairingOn && (
              <button
                type="button"
                className="btn btn-primary btn-sm"
                style={{ fontSize: 10.5, height: 25 }}
                onClick={() => {
                  setSymbolPairing(true, 'GFS Neohellenic Math');
                  showToast('Paired GFS Neohellenic Math for symbols', 'success');
                }}
              >
                <Sigma size={11} /> Pair + GFS Math
              </button>
            )}
            <button
              type="button"
              className={`chip ${doc.handwriting.fontFamily === 'Kalam' && doc.handwriting.fontWeight === '300' ? 'active' : ''}`}
              onClick={() => handleQuickSelectFont('Kalam')}
            >
              Kalam Light ✓ MATH
            </button>
            <button
              type="button"
              className={`chip ${doc.handwriting.fontFamily === 'Mathilde' ? 'active' : ''}`}
              onClick={() => handleQuickSelectFont('Mathilde')}
            >
              Mathilde ✓ MATH
            </button>
            <button
              type="button"
              className={`chip ${doc.handwriting.fontFamily === 'JM Handscript' ? 'active' : ''}`}
              onClick={() => handleQuickSelectFont('JM Handscript')}
            >
              JM Handscript ✓ MATH
            </button>
          </div>
        </div>
      )}

      {/* Writing Instrument & Ink Studio */}
      <div className="section-group">
        <p className="section-group-title">Writing Instrument &amp; Ink</p>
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

      {/* Curated Trending + Full Handwriting Styles Browser */}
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
            placeholder="Search handwriting, math, or symbol…"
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
          {FONT_CATEGORIES.map((cat) => (
            <button key={cat.id} type="button" className={`chip ${category === cat.id ? 'active' : ''}`} onClick={() => setCategory(cat.id)}>
              {cat.label}
            </button>
          ))}
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 6, maxHeight: 460, overflowY: 'auto', paddingRight: 2 }}>
          {filtered.map((font) => {
            const isActiveHand =
              !font.symbolSupport &&
              doc.handwriting.fontFamily === font.family &&
              (font.preferredWeight ? doc.handwriting.fontWeight === font.preferredWeight : true);
            const isActiveSymbol = Boolean(font.symbolSupport && symbolPairingOn && activeSymbolFont === font.family);
            const active = isActiveHand || isActiveSymbol;
            const fav = favoriteFonts.includes(font.family);
            const displayName =
              font.label === 'Kalam Light' || font.label === 'Caveat Regular' ? font.label : font.family;
            const sample =
              font.symbolSupport && previewText === DEFAULT_PREVIEW
                ? 'α β θ π Ω Δ ∑ ∫ √ ∞ ± ≤ ≥'
                : font.mathSupport && previewText === DEFAULT_PREVIEW && !font.externalOnly
                  ? 'Feel human. f(x) = x² + π'
                  : previewText || 'Handwriting sample';

            if (font.externalOnly) {
              return (
                <div
                  key={font.id}
                  className="list-card"
                  style={{ cursor: 'default', borderStyle: 'dashed' }}
                >
                  <div className="field-row" style={{ flexWrap: 'wrap', gap: 4 }}>
                    <span style={{ fontSize: 11.5, fontWeight: 600 }}>{displayName}</span>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 3, flexWrap: 'wrap' }}>
                      {font.trending && (
                        <span className="badge badge-trending" style={{ fontSize: 9 }}>
                          <TrendingUp size={9} /> Trending
                        </span>
                      )}
                      {font.mathSupport && (
                        <span className="badge badge-math" style={{ fontSize: 9 }}>✓ MATH</span>
                      )}
                      <span className="badge badge-warning" style={{ fontSize: 9 }}>Commercial</span>
                    </div>
                  </div>
                  <div style={{ fontSize: 11, color: 'var(--text-secondary)', lineHeight: 1.35 }}>
                    Paid license (Studio Funshop) — not bundled. Obtain a license and upload your OTF/TTF file locally.
                  </div>
                  <div style={{ display: 'flex', gap: 6, marginTop: 2 }}>
                    {font.externalUrl && (
                      <a
                        href={font.externalUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="btn btn-sm"
                        style={{ fontSize: 10.5, height: 24, textDecoration: 'none' }}
                      >
                        <ExternalLink size={10} /> Find Font
                      </a>
                    )}
                    <button
                      type="button"
                      className="btn btn-sm"
                      style={{ fontSize: 10.5, height: 24 }}
                      onClick={() => fileRef.current?.click()}
                    >
                      <Upload size={10} /> Upload OTF/TTF
                    </button>
                  </div>
                </div>
              );
            }

            const handlePick = async () => {
              if (font.symbolSupport) {
                await ensureFontLoaded(font.family);
                const nextEnabled = !(symbolPairingOn && activeSymbolFont === font.family);
                setSymbolPairing(nextEnabled, font.family);
                showToast(
                  nextEnabled
                    ? `Paired ${font.family} (✓ SYMBOL) with ${doc.handwriting.fontFamily}`
                    : `Symbol pairing disabled`,
                  'success'
                );
                return;
              }
              await ensureFontLoaded(font.family);
              selectFont(font.family, font.cursive, font.preferredWeight || '400');
            };

            return (
              <div
                key={font.id}
                role="button"
                tabIndex={0}
                className={`list-card ${active ? 'active' : ''}`}
                onClick={handlePick}
                onKeyDown={async (e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    await handlePick();
                  }
                }}
              >
                <div className="field-row" style={{ flexWrap: 'wrap', gap: 4 }}>
                  <span style={{ fontSize: 11.5, fontWeight: 600 }}>{displayName}</span>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 3, flexWrap: 'wrap' }}>
                    {font.trending && (
                      <span className="badge badge-trending" style={{ fontSize: 9 }}>
                        <TrendingUp size={9} /> Trending
                      </span>
                    )}
                    {font.mathSupport && (
                      <span className="badge badge-math" style={{ fontSize: 9 }}>✓ MATH</span>
                    )}
                    {font.symbolSupport && (
                      <span className="badge badge-symbol" style={{ fontSize: 9 }}>✓ SYMBOL</span>
                    )}
                    {!font.trending && !font.mathSupport && !font.symbolSupport && (
                      <span className="badge" style={{ fontSize: 9.5 }}>{font.cursive ? 'Cursive' : font.label}</span>
                    )}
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
                    fontWeight: font.preferredWeight || '400',
                    fontSize: Math.round(previewSize * (font.scale || 1)),
                    lineHeight: 1.25,
                    color: 'var(--text-primary)',
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                    whiteSpace: 'nowrap',
                  }}
                >
                  {sample}
                </div>
                {font.symbolSupport && (
                  <div style={{ fontSize: 10, color: 'var(--text-muted)' }}>
                    {isActiveSymbol
                      ? `Paired for symbols alongside ${doc.handwriting.fontFamily} (click to turn off)`
                      : 'Click to pair for Greek & math symbols (keeps your handwriting font)'}
                  </div>
                )}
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
