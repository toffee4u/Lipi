<p align="center">
  <img src="public/icons/lipi-logo-dark.svg" alt="Lipi — Make Digital Feel Human." width="300">
</p>

<h1 align="center">Lipi — The Human Handwriting Studio</h1>
<p align="center"><strong>Make Digital Feel Human.</strong><br/>Transform typed text, LaTeX equations, scientific diagrams, structured JSON, and imported documents into realistic, deterministic handwritten notebooks — 100% locally in the browser.</p>

---

## Key Features

- **56 Distinct Self-Hosted Handwriting Styles** — SIL OFL 1.1 & Apache-2.0 English handwriting fonts (lazy-loaded locally from `public/fonts/`, ~2.2 MB total), search, categories, favorites, recent list, custom preview text/size, and custom TTF/OTF/WOFF2 upload.
- **Deterministic Humanization Engine** — Built on Lipi's allographic glyph engine with kinematic pen-velocity ink pooling, elastic micro-strip warping, cursive entry/exit ligatures, word-level connected cursive mode, 8 presets, 15 independent sliders, and seeded reproducibility.
- **11 Writing Instruments & Ink Studio** — Blue/Black Ballpoint, Navy/Black Gel, Fountain Pen, Fine Liner, 2B Pencil, Mechanical Pencil, Broad Marker, Highlighter, and Red Pen — plus custom color, opacity, thickness, grain, feathering, and bleed.
- **Non-Destructive Corrections Engine** — 14 natural pen mistake/correction styles (single/double line cuts, multi-scratch, zigzag, rewrite above/beside, caret insertions, correction arrows, overwritten letters, ink dots, accidental strokes, smudges, eraser marks). Automatic corrections are **off by default** and never alter numbers or math expressions.
- **Advanced Paper Studio (31 Presets + 16 Physical Effects)** — Plain, ruled, wide/narrow/college ruled, single/double margin, double/four-line practice, square/dot/engineering/isometric/coordinate grids, lab/Cornell/exam/assignment sheets, legal pad, vintage/recycled/sketchbook/kraft, pastel tints, and custom uploaded paper. Clean printable vs realistic presentation modes with folds, creases, dog-ears, wrinkles, grain, binding, spiral rings, punched holes, torn edge, discoloration, illumination, and scanner look.
- **Scientific Diagrams & Math (Preserved Lipi Engine)** — Hand-drawn 2D math AST, Reingold-Tilford trees, Sugiyama DAGs, force graphs, A* orthogonal routing, digital timing waveforms, linked lists, B-trees, memory frames, CPU pipelines, Gantt charts, packet headers, organic chemistry (chains, wedges/dashes, chairs, Newman), Venn diagrams, Hasse posets, physics FBDs, Atwood pulleys, thin lenses, electric dipoles, vector fields, 3D Painter-sorted surfaces, Riemann sums, 2×2 matrix grids, and RK4 ODE slope fields.
- **Versioned JSON Diagram Studio (`schemaVersion: 1`)** — Live editor, strict validation, auto-format, SVG export, and 8 built-in examples (Process Flow, PN Junction, RC Circuit, Transformer, Convex Lens Ray Optics, Von Neumann Computer Architecture, Mind Map, Quadratic Axes Graph) with live anchor connectors.
- **Full-Document JSON (`schemaVersion: 1`)** — Import/export complete multi-page notebooks with prose, math, diagrams, corrections, paper configs, and seeds.
- **Live Equation Editor** — Powered by KaTeX with real-time validation (`trust: false`) and 15 scientific templates.
- **Drag-and-Drop Visual Canvas & Freehand Drawing** — Select, move, resize, rotate, snap to grid, alignment guides, layers (visibility, lock, z-order, group/ungroup), copy/paste/duplicate, plus pressure-sensitive `perfect-freehand` Pen, Pencil, Highlighter, Eraser, Line, Arrow, Rectangle, Circle, and Text tools.
- **Multi-Format Document Import** — TXT, Markdown, Lipi `.md` (with frontmatter), Lipi Document JSON, Diagram JSON, sanitized SVG (DOMPurify), PNG/JPG/WEBP, DOCX (`mammoth`), and PDF text extraction (`pdfjs-dist`, explicitly distinguishing extractable text vs scanned/image-only PDFs).
- **High-Quality Export** — Multi-page PDF (`pdf-lib`, exact physical mm→pt dimensions, metadata, no watermarks), PNG/JPG at genuine 150/300/600 DPI, multi-page image ZIP (`fflate`), SVG vector diagram export, and editable Lipi JSON.
- **Local-First IndexedDB & PWA** — Create, save, rename, duplicate, favorite, delete, search, autosave, rolling backups, crash recovery, and offline Service Worker shell (`public/sw.js`).
- **Strict Matte Editorial UI** — Dark charcoal matte (`#242329`), warm ivory stationery light theme (`#F5F3EF`), pastel lavender primary buttons, botanical litchi branding, Lora editorial serif headings, zero neon, zero glow, zero glassmorphism, zero UI gradients.
- **Responsive Desktop & Mobile** — Verified with zero horizontal overflow across 320, 360, 390, 430, 768, 1024, 1280, 1440, and 1920 px viewports.

---

## Screenshots

| Desktop Dark Theme | Desktop Light Theme |
|---|---|
| ![Lipi Desktop Dark](tests/visual/screenshots/desktop-dark.png) | ![Lipi Desktop Light](tests/visual/screenshots/desktop-light.png) |

| JSON Diagram Studio (PN Junction) | Mobile 360px Preview |
|---|---|
| ![JSON Diagram Studio](tests/visual/screenshots/desktop-json-diagram.png) | ![Mobile 360px Preview](tests/visual/screenshots/mobile-360-preview.png) |

---

## Quick Start

Requires **Node.js 18+**.

```bash
npm install
npm run dev          # Vite development server (http://localhost:5173)
npm run build        # Production build -> dist/
npm run preview      # Preview production build (http://localhost:4173)
```

### Verification & Testing Commands

```bash
npm run typecheck    # TypeScript check (tsc --noEmit)
npm test             # Vitest unit & integration suite
npm run test:e2e     # Playwright Chromium desktop & mobile E2E suite
npm run verify       # Preserved Lipi engine, sketch, spatial & skill guards
npm run verify:notes # Lipi notes store & MCP server checks
```

### Legacy Lipi MCP Server & CLI

Lipi's zero-dependency MCP server and notes CLI remain intact:

```bash
npm run mcp
npm run notes -- list
```

---

## Architecture Overview

See [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) for full details. Lipi wraps Lipi's preserved ES module renderer (`src/core/*`, `src/render/*`, `src/pipeline/*`) inside a modular React 19 + TypeScript + Zustand + Vite studio shell, keeping document state unified across the source editor, visual canvas, preview, IndexedDB storage, and export pipeline.

## Documentation

- [Architecture](docs/ARCHITECTURE.md)
- [Diagram JSON Schema v1](docs/DIAGRAM_SCHEMA.md)
- [Full-Document JSON Schema v1](docs/DOCUMENT_SCHEMA.md)
- [Handwriting Engine](docs/HANDWRITING_ENGINE.md)
- [Design System (Strict Matte)](docs/DESIGN_SYSTEM.md)
- [User Guide](docs/USER_GUIDE.md)
- [Testing & Verification](docs/TESTING.md)
- [Known Limitations](docs/KNOWN_LIMITATIONS.md)
- [Development Status](docs/DEVELOPMENT_STATUS.md)
- [Third-Party Notices](THIRD_PARTY_NOTICES.md)

## Security & Privacy

All rendering, parsing, import, storage, and export execute 100% locally in your browser. Imported SVGs are sanitized with DOMPurify and strict tag/attribute allowlists; diagram JSON never executes JavaScript; KaTeX runs with `trust: false`; production builds inject a strict Content Security Policy (`script-src 'self'; object-src 'none'; base-uri 'self'`).

## Deployment

Lipi builds to a purely static `dist/` directory compatible with GitHub Pages, Netlify, Cloudflare Pages, Vercel, or any static HTTP server.

## License & Attribution

MIT License. Built on [Lipi](https://github.com/toffee4u/Lipi) © 2026 Toffee 4u (`@toffee4u`, MIT). See [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md) for all bundled libraries and self-hosted font licenses.
