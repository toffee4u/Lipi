/**
 * Lipi Editable Template Library — 16 genuine editable templates covering study,
 * engineering, science, journaling, planning, and technical diagrams.
 */

export interface LipiTemplate {
  id: string;
  title: string;
  category: 'Study' | 'Engineering' | 'Science' | 'Planning' | 'Personal' | 'Diagrams';
  description: string;
  fontFamily: string;
  inkKey: string;
  paperId: string;
  pageSize: string;
  content: string;
}

export const TEMPLATE_CATEGORIES = ['All', 'Study', 'Engineering', 'Science', 'Planning', 'Personal', 'Diagrams'] as const;

export const LIPI_TEMPLATES: LipiTemplate[] = [
  {
    id: 'classroom-notes',
    title: 'Classroom Lecture Notes',
    category: 'Study',
    description: 'Clean ruled notes with headings, key definitions, and recap points.',
    fontFamily: 'Handlee',
    inkKey: 'ballpoint_blue',
    paperId: 'college_ruled',
    pageSize: 'a4',
    content: `# Lecture Notes — Introduction to Waves

Date: 28 December  |  Unit 3: Oscillations

## Key Definitions
- Wavelength ($\lambda$): distance between consecutive crests.
- Frequency ($f$): oscillations completed per second (Hz).
- Wave speed connects both quantities:

$$ v = f \\lambda $$

## Important Note
Transverse waves oscillate ~~parallel~~ perpendicular to the direction of propagation. Mechanical waves always require a medium, whereas electromagnetic waves travel through vacuum at $c \\approx 3 \\times 10^8$ m/s.

## Summary Questions
1. Derive the phase difference for a path difference of $\\lambda / 4$.
2. Compare standing waves with progressive waves.`,
  },
  {
    id: 'engineering-notes',
    title: 'Engineering Systems Notes',
    category: 'Engineering',
    description: 'Kalam technical print on engineering quad grid with pipeline and bitfield.',
    fontFamily: 'Kalam',
    inkKey: 'gel_navy',
    paperId: 'engineering_grid',
    pageSize: 'a4',
    content: `# Computer Organization — Pipeline & ISA

## 32-Bit Instruction Word Format
[DIAGRAM: bitfield | bits=32 | fields=Opcode:6,Rs:5,Rt:5,Rd:5,Shamt:5,Funct:6]

## Five-Stage Instruction Pipeline
[sketch:
  title "Pipeline Timing"
  pipeline at=(0, 0) rows="ADD R1,R2: IF ID EX MEM WB | SUB R3,R1: _ IF ID STALL EX MEM"
]

Speedup for $n$ instructions on a $k$-stage pipeline:
$$ S = \\frac{n \\cdot k}{k + (n - 1)} $$`,
  },
  {
    id: 'physics-notes',
    title: 'Physics — Mechanics & Optics',
    category: 'Science',
    description: 'Inclined plane FBD, thin-lens ray tracing, and kinematics equations.',
    fontFamily: 'Caveat',
    inkKey: 'ballpoint_blue',
    paperId: 'ruled_margin',
    pageSize: 'a4',
    content: `# Physics Chapter: Forces & Thin Lenses

## Block on an Inclined Plane
[sketch:
  title "Free-Body Diagram"
  incline at=(0, 0) angle=30 mass="$m$" friction="$f_k$" components=true
]

Newton's second law along the slope:
$$ m a = m g \\sin\\theta - \\mu_k m g \\cos\\theta $$

## Thin Convex Lens Ray Trace
[sketch:
  title "Real Image Formation"
  optics at=(0, 0) kind=convex f=65 u=125 h=40
]

$$ \\frac{1}{f} = \\frac{1}{v} - \\frac{1}{u} $$`,
  },
  {
    id: 'math-solutions',
    title: 'Mathematics Problem Solutions',
    category: 'Science',
    description: 'Step-by-step calculus integrals, matrices, and piecewise cases.',
    fontFamily: 'Patrick Hand',
    inkKey: 'pilot_black',
    paperId: 'double_margin',
    pageSize: 'a4',
    content: `# Calculus & Linear Algebra Solutions

## Problem 1 — Definite Integral
Evaluate the integral with nested square root:
$$ I = \\int_{0}^{\\pi} \\frac{\\sin(x) + \\sqrt{x^2 + 1}}{2\\alpha}\\,dx $$

## Problem 2 — Eigenvalue Matrix & Piecewise Function
$$ A = \\begin{bmatrix} \\lambda_1 & -\\omega \\\\ \\omega & \\lambda_2 \\end{bmatrix}, \\qquad g(x) = \\begin{cases} x^2 & x \\geq 0 \\\\ -x & x < 0 \\end{cases} $$

## Problem 3 — Midpoint Riemann Sum
[sketch:
  title "Midpoint Approximation"
  riemann at=(0, 0) fn="0.2*x^2 + 0.5" domain=(0,4) n=6 method=mid
]`,
  },
  {
    id: 'chemistry-notes',
    title: 'Organic Chemistry Notes',
    category: 'Science',
    description: 'Skeletal chains, stereochemistry wedges/dashes, chair, and Newman views.',
    fontFamily: 'Kalam',
    inkKey: 'ballpoint_blue',
    paperId: 'ruled_margin',
    pageSize: 'a4',
    content: `# Organic Chemistry — Conformations

## Skeletal Carbon Chain
[sketch:
  title "Substituted Alkene"
  chain at=(0, 0) carbons=6 bonds="2:=, 5:#" branches="3:^OH, 4:=O, 2:_Br"
]

## Cyclohexane Chair Conformation
[sketch:
  title "Lowest-Energy Chair"
  chair at=(0, 0) axial="1:OH, 4:CH3" equatorial="2:Br"
]

Bulky groups prefer equatorial positions to minimize 1,3-diaxial steric clash.

## Staggered Newman Projection
[sketch:
  title "C2-C3 Newman View"
  newman at=(0, 0) angle=60 front="CH3,H,H" back="Br,H,CH3"
]`,
  },
  {
    id: 'revision-sheet',
    title: 'Cornell Revision Sheet',
    category: 'Study',
    description: 'Cornell cue column, main notes, and bottom summary section.',
    fontFamily: 'Indie Flower',
    inkKey: 'pilot_black',
    paperId: 'cornell',
    pageSize: 'a4',
    content: `# Exam Revision — Graph Algorithms

## Breadth-First Search (BFS)
Explores vertices in concentric layers using a FIFO queue. Guarantees shortest path in unweighted graphs.
$$ T(V, E) = O(V + E) $$

## Depth-First Search (DFS)
Explores deeply along each branch before backtracking using recursion or a stack. Useful for topological sort and cycle detection.

[DIAGRAM: graph | nodes=A,B,C,D,E | edges=A-B,A-C,B-D,C-E,D-E | layout=circular]`,
  },
  {
    id: 'formula-sheet',
    title: 'Quick Formula Sheet (2 Cols)',
    category: 'Study',
    description: 'Dense two-column A4 reference sheet for exams.',
    fontFamily: 'Architects Daughter',
    inkKey: 'gel_navy',
    paperId: 'small_grid',
    pageSize: 'a4-2col',
    content: `@page size=a4-2col

# Engineering Formula Sheet

## Calculus
$$ \\frac{d}{dx}(x^n) = n x^{n-1} $$
$$ \\int u\\,dv = uv - \\int v\\,du $$
$$ \\lim_{n \\to \\infty} \\left(1 + \\frac{1}{n}\\right)^n = e $$

## Electromagnetics
$$ \\oint_C \\vec{F} \\cdot d\\vec{r} = \\iint_S (\\nabla \\times \\vec{F}) \\cdot d\\vec{S} $$
$$ V = I R, \\qquad P = V I = I^2 R $$

## Probability
$$ E\\left[\\frac{1}{X+1}\\right] = \\sum_{k=0}^{n} \\frac{1}{k+1}\\binom{n}{k} p^k (1-p)^{n-k} $$`,
  },
  {
    id: 'study-cheatsheet-a3',
    title: 'Chapter Wall Chart (A3 3-Col)',
    category: 'Study',
    description: 'Three-column A3 landscape chart combining diagrams, math, and prose.',
    fontFamily: 'Caveat',
    inkKey: 'ballpoint_blue',
    paperId: 'ruled_margin',
    pageSize: 'a3-landscape',
    content: `@page size=a3-landscape cols=3

# Spatial Cheat Sheet — CS & Math

## Discrete Logic
[DIAGRAM: kmap | vars=A,B,C,D | ones=0,2,5,7,8,10,13,15]

[sketch:
  title "Venn Diagram"
  venn at=(0, 0) sets="A,B,C" shade="(A&B)-C"
]

## Systems & Timing
[sketch:
  title "Clock & Bus"
  waveform at=(0, 0) signals="CLK:P......., D:0.1..0.., Q:x.01..0."
]

## 3D Saddle Surface
[sketch:
  title "z = 0.35(x² - y²)"
  surface3d at=(0, 0) fn="0.35*(x^2 - y^2)" xrange=(-2.5,2.5) yrange=(-2.5,2.5) steps=10
]`,
  },
  {
    id: 'lab-record',
    title: 'Laboratory Experiment Record',
    category: 'Science',
    description: 'Structured lab notebook page with aim, apparatus, readings table, and result.',
    fontFamily: 'Kalam',
    inkKey: 'ballpoint_blue',
    paperId: 'lab_notebook',
    pageSize: 'a4',
    content: `# Experiment 4: Ohm's Law Verification

## Aim
Verify the linear relationship between voltage ($V$) and current ($I$) across a fixed resistor.

## Apparatus
DC power supply, ammeter, voltmeter, unknown resistor $R$, connecting wires.

## Observation Table
[DIAGRAM: grid | cols=Trial,Voltage (V),Current (mA),Ratio R (Ohm) | rows=1~1.0~10.1~99;2~2.0~20.0~100;3~3.0~29.8~101;4~4.0~40.2~99.5]

## Result
Mean resistance: $R \\approx 99.9\\,\\Omega$. Graph of $V$ vs $I$ is a straight line through the origin.`,
  },
  {
    id: 'personal-journal',
    title: 'Personal Journal Entry',
    category: 'Personal',
    description: 'Warm cream paper with relaxed everyday handwriting.',
    fontFamily: 'La Belle Aurore',
    inkKey: 'fountain_pen',
    paperId: 'cream_paper',
    pageSize: 'a5',
    content: `# Sunday Evening Notes

A slow quiet afternoon with rain on the window and a fresh mug of tea. Finished sketching the notes I had been putting off all week, and somehow writing them out on paper made every idea feel calmer and clearer.

## Three Small Wins Today
- Took a long walk without checking my phone.
- Organized my study desk and sharpened pencils.
- Started a small reading list for next month.`,
  },
  {
    id: 'mind-map-template',
    title: 'Concept Mind Map',
    category: 'Diagrams',
    description: 'Central concept branching into linked subtopics.',
    fontFamily: 'Gochi Hand',
    inkKey: 'pilot_black',
    paperId: 'dot_grid',
    pageSize: 'a4',
    content: `# Study Mind Map — Neural Networks

[sketch:
  title "Core Concepts"
  node Root at=(160, 120) "Neural Nets"
  node A left="of Root" gap=60 "Weights"
  node B right="of Root" gap=60 "Activations"
  node C above="of Root" gap=55 "Loss Fn"
  node D below="of Root" gap=55 "Backprop"
  arrow Root -> A
  arrow Root -> B
  arrow Root -> C
  arrow Root -> D
]

## Short Notes
- Backpropagation computes gradients via the chain rule.
- Learning rate controls step size during gradient descent.`,
  },
  {
    id: 'meeting-notes',
    title: 'Meeting Minutes & Decisions',
    category: 'Planning',
    description: 'Clean structured meeting recap with attendees, agenda, and action items.',
    fontFamily: 'Neucha',
    inkKey: 'ballpoint_black',
    paperId: 'standard_ruled',
    pageSize: 'a4',
    content: `# Product Design Sync — Weekly Notes

Date: Monday, 10:00 AM  |  Attendees: Design, Engineering, QA

## Agenda
1. Review typography contrast in light and dark themes.
2. Finalize mobile bottom-sheet flow for paper selection.
3. Confirm PDF export fidelity at 300 DPI.

## Decisions
- Keep surfaces matte with zero decorative gradients.
- Default automatic corrections to OFF for clean readability.

## Action Items
- Ship accessibility keyboard shortcut audit (Fri).
- Run mobile viewport tests from 320px to 1920px.`,
  },
  {
    id: 'todo-list',
    title: 'Daily To-Do & Focus List',
    category: 'Planning',
    description: 'Dot-grid daily planner with top priorities and schedule.',
    fontFamily: 'Shadows Into Light Two',
    inkKey: 'fineliner',
    paperId: 'dot_grid',
    pageSize: 'a5',
    content: `# Today's Focus List

## Top 3 Priorities
- [ ] Finish chapter 4 problem set
- [ ] Clean up lab observation graph
- [ ] Review tomorrow's presentation slides

## Quick Errands
- [ ] Buy blue refill ink
- [ ] Return library book
- [ ] Reply to study group message

## Evening Reflection
Keep tomorrow light after 6 PM and read 20 pages.`,
  },
  {
    id: 'technical-diagrams',
    title: 'Digital Logic & Automata',
    category: 'Diagrams',
    description: 'Flip-flop conversion circuit, K-map, and minimal DFA.',
    fontFamily: 'Kalam',
    inkKey: 'ballpoint_blue',
    paperId: 'ruled_margin',
    pageSize: 'a4',
    content: `# Digital Logic Diagrams

## Minimal DFA Ending in "01"
[DIAGRAM: dfa | states=q0,q1,q2 | accept=q2 | edges=q0->q1:0,q1->q2:1,q0->q0:1,q1->q1:0,q2->q1:0]

## SR to T Flip-Flop
[DIAGRAM: schematic | type=flipflop | ff=SR | target=T]

$$ S = T \\cdot \\overline{Q_n}, \\qquad R = T \\cdot Q_n $$`,
  },
  {
    id: 'graph-paper-exercise',
    title: 'Coordinate Graph Exercise',
    category: 'Engineering',
    description: 'Plot functions, matrix transformations, and ODE slope fields on graph paper.',
    fontFamily: 'Architects Daughter',
    inkKey: 'gel_navy',
    paperId: 'coordinate_graph',
    pageSize: 'a4',
    content: `# Coordinate Geometry & Differential Equations

## 2x2 Matrix Shear Transformation
[sketch:
  title "Determinant Area"
  matrixgrid at=(0, 0) matrix="1.4, 0.5, 0.3, 1.1" range=2 det=true
]

## ODE Slope Field (dy/dx = x - y)
[sketch:
  title "Solution Curves"
  slopefield at=(0, 0) dy="x - y" solutions="(-2, 1.5), (-2, -0.5)"
]`,
  },
  {
    id: 'exam-answer-sheet',
    title: 'Exam Answer Sheet',
    category: 'Study',
    description: 'Formal ruled answer sheet with student header and double margin.',
    fontFamily: 'Edu TAS Beginner',
    inkKey: 'ballpoint_blue',
    paperId: 'exam_sheet',
    pageSize: 'a4',
    content: `# Answer 1: Electrostatics & Gauss's Law

Gauss's law states that the total electric flux through any closed surface equals the enclosed charge divided by $\\varepsilon_0$:

$$ \\oint_S \\vec{E} \\cdot d\\vec{A} = \\frac{Q_{\\text{enc}}}{\\varepsilon_0} $$

[sketch:
  title "Electric Dipole Field"
  charges at=(0, 0) q1=1 q2=-1 rays=10
]

For a point charge $q$ at the origin, spherical symmetry gives $E(r) = \\frac{q}{4\\pi\\varepsilon_0 r^2}$.`,
  },
];
