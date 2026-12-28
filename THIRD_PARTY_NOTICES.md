# Third-Party Notices

Lipi builds upon open-source software and open-licensed typefaces. All required copyright notices and licenses are preserved below.

## Primary Rendering Foundation

- **Lipi** (`https://github.com/toffee4u/Lipi`, v1.3.0)
  - License: MIT
  - Copyright © 2026 Toffee 4u (`@toffee4u`)
  - Used for: Allographic glyph warping, kinematic velocity ink engine, 2D math AST parser/renderer, universal `[sketch]` compiler, spatial multi-column layout compositor, Zhang-Suen image skeletonizer, notes format, CLI, and MCP server.

## Design Inspiration (No Code Copied)

  - License: AGPL-3.0-only
  
## Runtime & Build Dependencies

| Package | License | Purpose |
|---|---|---|
| `react` / `react-dom` | MIT | UI component runtime |
| `zustand` | MIT | Lightweight unified document & workspace state |
| `lucide-react` | ISC | Clean outline UI icons |
| `roughjs` (also vendored in `assets/vendor/rough.js`) | MIT | Hand-drawn geometric strokes & hatching |
| `svg2roughjs` | MIT | SVG-to-rough conversion support |
| `perfect-freehand` | MIT | Pressure-sensitive natural freehand drawing strokes |
| `katex` | MIT | Equation Editor validation & reference typesetting |
| `mammoth` | BSD-2-Clause | Client-side DOCX text extraction |
| `pdfjs-dist` | Apache-2.0 | Client-side PDF text extraction |
| `pdf-lib` | MIT | Physical-dimension multi-page PDF export |
| `fflate` | MIT | Multi-page PNG ZIP archive creation |
| `dompurify` | MPL-2.0 / Apache-2.0 | Strict SVG sanitization |
| `mermaid` | MIT | Optional structured diagram conversion (lazy-loaded) |
| `lucide` (vendored legacy in `assets/vendor/lucide.min.js`) | ISC | Preserved legacy Lipi vendor asset |
| `vite` / `@vitejs/plugin-react` | MIT | Build tooling & dev server |
| `typescript` | Apache-2.0 | Static typing |
| `vitest` / `jsdom` | MIT | Unit & integration testing |
| `@playwright/test` | Apache-2.0 | Browser E2E & visual verification |

## Self-Hosted Typography

All fonts in `public/fonts/` are self-hosted subsets downloaded from Google Fonts under open licenses (`SIL Open Font License 1.1` or `Apache License 2.0`). The exact machine-readable inventory is stored in `public/fonts/LICENSES.json` and the legacy Lipi font subset notice is preserved in `assets/fonts/NOTICE.md` and `assets/fonts/OFL.txt`.

- **UI / Editorial**: Lora (OFL 1.1), Inter (OFL 1.1), JetBrains Mono (OFL 1.1)
- **Handwriting Styles (56 distinct families)**: Caveat, Kalam, Patrick Hand, Indie Flower, Shadows Into Light, Caveat Brush, Patrick Hand SC, Handlee, Bad Script, Homemade Apple (Apache-2.0), Nothing You Could Do, Covered By Your Grace, Architects Daughter, Gloria Hallelujah, Shadows Into Light Two, Just Another Hand (Apache-2.0), Nanum Pen Script, Gochi Hand, Reenie Beanie, Rock Salt (Apache-2.0), Coming Soon (Apache-2.0), Schoolbell (Apache-2.0), Neucha, Short Stack, Sue Ellen Francisco, Cedarville Cursive, Dancing Script, Sacramento, Allura, Marck Script, Satisfy (Apache-2.0), Parisienne, Courgette, Yellowtail (Apache-2.0), La Belle Aurore, Dawning of a New Day, Calligraffitti (Apache-2.0), The Girl Next Door, Give You Glory, Waiting for the Sunrise, Edu SA Beginner, Edu TAS Beginner, Edu VIC WA NT Beginner, Edu NSW ACT Foundation, Dekko, Mali, Itim, Sriracha, Pangolin, Annie Use Your Telescope, Loved by the King, Zeyada, Crafty Girls (Apache-2.0), Mansalva, Permanent Marker (Apache-2.0), Great Vibes.
