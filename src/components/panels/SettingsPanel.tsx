import React from 'react';
import { Keyboard, Sparkles, ShieldCheck } from 'lucide-react';
import { useLipiStore } from '../../store/useLipiStore';

export const SettingsPanel: React.FC = () => {
  const {
    theme, setTheme,
    performanceMode, setPerformanceMode,
    livePreview, setLivePreview,
    gridSnap, setGridSnap,
    setActiveModal,
  } = useLipiStore();

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
      <div className="section-group">
        <p className="section-group-title">Appearance</p>
        <div className="chip-grid">
          {(['dark', 'light', 'system'] as const).map((m) => (
            <button key={m} type="button" className={`chip ${theme === m ? 'active' : ''}`} onClick={() => setTheme(m)}>
              {m.charAt(0).toUpperCase() + m.slice(1)}
            </button>
          ))}
        </div>
        <p style={{ fontSize: 11, color: 'var(--text-muted)', margin: 0 }}>
          Strict matte stationery palette — zero neon, zero glow, zero gradients, zero glassmorphism.
        </p>
      </div>

      <div className="section-group">
        <p className="section-group-title">Workspace & Performance</p>
        <label className="field-row" style={{ cursor: 'pointer' }}>
          <span className="field-label">Live preview as you type</span>
          <input type="checkbox" checked={livePreview} onChange={(e) => setLivePreview(e.target.checked)} />
        </label>
        <label className="field-row" style={{ cursor: 'pointer' }}>
          <span className="field-label">Performance mode (1× canvas)</span>
          <input type="checkbox" checked={performanceMode} onChange={(e) => setPerformanceMode(e.target.checked)} />
        </label>
        <label className="field-row" style={{ cursor: 'pointer' }}>
          <span className="field-label">Snap visual objects to grid</span>
          <input type="checkbox" checked={gridSnap} onChange={(e) => setGridSnap(e.target.checked)} />
        </label>
      </div>

      <div className="section-group">
        <p className="section-group-title">Help & Offline Privacy</p>
        <button type="button" className="btn btn-sm" onClick={() => setActiveModal('shortcuts')}>
          <Keyboard size={13} /> Keyboard Shortcuts
        </button>
        <button type="button" className="btn btn-sm" onClick={() => setActiveModal('aiguide')}>
          <Sparkles size={13} /> AI Guide & JSON Schemas
        </button>
        <div style={{ display: 'flex', gap: 7, fontSize: 11.5, color: 'var(--text-secondary)', marginTop: 4 }}>
          <ShieldCheck size={15} style={{ flexShrink: 0, color: 'var(--success)' }} />
          <span>100% local processing. Documents stay inside your browser&apos;s IndexedDB and are never uploaded.</span>
        </div>
      </div>

      <div className="section-group" style={{ fontSize: 11, color: 'var(--text-muted)' }}>
        <p className="section-group-title">About Lipi</p>
        <div><strong>Lipi</strong> — Make Digital Feel Human.</div>
        <div>Built on the open-source Lipi rendering engine (MIT © 2026 Toffee 4u @toffee4u).</div>
        <div>UI inspired by Lipi (design inspiration only; no AGPL code reused).</div>
      </div>
    </div>
  );
};
