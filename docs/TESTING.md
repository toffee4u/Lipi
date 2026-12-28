# Testing & Verification

Lipi uses four complementary verification layers:

1. **TypeScript Static Check**: `npm run typecheck` (`tsc --noEmit`).
2. **Preserved Lipi Engine Guards**:
   - `npm run verify` (`verify-waves.mjs`, `verify-sketch.mjs`, `verify-spatial.mjs`, `verify-skill.mjs`)
   - `npm run verify:notes` (`verify-notes.mjs`, `verify-mcp.mjs`)
3. **Vitest Unit & Integration Suite**: `npm test` (`tests/unit/lipi.test.ts`).
   Covers seeded PRNG determinism, 11 ink profiles, 8 humanization presets, 56 self-hosted fonts present on disk, 31 paper presets, exact 150/300/600 DPI pixel math, 14 correction styles, math-safe auto-corrections, JSON Diagram Schema v1, anchor connector resolution, Full-Document JSON Schema v1, DOMPurify SVG sanitization, templates, packages, and the strict matte CSS audit.
4. **Playwright Chromium E2E & Visual Audit**: `npm run test:e2e` (`tests/e2e/lipi.spec.ts`).
   Runs against the production `vite preview` build on `127.0.0.1:4173`, verifying dark/light matte computed styles, zero console/page errors, Paper Studio, JSON Diagram Editor (PN Junction) insertion, Visual Canvas rendering, manual correction creation, real PDF download, and zero horizontal overflow across 320, 360, 390, 430, 768, 1024, 1280, 1440, and 1920 px viewports.

Real screenshots are saved to `tests/visual/screenshots/` and inspected manually after each visual change.
