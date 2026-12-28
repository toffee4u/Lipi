/**
 * Lipi Versioned JSON Diagram Schema (schemaVersion: 1)
 * Pure validation, types, anchor resolution helpers, and verified scientific/general examples.
 * Never executes JavaScript supplied in diagram JSON.
 */

export interface DiagramStyle {
  renderMode?: 'handwritten' | 'clean';
  strokeColor?: string;
  fillColor?: string;
  strokeWidth?: number;
  roughness?: number;
  fontFamily?: string;
  fontSize?: number;
  seed?: number;
}

export type DiagramElementType =
  | 'rectangle'
  | 'rounded_rect'
  | 'circle'
  | 'ellipse'
  | 'polygon'
  | 'line'
  | 'polyline'
  | 'bezier'
  | 'arrow'
  | 'double_arrow'
  | 'connector'
  | 'text'
  | 'math'
  | 'bracket'
  | 'dimension'
  | 'axes'
  | 'freehand'
  | 'group'
  | 'image'
  // Electronics & physics symbols
  | 'resistor'
  | 'capacitor'
  | 'inductor'
  | 'voltage_source'
  | 'current_source'
  | 'ground'
  | 'switch'
  | 'diode'
  | 'zener'
  | 'led'
  | 'npn'
  | 'pnp'
  | 'transformer'
  | 'logic_gate'
  | 'pn_junction'
  | 'lens';

export interface DiagramElement {
  id: string;
  type: DiagramElementType;
  x?: number;
  y?: number;
  x2?: number;
  y2?: number;
  width?: number;
  height?: number;
  radius?: number;
  points?: Array<[number, number]>;
  controlPoints?: Array<[number, number]>;
  from?: string;
  to?: string;
  fromAnchor?: 'n' | 's' | 'e' | 'w' | 'center';
  toAnchor?: 'n' | 's' | 'e' | 'w' | 'center';
  text?: string;
  latex?: string;
  label?: string;
  strokeColor?: string;
  fillColor?: string;
  strokeWidth?: number;
  dashed?: boolean;
  dotted?: boolean;
  rotation?: number;
  scale?: number;
  fontSize?: number;
  gateKind?: 'AND' | 'OR' | 'NOT' | 'NAND' | 'NOR' | 'XOR';
  lensKind?: 'convex' | 'concave';
  src?: string;
  children?: DiagramElement[];
  metadata?: Record<string, string | number | boolean>;
}

export interface LipiDiagram {
  schemaVersion: 1;
  type: 'diagram';
  id: string;
  title: string;
  width: number;
  height: number;
  style?: DiagramStyle;
  elements: DiagramElement[];
  metadata?: Record<string, string | number | boolean>;
}

const VALID_TYPES = new Set<string>([
  'rectangle', 'rounded_rect', 'circle', 'ellipse', 'polygon', 'line', 'polyline',
  'bezier', 'arrow', 'double_arrow', 'connector', 'text', 'math', 'bracket',
  'dimension', 'axes', 'freehand', 'group', 'image', 'resistor', 'capacitor',
  'inductor', 'voltage_source', 'current_source', 'ground', 'switch', 'diode',
  'zener', 'led', 'npn', 'pnp', 'transformer', 'logic_gate', 'pn_junction', 'lens',
]);

const MAX_ELEMENTS = 500;
const MAX_JSON_BYTES = 512 * 1024;

export interface ValidationResult<T> {
  ok: boolean;
  data?: T;
  errors: string[];
  warnings: string[];
}

export function validateDiagramJson(input: unknown): ValidationResult<LipiDiagram> {
  const errors: string[] = [];
  const warnings: string[] = [];
  let obj: unknown = input;

  if (typeof input === 'string') {
    if (input.length > MAX_JSON_BYTES) {
      return { ok: false, errors: [`Diagram JSON exceeds ${MAX_JSON_BYTES / 1024} KB limit.`], warnings };
    }
    try {
      obj = JSON.parse(input);
    } catch (e) {
      return { ok: false, errors: [`Invalid JSON syntax: ${(e as Error).message}`], warnings };
    }
  }

  if (!obj || typeof obj !== 'object' || Array.isArray(obj)) {
    return { ok: false, errors: ['Diagram root must be a JSON object.'], warnings };
  }

  const d = obj as Record<string, unknown>;
  if (d.schemaVersion !== 1) {
    errors.push(`schemaVersion must be 1 (received ${String(d.schemaVersion)}).`);
  }
  if (d.type !== undefined && d.type !== 'diagram') {
    errors.push(`type must be "diagram" (received "${String(d.type)}").`);
  }
  const width = Number(d.width ?? 600);
  const height = Number(d.height ?? 350);
  if (!Number.isFinite(width) || width < 80 || width > 4000) {
    errors.push('width must be a number between 80 and 4000.');
  }
  if (!Number.isFinite(height) || height < 60 || height > 4000) {
    errors.push('height must be a number between 60 and 4000.');
  }

  if (!Array.isArray(d.elements)) {
    errors.push('elements must be an array.');
    return { ok: false, errors, warnings };
  }
  if (d.elements.length > MAX_ELEMENTS) {
    errors.push(`elements exceeds maximum of ${MAX_ELEMENTS}.`);
  }

  const seenIds = new Set<string>();
  const validateEl = (el: unknown, path: string, depth: number) => {
    if (depth > 6) {
      errors.push(`${path}: nested group depth exceeds 6.`);
      return;
    }
    if (!el || typeof el !== 'object' || Array.isArray(el)) {
      errors.push(`${path}: element must be an object.`);
      return;
    }
    const item = el as Record<string, unknown>;
    if (typeof item.id !== 'string' || !item.id.trim()) {
      errors.push(`${path}: missing non-empty string "id".`);
    } else if (seenIds.has(item.id)) {
      warnings.push(`${path}: duplicate element id "${item.id}".`);
    } else {
      seenIds.add(item.id);
    }
    if (typeof item.type !== 'string' || !VALID_TYPES.has(item.type)) {
      errors.push(`${path}: unsupported element type "${String(item.type)}".`);
    }
    // Block javascript: URLs or dangerous image sources
    if (typeof item.src === 'string' && /^\s*(javascript|vbscript|data:text\/html)/i.test(item.src)) {
      errors.push(`${path}: unsafe image src blocked.`);
    }
    if (item.type === 'group' && Array.isArray(item.children)) {
      item.children.forEach((child, idx) => validateEl(child, `${path}.children[${idx}]`, depth + 1));
    }
  };

  d.elements.forEach((el, idx) => validateEl(el, `elements[${idx}]`, 0));

  // Verify connector references
  d.elements.forEach((rawEl, idx) => {
    const item = rawEl as Record<string, unknown>;
    if (['arrow', 'double_arrow', 'connector'].includes(String(item?.type))) {
      if (typeof item.from === 'string' && !seenIds.has(item.from)) {
        warnings.push(`elements[${idx}]: connector "from" id "${item.from}" not found.`);
      }
      if (typeof item.to === 'string' && !seenIds.has(item.to)) {
        warnings.push(`elements[${idx}]: connector "to" id "${item.to}" not found.`);
      }
    }
  });

  if (errors.length > 0) return { ok: false, errors, warnings };
  return {
    ok: true,
    data: {
      schemaVersion: 1,
      type: 'diagram',
      id: typeof d.id === 'string' && d.id ? d.id : `diagram-${Date.now()}`,
      title: typeof d.title === 'string' ? d.title : 'Untitled Diagram',
      width,
      height,
      style: (d.style && typeof d.style === 'object' ? d.style : {}) as DiagramStyle,
      elements: d.elements as DiagramElement[],
      metadata: (d.metadata && typeof d.metadata === 'object' ? d.metadata : undefined) as Record<string, string | number | boolean> | undefined,
    },
    errors,
    warnings,
  };
}

/**
 * Verified JSON diagram gallery examples spanning electronics, physics, math, CS, and biology.
 */
export const DIAGRAM_JSON_EXAMPLES: LipiDiagram[] = [
  {
    schemaVersion: 1,
    type: 'diagram',
    id: 'process-flow',
    title: 'Simple Process Flow',
    width: 600,
    height: 240,
    style: { renderMode: 'handwritten', strokeColor: '#1b3b8c', strokeWidth: 1.8, roughness: 0.7, fontFamily: 'Kalam', fontSize: 19, seed: 12345 },
    elements: [
      { id: 'input', type: 'rounded_rect', x: 35, y: 85, width: 135, height: 64, text: 'Input' },
      { id: 'process', type: 'rounded_rect', x: 230, y: 85, width: 140, height: 64, text: 'Process' },
      { id: 'output', type: 'rounded_rect', x: 430, y: 85, width: 135, height: 64, text: 'Output' },
      { id: 'c1', type: 'arrow', from: 'input', to: 'process', label: 'parse' },
      { id: 'c2', type: 'arrow', from: 'process', to: 'output', label: 'render' },
    ],
  },
  {
    schemaVersion: 1,
    type: 'diagram',
    id: 'pn-junction',
    title: 'PN Junction Diode & Depletion Region',
    width: 620,
    height: 290,
    style: { renderMode: 'handwritten', strokeColor: '#1b3b8c', strokeWidth: 1.9, roughness: 0.65, fontFamily: 'Kalam', fontSize: 17, seed: 4219 },
    elements: [
      { id: 'junction', type: 'pn_junction', x: 100, y: 72, width: 420, height: 140, label: 'PN Junction' },
      { id: 'caption', type: 'text', x: 310, y: 256, text: 'Forward / Equilibrium Depletion Layer (W)', fontSize: 15 },
    ],
  },
  {
    schemaVersion: 1,
    type: 'diagram',
    id: 'rc-circuit',
    title: 'Series RC Circuit',
    width: 620,
    height: 280,
    style: { renderMode: 'handwritten', strokeColor: '#1b3b8c', strokeWidth: 1.8, roughness: 0.55, fontFamily: 'Kalam', fontSize: 16, seed: 9103 },
    elements: [
      { id: 'v1', type: 'voltage_source', x: 90, y: 140, radius: 26, label: 'Vs' },
      { id: 'sw', type: 'switch', x: 175, y: 65, width: 70, height: 24, label: 'S1' },
      { id: 'r1', type: 'resistor', x: 295, y: 65, width: 100, height: 28, label: 'R = 1kΩ' },
      { id: 'c1', type: 'capacitor', x: 465, y: 140, width: 40, height: 50, label: 'C = 10µF' },
      { id: 'gnd', type: 'ground', x: 285, y: 225, width: 32, height: 24 },
      { id: 'w1', type: 'polyline', points: [[90, 114], [90, 65], [175, 65]] },
      { id: 'w2', type: 'line', x: 245, y: 65, x2: 295, y2: 65 },
      { id: 'w3', type: 'polyline', points: [[395, 65], [465, 65], [465, 128]] },
      { id: 'w4', type: 'polyline', points: [[465, 152], [465, 215], [90, 215], [90, 166]] },
      { id: 'w5', type: 'line', x: 285, y: 215, x2: 285, y2: 225 },
    ],
  },
  {
    schemaVersion: 1,
    type: 'diagram',
    id: 'transformer-model',
    title: 'Ideal Step-Down Transformer',
    width: 600,
    height: 270,
    style: { renderMode: 'handwritten', strokeColor: '#0f1e42', strokeWidth: 1.8, roughness: 0.55, fontFamily: 'Kalam', fontSize: 16, seed: 3007 },
    elements: [
      { id: 'xfmr', type: 'transformer', x: 220, y: 70, width: 160, height: 120, label: 'Np : Ns' },
      { id: 'vin', type: 'text', x: 115, y: 135, text: 'Vp (AC)', fontSize: 17 },
      { id: 'vout', type: 'text', x: 470, y: 135, text: 'Vs (Load)', fontSize: 17 },
      { id: 'l1', type: 'line', x: 160, y: 92, x2: 220, y2: 92 },
      { id: 'l2', type: 'line', x: 160, y: 168, x2: 220, y2: 168 },
      { id: 'r1', type: 'line', x: 380, y: 92, x2: 430, y2: 92 },
      { id: 'r2', type: 'line', x: 380, y: 168, x2: 430, y2: 168 },
      { id: 'eq', type: 'math', x: 300, y: 235, latex: 'Vs / Vp = Ns / Np', fontSize: 16 },
    ],
  },
  {
    schemaVersion: 1,
    type: 'diagram',
    id: 'ray-optics',
    title: 'Convex Lens Ray Diagram',
    width: 620,
    height: 280,
    style: { renderMode: 'handwritten', strokeColor: '#1b3b8c', strokeWidth: 1.7, roughness: 0.5, fontFamily: 'Kalam', fontSize: 15, seed: 5511 },
    elements: [
      { id: 'axis', type: 'line', x: 30, y: 140, x2: 590, y2: 140, dashed: true },
      { id: 'lens1', type: 'lens', x: 310, y: 45, height: 190, lensKind: 'convex', label: 'Convex Lens' },
      { id: 'obj', type: 'arrow', x: 135, y: 140, x2: 135, y2: 75, strokeColor: '#8f1d2c', label: 'Object' },
      { id: 'img', type: 'arrow', x: 485, y: 140, x2: 485, y2: 205, strokeColor: '#1c6950', label: 'Real Image' },
      { id: 'ray1', type: 'polyline', points: [[135, 75], [310, 75], [485, 205]], strokeColor: '#8f1d2c' },
      { id: 'ray2', type: 'line', x: 135, y: 75, x2: 485, y2: 205, strokeColor: '#1c6950' },
      { id: 'f1', type: 'text', x: 225, y: 162, text: 'F', fontSize: 16 },
      { id: 'f2', type: 'text', x: 395, y: 162, text: "F'", fontSize: 16 },
    ],
  },
  {
    schemaVersion: 1,
    type: 'diagram',
    id: 'computer-arch',
    title: 'Von Neumann Computer Architecture',
    width: 640,
    height: 310,
    style: { renderMode: 'handwritten', strokeColor: '#181a1f', strokeWidth: 1.8, roughness: 0.6, fontFamily: 'Kalam', fontSize: 16, seed: 8080 },
    elements: [
      { id: 'in_dev', type: 'rounded_rect', x: 24, y: 120, width: 110, height: 60, text: 'Input' },
      { id: 'cpu', type: 'rectangle', x: 190, y: 50, width: 220, height: 150, label: 'CPU' },
      { id: 'cu', type: 'rounded_rect', x: 210, y: 76, width: 180, height: 48, text: 'Control Unit' },
      { id: 'alu', type: 'rounded_rect', x: 210, y: 136, width: 180, height: 48, text: 'ALU + Registers' },
      { id: 'mem', type: 'rounded_rect', x: 190, y: 232, width: 220, height: 54, text: 'Main Memory (RAM)' },
      { id: 'out_dev', type: 'rounded_rect', x: 470, y: 120, width: 130, height: 60, text: 'Output' },
      { id: 'a1', type: 'arrow', from: 'in_dev', to: 'cpu' },
      { id: 'a2', type: 'arrow', from: 'cpu', to: 'out_dev' },
      { id: 'a3', type: 'double_arrow', from: 'cpu', to: 'mem', label: 'Bus' },
    ],
  },
  {
    schemaVersion: 1,
    type: 'diagram',
    id: 'mind-map',
    title: 'Study Mind Map — Thermodynamics',
    width: 620,
    height: 300,
    style: { renderMode: 'handwritten', strokeColor: '#1b3b8c', strokeWidth: 1.7, roughness: 0.72, fontFamily: 'Caveat', fontSize: 20, seed: 6174 },
    elements: [
      { id: 'root', type: 'ellipse', x: 220, y: 115, width: 180, height: 70, text: 'Thermodynamics' },
      { id: 'b1', type: 'rounded_rect', x: 28, y: 34, width: 140, height: 46, text: '1st Law (ΔU)' },
      { id: 'b2', type: 'rounded_rect', x: 452, y: 34, width: 140, height: 46, text: '2nd Law (ΔS)' },
      { id: 'b3', type: 'rounded_rect', x: 28, y: 215, width: 140, height: 46, text: 'PV Cycles' },
      { id: 'b4', type: 'rounded_rect', x: 452, y: 215, width: 140, height: 46, text: 'Entropy' },
      { id: 'e1', type: 'arrow', from: 'root', to: 'b1' },
      { id: 'e2', type: 'arrow', from: 'root', to: 'b2' },
      { id: 'e3', type: 'arrow', from: 'root', to: 'b3' },
      { id: 'e4', type: 'arrow', from: 'root', to: 'b4' },
    ],
  },
  {
    schemaVersion: 1,
    type: 'diagram',
    id: 'math-axes-graph',
    title: 'Quadratic Function Plot',
    width: 560,
    height: 290,
    style: { renderMode: 'handwritten', strokeColor: '#1b3b8c', strokeWidth: 1.8, roughness: 0.52, fontFamily: 'Kalam', fontSize: 15, seed: 2718 },
    elements: [
      { id: 'ax', type: 'axes', x: 90, y: 36, width: 390, height: 210, label: 'y = x²' },
      { id: 'curve', type: 'polyline', strokeColor: '#8f1d2c', points: [[140, 62], [190, 148], [240, 200], [285, 218], [330, 200], [380, 148], [430, 62]] },
      { id: 'lbl', type: 'text', x: 400, y: 58, text: 'f(x) = x²', fontSize: 17, strokeColor: '#8f1d2c' },
    ],
  },
];
