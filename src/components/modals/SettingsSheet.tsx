import React from 'react';
import {
  X,
  Sun,
  Moon,
  Monitor,
  PenLine,
  Gauge,
  Download,
  Keyboard,
  Sparkles,
  ShieldCheck,
  Accessibility,
  ChevronRight,
} from '../icons';
import { useLipiStore } from '../../store/useLipiStore';

export const SettingsSheet: React.FC = () => {
  const {
    settingsOpen,
    setSettingsOpen,
    theme,
    setTheme,
    document: doc,
    setSymbolPairing,
    performanceMode,
    setPerformanceMode,
    livePreview,
    setLivePreview,
    gridSnap,
    setGridSnap,
    setActiveModal,
  } = useLipiStore();

  if (!settingsOpen) return null;

  const close = () => setSettingsOpen(false);
  const openModal = (modal: 'export' | 'shortcuts' | 'aiguide') => {
    setSettingsOpen(false);
    setActiveModal(modal);
  };

  const activeFontLabel =
    doc.handwriting.fontFamily === 'Kalam' && doc.handwriting.fontWeight === '300'
      ? 'Kalam Light'
      : doc.handwriting.fontFamily;

  return (
    <div
      className="lipi-settings-backdrop"
      onClick={close}
      role="dialog"
      aria-modal="true"
      aria-label="Settings"
    >
      <div className="lipi-settings-sheet" onClick={(e) => e.stopPropagation()}>
        <div className="lipi-sheet-handle show-mobile" aria-hidden="true" />

        <div className="lipi-settings-head">
          <div>
            <h2 className="lipi-settings-title">Settings</h2>
            <p className="lipi-settings-subtitle">Appearance, handwriting pairing &amp; studio preferences</p>
          </div>
          <button
            type="button"
            className="lipi-icon-pill"
            onClick={close}
            aria-label="Close settings"
          >
            <X size={16} />
          </button>
        </div>

        <div className="lipi-settings-body">
          {/* 1. Theme & Appearance */}
          <div className="lipi-settings-group">
            <div className="lipi-settings-group-label">
              <Sun size={13} /> Appearance
            </div>
            <div className="lipi-settings-card">
              <div className="lipi-settings-theme-seg" role="radiogroup" aria-label="Color theme">
                {([
                  { id: 'dark', label: 'Dark', icon: Moon },
                  { id: 'light', label: 'Light', icon: Sun },
                  { id: 'system', label: 'System', icon: Monitor },
                ] as const).map(({ id, label, icon: Icon }) => (
                  <button
                    key={id}
                    type="button"
                    role="radio"
                    aria-checked={theme === id}
                    className={`lipi-theme-option ${theme === id ? 'active' : ''}`}
                    onClick={() => setTheme(id)}
                  >
                    <Icon size={14} />
                    <span>{label}</span>
                  </button>
                ))}
              </div>
              <p className="lipi-settings-hint">
                Botanical editorial palette with liquid glass controls and Hugeicons rounded iconography.
              </p>
            </div>
          </div>

          {/* 2. Font Behavior */}
          <div className="lipi-settings-group">
            <div className="lipi-settings-group-label">
              <PenLine size={13} /> Font Behavior
            </div>
            <div className="lipi-settings-card">
              <div className="lipi-settings-row">
                <div className="lipi-settings-row-text">
                  <span className="lipi-settings-row-title">Active handwriting font</span>
                  <span className="lipi-settings-row-desc">Strictly one handwriting font per document</span>
                </div>
                <span className="badge">{activeFontLabel}</span>
              </div>
              <div className="lipi-settings-divider" />
              <label className="lipi-settings-row" style={{ cursor: 'pointer' }}>
                <div className="lipi-settings-row-text">
                  <span className="lipi-settings-row-title">Pair symbol font</span>
                  <span className="lipi-settings-row-desc">Use GFS Neohellenic Math for Greek &amp; math glyphs</span>
                </div>
                <input
                  type="checkbox"
                  className="lipi-switch"
                  checked={doc.handwriting.useSymbolPairing !== false}
                  onChange={(e) => setSymbolPairing(e.target.checked, 'GFS Neohellenic Math')}
                />
              </label>
            </div>
          </div>

          {/* 3. Preview & Performance */}
          <div className="lipi-settings-group">
            <div className="lipi-settings-group-label">
              <Gauge size={13} /> Preview &amp; Performance
            </div>
            <div className="lipi-settings-card">
              <label className="lipi-settings-row" style={{ cursor: 'pointer' }}>
                <div className="lipi-settings-row-text">
                  <span className="lipi-settings-row-title">Live preview as you type</span>
                  <span className="lipi-settings-row-desc">Turn off on slow phones for battery savings</span>
                </div>
                <input
                  type="checkbox"
                  className="lipi-switch"
                  checked={livePreview}
                  onChange={(e) => setLivePreview(e.target.checked)}
                />
              </label>
              <div className="lipi-settings-divider" />
              <label className="lipi-settings-row" style={{ cursor: 'pointer' }}>
                <div className="lipi-settings-row-text">
                  <span className="lipi-settings-row-title">Performance mode</span>
                  <span className="lipi-settings-row-desc">Render interactive canvas at 1× pixel ratio</span>
                </div>
                <input
                  type="checkbox"
                  className="lipi-switch"
                  checked={performanceMode}
                  onChange={(e) => setPerformanceMode(e.target.checked)}
                />
              </label>
              <div className="lipi-settings-divider" />
              <label className="lipi-settings-row" style={{ cursor: 'pointer' }}>
                <div className="lipi-settings-row-text">
                  <span className="lipi-settings-row-title">Snap objects to grid</span>
                  <span className="lipi-settings-row-desc">Align dragged diagrams &amp; notes to 16 px grid</span>
                </div>
                <input
                  type="checkbox"
                  className="lipi-switch"
                  checked={gridSnap}
                  onChange={(e) => setGridSnap(e.target.checked)}
                />
              </label>
            </div>
          </div>

          {/* 4. Export, Shortcuts & Guides */}
          <div className="lipi-settings-group">
            <div className="lipi-settings-group-label">
              <Download size={13} /> Export &amp; Help
            </div>
            <div className="lipi-settings-card" style={{ padding: 6, gap: 2 }}>
              <button type="button" className="lipi-settings-action" onClick={() => openModal('export')}>
                <Download size={15} />
                <div className="lipi-settings-row-text">
                  <span className="lipi-settings-row-title">Export Document</span>
                  <span className="lipi-settings-row-desc">All/single page PDF, image ZIP, PNG, JPG, JSON</span>
                </div>
                <ChevronRight size={15} className="lipi-chevron" />
              </button>
              <button type="button" className="lipi-settings-action" onClick={() => openModal('aiguide')}>
                <Sparkles size={15} />
                <div className="lipi-settings-row-text">
                  <span className="lipi-settings-row-title">AI Guide &amp; Diagram JSON</span>
                  <span className="lipi-settings-row-desc">Prompts, real examples &amp; direct JSON import</span>
                </div>
                <ChevronRight size={15} className="lipi-chevron" />
              </button>
              <button type="button" className="lipi-settings-action" onClick={() => openModal('shortcuts')}>
                <Keyboard size={15} />
                <div className="lipi-settings-row-text">
                  <span className="lipi-settings-row-title">Keyboard Shortcuts</span>
                  <span className="lipi-settings-row-desc">Undo, save, duplicate, nudge &amp; palette</span>
                </div>
                <ChevronRight size={15} className="lipi-chevron" />
              </button>
            </div>
          </div>

          {/* 5. Accessibility & About */}
          <div className="lipi-settings-group">
            <div className="lipi-settings-group-label">
              <Accessibility size={13} /> Accessibility &amp; Privacy
            </div>
            <div className="lipi-settings-card">
              <div style={{ display: 'flex', gap: 9, alignItems: 'flex-start', fontSize: 12, color: 'var(--text-secondary)', lineHeight: 1.45 }}>
                <ShieldCheck size={16} style={{ flexShrink: 0, color: 'var(--success)', marginTop: 1 }} />
                <span>
                  100% local-first. Your writing, fonts, diagrams, and backups stay inside browser IndexedDB and respect system reduced-motion settings.
                </span>
              </div>
            </div>
          </div>

          <div className="lipi-settings-about">
            <img src="/branding/lipi-logo.svg" alt="Lipi" width={32} height={32} />
            <div>
              <div style={{ fontFamily: 'var(--font-serif)', fontWeight: 600, fontSize: 14, color: 'var(--text-primary)' }}>
                Lipi — Make Digital Feel Human.
              </div>
              <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 2 }}>
                © 2026 Lipi. Open-source notices in LICENSE &amp; THIRD_PARTY_NOTICES.md.
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
