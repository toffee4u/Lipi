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

Most fonts in `public/fonts/` are self-hosted subsets downloaded from Google Fonts under open licenses (`SIL Open Font License 1.1` or `Apache License 2.0`), alongside three additional verified open/free handwriting & math typefaces. The exact Google Fonts inventory is stored in `public/fonts/LICENSES.json` and the legacy Lipi font subset notice is preserved in `assets/fonts/NOTICE.md` and `assets/fonts/OFL.txt`.

- **UI / Editorial**: Lora (OFL 1.1), Inter (OFL 1.1), JetBrains Mono (OFL 1.1)
- **Additional Curated Fonts**:
  - **Mathilde** (`public/fonts/mathilde.otf`) — by Lee Batchelor, via DaFont. Free for personal & commercial use.
  - **JM Handscript** (`public/fonts/jm-handscript.otf`) — by Julián David Medina Mosquera, via DaFont. 100% Free.
  - **GFS Neohellenic Math** (`public/fonts/gfs-neohellenic-math.otf`) — by Greek Font Society / CTAN. `SIL Open Font License 1.1`. Used optionally as Lipi's paired `✓ SYMBOL` font alongside one handwriting font.
- **Commercial External Reference (NOT Bundled)**:
  - **Journaler** by Studio Funshop — Paid commercial license (desktop/web/app seats; redistribution prohibited). No binary is included in Lipi; users who purchase a license may upload their own OTF/TTF file locally.
- **Handwriting Styles (Google Fonts Open-License Set)**: Caveat, Kalam (Light 300 & Regular 400), Patrick Hand, Indie Flower, Shadows Into Light, Handlee, Bad Script, Homemade Apple (Apache-2.0), Nothing You Could Do, Covered By Your Grace, Gloria Hallelujah, Shadows Into Light Two, Just Another Hand (Apache-2.0), Nanum Pen Script, Gochi Hand, Reenie Beanie, Coming Soon (Apache-2.0), Neucha, Sue Ellen Francisco, Cedarville Cursive, Sacramento, Marck Script, Satisfy (Apache-2.0), Courgette, La Belle Aurore, Dawning of a New Day, The Girl Next Door, Give You Glory, Waiting for the Sunrise, Edu SA Beginner, Edu TAS Beginner, Edu VIC WA NT Beginner, Edu NSW ACT Foundation, Dekko, Mali, Sriracha, Pangolin, Annie Use Your Telescope, Loved by the King, Zeyada, Mansalva, and additional verified subsets in `public/fonts/LICENSES.json`.
