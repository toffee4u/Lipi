import React, { useState } from 'react';
import { RefreshCw, Plus, Trash2 } from 'lucide-react';
import { useLipiStore } from '../../store/useLipiStore';
import { HUMANIZATION_PRESETS } from '../../core/config.js';
import { CORRECTION_STYLES } from '../../engines/correction-engine/index.js';

const SLIDERS: Array<{ key: keyof ReturnType<typeof useLipiStore.getState>['document']['handwriting']; label: string; min: number; max: number; step: number; unit?: string }> = [
  { key: 'glyphWarp', label: 'Glyph irregularity', min: 0, max: 1, step: 0.02 },
  { key: 'charSizeVar', label: 'Character size variation', min: 0, max: 1, step: 0.02 },
  { key: 'letterRotation', label: 'Letter rotation', min: 0, max: 1, step: 0.02 },
  { key: 'wordRotation', label: 'Word rotation', min: 0, max: 1, step: 0.02 },
  { key: 'baselineDrift', label: 'Baseline irregularity', min: 0, max: 1, step: 0.02 },
  { key: 'charSpacing', label: 'Character spacing', min: -1.5, max: 3, step: 0.1, unit: 'px' },
  { key: 'wordSpacing', label: 'Word spacing', min: -1, max: 3, step: 0.1, unit: 'px' },
  { key: 'lineDrift', label: 'Line drift', min: 0, max: 1, step: 0.02 },
  { key: 'slantAngle', label: 'Slant angle', min: -18, max: 14, step: 1, unit: '°' },
  { key: 'slantVar', label: 'Slant variation', min: 0, max: 1, step: 0.02 },
  { key: 'opacityVar', label: 'Ink opacity variation', min: 0, max: 1, step: 0.02 },
  { key: 'pressureVar', label: 'Pen pressure variation', min: 0, max: 1, step: 0.02 },
  { key: 'writingRhythm', label: 'Natural writing rhythm', min: 0, max: 1, step: 0.02 },
  { key: 'writingSpeed', label: 'Writing speed appearance', min: 0, max: 1, step: 0.02 },
  { key: 'imperfectionIntensity', label: 'Imperfection intensity', min: 0, max: 1, step: 0.02 },
];

export const HumanizationPanel: React.FC = () => {
  const {
    document: doc,
    updateDoc,
    applyHumanizationPreset,
    regenerateSeed,
    addManualCorrection,
    removeManualCorrection,
    showToast,
  } = useLipiStore();

  const [targetWord, setTargetWord] = useState('');
  const [corrStyle, setCorrStyle] = useState('double_line');
  const [replacement, setReplacement] = useState('');

  const handleAddCorrection = () => {
    if (!targetWord.trim()) {
      showToast('Enter a word from your text to apply a correction.', 'warning');
      return;
    }
    addManualCorrection({
      id: `cor-${Date.now()}`,
      targetText: targetWord.trim(),
      style: corrStyle,
      replacement: replacement.trim(),
      position: doc.corrections.replacementPosition,
      intensity: doc.corrections.strokeIntensity,
      seed: doc.corrections.seed + doc.corrections.manual.length * 17,
    });
    setTargetWord('');
    setReplacement('');
    showToast('Added non-destructive correction overlay.', 'success');
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
      {/* Humanization Presets */}
      <div className="section-group">
        <div className="field-row">
          <p className="section-group-title">Presets</p>
          <button type="button" className="btn btn-sm" onClick={regenerateSeed} title="Generate new deterministic variation seed">
            <RefreshCw size={12} />
            <span>Seed {doc.handwriting.seed}</span>
          </button>
        </div>

        <div className="chip-grid">
          {Object.values(HUMANIZATION_PRESETS).map((p) => (
            <button
              key={p.id}
              type="button"
              className={`chip ${doc.handwriting.presetId === p.id ? 'active' : ''}`}
              onClick={() => applyHumanizationPreset(p.id)}
              title={p.description}
            >
              {p.label}
            </button>
          ))}
        </div>
      </div>

      {/* Independent Humanization Controls */}
      <div className="section-group">
        <p className="section-group-title">Handwriting Realism</p>
        {SLIDERS.map((s) => {
          const val = Number(doc.handwriting[s.key] ?? 0);
          return (
            <div className="field" key={s.key}>
              <div className="field-row">
                <span className="field-label">{s.label}</span>
                <span className="field-value">{s.unit ? `${val}${s.unit}` : `${Math.round(val * 100)}%`}</span>
              </div>
              <input
                type="range"
                min={s.min}
                max={s.max}
                step={s.step}
                value={val}
                onChange={(e) =>
                  updateDoc((d) => ({
                    ...d,
                    handwriting: { ...d.handwriting, [s.key]: Number(e.target.value), presetId: undefined },
                  }), { coalesce: true })
                }
              />
            </div>
          );
        })}

        <label className="field-row" style={{ cursor: 'pointer', marginTop: 4 }}>
          <span className="field-label">Cursive entry/exit ligatures</span>
          <input
            type="checkbox"
            checked={doc.handwriting.enableLigatures}
            onChange={(e) => updateDoc((d) => ({ ...d, handwriting: { ...d.handwriting, enableLigatures: e.target.checked } }))}
          />
        </label>
        <label className="field-row" style={{ cursor: 'pointer' }}>
          <span className="field-label">Preserve connected cursive words</span>
          <input
            type="checkbox"
            checked={doc.handwriting.preserveCursive}
            onChange={(e) => updateDoc((d) => ({ ...d, handwriting: { ...d.handwriting, preserveCursive: e.target.checked } }))}
          />
        </label>
      </div>

      {/* Non-Destructive Handwriting Corrections Engine */}
      <div className="section-group">
        <p className="section-group-title">Mistakes & Corrections (Non-Destructive)</p>
        <label className="field-row" style={{ cursor: 'pointer' }}>
          <span className="field-label">Enable auto corrections (off by default)</span>
          <input
            type="checkbox"
            checked={doc.corrections.autoEnabled}
            onChange={(e) => updateDoc((d) => ({ ...d, corrections: { ...d.corrections, autoEnabled: e.target.checked } }))}
          />
        </label>

        {doc.corrections.autoEnabled && (
          <div className="field">
            <div className="field-row">
              <span className="field-label">Auto frequency</span>
              <span className="field-value">{Math.round(doc.corrections.frequency * 100)}%</span>
            </div>
            <input
              type="range"
              min={0.01}
              max={0.2}
              step={0.01}
              value={doc.corrections.frequency}
              onChange={(e) => updateDoc((d) => ({ ...d, corrections: { ...d.corrections, frequency: Number(e.target.value) } }), { coalesce: true })}
            />
          </div>
        )}

        <div className="field">
          <div className="field-row">
            <span className="field-label">Stroke intensity</span>
            <span className="field-value">{Math.round(doc.corrections.strokeIntensity * 100)}%</span>
          </div>
          <input
            type="range"
            min={0.2}
            max={1}
            step={0.05}
            value={doc.corrections.strokeIntensity}
            onChange={(e) => updateDoc((d) => ({ ...d, corrections: { ...d.corrections, strokeIntensity: Number(e.target.value) } }), { coalesce: true })}
          />
        </div>

        <hr style={{ border: 'none', borderTop: '1px solid var(--border-subtle)', margin: '2px 0' }} />

        <span className="field-label" style={{ fontWeight: 600 }}>Add manual correction</span>
        <input className="input" placeholder="Exact word in document (e.g. uniform)" value={targetWord} onChange={(e) => setTargetWord(e.target.value)} />
        <select className="select" value={corrStyle} onChange={(e) => setCorrStyle(e.target.value)}>
          {CORRECTION_STYLES.map((c) => (
            <option key={c.id} value={c.id}>{c.label}</option>
          ))}
        </select>
        <input className="input" placeholder="Replacement text (optional)" value={replacement} onChange={(e) => setReplacement(e.target.value)} />
        <button type="button" className="btn btn-sm btn-primary" onClick={handleAddCorrection}>
          <Plus size={12} /> Add Correction
        </button>

        {doc.corrections.manual.length > 0 && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 5, marginTop: 4 }}>
            {doc.corrections.manual.map((c) => (
              <div key={c.id} className="field-row" style={{ padding: '5px 8px', borderRadius: 6, background: 'var(--bg-input)', border: '1px solid var(--border)' }}>
                <span style={{ fontSize: 11.5 }}>
                  <strong>{c.targetText}</strong> · {c.style.replace(/_/g, ' ')}{c.replacement ? ` → ${c.replacement}` : ''}
                </span>
                <button type="button" className="btn btn-ghost btn-icon" style={{ width: 22, height: 22 }} onClick={() => removeManualCorrection(c.id)} aria-label="Remove correction">
                  <Trash2 size={12} />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
