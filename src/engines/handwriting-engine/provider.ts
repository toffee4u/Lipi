/**
 * Lipi Modular Handwriting Provider Interface, Curated Trending/Math/Symbol Catalog,
 * Lazy Font Loader & Symbol Auto-Suggestion Engine.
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
  fontWeight?: string;
  symbolFontFamily?: string;
  useSymbolPairing?: boolean;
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
  trending?: boolean;
  trendingRank?: number;
  mathSupport?: boolean;
  symbolSupport?: boolean;
  preferredWeight?: string;
  externalOnly?: boolean;
  externalUrl?: string;
}

/**
 * Curated Trending, Math & Symbol showcase pinned at the TOP of the Handwriting selector.
 * Respects exact licenses:
 * - Mathilde (Lee Batchelor): Free for personal & commercial use (public/fonts/mathilde.otf)
 * - JM Handscript (Julián David Medina Mosquera): 100% Free (public/fonts/jm-handscript.otf)
 * - GFS Neohellenic Math (Greek Font Society / CTAN): SIL OFL 1.1 (public/fonts/gfs-neohellenic-math.otf)
 * - Journaler (Studio Funshop): Commercial paid license — NOT redistributed; link provided for local upload
 */
const PINNED_SPECIAL_FONTS: FontCatalogEntry[] = [
  {
    id: 'reenie-beanie-trending',
    family: 'Reenie Beanie',
    label: 'Rapid Margin Pen',
    category: 'messy',
    cursive: true,
    scale: 1.24,
    license: 'SIL OFL 1.1',
    tags: ['trending', 'messy', 'fast', 'real'],
    eager: false,
    trending: true,
    trendingRank: 1,
    files: [{ weight: '400', file: '/fonts/reenie-beanie-400.woff2', bytes: 0, unicodeRange: '' }],
  },
  {
    id: 'kalam-light-trending',
    family: 'Kalam',
    label: 'Kalam Light',
    category: 'neat',
    cursive: false,
    scale: 0.98,
    license: 'SIL OFL 1.1',
    tags: ['trending', 'math', 'light', 'student', 'neat'],
    eager: true,
    trending: true,
    trendingRank: 2,
    mathSupport: true,
    preferredWeight: '300',
    files: [{ weight: '300', file: '/fonts/kalam-300.woff2', bytes: 0, unicodeRange: '' }],
  },
  {
    id: 'mathilde-trending',
    family: 'Mathilde',
    label: 'Handwritten Math & Notes',
    category: 'everyday',
    cursive: true,
    scale: 1.18,
    license: 'Free for personal & commercial use (Lee Batchelor)',
    tags: ['trending', 'math', 'cursive', 'real'],
    eager: true,
    trending: true,
    trendingRank: 3,
    mathSupport: true,
    files: [{ weight: '400', file: '/fonts/mathilde.otf', bytes: 37620, unicodeRange: '' }],
  },
  {
    id: 'caveat-regular-trending',
    family: 'Caveat',
    label: 'Caveat Regular',
    category: 'everyday',
    cursive: true,
    scale: 1.14,
    license: 'SIL OFL 1.1',
    tags: ['trending', 'natural', 'ballpoint', 'everyday'],
    eager: true,
    trending: true,
    trendingRank: 4,
    preferredWeight: '400',
    files: [{ weight: '400', file: '/fonts/caveat-400.woff2', bytes: 0, unicodeRange: '' }],
  },
  {
    id: 'waiting-for-the-sunrise-trending',
    family: 'Waiting for the Sunrise',
    label: 'Light Pencil Hand',
    category: 'relaxed',
    cursive: false,
    scale: 1.08,
    license: 'SIL OFL 1.1',
    tags: ['trending', 'relaxed', 'pencil', 'thin'],
    eager: false,
    trending: true,
    trendingRank: 5,
    files: [{ weight: '400', file: '/fonts/waiting-for-the-sunrise-400.woff2', bytes: 0, unicodeRange: '' }],
  },
  {
    id: 'bad-script-trending',
    family: 'Bad Script',
    label: 'Slanted Blue Ballpoint',
    category: 'slanted',
    cursive: true,
    scale: 1.0,
    license: 'SIL OFL 1.1',
    tags: ['trending', 'slanted', 'ballpoint'],
    eager: false,
    trending: true,
    trendingRank: 6,
    files: [{ weight: '400', file: '/fonts/bad-script-400.woff2', bytes: 0, unicodeRange: '' }],
  },
  {
    id: 'handlee-trending',
    family: 'Handlee',
    label: 'Clean Everyday Pen',
    category: 'neat',
    cursive: false,
    scale: 0.98,
    license: 'SIL OFL 1.1',
    tags: ['trending', 'neat', 'readable'],
    eager: true,
    trending: true,
    trendingRank: 7,
    files: [{ weight: '400', file: '/fonts/handlee-400.woff2', bytes: 0, unicodeRange: '' }],
  },
  {
    id: 'shadows-into-light-two-trending',
    family: 'Shadows Into Light Two',
    label: 'Light Notebook Print',
    category: 'neat',
    cursive: false,
    scale: 1.02,
    license: 'SIL OFL 1.1',
    tags: ['trending', 'neat', 'light', 'upright'],
    eager: false,
    trending: true,
    trendingRank: 8,
    files: [{ weight: '400', file: '/fonts/shadows-into-light-two-400.woff2', bytes: 0, unicodeRange: '' }],
  },
  {
    id: 'patrick-hand-trending',
    family: 'Patrick Hand',
    label: 'Tidy Upright Pen',
    category: 'neat',
    cursive: false,
    scale: 1.0,
    license: 'SIL OFL 1.1',
    tags: ['trending', 'neat', 'upright', 'notes'],
    eager: false,
    trending: true,
    trendingRank: 9,
    files: [{ weight: '400', file: '/fonts/patrick-hand-400.woff2', bytes: 0, unicodeRange: '' }],
  },
  {
    id: 'journaler-external',
    family: 'Journaler',
    label: 'Studio Funshop (Commercial)',
    category: 'everyday',
    cursive: true,
    scale: 1.0,
    license: 'Commercial license — upload your licensed TTF/OTF',
    tags: ['trending', 'math', 'commercial'],
    eager: false,
    trending: true,
    trendingRank: 10,
    mathSupport: true,
    externalOnly: true,
    externalUrl: 'https://www.google.com/search?q=Journaler+Studio+Funshop+font',
    files: [],
  },
  {
    id: 'jm-handscript-trending',
    family: 'JM Handscript',
    label: 'Greek & Physics Script',
    category: 'cursive',
    cursive: true,
    scale: 1.08,
    license: '100% Free (Julián David Medina Mosquera)',
    tags: ['trending', 'math', 'greek', 'physics', 'real'],
    eager: true,
    trending: true,
    trendingRank: 11,
    mathSupport: true,
    files: [{ weight: '400', file: '/fonts/jm-handscript.otf', bytes: 115676, unicodeRange: '' }],
  },
  {
    id: 'gfs-neohellenic-math',
    family: 'GFS Neohellenic Math',
    label: 'Math & Greek Symbols',
    category: 'symbol',
    cursive: false,
    scale: 0.96,
    license: 'SIL OFL 1.1 (Greek Font Society / CTAN)',
    tags: ['trending', 'symbol', 'math', 'greek', 'pairing'],
    eager: true,
    trending: true,
    trendingRank: 12,
    symbolSupport: true,
    files: [{ weight: '400', file: '/fonts/gfs-neohellenic-math.otf', bytes: 658032, unicodeRange: '' }],
  },
];

const PINNED_FAMILIES = new Set(PINNED_SPECIAL_FONTS.map((f) => f.family));

// Deduplicate remaining catalog fonts and keep pinned Trending list strictly at the top
const REMAINING_FONTS: FontCatalogEntry[] = ((fontsCatalog.handwritingFonts as FontCatalogEntry[]) || []).filter(
  (f) => !PINNED_FAMILIES.has(f.family)
);

export const HANDWRITING_FONTS: FontCatalogEntry[] = [...PINNED_SPECIAL_FONTS, ...REMAINING_FONTS];

export const SYMBOL_FONTS: FontCatalogEntry[] = [
  PINNED_SPECIAL_FONTS.find((f) => f.family === 'GFS Neohellenic Math')!,
];

export const FONT_CATEGORIES = [
  { id: 'all', label: 'All Styles' },
  { id: 'trending', label: 'Trending' },
  { id: 'math', label: '✓ Math' },
  { id: 'symbol', label: '✓ Symbol' },
  { id: 'neat', label: 'Neat & Student' },
  { id: 'everyday', label: 'Everyday Pen' },
  { id: 'cursive', label: 'Cursive' },
  { id: 'semi-cursive', label: 'Semi-Cursive' },
  { id: 'fast', label: 'Fast Notes' },
  { id: 'messy', label: 'Messy / Hurried' },
  { id: 'relaxed', label: 'Relaxed' },
  { id: 'compact', label: 'Compact' },
  { id: 'slanted', label: 'Slanted' },
  { id: 'upright', label: 'Upright' },
  { id: 'custom', label: 'Custom Uploads' },
];

const loadedFonts = new Set<string>([
  'Caveat',
  'Kalam',
  'Edu AU VIC WA NT Hand',
  'Handlee',
  'Indie Flower',
  'Mathilde',
  'JM Handscript',
  'GFS Neohellenic Math',
]);
const loadingPromises = new Map<string, Promise<boolean>>();
const customFonts: FontCatalogEntry[] = [];

export function getAllFonts(): FontCatalogEntry[] {
  return [...PINNED_SPECIAL_FONTS, ...customFonts, ...REMAINING_FONTS];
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
  if (!meta || meta.externalOnly || meta.files.length === 0) {
    return false;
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
 * Detects Greek letters, mathematical operators, LaTeX math symbols, and scientific units
 * so Lipi can auto-suggest pairing with GFS Neohellenic Math or switching to a ✓ MATH font.
 */
export const MATH_SYMBOL_CHAR_REGEX = /[\u0370-\u03FF\u2070-\u209F\u2100-\u214F\u2190-\u21FF\u2200-\u22FF\u2A00-\u2AFF°µ±×÷]/;

export function detectSymbolsInText(text: string): string[] {
  const found = new Set<string>();
  const src = String(text || '');
  for (const ch of src) {
    if (MATH_SYMBOL_CHAR_REGEX.test(ch)) found.add(ch);
    if (found.size >= 12) break;
  }
  // Also catch LaTeX symbol commands inside $...$ / $$...$$ (including subscripted forms like \sum_{i=1})
  const texHints: Array<[RegExp, string]> = [
    [/\\alpha(?![a-zA-Z])/, 'α'], [/\\beta(?![a-zA-Z])/, 'β'], [/\\gamma(?![a-zA-Z])/, 'γ'],
    [/\\delta(?![a-zA-Z])/, 'δ'], [/\\Delta(?![a-zA-Z])/, 'Δ'], [/\\epsilon(?![a-zA-Z])/, 'ε'],
    [/\\theta(?![a-zA-Z])/, 'θ'], [/\\lambda(?![a-zA-Z])/, 'λ'], [/\\mu(?![a-zA-Z])/, 'µ'],
    [/\\nu(?![a-zA-Z])/, 'ν'], [/\\pi(?![a-zA-Z])/, 'π'], [/\\rho(?![a-zA-Z])/, 'ρ'],
    [/\\sigma(?![a-zA-Z])/, 'σ'], [/\\tau(?![a-zA-Z])/, 'τ'], [/\\phi(?![a-zA-Z])/, 'φ'],
    [/\\omega(?![a-zA-Z])/, 'ω'], [/\\Omega(?![a-zA-Z])/, 'Ω'], [/\\int(?![a-zA-Z])/, '∫'],
    [/\\sum(?![a-zA-Z])/, '∑'], [/\\prod(?![a-zA-Z])/, '∏'], [/\\sqrt(?![a-zA-Z])/, '√'],
    [/\\partial(?![a-zA-Z])/, '∂'], [/\\nabla(?![a-zA-Z])/, '∇'], [/\\infty(?![a-zA-Z])/, '∞'],
    [/\\pm(?![a-zA-Z])/, '±'], [/\\leq?(?![a-zA-Z])/, '≤'], [/\\geq?(?![a-zA-Z])/, '≥'],
    [/\\neq?(?![a-zA-Z])/, '≠'], [/\\approx(?![a-zA-Z])/, '≈'], [/\\times(?![a-zA-Z])/, '×'],
    [/\\div(?![a-zA-Z])/, '÷'], [/\\rightarrow(?![a-zA-Z])/, '→'], [/\\Rightarrow(?![a-zA-Z])/, '⇒'],
  ];
  for (const [rx, sym] of texHints) {
    if (rx.test(src)) found.add(sym);
    if (found.size >= 12) break;
  }
  return Array.from(found);
}

/**
 * Checks characters in `text` for non-Latin/non-math glyphs that may rely on system fallbacks.
 */
export function detectUnsupportedCharacters(text: string): string[] {
  const unsupported = new Set<string>();
  const sampleSafe = /^[\x09\x0A\x0D\x20-\x7E\u00A0-\u024F\u0370-\u03FF\u2000-\u206F\u2070-\u209F\u2100-\u214F\u2190-\u21FF\u2200-\u22FF\u25A0-\u25FF\u2A00-\u2AFF°µ±×÷]+$/;
  for (const ch of text) {
    if (!sampleSafe.test(ch)) unsupported.add(ch);
    if (unsupported.size >= 24) break;
  }
  return Array.from(unsupported);
}
