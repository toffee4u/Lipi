import React, { useMemo, useRef, useState } from 'react';
import {
  FileUp,
  Undo2,
  Redo2,
  ListFilter,
  Maximize2,
  Minimize2,
  Heading,
  Strikethrough,
  Sigma,
  SplitSquareHorizontal,
  Sparkles,
  Eye,
  AlertTriangle,
  X,
} from './icons';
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
    stageObject,
    showToast,
    setMobileTab,
  } = useLipiStore();

  const fileRef = useRef<HTMLInputElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const [expanded, setExpanded] = useState(false);
  const [symDismissed, setSymDismissed] = useState(false);
  const [mobileToolsOpen, setMobileToolsOpen] = useState(false);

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
        showToast(`Loaded document "${res.filename}"`, 'success');
      } else if (res.kind === 'diagram-json') {
        stageObject({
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
      } else if (res.kind === 'svg') {
        const inline = `[DIAGRAM: svg | ${res.svg.replace(/\r?\n/g, ' ')}]`;
        insertAtCaret(`\n\n${inline}\n`);
        showToast(`Imported sanitized SVG "${res.filename}"`, res.warnings.length ? 'warning' : 'success');
      } else if (res.kind === 'image') {
        const maxW = 360;
        const scale = Math.min(1, maxW / Math.max(1, res.width));
        stageObject({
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
      }
    } catch (err) {
      showToast((err as Error).message, 'error');
    }
  };

  const openPanel = (section: 'mathematics' | 'diagrams') => {
    if (window.innerWidth < 1024) setMobileSheet(section);
    else {
      setActiveNav(section);
      setRightPanelOpen(true);
    }
  };

  return (
    <div
      className={`lipi-write-shell ${expanded ? 'expanded' : ''}`}
      style={expanded ? { position: 'fixed', inset: 10, zIndex: 70 } : style}
    >
      <input
        ref={fileRef}
        type="file"
        accept=".txt,.md,.markdown,.sf,.json,.svg,.png,.jpg,.jpeg,.webp,.docx,.pdf"
        onChange={handleImport}
        style={{ display: 'none' }}
      />

      {/* Primary Botanical Editorial Writing Surface */}
      <section className="lipi-card lipi-editor-card" aria-label="Source text editor">
        {/* Heading with circular litchi-leaf botanical writing emblem */}
        <div className="lipi-card-header lipi-writing-head">
          <div className="lipi-writing-title-group">
            <svg className="lipi-writing-emblem" viewBox="0 0 40 40" fill="none" aria-hidden="true">
              <circle cx="20" cy="20" r="17" fill="var(--botanical)" fillOpacity="0.16" stroke="var(--botanical)" strokeOpacity="0.48" strokeWidth="1.1" />
              <path d="M8 26 C11 32, 18 35, 26 33" stroke="var(--botanical)" strokeWidth="1.15" strokeLinecap="round" />
              <path d="M11 29 C9 26, 11 22, 15 23 C14 27, 13 29, 11 29 Z" fill="var(--botanical)" fillOpacity="0.52" />
              <circle cx="29" cy="31" r="2.1" fill="var(--litchi)" fillOpacity="0.82" />
              <path d="M16.5 23.5 L24.5 15.5 L26.5 17.5 L18.5 25.5 L15.5 26.5 Z" stroke="var(--text-primary)" strokeWidth="1.35" strokeLinejoin="round" />
              <path d="M22.8 17.2 L24.8 19.2" stroke="var(--text-primary)" strokeWidth="1.15" strokeLinecap="round" />
            </svg>
            <h2 className="lipi-card-title lipi-writing-title">Your writing</h2>
          </div>

          <div className="lipi-writing-head-actions">
            <button
              type="button"
              className={`lipi-icon-pill lipi-customize-btn show-mobile ${mobileToolsOpen ? 'active' : ''}`}
              onClick={() => setMobileToolsOpen((v) => !v)}
              title="Customize & writing tools"
              aria-label="Customize writing tools"
              aria-expanded={mobileToolsOpen}
            >
              <ListFilter size={16} />
            </button>
            <button
              type="button"
              className="btn btn-ghost btn-icon btn-sm"
              onClick={() => setExpanded((v) => !v)}
              title={expanded ? 'Exit fullscreen editor' : 'Expand editor'}
              aria-label={expanded ? 'Exit fullscreen editor' : 'Expand editor'}
            >
              {expanded ? <Minimize2 size={15} /> : <Maximize2 size={15} />}
            </button>
          </div>
        </div>

        {/* Subtle organic wave divider under Your writing heading */}
        <svg className="lipi-wave-divider" viewBox="0 0 360 12" fill="none" preserveAspectRatio="none" aria-hidden="true">
          <path d="M0 7 C52 2, 108 11, 178 6 C248 1, 306 10, 360 5" stroke="var(--border-subtle)" strokeWidth="1.1" />
        </svg>

        {/* Desktop always-visible editorial actions row */}
        <div className="lipi-editorial-actions hide-mobile" role="toolbar" aria-label="Writing actions">
          <button
            type="button"
            className="lipi-text-action"
            onClick={() => fileRef.current?.click()}
            title="Import TXT, MD, DOCX, PDF, JSON, SVG, PNG, or JPG"
          >
            <FileUp size={15} strokeWidth={1.7} />
            <span>Import document</span>
          </button>
          <button
            type="button"
            className="lipi-text-action"
            onClick={() => setActiveModal('find')}
            title="Find and replace"
          >
            <ListFilter size={15} strokeWidth={1.7} />
            <span>Editing tools</span>
          </button>
        </div>

        {/* Mobile collapsible tools drawer — opened via the Customize icon button */}
        {mobileToolsOpen && (
          <div className="lipi-mobile-tools-drawer show-mobile" role="toolbar" aria-label="Mobile writing tools">
            <div className="lipi-mobile-tools-grid">
              <button
                type="button"
                className="lipi-action-pill-mobile"
                onClick={() => {
                  setMobileToolsOpen(false);
                  fileRef.current?.click();
                }}
              >
                <FileUp size={14} strokeWidth={1.7} />
                <span>Import document</span>
              </button>
              <button
                type="button"
                className="lipi-action-pill-mobile"
                onClick={() => {
                  setMobileToolsOpen(false);
                  setActiveModal('find');
                }}
              >
                <ListFilter size={14} strokeWidth={1.7} />
                <span>Editing tools</span>
              </button>
            </div>
            <div className="lipi-mobile-fmt-strip">
              <button type="button" className="lipi-fmt-pill" onClick={() => insertAtCaret('\n# Heading\n')}>
                <Heading size={13} />
                <span>Heading</span>
              </button>
              <button type="button" className="lipi-fmt-pill" onClick={() => insertAtCaret('\n$$ x = y $$\n')}>
                <Sigma size={13} />
                <span>Math</span>
              </button>
              <button type="button" className="lipi-fmt-pill" onClick={() => insertAtCaret(' ~~wrong~~ ')}>
                <Strikethrough size={13} />
                <span>Cut</span>
              </button>
              <button type="button" className="lipi-fmt-pill" onClick={() => insertAtCaret('\n---PAGE---\n')}>
                <SplitSquareHorizontal size={13} />
                <span>Break</span>
              </button>
              <button
                type="button"
                className="lipi-fmt-pill"
                onClick={() => {
                  setMobileToolsOpen(false);
                  openPanel('diagrams');
                }}
              >
                <Sigma size={13} />
                <span>Diagrams</span>
              </button>
            </div>
          </div>
        )}

        {/* Desktop formatting micro-bar */}
        <div className="lipi-editor-toolbar hide-mobile" role="toolbar" aria-label="Text formatting">
          <button type="button" className="btn btn-ghost btn-sm" onClick={() => insertAtCaret('\n# Heading\n')} title="Insert heading">
            <Heading size={13} />
            <span>Heading</span>
          </button>
          <button type="button" className="btn btn-ghost btn-sm" onClick={() => insertAtCaret(' ~~wrong~~ ')} title="Insert hand scratch-out">
            <Strikethrough size={13} />
            <span>Scratch-out</span>
          </button>
          <button type="button" className="btn btn-ghost btn-sm" onClick={() => insertAtCaret('\n---PAGE---\n')} title="Insert manual page break">
            <SplitSquareHorizontal size={13} />
            <span>Page break</span>
          </button>
        </div>

        {/* Recessed deep matte writing pad — the visual hero */}
        <div className="lipi-editor-well">
          <textarea
            ref={textareaRef}
            id="lipiSourceEditor"
            className="lipi-textarea"
            value={doc.source}
            onChange={(e) => setSource(e.target.value)}
            placeholder="Begin writing your notes here…"
            spellCheck
            enterKeyHint="enter"
            aria-label="Document source text"
          />

          {/* Compact mobile action bar INSIDE writing pad: Undo/Redo + AI Guide & Generate Preview icon buttons */}
          <div className="lipi-pad-actions show-mobile">
            <div className="lipi-pad-left">
              <button
                type="button"
                className="lipi-pad-icon-btn"
                onClick={undo}
                disabled={past.length === 0}
                aria-label="Undo edit"
                title="Undo"
              >
                <Undo2 size={15} />
              </button>
              <button
                type="button"
                className="lipi-pad-icon-btn"
                onClick={redo}
                disabled={future.length === 0}
                aria-label="Redo edit"
                title="Redo"
              >
                <Redo2 size={15} />
              </button>
              <span className="lipi-pad-count">{stats.words}w · {stats.chars}c</span>
            </div>

            <div className="lipi-pad-right">
              <button
                type="button"
                className="lipi-pad-icon-btn"
                onClick={() => setActiveModal('aiguide')}
                data-action="downloadSkill"
                aria-label="AI Guide"
                title="AI Guide"
              >
                <Sparkles size={16} />
              </button>
              <button
                type="button"
                className="lipi-pad-icon-btn primary"
                onClick={() => {
                  onGeneratePreview();
                  setMobileTab('preview');
                }}
                aria-label="Generate preview"
                title="Generate preview"
              >
                <Eye size={17} strokeWidth={1.9} />
              </button>
            </div>
          </div>
        </div>

        {stats.unsupported.length > 0 && (
          <div className="lipi-notice-bar warning">
            <AlertTriangle size={12} />
            <span>Fallback glyph notice: {stats.unsupported.slice(0, 8).join(' ')}</span>
          </div>
        )}

        {showSymbolSuggest && (
          <div className="lipi-symbol-bar" role="status" aria-live="polite">
            <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
              <Sigma size={12} />
              <span>Symbols detected ({stats.symbols.slice(0, 5).join(' ')}): pair 1 font + 1 symbol font</span>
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

        {/* Quiet status & undo/redo line (desktop) */}
        <div className="lipi-editor-meta-row hide-mobile">
          <span className="lipi-char-count">
            <span className="lipi-mobile-words">{stats.words} words · </span>
            {stats.chars} chars
          </span>
          <div className="lipi-undo-redo-group">
            <button type="button" className="lipi-text-action muted lipi-touch-btn" onClick={undo} disabled={past.length === 0} aria-label="Undo edit">
              <Undo2 size={14} />
              <span>Undo</span>
            </button>
            <button type="button" className="lipi-text-action muted lipi-touch-btn" onClick={redo} disabled={future.length === 0} aria-label="Redo edit">
              <Redo2 size={14} />
              <span>Redo</span>
            </button>
          </div>
        </div>

        {/* Refined supporting module strip (desktop) */}
        <div className="lipi-support-box hide-mobile">
          <div className="lipi-support-links">
            <button type="button" className="lipi-text-action" onClick={() => openPanel('diagrams')}>
              <Sigma size={14} />
              <span>B.Tech Diagrams</span>
            </button>
            <button
              type="button"
              className="lipi-text-action"
              onClick={() => setActiveModal('aiguide')}
              data-action="downloadSkill"
            >
              <Sparkles size={14} />
              <span>AI Guide</span>
            </button>
            <button
              type="button"
              className="btn btn-primary btn-sm"
              style={{ marginLeft: 'auto' }}
              onClick={onGeneratePreview}
            >
              <Eye size={13} />
              <span>Generate preview</span>
            </button>
          </div>
        </div>
      </section>
    </div>
  );
};
