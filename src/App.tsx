import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Code2, SplitSquareHorizontal, Frame, RefreshCw } from './components/icons';
import { useLipiStore } from './store/useLipiStore';
import { TopBar } from './components/TopBar';
import { Sidebar } from './components/Sidebar';
import { BotanicalBackdrop } from './components/BotanicalBackdrop';
import { SourceEditor } from './components/SourceEditor';
import { PreviewCanvas } from './components/PreviewCanvas';
import { RightPanel } from './components/RightPanel';
import { MobileBottomNav, MobileStylesHub, MobileSheet } from './components/MobileShell';
import { MobileInsertHub } from './components/MobileInsertHub';
import { CommandPalette } from './components/modals/CommandPalette';
import { ExportModal } from './components/modals/ExportModal';
import { AiGuideModal } from './components/modals/AiGuideModal';
import { JsonDiagramModal } from './components/modals/JsonDiagramModal';
import { DiagramEditorModal } from './components/modals/DiagramEditorModal';
import { SettingsSheet } from './components/modals/SettingsSheet';
import { UtilityModals } from './components/modals/UtilityModals';
import {
  saveProject,
  writeCrashRecoverySnapshot,
  readCrashRecoverySnapshot,
  clearCrashRecoverySnapshot,
} from './storage/projectStore';

function useIsMobile() {
  const [isMobile, setIsMobile] = useState(() => (typeof window !== 'undefined' ? window.innerWidth < 1024 : false));
  useEffect(() => {
    const mq = window.matchMedia('(max-width: 1023px)');
    const onChange = () => setIsMobile(mq.matches);
    onChange();
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);
  return isMobile;
}

export const App: React.FC = () => {
  const {
    document: doc,
    editMode,
    setEditMode,
    mobileTab,
    splitRatio,
    setSplitRatio,
    theme,
    resolvedTheme,
    setTheme,
    renderedPageCount,
    glyphCount,
    wordCount,
    renderElapsedMs,
    activePageIndex,
    selectedObjectIds,
    dirty,
    toast,
    clearToast,
    showToast,
    setSaveStatus,
    markSaved,
    triggerRender,
    replaceDocument,
    undo,
    redo,
    setCommandPaletteOpen,
    setSettingsOpen,
    copySelected,
    pasteClipboard,
    duplicateSelectedObjects,
    deleteSelectedObjects,
    selectObjects,
    nudgeSelected,
    setActiveModal,
  } = useLipiStore();

  const isMobile = useIsMobile();
  const canvasesRef = useRef<HTMLCanvasElement[]>([]);
  const panesRef = useRef<HTMLDivElement>(null);
  const draggingSplitRef = useRef(false);
  const [recoveryCandidate, setRecoveryCandidate] = useState<{ savedAt: string; document: typeof doc } | null>(null);

  // Sync theme attribute on mount & system change
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', resolvedTheme);
    const metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme) metaTheme.setAttribute('content', resolvedTheme === 'light' ? '#EEEBE6' : '#242329');
  }, [resolvedTheme]);

  useEffect(() => {
    if (theme !== 'system') return;
    const mq = window.matchMedia('(prefers-color-scheme: light)');
    const fn = () => setTheme('system');
    mq.addEventListener('change', fn);
    return () => mq.removeEventListener('change', fn);
  }, [theme, setTheme]);

  // Crash recovery check on initial mount
  useEffect(() => {
    const snap = readCrashRecoverySnapshot();
    if (snap?.document?.source && snap.document.id !== doc.id) {
      setRecoveryCandidate(snap);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Save handler (IndexedDB + thumbnail)
  const handleSaveNow = useCallback(async () => {
    setSaveStatus('saving');
    try {
      let thumb: string | undefined;
      const cv0 = canvasesRef.current?.[0];
      if (cv0) {
        const t = document.createElement('canvas');
        t.width = 96;
        t.height = Math.round((96 * cv0.height) / Math.max(1, cv0.width));
        t.getContext('2d')?.drawImage(cv0, 0, 0, t.width, t.height);
        thumb = t.toDataURL('image/jpeg', 0.65);
      }
      await saveProject(doc, { pageCount: renderedPageCount, thumbnail: thumb });
      markSaved();
      showToast('Project saved locally.', 'success');
    } catch (err) {
      setSaveStatus('error');
      showToast((err as Error).message, 'error');
    }
  }, [doc, renderedPageCount, setSaveStatus, markSaved, showToast]);

  // Debounced autosave & crash recovery snapshot
  useEffect(() => {
    if (!dirty) return;
    const recTimer = window.setTimeout(() => writeCrashRecoverySnapshot(doc), 1200);
    const saveTimer = window.setTimeout(async () => {
      try {
        await saveProject(doc, { pageCount: renderedPageCount });
        markSaved();
      } catch {
        setSaveStatus('error');
      }
    }, 3500);
    return () => {
      window.clearTimeout(recTimer);
      window.clearTimeout(saveTimer);
    };
  }, [doc, dirty, renderedPageCount, markSaved, setSaveStatus]);

  // Toast auto-dismiss
  useEffect(() => {
    if (!toast) return;
    const t = window.setTimeout(clearToast, 3600);
    return () => window.clearTimeout(t);
  }, [toast, clearToast]);

  // Global keyboard shortcuts (preserving native input shortcuts!)
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const isTyping = target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable);
      const mod = e.ctrlKey || e.metaKey;

      if (mod && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setCommandPaletteOpen(true);
        return;
      }
      if (mod && e.key.toLowerCase() === 's') {
        e.preventDefault();
        handleSaveNow();
        return;
      }
      if (e.key === 'Escape') {
        setCommandPaletteOpen(false);
        setSettingsOpen(false);
        setActiveModal(null);
        selectObjects([]);
        return;
      }
      if (isTyping) return;

      if (mod && e.key.toLowerCase() === 'z' && !e.shiftKey) {
        e.preventDefault();
        undo();
      } else if (mod && ((e.key.toLowerCase() === 'z' && e.shiftKey) || e.key.toLowerCase() === 'y')) {
        e.preventDefault();
        redo();
      } else if (mod && e.key.toLowerCase() === 'c') {
        copySelected();
      } else if (mod && e.key.toLowerCase() === 'v') {
        pasteClipboard();
      } else if (mod && e.key.toLowerCase() === 'd') {
        e.preventDefault();
        duplicateSelectedObjects();
      } else if (e.key === 'Delete' || e.key === 'Backspace') {
        if (selectedObjectIds.length) {
          e.preventDefault();
          deleteSelectedObjects();
        }
      } else if (selectedObjectIds.length && ['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].includes(e.key)) {
        e.preventDefault();
        const step = e.shiftKey ? 10 : 2;
        if (e.key === 'ArrowLeft') nudgeSelected(-step, 0);
        if (e.key === 'ArrowRight') nudgeSelected(step, 0);
        if (e.key === 'ArrowUp') nudgeSelected(0, -step);
        if (e.key === 'ArrowDown') nudgeSelected(0, step);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [
    handleSaveNow, setCommandPaletteOpen, setSettingsOpen, setActiveModal, selectObjects,
    undo, redo, copySelected, pasteClipboard, duplicateSelectedObjects,
    deleteSelectedObjects, selectedObjectIds, nudgeSelected,
  ]);

  // Resizable split pane drag handlers
  const handleSplitPointerMove = (e: PointerEvent) => {
    if (!draggingSplitRef.current || !panesRef.current) return;
    const rect = panesRef.current.getBoundingClientRect();
    setSplitRatio((e.clientX - rect.left) / Math.max(1, rect.width));
  };
  const stopSplitDrag = () => {
    draggingSplitRef.current = false;
    window.removeEventListener('pointermove', handleSplitPointerMove);
    window.removeEventListener('pointerup', stopSplitDrag);
  };
  const startSplitDrag = () => {
    draggingSplitRef.current = true;
    window.addEventListener('pointermove', handleSplitPointerMove);
    window.addEventListener('pointerup', stopSplitDrag);
  };

  return (
    <div className="lipi-app">
      <BotanicalBackdrop />
      <TopBar onSaveNow={handleSaveNow} />

      {recoveryCandidate && (
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 10,
            padding: '7px 14px',
            background: 'var(--warning-bg)',
            borderBottom: '1px solid var(--border)',
            fontSize: 12,
          }}
        >
          <span>Unsaved recovery snapshot found from {new Date(recoveryCandidate.savedAt).toLocaleString()}.</span>
          <div style={{ display: 'flex', gap: 6 }}>
            <button type="button" className="btn btn-sm btn-primary" onClick={() => { replaceDocument(recoveryCandidate.document); clearCrashRecoverySnapshot(); setRecoveryCandidate(null); }}>Restore</button>
            <button type="button" className="btn btn-sm" onClick={() => { clearCrashRecoverySnapshot(); setRecoveryCandidate(null); }}>Dismiss</button>
          </div>
        </div>
      )}

      <div className="lipi-body">
        <Sidebar />

        <main className="lipi-center">
          {/* Desktop editing mode bar */}
          <div className="lipi-mode-bar">
            <div className="lipi-segmented" role="tablist" aria-label="Editing mode">
              <button type="button" role="tab" aria-selected={editMode === 'source'} className={editMode === 'source' ? 'active' : ''} onClick={() => setEditMode('source')}>
                <Code2 size={13} /> Source
              </button>
              <button type="button" role="tab" aria-selected={editMode === 'split'} className={editMode === 'split' ? 'active' : ''} onClick={() => setEditMode('split')}>
                <SplitSquareHorizontal size={13} /> Split
              </button>
              <button type="button" role="tab" aria-selected={editMode === 'canvas'} className={editMode === 'canvas' ? 'active' : ''} onClick={() => setEditMode('canvas')}>
                <Frame size={13} /> Visual Canvas
              </button>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <span style={{ fontSize: 11.5, color: 'var(--text-muted)' }}>
                Font:{' '}
                <strong style={{ color: 'var(--text-secondary)' }}>
                  {doc.handwriting.fontFamily === 'Kalam' && doc.handwriting.fontWeight === '300'
                    ? 'Kalam Light'
                    : doc.handwriting.fontFamily}
                  {doc.handwriting.useSymbolPairing !== false ? ' + GFS Math' : ''}
                </strong>
              </span>
              <button type="button" className="btn btn-sm" onClick={triggerRender} title="Force refresh preview">
                <RefreshCw size={12} /> Refresh
              </button>
            </div>
          </div>

          <div className="lipi-panes" ref={panesRef}>
            {isMobile ? (
              <>
                {mobileTab === 'write' && <SourceEditor onGeneratePreview={triggerRender} />}
                {mobileTab === 'style' && <MobileStylesHub />}
                {mobileTab === 'insert' && <MobileInsertHub />}
                {mobileTab === 'preview' && <PreviewCanvas canvasesRef={canvasesRef} />}
              </>
            ) : (
              <>
                {(editMode === 'source' || editMode === 'split') && (
                  <SourceEditor
                    onGeneratePreview={triggerRender}
                    style={{
                      flex: editMode === 'split' ? `0 0 calc(${(splitRatio * 100).toFixed(1)}% - 5px)` : '1 1 auto',
                    }}
                  />
                )}
                {editMode === 'split' && (
                  <div
                    className="lipi-split-handle"
                    role="separator"
                    aria-orientation="vertical"
                    aria-label="Resize editor and preview panes"
                    onPointerDown={startSplitDrag}
                  />
                )}
                {(editMode === 'split' || editMode === 'canvas') && (
                  <PreviewCanvas
                    canvasesRef={canvasesRef}
                    style={{ flex: '1 1 0%' }}
                  />
                )}
              </>
            )}
          </div>
        </main>

        <RightPanel onSaveNow={handleSaveNow} />
      </div>

      {/* Desktop Bottom Status Bar */}
      <footer className="lipi-statusbar">
        <div className="lipi-status-group">
          <span>Page {activePageIndex + 1} of {renderedPageCount}</span>
          <span>·</span>
          <span>{wordCount} words</span>
          <span>·</span>
          <span>{glyphCount} glyphs</span>
          <span>·</span>
          <span>Render: {renderElapsedMs} ms</span>
        </div>
        <div className="lipi-status-group">
          {selectedObjectIds.length > 0 && <span>{selectedObjectIds.length} object(s) selected ·</span>}
          <span>Paper: {doc.paper.presetId.replace(/_/g, ' ')}</span>
          <span>·</span>
          <span>Seed: {doc.handwriting.seed}</span>
        </div>
      </footer>

      <MobileBottomNav />
      <MobileSheet onSaveNow={handleSaveNow} />

      <CommandPalette onSaveNow={handleSaveNow} />
      <ExportModal canvasesRef={canvasesRef} />
      <AiGuideModal />
      <JsonDiagramModal />
      <DiagramEditorModal />
      <SettingsSheet />
      <UtilityModals canvasesRef={canvasesRef} />

      {toast && (
        <div className={`lipi-toast ${toast.tone}`} role="status" aria-live="polite">
          {toast.message}
        </div>
      )}
    </div>
  );
};

export default App;
