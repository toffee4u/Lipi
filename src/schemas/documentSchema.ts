/**
 * Lipi Versioned Full-Document JSON Schema (schemaVersion: 1)
 * Allows external AIs or power users to import/export complete multi-page Lipi notebooks
 * with text blocks, headings, equations, diagrams, images, tables, freehand strokes,
 * corrections, paper configs, handwriting styles, ink settings, and deterministic seeds.
 */

import { validateDiagramJson, type LipiDiagram } from './diagramSchema';

export interface LipiCorrectionObject {
  id: string;
  targetText: string;
  style: string;
  replacement?: string;
  position?: 'above' | 'beside';
  intensity?: number;
  seed?: number;
}

export interface LipiCanvasObject {
  id: string;
  type: 'text' | 'heading' | 'equation' | 'diagram' | 'image' | 'freehand' | 'shape' | 'highlight' | 'table' | 'correction';
  pageIndex: number;
  name: string;
  x: number;
  y: number;
  width: number;
  height: number;
  rotation: number;
  locked: boolean;
  visible: boolean;
  zIndex: number;
  groupId?: string;
  content?: string;
  latex?: string;
  fontSize?: number;
  fontFamily?: string;
  color?: string;
  fillColor?: string;
  strokeWidth?: number;
  opacity?: number;
  shapeKind?: 'line' | 'arrow' | 'rect' | 'circle';
  diagram?: LipiDiagram;
  imageSrc?: string;
  points?: Array<{ x: number; y: number; pressure?: number }>;
  rows?: string[][];
  correction?: LipiCorrectionObject;
}

export interface LipiPageConfig {
  id: string;
  index: number;
  paperPreset?: string;
  pageSize?: string;
  orientation?: 'portrait' | 'landscape';
  bgColor?: string;
  headerText?: string;
  footerText?: string;
}

export interface LipiDocument {
  schemaVersion: 1;
  type: 'lipi-document';
  id: string;
  title: string;
  createdAt: string;
  updatedAt: string;
  source: string;
  handwriting: {
    fontFamily: string;
    fontWeight?: string;
    symbolFontFamily?: string;
    useSymbolPairing?: boolean;
    seed: number;
    presetId?: string;
    glyphWarp: number;
    baselineDrift: number;
    pressureVar: number;
    slantAngle: number;
    slantVar: number;
    charSizeVar: number;
    letterRotation: number;
    wordRotation: number;
    charSpacing: number;
    wordSpacing: number;
    lineDrift: number;
    opacityVar: number;
    writingRhythm: number;
    writingSpeed: number;
    imperfectionIntensity: number;
    enableLigatures: boolean;
    preserveCursive: boolean;
    sameFontAllographs: boolean;
  };
  ink: {
    profileKey: string;
    customColor: string;
    opacity: number;
    thickness: number;
    grain: number;
    feathering: number;
    bleeding: number;
  };
  paper: {
    presetId: string;
    sizeId: string;
    orientation: 'portrait' | 'landscape';
    customWidthMm?: number;
    customHeightMm?: number;
    bgColor?: string;
    lineColor?: string;
    marginColor?: string;
    lineThickness?: number;
    lineSpacing?: number;
    gridSpacing?: number;
    dotSpacing?: number;
    marginTop?: number;
    marginBottom?: number;
    marginLeft?: number;
    marginRight?: number;
    headerText?: string;
    footerText?: string;
    showPageNumbers: boolean;
    alignBaselines: boolean;
  };
  paperEffects: Record<string, string | number | boolean>;
  corrections: {
    autoEnabled: boolean;
    frequency: number;
    allowedStyles: string[];
    strokeIntensity: number;
    replacementPosition: 'above' | 'beside';
    seed: number;
    manual: LipiCorrectionObject[];
  };
  pages: LipiPageConfig[];
  objects: LipiCanvasObject[];
}

export function validateDocumentJson(input: unknown): {
  ok: boolean;
  data?: Partial<LipiDocument>;
  errors: string[];
  warnings: string[];
} {
  const errors: string[] = [];
  const warnings: string[] = [];
  let obj: unknown = input;

  if (typeof input === 'string') {
    if (input.length > 10 * 1024 * 1024) {
      return { ok: false, errors: ['Document JSON exceeds 10 MB limit.'], warnings };
    }
    try {
      obj = JSON.parse(input);
    } catch (e) {
      return { ok: false, errors: [`Invalid JSON syntax: ${(e as Error).message}`], warnings };
    }
  }

  if (!obj || typeof obj !== 'object' || Array.isArray(obj)) {
    return { ok: false, errors: ['Document root must be a JSON object.'], warnings };
  }

  const d = obj as Record<string, unknown>;
  if (d.schemaVersion !== 1) {
    errors.push(`schemaVersion must be 1 (received ${String(d.schemaVersion)}).`);
  }
  if (d.type !== undefined && d.type !== 'lipi-document') {
    errors.push(`type must be "lipi-document" (received "${String(d.type)}").`);
  }

  if (Array.isArray(d.objects)) {
    d.objects.forEach((rawItem, idx) => {
      const item = rawItem as Record<string, unknown>;
      if (!item || typeof item !== 'object') {
        errors.push(`objects[${idx}] must be an object.`);
        return;
      }
      if (item.diagram) {
        const res = validateDiagramJson(item.diagram);
        if (!res.ok) errors.push(...res.errors.map((e) => `objects[${idx}].diagram: ${e}`));
      }
      if (typeof item.imageSrc === 'string' && /^\s*(javascript|vbscript|data:text\/html)/i.test(item.imageSrc)) {
        errors.push(`objects[${idx}]: unsafe imageSrc blocked.`);
      }
    });
  }

  if (errors.length > 0) return { ok: false, errors, warnings };
  return { ok: true, data: d as Partial<LipiDocument>, errors, warnings };
}

export const SAMPLE_FULL_DOCUMENT_JSON: LipiDocument = {
  schemaVersion: 1,
  type: 'lipi-document',
  id: 'doc-ai-sample-physics',
  title: 'Semiconductor Physics — PN Junction Notes',
  createdAt: '2026-12-28T16:00:00.000Z',
  updatedAt: '2026-12-28T16:00:00.000Z',
  source: `# Semiconductor Physics: PN Junction

A p-n junction is formed when p-type and n-type semiconductors meet. Diffusion of majority carriers builds an ~~external field~~ internal depletion region.

$$ V_{bi} = \\frac{kT}{q} \\ln\\left(\\frac{N_A N_D}{n_i^2}\\right) $$

## Key Properties
- Equilibrium has zero net current ($J_{drift} + J_{diff} = 0$).
- Forward bias lowers the barrier height by $qV_a$.
- Reverse bias widens the depletion region $W$.

---PAGE---

# Ideal Diode Current Equation

The Shockley equation models current through the junction:

$$ I = I_S \\left( e^{\\frac{qV}{n k T}} - 1 \\right) $$

[DIAGRAM: canvas2d | fn=0.08*exp(1.3*x)-0.08 | domain=-1,2.2 | xlabel=V | ylabel=I(mA) | label=I-V Characteristic]`,
  handwriting: {
    fontFamily: 'Kalam',
    seed: 4219,
    presetId: 'student_notebook',
    glyphWarp: 0.56,
    baselineDrift: 0.42,
    pressureVar: 0.52,
    slantAngle: -3,
    slantVar: 0.30,
    charSizeVar: 0.32,
    letterRotation: 0.35,
    wordRotation: 0.25,
    charSpacing: 0.1,
    wordSpacing: 0.2,
    lineDrift: 0.35,
    opacityVar: 0.26,
    writingRhythm: 0.50,
    writingSpeed: 0.52,
    imperfectionIntensity: 0.48,
    enableLigatures: true,
    preserveCursive: false,
    sameFontAllographs: true,
  },
  ink: {
    profileKey: 'ballpoint_blue',
    customColor: '#1b3b8c',
    opacity: 0.94,
    thickness: 1.0,
    grain: 0.22,
    feathering: 0.04,
    bleeding: 0.02,
  },
  paper: {
    presetId: 'ruled_margin',
    sizeId: 'a4',
    orientation: 'portrait',
    showPageNumbers: true,
    alignBaselines: true,
  },
  paperEffects: {
    mode: 'clean',
    grain: 0.35,
    surfaceTexture: 0.22,
    horizontalFold: 0.25,
    pageCurvature: 0.18,
  },
  corrections: {
    autoEnabled: false,
    frequency: 0.04,
    allowedStyles: ['single_line', 'multi_scratch', 'rewrite_above'],
    strokeIntensity: 0.72,
    replacementPosition: 'above',
    seed: 7319,
    manual: [
      { id: 'cor-1', targetText: 'external', style: 'double_line', replacement: 'internal', position: 'above' },
    ],
  },
  pages: [
    { id: 'p-1', index: 0 },
    { id: 'p-2', index: 1 },
  ],
  objects: [
    {
      id: 'diag-pn-1',
      type: 'diagram',
      pageIndex: 0,
      name: 'PN Junction Diagram',
      x: 110,
      y: 520,
      width: 560,
      height: 250,
      rotation: 0,
      locked: false,
      visible: true,
      zIndex: 5,
      diagram: {
        schemaVersion: 1,
        type: 'diagram',
        id: 'pn-embedded',
        title: 'PN Junction',
        width: 600,
        height: 270,
        style: { renderMode: 'handwritten', strokeColor: '#1b3b8c', fontFamily: 'Kalam', fontSize: 16, seed: 4219 },
        elements: [
          { id: 'pn', type: 'pn_junction', x: 90, y: 60, width: 420, height: 140, label: 'PN Junction' },
        ],
      },
    },
  ],
};
