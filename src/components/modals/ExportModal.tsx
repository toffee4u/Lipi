import React, { useMemo, useState } from 'react';
import { X, Download, AlertTriangle } from 'lucide-react';
import { useLipiStore } from '../../store/useLipiStore';
import { checkMemoryWarning, getPhysicalMm, runExport } from '../../engines/export-engine';
import { computeExportPixels } from '../../engines/paper-engine/presets.js';

interface ExportModalProps {
  canvasesRef: React.MutableRefObject<HTMLCanvasElement[]>;
}

export const ExportModal: React.FC<ExportModalProps> = ({ canvasesRef }) => {
  const { activeModal, setActiveModal, document: doc, activePageIndex, renderedPageCount, showToast } = useLipiStore();
  const [format, setFormat] = useState<'pdf' | 'png' | 'jpg' | 'zip' | 'json' | 'svg'>('pdf');
  const [dpi, setDpi] = useState<150 | 300 | 600>(300);
  const [pageScope, setPageScope] = useState<'all' | 'current'>('all');
  const [busy, setBusy] = useState(false);

  const dims = useMemo(() => {
    const { widthMm, heightMm } = getPhysicalMm(doc.paper.sizeId, doc.paper.orientation, doc.paper.customWidthMm, doc.paper.customHeightMm);
    return { widthMm, heightMm, ...computeExportPixels(widthMm, heightMm, dpi) };
  }, [doc.paper, dpi]);

  const warning = useMemo(() => {
    if (format === 'json' || format === 'svg') return null;
    const count = pageScope === 'current' || format === 'png' || format === 'jpg' ? 1 : renderedPageCount;
    return checkMemoryWarning(dims.widthMm, dims.heightMm, dpi, count);
  }, [dims, dpi, format, pageScope, renderedPageCount]);

  if (activeModal !== 'export') return null;

  const activeDiagram = doc.objects.find((o) => o.type === 'diagram' && o.diagram)?.diagram;

  const handleExport = async () => {
    setBusy(true);
    try {
      const all = canvasesRef.current || [];
      const targets = pageScope === 'current' || format === 'png' || format === 'jpg'
        ? (all[activePageIndex] ? [all[activePageIndex]] : all.slice(0, 1))
        : all;

      const res = await runExport(
        targets,
        {
          format,
          dpi,
          pageScope,
          title: doc.title,
          pageSizeId: doc.paper.sizeId,
          orientation: doc.paper.orientation,
          customWidthMm: doc.paper.customWidthMm,
          customHeightMm: doc.paper.customHeightMm,
        },
        doc,
        activeDiagram
      );
      showToast(`Exported ${res.filename} (${(res.bytes / 1024).toFixed(0)} KB)`, 'success');
      setActiveModal(null);
    } catch (err) {
      showToast((err as Error).message, 'error');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="lipi-modal-backdrop" onClick={() => setActiveModal(null)} role="dialog" aria-modal="true" aria-label="Export document">
      <div className="lipi-modal" style={{ width: 'min(520px, 100%)' }} onClick={(e) => e.stopPropagation()}>
        <div className="lipi-modal-head">
          <h2 className="lipi-modal-title">Export Document</h2>
          <button type="button" className="btn btn-ghost btn-icon" onClick={() => setActiveModal(null)} aria-label="Close"><X size={16} /></button>
        </div>

        <div className="lipi-modal-body">
          <div className="field">
            <span className="field-label">Format</span>
            <div className="chip-grid">
              {([
                { id: 'pdf', label: 'PDF' },
                { id: 'png', label: 'PNG' },
                { id: 'jpg', label: 'JPG' },
                { id: 'zip', label: 'Pages ZIP' },
                { id: 'json', label: 'Lipi Project JSON' },
                { id: 'svg', label: 'Diagram SVG' },
              ] as const).map((f) => (
                <button
                  key={f.id}
                  type="button"
                  className={`chip ${format === f.id ? 'active' : ''}`}
                  disabled={f.id === 'svg' && !activeDiagram}
                  onClick={() => setFormat(f.id)}
                >
                  {f.label}
                </button>
              ))}
            </div>
            {format === 'svg' && !activeDiagram && (
              <span style={{ fontSize: 11, color: 'var(--text-muted)' }}>Add a JSON diagram object to export SVG vector markup.</span>
            )}
          </div>

          {format !== 'json' && format !== 'svg' && (
            <>
              <div className="field">
                <span className="field-label">Resolution (exact physical output size)</span>
                <div className="chip-grid">
                  {([150, 300, 600] as const).map((d) => (
                    <button key={d} type="button" className={`chip ${dpi === d ? 'active' : ''}`} onClick={() => setDpi(d)}>
                      {d} DPI
                    </button>
                  ))}
                </div>
                <span style={{ fontSize: 11.5, color: 'var(--text-muted)', fontFamily: 'var(--font-mono)' }}>
                  {dims.widthPx} × {dims.heightPx} px ({dims.widthMm} × {dims.heightMm} mm · {dims.megapixels} MP)
                </span>
              </div>

              {(format === 'pdf' || format === 'zip') && (
                <div className="field">
                  <span className="field-label">Pages</span>
                  <div className="chip-grid">
                    <button type="button" className={`chip ${pageScope === 'all' ? 'active' : ''}`} onClick={() => setPageScope('all')}>
                      All pages ({renderedPageCount})
                    </button>
                    <button type="button" className={`chip ${pageScope === 'current' ? 'active' : ''}`} onClick={() => setPageScope('current')}>
                      Current page ({activePageIndex + 1})
                    </button>
                  </div>
                </div>
              )}
            </>
          )}

          {warning && (
            <div style={{ display: 'flex', gap: 8, padding: 10, borderRadius: 6, background: 'var(--warning-bg)', color: 'var(--warning)', fontSize: 11.5 }}>
              <AlertTriangle size={15} style={{ flexShrink: 0 }} />
              <span>{warning}</span>
            </div>
          )}

          <p style={{ fontSize: 11, color: 'var(--text-muted)', margin: 0 }}>
            Exports preserve exact preview ink, seeds, corrections, paper effects, and layer ordering with no watermarks.
          </p>
        </div>

        <div className="lipi-modal-foot">
          <button type="button" className="btn" onClick={() => setActiveModal(null)}>Cancel</button>
          <button type="button" className="btn btn-primary" disabled={busy} onClick={handleExport}>
            <Download size={14} />
            <span>{busy ? 'Exporting…' : `Export ${format.toUpperCase()}`}</span>
          </button>
        </div>
      </div>
    </div>
  );
};
