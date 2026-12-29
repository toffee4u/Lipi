import React from 'react';
import {
  Search,
  Undo2,
  Redo2,
  Eye,
  Download,
  Settings,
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
      {/* Brand identity: original botanical litchi logo + refined editorial serif wordmark */}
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
        <img src="/branding/lipi-logo.svg" alt="Lipi" className="lipi-brand-logo" />
        <span className="lipi-wordmark">Lipi</span>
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

      {/* Right actions: Desktop full controls, Mobile ONLY one refined Kimi-style Settings button */}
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

        <button
          type="button"
          className="lipi-settings-trigger"
          onClick={() => setSettingsOpen(true)}
          aria-label="Open settings"
          title="Settings"
        >
          <Settings size={18} strokeWidth={1.7} />
        </button>
      </div>

      {/* Understated organic botanical curve divider integrated along header base */}
      <svg
        className="lipi-header-vine"
        viewBox="0 0 1200 18"
        fill="none"
        preserveAspectRatio="none"
        aria-hidden="true"
      >
        <path
          d="M0 10 C190 16, 360 2, 600 9 C840 16, 1020 3, 1200 10"
          stroke="var(--botanical-line)"
          strokeWidth="1.05"
          strokeLinecap="round"
        />
      </svg>
      <svg
        className="lipi-header-vine-marks"
        viewBox="0 0 420 18"
        fill="none"
        preserveAspectRatio="xMidYMid meet"
        aria-hidden="true"
      >
        <path
          d="M52 10 C45 3, 35 3, 28 8 C37 12, 45 12, 52 10 Z"
          fill="var(--leaf-fill)"
          fillOpacity="0.40"
          stroke="var(--leaf-stroke)"
          strokeOpacity="0.55"
          strokeWidth="0.7"
        />
        <circle cx="57" cy="11.5" r="2.1" fill="var(--leaf-berry)" fillOpacity="0.74" />
        <path
          d="M348 8 C355 14, 365 15, 372 10 C364 6, 355 6, 348 8 Z"
          fill="var(--leaf-fill)"
          fillOpacity="0.34"
          stroke="var(--leaf-stroke)"
          strokeOpacity="0.50"
          strokeWidth="0.7"
        />
        <circle cx="343" cy="9.2" r="1.7" fill="var(--leaf-berry)" fillOpacity="0.60" />
      </svg>
    </header>
  );
};
