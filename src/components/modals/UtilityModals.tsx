import React, { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import { useLipiStore } from '../../store/useLipiStore';

interface UtilityModalsProps {
  canvasesRef: React.MutableRefObject<HTMLCanvasElement[]>;
}

export const UtilityModals: React.FC<UtilityModalsProps> = ({ canvasesRef }) => {
  const { activeModal, setActiveModal, document: doc, setSource, showToast } = useLipiStore();
  const [findStr, setFindStr] = useState('');
  const [replaceStr, setReplaceStr] = useState('');
  const [fsUrls, setFsUrls] = useState<string[]>([]);

  useEffect(() => {
    if (activeModal === 'fullscreenPreview') {
      const urls = (canvasesRef.current || []).map((c) => {
        try { return c.toDataURL('image/png'); } catch { return ''; }
      }).filter(Boolean);
      setFsUrls(urls);
    }
  }, [activeModal, canvasesRef]);

  if (activeModal === 'find') {
    const count = findStr ? doc.source.split(findStr).length - 1 : 0;
    return (
      <div className="lipi-modal-backdrop" onClick={() => setActiveModal(null)} role="dialog" aria-modal="true" aria-label="Find and Replace">
        <div className="lipi-modal" style={{ width: 'min(440px, 100%)' }} onClick={(e) => e.stopPropagation()}>
          <div className="lipi-modal-head">
            <h2 className="lipi-modal-title">Find & Replace</h2>
            <button type="button" className="btn btn-ghost btn-icon" onClick={() => setActiveModal(null)} aria-label="Close"><X size={16} /></button>
          </div>
          <div className="lipi-modal-body">
            <div className="field">
              <span className="field-label">Find ({count} match{count === 1 ? '' : 'es'})</span>
              <input className="input" value={findStr} onChange={(e) => setFindStr(e.target.value)} autoFocus />
            </div>
            <div className="field">
              <span className="field-label">Replace with</span>
              <input className="input" value={replaceStr} onChange={(e) => setReplaceStr(e.target.value)} />
            </div>
          </div>
          <div className="lipi-modal-foot">
            <button type="button" className="btn" onClick={() => setActiveModal(null)}>Close</button>
            <button
              type="button"
              className="btn btn-primary"
              disabled={!findStr || count === 0}
              onClick={() => {
                setSource(doc.source.split(findStr).join(replaceStr));
                showToast(`Replaced ${count} occurrence(s).`, 'success');
              }}
            >
              Replace All
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (activeModal === 'fullscreenPreview') {
    return (
      <div className="lipi-modal-backdrop" style={{ padding: 0 }} onClick={() => setActiveModal(null)} role="dialog" aria-modal="true" aria-label="Fullscreen Preview">
        <div style={{ display: 'flex', flexDirection: 'column', width: '100%', height: '100%', background: 'var(--bg-canvas-well)' }} onClick={(e) => e.stopPropagation()}>
          <div className="lipi-modal-head" style={{ background: 'var(--bg-secondary)' }}>
            <h2 className="lipi-modal-title">{doc.title} — {fsUrls.length} Page(s)</h2>
            <button type="button" className="btn btn-sm" onClick={() => setActiveModal(null)}><X size={14} /> Close</button>
          </div>
          <div style={{ flex: 1, overflowY: 'auto', padding: 20, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 20 }}>
            {fsUrls.map((src, i) => (
              <div key={i} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6, width: '100%' }}>
                <span style={{ fontSize: 11, color: 'var(--text-muted)' }}>Page {i + 1} of {fsUrls.length}</span>
                <img src={src} alt={`Page ${i + 1}`} style={{ maxWidth: 'min(920px, 100%)', height: 'auto', borderRadius: 3, boxShadow: 'var(--sheet-shadow)' }} />
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (activeModal === 'shortcuts') {
    const shortcuts = [
      ['Ctrl / Cmd + K', 'Open Command Palette'],
      ['Ctrl / Cmd + S', 'Save Project Locally'],
      ['Ctrl / Cmd + Z', 'Undo'],
      ['Ctrl / Cmd + Shift + Z', 'Redo'],
      ['Ctrl / Cmd + C / V', 'Copy / Paste Canvas Object'],
      ['Ctrl / Cmd + D', 'Duplicate Selected Object'],
      ['Delete / Backspace', 'Delete Selected Object'],
      ['Arrow Keys', 'Nudge Selected Object (Shift = 10px)'],
      ['Escape', 'Clear Selection / Close Dialog'],
    ];
    return (
      <div className="lipi-modal-backdrop" onClick={() => setActiveModal(null)} role="dialog" aria-modal="true" aria-label="Keyboard Shortcuts">
        <div className="lipi-modal" style={{ width: 'min(480px, 100%)' }} onClick={(e) => e.stopPropagation()}>
          <div className="lipi-modal-head">
            <h2 className="lipi-modal-title">Keyboard Shortcuts</h2>
            <button type="button" className="btn btn-ghost btn-icon" onClick={() => setActiveModal(null)} aria-label="Close"><X size={16} /></button>
          </div>
          <div className="lipi-modal-body">
            {shortcuts.map(([k, desc]) => (
              <div key={k} className="field-row" style={{ padding: '6px 0', borderBottom: '1px solid var(--border-subtle)' }}>
                <span style={{ fontSize: 12.5 }}>{desc}</span>
                <span className="kbd-hint">{k}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return null;
};
