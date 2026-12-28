import React, { useMemo, useState } from 'react';
import { X, Download, AlertTriangle, FileText, FolderArchive, Image as ImageIcon } from 'lucide-react';
import { useLipiStore } from '../../store/useLipiStore';
import { checkMemoryWarning, getPhysicalMm, runExport } from '../../engines/export-engine';
import { computeExportPixels } from '../../engines/paper-engine/presets.js';

interface ExportModalProps {
  canvasesRef: React.MutableRefObject<HTMLCanvasElement[]>;
}

export const ExportModal: React.FC<ExportModalProps> = ({ canvasesRef }) => {
  const { activeModal, setActiveModal, document: doc, activePageIndex, renderedPageCount, showToast } = useLipiStore();
  const [format, setFormat] = useState<'pdf' | 'png' | 'jpg' | 'zip' | 'json' | 'svg'>('pdf');
  const [pdfMode, setPdfMode] = useState<'realistic' | 'printable'>('realistic');
  const [zipImageFormat, setZipImageFormat] = useState<'png' | 'jpg'>('png');
  const [dpi, setDpi] = useState<150 | 300 | 600>(300);
  const [pageScope, setPageScope] = useState<'all' | 'current'>('all');
  const [selectedPageIdx, setSelectedPageIdx] = useState<number>(activePageIndex);
  const [busy, setBusy] = useState(false);

  const totalPages = Math.max(1, renderedPageCount);
  const clampedSingleIdx = Math.min(Math.max(0, selectedPageIdx), totalPages - 1);

  const dims = useMemo(() => {
    const { widthMm, heightMm } = getPhysicalMm(doc.paper.sizeId, doc.paper.orientation, doc.paper.customWidthMm, doc.paper.customHeightMm);
    return { widthMm, heightMm, ...computeExportPixels(widthMm, heightMm, dpi) };
  }, [doc.paper, dpi]);

  const warning = useMemo(() => {
    if (format === 'json' || format === 'svg') return null;
    const count = pageScope === 'current' || format === 'png' || format === 'jpg' ? 1 : totalPages;
    return checkMemoryWarning(dims.widthMm, dims.heightMm, dpi, count);
  }, [dims, dpi, format, pageScope, totalPages]);

  if (activeModal !== 'export') return null;

  const activeDiagram = doc.objects.find((o) => o.type === 'diagram' && o.diagram)?.diagram;

  const handleExport = async () => {
    setBusy(true);
    try {
      const all = canvasesRef.current || [];
      const isSingle = pageScope === 'current' || format === 'png' || format === 'jpg';
      const targets = isSingle
        ? (all[clampedSingleIdx] ? [all[clampedSingleIdx]] : all.slice(0, 1))
        : all;

      const jpgQ = Math.max(0.45, Math.min(0.95, 0.94 - Number(doc.paperEffects.jpegCompression || 0) * 0.45));
      const res = await runExport(
        targets,
        {
          format,
          zipImageFormat,
          pdfMode,
          dpi,
          quality: jpgQ,
          pageScope: isSingle ? 'current' : 'all',
          pageNumber: isSingle ? clampedSingleIdx + 1 : undefined,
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

  const buttonLabel =
    format === 'zip'
      ? `Export Images ZIP (${zipImageFormat.toUpperCase()})`
      : format === 'pdf'
        ? 'Export PDF'
        : `Export ${format.toUpperCase()}`;

  return (
    <div className="lipi-modal-backdrop" onClick={() => setActiveModal(null)} role="dialog" aria-modal="true" aria-label="Export document">
      <div className="lipi-modal" style={{ width: 'min(560px, 100%)' }} onClick={(e) => e.stopPropagation()}>
        <div className="lipi-modal-head">
          <h2 className="lipi-modal-title">Export Document</h2>
          <button type="button" className="btn btn-ghost btn-icon" onClick={() => setActiveModal(null)} aria-label="Close"><X size={16} /></button>
        </div>

        <div className="lipi-modal-body">
          {/* Quick Export Modes */}
          <div className="field">
            <span className="field-label">Quick Export Mode</span>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: 6 }}>
              <button
                type="button"
                className={`list-card ${format === 'pdf' && pageScope === 'all' ? 'active' : ''}`}
                style={{ padding: '8px 10px' }}
                onClick={() => { setFormat('pdf'); setPageScope('all'); }}
              >
                <span style={{ display: 'flex', alignItems: 'center', gap: 6, fontWeight: 600, fontSize: 12 }}>
                  <FileText size={13} /> All Pages → PDF
                </span>
                <span style={{ fontSize: 10.5, color: 'var(--text-muted)' }}>Single multi-page .pdf (not in ZIP)</span>
              </button>

              <button
                type="button"
                className={`list-card ${format === 'zip' ? 'active' : ''}`}
                style={{ padding: '8px 10px' }}
                onClick={() => { setFormat('zip'); setPageScope('all'); }}
              >
                <span style={{ display: 'flex', alignItems: 'center', gap: 6, fontWeight: 600, fontSize: 12 }}>
                  <FolderArchive size={13} /> All Pages → Image ZIP
                </span>
                <span style={{ fontSize: 10.5, color: 'var(--text-muted)' }}>PNG/JPG images only (no PDF inside)</span>
              </button>

              <button
                type="button"
                className={`list-card ${format === 'pdf' && pageScope === 'current' ? 'active' : ''}`}
                style={{ padding: '8px 10px' }}
                onClick={() => { setFormat('pdf'); setPageScope('current'); setSelectedPageIdx(activePageIndex); }}
              >
                <span style={{ display: 'flex', alignItems: 'center', gap: 6, fontWeight: 600, fontSize: 12 }}>
                  <FileText size={13} /> Single Page → PDF
                </span>
                <span style={{ fontSize: 10.5, color: 'var(--text-muted)' }}>One standalone .pdf page</span>
              </button>

              <button
                type="button"
                className={`list-card ${(format === 'png' || format === 'jpg') ? 'active' : ''}`}
                style={{ padding: '8px 10px' }}
                onClick={() => {
                  if (format !== 'png' && format !== 'jpg') setFormat('png');
                  setPageScope('current');
                  setSelectedPageIdx(activePageIndex);
                }}
              >
                <span style={{ display: 'flex', alignItems: 'center', gap: 6, fontWeight: 600, fontSize: 12 }}>
                  <ImageIcon size={13} /> Single Page → Image
                </span>
                <span style={{ fontSize: 10.5, color: 'var(--text-muted)' }}>One standalone .png or .jpg</span>
              </button>
            </div>
          </div>

          <div className="field">
            <span className="field-label">Other Formats</span>
            <div className="chip-grid">
              <button
                type="button"
                className={`chip ${format === 'json' ? 'active' : ''}`}
                onClick={() => setFormat('json')}
              >
                Project JSON
              </button>
              <button
                type="button"
                className={`chip ${format === 'svg' ? 'active' : ''}`}
                disabled={!activeDiagram}
                onClick={() => setFormat('svg')}
              >
                Diagram SVG
              </button>
            </div>
            {!activeDiagram && (
              <span style={{ fontSize: 10.5, color: 'var(--text-muted)' }}>Add a JSON diagram object to enable SVG vector export.</span>
            )}
          </div>

          {/* PDF Export Mode (Realistic Photo vs Clean Printable) */}
          {format === 'pdf' && (
            <div className="field">
              <span className="field-label">PDF Output Mode (Always exact {dims.widthMm} × {dims.heightMm} mm)</span>
              <div className="chip-grid">
                <button
                  type="button"
                  className={`chip ${pdfMode === 'realistic' ? 'active' : ''}`}
                  onClick={() => setPdfMode('realistic')}
                >
                  Realistic Photo PDF
                </button>
                <button
                  type="button"
                  className={`chip ${pdfMode === 'printable' ? 'active' : ''}`}
                  onClick={() => setPdfMode('printable')}
                >
                  Clean Printable PDF
                </button>
              </div>
              <span style={{ fontSize: 10.5, color: 'var(--text-muted)' }}>
                {pdfMode === 'realistic'
                  ? 'Includes background, placement, folds, shadows, lighting & camera effects inside exact A4.'
                  : 'Full 100% A4 notebook paper with zero background or photographic distortion — ready to print.'}
              </span>
            </div>
          )}

          {/* Image Format Selector (for ZIP and Single Image) */}
          {(format === 'zip' || format === 'png' || format === 'jpg') && (
            <div className="field">
              <span className="field-label">{format === 'zip' ? 'Image format inside ZIP' : 'Image format'}</span>
              <div className="chip-grid">
                <button
                  type="button"
                  className={`chip ${(format === 'zip' ? zipImageFormat === 'png' : format === 'png') ? 'active' : ''}`}
                  onClick={() => { if (format === 'zip') setZipImageFormat('png'); else setFormat('png'); }}
                >
                  PNG (lossless)
                </button>
                <button
                  type="button"
                  className={`chip ${(format === 'zip' ? zipImageFormat === 'jpg' : format === 'jpg') ? 'active' : ''}`}
                  onClick={() => { if (format === 'zip') setZipImageFormat('jpg'); else setFormat('jpg'); }}
                >
                  JPG (smaller)
                </button>
              </div>
            </div>
          )}

          {/* Single Page Selector */}
          {(pageScope === 'current' || format === 'png' || format === 'jpg') && format !== 'json' && format !== 'svg' && (
            <div className="field">
              <label className="field-label" htmlFor="lipiExportPageSelect">Page to export</label>
              <select
                id="lipiExportPageSelect"
                className="select"
                value={clampedSingleIdx}
                onChange={(e) => setSelectedPageIdx(Number(e.target.value))}
              >
                {Array.from({ length: totalPages }, (_, i) => (
                  <option key={i} value={i}>
                    Page {i + 1} of {totalPages}{i === activePageIndex ? ' (current)' : ''}
                  </option>
                ))}
              </select>
            </div>
          )}

          {format !== 'json' && format !== 'svg' && (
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
          )}

          {warning && (
            <div style={{ display: 'flex', gap: 8, padding: 10, borderRadius: 6, background: 'var(--warning-bg)', color: 'var(--warning)', fontSize: 11.5 }}>
              <AlertTriangle size={15} style={{ flexShrink: 0 }} />
              <span>{warning}</span>
            </div>
          )}

          <p style={{ fontSize: 11, color: 'var(--text-muted)', margin: 0 }}>
            Exports preserve exact preview ink, seeds, corrections, folds, shadows, night light, and optional surface borders with zero watermarks.
          </p>
        </div>

        <div className="lipi-modal-foot">
          <button type="button" className="btn" onClick={() => setActiveModal(null)}>Cancel</button>
          <button type="button" className="btn btn-primary" disabled={busy} onClick={handleExport}>
            <Download size={14} />
            <span>{busy ? 'Exporting…' : buttonLabel}</span>
          </button>
        </div>
      </div>
    </div>
  );
};
