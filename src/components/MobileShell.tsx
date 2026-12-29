import React from 'react';
import {
  PenLine,
  Palette,
  PlusSquare,
  Eye,
  FileText,
  Sparkles,
  FolderOpen,
  ChevronRight,
  Settings,
} from 'lucide-react';
import { useLipiStore, type NavSection } from '../store/useLipiStore';
import { INK_PROFILES, HUMANIZATION_PRESETS } from '../core/config.js';
import { DEFAULT_PAPER_EFFECTS, getPaperPreset } from '../engines/paper-engine/presets.js';
import { RightPanel } from './RightPanel';

interface MobileShellProps {
  onSaveNow: () => Promise<void>;
}

const STYLE_ROWS: Array<{
  id: NavSection;
  label: string;
  desc: string;
  icon: React.ComponentType<{ size?: number }>;
}> = [
  { id: 'handwriting', label: 'Handwriting & Ink', desc: 'Trending, Math & Symbol pairing, uploads', icon: PenLine },
  { id: 'paper', label: 'Paper & Realism Studio', desc: '2K papers, backgrounds, folds, light & camera', icon: FileText },
  { id: 'humanization', label: 'Humanization & Corrections', desc: 'Drift, slant, pressure, word cuts & rewrites', icon: Sparkles },
  { id: 'projects', label: 'Pages & Projects', desc: 'Saved notebooks, backup & page order', icon: FolderOpen },
];

const QUICK_INK_KEYS = ['ballpoint_blue', 'ballpoint_black', 'gel_navy', 'fountain_pen', 'mechanical_pencil', 'crimson'];

export const MobileBottomNav: React.FC = () => {
  const { mobileTab, setMobileTab } = useLipiStore();
  const tabs = [
    { id: 'write' as const, label: 'Write', icon: PenLine },
    { id: 'style' as const, label: 'Style', icon: Palette },
    { id: 'insert' as const, label: 'Insert', icon: PlusSquare },
    { id: 'preview' as const, label: 'Preview', icon: Eye },
  ];

  return (
    <div className="lipi-mobile-nav-shell">
      {/* Curved botanical cap matching the upper header line — zero straight border seam */}
      <svg
        className="lipi-nav-wave-bg"
        viewBox="0 0 420 26"
        fill="none"
        preserveAspectRatio="none"
        aria-hidden="true"
      >
        <path
          d="M0 17 C76 9, 152 24, 232 16 C306 9, 366 22, 420 15 L420 26 L0 26 Z"
          fill="var(--bg-nav)"
        />
        <path
          d="M0 17 C76 9, 152 24, 232 16 C306 9, 366 22, 420 15"
          stroke="var(--botanical-line)"
          strokeWidth="1.05"
          strokeLinecap="round"
        />
      </svg>

      {/* Proportional unstretched botanical leaves & tiny litchi bud resting on the lower wave */}
      <svg
        className="lipi-nav-vine-marks"
        viewBox="0 0 420 26"
        fill="none"
        preserveAspectRatio="xMidYMid meet"
        aria-hidden="true"
      >
        <path
          d="M52 15.5 C59 8.5, 70 8.5, 77 13.5 C68 17.5, 60 17.5, 52 15.5 Z"
          fill="var(--leaf-fill)"
          fillOpacity="0.40"
          stroke="var(--leaf-stroke)"
          strokeOpacity="0.55"
          strokeWidth="0.7"
        />
        <circle cx="82" cy="15.5" r="2.2" fill="var(--leaf-berry)" fillOpacity="0.76" />
        <path
          d="M342 15.5 C349 21, 359 21.5, 366 16.5 C358 13, 349 12.5, 342 15.5 Z"
          fill="var(--leaf-fill)"
          fillOpacity="0.36"
          stroke="var(--leaf-stroke)"
          strokeOpacity="0.52"
          strokeWidth="0.7"
        />
        <circle cx="337" cy="16.2" r="1.7" fill="var(--leaf-berry)" fillOpacity="0.62" />
      </svg>

      <nav className="lipi-mobile-nav" aria-label="Mobile workspace navigation">
        <div className="lipi-mobile-nav-inner">
          {tabs.map(({ id, label, icon: Icon }) => {
            const active = mobileTab === id;
            return (
              <button
                key={id}
                type="button"
                className={`lipi-mobile-tab ${active ? 'active' : ''}`}
                aria-current={active ? 'page' : undefined}
                onClick={() => setMobileTab(id)}
              >
                <Icon size={18} />
                <span className="lipi-mobile-tab-label">{label}</span>
              </button>
            );
          })}
        </div>
      </nav>
    </div>
  );
};

export const MobileStylesHub: React.FC = () => {
  const {
    document: doc,
    setMobileSheet,
    selectInkProfile,
    updateDoc,
    setSettingsOpen,
  } = useLipiStore();

  const paperPreset = getPaperPreset(doc.paper.presetId);
  const inkProfile = (INK_PROFILES as Record<string, { name: string; color: string }>)[doc.ink.profileKey];
  const humPreset = (HUMANIZATION_PRESETS as Record<string, { name?: string; label?: string }>)[doc.handwriting.presetId || 'natural_everyday'];
  const fontName =
    doc.handwriting.fontFamily === 'Kalam' && doc.handwriting.fontWeight === '300'
      ? 'Kalam Light'
      : doc.handwriting.fontFamily;

  return (
    <section className="lipi-mobile-hub" aria-label="Style studio">
      <div className="lipi-hub-head">
        <h1 className="lipi-hub-title">Style</h1>
        <p className="lipi-hub-subtitle">Handwriting, ink, real paper &amp; natural lighting</p>
      </div>

      {/* Live Active Summary Grid */}
      <div className="lipi-style-summary-grid">
        <button type="button" className="lipi-summary-tile" onClick={() => setMobileSheet('handwriting')}>
          <span className="lipi-summary-kicker">Font</span>
          <span className="lipi-summary-val">{fontName}</span>
          <span className="lipi-summary-sub">
            {doc.handwriting.useSymbolPairing !== false ? '+ GFS Math symbols' : 'Single font'}
          </span>
        </button>

        <button type="button" className="lipi-summary-tile" onClick={() => setMobileSheet('paper')}>
          <span className="lipi-summary-kicker">Paper</span>
          <span className="lipi-summary-val">{paperPreset.name.replace(' Notebook Paper', '').replace(' Paper', '')}</span>
          <span className="lipi-summary-sub">
            {doc.paperEffects.bgFrameEnabled ? 'Surface border on' : doc.paper.sizeId.toUpperCase()}
          </span>
        </button>
      </div>

      {/* Quick Ink Swatches */}
      <div className="lipi-hub-card">
        <div className="field-row">
          <span className="lipi-summary-kicker">Quick Ink</span>
          <span style={{ fontSize: 11.5, color: 'var(--text-secondary)' }}>{inkProfile?.name || 'Custom'}</span>
        </div>
        <div className="lipi-ink-dot-strip">
          {QUICK_INK_KEYS.map((key) => {
            const prof = (INK_PROFILES as Record<string, { name: string; color: string }>)[key];
            if (!prof) return null;
            const active = doc.ink.profileKey === key;
            return (
              <button
                key={key}
                type="button"
                className={`lipi-quick-ink-btn ${active ? 'active' : ''}`}
                aria-label={prof.name}
                title={prof.name}
                onClick={() => selectInkProfile(key)}
              >
                <span className="lipi-quick-ink-swatch" style={{ background: prof.color }} />
              </button>
            );
          })}
        </div>
      </div>

      {/* Quick Paper Atmosphere */}
      <div className="lipi-hub-card">
        <span className="lipi-summary-kicker">Atmosphere</span>
        <div className="chip-grid">
          <button
            type="button"
            className={`chip ${doc.paperEffects.lightingPreset === 'natural_daylight' && !doc.paperEffects.bgFrameEnabled ? 'active' : ''}`}
            onClick={() =>
              updateDoc((d) => ({
                ...d,
                paperEffects: { ...DEFAULT_PAPER_EFFECTS },
              }))
            }
          >
            Natural Daylight
          </button>
          <button
            type="button"
            className={`chip ${doc.paperEffects.lightingPreset === 'night_study_lamp' ? 'active' : ''}`}
            onClick={() =>
              updateDoc((d) => ({
                ...d,
                paperEffects: {
                  ...d.paperEffects,
                  lightingPreset: 'night_study_lamp',
                  nightLight: 0.56,
                  lightTemperature: 0.54,
                  lightFalloff: 0.58,
                  shadowIntensity: 0.42,
                },
              }))
            }
          >
            Night Study Lamp
          </button>
          <button
            type="button"
            className={`chip ${doc.paperEffects.bgFrameEnabled ? 'active' : ''}`}
            onClick={() =>
              updateDoc((d) => ({
                ...d,
                paperEffects: {
                  ...d.paperEffects,
                  bgFrameEnabled: !d.paperEffects.bgFrameEnabled,
                },
              }))
            }
          >
            {doc.paperEffects.bgFrameEnabled ? 'Border On' : 'Add Desk / Bed Border'}
          </button>
        </div>
        <span style={{ fontSize: 11, color: 'var(--text-muted)' }}>
          Humanization: {humPreset?.name || humPreset?.label || 'Natural Everyday'}
        </span>
      </div>

      {/* Grouped Detail Sheets */}
      <div className="lipi-hub-group">
        {STYLE_ROWS.map(({ id, label, desc, icon: Icon }) => (
          <button
            key={id}
            type="button"
            className="lipi-hub-row"
            onClick={() => setMobileSheet(id)}
          >
            <span className="lipi-hub-row-icon">
              <Icon size={17} />
            </span>
            <span className="lipi-hub-row-body">
              <span className="lipi-hub-row-title">{label}</span>
              <span className="lipi-hub-row-desc">{desc}</span>
            </span>
            <ChevronRight size={16} className="lipi-chevron" />
          </button>
        ))}

        <button type="button" className="lipi-hub-row" onClick={() => setSettingsOpen(true)}>
          <span className="lipi-hub-row-icon">
            <Settings size={17} />
          </span>
          <span className="lipi-hub-row-body">
            <span className="lipi-hub-row-title">Settings</span>
            <span className="lipi-hub-row-desc">Theme, font behavior, performance &amp; about</span>
          </span>
          <ChevronRight size={16} className="lipi-chevron" />
        </button>
      </div>
    </section>
  );
};

export const MobileSheet: React.FC<MobileShellProps> = ({ onSaveNow }) => {
  const { mobileSheet, setMobileSheet } = useLipiStore();
  if (!mobileSheet) return null;
  const navSections: NavSection[] = [
    'workspace', 'handwriting', 'paper', 'diagrams', 'mathematics',
    'elements', 'humanization', 'templates', 'packages', 'projects', 'settings',
  ];
  const isNav = navSections.includes(mobileSheet as NavSection);
  if (!isNav) return null;

  return (
    <div className="lipi-sheet-backdrop" onClick={() => setMobileSheet(null)}>
      <div className="lipi-sheet" onClick={(e) => e.stopPropagation()}>
        <div className="lipi-sheet-handle" aria-hidden="true" />
        <RightPanel
          onSaveNow={onSaveNow}
          overrideSection={mobileSheet as NavSection}
          onClose={() => setMobileSheet(null)}
        />
      </div>
    </div>
  );
};
