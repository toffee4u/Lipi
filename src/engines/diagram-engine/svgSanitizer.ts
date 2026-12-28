/**
 * Lipi SVG Security Sanitizer
 * Uses DOMPurify + explicit element/attribute restrictions to strip scripts, event handlers,
 * foreignObject, javascript: URLs, and external resources before rendering or storing SVGs.
 */

import DOMPurify from 'dompurify';

export interface SanitizedSvgResult {
  svg: string;
  warnings: string[];
  blocked: boolean;
}

const ALLOWED_SVG_TAGS = [
  'svg', 'g', 'path', 'rect', 'circle', 'ellipse', 'line', 'polyline', 'polygon',
  'text', 'tspan', 'defs', 'lineargradient', 'radialgradient', 'stop', 'clippath',
  'marker', 'title', 'desc',
];

export function sanitizeSvg(rawSvg: string): SanitizedSvgResult {
  const warnings: string[] = [];
  const input = String(rawSvg || '').trim();
  if (!input) {
    return { svg: '', warnings: ['Empty SVG input.'], blocked: true };
  }
  if (input.length > 1024 * 1024) {
    return { svg: '', warnings: ['SVG exceeds 1 MB limit.'], blocked: true };
  }
  if (/<script\b/i.test(input)) warnings.push('Removed <script> element for safety.');
  if (/<foreignobject\b/i.test(input)) warnings.push('Removed <foreignObject> element for safety.');
  if (/\son[a-z]+\s*=/i.test(input)) warnings.push('Removed inline event handler attribute(s).');
  if (/https?:\/\/(?!www\.w3\.org\/2000\/svg)/i.test(input)) warnings.push('Blocked external resource URL inside SVG.');

  const clean = DOMPurify.sanitize(input, {
    ALLOWED_TAGS: ALLOWED_SVG_TAGS,
    FORBID_TAGS: ['script', 'foreignObject', 'iframe', 'object', 'embed', 'image', 'use'],
    FORBID_ATTR: ['onerror', 'onload', 'onclick', 'onmouseover', 'href', 'xlink:href'],
  });

  if (!clean.includes('<svg')) {
    return { svg: '', warnings: [...warnings, 'No valid <svg> root element remained after sanitization.'], blocked: true };
  }
  return { svg: clean, warnings, blocked: false };
}

/**
 * Lazy-renders a Mermaid definition string into a sanitized SVG.
 */
export async function renderMermaidToSvg(code: string, id = `lipi-mermaid-${Date.now()}`): Promise<SanitizedSvgResult> {
  const mermaid = (await import('mermaid')).default;
  mermaid.initialize({
    startOnLoad: false,
    securityLevel: 'strict',
    theme: 'neutral',
  });
  const { svg } = await mermaid.render(id, code);
  return sanitizeSvg(svg);
}
