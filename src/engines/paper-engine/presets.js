/**
 * Lipi Advanced Paper Studio — 34+ Customizable Paper Presets, Surface Frames & Physical Dimensions
 * Pure ES module (no DOM required) shared by renderer, UI, tests, and exports.
 */

export const PHYSICAL_PAGE_SIZES = {
  a3: { id: 'a3', label: 'A3 (297 × 420 mm)', widthMm: 297, heightMm: 420, logicalW: 1122, logicalH: 1587, cols: 1 },
  a4: { id: 'a4', label: 'A4 (210 × 297 mm)', widthMm: 210, heightMm: 297, logicalW: 820, logicalH: 1100, cols: 1 },
  'a4-2col': { id: 'a4-2col', label: 'A4 Cheat Sheet (2 Cols)', widthMm: 210, heightMm: 297, logicalW: 820, logicalH: 1100, cols: 2 },
  'a3-landscape': { id: 'a3-landscape', label: 'A3 Landscape (3 Cols)', widthMm: 420, heightMm: 297, logicalW: 1560, logicalH: 1100, cols: 3 },
  'chart-xl': { id: 'chart-xl', label: 'Wall Chart XL (4 Cols)', widthMm: 508, heightMm: 360, logicalW: 1920, logicalH: 1360, cols: 4 },
  a5: { id: 'a5', label: 'A5 (148 × 210 mm)', widthMm: 148, heightMm: 210, logicalW: 595, logicalH: 842, cols: 1 },
  a6: { id: 'a6', label: 'A6 (105 × 148 mm)', widthMm: 105, heightMm: 148, logicalW: 420, logicalH: 595, cols: 1 },
  letter: { id: 'letter', label: 'US Letter (8.5 × 11 in)', widthMm: 215.9, heightMm: 279.4, logicalW: 816, logicalH: 1056, cols: 1 },
  legal: { id: 'legal', label: 'US Legal (8.5 × 14 in)', widthMm: 215.9, heightMm: 355.6, logicalW: 816, logicalH: 1344, cols: 1 },
  notebook_b5: { id: 'notebook_b5', label: 'B5 Notebook (176 × 250 mm)', widthMm: 176, heightMm: 250, logicalW: 704, logicalH: 1000, cols: 1 },
  custom: { id: 'custom', label: 'Custom Dimensions', widthMm: 210, heightMm: 297, logicalW: 820, logicalH: 1100, cols: 1 },
};

/**
 * Optional border surfaces rendered on all four sides around the notebook page.
 * Disabled by default (`bgFrameEnabled: false`).
 */
export const BACKGROUND_FRAME_PRESETS = [
  { id: 'indian_bed', name: 'Indian Bed', desc: 'Woven cotton bedsheet with subtle block-print border', swatch: '#d8c9bc' },
  { id: 'study_table', name: 'Study Table', desc: 'Warm matte teak wood study desk border', swatch: '#7a5438' },
  { id: 'laptop_table', name: 'Laptop Table', desc: 'Foldable dark-walnut desk surface border', swatch: '#403a35' },
];

/**
 * Computes exact pixel dimensions for an export given physical mm and DPI.
 */
export function computeExportPixels(widthMm, heightMm, dpi = 300) {
  const safeDpi = Math.max(72, Math.min(600, Number(dpi) || 300));
  const widthPx = Math.round((Number(widthMm) / 25.4) * safeDpi);
  const heightPx = Math.round((Number(heightMm) / 25.4) * safeDpi);
  return {
    widthPx,
    heightPx,
    dpi: safeDpi,
    megapixels: Number(((widthPx * heightPx) / 1e6).toFixed(2)),
    estimatedBytesRgba: widthPx * heightPx * 4,
  };
}

/**
 * 34+ meaningful, distinct physical paper presets.
 * Preserves legacy Lipi keys: `ruled_margin`, `engineering_grid`, `cornell`, `blank_a4`.
 * Default preset is `real_notebook_white` (natural camera-captured blank white notebook page).
 */
export const PAPER_PRESETS = [
  { id: 'real_notebook_white', name: 'Real Notebook White', category: 'plain', bg: '#f8f6f0', lineColor: 'transparent', marginColor: 'transparent', pattern: 'plain', lineSpacing: 34, gridSpacing: 20, marginLeft: 76, marginRight: 44, marginTop: 82, marginBottom: 52, lineWidth: 0, holes: false, header: false, realNotebook: true },
  { id: 'real_bright_copy', name: 'Bright A4 Camera Sheet', category: 'plain', bg: '#f9f9f6', lineColor: 'transparent', marginColor: 'transparent', pattern: 'plain', lineSpacing: 34, gridSpacing: 20, marginLeft: 76, marginRight: 44, marginTop: 82, marginBottom: 52, lineWidth: 0, holes: false, header: false, realNotebook: true },
  { id: 'real_cotton_white', name: 'Cotton Notebook White', category: 'plain', bg: '#f4f1e8', lineColor: 'transparent', marginColor: 'transparent', pattern: 'plain', lineSpacing: 34, gridSpacing: 20, marginLeft: 76, marginRight: 44, marginTop: 82, marginBottom: 52, lineWidth: 0, holes: false, header: false, realNotebook: true, heavyGrain: true },
  { id: 'real_sheet_shadowed', name: 'Desk Photo Blank White', category: 'plain', bg: '#f6f4ed', lineColor: 'transparent', marginColor: 'transparent', pattern: 'plain', lineSpacing: 34, gridSpacing: 20, marginLeft: 76, marginRight: 44, marginTop: 82, marginBottom: 52, lineWidth: 0, holes: false, header: false, realNotebook: true },
  { id: 'blank_a4', name: 'Pure Flat White', category: 'plain', bg: '#ffffff', lineColor: 'transparent', marginColor: 'transparent', pattern: 'plain', lineSpacing: 34, gridSpacing: 20, marginLeft: 76, marginRight: 44, marginTop: 82, marginBottom: 52, lineWidth: 0, holes: false, header: false },
  { id: 'warm_white', name: 'Warm White', category: 'plain', bg: '#fcfaf2', lineColor: 'transparent', marginColor: 'transparent', pattern: 'plain', lineSpacing: 34, gridSpacing: 20, marginLeft: 76, marginRight: 44, marginTop: 82, marginBottom: 52, lineWidth: 0, holes: false, header: false },
  { id: 'cream_paper', name: 'Cream Paper', category: 'plain', bg: '#f7f1e1', lineColor: 'transparent', marginColor: 'transparent', pattern: 'plain', lineSpacing: 34, gridSpacing: 20, marginLeft: 76, marginRight: 44, marginTop: 82, marginBottom: 52, lineWidth: 0, holes: false, header: false },
  { id: 'standard_ruled', name: 'Standard Ruled', category: 'ruled', bg: '#fcfaf2', lineColor: 'rgba(116, 169, 216, 0.54)', marginColor: 'transparent', pattern: 'ruled', lineSpacing: 34, gridSpacing: 20, marginLeft: 72, marginRight: 42, marginTop: 86, marginBottom: 50, lineWidth: 1.05, holes: false, header: true },
  { id: 'wide_ruled', name: 'Wide Ruled', category: 'ruled', bg: '#fcfaf2', lineColor: 'rgba(116, 169, 216, 0.56)', marginColor: 'rgba(219, 105, 118, 0.55)', pattern: 'ruled', lineSpacing: 40, gridSpacing: 20, marginLeft: 88, marginRight: 42, marginTop: 94, marginBottom: 54, lineWidth: 1.1, holes: true, header: true, singleMargin: true },
  { id: 'narrow_ruled', name: 'Narrow Ruled', category: 'ruled', bg: '#fcfbf7', lineColor: 'rgba(120, 160, 200, 0.48)', marginColor: 'rgba(205, 110, 120, 0.48)', pattern: 'ruled', lineSpacing: 28, gridSpacing: 14, marginLeft: 76, marginRight: 38, marginTop: 78, marginBottom: 46, lineWidth: 0.9, holes: false, header: true, singleMargin: true },
  { id: 'college_ruled', name: 'College Ruled', category: 'ruled', bg: '#fcfaf4', lineColor: 'rgba(110, 158, 208, 0.52)', marginColor: 'rgba(216, 100, 114, 0.54)', pattern: 'ruled', lineSpacing: 31, gridSpacing: 16, marginLeft: 86, marginRight: 40, marginTop: 86, marginBottom: 48, lineWidth: 1.0, holes: true, header: true, singleMargin: true },
  { id: 'ruled_margin', name: 'Single-Margin Notebook', category: 'notebook', bg: '#fcfaf2', lineColor: 'rgba(116, 169, 216, 0.52)', marginColor: 'rgba(219, 105, 118, 0.58)', pattern: 'ruled', lineSpacing: 34, gridSpacing: 17, marginLeft: 92, marginRight: 42, marginTop: 96, marginBottom: 56, lineWidth: 1.1, holes: true, header: true, singleMargin: true },
  { id: 'double_margin', name: 'Double-Margin Notebook', category: 'notebook', bg: '#fcfaf2', lineColor: 'rgba(116, 169, 216, 0.52)', marginColor: 'rgba(219, 105, 118, 0.58)', pattern: 'ruled', lineSpacing: 34, gridSpacing: 17, marginLeft: 94, marginRight: 52, marginTop: 96, marginBottom: 56, lineWidth: 1.1, holes: true, header: true, doubleMargin: true, rightMarginRule: true },
  { id: 'double_line', name: 'Double-Line Notebook', category: 'practice', bg: '#fcfaf4', lineColor: 'rgba(120, 162, 206, 0.56)', marginColor: 'rgba(214, 114, 124, 0.52)', pattern: 'double_line', lineSpacing: 38, gridSpacing: 12, marginLeft: 84, marginRight: 40, marginTop: 92, marginBottom: 52, lineWidth: 0.95, holes: false, header: true, singleMargin: true },
  { id: 'four_line', name: 'Four-Line Practice', category: 'practice', bg: '#fcfbf5', lineColor: 'rgba(110, 152, 202, 0.58)', marginColor: 'rgba(214, 100, 110, 0.54)', pattern: 'four_line', lineSpacing: 46, gridSpacing: 10, marginLeft: 82, marginRight: 40, marginTop: 92, marginBottom: 52, lineWidth: 0.85, holes: false, header: true, singleMargin: true },
  { id: 'small_grid', name: 'Small Square Grid', category: 'grid', bg: '#fbfaf6', lineColor: 'rgba(130, 162, 184, 0.34)', marginColor: 'transparent', pattern: 'grid', lineSpacing: 32, gridSpacing: 14, marginLeft: 56, marginRight: 38, marginTop: 72, marginBottom: 46, lineWidth: 0.75, holes: false, header: false },
  { id: 'medium_grid', name: 'Medium Square Grid', category: 'grid', bg: '#fbfaf6', lineColor: 'rgba(122, 158, 182, 0.36)', marginColor: 'transparent', pattern: 'grid', lineSpacing: 34, gridSpacing: 22, marginLeft: 56, marginRight: 38, marginTop: 76, marginBottom: 46, lineWidth: 0.85, holes: false, header: false },
  { id: 'large_grid', name: 'Large Square Grid', category: 'grid', bg: '#fbfaf6', lineColor: 'rgba(118, 154, 178, 0.38)', marginColor: 'transparent', pattern: 'grid', lineSpacing: 36, gridSpacing: 34, marginLeft: 56, marginRight: 38, marginTop: 76, marginBottom: 46, lineWidth: 0.95, holes: false, header: false },
  { id: 'dot_grid', name: 'Dot Grid', category: 'grid', bg: '#faf8f2', lineColor: 'rgba(110, 108, 120, 0.42)', marginColor: 'transparent', pattern: 'dot', lineSpacing: 34, gridSpacing: 24, marginLeft: 58, marginRight: 42, marginTop: 76, marginBottom: 48, lineWidth: 1.25, holes: false, header: false },
  { id: 'engineering_grid', name: 'Engineering Graph Paper', category: 'grid', bg: '#f4f8f3', lineColor: 'rgba(102, 158, 134, 0.36)', marginColor: 'rgba(84, 136, 114, 0.55)', pattern: 'engineering', lineSpacing: 34, gridSpacing: 17, marginLeft: 62, marginRight: 42, marginTop: 82, marginBottom: 48, lineWidth: 0.8, holes: false, header: true },
  { id: 'isometric_grid', name: 'Isometric Grid', category: 'grid', bg: '#fafaf7', lineColor: 'rgba(118, 152, 180, 0.32)', marginColor: 'transparent', pattern: 'isometric', lineSpacing: 34, gridSpacing: 26, marginLeft: 56, marginRight: 40, marginTop: 76, marginBottom: 48, lineWidth: 0.75, holes: false, header: false },
  { id: 'coordinate_graph', name: 'Coordinate Graph Paper', category: 'grid', bg: '#fcfcf9', lineColor: 'rgba(114, 148, 186, 0.30)', marginColor: 'rgba(72, 92, 124, 0.58)', pattern: 'coordinate', lineSpacing: 34, gridSpacing: 20, marginLeft: 60, marginRight: 42, marginTop: 76, marginBottom: 48, lineWidth: 0.8, holes: false, header: false },
  { id: 'lab_notebook', name: 'Laboratory Notebook', category: 'notebook', bg: '#f7f8f3', lineColor: 'rgba(112, 144, 132, 0.35)', marginColor: 'rgba(92, 118, 108, 0.58)', pattern: 'lab', lineSpacing: 34, gridSpacing: 17, marginLeft: 64, marginRight: 44, marginTop: 108, marginBottom: 62, lineWidth: 0.85, holes: false, header: true, footerBox: true },
  { id: 'cornell', name: 'Cornell Study Notes', category: 'notebook', bg: '#fcfaf2', lineColor: 'rgba(116, 169, 216, 0.52)', marginColor: 'rgba(219, 105, 118, 0.58)', pattern: 'cornell', lineSpacing: 34, gridSpacing: 17, marginLeft: 222, marginRight: 42, marginTop: 96, marginBottom: 112, lineWidth: 1.1, holes: false, header: true, singleMargin: true },
  { id: 'exam_sheet', name: 'Exam Answer Sheet', category: 'academic', bg: '#fdfcf8', lineColor: 'rgba(128, 152, 180, 0.48)', marginColor: 'rgba(192, 82, 92, 0.62)', pattern: 'exam', lineSpacing: 34, gridSpacing: 17, marginLeft: 96, marginRight: 44, marginTop: 124, marginBottom: 64, lineWidth: 1.0, holes: true, header: true, doubleMargin: true },
  { id: 'assignment_sheet', name: 'Assignment Sheet', category: 'academic', bg: '#fdfcf8', lineColor: 'rgba(122, 162, 200, 0.50)', marginColor: 'rgba(205, 102, 112, 0.56)', pattern: 'assignment', lineSpacing: 34, gridSpacing: 17, marginLeft: 92, marginRight: 44, marginTop: 118, marginBottom: 56, lineWidth: 1.05, holes: true, header: true, doubleMargin: true },
  { id: 'legal_pad', name: 'Yellow Legal Pad', category: 'notebook', bg: '#faf1bd', lineColor: 'rgba(108, 154, 198, 0.55)', marginColor: 'rgba(204, 88, 92, 0.65)', pattern: 'ruled', lineSpacing: 34, gridSpacing: 17, marginLeft: 92, marginRight: 42, marginTop: 96, marginBottom: 50, lineWidth: 1.05, holes: false, header: true, doubleMargin: true },
  { id: 'vintage_paper', name: 'Vintage Parchment', category: 'textured', bg: '#efe4cc', lineColor: 'rgba(138, 112, 82, 0.34)', marginColor: 'rgba(148, 96, 78, 0.38)', pattern: 'ruled', lineSpacing: 34, gridSpacing: 17, marginLeft: 86, marginRight: 46, marginTop: 92, marginBottom: 56, lineWidth: 0.9, holes: false, header: true, singleMargin: true, vintageTone: true },
  { id: 'recycled_paper', name: 'Recycled Fiber Paper', category: 'textured', bg: '#ebe7dc', lineColor: 'rgba(124, 120, 110, 0.30)', marginColor: 'transparent', pattern: 'ruled', lineSpacing: 34, gridSpacing: 17, marginLeft: 76, marginRight: 44, marginTop: 88, marginBottom: 52, lineWidth: 0.9, holes: false, header: false, fiberFlecks: true },
  { id: 'sketchbook_paper', name: 'Sketchbook Heavyweight', category: 'textured', bg: '#f6f2e9', lineColor: 'transparent', marginColor: 'transparent', pattern: 'plain', lineSpacing: 34, gridSpacing: 20, marginLeft: 62, marginRight: 46, marginTop: 72, marginBottom: 50, lineWidth: 0, holes: false, header: false, heavyGrain: true },
  { id: 'kraft_paper', name: 'Kraft Paper', category: 'textured', bg: '#d9c4a3', lineColor: 'rgba(98, 76, 52, 0.24)', marginColor: 'transparent', pattern: 'plain', lineSpacing: 34, gridSpacing: 20, marginLeft: 76, marginRight: 44, marginTop: 86, marginBottom: 52, lineWidth: 0, holes: false, header: false, fiberFlecks: true },
  { id: 'pastel_pink', name: 'Pastel Blush Paper', category: 'tinted', bg: '#f8eaed', lineColor: 'rgba(196, 136, 152, 0.42)', marginColor: 'rgba(194, 108, 128, 0.48)', pattern: 'ruled', lineSpacing: 34, gridSpacing: 17, marginLeft: 88, marginRight: 42, marginTop: 92, marginBottom: 52, lineWidth: 1.0, holes: false, header: true, singleMargin: true },
  { id: 'pastel_blue', name: 'Pastel Sky Paper', category: 'tinted', bg: '#eaf1f7', lineColor: 'rgba(122, 160, 198, 0.45)', marginColor: 'rgba(192, 112, 128, 0.42)', pattern: 'ruled', lineSpacing: 34, gridSpacing: 17, marginLeft: 88, marginRight: 42, marginTop: 92, marginBottom: 52, lineWidth: 1.0, holes: false, header: true, singleMargin: true },
  { id: 'pastel_green', name: 'Pastel Sage Paper', category: 'tinted', bg: '#ebf3ec', lineColor: 'rgba(116, 158, 126, 0.44)', marginColor: 'rgba(156, 120, 114, 0.40)', pattern: 'ruled', lineSpacing: 34, gridSpacing: 17, marginLeft: 88, marginRight: 42, marginTop: 92, marginBottom: 52, lineWidth: 1.0, holes: false, header: true, singleMargin: true },
  { id: 'custom_paper', name: 'Custom Uploaded Paper', category: 'custom', bg: '#fcfaf2', lineColor: 'rgba(116, 169, 216, 0.30)', marginColor: 'transparent', pattern: 'custom', lineSpacing: 34, gridSpacing: 20, marginLeft: 76, marginRight: 44, marginTop: 86, marginBottom: 52, lineWidth: 0.9, holes: false, header: false },
];

export const PAPER_PRESET_MAP = Object.fromEntries(PAPER_PRESETS.map((p) => [p.id, p]));

export const DEFAULT_PAPER_EFFECTS = {
  mode: 'realistic', // 'clean' (printable) | 'realistic' (camera-captured notebook page)
  horizontalFold: 0,
  verticalFold: 0,
  diagonalCrease: 0,
  minorFold: 0.18,
  foldedCorner: 0,
  dogEar: 0,
  wrinkles: 0.08,
  grain: 0.22,
  surfaceTexture: 0.14,
  edgeShadow: 0.26,
  shadowEffect: 0.22,
  nightLight: 0,
  cameraCapture: 0.28,
  pageCurvature: 0.10,
  notebookBinding: 0,
  spiralBinding: 0,
  punchedHoles: 0,
  tornEdge: 0,
  discoloration: 0,
  illuminationVar: 0.18,
  scannerLook: 0,
  cameraPerspective: 0,
  // Optional surface frame around all 4 edges (disabled by default)
  bgFrameEnabled: false,
  bgFrameType: 'indian_bed', // 'indian_bed' | 'study_table' | 'laptop_table'
  bgFrameSize: 28,
};

export function getPaperPreset(id) {
  return PAPER_PRESET_MAP[id] || PAPER_PRESET_MAP.real_notebook_white;
}
