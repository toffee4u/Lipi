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
  SlidersHorizontal,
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
  { id: 'handwriting', label: 'Handwriting & Ink', desc: 'Trending, Math & Symbol pairing, custom uploads', icon: PenLine },
  { id: 'paper', label: 'Paper Studio', desc: 'Real notebook white, ruled, folds, night light & desk border', icon: FileText },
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
              <span className="lipi-mobile-tab-pill">
                <Icon size={18} />
              </span>
              <span className="lipi-mobile-tab-label">{label}</span>
            </button>
          );
        })}
      </div>
    </nav>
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
        <p className="lipi-hub-subtitle">Handwriting, ink, paper &amp; natural realism</p>
      </div>

      {/* Live Active Summary Grid (2x2 clean matte tiles) */}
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
          <span className="lipi-summary-val">{paperPreset.name}</span>
          <span className="lipi-summary-sub">
            {doc.paperEffects.bgFrameEnabled ? 'Surface border on' : doc.paper.sizeId.toUpperCase()}
          </span>
        </button>
      </div>

      {/* Quick Ink Swatch Strip */}
      <div className="lipi-hub-card">
        <div className="field-row">
          <span className="lipi-summary-kicker">Quick Ink</span>
          <span style={{ fontSize: 11, color: 'var(--text-secondary)' }}>{inkProfile?.name || 'Custom'}</span>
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

      {/* Quick Paper Mood Chips */}
      <div className="lipi-hub-card">
        <span className="lipi-summary-kicker">Paper Atmosphere</span>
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
            className={`chip ${Number(doc.paperEffects.nightLight || 0) > 0.2 ? 'active' : ''}`}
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
            <SlidersHorizontal size={17} />
          </span>
          <span className="lipi-hub-row-body">
            <span className="lipi-hub-row-title">App Settings</span>
            <span className="lipi-hub-row-desc">Theme, performance, privacy &amp; shortcuts</span>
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
