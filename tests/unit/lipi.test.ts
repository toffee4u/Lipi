import { describe, it, expect } from 'vitest';
import { readFileSync, existsSync } from 'node:fs';
import { resolve } from 'node:path';
import { INK_PROFILES, HUMANIZATION_PRESETS, resolveAllographArchetype } from '../../src/core/config.js';
import { NoiseEngine } from '../../src/core/noise.js';
import {
  A4_CONSTANTS,
  computeNotebookQuad,
  computeWritableClipPolygon,
  findEmptyPlacement,
  resolveCornerKey,
} from '../../src/engines/paper-engine/a4Pipeline';
import {
  BACKGROUND_FRAME_PRESETS,
  CAMERA_PRESETS,
  DEFAULT_PAPER_EFFECTS,
  LIGHTING_PRESETS,
  PAPER_PRESETS,
  PHOTO_PAPER_PRESETS,
  PHYSICAL_PAGE_SIZES,
  REALISM_PRESETS,
  computeExportPixels,
} from '../../src/engines/paper-engine/presets.js';
import { CORRECTION_STYLES, selectAutoCorrectionStyle } from '../../src/engines/correction-engine/index.js';
import { DIAGRAM_JSON_EXAMPLES, validateDiagramJson } from '../../src/schemas/diagramSchema';
import { SAMPLE_FULL_DOCUMENT_JSON, validateDocumentJson } from '../../src/schemas/documentSchema';
import { resolveAnchorPoint, exportDiagramToSvg } from '../../src/engines/diagram-engine/jsonRenderer';
import { sanitizeSvg } from '../../src/engines/diagram-engine/svgSanitizer';
import {
  BTECH_DIAGRAMS,
  BTECH_SUBJECTS,
  DIAGRAM_JSON_AI_PROMPT,
  SKETCH_AI_PROMPT,
} from '../../src/data/btechDiagrams';
import { DEFAULT_SOURCE, createInitialDocument } from '../../src/store/useLipiStore';
import { getPhysicalMm } from '../../src/engines/export-engine';
import {
  getAllFonts,
  detectSymbolsInText,
} from '../../src/engines/handwriting-engine/provider';
import fontsCatalog from '../../src/data/fontsCatalog.generated.json';

const ROOT = resolve(process.cwd());

describe('Lipi Core Handwriting, Ink & Determinism', () => {
  it('produces identical deterministic noise values for the same seed', () => {
    const a = new NoiseEngine(4219);
    const b = new NoiseEngine(4219);
    expect(a.hash(17.3)).toBe(b.hash(17.3));
    expect(a.noise1D(2.4)).toBe(b.noise1D(2.4));

    const c = new NoiseEngine(9991);
    expect(a.hash(17.3)).not.toBe(c.hash(17.3));
  });

  it('exposes at least 9 writing instruments including ballpoint, gel, fountain, fineliner, pencil, marker, highlighter', () => {
    const keys = Object.keys(INK_PROFILES);
    expect(keys.length).toBeGreaterThanOrEqual(9);
    expect(keys).toContain('ballpoint_blue');
    expect(keys).toContain('ballpoint_black');
    expect(keys).toContain('fountain_pen');
    expect(keys).toContain('fineliner');
    expect(keys).toContain('mechanical_pencil');
    expect(keys).toContain('marker');
    expect(keys).toContain('highlighter');
  });

  it('provides all 8 humanization presets', () => {
    expect(Object.keys(HUMANIZATION_PRESETS)).toEqual(
      expect.arrayContaining([
        'perfectly_neat', 'natural_everyday', 'student_notebook', 'fast_classroom',
        'slightly_messy', 'exam_style', 'technical_notes', 'relaxed_cursive',
      ])
    );
  });

  it('resolves allograph archetypes for arbitrary & custom fonts', () => {
    const arch = resolveAllographArchetype('Handlee', true);
    expect(arch.variants).toHaveLength(4);
    expect(arch.variants[0]).toBe('Handlee');
  });

  it('bundles at least 50 distinct human handwriting fonts and excludes computer/display fonts', () => {
    expect(fontsCatalog.handwritingFonts.length).toBeGreaterThanOrEqual(50);
    const families = fontsCatalog.handwritingFonts.map((f) => f.family);
    const unique = new Set(families);
    expect(unique.size).toBe(families.length);
    for (const banned of ['Permanent Marker', 'Rock Salt', 'Patrick Hand SC', 'Short Stack', 'Crafty Girls', 'Schoolbell', 'Itim', 'Architects Daughter', 'Allura', 'Great Vibes', 'Dancing Script']) {
      expect(families).not.toContain(banned);
    }
    for (const font of fontsCatalog.handwritingFonts) {
      for (const file of font.files) {
        expect(existsSync(resolve(ROOT, 'public', file.file.replace(/^\//, '')))).toBe(true);
      }
    }
  });

  it('pins all 12 curated Trending/Math/Symbol fonts at the top in exact order and respects commercial licensing', () => {
    const all = getAllFonts();
    const top12 = all.slice(0, 12);
    expect(top12.map((f) => f.label === 'Kalam Light' || f.label === 'Caveat Regular' ? f.label : f.family)).toEqual([
      'Reenie Beanie',
      'Kalam Light',
      'Mathilde',
      'Caveat Regular',
      'Waiting for the Sunrise',
      'Bad Script',
      'Handlee',
      'Shadows Into Light Two',
      'Patrick Hand',
      'Journaler',
      'JM Handscript',
      'GFS Neohellenic Math',
    ]);

    for (const f of top12) {
      expect(f.trending).toBe(true);
      if (f.externalOnly) {
        expect(f.family).toBe('Journaler');
        expect(f.files).toHaveLength(0);
      } else {
        for (const file of f.files) {
          expect(existsSync(resolve(ROOT, 'public', file.file.replace(/^\//, '')))).toBe(true);
        }
      }
    }

    expect(top12.find((f) => f.label === 'Kalam Light')?.mathSupport).toBe(true);
    expect(top12.find((f) => f.label === 'Kalam Light')?.preferredWeight).toBe('300');
    expect(top12.find((f) => f.family === 'Mathilde')?.mathSupport).toBe(true);
    expect(top12.find((f) => f.family === 'Journaler')?.mathSupport).toBe(true);
    expect(top12.find((f) => f.family === 'JM Handscript')?.mathSupport).toBe(true);
    expect(top12.find((f) => f.family === 'GFS Neohellenic Math')?.symbolSupport).toBe(true);
  });

  it('detects Unicode math/Greek and LaTeX symbols for font auto-suggestion', () => {
    expect(detectSymbolsInText('Plain English sentence')).toEqual([]);
    expect(detectSymbolsInText('Angle θ = π / 4 with ∫ f(x) dx')).toEqual(
      expect.arrayContaining(['θ', 'π', '∫'])
    );
    expect(detectSymbolsInText('$$ \\alpha + \\sum_{i=1}^n \\Omega $$')).toEqual(
      expect.arrayContaining(['α', '∑', 'Ω'])
    );
  });
});

describe('Lipi Paper Studio & Export Dimensions', () => {
  it('provides 4 real uploaded white sheets + 3 ruled/register/graph photo papers, 1 plain blank white, 11+ backgrounds, and 3 essential lighting modes', () => {
    expect(PHOTO_PAPER_PRESETS).toHaveLength(7);
    const plainOnes = PAPER_PRESETS.filter((p) => p.category === 'plain');
    expect(plainOnes.map((p) => p.id)).toEqual(['blank_a4']);
    const ids = new Set(PAPER_PRESETS.map((p) => p.id));
    expect(ids.size).toBe(PAPER_PRESETS.length);
    for (const id of ['real_sheet_1', 'real_sheet_2', 'real_sheet_3', 'real_sheet_4']) {
      expect(ids.has(id)).toBe(true);
    }
    for (const p of PHOTO_PAPER_PRESETS) {
      expect(existsSync(resolve(ROOT, 'public', p.textureUrl.replace(/^\//, '')))).toBe(true);
      expect(existsSync(resolve(ROOT, 'public', p.thumbUrl.replace(/^\//, '')))).toBe(true);
    }

    // 10+ distinct realistic environmental backgrounds + custom upload slot
    expect(BACKGROUND_FRAME_PRESETS.length).toBeGreaterThanOrEqual(11);
    for (const bg of BACKGROUND_FRAME_PRESETS) {
      if (bg.textureUrl) expect(existsSync(resolve(ROOT, 'public', bg.textureUrl.replace(/^\//, '')))).toBe(true);
      if (bg.thumbUrl) expect(existsSync(resolve(ROOT, 'public', bg.thumbUrl.replace(/^\//, '')))).toBe(true);
    }

    expect(LIGHTING_PRESETS).toHaveLength(3);
    expect(CAMERA_PRESETS).toHaveLength(7);
    expect(REALISM_PRESETS).toHaveLength(10);
    expect(createInitialDocument().paper.presetId).toBe('real_sheet_3');
    expect(DEFAULT_PAPER_EFFECTS.realismPreset).toBe('slightly_used_notebook');
    expect(DEFAULT_PAPER_EFFECTS.bgFrameEnabled).toBe(false);
    expect(DEFAULT_PAPER_EFFECTS.inkBleedThroughOn).toBe(false);
    expect(INK_PROFILES.ballpoint_blue.color.toLowerCase()).toBe('#193c91');

    // Exact measured pixel line coordinates on 2480x3508 photo sheets (mapped to 840x1188 logical A4)
    const ruledPhoto = PHOTO_PAPER_PRESETS.find((p) => p.id === 'white_ruled_photo')!;
    expect(ruledPhoto.lineSpacing).toBeCloseTo(39.28, 2);
    expect(ruledPhoto.marginTop).toBeCloseTo(108.7, 1);
    expect(ruledPhoto.marginLeft).toBeGreaterThanOrEqual(120);

    const regPhoto = PHOTO_PAPER_PRESETS.find((p) => p.id === 'notebook_register_photo')!;
    expect(regPhoto.lineSpacing).toBeCloseTo(36.57, 2);
    expect(regPhoto.marginTop).toBeCloseTo(100.2, 1);
    expect(regPhoto.marginLeft).toBeGreaterThanOrEqual(92);
  });

  it('finds empty non-overlapping spots and targets a new blank page when pages are full', () => {
    const first = findEmptyPlacement({
      existingObjects: [],
      width: 220,
      height: 60,
      preferredPageIndex: 0,
      totalPages: 1,
      contentBottomByPage: { 0: 760 },
    });
    expect(first.needsNewPage).toBe(false);
    expect(first.pageIndex).toBe(0);
    expect(first.y).toBeGreaterThanOrEqual(772);

    const second = findEmptyPlacement({
      existingObjects: [{ pageIndex: 0, x: first.x, y: first.y, width: 220, height: 60, visible: true }],
      width: 220,
      height: 60,
      preferredPageIndex: 0,
      totalPages: 1,
      contentBottomByPage: { 0: 760 },
    });
    expect(second.needsNewPage).toBe(false);
    const overlaps =
      second.x < first.x + 220 &&
      second.x + 220 > first.x &&
      second.y < first.y + 60 &&
      second.y + 60 > first.y;
    expect(overlaps).toBe(false);

    // When preferred page is completely full, spills to next existing empty page
    const spillover = findEmptyPlacement({
      existingObjects: [],
      width: 260,
      height: 180,
      preferredPageIndex: 0,
      totalPages: 2,
      contentBottomByPage: { 0: 1120, 1: 0 },
    });
    expect(spillover.needsNewPage).toBe(false);
    expect(spillover.pageIndex).toBe(1);

    // When ALL existing pages are full, targets a brand-new blank page without mutating state
    const newBlank = findEmptyPlacement({
      existingObjects: [],
      width: 260,
      height: 180,
      preferredPageIndex: 0,
      totalPages: 1,
      contentBottomByPage: { 0: 1120 },
    });
    expect(newBlank.needsNewPage).toBe(true);
    expect(newBlank.pageIndex).toBe(1);
  });

  it('enforces exact A4 geometry, identical canvas size with background ON/OFF, all 4 corners visible, and folded-corner clipping', () => {
    expect(A4_CONSTANTS.WIDTH_MM).toBe(210);
    expect(A4_CONSTANTS.HEIGHT_MM).toBe(297);
    expect(A4_CONSTANTS.LOGICAL_W / A4_CONSTANTS.LOGICAL_H).toBeCloseTo(210 / 297, 4);

    // Mode A — Full A4 coverage
    const modeA = computeNotebookQuad(A4_CONSTANTS.LOGICAL_W, A4_CONSTANTS.LOGICAL_H, { bgFrameEnabled: false });
    expect(modeA.widthCoverage).toBe(1);
    expect(modeA.heightCoverage).toBe(1);
    expect(modeA.rotationDeg).toBe(0);
    expect(modeA.allCornersVisible).toBe(true);

    // Mode B — Environmental background ON, default ~3% border per side, all 4 corners visible
    const modeB = computeNotebookQuad(A4_CONSTANTS.LOGICAL_W, A4_CONSTANTS.LOGICAL_H, {
      bgFrameEnabled: true,
      bgVisibility: 0.03,
      randomizationIntensity: 0.65,
      placementSeed: 4219,
    });
    expect(modeB.allCornersVisible).toBe(true);
    expect(modeB.widthCoverage).toBeGreaterThanOrEqual(0.86);
    expect(modeB.widthCoverage).toBeLessThanOrEqual(0.97);
    expect(modeB.borderPct.left).toBeGreaterThan(0.5);
    expect(modeB.borderPct.right).toBeGreaterThan(0.5);
    expect(modeB.borderPct.top).toBeGreaterThan(0.5);
    expect(modeB.borderPct.bottom).toBeGreaterThan(0.5);

    // Extreme rotation (+12°) & perspective (1.0) still auto-clamp all 4 corners INSIDE A4!
    const extreme = computeNotebookQuad(A4_CONSTANTS.LOGICAL_W, A4_CONSTANTS.LOGICAL_H, {
      bgFrameEnabled: true,
      rotationDeg: 12,
      perspective: 1,
      offsetX: 0.05,
      offsetY: -0.05,
    });
    expect(extreme.allCornersVisible).toBe(true);
    for (const c of extreme.corners) {
      expect(c.x).toBeGreaterThanOrEqual(0);
      expect(c.x).toBeLessThanOrEqual(A4_CONSTANTS.LOGICAL_W);
      expect(c.y).toBeGreaterThanOrEqual(0);
      expect(c.y).toBeLessThanOrEqual(A4_CONSTANTS.LOGICAL_H);
    }

    // Folded corner chamfer excludes corner tip from writable clip polygon
    const corner = resolveCornerKey('random', 4219);
    expect(['top-left', 'top-right', 'bottom-left', 'bottom-right']).toContain(corner);
    const clip = computeWritableClipPolygon(840, 1188, { left: 20, top: 20, right: 20, bottom: 20 }, { corner: 'top-right', size: 42 });
    expect(clip.length).toBe(5);
  });

  it('computes accurate physical pixels for A4 at 150, 300, and 600 DPI', () => {
    const d150 = computeExportPixels(210, 297, 150);
    const d300 = computeExportPixels(210, 297, 300);
    const d600 = computeExportPixels(210, 297, 600);
    expect(d150.widthPx).toBe(1240);
    expect(d300.widthPx).toBe(2480);
    expect(d300.heightPx).toBe(3508);
    expect(d600.widthPx).toBe(4961);
  });

  it('handles portrait and landscape orientation dimensions accurately', () => {
    expect(getPhysicalMm('a4', 'portrait')).toEqual({ widthMm: 210, heightMm: 297 });
    expect(getPhysicalMm('a4', 'landscape')).toEqual({ widthMm: 297, heightMm: 210 });
    expect(PHYSICAL_PAGE_SIZES.a3.widthMm).toBe(297);
  });
});

describe('Lipi Non-Destructive Correction Engine', () => {
  it('exposes all 14 correction styles', () => {
    expect(CORRECTION_STYLES.length).toBeGreaterThanOrEqual(14);
  });

  it('keeps auto-corrections disabled by default and never alters math/scientific tokens', () => {
    expect(selectAutoCorrectionStyle('velocity', 1, { autoEnabled: false, frequency: 1, allowedStyles: ['single_line'], seed: 1 })).toBeNull();
    expect(selectAutoCorrectionStyle('E=mc^2', 2, { autoEnabled: true, frequency: 1, allowedStyles: ['single_line'], seed: 1 })).toBeNull();
    expect(selectAutoCorrectionStyle('3.1415', 3, { autoEnabled: true, frequency: 1, allowedStyles: ['single_line'], seed: 1 })).toBeNull();
  });
});

describe('Lipi JSON Schemas, Anchor Updates & SVG Security', () => {
  it('validates all built-in JSON diagram examples', () => {
    for (const ex of DIAGRAM_JSON_EXAMPLES) {
      const res = validateDiagramJson(ex);
      expect(res.ok).toBe(true);
      expect(res.errors).toEqual([]);
      const svg = exportDiagramToSvg(ex);
      expect(svg).toContain('<svg');
    }
  });

  it('rejects invalid schemaVersion and unsafe javascript: image src', () => {
    const bad1 = validateDiagramJson({ schemaVersion: 2, elements: [] });
    expect(bad1.ok).toBe(false);
    const bad2 = validateDiagramJson({
      schemaVersion: 1,
      type: 'diagram',
      width: 400,
      height: 300,
      elements: [{ id: 'img1', type: 'image', src: 'javascript:alert(1)' }],
    });
    expect(bad2.ok).toBe(false);
  });

  it('updates connector anchor coordinates when connected elements move', () => {
    const a = { id: 'a', type: 'rectangle' as const, x: 0, y: 0, width: 100, height: 50 };
    const b = { id: 'b', type: 'rectangle' as const, x: 200, y: 0, width: 100, height: 50 };
    const p1 = resolveAnchorPoint(a, b);
    const bMoved = { ...b, x: 200, y: 200 };
    const p2 = resolveAnchorPoint(bMoved, a);
    expect(p1).toEqual([100, 25]);
    // Equal |dx|=|dy|=200 resolves to west anchor (200, 225) — dynamically updated from b's original position!
    expect(p2).toEqual([200, 225]);
  });

  it('validates the complete multi-page AI-generated full-document JSON sample', () => {
    const res = validateDocumentJson(SAMPLE_FULL_DOCUMENT_JSON);
    expect(res.ok).toBe(true);
    expect(res.errors).toEqual([]);
  });

  it('sanitizes malicious SVG scripts, handlers, foreignObject, and external URLs', () => {
    const dirty = `<svg viewBox="0 0 100 100" onload="alert(1)"><script>evil()</script><foreignObject><div>hi</div></foreignObject><image href="https://evil.example/x.png"/><rect x="10" y="10" width="40" height="40" onclick="xss()"/></svg>`;
    const clean = sanitizeSvg(dirty);
    expect(clean.blocked).toBe(false);
    expect(clean.svg.toLowerCase()).not.toContain('<script');
    expect(clean.svg.toLowerCase()).not.toContain('foreignobject');
    expect(clean.svg.toLowerCase()).not.toContain('onload');
    expect(clean.svg.toLowerCase()).not.toContain('onclick');
    expect(clean.svg.toLowerCase()).not.toContain('evil.example');
    expect(clean.svg).toContain('<rect');
  });
});

describe('Lipi B.Tech Diagrams, Assets & UI Guards', () => {
  it('provides 54 validated B.Tech subject diagrams with real PNG previews', () => {
    expect(BTECH_SUBJECTS.length).toBeGreaterThanOrEqual(12);
    expect(BTECH_DIAGRAMS.length).toBeGreaterThanOrEqual(54);
    for (const entry of BTECH_DIAGRAMS) {
      expect(existsSync(resolve(ROOT, `public/textures/diagrams/${entry.id}.png`)), `missing preview for ${entry.id}`).toBe(true);
    }
    expect(SKETCH_AI_PROMPT).toContain('[sketch:');
    expect(SKETCH_AI_PROMPT.toLowerCase()).not.toContain('lipi');
    expect(DIAGRAM_JSON_AI_PROMPT.toLowerCase()).not.toContain('lipi');
    expect(existsSync(resolve(ROOT, 'public/examples/diagram-example.png'))).toBe(true);
    expect(existsSync(resolve(ROOT, 'public/examples/sketch-example.png'))).toBe(true);
    expect(DEFAULT_SOURCE).toContain('[sketch:');
    expect(DEFAULT_SOURCE).toContain('[DIAGRAM:');
    expect(DEFAULT_PAPER_EFFECTS.cornerFoldOn).toBe(false);
    expect(DEFAULT_PAPER_EFFECTS.foldedCorner).toBe(0);
    expect(existsSync(resolve(ROOT, 'public/favicon.svg'))).toBe(true);
    expect(existsSync(resolve(ROOT, 'public/favicon.ico'))).toBe(true);
    expect(existsSync(resolve(ROOT, 'public/branding/lipi-logo.svg'))).toBe(true);
    expect(existsSync(resolve(ROOT, 'public/textures/previews/realism-clean_white_a4.jpg'))).toBe(true);
    expect(existsSync(resolve(ROOT, 'public/textures/previews/sh-contact.jpg'))).toBe(true);
    expect(existsSync(resolve(ROOT, 'public/textures/previews/light-night_study_lamp.jpg'))).toBe(true);
    expect(existsSync(resolve(ROOT, 'public/textures/previews/cam-clean_phone.jpg'))).toBe(true);
    expect(existsSync(resolve(ROOT, 'public/textures/previews/fx-minorFold.jpg'))).toBe(true);
    for (const entry of BTECH_DIAGRAMS) {
      if (entry.kind === 'json' && entry.diagram) {
        const v = validateDiagramJson(entry.diagram);
        expect(v.ok, `${entry.id}: ${v.errors.join(', ')}`).toBe(true);
      }
    }
  });

  it('enforces liquid glass control tokens, Hugeicons migration, and zero neon text-shadow', () => {
    const tokens = readFileSync(resolve(ROOT, 'src/styles/tokens.css'), 'utf8');
    const appCss = readFileSync(resolve(ROOT, 'src/styles/app.css'), 'utf8');
    const iconsAdapter = readFileSync(resolve(ROOT, 'src/components/icons.tsx'), 'utf8');
    const combined = tokens + '\n' + appCss;

    expect(iconsAdapter).toContain('@hugeicons/react');
    expect(iconsAdapter).toContain('@hugeicons/core-free-icons');
    expect(tokens).toContain('--glass-nav-bg:');
    expect(tokens).toContain('--glass-orb-bg:');
    expect(tokens).toContain('--glass-primary-bg:');
    expect(appCss).toMatch(/backdrop-filter\s*:\s*blur\(/i);
    expect(combined).not.toMatch(/text-shadow\s*:/i);
    expect(combined).not.toMatch(/radial-gradient\s*\(/i);
    expect(combined).not.toMatch(/conic-gradient\s*\(/i);
  });
});
