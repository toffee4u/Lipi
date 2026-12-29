/**
 * Lipi Client-Side Document Importer
 * Supports TXT, Markdown (with optional YAML frontmatter), Lipi Document JSON,
 * Diagram JSON, sanitized SVG, PNG/JPG images, DOCX (via mammoth), and PDF text extraction
 * (via pdfjs-dist, explicitly distinguishing extractable text vs scanned/image-only PDFs).
 */

import { validateDiagramJson, type LipiDiagram } from '../../schemas/diagramSchema';
import { validateDocumentJson, type LipiDocument } from '../../schemas/documentSchema';
import { sanitizeSvg } from '../diagram-engine/svgSanitizer';

function splitFrontmatter(raw: string): {
  hasFrontmatter: boolean;
  meta: Record<string, string>;
  body: string;
  errors: Array<{ message: string }>;
} {
  const m = raw.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/);
  if (!m) return { hasFrontmatter: false, meta: {}, body: raw, errors: [] };
  const meta: Record<string, string> = {};
  for (const line of m[1].split(/\r?\n/)) {
    const idx = line.indexOf(':');
    if (idx > 0) meta[line.slice(0, idx).trim()] = line.slice(idx + 1).trim();
  }
  return { hasFrontmatter: true, meta, body: m[2], errors: [] };
}

export type ImportResult =
  | { kind: 'text'; filename: string; text: string; meta?: Record<string, unknown>; warnings: string[] }
  | { kind: 'document-json'; filename: string; document: Partial<LipiDocument>; warnings: string[] }
  | { kind: 'diagram-json'; filename: string; diagram: LipiDiagram; warnings: string[] }
  | { kind: 'svg'; filename: string; svg: string; warnings: string[] }
  | { kind: 'image'; filename: string; dataUrl: string; width: number; height: number; warnings: string[] };

const MAX_IMPORT_BYTES = 20 * 1024 * 1024; // 20 MB

export async function importDocumentFile(file: File): Promise<ImportResult> {
  if (!file) throw new Error('No file selected.');
  if (file.size > MAX_IMPORT_BYTES) {
    throw new Error(`File "${file.name}" exceeds the 20 MB import limit.`);
  }
  const ext = file.name.split('.').pop()?.toLowerCase() || '';

  // 1. Plain text / Markdown / handwritten note
  if (['txt', 'md', 'markdown', 'sf'].includes(ext)) {
    const raw = await file.text();
    const front = splitFrontmatter(raw);
    return {
      kind: 'text',
      filename: file.name,
      text: front.hasFrontmatter ? front.body : raw,
      meta: front.hasFrontmatter ? front.meta : undefined,
      warnings: front.errors.map((e) => e.message),
    };
  }

  // 2. JSON (Full Document or Diagram)
  if (ext === 'json') {
    const raw = await file.text();
    let parsed: Record<string, unknown>;
    try {
      parsed = JSON.parse(raw);
    } catch (e) {
      throw new Error(`Invalid JSON in "${file.name}": ${(e as Error).message}`);
    }
    if (parsed.type === 'diagram' || Array.isArray(parsed.elements)) {
      const v = validateDiagramJson(parsed);
      if (!v.ok || !v.data) throw new Error(v.errors.join(' '));
      return { kind: 'diagram-json', filename: file.name, diagram: v.data, warnings: v.warnings };
    }
    const v = validateDocumentJson(parsed);
    if (!v.ok || !v.data) throw new Error(v.errors.join(' '));
    return { kind: 'document-json', filename: file.name, document: v.data, warnings: v.warnings };
  }

  // 3. SVG (sanitized strictly)
  if (ext === 'svg') {
    const raw = await file.text();
    const res = sanitizeSvg(raw);
    if (res.blocked) throw new Error(res.warnings.join(' ') || 'SVG could not be safely imported.');
    return { kind: 'svg', filename: file.name, svg: res.svg, warnings: res.warnings };
  }

  // 4. Raster Images (PNG / JPG / WEBP)
  if (['png', 'jpg', 'jpeg', 'webp'].includes(ext)) {
    const dataUrl = await new Promise<string>((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(String(reader.result));
      reader.onerror = () => reject(new Error('Failed to read image file.'));
      reader.readAsDataURL(file);
    });
    const dims = await new Promise<{ width: number; height: number }>((resolve) => {
      const img = new Image();
      img.onload = () => resolve({ width: img.naturalWidth || 320, height: img.naturalHeight || 220 });
      img.onerror = () => resolve({ width: 320, height: 220 });
      img.src = dataUrl;
    });
    return {
      kind: 'image',
      filename: file.name,
      dataUrl,
      width: dims.width,
      height: dims.height,
      warnings: ['Raster images can be positioned, resized, rotated, and layered on the canvas, or traced via Image Tracer.'],
    };
  }

  // 5. DOCX import (lazy-loaded mammoth)
  if (ext === 'docx') {
    const mammoth = await import('mammoth');
    const arrayBuffer = await file.arrayBuffer();
    const res = await mammoth.extractRawText({ arrayBuffer });
    const warnings = (res.messages || []).map((m) => m.message);
    if (!res.value.trim()) {
      warnings.push('DOCX contained no extractable body text.');
    }
    return { kind: 'text', filename: file.name, text: res.value.trim(), warnings };
  }

  // 6. PDF text extraction (lazy-loaded pdfjs-dist)
  if (ext === 'pdf') {
    const pdfjsLib = await import('pdfjs-dist');
    try {
      // Configure worker only when running in browser bundle
      const workerUrl = new URL('pdfjs-dist/build/pdf.worker.min.mjs', import.meta.url).toString();
      pdfjsLib.GlobalWorkerOptions.workerSrc = workerUrl;
    } catch {
      /* fallback */
    }
    const data = new Uint8Array(await file.arrayBuffer());
    const task = pdfjsLib.getDocument({ data, useSystemFonts: true });
    const pdf = await task.promise;
    const warnings: string[] = [];
    const pagesText: string[] = [];
    let totalChars = 0;

    for (let p = 1; p <= Math.min(pdf.numPages, 60); p++) {
      const page = await pdf.getPage(p);
      const content = await page.getTextContent();
      const lines = content.items
        .map((item) => ('str' in item ? item.str : ''))
        .join(' ')
        .replace(/\s+/g, ' ')
        .trim();
      if (lines) {
        totalChars += lines.length;
        pagesText.push(lines);
      }
    }

    if (pdf.numPages > 60) {
      warnings.push(`Imported first 60 of ${pdf.numPages} PDF pages to protect browser memory.`);
    }

    if (totalChars === 0) {
      throw new Error(
        `This PDF ("${file.name}", ${pdf.numPages} page${pdf.numPages === 1 ? '' : 's'}) appears to be scanned or image-only — no extractable text layer was found. Local OCR is not bundled in this release.`
      );
    }

    warnings.push(`Extracted text from ${pdf.numPages} page(s). Complex PDF layouts may need minor formatting cleanup.`);
    return {
      kind: 'text',
      filename: file.name,
      text: pagesText.join('\n\n---PAGE---\n\n'),
      warnings,
    };
  }

  throw new Error(`Unsupported file format ".${ext}". Supported: TXT, MD, JSON, SVG, PNG, JPG, WEBP, DOCX, PDF.`);
}
