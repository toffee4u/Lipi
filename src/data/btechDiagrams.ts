/**
 * Lipi Indian B.Tech Subject-Wise Humanized Diagram Library
 * Covers almost all core B.Tech subjects (Physics, BEE, ECE/Digital, DSA, COA, OS,
 * DBMS, Computer Networks, TOC/Compiler, Control & Signals, Mechanics/Thermo,
 * Chemistry & Engineering Mathematics) with BOTH editable JSON diagrams (schemaVersion: 1)
 * AND compatible [sketch:] / [DIAGRAM:] templates.
 */

import type { LipiDiagram } from '../schemas/diagramSchema';

export interface BtechDiagramEntry {
  id: string;
  subject: string;
  title: string;
  desc: string;
  kind: 'json' | 'markup';
  diagram?: LipiDiagram;
  snippet?: string;
}

export const BTECH_SUBJECTS = [
  'All',
  'Eng. Math',
  'Physics',
  'BEE (Electrical)',
  'ECE & Digital',
  'DSA',
  'COA',
  'Operating Systems',
  'DBMS',
  'Computer Networks',
  'TOC & Compiler',
  'Control & Signals',
  'Mechanics & Thermo',
  'Chemistry',
] as const;

export const SKETCH_AI_PROMPT = `Write my study notes using handwritten notebook markup with equations and [sketch:] diagrams.

Rules:
1. Use # and ## for headings, plain paragraphs for explanations, and ~~wrong~~ for pen scratch-outs.
2. Write inline math as $...$ and single-line display equations as $$ ... $$. Use ---PAGE--- for page breaks.
3. Add humanized diagrams using [sketch: ...] blocks. Supported commands:
   - Flow / Architecture: node A at=(0,0) "Label", node B right="of A" gap=60 "Next", arrow A -> B label="step", dag dir=LR edges="A->B->C"
   - DSA & Systems: tree edges="10->5,10->15", btree edges="20|40->5|10,20|40->45|55", linkedlist values="10,20,30" head="head", memframe id=S at=(-80,0) title="Stack" fields="n:4", waveform signals="CLK:P......., D:0.1..0..", pipeline rows="I1: IF ID EX MEM WB | I2: _ IF ID STALL EX MEM", gantt tasks="P1:0..4, P2:4..8", packet bits=32 fields="Src:16,Dst:16"
   - Physics & Optics: incline angle=30 mass="$m$" friction="$f_k$" components=true, atwood r=28 m1="$m_1$" m2="$m_2$", optics kind=convex f=65 u=125 h=40, charges q1=1 q2=-1 rays=10, vectorfield fx="-y" fy="x"
   - Chemistry & Discrete: chain carbons=6 bonds="2:=" branches="3:^OH,4:=O", chair axial="1:OH,4:CH3", newman angle=60 front="CH3,H,H" back="Br,H,CH3", venn sets="A,B,C" shade="(A&B)-C", hasse edges="1->2,1->3,2->6,3->6"
   - Maths & 3D: surface3d fn="0.35*(x^2-y^2)" xrange=(-2.5,2.5) yrange=(-2.5,2.5) steps=10, riemann fn="0.2*x^2+0.5" domain=(0,4) n=6 method=mid, matrixgrid matrix="1.4,0.5,0.3,1.1" range=2 det=true, slopefield dy="x-y" solutions="(-2,1.5),(-2,-0.5)"
4. Also supported: [DIAGRAM: kmap | vars=A,B,C,D | ones=0,2,5,7], [DIAGRAM: circuit | expr=(A AND B) OR C], [DIAGRAM: dfa | states=q0,q1,q2 | accept=q2 | edges=q0->q1:0,q1->q2:1], [DIAGRAM: bitfield | bits=32 | fields=Op:6,Rs:5,Rt:5,Imm:16], [DIAGRAM: grid | cols=A,B | rows=1~2;3~4].

Topic to write proper handwritten study notes for: [ENTER YOUR TOPIC HERE]`;

export const DIAGRAM_JSON_AI_PROMPT = `Convert the diagram described below into valid Diagram JSON (schemaVersion: 1). Output ONLY valid JSON with no markdown commentary.

Format rules:
1. Top-level object must contain: schemaVersion (1), type ("diagram"), id, title, width (number), height (number), style ({ renderMode: "handwritten", strokeColor, strokeWidth, roughness, fontSize, seed }), elements (array).
2. Supported element types:
   - Shapes & Flow: rectangle, rounded_rect, circle, ellipse, polygon, line, polyline, arrow, double_arrow, axes, dimension, text, math
   - Electronics & Physics: resistor, capacitor, inductor, voltage_source, ground, switch, diode, zener, led, npn, pnp, transformer, logic_gate, pn_junction, lens
3. Connectors (arrow / double_arrow) can link element IDs with "from" and "to" plus an optional "label".
4. Keep labels short, accurate, and cleanly spaced inside width x height.

Diagram to convert to JSON: [DESCRIBE YOUR DIAGRAM / CIRCUIT / FLOWCHART HERE]`;

export const SKETCH_EXAMPLE_MARKUP = `[sketch:
  title "Block on an Inclined Plane"
  incline at=(0, 0) angle=30 mass="$m$" friction="$f_k$" components=true
]`;

export const DIAGRAM_EXAMPLE_JSON: LipiDiagram = {
  schemaVersion: 1,
  type: 'diagram',
  id: 'pn-junction-example',
  title: 'PN Junction Diode',
  width: 620,
  height: 280,
  style: {
    renderMode: 'handwritten',
    strokeColor: '#1b3b8c',
    strokeWidth: 1.8,
    roughness: 0.6,
    fontFamily: 'Caveat',
    fontSize: 18,
    seed: 4219,
  },
  elements: [
    { id: 'pn', type: 'pn_junction', x: 100, y: 68, width: 420, height: 140, label: 'PN Junction' },
    { id: 'cap', type: 'text', x: 310, y: 248, text: 'Forward / Equilibrium Depletion Layer (W)', fontSize: 16 },
  ],
};

export const BTECH_DIAGRAMS: BtechDiagramEntry[] = [
  // ===================== 1. ENGINEERING PHYSICS =====================
  {
    id: 'phy-pn-junction',
    subject: 'Physics',
    title: 'PN Junction & Depletion Layer',
    desc: 'P-type holes, N-type electrons, depletion ions, anode/cathode.',
    kind: 'json',
    diagram: {
      schemaVersion: 1, type: 'diagram', id: 'phy-pn-junction', title: 'PN Junction Diode', width: 620, height: 280,
      style: { renderMode: 'handwritten', strokeWidth: 1.8, roughness: 0.6, fontSize: 18, seed: 4219 },
      elements: [
        { id: 'pn', type: 'pn_junction', x: 100, y: 68, width: 420, height: 140, label: 'PN Junction' },
        { id: 'cap', type: 'text', x: 310, y: 248, text: 'Equilibrium Depletion Region (Barrier Vbi)', fontSize: 16 },
      ],
    },
  },
  {
    id: 'phy-energy-bands',
    subject: 'Physics',
    title: 'Energy Band Diagram (C / S / I)',
    desc: 'Conduction & valence band gap comparison for metal, semiconductor, insulator.',
    kind: 'json',
    diagram: {
      schemaVersion: 1, type: 'diagram', id: 'phy-energy-bands', title: 'Energy Band Diagrams', width: 640, height: 280,
      style: { renderMode: 'handwritten', strokeWidth: 1.8, roughness: 0.6, fontSize: 16, seed: 1011 },
      elements: [
        { id: 'c1', type: 'rectangle', x: 40, y: 90, width: 140, height: 55, text: 'CB' },
        { id: 'c2', type: 'rectangle', x: 40, y: 128, width: 140, height: 58, text: 'VB (Overlap)' },
        { id: 'cl', type: 'text', x: 110, y: 225, text: 'Conductor', fontSize: 18 },
        { id: 's1', type: 'rectangle', x: 250, y: 66, width: 140, height: 50, text: 'CB' },
        { id: 's2', type: 'rectangle', x: 250, y: 148, width: 140, height: 52, text: 'VB' },
        { id: 'sg', type: 'dimension', x: 320, y: 118, x2: 320, y2: 146, label: 'Eg ~ 1 eV' },
        { id: 'sl', type: 'text', x: 320, y: 225, text: 'Semiconductor', fontSize: 18 },
        { id: 'i1', type: 'rectangle', x: 460, y: 38, width: 140, height: 48, text: 'CB' },
        { id: 'i2', type: 'rectangle', x: 460, y: 158, width: 140, height: 50, text: 'VB' },
        { id: 'ig', type: 'dimension', x: 530, y: 88, x2: 530, y2: 156, label: 'Eg > 5 eV' },
        { id: 'il', type: 'text', x: 530, y: 225, text: 'Insulator', fontSize: 18 },
      ],
    },
  },
  {
    id: 'phy-convex-lens',
    subject: 'Physics',
    title: 'Convex Lens Ray Diagram',
    desc: 'Principal rays, focal points F/F\', object & real inverted image.',
    kind: 'json',
    diagram: {
      schemaVersion: 1, type: 'diagram', id: 'phy-convex-lens', title: 'Convex Lens Ray Optics', width: 620, height: 270,
      style: { renderMode: 'handwritten', strokeWidth: 1.8, roughness: 0.55, fontSize: 16, seed: 5511 },
      elements: [
        { id: 'axis', type: 'line', x: 30, y: 138, x2: 590, y2: 138, dashed: true },
        { id: 'lens1', type: 'lens', x: 310, y: 40, height: 196, lensKind: 'convex', label: 'Convex Lens' },
        { id: 'obj', type: 'arrow', x: 135, y: 138, x2: 135, y2: 72, strokeColor: '#8f1d2c', label: 'Object' },
        { id: 'img', type: 'arrow', x: 485, y: 138, x2: 485, y2: 204, label: 'Image' },
        { id: 'r1', type: 'polyline', points: [[135, 72], [310, 72], [485, 204]], strokeColor: '#8f1d2c' },
        { id: 'r2', type: 'line', x: 135, y: 72, x2: 485, y2: 204 },
        { id: 'f1', type: 'text', x: 225, y: 158, text: 'F' },
        { id: 'f2', type: 'text', x: 395, y: 158, text: "F'" },
      ],
    },
  },
  {
    id: 'phy-optics-sketch',
    subject: 'Physics',
    title: 'Thin Lens Solver (Sketch)',
    desc: 'Parametric optics ray trace inside [sketch:] block.',
    kind: 'markup',
    snippet: '[sketch:\n  title "Thin Convex Lens"\n  optics at=(0, 0) kind=convex f=65 u=125 h=40\n]',
  },
  {
    id: 'phy-dipole',
    subject: 'Physics',
    title: 'Electric Dipole Field Lines',
    desc: 'RK4 electrostatic streamlines around +q and −q charges.',
    kind: 'markup',
    snippet: '[sketch:\n  title "Electric Dipole"\n  charges at=(0, 0) q1=1 q2=-1 rays=10\n]',
  },
  {
    id: 'phy-laser-3level',
    subject: 'Physics',
    title: '3-Level Laser Pumping',
    desc: 'Ground state E1, metastable E2, pumping level E3, stimulated emission.',
    kind: 'json',
    diagram: {
      schemaVersion: 1, type: 'diagram', id: 'phy-laser', title: '3-Level Laser System', width: 580, height: 260,
      style: { renderMode: 'handwritten', strokeWidth: 1.8, roughness: 0.6, fontSize: 16, seed: 3321 },
      elements: [
        { id: 'e3', type: 'line', x: 110, y: 58, x2: 440, y2: 58 },
        { id: 'e2', type: 'line', x: 110, y: 122, x2: 440, y2: 122 },
        { id: 'e1', type: 'line', x: 110, y: 210, x2: 440, y2: 210 },
        { id: 't3', type: 'text', x: 485, y: 58, text: 'E3 (Excited)' },
        { id: 't2', type: 'text', x: 495, y: 122, text: 'E2 (Metastable)' },
        { id: 't1', type: 'text', x: 480, y: 210, text: 'E1 (Ground)' },
        { id: 'pump', type: 'arrow', x: 165, y: 208, x2: 165, y2: 60, label: 'Pumping' },
        { id: 'nr', type: 'arrow', x: 270, y: 60, x2: 270, y2: 120, dashed: true, label: 'Fast Decay' },
        { id: 'em', type: 'arrow', x: 365, y: 124, x2: 365, y2: 208, strokeColor: '#8f1d2c', label: 'Laser hν' },
      ],
    },
  },

  // ===================== 2. BASIC ELECTRICAL (BEE) =====================
  {
    id: 'bee-rlc-series',
    subject: 'BEE (Electrical)',
    title: 'Series RLC Circuit',
    desc: 'AC source, resistor, inductor, capacitor, and ground.',
    kind: 'json',
    diagram: {
      schemaVersion: 1, type: 'diagram', id: 'bee-rlc', title: 'Series RLC Circuit', width: 640, height: 270,
      style: { renderMode: 'handwritten', strokeWidth: 1.8, roughness: 0.55, fontSize: 16, seed: 2214 },
      elements: [
        { id: 'vs', type: 'voltage_source', x: 85, y: 140, radius: 26, label: 'V(t)' },
        { id: 'r1', type: 'resistor', x: 175, y: 68, width: 96, height: 26, label: 'R' },
        { id: 'l1', type: 'inductor', x: 318, y: 68, width: 90, height: 26, label: 'L' },
        { id: 'c1', type: 'capacitor', x: 500, y: 140, label: 'C' },
        { id: 'gnd', type: 'ground', x: 295, y: 222 },
        { id: 'w1', type: 'polyline', points: [[85, 114], [85, 68], [175, 68]] },
        { id: 'w2', type: 'line', x: 271, y: 68, x2: 318, y2: 68 },
        { id: 'w3', type: 'polyline', points: [[408, 68], [500, 68], [500, 134]] },
        { id: 'w4', type: 'polyline', points: [[500, 146], [500, 212], [85, 212], [85, 166]] },
        { id: 'w5', type: 'line', x: 295, y: 212, x2: 295, y2: 222 },
      ],
    },
  },
  {
    id: 'bee-rc-circuit',
    subject: 'BEE (Electrical)',
    title: 'Series RC Circuit',
    desc: 'DC source with switch S1, resistor R, capacitor C, ground.',
    kind: 'json',
    diagram: {
      schemaVersion: 1, type: 'diagram', id: 'bee-rc', title: 'Series RC Circuit', width: 620, height: 270,
      style: { renderMode: 'handwritten', strokeWidth: 1.8, roughness: 0.55, fontSize: 16, seed: 9103 },
      elements: [
        { id: 'v1', type: 'voltage_source', x: 90, y: 140, radius: 26, label: 'Vs' },
        { id: 'sw', type: 'switch', x: 175, y: 65, width: 70, label: 'S1' },
        { id: 'r1', type: 'resistor', x: 295, y: 65, width: 100, label: 'R = 1kΩ' },
        { id: 'c1', type: 'capacitor', x: 465, y: 140, label: 'C = 10µF' },
        { id: 'gnd', type: 'ground', x: 285, y: 222 },
        { id: 'w1', type: 'polyline', points: [[90, 114], [90, 65], [175, 65]] },
        { id: 'w2', type: 'line', x: 245, y: 65, x2: 295, y2: 65 },
        { id: 'w3', type: 'polyline', points: [[395, 65], [465, 65], [465, 134]] },
        { id: 'w4', type: 'polyline', points: [[465, 146], [465, 212], [90, 212], [90, 166]] },
        { id: 'w5', type: 'line', x: 285, y: 212, x2: 285, y2: 222 },
      ],
    },
  },
  {
    id: 'bee-wheatstone',
    subject: 'BEE (Electrical)',
    title: 'Wheatstone Bridge',
    desc: 'Balanced bridge resistors P, Q, R, S with galvanometer G.',
    kind: 'json',
    diagram: {
      schemaVersion: 1, type: 'diagram', id: 'bee-wheatstone', title: 'Wheatstone Bridge', width: 580, height: 300,
      style: { renderMode: 'handwritten', strokeWidth: 1.8, roughness: 0.55, fontSize: 16, seed: 5210 },
      elements: [
        { id: 'd1', type: 'line', x: 290, y: 40, x2: 140, y2: 150 },
        { id: 'd2', type: 'line', x: 290, y: 40, x2: 440, y2: 150 },
        { id: 'd3', type: 'line', x: 140, y: 150, x2: 290, y2: 260 },
        { id: 'd4', type: 'line', x: 440, y: 150, x2: 290, y2: 260 },
        { id: 'galv', type: 'circle', x: 290, y: 150, radius: 22, text: 'G' },
        { id: 'gl', type: 'line', x: 140, y: 150, x2: 268, y2: 150 },
        { id: 'gr', type: 'line', x: 312, y: 150, x2: 440, y2: 150 },
        { id: 'tp', type: 'text', x: 192, y: 80, text: 'P' },
        { id: 'tq', type: 'text', x: 386, y: 80, text: 'Q' },
        { id: 'tr', type: 'text', x: 192, y: 222, text: 'R' },
        { id: 'ts', type: 'text', x: 386, y: 222, text: 'S' },
        { id: 'eq', type: 'math', x: 290, y: 286, latex: 'P/Q = R/S' },
      ],
    },
  },
  {
    id: 'bee-transformer',
    subject: 'BEE (Electrical)',
    title: 'Ideal Step-Down Transformer',
    desc: 'Primary/secondary windings, laminated core, turns ratio equation.',
    kind: 'json',
    diagram: {
      schemaVersion: 1, type: 'diagram', id: 'bee-xfmr', title: 'Step-Down Transformer', width: 600, height: 260,
      style: { renderMode: 'handwritten', strokeWidth: 1.8, roughness: 0.55, fontSize: 16, seed: 3007 },
      elements: [
        { id: 'xfmr', type: 'transformer', x: 220, y: 64, width: 160, height: 120, label: 'Np : Ns' },
        { id: 'vin', type: 'text', x: 112, y: 126, text: 'Vp (AC)' },
        { id: 'vout', type: 'text', x: 472, y: 126, text: 'Vs (Load)' },
        { id: 'l1', type: 'line', x: 158, y: 86, x2: 220, y2: 86 },
        { id: 'l2', type: 'line', x: 158, y: 162, x2: 220, y2: 162 },
        { id: 'r1', type: 'line', x: 380, y: 86, x2: 432, y2: 86 },
        { id: 'r2', type: 'line', x: 380, y: 162, x2: 432, y2: 162 },
        { id: 'eq', type: 'math', x: 300, y: 224, latex: 'Vs / Vp = Ns / Np' },
      ],
    },
  },

  // ===================== 3. ECE & DIGITAL ELECTRONICS =====================
  {
    id: 'ece-ce-npn',
    subject: 'ECE & Digital',
    title: 'NPN Transistor (CE Config)',
    desc: 'BJT symbol with base, collector, emitter & load resistor.',
    kind: 'json',
    diagram: {
      schemaVersion: 1, type: 'diagram', id: 'ece-npn', title: 'Common Emitter NPN Amplifier', width: 580, height: 290,
      style: { renderMode: 'handwritten', strokeWidth: 1.8, roughness: 0.58, fontSize: 16, seed: 4412 },
      elements: [
        { id: 'q1', type: 'npn', x: 280, y: 148, radius: 30, label: 'Q1 (NPN)' },
        { id: 'rb', type: 'resistor', x: 110, y: 148, width: 92, label: 'Rb' },
        { id: 'gnd', type: 'ground', x: 296, y: 238 },
        { id: 'vcc', type: 'text', x: 296, y: 34, text: '+Vcc' },
        { id: 'vin', type: 'text', x: 74, y: 148, text: 'Vin' },
        { id: 'w1', type: 'line', x: 202, y: 148, x2: 232, y2: 148 },
        { id: 'w2', type: 'line', x: 296, y: 102, x2: 296, y2: 50 },
        { id: 'w3', type: 'line', x: 296, y: 194, x2: 296, y2: 238 },
      ],
    },
  },
  {
    id: 'ece-logic-gates',
    subject: 'ECE & Digital',
    title: 'Basic Logic Gates (AND/OR/XOR)',
    desc: 'Hand-drawn IEEE logic gates ready to wire.',
    kind: 'json',
    diagram: {
      schemaVersion: 1, type: 'diagram', id: 'ece-gates', title: 'Logic Gates', width: 620, height: 280,
      style: { renderMode: 'handwritten', strokeWidth: 1.8, roughness: 0.55, fontSize: 16, seed: 6041 },
      elements: [
        { id: 'g1', type: 'logic_gate', gateKind: 'AND', x: 80, y: 40, width: 78, height: 52, text: 'AND' },
        { id: 'g2', type: 'logic_gate', gateKind: 'OR', x: 80, y: 120, width: 78, height: 52, text: 'OR' },
        { id: 'g3', type: 'logic_gate', gateKind: 'XOR', x: 80, y: 200, width: 78, height: 52, text: 'XOR' },
        { id: 'g4', type: 'logic_gate', gateKind: 'NAND', x: 350, y: 40, width: 78, height: 52, text: 'NAND' },
        { id: 'g5', type: 'logic_gate', gateKind: 'NOR', x: 350, y: 120, width: 78, height: 52, text: 'NOR' },
        { id: 'g6', type: 'logic_gate', gateKind: 'NOT', x: 350, y: 200, width: 78, height: 52, text: 'NOT' },
      ],
    },
  },
  {
    id: 'ece-opamp-inv',
    subject: 'ECE & Digital',
    title: 'Inverting Op-Amp Amplifier',
    desc: 'Input Rin, feedback Rf, virtual ground & gain equation.',
    kind: 'json',
    diagram: {
      schemaVersion: 1, type: 'diagram', id: 'ece-opamp', title: 'Inverting Op-Amp', width: 620, height: 270,
      style: { renderMode: 'handwritten', strokeWidth: 1.8, roughness: 0.55, fontSize: 16, seed: 8821 },
      elements: [
        { id: 'tri', type: 'polygon', points: [[250, 92], [250, 198], [390, 145]] },
        { id: 'm', type: 'text', x: 266, y: 122, text: '−' },
        { id: 'p', type: 'text', x: 266, y: 168, text: '+' },
        { id: 'rin', type: 'resistor', x: 96, y: 122, width: 88, label: 'Rin' },
        { id: 'rf', type: 'resistor', x: 276, y: 42, width: 92, label: 'Rf' },
        { id: 'gnd', type: 'ground', x: 215, y: 214 },
        { id: 'w1', type: 'line', x: 64, y: 122, x2: 96, y2: 122 },
        { id: 'w2', type: 'line', x: 184, y: 122, x2: 250, y2: 122 },
        { id: 'w3', type: 'polyline', points: [[224, 122], [224, 42], [276, 42]] },
        { id: 'w4', type: 'polyline', points: [[368, 42], [448, 42], [448, 145]] },
        { id: 'w5', type: 'line', x: 390, y: 145, x2: 520, y2: 145 },
        { id: 'w6', type: 'polyline', points: [[250, 168], [215, 168], [215, 214]] },
        { id: 'vin', type: 'text', x: 42, y: 122, text: 'Vin' },
        { id: 'vout', type: 'text', x: 552, y: 145, text: 'Vout' },
        { id: 'eq', type: 'math', x: 395, y: 238, latex: 'Vout = -(Rf/Rin)·Vin' },
      ],
    },
  },
  {
    id: 'ece-rectifier',
    subject: 'ECE & Digital',
    title: 'Half-Wave Rectifier Circuit',
    desc: 'AC source, diode D1, load resistor RL, rectified output.',
    kind: 'json',
    diagram: {
      schemaVersion: 1, type: 'diagram', id: 'ece-hwr', title: 'Half-Wave Rectifier', width: 620, height: 250,
      style: { renderMode: 'handwritten', strokeWidth: 1.8, roughness: 0.55, fontSize: 16, seed: 3914 },
      elements: [
        { id: 'vs', type: 'voltage_source', x: 96, y: 128, radius: 26, label: 'AC' },
        { id: 'd1', type: 'diode', x: 250, y: 66, label: 'D1' },
        { id: 'rl', type: 'resistor', x: 420, y: 128, width: 76, label: 'RL' },
        { id: 'w1', type: 'polyline', points: [[96, 102], [96, 66], [220, 66]] },
        { id: 'w2', type: 'polyline', points: [[280, 66], [420, 66], [420, 114]] },
        { id: 'w3', type: 'polyline', points: [[420, 142], [420, 198], [96, 198], [96, 154]] },
        { id: 'vo', type: 'text', x: 526, y: 128, text: 'Vout (DC)' },
      ],
    },
  },
  {
    id: 'ece-zener-reg',
    subject: 'ECE & Digital',
    title: 'Zener Voltage Regulator',
    desc: 'Series resistor Rs, reverse-biased Zener diode, regulated Vout.',
    kind: 'json',
    diagram: {
      schemaVersion: 1, type: 'diagram', id: 'ece-zener', title: 'Zener Voltage Regulator', width: 600, height: 260,
      style: { renderMode: 'handwritten', strokeWidth: 1.8, roughness: 0.55, fontSize: 16, seed: 7711 },
      elements: [
        { id: 'rs', type: 'resistor', x: 160, y: 68, width: 96, label: 'Rs' },
        { id: 'dz', type: 'zener', x: 340, y: 136, label: 'Vz' },
        { id: 'rl', type: 'resistor', x: 420, y: 136, width: 72, label: 'RL' },
        { id: 'vin', type: 'text', x: 80, y: 136, text: 'Vin (Unreg)' },
        { id: 'vout', type: 'text', x: 540, y: 136, text: 'Vout' },
        { id: 'w1', type: 'polyline', points: [[110, 68], [160, 68]] },
        { id: 'w2', type: 'line', x: 256, y: 68, x2: 500, y2: 68 },
        { id: 'w3', type: 'line', x: 340, y: 68, x2: 340, y2: 118 },
        { id: 'w4', type: 'line', x: 340, y: 154, x2: 340, y2: 204 },
        { id: 'w5', type: 'line', x: 110, y: 204, x2: 500, y2: 204 },
      ],
    },
  },
  {
    id: 'ece-kmap',
    subject: 'ECE & Digital',
    title: '4-Variable Karnaugh Map',
    desc: 'Automatic Gray-code K-map with minterm grouping.',
    kind: 'markup',
    snippet: '[DIAGRAM: kmap | vars=A,B,C,D | ones=0,2,5,7,8,10,13,15]',
  },
  {
    id: 'ece-flipflop',
    subject: 'ECE & Digital',
    title: 'SR to T Flip-Flop Conversion',
    desc: 'Sequential flip-flop conversion schematic.',
    kind: 'markup',
    snippet: '[DIAGRAM: schematic | type=flipflop | ff=SR | target=T]',
  },
  {
    id: 'ece-waveform',
    subject: 'ECE & Digital',
    title: 'Digital Timing Waveform',
    desc: 'Clock, data, high-Z & bus signal timing diagram.',
    kind: 'markup',
    snippet: '[sketch:\n  title "Timing Waveform"\n  waveform at=(0, 0) signals="CLK:P......., D:0.1..0.., Q:x.01..0., BUS:=A0..=FF.."\n]',
  },

  // ===================== 4. DATA STRUCTURES & ALGORITHMS =====================
  {
    id: 'dsa-bst',
    subject: 'DSA',
    title: 'Binary Search Tree + Costs',
    desc: 'Reingold-Tilford BST with recursion level costs.',
    kind: 'markup',
    snippet: '[sketch:\n  title "Binary Search Tree"\n  tree edges="50->30, 50->70, 30->20, 30->40, 70->60, 70->80" costs="0:O(1), 1:O(2), 2:O(4)"\n]',
  },
  {
    id: 'dsa-linked-list',
    subject: 'DSA',
    title: 'Singly Linked List',
    desc: 'Nodes with head, slow & fast pointers.',
    kind: 'markup',
    snippet: '[sketch:\n  title "Linked List"\n  linkedlist at=(0, 0) values="10, 20, 35, 50" head="head" pointers="1:slow, 3:fast"\n]',
  },
  {
    id: 'dsa-btree',
    subject: 'DSA',
    title: 'B-Tree Multi-Key Nodes',
    desc: 'Slotted B-tree keys with inter-key child pointers.',
    kind: 'markup',
    snippet: '[sketch:\n  title "B-Tree (Order 3)"\n  btree at=(0, 0) edges="20|40 -> 5|10|15, 20|40 -> 25|30, 20|40 -> 45|55"\n]',
  },
  {
    id: 'dsa-stack-heap',
    subject: 'DSA',
    title: 'Stack & Heap Memory Frames',
    desc: 'Activation records with cross-frame pointer arrow.',
    kind: 'markup',
    snippet: '[sketch:\n  title "Stack & Heap"\n  memframe id=Stack at=(-80, 0) title="Stack (main)" fields="n: 4, head: ->Heap.0"\n  memframe id=Heap at=(80, 0) title="Heap (0x7f00)" fields="val: 42, next: NULL"\n]',
  },
  {
    id: 'dsa-bfs-graph',
    subject: 'DSA',
    title: 'Graph Traversal (BFS / DFS)',
    desc: 'Layered graph with edges & degree callouts.',
    kind: 'markup',
    snippet: '[DIAGRAM: graph | nodes=A,B,C,D,E | edges=A-B,A-C,B-D,C-E,D-E | layout=circular | showDegrees=true]',
  },

  // ===================== 5. COA =====================
  {
    id: 'coa-von-neumann',
    subject: 'COA',
    title: 'Von Neumann Architecture',
    desc: 'Input, CPU (CU + ALU), RAM, Output with data/control buses.',
    kind: 'json',
    diagram: {
      schemaVersion: 1, type: 'diagram', id: 'coa-vn', title: 'Von Neumann Architecture', width: 640, height: 310,
      style: { renderMode: 'handwritten', strokeWidth: 1.8, roughness: 0.6, fontSize: 16, seed: 8080 },
      elements: [
        { id: 'in_dev', type: 'rounded_rect', x: 24, y: 120, width: 108, height: 58, text: 'Input' },
        { id: 'cpu', type: 'rectangle', x: 186, y: 48, width: 226, height: 154, label: 'CPU' },
        { id: 'cu', type: 'rounded_rect', x: 206, y: 74, width: 186, height: 48, text: 'Control Unit' },
        { id: 'alu', type: 'rounded_rect', x: 206, y: 136, width: 186, height: 48, text: 'ALU + Registers' },
        { id: 'mem', type: 'rounded_rect', x: 186, y: 234, width: 226, height: 54, text: 'Main Memory (RAM)' },
        { id: 'out_dev', type: 'rounded_rect', x: 472, y: 120, width: 130, height: 58, text: 'Output' },
        { id: 'a1', type: 'arrow', from: 'in_dev', to: 'cpu' },
        { id: 'a2', type: 'arrow', from: 'cpu', to: 'out_dev' },
        { id: 'a3', type: 'double_arrow', from: 'cpu', to: 'mem', label: 'Bus' },
      ],
    },
  },
  {
    id: 'coa-pipeline',
    subject: 'COA',
    title: '5-Stage CPU Pipeline Waterfall',
    desc: 'IF/ID/EX/MEM/WB stages with stall bubble hatching.',
    kind: 'markup',
    snippet: '[sketch:\n  title "5-Stage Instruction Pipeline"\n  pipeline at=(0, 0) rows="ADD R1,R2: IF ID EX MEM WB | SUB R3,R1: _ IF ID STALL EX MEM | AND R4,R5: _ _ IF ID EX MEM WB"\n]',
  },
  {
    id: 'coa-bitfield',
    subject: 'COA',
    title: '32-Bit Instruction Word Format',
    desc: 'MIPS-style Opcode, Rs, Rt, Rd, Shamt, Funct fields.',
    kind: 'markup',
    snippet: '[DIAGRAM: bitfield | bits=32 | fields=Opcode:6,Rs:5,Rt:5,Rd:5,Shamt:5,Funct:6]',
  },
  {
    id: 'coa-mem-hierarchy',
    subject: 'COA',
    title: 'Memory Hierarchy Levels',
    desc: 'Registers → L1/L2 Cache → RAM → SSD/HDD.',
    kind: 'json',
    diagram: {
      schemaVersion: 1, type: 'diagram', id: 'coa-mem', title: 'Memory Hierarchy', width: 580, height: 290,
      style: { renderMode: 'handwritten', strokeWidth: 1.8, roughness: 0.6, fontSize: 16, seed: 3190 },
      elements: [
        { id: 'l1', type: 'rounded_rect', x: 205, y: 30, width: 170, height: 44, text: 'Registers (Fastest)' },
        { id: 'l2', type: 'rounded_rect', x: 165, y: 88, width: 250, height: 44, text: 'L1 / L2 / L3 Cache (SRAM)' },
        { id: 'l3', type: 'rounded_rect', x: 120, y: 146, width: 340, height: 44, text: 'Main Memory (DRAM)' },
        { id: 'l4', type: 'rounded_rect', x: 75, y: 204, width: 430, height: 44, text: 'Secondary Storage (SSD / HDD)' },
        { id: 'dim', type: 'dimension', x: 38, y: 40, x2: 38, y2: 242, label: 'Speed' },
      ],
    },
  },

  // ===================== 6. OPERATING SYSTEMS =====================
  {
    id: 'os-process-states',
    subject: 'Operating Systems',
    title: '5-State Process Lifecycle',
    desc: 'New → Ready → Running ↔ Waiting → Terminated.',
    kind: 'json',
    diagram: {
      schemaVersion: 1, type: 'diagram', id: 'os-states', title: '5-State Process Diagram', width: 640, height: 290,
      style: { renderMode: 'handwritten', strokeWidth: 1.8, roughness: 0.62, fontSize: 16, seed: 5112 },
      elements: [
        { id: 'new', type: 'ellipse', x: 24, y: 86, width: 92, height: 50, text: 'New' },
        { id: 'ready', type: 'ellipse', x: 172, y: 86, width: 102, height: 50, text: 'Ready' },
        { id: 'run', type: 'ellipse', x: 342, y: 86, width: 112, height: 50, text: 'Running' },
        { id: 'term', type: 'ellipse', x: 512, y: 86, width: 112, height: 50, text: 'Terminated' },
        { id: 'wait', type: 'ellipse', x: 256, y: 202, width: 116, height: 50, text: 'Waiting' },
        { id: 'e1', type: 'arrow', from: 'new', to: 'ready', label: 'admit' },
        { id: 'e2', type: 'arrow', from: 'ready', to: 'run', label: 'dispatch' },
        { id: 'e3', type: 'arrow', from: 'run', to: 'term', label: 'exit' },
        { id: 'e4', type: 'arrow', from: 'run', to: 'wait', label: 'I/O wait' },
        { id: 'e5', type: 'arrow', from: 'wait', to: 'ready', label: 'I/O done' },
      ],
    },
  },
  {
    id: 'os-gantt',
    subject: 'Operating Systems',
    title: 'CPU Scheduling Gantt Chart',
    desc: 'FCFS / SJF / Round-Robin process timeline bars.',
    kind: 'markup',
    snippet: '[sketch:\n  title "CPU Scheduling Gantt Chart"\n  gantt at=(0, 0) tasks="P1:0..4, P2:4..7, P3:7..11, P4:11..13"\n]',
  },
  {
    id: 'os-paging',
    subject: 'Operating Systems',
    title: 'Paging Address Translation',
    desc: 'Logical address (p, d) → Page Table → Physical frame (f, d).',
    kind: 'json',
    diagram: {
      schemaVersion: 1, type: 'diagram', id: 'os-paging', title: 'Paging Hardware', width: 620, height: 260,
      style: { renderMode: 'handwritten', strokeWidth: 1.8, roughness: 0.6, fontSize: 16, seed: 4820 },
      elements: [
        { id: 'cpu', type: 'rounded_rect', x: 26, y: 98, width: 100, height: 56, text: 'CPU (p, d)' },
        { id: 'pt', type: 'rectangle', x: 220, y: 50, width: 140, height: 152, text: 'Page Table' },
        { id: 'pm', type: 'rectangle', x: 460, y: 50, width: 130, height: 152, text: 'RAM (f, d)' },
        { id: 'a1', type: 'arrow', from: 'cpu', to: 'pt', label: 'page # p' },
        { id: 'a2', type: 'arrow', from: 'pt', to: 'pm', label: 'frame f' },
        { id: 'off', type: 'polyline', points: [[76, 154], [76, 224], [525, 224], [525, 202]] },
        { id: 'ol', type: 'text', x: 300, y: 240, text: 'offset d (direct)' },
      ],
    },
  },

  // ===================== 7. DBMS =====================
  {
    id: 'dbms-er-diagram',
    subject: 'DBMS',
    title: 'ER Diagram (Student–Course)',
    desc: 'Entities, relationship diamond, and cardinality M:N.',
    kind: 'json',
    diagram: {
      schemaVersion: 1, type: 'diagram', id: 'dbms-er', title: 'ER Diagram', width: 620, height: 250,
      style: { renderMode: 'handwritten', strokeWidth: 1.8, roughness: 0.62, fontSize: 16, seed: 7119 },
      elements: [
        { id: 'stu', type: 'rectangle', x: 36, y: 96, width: 140, height: 58, text: 'STUDENT' },
        { id: 'rel', type: 'polygon', points: [[310, 82], [386, 125], [310, 168], [234, 125]] },
        { id: 'rtxt', type: 'text', x: 310, y: 125, text: 'Enrolls' },
        { id: 'crs', type: 'rectangle', x: 444, y: 96, width: 140, height: 58, text: 'COURSE' },
        { id: 'id_a', type: 'ellipse', x: 48, y: 26, width: 92, height: 38, text: 'RollNo' },
        { id: 'e1', type: 'line', x: 176, y: 125, x2: 234, y2: 125 },
        { id: 'e2', type: 'line', x: 386, y: 125, x2: 444, y2: 125 },
        { id: 'e3', type: 'line', x: 94, y: 64, x2: 94, y2: 96 },
        { id: 'm', type: 'text', x: 205, y: 110, text: 'M' },
        { id: 'n', type: 'text', x: 415, y: 110, text: 'N' },
      ],
    },
  },
  {
    id: 'dbms-tx-states',
    subject: 'DBMS',
    title: 'Transaction State Diagram',
    desc: 'Active → Partially Committed → Committed / Failed → Aborted.',
    kind: 'json',
    diagram: {
      schemaVersion: 1, type: 'diagram', id: 'dbms-tx', title: 'Transaction States', width: 640, height: 270,
      style: { renderMode: 'handwritten', strokeWidth: 1.8, roughness: 0.6, fontSize: 16, seed: 8421 },
      elements: [
        { id: 'act', type: 'rounded_rect', x: 30, y: 108, width: 110, height: 48, text: 'Active' },
        { id: 'pc', type: 'rounded_rect', x: 210, y: 40, width: 160, height: 48, text: 'Partially Commit' },
        { id: 'com', type: 'rounded_rect', x: 455, y: 40, width: 130, height: 48, text: 'Committed' },
        { id: 'fail', type: 'rounded_rect', x: 230, y: 176, width: 120, height: 48, text: 'Failed' },
        { id: 'abt', type: 'rounded_rect', x: 455, y: 176, width: 130, height: 48, text: 'Aborted' },
        { id: 'a1', type: 'arrow', from: 'act', to: 'pc' },
        { id: 'a2', type: 'arrow', from: 'pc', to: 'com' },
        { id: 'a3', type: 'arrow', from: 'act', to: 'fail' },
        { id: 'a4', type: 'arrow', from: 'pc', to: 'fail' },
        { id: 'a5', type: 'arrow', from: 'fail', to: 'abt' },
      ],
    },
  },

  // ===================== 8. COMPUTER NETWORKS =====================
  {
    id: 'cn-osi-7layer',
    subject: 'Computer Networks',
    title: 'OSI 7-Layer Reference Model',
    desc: 'Application, Presentation, Session, Transport, Network, Data Link, Physical.',
    kind: 'json',
    diagram: {
      schemaVersion: 1, type: 'diagram', id: 'cn-osi', title: 'OSI 7-Layer Model', width: 520, height: 340,
      style: { renderMode: 'handwritten', strokeWidth: 1.7, roughness: 0.55, fontSize: 16, seed: 7007 },
      elements: [
        { id: 'l7', type: 'rounded_rect', x: 110, y: 20, width: 300, height: 36, text: '7. Application (HTTP / DNS)' },
        { id: 'l6', type: 'rounded_rect', x: 110, y: 64, width: 300, height: 36, text: '6. Presentation (TLS / Codec)' },
        { id: 'l5', type: 'rounded_rect', x: 110, y: 108, width: 300, height: 36, text: '5. Session' },
        { id: 'l4', type: 'rounded_rect', x: 110, y: 152, width: 300, height: 36, text: '4. Transport (TCP / UDP)' },
        { id: 'l3', type: 'rounded_rect', x: 110, y: 196, width: 300, height: 36, text: '3. Network (IP / Routing)' },
        { id: 'l2', type: 'rounded_rect', x: 110, y: 240, width: 300, height: 36, text: '2. Data Link (MAC / Ethernet)' },
        { id: 'l1', type: 'rounded_rect', x: 110, y: 284, width: 300, height: 36, text: '1. Physical (Bits / Wire)' },
      ],
    },
  },
  {
    id: 'cn-tcp-handshake',
    subject: 'Computer Networks',
    title: 'TCP 3-Way Handshake',
    desc: 'SYN, SYN-ACK, ACK sequence between Client & Server.',
    kind: 'json',
    diagram: {
      schemaVersion: 1, type: 'diagram', id: 'cn-handshake', title: 'TCP 3-Way Handshake', width: 580, height: 280,
      style: { renderMode: 'handwritten', strokeWidth: 1.8, roughness: 0.55, fontSize: 16, seed: 3311 },
      elements: [
        { id: 'cl', type: 'rounded_rect', x: 70, y: 24, width: 120, height: 42, text: 'Client' },
        { id: 'sv', type: 'rounded_rect', x: 390, y: 24, width: 120, height: 42, text: 'Server' },
        { id: 'lc', type: 'line', x: 130, y: 66, x2: 130, y2: 256, dashed: true },
        { id: 'ls', type: 'line', x: 450, y: 66, x2: 450, y2: 256, dashed: true },
        { id: 'm1', type: 'arrow', x: 130, y: 98, x2: 450, y2: 132, label: '1. SYN (seq = x)' },
        { id: 'm2', type: 'arrow', x: 450, y: 152, x2: 130, y2: 186, label: '2. SYN-ACK (seq=y, ack=x+1)' },
        { id: 'm3', type: 'arrow', x: 130, y: 204, x2: 450, y2: 238, label: '3. ACK (ack = y+1)' },
      ],
    },
  },
  {
    id: 'cn-packet-header',
    subject: 'Computer Networks',
    title: 'TCP/IP Packet Header Strip',
    desc: 'Byte-aligned 32-bit network header diagram.',
    kind: 'markup',
    snippet: '[sketch:\n  title "TCP Header Format"\n  packet at=(0, 0) bits=32 fields="Src Port:16, Dst Port:16, Seq Number:32, Ack Number:32"\n]',
  },

  // ===================== 9. TOC & COMPILER =====================
  {
    id: 'toc-dfa',
    subject: 'TOC & Compiler',
    title: 'Minimal DFA (Ends with "01")',
    desc: 'State machine with transitions & accepting state.',
    kind: 'markup',
    snippet: '[DIAGRAM: dfa | states=q0,q1,q2 | accept=q2 | edges=q0->q1:0,q1->q2:1,q0->q0:1,q1->q1:0,q2->q1:0]',
  },
  {
    id: 'cd-pipeline',
    subject: 'TOC & Compiler',
    title: 'Compiler Phases Pipeline',
    desc: 'Lexer → Parser → Semantic → IR → Optimizer → Codegen.',
    kind: 'markup',
    snippet: '[sketch:\n  title "Compiler Phases"\n  dag dir=LR edges="Lexer->Parser->Semantic->IR->Codegen"\n]',
  },

  // ===================== 10. CONTROL SYSTEMS & SIGNALS =====================
  {
    id: 'cs-closed-loop',
    subject: 'Control & Signals',
    title: 'Closed-Loop Feedback System',
    desc: 'Summing junction, controller G(s), plant, negative feedback H(s).',
    kind: 'json',
    diagram: {
      schemaVersion: 1, type: 'diagram', id: 'ctrl-fb', title: 'Closed-Loop Control System', width: 640, height: 260,
      style: { renderMode: 'handwritten', strokeWidth: 1.8, roughness: 0.58, fontSize: 16, seed: 4044 },
      elements: [
        { id: 'r', type: 'text', x: 42, y: 100, text: 'R(s)' },
        { id: 'sum', type: 'circle', x: 136, y: 100, radius: 22, text: 'Σ' },
        { id: 'g', type: 'rectangle', x: 240, y: 72, width: 170, height: 56, text: 'G(s) Plant' },
        { id: 'c', type: 'text', x: 580, y: 100, text: 'C(s)' },
        { id: 'h', type: 'rectangle', x: 255, y: 184, width: 140, height: 48, text: 'H(s) Feedback' },
        { id: 'a1', type: 'arrow', x: 66, y: 100, x2: 114, y2: 100 },
        { id: 'a2', type: 'arrow', from: 'sum', to: 'g', label: 'E(s)' },
        { id: 'a3', type: 'arrow', x: 410, y: 100, x2: 548, y2: 100 },
        { id: 'a4', type: 'polyline', points: [[490, 100], [490, 208], [395, 208]] },
        { id: 'a5', type: 'polyline', points: [[255, 208], [136, 208], [136, 122]] },
        { id: 'neg', type: 'text', x: 120, y: 132, text: '−' },
      ],
    },
  },

  // ===================== 11. MECHANICS & THERMODYNAMICS =====================
  {
    id: 'mech-incline',
    subject: 'Mechanics & Thermo',
    title: 'Inclined Plane Free-Body Diagram',
    desc: 'Ramp block with mg, N, friction fk & resolved components.',
    kind: 'markup',
    snippet: '[sketch:\n  title "Inclined Plane FBD"\n  incline at=(0, 0) angle=30 mass="$m$" friction="$f_k$" components=true\n]',
  },
  {
    id: 'mech-atwood',
    subject: 'Mechanics & Thermo',
    title: 'Atwood Pulley Machine',
    desc: 'Pulley tangent ropes & hanging masses m1, m2.',
    kind: 'markup',
    snippet: '[sketch:\n  title "Atwood Machine"\n  atwood at=(0, 0) r=28 m1="$m_1$" m2="$m_2$"\n]',
  },
  {
    id: 'mech-beam-sfd',
    subject: 'Mechanics & Thermo',
    title: 'Simply Supported Beam',
    desc: 'Pin/roller supports, central point load W & reaction forces.',
    kind: 'json',
    diagram: {
      schemaVersion: 1, type: 'diagram', id: 'mech-beam', title: 'Simply Supported Beam', width: 620, height: 250,
      style: { renderMode: 'handwritten', strokeWidth: 1.8, roughness: 0.55, fontSize: 16, seed: 7330 },
      elements: [
        { id: 'beam', type: 'rectangle', x: 80, y: 120, width: 460, height: 22 },
        { id: 'supA', type: 'polygon', points: [[110, 142], [88, 178], [132, 178]] },
        { id: 'supB', type: 'polygon', points: [[510, 142], [488, 178], [532, 178]] },
        { id: 'load', type: 'arrow', x: 310, y: 40, x2: 310, y2: 118, strokeColor: '#8f1d2c', label: 'W (Point Load)' },
        { id: 'ra', type: 'arrow', x: 110, y: 218, x2: 110, y2: 180, label: 'RA = W/2' },
        { id: 'rb', type: 'arrow', x: 510, y: 218, x2: 510, y2: 180, label: 'RB = W/2' },
        { id: 'span', type: 'dimension', x: 110, y: 232, x2: 510, y2: 232, label: 'Span L' },
      ],
    },
  },
  {
    id: 'mech-carnot',
    subject: 'Mechanics & Thermo',
    title: 'Carnot Cycle (P–V Diagram)',
    desc: 'Isothermal & adiabatic reversible expansion/compression loop.',
    kind: 'json',
    diagram: {
      schemaVersion: 1, type: 'diagram', id: 'mech-carnot', title: 'Carnot P-V Cycle', width: 580, height: 290,
      style: { renderMode: 'handwritten', strokeWidth: 1.8, roughness: 0.55, fontSize: 16, seed: 4199 },
      elements: [
        { id: 'ax', type: 'axes', x: 84, y: 30, width: 420, height: 214 },
        { id: 'p12', type: 'polyline', strokeColor: '#8f1d2c', points: [[148, 70], [218, 108], [292, 134]] },
        { id: 'p23', type: 'polyline', points: [[292, 134], [344, 178], [414, 212]] },
        { id: 'p34', type: 'polyline', strokeColor: '#1b3b8c', points: [[414, 212], [326, 200], [238, 180]] },
        { id: 'p41', type: 'polyline', points: [[238, 180], [184, 128], [148, 70]] },
        { id: 't1', type: 'text', x: 138, y: 58, text: '1 (TH)' },
        { id: 't2', type: 'text', x: 304, y: 122, text: '2' },
        { id: 't3', type: 'text', x: 426, y: 204, text: '3 (TL)' },
        { id: 't4', type: 'text', x: 222, y: 194, text: '4' },
        { id: 'px', type: 'text', x: 300, y: 270, text: 'Volume (V)' },
        { id: 'py', type: 'text', x: 46, y: 135, text: 'P' },
      ],
    },
  },
  {
    id: 'mech-stress-strain',
    subject: 'Mechanics & Thermo',
    title: 'Stress–Strain Curve (Mild Steel)',
    desc: 'Elastic limit, yield point, UTS & fracture point.',
    kind: 'json',
    diagram: {
      schemaVersion: 1, type: 'diagram', id: 'mech-ss', title: 'Stress-Strain Curve', width: 580, height: 290,
      style: { renderMode: 'handwritten', strokeWidth: 1.8, roughness: 0.55, fontSize: 16, seed: 6601 },
      elements: [
        { id: 'ax', type: 'axes', x: 80, y: 34, width: 420, height: 210 },
        { id: 'crv', type: 'polyline', strokeColor: '#8f1d2c', points: [[80, 244], [148, 128], [166, 120], [190, 126], [308, 66], [420, 112]] },
        { id: 'yl', type: 'text', x: 166, y: 100, text: 'Yield Pt' },
        { id: 'ut', type: 'text', x: 308, y: 48, text: 'UTS' },
        { id: 'fr', type: 'text', x: 432, y: 132, text: 'Fracture' },
        { id: 'sx', type: 'text', x: 300, y: 270, text: 'Strain (ε)' },
        { id: 'sy', type: 'text', x: 44, y: 135, text: 'σ' },
      ],
    },
  },
  {
    id: 'mech-vector-field',
    subject: 'Mechanics & Thermo',
    title: '2D Vector Field (Quiver)',
    desc: 'Rotating vector field plot fx = -y, fy = x.',
    kind: 'markup',
    snippet: '[sketch:\n  title "Vector Field"\n  vectorfield at=(0, 0) fx="-y" fy="x"\n]',
  },

  // ===================== 12. CHEMISTRY =====================
  {
    id: 'chem-galvanic',
    subject: 'Chemistry',
    title: 'Galvanic (Daniell) Cell',
    desc: 'Zn anode, Cu cathode, salt bridge & electron flow.',
    kind: 'json',
    diagram: {
      schemaVersion: 1, type: 'diagram', id: 'chem-daniell', title: 'Daniell Galvanic Cell', width: 620, height: 280,
      style: { renderMode: 'handwritten', strokeWidth: 1.8, roughness: 0.55, fontSize: 16, seed: 6204 },
      elements: [
        { id: 'b1', type: 'rectangle', x: 70, y: 108, width: 160, height: 120 },
        { id: 'b2', type: 'rectangle', x: 390, y: 108, width: 160, height: 120 },
        { id: 'b1t', type: 'text', x: 162, y: 204, text: 'ZnSO4 (aq)', fontSize: 15 },
        { id: 'b2t', type: 'text', x: 456, y: 204, text: 'CuSO4 (aq)', fontSize: 15 },
        { id: 'zn', type: 'rectangle', x: 96, y: 74, width: 28, height: 102, text: 'Zn' },
        { id: 'cu', type: 'rectangle', x: 496, y: 74, width: 28, height: 102, text: 'Cu' },
        { id: 'sb', type: 'polyline', points: [[198, 168], [198, 88], [422, 88], [422, 168]] },
        { id: 'sbl', type: 'text', x: 310, y: 74, text: 'Salt Bridge (KCl)' },
        { id: 'ef', type: 'arrow', x: 110, y: 42, x2: 510, y2: 42, strokeColor: '#8f1d2c', label: 'e− flow' },
        { id: 'w1', type: 'line', x: 110, y: 74, x2: 110, y2: 42 },
        { id: 'w2', type: 'line', x: 510, y: 74, x2: 510, y2: 42 },
        { id: 'an', type: 'text', x: 150, y: 252, text: 'Anode (−)' },
        { id: 'ca', type: 'text', x: 470, y: 252, text: 'Cathode (+)' },
      ],
    },
  },
  {
    id: 'chem-chair',
    subject: 'Chemistry',
    title: 'Cyclohexane Chair Conformation',
    desc: 'Axial/equatorial bonds with ring substituents.',
    kind: 'markup',
    snippet: '[sketch:\n  title "Cyclohexane Chair"\n  chair at=(0, 0) axial="1:OH, 4:CH3" equatorial="2:Br"\n]',
  },
  {
    id: 'chem-newman',
    subject: 'Chemistry',
    title: 'Newman Projection (Staggered)',
    desc: 'Front Y-bonds and rear dihedral substituents.',
    kind: 'markup',
    snippet: '[sketch:\n  title "Newman Projection"\n  newman at=(0, 0) angle=60 front="CH3,H,H" back="Br,H,CH3"\n]',
  },
  {
    id: 'chem-chain',
    subject: 'Chemistry',
    title: 'Organic Skeletal Carbon Chain',
    desc: '120° zig-zag backbone with double, wedge & dash bonds.',
    kind: 'markup',
    snippet: '[sketch:\n  title "Skeletal Ketone"\n  chain at=(0, 0) carbons=6 bonds="2:=, 5:#" branches="4:=O, 3:^OH, 5:_Br"\n]',
  },

  // ===================== 13. ENGINEERING MATHEMATICS =====================
  {
    id: 'math-normal-dist',
    subject: 'Eng. Math',
    title: 'Normal Distribution (Bell Curve)',
    desc: 'Mean μ, standard deviations ±1σ, ±2σ, empirical rule.',
    kind: 'json',
    diagram: {
      schemaVersion: 1, type: 'diagram', id: 'math-gauss', title: 'Normal Distribution', width: 600, height: 270,
      style: { renderMode: 'handwritten', strokeWidth: 1.8, roughness: 0.55, fontSize: 16, seed: 9411 },
      elements: [
        { id: 'ax', type: 'axes', x: 64, y: 36, width: 472, height: 186 },
        { id: 'bell', type: 'polyline', strokeColor: '#1b3b8c', points: [[86, 218], [136, 212], [182, 186], [228, 122], [272, 68], [300, 56], [328, 68], [372, 122], [418, 186], [464, 212], [514, 218]] },
        { id: 'ml', type: 'line', x: 300, y: 56, x2: 300, y2: 222, dashed: true },
        { id: 'mu', type: 'text', x: 300, y: 242, text: 'μ' },
        { id: 's1', type: 'text', x: 228, y: 242, text: 'μ−σ' },
        { id: 's2', type: 'text', x: 372, y: 242, text: 'μ+σ' },
        { id: 'lbl', type: 'text', x: 432, y: 80, text: '68% within ±1σ' },
      ],
    },
  },
  {
    id: 'math-surface3d',
    subject: 'Eng. Math',
    title: '3D Saddle Surface z = f(x, y)',
    desc: 'Painter-sorted 3D mesh with hidden-line removal.',
    kind: 'markup',
    snippet: '[sketch:\n  title "3D Saddle Surface"\n  surface3d at=(0, 0) fn="0.35*(x^2 - y^2)" xrange=(-2.5,2.5) yrange=(-2.5,2.5) steps=10\n]',
  },
  {
    id: 'math-riemann',
    subject: 'Eng. Math',
    title: 'Midpoint Riemann Sum',
    desc: 'Hatched numerical integration rectangles under curve.',
    kind: 'markup',
    snippet: '[sketch:\n  title "Riemann Sum"\n  riemann at=(0, 0) fn="0.2*x^2 + 0.5" domain=(0,4) n=6 method=mid\n]',
  },
  {
    id: 'math-venn',
    subject: 'Eng. Math',
    title: '3-Set Boolean Shaded Venn',
    desc: 'Arbitrary Boolean expression shading (A&B)-C.',
    kind: 'markup',
    snippet: '[sketch:\n  title "Venn Diagram"\n  venn at=(0, 0) sets="A,B,C" shade="(A&B)-C"\n]',
  },
  {
    id: 'math-slopefield',
    subject: 'Eng. Math',
    title: 'ODE Slope Field (RK4 Curves)',
    desc: 'Tangent slope ticks with forward/backward RK4 trajectories.',
    kind: 'markup',
    snippet: '[sketch:\n  title "ODE Slope Field"\n  slopefield at=(0, 0) dy="x - y" solutions="(-2, 1.5), (-2, -0.5)"\n]',
  },
  {
    id: 'math-matrixgrid',
    subject: 'Eng. Math',
    title: '2×2 Matrix Linear Transform',
    desc: 'Transformed grid, basis vectors i\'/j\', determinant area.',
    kind: 'markup',
    snippet: '[sketch:\n  title "Matrix Transformation"\n  matrixgrid at=(0, 0) matrix="1.4, 0.5, 0.3, 1.1" range=2 det=true\n]',
  },
];
