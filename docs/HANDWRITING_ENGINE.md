# Handwriting Engine

Lipi preserves and extends Lipi's deterministic allographic handwriting renderer (`src/render/glyph.js`, `src/core/config.js`, `src/engines/handwriting-engine/provider.ts`).

## Key Capabilities

1. **56 Self-Hosted Open-License Fonts**: Stored as local WOFF2 files in `public/fonts/`. Only 5 core families load eagerly at startup (`Caveat`, `Kalam`, `Patrick Hand`, `Indie Flower`, `Shadows Into Light`); the remaining 51 lazy-load on demand via the `FontFace` API and cache in the Service Worker (`lipi-fonts-v1`).
2. **Allographic Variation**: Each character receives a deterministic variant (`A0..A3`) with adjacent-duplicate suppression. By default, `sameFontAllographs` is enabled so glyph silhouettes stay coherent within the selected font while still varying scale, weight/offset, slant, rotation, and elastic micro-slices.
3. **Connected Cursive Preservation**: When `preserveCursive` is enabled (automatically set for cursive families like `Homemade Apple`, `Cedarville Cursive`, `Sacramento`, `Allura`, `La Belle Aurore`, etc.), words render as shaped whole-word runs with gentle word-level rotation, baseline drift, and opacity variation so cursive joins remain intact.
4. **Kinematic Pen Velocity & Ink Simulation**: Computes simulated pen speed from character curvature and word position to modulate pressure, endpoint ink pooling beads, high-speed ballpoint starvation, fountain-pen feathering halo, pencil graphite stipple grain, and highlighter wash.
5. **Deterministic Seeded Rendering**: Identical document text, settings, and `seed` always produce identical output across preview and export.
6. **Extensible Provider Interface**: `HandwritingProvider` in `src/engines/handwriting-engine/provider.ts` defines a clean interface for future handwriting providers. Note: current output is high-craft font transformation + procedural stroke synthesis — not neural handwriting cloning.
7. **Font Cache Coherency**: Whenever a font finishes loading via `FontFace` or `document.fonts.ready`, `clearRenderCaches()` purges the glyph metric and sprite atlases so fallback fonts are never stuck cached.
