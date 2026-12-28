/**
 * Lipi Photorealistic A4 Notebook Studio — 7 A4 300-DPI Photo Papers + 34 Procedural Papers,
 * 11 Photographic Environmental Backgrounds (+ custom upload, disabled by default),
 * 10 Lighting Modes, 7 Camera Presets, 10 A4 Realism Presets & Physical Dimensions.
 * Pure ES module (no DOM required) shared by renderer, UI, tests, and exports.
 */

export const PHYSICAL_PAGE_SIZES = {
  a4: { id: 'a4', label: 'A4 (210 × 297 mm)', widthMm: 210, heightMm: 297, logicalW: 840, logicalH: 1188, cols: 1 },
  'a4-2col': { id: 'a4-2col', label: 'A4 Cheat Sheet (2 Cols)', widthMm: 210, heightMm: 297, logicalW: 840, logicalH: 1188, cols: 2 },
  a3: { id: 'a3', label: 'A3 (297 × 420 mm)', widthMm: 297, heightMm: 420, logicalW: 1122, logicalH: 1587, cols: 1 },
  'a3-landscape': { id: 'a3-landscape', label: 'A3 Landscape (3 Cols)', widthMm: 420, heightMm: 297, logicalW: 1560, logicalH: 1100, cols: 3 },
  'chart-xl': { id: 'chart-xl', label: 'Wall Chart XL (4 Cols)', widthMm: 508, heightMm: 360, logicalW: 1920, logicalH: 1360, cols: 4 },
  a5: { id: 'a5', label: 'A5 (148 × 210 mm)', widthMm: 148, heightMm: 210, logicalW: 595, logicalH: 842, cols: 1 },
  a6: { id: 'a6', label: 'A6 (105 × 148 mm)', widthMm: 105, heightMm: 148, logicalW: 420, logicalH: 595, cols: 1 },
  letter: { id: 'letter', label: 'US Letter (8.5 × 11 in)', widthMm: 215.9, heightMm: 279.4, logicalW: 816, logicalH: 1056, cols: 1 },
  legal: { id: 'legal', label: 'US Legal (8.5 × 14 in)', widthMm: 215.9, heightMm: 355.6, logicalW: 816, logicalH: 1344, cols: 1 },
  notebook_b5: { id: 'notebook_b5', label: 'B5 Notebook (176 × 250 mm)', widthMm: 176, heightMm: 250, logicalW: 704, logicalH: 1000, cols: 1 },
  custom: { id: 'custom', label: 'Custom Dimensions', widthMm: 210, heightMm: 297, logicalW: 840, logicalH: 1188, cols: 1 },
};

/**
 * 7 Photorealistic A4 Notebook Paper Textures (exact 2480 × 3508 px, 300 DPI A4).
 * Classic White Notebook Paper is the default.
 */
export const PHOTO_PAPER_PRESETS = [
  {
    id: 'classic_white_photo',
    name: 'Classic White Notebook',
    category: 'photo',
    bg: '#f7f6f2',
    textureUrl: '/textures/papers/classic-white.jpg',
    thumbUrl: '/textures/thumbs/paper-classic-white.jpg',
    desc: 'Clean Indian white blank notebook sheet with fine fibers',
    lineColor: 'transparent',
    marginColor: 'transparent',
    pattern: 'photo',
    lineSpacing: 34,
    gridSpacing: 20,
    marginLeft: 76,
    marginRight: 44,
    marginTop: 84,
    marginBottom: 56,
    lineWidth: 0,
    holes: false,
    header: false,
    realNotebook: true,
    photoBacked: true,
  },
  {
    id: 'white_ruled_photo',
    name: 'Indian Ruled Notebook',
    category: 'photo',
    bg: '#f7f7f4',
    textureUrl: '/textures/papers/white-ruled.jpg',
    thumbUrl: '/textures/thumbs/paper-white-ruled.jpg',
    desc: 'Thin faded blue lines & classic red vertical margin',
    lineColor: 'rgba(112, 156, 198, 0.36)',
    marginColor: 'rgba(202, 92, 102, 0.42)',
    pattern: 'photo',
    lineSpacing: 34,
    gridSpacing: 20,
    marginLeft: 92,
    marginRight: 44,
    marginTop: 90,
    marginBottom: 56,
    lineWidth: 0,
    holes: false,
    header: false,
    realNotebook: true,
    photoBacked: true,
  },
  {
    id: 'premium_blank_photo',
    name: 'Premium Blank White Paper',
    category: 'photo',
    bg: '#fafafa',
    textureUrl: '/textures/papers/premium-blank.jpg',
    thumbUrl: '/textures/thumbs/paper-premium-blank.jpg',
    desc: 'Smooth assignment sheet with fine natural grain',
    lineColor: 'transparent',
    marginColor: 'transparent',
    pattern: 'photo',
    lineSpacing: 34,
    gridSpacing: 20,
    marginLeft: 76,
    marginRight: 44,
    marginTop: 84,
    marginBottom: 56,
    lineWidth: 0,
    holes: false,
    header: false,
    realNotebook: true,
    photoBacked: true,
  },
  {
    id: 'slightly_used_photo',
    name: 'Slightly Used Notebook',
    category: 'photo',
    bg: '#f3f1ea',
    textureUrl: '/textures/papers/slightly-used.jpg',
    thumbUrl: '/textures/thumbs/paper-slightly-used.jpg',
    desc: 'Minor wrinkles, pressure marks & soft everyday wear',
    lineColor: 'transparent',
    marginColor: 'transparent',
    pattern: 'photo',
    lineSpacing: 34,
    gridSpacing: 20,
    marginLeft: 76,
    marginRight: 44,
    marginTop: 84,
    marginBottom: 56,
    lineWidth: 0,
    holes: false,
    header: false,
    realNotebook: true,
    photoBacked: true,
  },
  {
    id: 'notebook_register_photo',
    name: 'Indian College Register',
    category: 'photo',
    bg: '#f4f2eb',
    textureUrl: '/textures/papers/notebook-register.jpg',
    thumbUrl: '/textures/thumbs/paper-notebook-register.jpg',
    desc: 'Ruled college register with red margin & binding curve',
    lineColor: 'rgba(110, 154, 198, 0.36)',
    marginColor: 'rgba(202, 92, 102, 0.48)',
    pattern: 'photo',
    lineSpacing: 34,
    gridSpacing: 20,
    marginLeft: 96,
    marginRight: 44,
    marginTop: 94,
    marginBottom: 56,
    lineWidth: 0,
    holes: false,
    header: false,
    realNotebook: true,
    photoBacked: true,
  },
  {
    id: 'math_graph_photo',
    name: 'Mathematics Graph Paper',
    category: 'photo',
    bg: '#f5f8f7',
    textureUrl: '/textures/papers/math-graph.jpg',
    thumbUrl: '/textures/thumbs/paper-math-graph.jpg',
    desc: 'Accurate thin grid lines for math & engineering plots',
    lineColor: 'rgba(116, 152, 178, 0.34)',
    marginColor: 'rgba(84, 124, 152, 0.42)',
    pattern: 'photo',
    lineSpacing: 34,
    gridSpacing: 20,
    marginLeft: 64,
    marginRight: 42,
    marginTop: 82,
    marginBottom: 52,
    lineWidth: 0,
    holes: false,
    header: false,
    realNotebook: true,
    photoBacked: true,
  },
  {
    id: 'off_white_photo',
    name: 'Natural Off-White Notebook',
    category: 'photo',
    bg: '#f3efe4',
    textureUrl: '/textures/papers/off-white.jpg',
    thumbUrl: '/textures/thumbs/paper-off-white.jpg',
    desc: 'Very subtle warm white paper with clean natural fibers',
    lineColor: 'transparent',
    marginColor: 'transparent',
    pattern: 'photo',
    lineSpacing: 34,
    gridSpacing: 20,
    marginLeft: 76,
    marginRight: 44,
    marginTop: 84,
    marginBottom: 56,
    lineWidth: 0,
    holes: false,
    header: false,
    realNotebook: true,
    photoBacked: true,
  },
];

/**
 * 10+ Realistic Environmental Backgrounds rendered BEHIND the uniformly scaled A4 notebook.
 * Complete output stays EXACTLY A4 (`210 × 297 mm`). Disabled by default (`bgFrameEnabled: false`).
 */
export const BACKGROUND_FRAME_PRESETS = [
  { id: 'indian_bed', name: 'Indian Floral Bedsheet', desc: 'Cotton bedsheet with muted Jaipuri block print', swatch: '#d8c9bc', textureUrl: '/textures/backgrounds/indian-bed.jpg', thumbUrl: '/textures/thumbs/bg-indian-bed.jpg' },
  { id: 'geometric_bedsheet', name: 'Indian Geometric Bedsheet', desc: 'Cotton geometric diamond-trellis bedsheet', swatch: '#cfc5b6', textureUrl: '/textures/backgrounds/geometric-bedsheet.jpg', thumbUrl: '/textures/thumbs/bg-geometric-bedsheet.jpg' },
  { id: 'white_bedsheet', name: 'Plain White Bedsheet', desc: 'Clean white cotton bedsheet with soft folds', swatch: '#ebe9e4', textureUrl: '/textures/backgrounds/white-bedsheet.jpg', thumbUrl: '/textures/thumbs/bg-white-bedsheet.jpg' },
  { id: 'indian_study_desk', name: 'Traditional Indian Desk', desc: 'Warm sheesham wooden study table', swatch: '#5f3b26', textureUrl: '/textures/backgrounds/indian-study-desk.jpg', thumbUrl: '/textures/thumbs/bg-indian-study-desk.jpg' },
  { id: 'light_wood_table', name: 'Light Wooden Desk', desc: 'Natural pale oak tabletop surface', swatch: '#cbb396', textureUrl: '/textures/backgrounds/light-wood-table.jpg', thumbUrl: '/textures/thumbs/bg-light-wood-table.jpg' },
  { id: 'dark_wood_desk', name: 'Dark Wooden Desk', desc: 'Espresso walnut matte desktop surface', swatch: '#352b26', textureUrl: '/textures/backgrounds/dark-wood-desk.jpg', thumbUrl: '/textures/thumbs/bg-dark-wood-desk.jpg' },
  { id: 'laptop_table', name: 'Portable Laptop Table', desc: 'Foldable matte laminate Indian laptop table', swatch: '#403a35', textureUrl: '/textures/backgrounds/laptop-table.jpg', thumbUrl: '/textures/thumbs/bg-laptop-table.jpg' },
  { id: 'modern_study_table', name: 'Modern Study Table', desc: 'Minimalist matte warm-ash study table', swatch: '#989086', textureUrl: '/textures/backgrounds/modern-study-table.jpg', thumbUrl: '/textures/thumbs/bg-modern-study-table.jpg' },
  { id: 'marble_surface', name: 'Marble Household Surface', desc: 'Subtle veined white household marble counter', swatch: '#dcdcd9', textureUrl: '/textures/backgrounds/marble-surface.jpg', thumbUrl: '/textures/thumbs/bg-marble-surface.jpg' },
  { id: 'neutral_tabletop', name: 'Plain Neutral Tabletop', desc: 'Calm matte stone-beige tabletop surface', swatch: '#cdc9c0', textureUrl: '/textures/backgrounds/neutral-tabletop.jpg', thumbUrl: '/textures/thumbs/bg-neutral-tabletop.jpg' },
  { id: 'study_table', name: 'Teak Study Table', desc: 'Warm teak grain classic student desk', swatch: '#7a5438', textureUrl: '/textures/backgrounds/wooden-study-table.jpg', thumbUrl: '/textures/thumbs/bg-wooden-study-table.jpg' },
  { id: 'custom_bg', name: 'Custom Background', desc: 'Upload your own desk or bedsheet photo', swatch: '#8a8692', textureUrl: null, thumbUrl: null },
];

/**
 * 10 Realistic Lighting Presets (affecting paper, ink, folds & environmental background consistently).
 */
export const LIGHTING_PRESETS = [
  { id: 'natural_daylight', name: 'Natural Daylight', swatch: '#f6f6f2', brightness: 0.0, contrast: 0.04, exposure: 0.0, temp: 0.02, wb: 0.0, dir: 325, intensity: 1.0, falloff: 0.12, ambient: 0.0, highlight: 0.18, shadow: 0.15, night: 0 },
  { id: 'morning_sunlight', name: 'Morning Sunlight', swatch: '#fff1d4', brightness: 0.05, contrast: 0.07, exposure: 0.05, temp: 0.24, wb: 0.06, dir: 300, intensity: 1.05, falloff: 0.22, ambient: 0.02, highlight: 0.26, shadow: 0.24, night: 0 },
  { id: 'window_side', name: 'Window-Side Daylight', swatch: '#e8eff7', brightness: 0.02, contrast: 0.06, exposure: 0.02, temp: -0.08, wb: -0.04, dir: 270, intensity: 1.0, falloff: 0.44, ambient: -0.04, highlight: 0.24, shadow: 0.28, night: 0 },
  { id: 'indoor_led', name: 'White LED Room', swatch: '#f3f5f8', brightness: 0.03, contrast: 0.04, exposure: 0.03, temp: -0.05, wb: -0.02, dir: 350, intensity: 1.0, falloff: 0.10, ambient: 0.03, highlight: 0.14, shadow: 0.14, night: 0 },
  { id: 'warm_household', name: 'Warm Indian Household', swatch: '#f6e4c6', brightness: -0.01, contrast: 0.04, exposure: -0.01, temp: 0.26, wb: 0.08, dir: 315, intensity: 0.96, falloff: 0.26, ambient: -0.02, highlight: 0.18, shadow: 0.22, night: 0.10 },
  { id: 'night_study_lamp', name: 'Night Study Lamp', swatch: '#e6b873', brightness: -0.06, contrast: 0.10, exposure: -0.05, temp: 0.34, wb: 0.10, dir: 42, intensity: 1.0, falloff: 0.58, ambient: -0.10, highlight: 0.30, shadow: 0.36, night: 0.50 },
  { id: 'cool_fluorescent', name: 'Cool Fluorescent', swatch: '#e4f0ee', brightness: 0.02, contrast: 0.05, exposure: 0.02, temp: -0.22, wb: -0.08, dir: 0, intensity: 1.0, falloff: 0.12, ambient: 0.02, highlight: 0.14, shadow: 0.12, night: 0 },
  { id: 'soft_evening', name: 'Evening Indoor', swatch: '#ded6c8', brightness: -0.07, contrast: 0.03, exposure: -0.06, temp: 0.18, wb: 0.05, dir: 245, intensity: 0.90, falloff: 0.42, ambient: -0.06, highlight: 0.14, shadow: 0.28, night: 0.08 },
  { id: 'smartphone_flash', name: 'Smartphone Flash', swatch: '#ffffff', brightness: 0.07, contrast: 0.12, exposure: 0.08, temp: -0.02, wb: 0.0, dir: 0, intensity: 1.12, falloff: 0.50, ambient: -0.04, highlight: 0.34, shadow: 0.32, night: 0 },
  { id: 'custom_lighting', name: 'Custom Lighting', swatch: '#d6d0c6', brightness: 0.0, contrast: 0.04, exposure: 0.0, temp: 0.0, wb: 0.0, dir: 325, intensity: 1.0, falloff: 0.18, ambient: 0.0, highlight: 0.18, shadow: 0.18, night: 0 },
];

/**
 * 7 Smartphone Camera Capture Presets.
 */
export const CAMERA_PRESETS = [
  { id: 'clean_phone', name: 'Clean Smartphone Capture', perspective: 0.03, angle: 0.0, lens: 0.02, rotation: 0.0, noise: 0.02, softness: 0.03, dof: 0.0, expVar: 0.02, wbVar: 0.02, jpeg: 0.0, vignette: 0.03, motion: 0.0 },
  { id: 'casual_handheld', name: 'Casual Handheld Capture', perspective: 0.18, angle: 0.12, lens: 0.08, rotation: 0.8, noise: 0.12, softness: 0.08, dof: 0.10, expVar: 0.08, wbVar: 0.05, jpeg: 0.08, vignette: 0.14, motion: 0.04 },
  { id: 'top_down', name: 'Top-Down Notebook Photo', perspective: 0.04, angle: 0.02, lens: 0.03, rotation: 0.2, noise: 0.05, softness: 0.03, dof: 0.0, expVar: 0.03, wbVar: 0.02, jpeg: 0.03, vignette: 0.06, motion: 0.0 },
  { id: 'angled_desk', name: 'Slightly Angled Photo', perspective: 0.36, angle: 0.24, lens: 0.10, rotation: -1.0, noise: 0.09, softness: 0.09, dof: 0.16, expVar: 0.06, wbVar: 0.04, jpeg: 0.06, vignette: 0.16, motion: 0.03 },
  { id: 'night_capture', name: 'Night Study Photo', perspective: 0.12, angle: 0.08, lens: 0.06, rotation: 0.3, noise: 0.24, softness: 0.12, dof: 0.14, expVar: 0.10, wbVar: 0.08, jpeg: 0.12, vignette: 0.24, motion: 0.04 },
  { id: 'daylight_capture', name: 'Natural Daylight Photo', perspective: 0.06, angle: 0.04, lens: 0.03, rotation: -0.2, noise: 0.06, softness: 0.04, dof: 0.04, expVar: 0.04, wbVar: 0.02, jpeg: 0.02, vignette: 0.08, motion: 0.0 },
  { id: 'flash_capture', name: 'Smartphone Flash Photo', perspective: 0.08, angle: 0.04, lens: 0.05, rotation: 0.3, noise: 0.12, softness: 0.06, dof: 0.06, expVar: 0.08, wbVar: 0.04, jpeg: 0.08, vignette: 0.22, motion: 0.02 },
];

/**
 * 10 One-Click A4 Realism Presets (Section 12).
 */
export const REALISM_PRESETS = [
  {
    id: 'clean_white_a4',
    name: 'Clean White A4',
    paperId: 'classic_white_photo',
    effects: {
      mode: 'realistic', bgFrameEnabled: false, bgVisibility: 0.03,
      lightingPreset: 'natural_daylight', cameraPreset: 'clean_phone',
      grainOn: true, grain: 0.12, minorFoldOn: true, minorFold: 0.10,
      cornerFoldOn: true, foldedCorner: 0.08, cornerFoldPosition: 'top-right',
      wrinklesOn: true, wrinkles: 0.06, edgeCurlOn: true, edgeCurl: 0.08,
      bindingCurvatureOn: true, pageCurvature: 0.12, paperThicknessOn: true, paperThickness: 0.20,
      paperBendingOn: true, paperBending: 0.08, edgeImperfectionsOn: true, edgeImperfections: 0.06,
      inkBleedThroughOn: false, inkBleedThrough: 0, penPressureImpressionsOn: true, penPressureImpressions: 0.14,
      contactShadow: 0.25, shadowIntensity: 0.15, nightLight: 0, lightTemperature: 0.02, lightFalloff: 0.12,
      cameraEnabled: true, cameraPerspective: 0.03, sensorNoise: 0.02, vignette: 0.03, rotationDeg: 0,
    },
  },
  {
    id: 'indian_bed_notebook',
    name: 'Indian Bed Notebook',
    paperId: 'white_ruled_photo',
    effects: {
      mode: 'realistic', bgFrameEnabled: true, bgFrameType: 'indian_bed', bgVisibility: 0.032,
      lightingPreset: 'warm_household', cameraPreset: 'casual_handheld',
      randomizationIntensity: 0.72, cornerFoldOn: true, foldedCorner: 0.18, cornerFoldPosition: 'bottom-right',
      minorFoldOn: true, minorFold: 0.20, wrinklesOn: true, wrinkles: 0.14,
      paperBendingOn: true, paperBending: 0.22, contactShadow: 0.34, shadowIntensity: 0.24,
      lightTemperature: 0.22, nightLight: 0.06, cameraPerspective: 0.12, sensorNoise: 0.08, vignette: 0.12,
    },
  },
  {
    id: 'wooden_study_table',
    name: 'Wooden Study Table',
    paperId: 'classic_white_photo',
    effects: {
      mode: 'realistic', bgFrameEnabled: true, bgFrameType: 'indian_study_desk', bgVisibility: 0.034,
      lightingPreset: 'window_side', cameraPreset: 'daylight_capture',
      randomizationIntensity: 0.65, minorFoldOn: true, minorFold: 0.16, wrinklesOn: true, wrinkles: 0.12,
      edgeCurlOn: true, edgeCurl: 0.16, paperThicknessOn: true, paperThickness: 0.36,
      contactShadow: 0.28, shadowIntensity: 0.28, shadowDirection: 285, lightDirection: 270,
      lightFalloff: 0.40, nightLight: 0, cameraPerspective: 0.08, sensorNoise: 0.06, vignette: 0.10,
    },
  },
  {
    id: 'night_study_session',
    name: 'Night Study Session',
    paperId: 'white_ruled_photo',
    effects: {
      mode: 'realistic', bgFrameEnabled: true, bgFrameType: 'dark_wood_desk', bgVisibility: 0.03,
      lightingPreset: 'night_study_lamp', cameraPreset: 'night_capture',
      bindingCurvatureOn: true, pageCurvature: 0.24, minorFoldOn: true, minorFold: 0.18,
      contactShadow: 0.36, shadowIntensity: 0.36, nightLight: 0.50, lightTemperature: 0.34,
      lightFalloff: 0.58, lightBrightness: -0.06, lightContrast: 0.10,
      cameraPerspective: 0.10, sensorNoise: 0.20, vignette: 0.22,
    },
  },
  {
    id: 'laptop_table_notebook',
    name: 'Laptop Table Notebook',
    paperId: 'premium_blank_photo',
    effects: {
      mode: 'realistic', bgFrameEnabled: true, bgFrameType: 'laptop_table', bgVisibility: 0.032,
      lightingPreset: 'indoor_led', cameraPreset: 'top_down',
      edgeCurlOn: true, edgeCurl: 0.22, cornerFoldOn: true, foldedCorner: 0.14, cornerFoldPosition: 'top-right',
      contactShadow: 0.28, shadowIntensity: 0.22, nightLight: 0, lightTemperature: -0.04,
      cameraPerspective: 0.06, sensorNoise: 0.05, vignette: 0.08,
    },
  },
  {
    id: 'indian_college_register',
    name: 'Indian College Register',
    paperId: 'notebook_register_photo',
    effects: {
      mode: 'realistic', bgFrameEnabled: false,
      lightingPreset: 'indoor_led', cameraPreset: 'top_down',
      bindingCurvatureOn: true, pageCurvature: 0.34, paperThicknessOn: true, paperThickness: 0.56,
      showNotebookCover: true, minorFoldOn: true, minorFold: 0.20, wrinklesOn: true, wrinkles: 0.12,
      inkBleedThroughOn: true, inkBleedThrough: 0.18, penPressureImpressionsOn: true, penPressureImpressions: 0.22,
      contactShadow: 0.26, shadowIntensity: 0.22, nightLight: 0, sensorNoise: 0.06,
    },
  },
  {
    id: 'slightly_used_notebook',
    name: 'Slightly Used Notebook',
    paperId: 'slightly_used_photo',
    effects: {
      mode: 'realistic', bgFrameEnabled: false,
      lightingPreset: 'natural_daylight', cameraPreset: 'casual_handheld',
      minorFoldOn: true, minorFold: 0.28, cornerFoldOn: true, foldedCorner: 0.24, cornerFoldPosition: 'bottom-right',
      wrinklesOn: true, wrinkles: 0.26, edgeCurlOn: true, edgeCurl: 0.18,
      edgeImperfectionsOn: true, edgeImperfections: 0.22, penPressureImpressionsOn: true, penPressureImpressions: 0.28,
      discolorationOn: true, discoloration: 0.14, shadowIntensity: 0.22,
    },
  },
  {
    id: 'engineering_math_notebook',
    name: 'Engineering Math Notebook',
    paperId: 'math_graph_photo',
    effects: {
      mode: 'realistic', bgFrameEnabled: false,
      lightingPreset: 'natural_daylight', cameraPreset: 'clean_phone',
      minorFoldOn: true, minorFold: 0.08, wrinklesOn: true, wrinkles: 0.04,
      bindingCurvatureOn: true, pageCurvature: 0.14, penPressureImpressionsOn: true, penPressureImpressions: 0.16,
      contactShadow: 0.22, shadowIntensity: 0.14, cameraPerspective: 0.02, sensorNoise: 0.03,
    },
  },
  {
    id: 'casual_smartphone_capture',
    name: 'Casual Smartphone Capture',
    paperId: 'off_white_photo',
    effects: {
      mode: 'realistic', bgFrameEnabled: true, bgFrameType: 'light_wood_table', bgVisibility: 0.038,
      lightingPreset: 'morning_sunlight', cameraPreset: 'angled_desk',
      randomizationIntensity: 0.85, perspective: 0.24, cameraPerspective: 0.28,
      photographerShadowOn: true, photographerShadow: 0.16, cornerFoldOn: true, foldedCorner: 0.14,
      contactShadow: 0.30, shadowIntensity: 0.26, sensorNoise: 0.10, vignette: 0.14,
    },
  },
  {
    id: 'ultra_realistic_random',
    name: 'Ultra Realistic Random',
    paperId: 'classic_white_photo',
    isRandomizer: true,
    effects: { mode: 'realistic' },
  },
];

/**
 * Computes exact pixel dimensions for an export given physical mm and DPI.
 * Guarantees exact 2480 × 3508 px at 300 DPI and 4961 × 7016 px at 600 DPI for A4!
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
 * 7 Photorealistic A4 300-DPI Paper Presets + 34 Procedural Presets (41 total).
 * Default preset is `classic_white_photo` (Classic White Notebook).
 */
export const PAPER_PRESETS = [
  ...PHOTO_PAPER_PRESETS,
  { id: 'real_notebook_white', name: 'Real Notebook White (Proc.)', category: 'plain', bg: '#f8f6f0', lineColor: 'transparent', marginColor: 'transparent', pattern: 'plain', lineSpacing: 34, gridSpacing: 20, marginLeft: 76, marginRight: 44, marginTop: 84, marginBottom: 56, lineWidth: 0, holes: false, header: false, realNotebook: true },
  { id: 'real_bright_copy', name: 'Bright A4 Camera Sheet', category: 'plain', bg: '#f9f9f6', lineColor: 'transparent', marginColor: 'transparent', pattern: 'plain', lineSpacing: 34, gridSpacing: 20, marginLeft: 76, marginRight: 44, marginTop: 84, marginBottom: 56, lineWidth: 0, holes: false, header: false, realNotebook: true },
  { id: 'real_cotton_white', name: 'Cotton Notebook White', category: 'plain', bg: '#f4f1e8', lineColor: 'transparent', marginColor: 'transparent', pattern: 'plain', lineSpacing: 34, gridSpacing: 20, marginLeft: 76, marginRight: 44, marginTop: 84, marginBottom: 56, lineWidth: 0, holes: false, header: false, realNotebook: true, heavyGrain: true },
  { id: 'real_sheet_shadowed', name: 'Desk Photo Blank White', category: 'plain', bg: '#f6f4ed', lineColor: 'transparent', marginColor: 'transparent', pattern: 'plain', lineSpacing: 34, gridSpacing: 20, marginLeft: 76, marginRight: 44, marginTop: 84, marginBottom: 56, lineWidth: 0, holes: false, header: false, realNotebook: true },
  { id: 'blank_a4', name: 'Pure Flat White', category: 'plain', bg: '#ffffff', lineColor: 'transparent', marginColor: 'transparent', pattern: 'plain', lineSpacing: 34, gridSpacing: 20, marginLeft: 76, marginRight: 44, marginTop: 84, marginBottom: 56, lineWidth: 0, holes: false, header: false },
  { id: 'warm_white', name: 'Warm White', category: 'plain', bg: '#fcfaf2', lineColor: 'transparent', marginColor: 'transparent', pattern: 'plain', lineSpacing: 34, gridSpacing: 20, marginLeft: 76, marginRight: 44, marginTop: 84, marginBottom: 56, lineWidth: 0, holes: false, header: false },
  { id: 'cream_paper', name: 'Cream Paper', category: 'plain', bg: '#f7f1e1', lineColor: 'transparent', marginColor: 'transparent', pattern: 'plain', lineSpacing: 34, gridSpacing: 20, marginLeft: 76, marginRight: 44, marginTop: 84, marginBottom: 56, lineWidth: 0, holes: false, header: false },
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
  mode: 'realistic',
  realismPreset: 'clean_white_a4',

  // Environmental Background (DISABLED by default — A4 stays EXACTLY 210 × 297 mm!)
  bgFrameEnabled: false,
  bgFrameType: 'indian_bed',
  bgVisibility: 0.03, // ~3% border per side → ~94% notebook width coverage
  bgFrameSize: 32, // legacy compatibility

  // Notebook Placement (Mode B)
  notebookScale: 0, // 0 = auto safe fit from bgVisibility & rotation
  rotationDeg: 0, // manual override added to subtle random rotation
  offsetX: 0,
  offsetY: 0,
  randomizationIntensity: 0.65,
  placementLocked: false,
  placementSeed: 4219,
  lockSceneAcrossPages: false,

  // Physical Paper Effects (Spec Section 7 & Section 14 defaults)
  grainOn: true,
  grain: 0.12,
  minorFoldOn: true,
  minorFold: 0.10,
  cornerFoldOn: true,
  foldedCorner: 0.08,
  cornerFoldPosition: 'top-right', // 'top-left' | 'top-right' | 'bottom-left' | 'bottom-right' | 'random'
  paperCreaseOn: false,
  paperCrease: 0,
  wrinklesOn: true,
  wrinkles: 0.06,
  edgeCurlOn: true,
  edgeCurl: 0.08,
  bindingCurvatureOn: true,
  pageCurvature: 0.12,
  paperThicknessOn: true,
  paperThickness: 0.20,
  showNotebookCover: false,
  paperBendingOn: true,
  paperBending: 0.08,
  edgeImperfectionsOn: true,
  edgeImperfections: 0.06,
  inkBleedThroughOn: false, // DISABLED by default (uses actual previous-page content when enabled!)
  inkBleedThrough: 0,
  penPressureImpressionsOn: true,
  penPressureImpressions: 0.14,
  discolorationOn: false,
  discoloration: 0,

  // Ink-Paper absorption integration
  inkAbsorptionOn: true,
  inkAbsorption: 0.85,

  // Legacy & specialty paper effects
  horizontalFold: 0,
  verticalFold: 0,
  diagonalCrease: 0,
  dogEar: 0,
  surfaceTexture: 0.06,
  edgeShadow: 0.12,
  notebookBinding: 0,
  spiralBinding: 0,
  punchedHoles: 0,
  tornEdge: 0,
  illuminationVar: 0.10,
  scannerLook: 0,

  // Realistic Shadow Engine (geometry-derived, pure Canvas)
  contactShadowOn: true,
  contactShadow: 0.25,
  ambientOcclusionOn: true,
  ambientOcclusion: 0.20,
  photographerShadowOn: false,
  photographerShadow: 0.14,
  shadowEffect: 0.15,
  shadowDirection: 325,
  shadowOpacity: 0.22,
  shadowSoftness: 0.55,
  shadowDistance: 0.26,
  shadowSpread: 0.35,
  shadowIntensity: 0.15,

  // Realistic Lighting System
  lightingPreset: 'natural_daylight',
  nightLight: 0,
  lightBrightness: 0.0,
  lightContrast: 0.04,
  lightExposure: 0.0,
  lightTemperature: 0.02,
  whiteBalance: 0.0,
  lightDirection: 325,
  lightIntensity: 1.0,
  lightFalloff: 0.12,
  ambientBrightness: 0.0,
  highlightIntensity: 0.18,

  // Real Camera Mode
  cameraEnabled: true,
  cameraPreset: 'clean_phone',
  cameraCapture: 0.16,
  cameraPerspective: 0.03,
  cameraAngle: 0.0,
  lensDistortion: 0.02,
  cameraRotation: 0.0,
  sensorNoise: 0.02,
  edgeSoftness: 0.03,
  depthOfField: 0.0,
  exposureVariation: 0.02,
  whiteBalanceVariation: 0.02,
  jpegCompression: 0.0,
  vignette: 0.03,
  motionBlur: 0.0,
};

export function getPaperPreset(id) {
  return PAPER_PRESET_MAP[id] || PAPER_PRESET_MAP.classic_white_photo;
}
