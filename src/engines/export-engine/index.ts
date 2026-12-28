/**
 * Lipi High-Quality Export Engine
 * Supports PDF (pdf-lib, exact physical mm dimensions & metadata), PNG/JPG at genuine 150/300/600 DPI,
 * Multi-page Image ZIP (fflate), SVG diagram export, and editable Lipi Project JSON.
 */

import { PDFDocument } from 'pdf-lib';
import { zipSync } from 'fflate';
import { computeExportPixels, PHYSICAL_PAGE_SIZES } from '../paper-engine/presets.js';
import type { LipiDocument } from '../../schemas/documentSchema';
import { exportDiagramToSvg } from '../diagram-engine/jsonRenderer';
import type { LipiDiagram } from '../../schemas/diagramSchema';

export interface ExportOptions {
  format: 'pdf' | 'png' | 'jpg' | 'zip' | 'json' | 'svg';
  zipImageFormat?: 'png' | 'jpg';
  dpi: 150 | 300 | 600;
  pageScope: 'all' | 'current' | 'selected';
  selectedPages?: number[];
  pageNumber?: number; // 1-indexed page number for single-page filename clarity
  quality?: number; // JPEG 0.1-1.0
  title?: string;
  pageSizeId?: string;
  orientation?: 'portrait' | 'landscape';
  customWidthMm?: number;
  customHeightMm?: number;
}

export function getPhysicalMm(sizeId = 'a4', orientation: 'portrait' | 'landscape' = 'portrait', customW?: number, customH?: number) {
  const base = (PHYSICAL_PAGE_SIZES as Record<string, { widthMm: number; heightMm: number }>)[sizeId] || PHYSICAL_PAGE_SIZES.a4;
  let w = sizeId === 'custom' && customW ? customW : base.widthMm;
  let h = sizeId === 'custom' && customH ? customH : base.heightMm;
  if (sizeId === 'a3-landscape') {
    return { widthMm: 420, heightMm: 297 };
  }
  if (orientation === 'landscape' && w < h) [w, h] = [h, w];
  if (orientation === 'portrait' && w > h) [w, h] = [h, w];
  return { widthMm: w, heightMm: h };
}

export function checkMemoryWarning(widthMm: number, heightMm: number, dpi: number, pageCount: number): string | null {
  const { widthPx, heightPx, megapixels, estimatedBytesRgba } = computeExportPixels(widthMm, heightMm, dpi);
  const mb = (estimatedBytesRgba / (1024 * 1024)).toFixed(0);
  if (megapixels > 32 || widthPx > 8000 || heightPx > 8000) {
    return `Each page will render at ${widthPx}×${heightPx} px (${megapixels} MP, ~${mb} MB uncompressed) × ${pageCount} page(s). High DPI exports may exhaust memory on mobile devices.`;
  }
  return null;
}

function triggerDownload(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 5000);
}

function safeSlug(title: string) {
  return (title || 'lipi-document').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 60) || 'lipi-document';
}

function scaleCanvasToDpi(sourceCanvas: HTMLCanvasElement, targetW: number, targetH: number, fillBg?: string): HTMLCanvasElement {
  const out = document.createElement('canvas');
  out.width = targetW;
  out.height = targetH;
  const ctx = out.getContext('2d');
  if (!ctx) return sourceCanvas;
  if (fillBg) {
    ctx.fillStyle = fillBg;
    ctx.fillRect(0, 0, targetW, targetH);
  }
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(sourceCanvas, 0, 0, targetW, targetH);
  return out;
}

function canvasToUint8(canvas: HTMLCanvasElement, mime: 'image/png' | 'image/jpeg', quality = 0.94): Promise<Uint8Array> {
  return new Promise((resolve, reject) => {
    canvas.toBlob((blob) => {
      if (!blob) return reject(new Error('Failed to encode canvas image.'));
      blob.arrayBuffer().then((buf) => resolve(new Uint8Array(buf))).catch(reject);
    }, mime, quality);
  });
}

export async function exportPagesToPdfBlob(
  canvases: HTMLCanvasElement[],
  opts: { title?: string; widthMm: number; heightMm: number; dpi?: number }
): Promise<Uint8Array> {
  const pdf = await PDFDocument.create();
  pdf.setTitle(opts.title || 'Lipi Handwritten Document');
  pdf.setCreator('Lipi — Human Handwriting Studio');
  pdf.setProducer('Lipi (pdf-lib)');
  pdf.setCreationDate(new Date());

  // Exact mm → PDF points (1 inch = 25.4 mm = 72 pt)
  const ptW = (opts.widthMm / 25.4) * 72;
  const ptH = (opts.heightMm / 25.4) * 72;

  for (const cv of canvases) {
    const imgBytes = await canvasToUint8(cv, 'image/jpeg', 0.93);
    const img = await pdf.embedJpg(imgBytes);
    const page = pdf.addPage([ptW, ptH]);
    page.drawImage(img, { x: 0, y: 0, width: ptW, height: ptH });
  }
  return pdf.save();
}

export async function runExport(
  canvases: HTMLCanvasElement[],
  options: ExportOptions,
  doc?: LipiDocument,
  activeDiagram?: LipiDiagram
): Promise<{ filename: string; bytes: number }> {
  const baseName = safeSlug(options.title || doc?.title || 'lipi-notebook');

  if (options.format === 'json' && doc) {
    const str = JSON.stringify(doc, null, 2);
    const blob = new Blob([str], { type: 'application/json;charset=utf-8' });
    const filename = `${baseName}.lipi.json`;
    triggerDownload(blob, filename);
    return { filename, bytes: blob.size };
  }

  if (options.format === 'svg' && activeDiagram) {
    const svg = exportDiagramToSvg(activeDiagram);
    const blob = new Blob([svg], { type: 'image/svg+xml;charset=utf-8' });
    const filename = `${safeSlug(activeDiagram.title || baseName)}.svg`;
    triggerDownload(blob, filename);
    return { filename, bytes: blob.size };
  }

  if (!canvases.length) throw new Error('No rendered pages available to export.');
  const { widthMm, heightMm } = getPhysicalMm(
    options.pageSizeId || doc?.paper.sizeId || 'a4',
    options.orientation || doc?.paper.orientation || 'portrait',
    options.customWidthMm,
    options.customHeightMm
  );
  const dims = computeExportPixels(widthMm, heightMm, options.dpi || 300);

  if (options.format === 'pdf') {
    // Preserve exact canvas aspect ratio (including optional Indian Bed / table border frame!)
    const first = canvases[0];
    const ratioH = first.height / Math.max(1, first.width);
    const pdfWidthMm = widthMm;
    const pdfHeightMm = Math.round(pdfWidthMm * ratioH * 10) / 10;
    const scaled = canvases.map((c) => {
      const targetW = Math.min(dims.widthPx, 4200);
      const targetH = Math.round(targetW * (c.height / Math.max(1, c.width)));
      const ratio = targetW / Math.max(1, c.width);
      return ratio > 1.05 ? scaleCanvasToDpi(c, targetW, targetH, '#ffffff') : c;
    });
    const pdfBytes = await exportPagesToPdfBlob(scaled, { title: options.title || doc?.title, widthMm: pdfWidthMm, heightMm: pdfHeightMm, dpi: options.dpi });
    const blob = new Blob([pdfBytes as BlobPart], { type: 'application/pdf' });
    const filename =
      scaled.length === 1 && options.pageScope === 'current' && options.pageNumber
        ? `${baseName}_page-${options.pageNumber}.pdf`
        : `${baseName}_${scaled.length}p.pdf`;
    triggerDownload(blob, filename);
    return { filename, bytes: blob.size };
  }

  if (options.format === 'png' || options.format === 'jpg') {
    const cv = canvases[0];
    const targetW = dims.widthPx;
    const targetH = Math.round(targetW * (cv.height / Math.max(1, cv.width)));
    const scaled = scaleCanvasToDpi(cv, targetW, targetH, options.format === 'jpg' ? '#ffffff' : undefined);
    const mime = options.format === 'jpg' ? 'image/jpeg' : 'image/png';
    const bytes = await canvasToUint8(scaled, mime, options.quality ?? 0.94);
    const blob = new Blob([bytes as BlobPart], { type: mime });
    const pgTag = options.pageNumber ? `_page-${options.pageNumber}` : '';
    const filename = `${baseName}${pgTag}_${options.dpi}dpi.${options.format}`;
    triggerDownload(blob, filename);
    return { filename, bytes: blob.size };
  }

  if (options.format === 'zip') {
    // Strictly images ONLY in ZIP — PDF is always exported separately, never inside ZIP.
    const imgFmt = options.zipImageFormat === 'jpg' ? 'jpg' : 'png';
    const mime = imgFmt === 'jpg' ? 'image/jpeg' : 'image/png';
    const files: Record<string, Uint8Array> = {};
    for (let i = 0; i < canvases.length; i++) {
      const cv = canvases[i];
      const targetW = dims.widthPx;
      const targetH = Math.round(targetW * (cv.height / Math.max(1, cv.width)));
      const scaled = scaleCanvasToDpi(cv, targetW, targetH, imgFmt === 'jpg' ? '#ffffff' : undefined);
      files[`page-${String(i + 1).padStart(2, '0')}.${imgFmt}`] = await canvasToUint8(scaled, mime, options.quality ?? 0.94);
    }
    const zipped = zipSync(files, { level: 3 });
    const blob = new Blob([zipped as BlobPart], { type: 'application/zip' });
    const filename = `${baseName}_${canvases.length}pages_${imgFmt}_${options.dpi}dpi.zip`;
    triggerDownload(blob, filename);
    return { filename, bytes: blob.size };
  }

  throw new Error(`Unsupported export format: ${options.format}`);
}
