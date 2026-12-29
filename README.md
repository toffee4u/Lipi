<div align="center">

<img src="public/branding/lipi-logo.svg" alt="Lipi logo" width="90" height="90" />

# Lipi

**Make Digital Feel Human.**

Turn typed text, LaTeX equations, scientific sketches, and diagram JSON into realistic handwritten notebook pages — rendered entirely inside your browser.

**[Live Demo → lipi4u.vercel.app](https://lipi4u.vercel.app/)**

[![Live Demo](https://img.shields.io/badge/Live-lipi4u.vercel.app-C5B5E8?style=flat-square)](https://lipi4u.vercel.app/)
![Local-First](https://img.shields.io/badge/Privacy-100%25%20Local--First-8FBD9A?style=flat-square)
![A4 300/600 DPI](https://img.shields.io/badge/Output-A4%20300%20%2F%20600%20DPI-C8BBF2?style=flat-square)
![56 Handwriting Fonts](https://img.shields.io/badge/Fonts-56%20Handwriting-E6C79B?style=flat-square)
![MIT License](https://img.shields.io/badge/License-MIT-343238?style=flat-square)

[Live App](https://lipi4u.vercel.app/) · [Why Lipi](#why-lipi) · [How it works](#how-lipi-works) · [Desktop tour](#desktop-tour) · [Quick start](#quick-start) · [Tech stack](#tech-stack)

</div>

---

## Why Lipi

- **Local-first by design.** Nothing is ever uploaded — your writing, fonts, diagrams, and backups stay in your browser.
- **Real handwriting, not a font stamp.** A deterministic engine adds stroke jitter, baseline drift, and ink variation so no two letters look identical.
- **Built for science students & engineers.** LaTeX math, hand-drawn circuits, trees, graphs, K-maps, and a ready B.Tech diagram library.
- **Photographic paper realism.** Real A4 sheet textures, folds, wrinkles, shadows, and desk scenes under natural, warm, or night lighting.
- **Print-ready exports.** True A4 PDF at 300 / 600 DPI, plus PNG, JPEG, ZIP, and SVG.

---

## How Lipi Works

```mermaid
flowchart LR
  A["Text, LaTeX Math & Sketches"] --> B["Handwriting + Symbol Engine"]
  C["B.Tech Diagram Library / JSON"] --> B
  B --> D["A4 Paper & Realism Pipeline"]
  D --> E["Live Preview & Visual Canvas"]
  E --> F["PDF / PNG / JPEG / ZIP Export"]
```

Every page is rendered **100% client-side** using deterministic noise seeds, allograph character variation, paired math/symbol fonts, physical A4 paper textures, and hand-drawn vector diagrams — with no cloud uploads and no account required.

---

## Desktop Tour

### 1. Split Workspace — Dark Obsidian

Write Markdown notes, display equations (`$$ ... $$`), scratch-outs (`~~word~~`), and `[sketch:]` blocks on the left while your handwritten A4 page updates live on the right.

<p align="center">
  <img src="docs/screenshots/workspace-dark.png" alt="Lipi split workspace in dark obsidian theme" width="920" />
</p>

**How it works:** a single document store drives both the source editor and the live canvas at the same time, keeping prose, equations, sketches, and diagrams aligned on real A4 proportions (`210 × 297 mm`).

---

### 2. Split Workspace — Light Alabaster

Switch cleanly between dark, light, and system theme from the top-bar toggle or the Settings sheet.

<p align="center">
  <img src="docs/screenshots/workspace-light.png" alt="Lipi split workspace in light alabaster theme" width="920" />
</p>

**How it works:** every surface, pill rim, botanical leaf accent, and icon stroke binds to CSS custom properties, so switching themes is instant and never re-renders the notebook page.

---

### 3. Handwriting & Ink Studio

Pick one curated handwriting font for clean realism, optionally pair a Greek/math symbol font, and choose from 11 realistic pen and ink profiles — ballpoint, gel, fountain pen, fine liner, pencils, highlighter, and red pen.

<p align="center">
  <img src="docs/screenshots/handwriting-studio.png" alt="Lipi handwriting and ink studio" width="920" />
</p>

**How it works:** each glyph pulls subtle stroke jitter, baseline drift, and ink-opacity variation from a deterministic seed, so repeated letters never look identically stamped.

---

### 4. Paper & Realism Studio

Includes four real photographic white A4 sheets, plus Indian ruled, college register, and math-graph papers — with optional desk surfaces, folds, wrinkles, shadows, camera-capture simulation, and three focused lighting modes.

<p align="center">
  <img src="docs/screenshots/paper-realism.png" alt="Lipi paper and realism studio" width="920" />
</p>

**How it works:** handwriting and diagrams render onto an isolated layer clipped inside printable margins, then composite onto the paper texture, physical deformation, shadows, optional scene border, and shared lighting.

---

### 5. B.Tech Diagram & Sketch Library

Browse subject-wise diagrams and sketches spanning Eng. Math, Physics, BEE, ECE & Digital, DSA, COA, OS, DBMS, Computer Networks, TOC, Control & Signals, Mechanics & Thermo, and Chemistry — every card shows a real rendered handwritten preview.

<p align="center">
  <img src="docs/screenshots/btech-diagrams.png" alt="Lipi B.Tech diagram gallery" width="920" />
</p>

**How it works:** click **Insert** to drop a parametric `[sketch:]` block or an editable JSON diagram onto the page, or open the JSON diagram directly in the interactive Visual Diagram Editor. SVG uploads and Mermaid diagrams are supported too.

---

### 6. Mathematics & Equation Studio

Write or click ready-made engineering formulas (Laplace, Fourier, Taylor, Cauchy–Riemann, Stokes, Schrödinger, Maxwell, Shockley, op-amp gain, Nernst, ideal gas) with live validation before inserting.

<p align="center">
  <img src="docs/screenshots/math-studio.png" alt="Lipi mathematics and equation studio" width="920" />
</p>

**How it works:** equations are validated locally and rendered natively in handwritten strokes matching your active pen color — insert as a display block, inline, or as a draggable canvas object.

---

### 7. Humanization & Natural Corrections

Dial in baseline drift, line slant, and word-spacing variation, with optional non-destructive scratch-outs, rewrites, carets, and subtle pressure imperfections.

<p align="center">
  <img src="docs/screenshots/humanization.png" alt="Lipi humanization and corrections panel" width="920" />
</p>

**How it works:** adjustments recompute the seeded layout live while leaving your underlying text intact, so you can tune realism anytime without losing edits.

---

### 8. Interactive Visual Canvas

Switch to **Visual Canvas** mode to draw freehand with stylus or mouse, add shapes and text notes, and drag, resize, rotate, lock, or delete diagrams and images right on top of the A4 page.

<p align="center">
  <img src="docs/screenshots/visual-canvas.png" alt="Lipi interactive visual canvas mode" width="920" />
</p>

**How it works:** freehand strokes use smooth curve fitting and every object keeps exact A4 coordinates, with undo/redo history, snap-to-grid, and live rotation and cancel handles.

---

### 9. High-Resolution Export

Export a single page or an entire multi-page notebook directly from your browser as A4 PDF (300 or 600 DPI), PNG, JPEG, a ZIP of every page image, SVG, or a JSON backup.

<p align="center">
  <img src="docs/screenshots/export-modal.png" alt="Lipi export modal" width="920" />
</p>

**How it works:** the export pipeline re-renders pages at true physical A4 print resolution (`2480 × 3508 px` at 300 DPI or `4961 × 7016 px` at 600 DPI), so the file matches the on-screen preview exactly.

---

## Quick Start

```bash
npm install
npm run dev
```

Then open the printed local URL in your browser. Everything runs offline — no sign-in, no server.

### Useful Scripts

| Command | Purpose |
| --- | --- |
| `npm run dev` | Start the local Vite dev server |
| `npm run typecheck` | Run TypeScript type checking (`tsc --noEmit`) |
| `npm run build` | Build the production bundle into `dist/` |
| `npm test` | Run the Vitest unit suite |
| `npm run test:e2e` | Run the Playwright end-to-end and visual checks |
| `npm run generate:previews` | Re-render every B.Tech diagram preview from the live engine |

---

## Keyboard Shortcuts

| Shortcut | Action |
| --- | --- |
| `Ctrl / Cmd + K` | Open the command palette |
| `Ctrl / Cmd + S` | Save the notebook locally |
| `Ctrl / Cmd + Z` | Undo |
| `Ctrl / Cmd + Shift + Z` | Redo |
| `Ctrl / Cmd + D` | Duplicate the selected canvas object |
| `Arrow Keys` (`+ Shift`) | Nudge the selected canvas object |
| `Delete / Backspace` | Remove the selected canvas object |
| `Esc` | Close the active dialog or clear the selection |

---

## Tech Stack

- **UI & State:** React 19, TypeScript, Zustand, Hugeicons, Lora / Inter / JetBrains Mono
- **Handwriting, Math & Diagrams:** Canvas 2D, KaTeX, Mermaid, DOMPurify
- **Import & Export:** `pdf-lib`, `pdfjs-dist`, `mammoth`, `fflate`
- **Build & Test:** Vite, Vitest, Playwright

---

## License

Released under the [MIT License](LICENSE).

<div align="center">
<br />
<sub>Lipi — Make Digital Feel Human. Built for students who like their notes to feel real.</sub>
</div>
