import React, { useRef, useState } from 'react';
import {
  Upload,
  Save,
  RotateCcw,
  Shuffle,
  Columns2,
  ChevronDown,
  Download,
  Lock,
  Unlock,
} from 'lucide-react';
import { useLipiStore } from '../../store/useLipiStore';
import {
  BACKGROUND_FRAME_PRESETS,
  CAMERA_PRESETS,
  DEFAULT_PAPER_EFFECTS,
  LIGHTING_PRESETS,
  PAPER_PRESETS,
  PHOTO_PAPER_PRESETS,
  PHYSICAL_PAGE_SIZES,
  REALISM_PRESETS,
} from '../../engines/paper-engine/presets.js';

function paperPreviewBackground(p: (typeof PAPER_PRESETS)[number]): React.CSSProperties {
  if ('thumbUrl' in p && p.thumbUrl) {
    return { backgroundColor: p.bg, backgroundImage: `url(${p.thumbUrl})` };
  }
  const base: React.CSSProperties = { backgroundColor: p.bg };
  if (p.pattern === 'ruled' || p.pattern === 'cornell' || p.pattern === 'exam' || p.pattern === 'assignment') {
    base.backgroundImage = `repeating-linear-gradient(to bottom, transparent 0px, transparent 10px, ${p.lineColor} 10px, ${p.lineColor} 11px)`;
  } else if (p.pattern === 'grid' || p.pattern === 'engineering' || p.pattern === 'coordinate' || p.pattern === 'lab') {
    base.backgroundImage = `linear-gradient(to right, ${p.lineColor} 1px, transparent 1px), linear-gradient(to bottom, ${p.lineColor} 1px, transparent 1px)`;
    base.backgroundSize = '10px 10px';
  } else if (p.pattern === 'dot') {
    base.backgroundImage = `radial-gradient(${p.lineColor} 1px, transparent 1px)`;
    base.backgroundSize = '9px 9px';
  } else if (p.pattern === 'double_line' || p.pattern === 'four_line') {
    base.backgroundImage = `repeating-linear-gradient(to bottom, transparent 0px, transparent 8px, ${p.lineColor} 8px, ${p.lineColor} 9px, transparent 9px, transparent 12px, ${p.lineColor} 12px, ${p.lineColor} 13px)`;
  }
  return base;
}

const FOLD_WRINKLE_EFFECTS: Array<{ toggle: string; key: string; label: string }> = [
  { toggle: 'minorFoldOn', key: 'minorFold', label: 'Minor Fold Effect' },
  { toggle: 'cornerFoldOn', key: 'foldedCorner', label: 'Corner Fold' },
  { toggle: 'paperCreaseOn', key: 'paperCrease', label: 'Paper Crease' },
  { toggle: 'wrinklesOn', key: 'wrinkles', label: 'Paper Wrinkles' },
  { toggle: 'penPressureImpressionsOn', key: 'penPressureImpressions', label: 'Pen Pressure Impressions' },
  { toggle: 'inkBleedThroughOn', key: 'inkBleedThrough', label: 'Ink Bleed-Through (prev. page)' },
];

const THICKNESS_CURVE_EFFECTS: Array<{ toggle: string; key: string; label: string }> = [
  { toggle: 'paperThicknessOn', key: 'paperThickness', label: 'Paper Thickness / Stacked Pages' },
  { toggle: 'bindingCurvatureOn', key: 'pageCurvature', label: 'Binding Curvature' },
  { toggle: 'paperBendingOn', key: 'paperBending', label: 'Natural Paper Bending' },
  { toggle: 'edgeCurlOn', key: 'edgeCurl', label: 'Edge Curl' },
  { toggle: 'grainOn', key: 'grain', label: 'Paper Grain & Fibers' },
  { toggle: 'edgeImperfectionsOn', key: 'edgeImperfections', label: 'Edge Imperfections' },
  { toggle: 'discolorationOn', key: 'discoloration', label: 'Natural Aging' },
];

export const PaperPanel: React.FC = () => {
  const {
    document: doc,
    updateDoc,
    setCustomPaperDataUrl,
    setCustomBgDataUrl,
    compareRawPaper,
    setCompareRawPaper,
    customPaperPresets,
    customRealismPresets,
    saveCustomPaperPreset,
    saveCustomRealismPreset,
    setActiveModal,
    showToast,
  } = useLipiStore();

  const [catFilter, setCatFilter] = useState('photo');
  const [presetName, setPresetName] = useState('');
  const [realismName, setRealismName] = useState('');
  const imgRef = useRef<HTMLInputElement>(null);
  const bgRef = useRef<HTMLInputElement>(null);

  const eff = doc.paperEffects;
  const setEff = (patch: Record<string, string | number | boolean>, coalesce = false) =>
    updateDoc((d) => ({ ...d, paperEffects: { ...d.paperEffects, ...patch } }), { coalesce });

  const visiblePapers =
    catFilter === 'photo'
      ? PHOTO_PAPER_PRESETS
      : PAPER_PRESETS.filter((p) => catFilter === 'all' || p.category === catFilter);

  const handleUploadPaper = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    e.target.value = '';
    const reader = new FileReader();
    reader.onload = () => {
      setCustomPaperDataUrl(String(reader.result));
      updateDoc((d) => ({ ...d, paper: { ...d.paper, presetId: 'custom_paper' } }));
      showToast(`Applied custom paper "${file.name}"`, 'success');
    };
    reader.readAsDataURL(file);
  };

  const handleUploadBg = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    e.target.value = '';
    const reader = new FileReader();
    reader.onload = () => {
      setCustomBgDataUrl(String(reader.result));
      setEff({ bgFrameEnabled: true, bgFrameType: 'custom_bg' });
      showToast(`Applied custom background "${file.name}"`, 'success');
    };
    reader.readAsDataURL(file);
  };

  const handleResetAll = () => {
    setCompareRawPaper(false);
    updateDoc((d) => ({
      ...d,
      paper: { ...d.paper, presetId: 'classic_white_photo', sizeId: 'a4', orientation: 'portrait', bgColor: undefined },
      paperEffects: { ...DEFAULT_PAPER_EFFECTS },
    }));
    showToast('Reset to Clean White A4 defaults.', 'info');
  };

  const handleRandomizePlacement = () => {
    const nextSeed = Math.floor(Math.random() * 900000) + 100;
    setEff({ placementSeed: nextSeed, placementLocked: false });
    showToast('Randomized casual notebook placement.', 'info');
  };

  const handleRandomizeScene = () => {
    const papers = PHOTO_PAPER_PRESETS;
    const lights = LIGHTING_PRESETS.filter((l) => l.id !== 'custom_lighting');
    const cams = CAMERA_PRESETS;
    const bgs = BACKGROUND_FRAME_PRESETS.filter((b) => b.id !== 'custom_bg');
    const pick = <T,>(arr: T[]) => arr[Math.floor(Math.random() * arr.length)];
    const rp = pick(papers);
    const rl = pick(lights);
    const rc = pick(cams);
    const rb = pick(bgs);
    const corners = ['top-left', 'top-right', 'bottom-left', 'bottom-right'] as const;
    updateDoc((d) => ({
      ...d,
      paper: { ...d.paper, presetId: rp.id, bgColor: undefined },
      paperEffects: {
        ...d.paperEffects,
        realismPreset: 'ultra_realistic_random',
        // Respect user's background ON/OFF choice while randomizing surface!
        bgFrameType: rb.id,
        placementSeed: d.paperEffects.placementLocked ? d.paperEffects.placementSeed : Math.floor(Math.random() * 900000) + 100,
        minorFoldOn: true,
        minorFold: Number((0.06 + Math.random() * 0.22).toFixed(2)),
        cornerFoldOn: true,
        foldedCorner: Number((0.06 + Math.random() * 0.16).toFixed(2)),
        cornerFoldPosition: pick([...corners]),
        wrinklesOn: true,
        wrinkles: Number((0.04 + Math.random() * 0.18).toFixed(2)),
        pageCurvature: Number((0.06 + Math.random() * 0.22).toFixed(2)),
        lightingPreset: rl.id,
        lightBrightness: rl.brightness,
        lightContrast: rl.contrast,
        lightExposure: rl.exposure,
        lightTemperature: rl.temp,
        whiteBalance: rl.wb,
        lightDirection: rl.dir,
        lightIntensity: rl.intensity,
        lightFalloff: rl.falloff,
        ambientBrightness: rl.ambient,
        highlightIntensity: rl.highlight,
        shadowIntensity: rl.shadow,
        nightLight: rl.night,
        cameraPreset: rc.id,
        cameraPerspective: rc.perspective,
        sensorNoise: rc.noise,
        vignette: rc.vignette,
      },
    }));
    showToast(`Scene mixed: ${rp.name} · ${rl.name}`, 'info');
  };

  const visPct = Number(eff.bgVisibility ?? 0.03) * 100;
  const coveragePct = Math.max(82, Math.min(100, 100 - visPct * 2));

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
      {/* Top Studio Bar */}
      <div className="section-group" style={{ gap: 8 }}>
        <div className="field-row">
          <p className="section-group-title">Paper &amp; Realism · A4</p>
          <span className="badge">{compareRawPaper ? 'Raw' : eff.bgFrameEnabled ? `${coveragePct.toFixed(0)}% A4` : '100% A4'}</span>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 5 }}>
          <button
            type="button"
            className={`btn btn-sm ${compareRawPaper ? 'active' : ''}`}
            onClick={() => setCompareRawPaper(!compareRawPaper)}
            title="Toggle before/after comparison"
          >
            <Columns2 size={12} /> {compareRawPaper ? 'After' : 'Before'}
          </button>
          <button type="button" className="btn btn-sm" onClick={handleRandomizeScene} title="Randomize entire realistic scene">
            <Shuffle size={12} /> Scene
          </button>
          <button type="button" className="btn btn-sm" onClick={handleResetAll} title="Reset to Clean White A4 defaults">
            <RotateCcw size={12} /> Reset
          </button>
        </div>
      </div>

      {/* 1. Realism Presets (10 A4 Presets) */}
      <details className="realism-accordion">
        <summary>
          <span>Realism Presets ({REALISM_PRESETS.length})</span>
          <ChevronDown size={14} />
        </summary>
        <div className="realism-accordion-body">
          <div className="chip-grid">
            {REALISM_PRESETS.map((rp) => (
              <button
                key={rp.id}
                type="button"
                className={`chip ${eff.realismPreset === rp.id ? 'active' : ''}`}
                onClick={() => {
                  if ('isRandomizer' in rp && rp.isRandomizer) {
                    handleRandomizeScene();
                    return;
                  }
                  setCompareRawPaper(false);
                  updateDoc((d) => ({
                    ...d,
                    paper: { ...d.paper, presetId: rp.paperId, bgColor: undefined },
                    paperEffects: {
                      ...d.paperEffects,
                      ...(rp.effects as unknown as Record<string, string | number | boolean>),
                      realismPreset: rp.id,
                    },
                  }));
                  showToast(`Applied "${rp.name}"`, 'success');
                }}
              >
                {rp.name}
              </button>
            ))}
          </div>

          {customRealismPresets.length > 0 && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
              <span className="field-label">Saved custom presets</span>
              <div className="chip-grid">
                {customRealismPresets.map((cp) => (
                  <button
                    key={cp.id}
                    type="button"
                    className="chip"
                    onClick={() =>
                      updateDoc((d) => ({
                        ...d,
                        paper: { ...d.paper, presetId: cp.paperId },
                        paperEffects: { ...d.paperEffects, ...cp.effects },
                      }))
                    }
                  >
                    {cp.name}
                  </button>
                ))}
              </div>
            </div>
          )}

          <div className="field-row">
            <input className="input" placeholder="Save preset as…" value={realismName} onChange={(e) => setRealismName(e.target.value)} />
            <button
              type="button"
              className="btn btn-sm"
              onClick={() => {
                if (!realismName.trim()) return showToast('Enter a preset name first.', 'warning');
                saveCustomRealismPreset({ name: realismName.trim(), paperId: doc.paper.presetId, effects: { ...doc.paperEffects } });
                setRealismName('');
                showToast('Saved custom realism preset.', 'success');
              }}
            >
              <Save size={12} /> Save
            </button>
          </div>
        </div>
      </details>

      {/* 2. Paper & Notebook */}
      <details className="realism-accordion" open>
        <summary>
          <span>Paper &amp; Notebook ({PAPER_PRESETS.length})</span>
          <ChevronDown size={14} />
        </summary>
        <div className="realism-accordion-body">
          <div className="chip-grid">
            {['photo', 'plain', 'ruled', 'notebook', 'grid', 'academic', 'textured', 'all'].map((c) => (
              <button key={c} type="button" className={`chip ${catFilter === c ? 'active' : ''}`} onClick={() => setCatFilter(c)}>
                {c === 'photo' ? 'A4 Photo (7)' : c.charAt(0).toUpperCase() + c.slice(1)}
              </button>
            ))}
          </div>

          <div className="paper-grid" style={catFilter === 'photo' ? undefined : { maxHeight: 330, overflowY: 'auto' }}>
            {visiblePapers.map((p) => (
              <button
                key={p.id}
                type="button"
                className={`paper-thumb-card ${doc.paper.presetId === p.id ? 'active' : ''}`}
                onClick={() =>
                  updateDoc((d) => ({
                    ...d,
                    paper: { ...d.paper, presetId: p.id, bgColor: undefined, lineColor: undefined, marginColor: undefined, lineSpacing: p.lineSpacing },
                  }))
                }
              >
                <div className="paper-thumb-swatch" style={paperPreviewBackground(p)} />
                <span style={{ fontSize: 10.5, fontWeight: 500, color: 'var(--text-primary)' }}>
                  {p.name.replace(' Paper', '')}
                </span>
              </button>
            ))}
          </div>

          <div className="field">
            <select
              className="select"
              value={doc.paper.sizeId}
              aria-label="Page size"
              onChange={(e) => updateDoc((d) => ({ ...d, paper: { ...d.paper, sizeId: e.target.value } }))}
            >
              {Object.values(PHYSICAL_PAGE_SIZES).map((sz) => (
                <option key={sz.id} value={sz.id}>{sz.label}</option>
              ))}
            </select>
          </div>

          <div className="field-row">
            <input ref={imgRef} type="file" accept="image/png,image/jpeg,image/webp" onChange={handleUploadPaper} style={{ display: 'none' }} />
            <button type="button" className="btn btn-sm" style={{ flex: 1 }} onClick={() => imgRef.current?.click()}>
              <Upload size={12} /> Upload custom paper
            </button>
          </div>

          <div className="chip-grid">
            <button type="button" className={`chip ${doc.paper.orientation === 'portrait' ? 'active' : ''}`} onClick={() => updateDoc((d) => ({ ...d, paper: { ...d.paper, orientation: 'portrait' } }))}>
              Portrait
            </button>
            <button type="button" className={`chip ${doc.paper.orientation === 'landscape' ? 'active' : ''}`} onClick={() => updateDoc((d) => ({ ...d, paper: { ...d.paper, orientation: 'landscape' } }))}>
              Landscape
            </button>
          </div>

          {customPaperPresets.length > 0 && (
            <div className="chip-grid">
              {customPaperPresets.map((cp) => (
                <button key={cp.id} type="button" className="chip" onClick={() => updateDoc((d) => ({ ...d, paper: { ...d.paper, bgColor: cp.bgColor, lineColor: cp.lineColor, marginColor: cp.marginColor, lineSpacing: cp.lineSpacing } }))}>
                  {cp.name}
                </button>
              ))}
            </div>
          )}

          <details style={{ fontSize: 11 }}>
            <summary style={{ cursor: 'pointer', color: 'var(--text-secondary)', fontWeight: 500 }}>Margins, ruling &amp; header</summary>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8, paddingTop: 8 }}>
              <div className="field-row">
                <span className="field-label">Tint / background</span>
                <input type="color" value={doc.paper.bgColor || '#f7f6f2'} onChange={(e) => updateDoc((d) => ({ ...d, paper: { ...d.paper, bgColor: e.target.value } }), { coalesce: true })} style={{ width: 32, height: 22, padding: 1, border: '1px solid var(--border)', borderRadius: 4, background: 'transparent' }} />
              </div>
              <div className="field">
                <div className="field-row"><span className="field-label">Line spacing</span><span className="field-value">{doc.paper.lineSpacing || 34} px</span></div>
                <input type="range" min={22} max={54} step={1} value={doc.paper.lineSpacing || 34} onChange={(e) => updateDoc((d) => ({ ...d, paper: { ...d.paper, lineSpacing: Number(e.target.value) } }), { coalesce: true })} />
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 6 }}>
                <div className="field"><span className="field-label">Top margin</span><input type="number" min={24} max={200} className="input" value={doc.paper.marginTop ?? 84} onChange={(e) => updateDoc((d) => ({ ...d, paper: { ...d.paper, marginTop: Number(e.target.value) } }), { coalesce: true })} /></div>
                <div className="field"><span className="field-label">Left margin</span><input type="number" min={24} max={260} className="input" value={doc.paper.marginLeft ?? 76} onChange={(e) => updateDoc((d) => ({ ...d, paper: { ...d.paper, marginLeft: Number(e.target.value) } }), { coalesce: true })} /></div>
              </div>
              <input className="input" placeholder="Header text (optional)" value={doc.paper.headerText || ''} onChange={(e) => updateDoc((d) => ({ ...d, paper: { ...d.paper, headerText: e.target.value } }), { coalesce: true })} />
              <input className="input" placeholder="Footer text (optional)" value={doc.paper.footerText || ''} onChange={(e) => updateDoc((d) => ({ ...d, paper: { ...d.paper, footerText: e.target.value } }), { coalesce: true })} />
              <label className="field-row" style={{ cursor: 'pointer' }}>
                <span className="field-label">Show page numbers</span>
                <input type="checkbox" checked={doc.paper.showPageNumbers} onChange={(e) => updateDoc((d) => ({ ...d, paper: { ...d.paper, showPageNumbers: e.target.checked } }))} />
              </label>
              <div className="field-row">
                <input className="input" placeholder="Save paper preset…" value={presetName} onChange={(e) => setPresetName(e.target.value)} />
                <button type="button" className="btn btn-sm" onClick={() => {
                  if (!presetName.trim()) return showToast('Enter a name first.', 'warning');
                  saveCustomPaperPreset({ name: presetName.trim(), bgColor: doc.paper.bgColor || '#f7f6f2', lineColor: doc.paper.lineColor || 'rgba(116,169,216,0.5)', marginColor: doc.paper.marginColor || 'rgba(219,105,118,0.55)', lineSpacing: doc.paper.lineSpacing || 34 });
                  setPresetName('');
                  showToast('Saved custom paper preset.', 'success');
                }}>
                  <Save size={12} /> Save
                </button>
              </div>
            </div>
          </details>
        </div>
      </details>

      {/* 3. Environmental Background (OFF by default — keeps EXACT A4 canvas!) */}
      <details className="realism-accordion">
        <summary>
          <span>Environmental Background · {eff.bgFrameEnabled ? 'On' : 'Off'}</span>
          <ChevronDown size={14} />
        </summary>
        <div className="realism-accordion-body">
          <label className="field-row" style={{ cursor: 'pointer' }}>
            <span className="field-label">Show surface around A4 notebook</span>
            <input
              type="checkbox"
              aria-label="Enable background surface border"
              checked={Boolean(eff.bgFrameEnabled)}
              onChange={(e) => setEff({ bgFrameEnabled: e.target.checked, bgFrameType: eff.bgFrameType || 'indian_bed' })}
            />
          </label>
          <span style={{ fontSize: 10.5, color: 'var(--text-muted)' }}>
            Output remains exact <strong>210 × 297 mm (A4)</strong>. Notebook scales gently inward with all 4 corners visible.
          </span>

          <input ref={bgRef} type="file" accept="image/png,image/jpeg,image/webp" onChange={handleUploadBg} style={{ display: 'none' }} />

          <div className="paper-grid">
            {BACKGROUND_FRAME_PRESETS.map((bg) => {
              const active = (eff.bgFrameType || 'indian_bed') === bg.id && Boolean(eff.bgFrameEnabled);
              return (
                <button
                  key={bg.id}
                  type="button"
                  className={`paper-thumb-card ${active ? 'active' : ''}`}
                  onClick={() => (bg.id === 'custom_bg' ? bgRef.current?.click() : setEff({ bgFrameEnabled: true, bgFrameType: bg.id }))}
                >
                  <div
                    className="paper-thumb-swatch"
                    style={
                      bg.thumbUrl
                        ? { backgroundColor: bg.swatch, backgroundImage: `url(${bg.thumbUrl})`, height: 42 }
                        : { backgroundColor: bg.swatch, height: 42, display: 'grid', placeItems: 'center', color: '#fff', fontSize: 10 }
                    }
                  >
                    {!bg.thumbUrl ? 'Upload' : null}
                  </div>
                  <span style={{ fontSize: 10.5, fontWeight: 500, color: 'var(--text-primary)' }}>{bg.name}</span>
                </button>
              );
            })}
          </div>
        </div>
      </details>

      {/* 4. Background Visibility */}
      <details className="realism-accordion">
        <summary>
          <span>Background Visibility · {eff.bgFrameEnabled ? `${visPct.toFixed(1)}%` : '0%'}</span>
          <ChevronDown size={14} />
        </summary>
        <div className="realism-accordion-body">
          <div className="field">
            <div className="field-row">
              <span className="field-label">Surrounding border per side</span>
              <span className="field-value">{visPct.toFixed(1)}% (~{coveragePct.toFixed(0)}% page)</span>
            </div>
            <input
              type="range"
              min={0.015}
              max={0.075}
              step={0.002}
              value={Number(eff.bgVisibility ?? 0.03)}
              onChange={(e) => setEff({ bgVisibility: Number(e.target.value), notebookScale: 0 }, true)}
            />
          </div>
        </div>
      </details>

      {/* 5. Notebook Placement */}
      <details className="realism-accordion">
        <summary>
          <span>Notebook Placement</span>
          <ChevronDown size={14} />
        </summary>
        <div className="realism-accordion-body">
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 6 }}>
            <button type="button" className="btn btn-sm" onClick={handleRandomizePlacement}>
              <Shuffle size={12} /> Randomize Place
            </button>
            <button type="button" className={`btn btn-sm ${eff.placementLocked ? 'active' : ''}`} onClick={() => setEff({ placementLocked: !eff.placementLocked })}>
              {eff.placementLocked ? <Lock size={12} /> : <Unlock size={12} />} {eff.placementLocked ? 'Locked' : 'Lock Place'}
            </button>
            <button type="button" className="btn btn-sm" onClick={handleRandomizeScene}>
              <Shuffle size={12} /> Random Scene
            </button>
            <button type="button" className="btn btn-sm" onClick={() => setEff({ rotationDeg: 0, offsetX: 0, offsetY: 0, notebookScale: 0, cameraPerspective: 0.03, placementLocked: true })}>
              <RotateCcw size={12} /> Reset Place
            </button>
          </div>

          <label className="field-row" style={{ cursor: 'pointer' }}>
            <span className="field-label">Lock scene across multi-page PDF</span>
            <input type="checkbox" checked={Boolean(eff.lockSceneAcrossPages)} onChange={(e) => setEff({ lockSceneAcrossPages: e.target.checked })} />
          </label>

          {[
            { key: 'rotationDeg', label: 'Notebook rotation', min: -12, max: 12, step: 0.5, fmt: (v: number) => `${v.toFixed(1)}°` },
            { key: 'offsetX', label: 'Horizontal position', min: -0.04, max: 0.04, step: 0.002, fmt: (v: number) => `${(v * 100).toFixed(1)}%` },
            { key: 'offsetY', label: 'Vertical position', min: -0.04, max: 0.04, step: 0.002, fmt: (v: number) => `${(v * 100).toFixed(1)}%` },
            { key: 'notebookScale', label: 'Notebook scale (0 = auto)', min: 0, max: 0.98, step: 0.01, fmt: (v: number) => (v === 0 ? 'Auto' : `${Math.round(v * 100)}%`) },
            { key: 'cameraPerspective', label: 'Perspective intensity', min: 0, max: 1, step: 0.02, fmt: (v: number) => `${Math.round(v * 100)}%` },
            { key: 'randomizationIntensity', label: 'Randomization intensity', min: 0, max: 1, step: 0.05, fmt: (v: number) => `${Math.round(v * 100)}%` },
          ].map((s) => {
            const v = Number(eff[s.key] ?? 0);
            return (
              <div className="field" key={s.key}>
                <div className="field-row"><span className="field-label">{s.label}</span><span className="field-value">{s.fmt(v)}</span></div>
                <input type="range" min={s.min} max={s.max} step={s.step} value={v} onChange={(e) => setEff({ [s.key]: Number(e.target.value) }, true)} />
              </div>
            );
          })}
        </div>
      </details>

      {/* 6. Folds & Wrinkles */}
      <details className="realism-accordion">
        <summary>
          <span>Folds &amp; Wrinkles</span>
          <ChevronDown size={14} />
        </summary>
        <div className="realism-accordion-body">
          <div className="field">
            <span className="field-label">Corner fold position</span>
            <select
              className="select"
              value={String(eff.cornerFoldPosition || 'top-right')}
              onChange={(e) => setEff({ cornerFoldPosition: e.target.value })}
            >
              <option value="top-right">Top-right corner</option>
              <option value="top-left">Top-left corner</option>
              <option value="bottom-right">Bottom-right corner</option>
              <option value="bottom-left">Bottom-left corner</option>
              <option value="random">Random corner</option>
            </select>
          </div>
          {FOLD_WRINKLE_EFFECTS.map((item) => {
            const enabled = eff[item.toggle] !== false;
            const val = Number(eff[item.key] ?? 0);
            return (
              <div className="realism-effect-row" key={item.key}>
                <div className="field-row">
                  <label style={{ display: 'flex', alignItems: 'center', gap: 7, cursor: 'pointer' }}>
                    <input type="checkbox" checked={enabled} onChange={(e) => setEff({ [item.toggle]: e.target.checked })} />
                    <span className="field-label">{item.label}</span>
                  </label>
                  <span className="field-value">{Math.round(val * 100)}%</span>
                </div>
                <input type="range" min={0} max={1} step={0.02} disabled={!enabled} value={val} onChange={(e) => setEff({ [item.key]: Number(e.target.value), [item.toggle]: true }, true)} />
              </div>
            );
          })}
        </div>
      </details>

      {/* 7. Paper Thickness & Curvature */}
      <details className="realism-accordion">
        <summary>
          <span>Paper Thickness &amp; Curvature</span>
          <ChevronDown size={14} />
        </summary>
        <div className="realism-accordion-body">
          <label className="field-row" style={{ cursor: 'pointer' }}>
            <span className="field-label">Show underlying notebook cover rim</span>
            <input type="checkbox" checked={Boolean(eff.showNotebookCover)} onChange={(e) => setEff({ showNotebookCover: e.target.checked })} />
          </label>
          {THICKNESS_CURVE_EFFECTS.map((item) => {
            const enabled = eff[item.toggle] !== false;
            const val = Number(eff[item.key] ?? 0);
            return (
              <div className="realism-effect-row" key={item.key}>
                <div className="field-row">
                  <label style={{ display: 'flex', alignItems: 'center', gap: 7, cursor: 'pointer' }}>
                    <input type="checkbox" checked={enabled} onChange={(e) => setEff({ [item.toggle]: e.target.checked })} />
                    <span className="field-label">{item.label}</span>
                  </label>
                  <span className="field-value">{Math.round(val * 100)}%</span>
                </div>
                <input type="range" min={0} max={1} step={0.02} disabled={!enabled} value={val} onChange={(e) => setEff({ [item.key]: Number(e.target.value), [item.toggle]: true }, true)} />
              </div>
            );
          })}
        </div>
      </details>

      {/* 8. Shadows */}
      <details className="realism-accordion">
        <summary>
          <span>Shadows</span>
          <ChevronDown size={14} />
        </summary>
        <div className="realism-accordion-body">
          <label className="field-row" style={{ cursor: 'pointer' }}>
            <span className="field-label">Contact shadow</span>
            <input type="checkbox" checked={eff.contactShadowOn !== false} onChange={(e) => setEff({ contactShadowOn: e.target.checked })} />
          </label>
          <label className="field-row" style={{ cursor: 'pointer' }}>
            <span className="field-label">Ambient occlusion</span>
            <input type="checkbox" checked={eff.ambientOcclusionOn !== false} onChange={(e) => setEff({ ambientOcclusionOn: e.target.checked })} />
          </label>
          <label className="field-row" style={{ cursor: 'pointer' }}>
            <span className="field-label">Photographer / phone shadow</span>
            <input type="checkbox" checked={Boolean(eff.photographerShadowOn)} onChange={(e) => setEff({ photographerShadowOn: e.target.checked })} />
          </label>
          {[
            { key: 'shadowIntensity', label: 'Directional intensity', min: 0, max: 1, step: 0.02, fmt: (v: number) => `${Math.round(v * 100)}%` },
            { key: 'contactShadow', label: 'Contact shadow strength', min: 0, max: 1, step: 0.02, fmt: (v: number) => `${Math.round(v * 100)}%` },
            { key: 'ambientOcclusion', label: 'Ambient occlusion', min: 0, max: 1, step: 0.02, fmt: (v: number) => `${Math.round(v * 100)}%` },
            { key: 'shadowSoftness', label: 'Shadow softness', min: 0, max: 1, step: 0.02, fmt: (v: number) => `${Math.round(v * 100)}%` },
            { key: 'shadowDirection', label: 'Shadow direction', min: 0, max: 360, step: 5, fmt: (v: number) => `${Math.round(v)}°` },
            { key: 'shadowDistance', label: 'Shadow distance', min: 0, max: 1, step: 0.02, fmt: (v: number) => `${Math.round(v * 100)}%` },
            { key: 'shadowSpread', label: 'Shadow spread', min: 0, max: 1, step: 0.02, fmt: (v: number) => `${Math.round(v * 100)}%` },
          ].map((s) => {
            const v = Number(eff[s.key] ?? 0);
            return (
              <div className="field" key={s.key}>
                <div className="field-row"><span className="field-label">{s.label}</span><span className="field-value">{s.fmt(v)}</span></div>
                <input type="range" min={s.min} max={s.max} step={s.step} value={v} onChange={(e) => setEff({ [s.key]: Number(e.target.value) }, true)} />
              </div>
            );
          })}
        </div>
      </details>

      {/* 9. Lighting (10 Modes) */}
      <details className="realism-accordion">
        <summary>
          <span>Lighting (10)</span>
          <ChevronDown size={14} />
        </summary>
        <div className="realism-accordion-body">
          <div className="lighting-grid">
            {LIGHTING_PRESETS.map((lp) => (
              <button
                key={lp.id}
                type="button"
                className={`lighting-card ${(eff.lightingPreset || 'natural_daylight') === lp.id ? 'active' : ''}`}
                onClick={() =>
                  setEff({
                    lightingPreset: lp.id,
                    lightBrightness: lp.brightness,
                    lightContrast: lp.contrast,
                    lightExposure: lp.exposure,
                    lightTemperature: lp.temp,
                    whiteBalance: lp.wb,
                    lightDirection: lp.dir,
                    lightIntensity: lp.intensity,
                    lightFalloff: lp.falloff,
                    ambientBrightness: lp.ambient,
                    highlightIntensity: lp.highlight,
                    shadowIntensity: lp.shadow,
                    nightLight: lp.night,
                  })
                }
              >
                <span className="lighting-swatch" style={{ background: lp.swatch }} />
                <span>{lp.name}</span>
              </button>
            ))}
          </div>
          {[
            { key: 'lightBrightness', label: 'Brightness', min: -0.3, max: 0.3, step: 0.02 },
            { key: 'lightContrast', label: 'Contrast', min: -0.1, max: 0.3, step: 0.02 },
            { key: 'lightExposure', label: 'Exposure', min: -0.3, max: 0.3, step: 0.02 },
            { key: 'lightTemperature', label: 'Color temperature', min: -0.6, max: 0.6, step: 0.02 },
            { key: 'whiteBalance', label: 'White balance', min: -0.3, max: 0.3, step: 0.02 },
            { key: 'lightDirection', label: 'Light direction', min: 0, max: 360, step: 5 },
            { key: 'lightIntensity', label: 'Light intensity', min: 0.5, max: 1.4, step: 0.02 },
            { key: 'lightFalloff', label: 'Light falloff', min: 0, max: 1, step: 0.02 },
            { key: 'ambientBrightness', label: 'Ambient brightness', min: -0.3, max: 0.3, step: 0.02 },
            { key: 'highlightIntensity', label: 'Highlight intensity', min: 0, max: 0.6, step: 0.02 },
            { key: 'nightLight', label: 'Night desk lamp', min: 0, max: 1, step: 0.02 },
          ].map((s) => {
            const v = Number(eff[s.key] ?? 0);
            return (
              <div className="field" key={s.key}>
                <div className="field-row"><span className="field-label">{s.label}</span><span className="field-value">{s.max === 360 ? `${Math.round(v)}°` : v.toFixed(2)}</span></div>
                <input type="range" min={s.min} max={s.max} step={s.step} value={v} onChange={(e) => setEff({ [s.key]: Number(e.target.value), lightingPreset: 'custom_lighting' }, true)} />
              </div>
            );
          })}
        </div>
      </details>

      {/* 10. Real Camera Mode (7 Presets) */}
      <details className="realism-accordion">
        <summary>
          <span>Camera Effects · {eff.cameraEnabled !== false ? 'On' : 'Off'}</span>
          <ChevronDown size={14} />
        </summary>
        <div className="realism-accordion-body">
          <label className="field-row" style={{ cursor: 'pointer' }}>
            <span className="field-label">Real Camera Mode</span>
            <input type="checkbox" checked={eff.cameraEnabled !== false} onChange={(e) => setEff({ cameraEnabled: e.target.checked })} />
          </label>
          <div className="chip-grid">
            {CAMERA_PRESETS.map((cp) => (
              <button
                key={cp.id}
                type="button"
                className={`chip ${eff.cameraPreset === cp.id ? 'active' : ''}`}
                onClick={() =>
                  setEff({
                    cameraEnabled: true,
                    cameraPreset: cp.id,
                    cameraPerspective: cp.perspective,
                    cameraAngle: cp.angle,
                    lensDistortion: cp.lens,
                    sensorNoise: cp.noise,
                    edgeSoftness: cp.softness,
                    depthOfField: cp.dof,
                    exposureVariation: cp.expVar,
                    whiteBalanceVariation: cp.wbVar,
                    jpegCompression: cp.jpeg,
                    vignette: cp.vignette,
                    motionBlur: cp.motion,
                  })
                }
              >
                {cp.name}
              </button>
            ))}
          </div>
          {[
            { key: 'cameraPerspective', label: 'Perspective distortion', min: 0, max: 1, step: 0.02 },
            { key: 'sensorNoise', label: 'Sensor noise', min: 0, max: 1, step: 0.02 },
            { key: 'vignette', label: 'Lens vignetting', min: 0, max: 1, step: 0.02 },
            { key: 'depthOfField', label: 'Background softness (DoF)', min: 0, max: 1, step: 0.02 },
            { key: 'exposureVariation', label: 'Exposure variation', min: 0, max: 1, step: 0.02 },
            { key: 'whiteBalanceVariation', label: 'White balance variation', min: 0, max: 1, step: 0.02 },
            { key: 'jpegCompression', label: 'JPEG compression sim', min: 0, max: 1, step: 0.02 },
            { key: 'motionBlur', label: 'Minimal motion blur', min: 0, max: 1, step: 0.02 },
          ].map((s) => {
            const v = Number(eff[s.key] ?? 0);
            return (
              <div className="field" key={s.key}>
                <div className="field-row"><span className="field-label">{s.label}</span><span className="field-value">{Math.round(v * 100)}%</span></div>
                <input type="range" min={s.min} max={s.max} step={s.step} value={v} onChange={(e) => setEff({ [s.key]: Number(e.target.value) }, true)} />
              </div>
            );
          })}
        </div>
      </details>

      {/* 11. Ink Realism & 12. Export Settings */}
      <details className="realism-accordion">
        <summary>
          <span>Ink Realism &amp; Export</span>
          <ChevronDown size={14} />
        </summary>
        <div className="realism-accordion-body">
          <div className="field-row">
            <span className="field-label">Default blue ballpoint ink</span>
            <span className="badge" style={{ fontFamily: 'var(--font-mono)' }}>#193C91</span>
          </div>
          <label className="field-row" style={{ cursor: 'pointer' }}>
            <span className="field-label">Physical ink-fiber absorption</span>
            <input type="checkbox" checked={eff.inkAbsorptionOn !== false} onChange={(e) => setEff({ inkAbsorptionOn: e.target.checked })} />
          </label>
          <button type="button" className="btn btn-primary btn-sm" onClick={() => setActiveModal('export')}>
            <Download size={13} /> A4 Export (Realistic / Printable)
          </button>
        </div>
      </details>
    </div>
  );
};
