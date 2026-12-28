import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Search } from 'lucide-react';
import { useLipiStore } from '../../store/useLipiStore';

interface CommandPaletteProps {
  onSaveNow: () => Promise<void>;
}

export const CommandPalette: React.FC<CommandPaletteProps> = ({ onSaveNow }) => {
  const {
    commandPaletteOpen,
    setCommandPaletteOpen,
    setActiveNav,
    setRightPanelOpen,
    setEditMode,
    setActiveModal,
    setTheme,
    regenerateSeed,
    addPage,
    undo,
    redo,
  } = useLipiStore();

  const [query, setQuery] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (commandPaletteOpen) {
      setQuery('');
      setTimeout(() => inputRef.current?.focus(), 20);
    }
  }, [commandPaletteOpen]);

  const commands = useMemo(
    () => [
      { id: 'save', label: 'Save Project Locally', hint: 'Ctrl+S', run: () => onSaveNow() },
      { id: 'export', label: 'Export PDF / PNG / JPG / ZIP / JSON', hint: 'Export', run: () => setActiveModal('export') },
      { id: 'diag-editor', label: 'Open Visual Diagram Editor', hint: 'Diagrams', run: () => setActiveModal('diagramEditor') },
      { id: 'json-diag', label: 'Open JSON Diagram Editor', hint: 'Diagrams', run: () => setActiveModal('jsonDiagram') },
      { id: 'ai-guide', label: 'Import Diagrams via JSON', hint: 'JSON', run: () => setActiveModal('aiguide') },
      { id: 'find', label: 'Find and Replace in Document', hint: 'Editor', run: () => setActiveModal('find') },
      { id: 'fullscreen', label: 'Fullscreen Preview', hint: 'View', run: () => setActiveModal('fullscreenPreview') },
      { id: 'seed', label: 'Regenerate Handwriting Variation', hint: 'Seed', run: () => regenerateSeed() },
      { id: 'add-page', label: 'Add New Blank Page', hint: 'Pages', run: () => addPage() },
      { id: 'undo', label: 'Undo Last Change', hint: 'Ctrl+Z', run: () => undo() },
      { id: 'redo', label: 'Redo Change', hint: 'Ctrl+Shift+Z', run: () => redo() },
      { id: 'mode-source', label: 'Mode: Source Text Editor', hint: 'Layout', run: () => setEditMode('source') },
      { id: 'mode-split', label: 'Mode: Split Editor + Live Preview', hint: 'Layout', run: () => setEditMode('split') },
      { id: 'mode-canvas', label: 'Mode: Visual Document Canvas', hint: 'Layout', run: () => setEditMode('canvas') },
      { id: 'nav-hw', label: 'Open Handwriting & Ink Studio', hint: 'Panel', run: () => { setActiveNav('handwriting'); setRightPanelOpen(true); } },
      { id: 'nav-paper', label: 'Open Paper Studio (30+ Presets)', hint: 'Panel', run: () => { setActiveNav('paper'); setRightPanelOpen(true); } },
      { id: 'nav-hum', label: 'Open Humanization & Corrections', hint: 'Panel', run: () => { setActiveNav('humanization'); setRightPanelOpen(true); } },
      { id: 'nav-math', label: 'Open Equation Editor (KaTeX)', hint: 'Panel', run: () => { setActiveNav('mathematics'); setRightPanelOpen(true); } },
      { id: 'nav-diag', label: 'Open Diagrams & Sketch Library', hint: 'Panel', run: () => { setActiveNav('diagrams'); setRightPanelOpen(true); } },
      { id: 'nav-elem', label: 'Open Elements & Layers', hint: 'Panel', run: () => { setActiveNav('elements'); setRightPanelOpen(true); } },
      { id: 'nav-tpl', label: 'Browse Editable Templates', hint: 'Panel', run: () => { setActiveNav('templates'); setRightPanelOpen(true); } },
      { id: 'nav-pkg', label: 'Browse Lipi Packages', hint: 'Panel', run: () => { setActiveNav('packages'); setRightPanelOpen(true); } },
      { id: 'nav-proj', label: 'Manage Saved Projects', hint: 'Panel', run: () => { setActiveNav('projects'); setRightPanelOpen(true); } },
      { id: 'theme-dark', label: 'Switch Theme: Dark Matte', hint: 'Theme', run: () => setTheme('dark') },
      { id: 'theme-light', label: 'Switch Theme: Light Stationery', hint: 'Theme', run: () => setTheme('light') },
      { id: 'shortcuts', label: 'View Keyboard Shortcuts', hint: 'Help', run: () => setActiveModal('shortcuts') },
    ],
    [onSaveNow, setActiveModal, regenerateSeed, addPage, undo, redo, setEditMode, setActiveNav, setRightPanelOpen, setTheme]
  );

  if (!commandPaletteOpen) return null;
  const q = query.trim().toLowerCase();
  const filtered = commands.filter((c) => `${c.label} ${c.hint}`.toLowerCase().includes(q));

  return (
    <div className="lipi-modal-backdrop" onClick={() => setCommandPaletteOpen(false)} role="dialog" aria-modal="true" aria-label="Command palette">
      <div className="lipi-modal" style={{ width: 'min(540px, 100%)', maxHeight: '70vh' }} onClick={(e) => e.stopPropagation()}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '12px 14px', borderBottom: '1px solid var(--border)' }}>
          <Search size={15} color="var(--text-muted)" />
          <input
            ref={inputRef}
            className="input"
            style={{ border: 'none', background: 'transparent', padding: 4 }}
            placeholder="Type a command, panel, or action…"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Escape') setCommandPaletteOpen(false);
              if (e.key === 'Enter' && filtered[0]) {
                filtered[0].run();
                setCommandPaletteOpen(false);
              }
            }}
          />
          <span className="kbd-hint">Esc</span>
        </div>
        <div className="lipi-modal-body" style={{ padding: 8, gap: 3 }}>
          {filtered.map((cmd) => (
            <button
              key={cmd.id}
              type="button"
              className="list-card"
              style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: '8px 10px' }}
              onClick={() => {
                cmd.run();
                setCommandPaletteOpen(false);
              }}
            >
              <span style={{ fontSize: 12.5 }}>{cmd.label}</span>
              <span className="kbd-hint">{cmd.hint}</span>
            </button>
          ))}
          {filtered.length === 0 && (
            <div style={{ padding: 16, textAlign: 'center', color: 'var(--text-muted)', fontSize: 12 }}>No matching commands.</div>
          )}
        </div>
      </div>
    </div>
  );
};
