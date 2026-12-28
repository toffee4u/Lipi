import React from 'react';
import {
  Search,
  Undo2,
  Redo2,
  Eye,
  Download,
  SlidersHorizontal,
  Sun,
  Moon,
  Monitor,
  PanelLeft,
} from 'lucide-react';
import { useLipiStore } from '../store/useLipiStore';

interface TopBarProps {
  onSaveNow: () => void;
}

export const TopBar: React.FC<TopBarProps> = ({ onSaveNow }) => {
  const {
    document: doc,
    setTitle,
    saveStatus,
    past,
    future,
    undo,
    redo,
    theme,
    setTheme,
    sidebarMode,
    setSidebarMode,
    setCommandPaletteOpen,
    setActiveModal,
    setSettingsOpen,
    setEditMode,
    editMode,
    setMobileSheet,
  } = useLipiStore();

  const cycleTheme = () => {
    const next = theme === 'dark' ? 'light' : theme === 'light' ? 'system' : 'dark';
    setTheme(next);
  };

  const toggleSidebar = () => {
    const next = sidebarMode === 'expanded' ? 'compact' : sidebarMode === 'compact' ? 'collapsed' : 'expanded';
    setSidebarMode(next);
  };

  const ThemeIcon = theme === 'light' ? Sun : theme === 'dark' ? Moon : Monitor;

  return (
    <header className="lipi-topbar" role="banner">
      {/* Subtle flat botanical line-art accent on desktop — zero glow, zero gradient */}
      <svg className="lipi-botanical-vine" viewBox="0 0 180 52" fill="none" aria-hidden="true">
        <path d="M-4 38 C32 28, 62 12, 108 18 C134 21, 152 12, 176 8" stroke="var(--botanical-line)" strokeWidth="1.2" strokeLinecap="round" />
        <path d="M44 24 C40 14, 48 6, 56 12 C54 19, 48 23, 44 24 Z" stroke="var(--botanical-line)" strokeWidth="1.1" fill="none" />
        <path d="M88 18 C92 8, 102 6, 106 14 C100 18, 93 19, 88 18 Z" stroke="var(--botanical-line)" strokeWidth="1.1" fill="none" />
        <path d="M132 16 C138 25, 148 28, 152 20 C146 16, 138 15, 132 16 Z" stroke="var(--botanical-line)" strokeWidth="1.1" fill="none" />
      </svg>

      {/* Brand + compact workspace chip */}
      <div className="lipi-brand">
        <button
          type="button"
          className="btn btn-ghost btn-icon hide-mobile"
          onClick={toggleSidebar}
          title="Toggle sidebar width"
          aria-label="Toggle sidebar width"
        >
          <PanelLeft size={16} />
        </button>
        <img src="/icons/lipi-mark.svg" alt="Lipi" className="lipi-brand-logo" />
        <span className="lipi-wordmark">Lipi</span>
        <span className="badge hide-mobile" style={{ fontSize: '10px', marginLeft: 2 }}>Studio</span>

        {/* Compact mobile workspace pill (tap to open projects/pages sheet) */}
        <button
          type="button"
          className="lipi-mobile-project-chip show-mobile"
          onClick={() => setMobileSheet('projects')}
          title={doc.title}
          aria-label={`Project: ${doc.title}. Tap to manage projects.`}
        >
          <span className={`lipi-save-dot ${saveStatus === 'unsaved' ? 'unsaved' : saveStatus === 'error' ? 'error' : ''}`} />
          <span className="lipi-mobile-project-name">{doc.title || 'Untitled'}</span>
        </button>
      </div>

      {/* Desktop document title & save pill */}
      <div className="lipi-doc-title-wrap hide-mobile">
        <input
          type="text"
          className="lipi-doc-title-input"
          value={doc.title}
          onChange={(e) => setTitle(e.target.value)}
          aria-label="Document title"
          title="Rename current document"
        />
        <button
          type="button"
          className="lipi-save-pill"
          onClick={onSaveNow}
          title="Click to save locally (Ctrl+S)"
        >
          <span className={`lipi-save-dot ${saveStatus === 'unsaved' ? 'unsaved' : saveStatus === 'error' ? 'error' : ''}`} />
          <span>{saveStatus === 'saved' ? 'Saved' : saveStatus === 'saving' ? 'Saving…' : saveStatus === 'error' ? 'Error' : 'Unsaved'}</span>
        </button>
      </div>

      {/* Right actions: Desktop full suite, Mobile ONE refined Kimi-style Settings button */}
      <div className="lipi-topbar-actions">
        <button
          type="button"
          className="btn hide-mobile"
          onClick={() => setCommandPaletteOpen(true)}
          aria-label="Open command palette"
          title="Command search (Ctrl+K)"
        >
          <Search size={14} />
          <span>Search</span>
          <span className="kbd-hint">Ctrl+K</span>
        </button>

        <button
          type="button"
          className="btn btn-icon hide-mobile"
          onClick={undo}
          disabled={past.length === 0}
          aria-label="Undo"
          title="Undo (Ctrl+Z)"
        >
          <Undo2 size={15} />
        </button>
        <button
          type="button"
          className="btn btn-icon hide-mobile"
          onClick={redo}
          disabled={future.length === 0}
          aria-label="Redo"
          title="Redo (Ctrl+Shift+Z)"
        >
          <Redo2 size={15} />
        </button>

        <button
          type="button"
          className={`btn hide-mobile ${editMode === 'canvas' ? 'active' : ''}`}
          onClick={() => setEditMode(editMode === 'canvas' ? 'split' : 'canvas')}
          title="Toggle visual canvas mode"
        >
          <Eye size={14} />
          <span>{editMode === 'canvas' ? 'Split' : 'Preview'}</span>
        </button>

        <button
          type="button"
          className="btn btn-primary hide-mobile"
          onClick={() => setActiveModal('export')}
          aria-label="Export document"
          title="Export PDF, PNG, JPG, ZIP, SVG, or JSON"
        >
          <Download size={14} />
          <span>Export</span>
        </button>

        <button
          type="button"
          className="btn btn-icon hide-mobile"
          onClick={cycleTheme}
          aria-label={`Theme: ${theme}. Click to switch.`}
          title={`Theme: ${theme}`}
        >
          <ThemeIcon size={15} />
        </button>

        {/* Refined Kimi-inspired top-right Settings button (mobile & desktop) */}
        <button
          type="button"
          className="lipi-settings-trigger"
          onClick={() => setSettingsOpen(true)}
          aria-label="Open settings"
          title="Settings"
        >
          <SlidersHorizontal size={17} strokeWidth={1.85} />
        </button>
      </div>
    </header>
  );
};
