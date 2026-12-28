# Changelog

## Lipi 1.0.0 — 2026-12-28

Built on Lipi v1.3.0 (MIT).

### Added
- Original matte botanical **Lipi litchi** brand identity (`lipi-mark.svg`, mono, dark/light wordmarks, PNG favicon and PWA icons).
- Strict matte design system (`src/styles/tokens.css`, `src/styles/app.css`) with dark charcoal, warm ivory light theme, and system mode — zero neon, zero glow, zero glassmorphism, zero UI gradients.
- Responsive React 19 + TypeScript + Zustand + Vite desktop studio (collapsible left sidebar, resizable split pane, 3 edit modes, contextual right inspector, status bar, `Ctrl+K` command palette) and mobile experience (Edit / Styles / Preview bottom tabs, bottom sheets, pinch-to-zoom).
- **56 self-hosted OFL/Apache-2.0 handwriting fonts** (`public/fonts/`, lazy-loaded on demand) + custom TTF/OTF/WOFF2 upload, favorites, recent list, categories, and live preview cards.
- **11 writing instruments** (blue/black ballpoint, navy/black gel, fountain pen, fine liner, 2B pencil, mechanical pencil, marker, highlighter, red pen) with grain, feathering, opacity, thickness, and custom hex color.
- **8 humanization presets**, 15 independent sliders, connected cursive word-level mode, deterministic seed control, and regenerate variation action.
- **Non-destructive Corrections Engine** (14 natural pen mistake/correction styles; auto mode disabled by default and math/number-safe).
- **Advanced Paper Studio**: 31 customizable presets, A3/A4/A5/A6/Letter/Legal/B5/Custom dimensions, portrait/landscape, custom uploaded paper, custom saved presets, and 16 physical paper effects with Clean vs Realistic toggle.
- **Versioned JSON Diagram Studio (`schemaVersion: 1`)** with 8 scientific/general examples (including PN junction, RC circuit, transformer, ray optics, computer architecture, mind map, math axes), anchor-aware connectors, validation, and SVG export.
- **Full-Document JSON (`schemaVersion: 1`)** import/export with multi-page notebook support.
- **Equation Editor** powered by KaTeX (`trust: false`) with 15 scientific templates.
- **Drag-and-drop Visual Canvas & Freehand Drawing** (`perfect-freehand` Pen, Pencil, Highlighter, Eraser, shapes, resize, rotate, alignment guides, grid snap, layers, locking, grouping).
- **Multi-format Importer**: TXT, MD, Lipi `.md`, Lipi JSON, Diagram JSON, sanitized SVG (DOMPurify), PNG/JPG/WEBP, DOCX (`mammoth`), and PDF text extraction (`pdfjs-dist`).
- **High-quality Exporter**: `pdf-lib` PDF with exact mm→pt page sizes, PNG/JPG at genuine 150/300/600 DPI, multi-page image ZIP (`fflate`), SVG, and Lipi JSON.
- **Local-first IndexedDB Project Manager** with autosave, rolling backups, crash recovery, search, favorites, and confirmation deletes.
- **Offline PWA shell** (`public/manifest.webmanifest`, `public/sw.js`).
- Vitest unit/integration suite, Playwright E2E desktop & mobile suite, and strict matte CSS audit.

### Preserved from Lipi v1.3.0
- Allographic glyph warping & velocity pooling (`src/render/glyph.js`)
- Universal 2D Math AST parser, measurer, and renderer (`src/render/math/*`)
- Universal `[sketch]` compiler (`src/render/sketch/*`)
- Diagram engines: grids, bitfields, K-maps, circuits, DFAs, trees, graphs, plots, SVG (`src/render/diagrams/*`)
- Spatial multi-column cheat-sheet compositor (`src/render/spatialLayout.js`)
- Zhang-Suen image skeletonizer (`src/pipeline/vectorize.js`)
- Zero-dependency MCP server, CLI, and `notes/` library (`mcp/*`, `shared/*`, `scripts/notes-cli.mjs`)
