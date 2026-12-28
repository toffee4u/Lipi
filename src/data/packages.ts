/**
 * Lipi Package Browser — Preserved Lipi & Lipi extension modules.
 * Users can browse, toggle enable/disable, inspect supported syntax, and insert examples.
 */

export interface LipiPackage {
  id: string;
  name: string;
  version: string;
  category: 'Core' | 'Mathematics' | 'Diagrams' | 'Science' | 'Input/Output';
  origin: 'Lipi' | 'Lipi';
  description: string;
  syntax: string;
  example: string;
  defaultEnabled: boolean;
}

export const LIPI_PACKAGES: LipiPackage[] = [
  {
    id: 'math-ast',
    name: 'Hand-Drawn 2D Math AST',
    version: '1.3.0',
    category: 'Mathematics',
    origin: 'Lipi',
    description: 'Native LaTeX-style 2D equations: fractions, roots, integrals, sums, limits, matrices, aligned derivations, and Greek symbols.',
    syntax: '$$ \\int_0^1 \\frac{\\sin x}{2\\alpha}\\,dx $$ or inline $E = mc^2$',
    example: '\n$$ \\int_{0}^{\\pi} \\frac{\\sin(x) + \\sqrt{x^2 + 1}}{2\\alpha}\\,dx $$\n',
    defaultEnabled: true,
  },
  {
    id: 'katex-preview',
    name: 'KaTeX Equation Validator',
    version: '0.19.4',
    category: 'Mathematics',
    origin: 'Lipi',
    description: 'Strict local LaTeX validation and clean reference typesetting alongside handwritten preview in the Equation Editor.',
    syntax: 'Equation Editor -> live validation + side-by-side preview',
    example: '\n$$ \\sum_{k=0}^{n} \\binom{n}{k} x^k = (1 + x)^n $$\n',
    defaultEnabled: true,
  },
  {
    id: 'sketch-layout',
    name: 'Sketch Auto-Layout & A* Router',
    version: '1.3.0',
    category: 'Diagrams',
    origin: 'Lipi',
    description: 'Reingold-Tilford trees, Sugiyama DAGs, force/circular graphs, relative positioning, self-loops, and obstacle-avoiding orthogonal wires.',
    syntax: '[sketch: dag dir=LR edges="A->B->C"]',
    example: '\n[sketch:\n  title "Compiler Pipeline"\n  dag dir=LR edges="Lexer->Parser->AST->Codegen"\n]\n',
    defaultEnabled: true,
  },
  {
    id: 'cs-systems',
    name: 'CS Systems & Waveforms',
    version: '1.3.0',
    category: 'Diagrams',
    origin: 'Lipi',
    description: 'Timing waveforms, linked lists, B-trees, stack/heap memory frames, CPU pipelines, OS Gantt charts, and packet headers.',
    syntax: '[sketch: waveform signals="CLK:P...., D:0.1.."]',
    example: '\n[sketch:\n  title "Digital Timing"\n  waveform at=(0, 0) signals="CLK:P......., D:0.1..0.., Q:x.01..0."\n]\n',
    defaultEnabled: true,
  },
  {
    id: 'digital-logic',
    name: 'Digital Logic, K-Maps & Automata',
    version: '1.3.0',
    category: 'Diagrams',
    origin: 'Lipi',
    description: 'Karnaugh maps (2-4 vars), Boolean gate circuits, flip-flop conversions, bitfields, tables, and DFA/NFA automata.',
    syntax: '[DIAGRAM: kmap | vars=A,B,C,D | ones=0,2,5,7]',
    example: '\n[DIAGRAM: kmap | vars=A,B,C,D | ones=0,2,5,7,8,10,13,15]\n',
    defaultEnabled: true,
  },
  {
    id: 'chemistry',
    name: 'Organic Chemistry Engine',
    version: '1.3.0',
    category: 'Science',
    origin: 'Lipi',
    description: 'IUPAC 120-degree skeletal chains, double/triple bonds, wedge/dash stereobonds, cyclohexane chairs, and Newman projections.',
    syntax: '[sketch: chain carbons=6 bonds="2:=" branches="4:=O"]',
    example: '\n[sketch:\n  title "Cyclohexane Chair"\n  chair at=(0, 0) axial="1:OH, 4:CH3" equatorial="2:Br"\n]\n',
    defaultEnabled: true,
  },
  {
    id: 'physics-optics',
    name: 'Physics, Optics & Vector Fields',
    version: '1.3.0',
    category: 'Science',
    origin: 'Lipi',
    description: 'Inclined-plane FBDs, Atwood pulleys, convex/concave thin lenses, RK4 electrostatic dipole streamlines, and quiver fields.',
    syntax: '[sketch: incline angle=30 mass="$m$" components=true]',
    example: '\n[sketch:\n  title "Inclined Plane FBD"\n  incline at=(0, 0) angle=30 mass="$m$" friction="$f_k$" components=true\n]\n',
    defaultEnabled: true,
  },
  {
    id: 'calculus-3d',
    name: '3D Surfaces, ODEs & Linear Algebra',
    version: '1.3.0',
    category: 'Science',
    origin: 'Lipi',
    description: 'Painter-sorted 3D meshes, Riemann sums, 2x2 matrix transformation grids, and RK4 ODE slope fields.',
    syntax: '[sketch: surface3d fn="0.35*(x^2 - y^2)"]',
    example: '\n[sketch:\n  title "3D Saddle Surface"\n  surface3d at=(0, 0) fn="0.35*(x^2 - y^2)" xrange=(-2.5,2.5) yrange=(-2.5,2.5) steps=10\n]\n',
    defaultEnabled: true,
  },
  {
    id: 'discrete-math',
    name: 'Discrete Math & Venn Diagrams',
    version: '1.3.0',
    category: 'Mathematics',
    origin: 'Lipi',
    description: '2- and 3-set Boolean-shaded Venn diagrams, domain/codomain function mappings, and bottom-up Hasse lattices.',
    syntax: '[sketch: venn sets="A,B,C" shade="(A&B)-C"]',
    example: '\n[sketch:\n  title "Boolean Set Shading"\n  venn at=(0, 0) sets="A,B,C" shade="(A&B)-C"\n]\n',
    defaultEnabled: true,
  },
  {
    id: 'svg-reinker',
    name: 'SVG Sanitizer & Hand Re-Inker',
    version: '1.0.0',
    category: 'Input/Output',
    origin: 'Lipi',
    description: 'Sanitizes uploaded SVGs with DOMPurify and converts shapes/paths into natural Rough.js handwritten ink strokes.',
    syntax: '[DIAGRAM: svg | <svg viewBox="0 0 200 80">...</svg>]',
    example: '\n[DIAGRAM: svg | <svg viewBox="0 0 280 90"><rect x="16" y="18" width="90" height="48" stroke="#1b3b8c" fill="none"/><text x="38" y="47">Node</text></svg>]\n',
    defaultEnabled: true,
  },
  {
    id: 'json-diagrams',
    name: 'Lipi JSON Diagram Engine v1',
    version: '1.0.0',
    category: 'Diagrams',
    origin: 'Lipi',
    description: 'Versioned schema-validated JSON diagrams with primitives, electronics symbols, PN junctions, lenses, and live anchor connectors.',
    syntax: 'schemaVersion: 1, type: "diagram", elements: [...]',
    example: '',
    defaultEnabled: true,
  },
  {
    id: 'corrections',
    name: 'Natural Corrections & Mistakes',
    version: '1.0.0',
    category: 'Core',
    origin: 'Lipi',
    description: 'Non-destructive pen scratch-outs, single/double line cuts, rewritten words, carets, ink dots, smudges, and eraser marks.',
    syntax: '~~crossed word~~ or manual Corrections panel',
    example: ' ~~old word~~ corrected word ',
    defaultEnabled: true,
  },
];
