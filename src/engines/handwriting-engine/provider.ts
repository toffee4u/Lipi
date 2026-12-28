/**
 * Lipi Modular Handwriting Provider Interface & Lazy Font Loader
 * Keeps rendering decoupled so future neural/personal handwriting providers can plug in
 * without modifying the editor, document model, or export pipeline.
 */

import fontsCatalog from '../../data/fontsCatalog.generated.json';

export interface HandwritingCapabilities {
  supportsAllographs: boolean;
  supportsCursiveShaping: boolean;
  supportsVelocityPressure: boolean;
  supportsCustomFonts: boolean;
  supportsDeterministicSeed: boolean;
}

export interface HandwritingInput {
  text: string;
  x: number;
  y: number;
  fontSize: number;
  wordIndex: number;
}

export interface HandwritingSettings {
  fontFamily: string;
  seed: number;
  inkColor: string;
  inkOpacity: number;
  strokeThickness: number;
  glyphWarp: number;
  baselineDrift: number;
  pressureVar: number;
  slantAngle: number;
  preserveCursive?: boolean;
}

export interface HandwritingRenderResult {
  advanceWidth: number;
  glyphCount: number;
  providerId: string;
}

export interface HandwritingProvider {
  id: string;
  name: string;
  capabilities: HandwritingCapabilities;
  render(
    input: HandwritingInput,
    settings: HandwritingSettings
  ): Promise<HandwritingRenderResult>;
}

export interface FontCatalogEntry {
  id: string;
  family: string;
  label: string;
  category: string;
  cursive: boolean;
  scale: number;
  license: string;
  tags: string[];
  eager: boolean;
  files: Array<{
    weight: string;
    file: string;
    bytes: number;
    unicodeRange: string;
  }>;
  isCustom?: boolean;
}

export const HANDWRITING_FONTS: FontCatalogEntry[] = (fontsCatalog.handwritingFonts as FontCatalogEntry[]) || [];

export const FONT_CATEGORIES = [
  { id: 'all', label: 'All Styles' },
  { id: 'neat', label: 'Neat & Student' },
  { id: 'everyday', label: 'Everyday' },
  { id: 'fast', label: 'Fast Notes' },
  { id: 'messy', label: 'Slightly Messy' },
  { id: 'cursive', label: 'Cursive' },
  { id: 'semi-cursive', label: 'Semi-Cursive' },
  { id: 'technical', label: 'Technical' },
  { id: 'compact', label: 'Compact' },
  { id: 'rounded', label: 'Rounded' },
  { id: 'upright', label: 'Upright' },
  { id: 'slanted', label: 'Slanted' },
  { id: 'relaxed', label: 'Relaxed' },
  { id: 'notes', label: 'Professional Notes' },
  { id: 'calligraphy', label: 'Calligraphy' },
  { id: 'custom', label: 'Custom Uploads' },
];

const loadedFonts = new Set<string>(['Caveat', 'Kalam', 'Patrick Hand', 'Indie Flower', 'Shadows Into Light']);
const loadingPromises = new Map<string, Promise<boolean>>();
const customFonts: FontCatalogEntry[] = [];

export function getAllFonts(): FontCatalogEntry[] {
  return [...customFonts, ...HANDWRITING_FONTS];
}

export function findFontMeta(family: string): FontCatalogEntry | undefined {
  return customFonts.find((f) => f.family === family) || HANDWRITING_FONTS.find((f) => f.family === family);
}

export function isFontLoaded(family: string): boolean {
  return loadedFonts.has(family);
}

export async function ensureFontLoaded(family: string): Promise<boolean> {
  if (!family || typeof document === 'undefined' || !('fonts' in document)) return true;
  if (loadedFonts.has(family)) return true;
  const inflight = loadingPromises.get(family);
  if (inflight) return inflight;

  const meta = findFontMeta(family);
  if (!meta || meta.files.length === 0) {
    loadedFonts.add(family);
    return true;
  }

  const p = (async () => {
    try {
      await Promise.all(
        meta.files.map(async (f) => {
          const face = new FontFace(meta.family, `url(${f.file})`, {
            weight: f.weight,
            style: 'normal',
            display: 'swap',
          });
          const loaded = await face.load();
          document.fonts.add(loaded);
        })
      );
      loadedFonts.add(family);
      return true;
    } catch {
      return false;
    } finally {
      loadingPromises.delete(family);
    }
  })();

  loadingPromises.set(family, p);
  return p;
}

/**
 * Loads a user-uploaded TTF/OTF/WOFF2 font locally in memory via FontFace API.
 */
export async function registerCustomFont(file: File): Promise<FontCatalogEntry> {
  const maxBytes = 12 * 1024 * 1024;
  if (file.size > maxBytes) {
    throw new Error('Font file exceeds 12 MB limit.');
  }
  const ext = file.name.split('.').pop()?.toLowerCase() || '';
  if (!['ttf', 'otf', 'woff2', 'woff'].includes(ext)) {
    throw new Error('Supported font formats: TTF, OTF, WOFF, WOFF2.');
  }
  const baseName = file.name.replace(/\.[^.]+$/, '').replace(/[^a-zA-Z0-9 _-]/g, '').trim() || 'Custom Hand';
  const family = `LipiCustom_${baseName}`;
  const buffer = await file.arrayBuffer();
  const face = new FontFace(family, buffer, { weight: '400', style: 'normal' });
  const loaded = await face.load();
  document.fonts.add(loaded);
  loadedFonts.add(family);

  const entry: FontCatalogEntry = {
    id: `custom-${Date.now()}`,
    family,
    label: baseName,
    category: 'custom',
    cursive: false,
    scale: 1.0,
    license: 'User-provided local font',
    tags: ['custom', 'uploaded'],
    eager: true,
    isCustom: true,
    files: [],
  };
  customFonts.unshift(entry);
  return entry;
}

/**
 * Checks characters in `text` for glyphs that may rely on fallback fonts.
 */
export function detectUnsupportedCharacters(text: string): string[] {
  const unsupported = new Set<string>();
  const sampleSafe = /^[\x09\x0A\x0D\x20-\x7E\u00A0-\u024F\u0370-\u03FF\u2000-\u206F\u2070-\u209F\u2100-\u214F\u2190-\u21FF\u2200-\u22FF\u25A0-\u25FF]+$/;
  for (const ch of text) {
    if (!sampleSafe.test(ch)) {
      unsupported.add(ch);
    }
    if (unsupported.size >= 24) break;
  }
  return Array.from(unsupported);
}
