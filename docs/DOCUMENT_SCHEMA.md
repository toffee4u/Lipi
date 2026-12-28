# Full-Document JSON Schema (`schemaVersion: 1`)

A complete Lipi notebook — including multi-page prose, math, Lipi sketches, positioned visual canvas objects, embedded JSON diagrams, ink, handwriting settings, corrections, paper configuration, physical paper effects, and seeds — serializes into a single portable `.lipi.json` file (`src/schemas/documentSchema.ts`).

## Top-Level Fields

- `schemaVersion`: `1`
- `type`: `"lipi-document"`
- `id`: unique document ID
- `title`: notebook title
- `createdAt`, `updatedAt`: ISO timestamps
- `source`: Lipi / Lipi document markup (headings, `$...$`, `$$...$$`, `~~scratch~~`, `---PAGE---`, `[DIAGRAM: ...]`, `[sketch: ...]`)
- `handwriting`: `fontFamily`, `seed`, `presetId`, `glyphWarp`, `baselineDrift`, `pressureVar`, `slantAngle`, `slantVar`, `charSizeVar`, `letterRotation`, `wordRotation`, `charSpacing`, `wordSpacing`, `lineDrift`, `opacityVar`, `writingRhythm`, `writingSpeed`, `imperfectionIntensity`, `enableLigatures`, `preserveCursive`, `sameFontAllographs`
- `ink`: `profileKey`, `customColor`, `opacity`, `thickness`, `grain`, `feathering`, `bleeding`
- `paper`: `presetId`, `sizeId`, `orientation`, custom dimensions, colors, spacing, margins, `headerText`, `footerText`, `showPageNumbers`, `alignBaselines`
- `paperEffects`: mode (`"clean"` | `"realistic"`) and 16 physical effect intensities (`0..1`)
- `corrections`: `autoEnabled` (default `false`), `frequency`, `allowedStyles`, `strokeIntensity`, `replacementPosition`, `seed`, `manual[]`
- `pages`: ordered `LipiPageConfig[]`
- `objects`: positioned `LipiCanvasObject[]` (`text`, `heading`, `equation`, `diagram`, `image`, `freehand`, `shape`, `highlight`, `table`, `correction`)

## Validation & Safety

Import validates `schemaVersion === 1`, rejects payloads over 10 MB, validates every embedded `diagram` against `validateDiagramJson`, and blocks unsafe `imageSrc` URLs. See the **AI Guide → JSON Examples** tab inside Lipi to copy a complete verified multi-page sample.
