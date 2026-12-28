import React, { useRef, useState } from 'react';
import { Upload, Save } from 'lucide-react';
import { useLipiStore } from '../../store/useLipiStore';
import {
  BACKGROUND_FRAME_PRESETS,
  DEFAULT_PAPER_EFFECTS,
  PAPER_PRESETS,
  PHYSICAL_PAGE_SIZES,
} from '../../engines/paper-engine/presets.js';

function paperPreviewBackground(p: (typeof PAPER_PRESETS)[number]): React.CSSProperties {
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

const PHYSICAL_EFFECT_SLIDERS = [
  { key: 'minorFold', label: 'Minor fold effect' },
  { key: 'horizontalFold', label: 'Horizontal fold' },
  { key: 'verticalFold', label: 'Vertical fold' },
  { key: 'diagonalCrease', label: 'Diagonal crease' },
  { key: 'foldedCorner', label: 'Folded corner / dog-ear' },
  { key: 'shadowEffect', label: 'Shadow effect' },
  { key: 'nightLight', label: 'Night light effect' },
  { key: 'cameraCapture', label: 'Camera capture look' },
  { key: 'wrinkles', label: 'Subtle wrinkles' },
  { key: 'grain', label: 'Paper grain' },
  { key: 'surfaceTexture', label: 'Surface texture' },
  { key: 'edgeShadow', label: 'Natural edge shadow' },
  { key: 'pageCurvature', label: 'Page curvature' },
  { key: 'notebookBinding', label: 'Notebook binding' },
  { key: 'spiralBinding', label: 'Spiral binding' },
  { key: 'punchedHoles', label: 'Punched holes' },
  { key: 'tornEdge', label: 'Torn edge' },
  { key: 'discoloration', label: 'Aging / discoloration' },
  { key: 'illuminationVar', label: 'Illumination variation' },
  { key: 'scannerLook', label: 'Scanner look' },
];

export const PaperPanel: React.FC = () => {
  const {
    document: doc,
    updateDoc,
    setCustomPaperDataUrl,
    customPaperPresets,
    saveCustomPaperPreset,
    showToast,
  } = useLipiStore();

  const [catFilter, setCatFilter] = useState('all');
  const [presetName, setPresetName] = useState('');
  const imgRef = useRef<HTMLInputElement>(null);

  const visible = PAPER_PRESETS.filter((p) => catFilter === 'all' || p.category === catFilter);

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

  const handleSavePreset = () => {
    if (!presetName.trim()) {
      showToast('Enter a name for your custom paper preset.', 'warning');
      return;
    }
    saveCustomPaperPreset({
      name: presetName.trim(),
      bgColor: doc.paper.bgColor || '#fcfaf2',
      lineColor: doc.paper.lineColor || 'rgba(116,169,216,0.5)',
      marginColor: doc.paper.marginColor || 'rgba(219,105,118,0.55)',
      lineSpacing: doc.paper.lineSpacing || 34,
    });
    setPresetName('');
    showToast('Saved custom paper preset.', 'success');
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
      {/* Page Size & Orientation */}
      <div className="section-group">
        <p className="section-group-title">Page Dimensions</p>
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

        {doc.paper.sizeId === 'custom' && (
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 6 }}>
            <div className="field">
              <span className="field-label">Width (mm)</span>
              <input type="number" min={80} max={800} className="input" value={doc.paper.customWidthMm ?? 210} onChange={(e) => updateDoc((d) => ({ ...d, paper: { ...d.paper, customWidthMm: Number(e.target.value) } }))} />
            </div>
            <div className="field">
              <span className="field-label">Height (mm)</span>
              <input type="number" min={80} max={1000} className="input" value={doc.paper.customHeightMm ?? 297} onChange={(e) => updateDoc((d) => ({ ...d, paper: { ...d.paper, customHeightMm: Number(e.target.value) } }))} />
            </div>
          </div>
        )}

        <div className="chip-grid">
          <button type="button" className={`chip ${doc.paper.orientation === 'portrait' ? 'active' : ''}`} onClick={() => updateDoc((d) => ({ ...d, paper: { ...d.paper, orientation: 'portrait' } }))}>
            Portrait
          </button>
          <button type="button" className={`chip ${doc.paper.orientation === 'landscape' ? 'active' : ''}`} onClick={() => updateDoc((d) => ({ ...d, paper: { ...d.paper, orientation: 'landscape' } }))}>
            Landscape
          </button>
        </div>
      </div>

      {/* 30+ Paper Presets */}
      <div className="section-group">
        <div className="field-row">
          <p className="section-group-title">Paper Presets ({PAPER_PRESETS.length})</p>
          <input ref={imgRef} type="file" accept="image/png,image/jpeg,image/webp" onChange={handleUploadPaper} style={{ display: 'none' }} />
          <button type="button" className="btn btn-sm" onClick={() => imgRef.current?.click()}>
            <Upload size={12} /> Custom
          </button>
        </div>

        <div className="chip-grid">
          {['all', 'plain', 'ruled', 'notebook', 'grid', 'academic', 'textured', 'tinted'].map((c) => (
            <button key={c} type="button" className={`chip ${catFilter === c ? 'active' : ''}`} onClick={() => setCatFilter(c)}>
              {c.charAt(0).toUpperCase() + c.slice(1)}
            </button>
          ))}
        </div>

        <div className="paper-grid" style={{ maxHeight: 310, overflowY: 'auto' }}>
          {visible.map((p) => (
            <button
              key={p.id}
              type="button"
              className={`paper-thumb-card ${doc.paper.presetId === p.id ? 'active' : ''}`}
              onClick={() =>
                updateDoc((d) => ({
                  ...d,
                  paper: {
                    ...d.paper,
                    presetId: p.id,
                    bgColor: undefined,
                    lineColor: undefined,
                    marginColor: undefined,
                    lineSpacing: p.lineSpacing,
                  },
                }))
              }
            >
              <div className="paper-thumb-swatch" style={paperPreviewBackground(p)} />
              <span style={{ fontSize: 10.5, fontWeight: 500, color: 'var(--text-primary)' }}>{p.name}</span>
            </button>
          ))}
        </div>

        {customPaperPresets.length > 0 && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
            <span className="field-label">Saved custom papers</span>
            {customPaperPresets.map((cp) => (
              <button
                key={cp.id}
                type="button"
                className="btn btn-sm"
                onClick={() => updateDoc((d) => ({ ...d, paper: { ...d.paper, bgColor: cp.bgColor, lineColor: cp.lineColor, marginColor: cp.marginColor, lineSpacing: cp.lineSpacing } }))}
              >
                {cp.name}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Ruling, Colors, Margins & Headers */}
      <div className="section-group">
        <p className="section-group-title">Paper Customization</p>
        <div className="field-row">
          <span className="field-label">Background</span>
          <input type="color" value={doc.paper.bgColor || '#fcfaf2'} onChange={(e) => updateDoc((d) => ({ ...d, paper: { ...d.paper, bgColor: e.target.value } }), { coalesce: true })} style={{ width: 32, height: 22, padding: 1, border: '1px solid var(--border)', borderRadius: 4, background: 'transparent' }} />
        </div>
        <div className="field">
          <div className="field-row">
            <span className="field-label">Line spacing</span>
            <span className="field-value">{doc.paper.lineSpacing || 34} px</span>
          </div>
          <input type="range" min={22} max={54} step={1} value={doc.paper.lineSpacing || 34} onChange={(e) => updateDoc((d) => ({ ...d, paper: { ...d.paper, lineSpacing: Number(e.target.value) } }), { coalesce: true })} />
        </div>
        <div className="field">
          <div className="field-row">
            <span className="field-label">Grid / dot spacing</span>
            <span className="field-value">{doc.paper.gridSpacing || 17} px</span>
          </div>
          <input type="range" min={10} max={44} step={1} value={doc.paper.gridSpacing || 17} onChange={(e) => updateDoc((d) => ({ ...d, paper: { ...d.paper, gridSpacing: Number(e.target.value), dotSpacing: Number(e.target.value) } }), { coalesce: true })} />
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 6 }}>
          <div className="field">
            <span className="field-label">Top margin</span>
            <input type="number" min={24} max={200} className="input" value={doc.paper.marginTop ?? 96} onChange={(e) => updateDoc((d) => ({ ...d, paper: { ...d.paper, marginTop: Number(e.target.value) } }), { coalesce: true })} />
          </div>
          <div className="field">
            <span className="field-label">Left margin</span>
            <input type="number" min={24} max={260} className="input" value={doc.paper.marginLeft ?? 92} onChange={(e) => updateDoc((d) => ({ ...d, paper: { ...d.paper, marginLeft: Number(e.target.value) } }), { coalesce: true })} />
          </div>
        </div>
        <input className="input" placeholder="Header text (optional)" value={doc.paper.headerText || ''} onChange={(e) => updateDoc((d) => ({ ...d, paper: { ...d.paper, headerText: e.target.value } }), { coalesce: true })} />
        <input className="input" placeholder="Footer text (optional)" value={doc.paper.footerText || ''} onChange={(e) => updateDoc((d) => ({ ...d, paper: { ...d.paper, footerText: e.target.value } }), { coalesce: true })} />
        <label className="field-row" style={{ cursor: 'pointer' }}>
          <span className="field-label">Show page numbers</span>
          <input type="checkbox" checked={doc.paper.showPageNumbers} onChange={(e) => updateDoc((d) => ({ ...d, paper: { ...d.paper, showPageNumbers: e.target.checked } }))} />
        </label>
        <div className="field-row">
          <input className="input" placeholder="Preset name…" value={presetName} onChange={(e) => setPresetName(e.target.value)} />
          <button type="button" className="btn btn-sm" onClick={handleSavePreset}><Save size={12} /> Save</button>
        </div>
      </div>

      {/* Optional Background Surface Frame (Disabled by default) */}
      <div className="section-group">
        <div className="field-row">
          <p className="section-group-title">Background Surface Border</p>
          <span className="badge" style={{ fontSize: 9.5 }}>
            {doc.paperEffects.bgFrameEnabled ? 'On' : 'Off'}
          </span>
        </div>

        <label className="field-row" style={{ cursor: 'pointer', gap: 8 }}>
          <span className="field-label">Enable surface border (all 4 sides)</span>
          <input
            type="checkbox"
            aria-label="Enable background surface border"
            checked={Boolean(doc.paperEffects.bgFrameEnabled)}
            onChange={(e) =>
              updateDoc((d) => ({
                ...d,
                paperEffects: {
                  ...d.paperEffects,
                  bgFrameEnabled: e.target.checked,
                  bgFrameType: d.paperEffects.bgFrameType || 'indian_bed',
                  bgFrameSize: d.paperEffects.bgFrameSize ?? 28,
                },
              }))
            }
          />
        </label>

        {Boolean(doc.paperEffects.bgFrameEnabled) && (
          <>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 5 }}>
              {BACKGROUND_FRAME_PRESETS.map((bg) => {
                const active = (doc.paperEffects.bgFrameType || 'indian_bed') === bg.id;
                return (
                  <button
                    key={bg.id}
                    type="button"
                    className={`list-card ${active ? 'active' : ''}`}
                    style={{ flexDirection: 'row', alignItems: 'center', gap: 9, padding: '7px 9px' }}
                    onClick={() =>
                      updateDoc((d) => ({
                        ...d,
                        paperEffects: { ...d.paperEffects, bgFrameType: bg.id },
                      }))
                    }
                  >
                    <span
                      style={{
                        width: 24,
                        height: 24,
                        borderRadius: 4,
                        background: bg.swatch,
                        border: '1px solid var(--border)',
                        flexShrink: 0,
                      }}
                    />
                    <span style={{ display: 'flex', flexDirection: 'column', minWidth: 0 }}>
                      <strong style={{ fontSize: 11.5 }}>{bg.name}</strong>
                      <span style={{ fontSize: 10, color: 'var(--text-muted)' }}>{bg.desc}</span>
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="field">
              <div className="field-row">
                <span className="field-label">Border size</span>
                <span className="field-value">{Number(doc.paperEffects.bgFrameSize ?? 28)} px</span>
              </div>
              <input
                type="range"
                min={14}
                max={64}
                step={2}
                value={Number(doc.paperEffects.bgFrameSize ?? 28)}
                onChange={(e) =>
                  updateDoc(
                    (d) => ({
                      ...d,
                      paperEffects: { ...d.paperEffects, bgFrameSize: Number(e.target.value) },
                    }),
                    { coalesce: true }
                  )
                }
              />
            </div>
          </>
        )}
      </div>

      {/* Physical Paper Realism Layer */}
      <div className="section-group">
        <div className="field-row" style={{ flexWrap: 'wrap', gap: 6 }}>
          <p className="section-group-title">Physical Paper Effects</p>
          <div className="chip-grid">
            <button
              type="button"
              className={`chip ${doc.paperEffects.mode === 'clean' ? 'active' : ''}`}
              onClick={() =>
                updateDoc((d) => ({
                  ...d,
                  paperEffects: {
                    ...d.paperEffects,
                    mode: 'clean',
                    minorFold: 0,
                    shadowEffect: 0,
                    nightLight: 0,
                    cameraCapture: 0,
                    wrinkles: 0,
                    grain: 0,
                    surfaceTexture: 0,
                    edgeShadow: 0,
                    pageCurvature: 0,
                    illuminationVar: 0,
                  },
                }))
              }
            >
              Clean
            </button>
            <button
              type="button"
              className={`chip ${doc.paperEffects.mode === 'realistic' && Number(doc.paperEffects.nightLight || 0) === 0 ? 'active' : ''}`}
              onClick={() =>
                updateDoc((d) => ({
                  ...d,
                  paperEffects: {
                    ...DEFAULT_PAPER_EFFECTS,
                    bgFrameEnabled: d.paperEffects.bgFrameEnabled,
                    bgFrameType: d.paperEffects.bgFrameType,
                    bgFrameSize: d.paperEffects.bgFrameSize,
                    mode: 'realistic',
                  },
                }))
              }
            >
              Camera Photo
            </button>
            <button
              type="button"
              className="chip"
              onClick={() =>
                updateDoc((d) => ({
                  ...d,
                  paperEffects: {
                    ...d.paperEffects,
                    mode: 'realistic',
                    nightLight: 0.56,
                    shadowEffect: 0.34,
                    minorFold: 0.22,
                    cameraCapture: 0.32,
                  },
                }))
              }
            >
              Night Study
            </button>
          </div>
        </div>

        {PHYSICAL_EFFECT_SLIDERS.map((s) => {
          const val = Number(doc.paperEffects[s.key] ?? 0);
          return (
            <div className="field" key={s.key}>
              <div className="field-row">
                <span className="field-label">{s.label}</span>
                <span className="field-value">{Math.round(val * 100)}%</span>
              </div>
              <input
                type="range"
                min={0}
                max={1}
                step={0.02}
                value={val}
                onChange={(e) => updateDoc((d) => ({ ...d, paperEffects: { ...d.paperEffects, [s.key]: Number(e.target.value) } }), { coalesce: true })}
              />
            </div>
          );
        })}
      </div>
    </div>
  );
};
