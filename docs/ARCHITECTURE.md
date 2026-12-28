# Lipi Architecture

Lipi combines a modern **React 19 + TypeScript + Zustand + Vite** studio shell with Lipi's proven, zero-regression **ES module rendering engine**.

## Layer Diagram

```mermaid
flowchart TD
  UI["React UI Shell (TopBar, Sidebar, SourceEditor, PreviewCanvas, RightPanel, MobileShell, Modals)"]
  Store["Unified Zustand Store (src/store/useLipiStore.ts) — Single Document Model + Shared Undo/Redo"]
  Bridge["Rendering Engine Bridge (src/engines/rendering-engine/bridge.ts)"]
  SF["Preserved Lipi ES Modules (glyph, paper, math AST, sketch, diagrams, spatialLayout)"]
  LipiEng["Lipi Engines (handwriting provider, paper presets, correction engine, JSON diagram renderer, SVG sanitizer, import, export)"]
  Storage["IndexedDB Project Store + Crash Recovery (src/storage/projectStore.ts)"]
  PWA["Service Worker + Local Fonts/Assets (public/sw.js, public/fonts/)"]

  UI --> Store
  Store --> Bridge
  Bridge --> SF
  Bridge --> LipiEng
  Store --> Storage
  UI --> LipiEng
  PWA -.caches.-> UI
```

## Directory Structure

- `src/core/` — Preserved Lipi config (extended to 11 inks & 8 humanization presets), noise PRNG, state, options.
- `src/render/` — Preserved Lipi renderers (`glyph.js`, `paper.js` upgraded to 31 presets & 16 effects, `math/*`, `diagrams/*`, `sketch/*`, `spatialLayout.js`).
- `src/engines/`
  - `handwriting-engine/provider.ts` — Modular `HandwritingProvider` interface, lazy `FontFace` loader, custom TTF/OTF/WOFF2 registration, unsupported-character detector.
  - `paper-engine/presets.js` — 31 paper presets, physical page sizes, exact mm↔px DPI math.
  - `correction-engine/index.js` — 14 non-destructive natural correction effects & math-safe auto selector.
  - `diagram-engine/jsonRenderer.ts` — Canvas2D + SVG renderer for `schemaVersion: 1` JSON diagrams with anchor resolution.
  - `diagram-engine/svgSanitizer.ts` — DOMPurify strict allowlist sanitizer + lazy Mermaid converter.
  - `import-engine/index.ts` — TXT, MD, Lipi, JSON, SVG, PNG/JPG/WEBP, DOCX (`mammoth`), PDF (`pdfjs-dist`).
  - `export-engine/index.ts` — `pdf-lib` PDF, genuine 150/300/600 DPI PNG/JPG, `fflate` ZIP, SVG, Lipi JSON.
  - `rendering-engine/bridge.ts` — Unified multi-page render coordinator bridging Zustand state to Canvas2D.
- `src/schemas/` — Versioned `diagramSchema.ts` and `documentSchema.ts` validators and verified examples.
- `src/store/useLipiStore.ts` — Unified document store with history coalescing, clipboard, layers, pages, and preferences.
- `src/storage/projectStore.ts` — IndexedDB persistence with rolling backups, `localStorage` fallback, and crash recovery.
- `src/components/` — TopBar, Sidebar, SourceEditor, PreviewCanvas, RightPanel, 10 section panels, MobileShell, and 5 modals.
- `src/styles/` — `tokens.css` (strict matte palette), `fonts.css` (base UI + eager 5 core handwriting fonts), `app.css` (responsive workspace styles).
- `public/` — Self-hosted fonts (`public/fonts/`), brand SVGs & PNG PWA icons (`public/icons/`), `manifest.webmanifest`, `sw.js`.
- `mcp/`, `shared/`, `notes/`, `skills/` — Preserved Lipi MCP server, CLI, notes format, and agent skill.
