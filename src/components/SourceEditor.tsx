import React, { useMemo, useRef, useState } from 'react';
import {
  FileUp,
  Undo2,
  Redo2,
  Search,
  Maximize2,
  Minimize2,
  Heading,
  Strikethrough,
  Sigma,
  Shapes,
  SplitSquareHorizontal,
  Package,
  Sparkles,
  Play,
  AlertTriangle,
  X,
} from 'lucide-react';
import { useLipiStore } from '../store/useLipiStore';
import { importDocumentFile } from '../engines/import-engine';
import {
  detectSymbolsInText,
  detectUnsupportedCharacters,
  ensureFontLoaded,
  findFontMeta,
} from '../engines/handwriting-engine/provider';

interface SourceEditorProps {
  onGeneratePreview: () => void;
  style?: React.CSSProperties;
}

export const SourceEditor: React.FC<SourceEditorProps> = ({ onGeneratePreview, style }) => {
  const {
    document: doc,
    setSource,
    selectFont,
    setSymbolPairing,
    undo,
    redo,
    past,
    future,
    setActiveNav,
    setRightPanelOpen,
    setActiveModal,
    setMobileSheet,
    replaceDocument,
    addObject,
    showToast,
    setMobileTab,
  } = useLipiStore();

  const fileRef = useRef<HTMLInputElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const [expanded, setExpanded] = useState(false);
  const [symDismissed, setSymDismissed] = useState(false);

  const stats = useMemo(() => {
    const text = doc.source || '';
    const chars = text.length;
    const words = text.trim() ? text.trim().split(/\s+/).length : 0;
    const unsupported = detectUnsupportedCharacters(text);
    const symbols = detectSymbolsInText(text);
    return { chars, words, unsupported, symbols };
  }, [doc.source]);

  const currentFontMeta = useMemo(() => findFontMeta(doc.handwriting.fontFamily), [doc.handwriting.fontFamily]);
  const showSymbolSuggest =
    !symDismissed &&
    stats.symbols.length > 0 &&
    (doc.handwriting.useSymbolPairing === false || !currentFontMeta?.mathSupport);

  const insertAtCaret = (snippet: string) => {
    const el = textareaRef.current;
    if (!el) {
      setSource(`${doc.source}${snippet}`);
      return;
    }
    const start = el.selectionStart ?? doc.source.length;
    const end = el.selectionEnd ?? start;
    const next = doc.source.slice(0, start) + snippet + doc.source.slice(end);
    setSource(next);
    requestAnimationFrame(() => {
      el.focus();
      el.setSelectionRange(start + snippet.length, start + snippet.length);
    });
  };

  const handleImport = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    e.target.value = '';
    try {
      const res = await importDocumentFile(file);
      if (res.kind === 'text') {
        setSource(res.text);
        showToast(`Imported "${res.filename}"${res.warnings.length ? ` — ${res.warnings[0]}` : ''}`, res.warnings.length ? 'warning' : 'success');
      } else if (res.kind === 'document-json') {
        replaceDocument({ ...doc, ...res.document, schemaVersion: 1, type: 'lipi-document' } as typeof doc);
        showToast(`Loaded Lipi document "${res.filename}"`, 'success');
      } else if (res.kind === 'diagram-json') {
        addObject({
          type: 'diagram',
          pageIndex: 0,
          name: res.diagram.title,
          x: 90,
          y: 220,
          width: Math.min(600, res.diagram.width),
          height: Math.min(360, res.diagram.height),
          rotation: 0,
          locked: false,
          visible: true,
          diagram: res.diagram,
        });
        showToast(`Imported JSON diagram "${res.diagram.title}"`, 'success');
      } else if (res.kind === 'svg') {
        const inline = `[DIAGRAM: svg | ${res.svg.replace(/\r?\n/g, ' ')}]`;
        insertAtCaret(`\n\n${inline}\n`);
        showToast(`Imported sanitized SVG "${res.filename}"`, res.warnings.length ? 'warning' : 'success');
      } else if (res.kind === 'image') {
        const maxW = 360;
        const scale = Math.min(1, maxW / Math.max(1, res.width));
        addObject({
          type: 'image',
          pageIndex: 0,
          name: res.filename,
          x: 110,
          y: 180,
          width: Math.round(res.width * scale),
          height: Math.round(res.height * scale),
          rotation: 0,
          locked: false,
          visible: true,
          imageSrc: res.dataUrl,
        });
        showToast(`Added image "${res.filename}" to Visual Canvas`, 'success');
      }
    } catch (err) {
      showToast((err as Error).message, 'error');
    }
  };

  const openPanel = (section: 'packages' | 'mathematics' | 'diagrams') => {
    if (window.innerWidth < 1024) setMobileSheet(section);
    else {
      setActiveNav(section);
      setRightPanelOpen(true);
    }
  };

  return (
    <section
      className="lipi-card"
      style={
        expanded
          ? { position: 'fixed', inset: 12, zIndex: 70, flex: 1 }
          : style
      }
      aria-label="Source text editor"
    >
      <div className="lipi-card-header">
        <h2 className="lipi-card-title">Your writing</h2>
        <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
          <input
            ref={fileRef}
            type="file"
            accept=".txt,.md,.markdown,.sf,.json,.svg,.png,.jpg,.jpeg,.webp,.docx,.pdf"
            onChange={handleImport}
            style={{ display: 'none' }}
          />
          <button
            type="button"
            className="btn btn-sm"
            onClick={() => fileRef.current?.click()}
            title="Import TXT, MD, DOCX, PDF, JSON, SVG, PNG, or JPG"
          >
            <FileUp size={13} />
            <span>Import document</span>
          </button>
          <button
            type="button"
            className="btn btn-sm"
            onClick={() => setActiveModal('find')}
            title="Find and replace"
          >
            <Search size={13} />
            <span>Editing tools</span>
          </button>
        </div>
      </div>

      <div className="lipi-editor-toolbar" role="toolbar" aria-label="Text formatting and insertion">
        <button type="button" className="btn btn-ghost btn-sm" onClick={() => insertAtCaret('\n# Heading\n')} title="Insert heading">
          <Heading size={13} />
          <span className="hide-mobile">Heading</span>
        </button>
        <button type="button" className="btn btn-ghost btn-sm" onClick={() => insertAtCaret(' ~~wrong~~ ')} title="Insert hand scratch-out">
          <Strikethrough size={13} />
          <span className="hide-mobile">Scratch-out</span>
        </button>
        <button type="button" className="btn btn-ghost btn-sm" onClick={() => openPanel('mathematics')} title="Insert LaTeX equation">
          <Sigma size={13} />
          <span className="hide-mobile">Equation</span>
        </button>
        <button type="button" className="btn btn-ghost btn-sm" onClick={() => openPanel('diagrams')} title="Insert diagram or JSON block">
          <Shapes size={13} />
          <span className="hide-mobile">Diagram</span>
        </button>
        <button type="button" className="btn btn-ghost btn-sm" onClick={() => insertAtCaret('\n---PAGE---\n')} title="Insert manual page break">
          <SplitSquareHorizontal size={13} />
          <span className="hide-mobile">Page break</span>
        </button>
        <button
          type="button"
          className="btn btn-ghost btn-sm"
          onClick={() => setExpanded((v) => !v)}
          style={{ marginLeft: 'auto' }}
          title={expanded ? 'Exit fullscreen editor' : 'Expand editor'}
          aria-label={expanded ? 'Exit fullscreen editor' : 'Expand editor'}
        >
          {expanded ? <Minimize2 size={13} /> : <Maximize2 size={13} />}
        </button>
      </div>

      <textarea
        ref={textareaRef}
        id="lipiSourceEditor"
        className="lipi-textarea"
        value={doc.source}
        onChange={(e) => setSource(e.target.value)}
        placeholder="Type or paste notes, LaTeX equations ($...$ or $$...$$), [DIAGRAM: ...], or [sketch: ...] blocks..."
        spellCheck
        aria-label="Document source text"
      />

      {stats.unsupported.length > 0 && (
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 6,
            padding: '5px 12px',
            background: 'var(--warning-bg)',
            color: 'var(--warning)',
            borderTop: '1px solid var(--border-subtle)',
            fontSize: 11,
          }}
        >
          <AlertTriangle size={12} />
          <span>Fallback glyph notice: {stats.unsupported.slice(0, 8).join(' ')}</span>
        </div>
      )}

      {showSymbolSuggest && (
        <div className="lipi-symbol-bar" role="status" aria-live="polite">
          <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
            <Sigma size={12} />
            <span>
              Symbols detected ({stats.symbols.slice(0, 5).join(' ')}): pair 1 handwriting font + 1 symbol font
            </span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 5, flexWrap: 'wrap' }}>
            {doc.handwriting.useSymbolPairing === false && (
              <button
                type="button"
                className="btn btn-primary btn-sm"
                style={{ height: 24, fontSize: 10.5 }}
                onClick={() => {
                  setSymbolPairing(true, 'GFS Neohellenic Math');
                  showToast('Paired GFS Neohellenic Math (✓ SYMBOL)', 'success');
                }}
              >
                Pair + GFS Math
              </button>
            )}
            <button
              type="button"
              className="btn btn-sm"
              style={{ height: 24, fontSize: 10.5 }}
              onClick={async () => {
                await ensureFontLoaded('Kalam');
                selectFont('Kalam', false, '300');
                showToast('Switched to Kalam Light (✓ MATH)', 'success');
              }}
            >
              Kalam Light ✓ MATH
            </button>
            <button
              type="button"
              className="btn btn-sm"
              style={{ height: 24, fontSize: 10.5 }}
              onClick={async () => {
                await ensureFontLoaded('Mathilde');
                selectFont('Mathilde', true, '400');
                showToast('Switched to Mathilde (✓ MATH)', 'success');
              }}
            >
              Mathilde
            </button>
            <button
              type="button"
              className="btn btn-ghost btn-icon"
              style={{ width: 22, height: 22 }}
              aria-label="Dismiss symbol suggestion"
              onClick={() => setSymDismissed(true)}
            >
              <X size={12} />
            </button>
          </div>
        </div>
      )}

      <div className="lipi-editor-footer">
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <span>{stats.chars} chars · {stats.words} words</span>
          <button type="button" className="btn btn-ghost btn-sm" onClick={undo} disabled={past.length === 0} aria-label="Undo edit">
            <Undo2 size={13} /> Undo
          </button>
          <button type="button" className="btn btn-ghost btn-sm" onClick={redo} disabled={future.length === 0} aria-label="Redo edit">
            <Redo2 size={13} /> Redo
          </button>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
          <button type="button" className="btn btn-sm" onClick={() => openPanel('packages')}>
            <Package size={13} />
            <span>Packages</span>
          </button>
          <button
            type="button"
            className="btn btn-sm"
            onClick={() => setActiveModal('aiguide')}
            data-action="downloadSkill"
          >
            <Sparkles size={13} />
            <span>AI Guide</span>
          </button>
          <button
            type="button"
            className="btn btn-primary btn-sm"
            onClick={() => {
              onGeneratePreview();
              if (window.innerWidth < 1024) setMobileTab('preview');
            }}
          >
            <Play size={12} />
            <span>Generate Preview</span>
          </button>
        </div>
      </div>
    </section>
  );
};
