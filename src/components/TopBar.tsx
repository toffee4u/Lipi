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
        preserveAspectRatio="xMidYMid slice"
        aria-hidden="true"
      >
        <path
          d="M0 11 C190 17, 360 3, 600 10 C840 17, 1020 4, 1200 11"
          stroke="var(--botanical-line)"
          strokeWidth="1.05"
          strokeLinecap="round"
        />
        <path
          d="M46 12 C40 5, 31 5, 26 10 C33 14, 40 14, 46 12 Z"
          fill="var(--botanical)"
          fillOpacity="0.34"
        />
        <circle cx="52" cy="14" r="2.0" fill="var(--litchi)" fillOpacity="0.68" />
        <path
          d="M1134 8 C1140 14, 1149 15, 1154 10 C1147 6, 1140 6, 1134 8 Z"
          fill="var(--botanical)"
          fillOpacity="0.28"
        />
      </svg>
    </header>
  );
};
