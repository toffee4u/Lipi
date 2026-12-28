/**
 * Lipi & Lipi Core Geometry, Ink Rheology, Humanization Presets & Allograph Configuration
 * (`src/core/config.js`)
 * Preserves all original Lipi constants and exports while extending to 11 writing instruments
 * and 8 humanization presets.
 */

export const HI_DPI = 2;
export const LOGICAL_W = 840;
export const LOGICAL_H = 1188;

export const LINE_SPACING = 34;
export const TOP_MARGIN = 96;
export const LEFT_MARGIN = 92;
export const CORNELL_MARGIN = 222;
export const RIGHT_MARGIN_OFFSET = 42;

/**
 * Physical Pen Ink Pigment, Viscosity, Grain, Feathering & Pooling Profiles
 * Original 5 Lipi keys preserved (`ballpoint_blue`, `gel_navy`, `pilot_black`, `graphite`, `crimson`)
 * plus 6 additional instruments for full Lipi Ink Studio coverage.
 */
export const INK_PROFILES = {
    ballpoint_blue: {
        name: 'Blue Ballpoint',
        instrument: 'ballpoint',
        color: '#193c91',
        secondary: '#2650b5',
        accent: '#a63636',
        alpha: 0.94,
        grain: 0.22,
        widthScale: 1.00,
        viscosity: 0.68,
        starvation: 0.24,
        poolingRadius: 0.85,
        feathering: 0.04,
        bleeding: 0.02
    },
    ballpoint_black: {
        name: 'Black Ballpoint',
        instrument: 'ballpoint',
        color: '#1f2228',
        secondary: '#333842',
        accent: '#1b3b8c',
        alpha: 0.93,
        grain: 0.24,
        widthScale: 0.98,
        viscosity: 0.65,
        starvation: 0.26,
        poolingRadius: 0.80,
        feathering: 0.03,
        bleeding: 0.02
    },
    gel_navy: {
        name: 'Navy Gel',
        instrument: 'gel',
        color: '#0f1e42',
        secondary: '#1d356b',
        accent: '#1c6950',
        alpha: 0.98,
        grain: 0.08,
        widthScale: 1.12,
        viscosity: 0.86,
        starvation: 0.08,
        poolingRadius: 1.15,
        feathering: 0.08,
        bleeding: 0.05
    },
    pilot_black: {
        name: 'Black Gel',
        instrument: 'gel',
        color: '#181a1f',
        secondary: '#2e323b',
        accent: '#1d4ed8',
        alpha: 0.97,
        grain: 0.10,
        widthScale: 1.08,
        viscosity: 0.82,
        starvation: 0.10,
        poolingRadius: 1.05,
        feathering: 0.06,
        bleeding: 0.04
    },
    fountain_pen: {
        name: 'Fountain Pen',
        instrument: 'fountain',
        color: '#1e2c59',
        secondary: '#344985',
        accent: '#8f3040',
        alpha: 0.92,
        grain: 0.06,
        widthScale: 1.16,
        viscosity: 0.95,
        starvation: 0.05,
        poolingRadius: 1.45,
        feathering: 0.24,
        bleeding: 0.18
    },
    fineliner: {
        name: 'Fine Liner',
        instrument: 'fineliner',
        color: '#26242a',
        secondary: '#413e47',
        accent: '#4e6f57',
        alpha: 0.96,
        grain: 0.04,
        widthScale: 0.82,
        viscosity: 0.35,
        starvation: 0.05,
        poolingRadius: 0.42,
        feathering: 0.05,
        bleeding: 0.03
    },
    graphite: {
        name: '2B Pencil',
        instrument: 'pencil',
        color: '#3b3f46',
        secondary: '#555b64',
        accent: '#374151',
        alpha: 0.86,
        grain: 0.52,
        widthScale: 0.96,
        viscosity: 0.22,
        starvation: 0.42,
        poolingRadius: 0.35,
        feathering: 0.02,
        bleeding: 0.00
    },
    mechanical_pencil: {
        name: 'Mech. Pencil',
        instrument: 'mechanical_pencil',
        color: '#4c5159',
        secondary: '#696f78',
        accent: '#3c4047',
        alpha: 0.80,
        grain: 0.36,
        widthScale: 0.78,
        viscosity: 0.15,
        starvation: 0.34,
        poolingRadius: 0.20,
        feathering: 0.00,
        bleeding: 0.00
    },
    marker: {
        name: 'Broad Marker',
        instrument: 'marker',
        color: '#222126',
        secondary: '#3b3942',
        accent: '#9a3c4a',
        alpha: 0.95,
        grain: 0.14,
        widthScale: 1.55,
        viscosity: 0.72,
        starvation: 0.12,
        poolingRadius: 1.25,
        feathering: 0.18,
        bleeding: 0.22
    },
    highlighter: {
        name: 'Highlighter',
        instrument: 'highlighter',
        color: '#d4b44a',
        secondary: '#c8a63c',
        accent: '#2f2b30',
        alpha: 0.36,
        grain: 0.05,
        widthScale: 2.8,
        viscosity: 0.20,
        starvation: 0.06,
        poolingRadius: 0.60,
        feathering: 0.10,
        bleeding: 0.08,
        isHighlighter: true
    },
    crimson: {
        name: 'Red Pen',
        instrument: 'rollerball',
        color: '#8f1d2c',
        secondary: '#b32739',
        accent: '#1e3a8a',
        alpha: 0.94,
        grain: 0.15,
        widthScale: 1.02,
        viscosity: 0.78,
        starvation: 0.14,
        poolingRadius: 0.95,
        feathering: 0.08,
        bleeding: 0.05
    }
};

/**
 * Multi-Allograph Structural Variant Table (`A0` .. `A3`)
 * Maps primary handwriting archetypes to sibling font weights/variants.
 */
export const ALLOGRAPH_ARCHETYPES = {
    'Caveat': {
        variants: ['Caveat', 'Caveat', 'Kalam', 'Shadows Into Light'],
        variantWeights: ['400', '600', '400', '400'],
        variantScales: [1.00, 0.98, 0.84, 0.90],
        baselineOffsets: [0.0, -0.4, 0.5, 0.3],
        cursiveBias: 0.78
    },
    'Kalam': {
        variants: ['Kalam', 'Kalam', 'Caveat', 'Patrick Hand'],
        variantWeights: ['400', '300', '600', '400'],
        variantScales: [1.00, 0.99, 1.14, 0.96],
        baselineOffsets: [0.0, 0.3, -0.5, 0.2],
        cursiveBias: 0.62
    },
    'Indie Flower': {
        variants: ['Indie Flower', 'Indie Flower', 'Patrick Hand', 'Kalam'],
        variantWeights: ['400', '400', '400', '300'],
        variantScales: [1.00, 0.97, 0.98, 0.95],
        baselineOffsets: [0.0, -0.3, 0.4, 0.2],
        cursiveBias: 0.55
    },
    'Patrick Hand': {
        variants: ['Patrick Hand', 'Patrick Hand', 'Kalam', 'Indie Flower'],
        variantWeights: ['400', '400', '400', '400'],
        variantScales: [1.00, 0.98, 0.94, 0.97],
        baselineOffsets: [0.0, 0.25, 0.35, -0.2],
        cursiveBias: 0.42
    },
    'Shadows Into Light': {
        variants: ['Shadows Into Light', 'Shadows Into Light', 'Caveat', 'Indie Flower'],
        variantWeights: ['400', '400', '400', '400'],
        variantScales: [1.00, 0.97, 1.08, 0.96],
        baselineOffsets: [0.0, -0.35, 0.4, 0.2],
        cursiveBias: 0.70
    }
};

/**
 * Resolves an allograph archetype for ANY font family (including all 56+ Lipi fonts
 * and user-uploaded TTF/OTF fonts). When `sameFontOnly` is true, keeps the exact chosen
 * font silhouette for all 4 variants using subtle scale/baseline/weight differences.
 */
export function resolveAllographArchetype(fontFamily, sameFontOnly = false) {
    if (!sameFontOnly && ALLOGRAPH_ARCHETYPES[fontFamily]) {
        return ALLOGRAPH_ARCHETYPES[fontFamily];
    }
    const f = fontFamily || 'Caveat';
    return {
        variants: [f, f, f, f],
        variantWeights: ['400', '400', '400', '400'],
        variantScales: [1.00, 0.985, 1.015, 0.975],
        baselineOffsets: [0.0, -0.35, 0.4, 0.2],
        cursiveBias: 0.50
    };
}

/**
 * 8 Humanization Presets (Lipi Section 8.5)
 */
export const HUMANIZATION_PRESETS = {
    perfectly_neat: {
        id: 'perfectly_neat',
        label: 'Perfectly Neat',
        description: 'Minimal drift and steady spacing for clean reference sheets.',
        glyphWarp: 0.14,
        baselineDrift: 0.10,
        pressureVar: 0.22,
        slantAngle: 0,
        slantVar: 0.10,
        charSizeVar: 0.08,
        letterRotation: 0.10,
        wordRotation: 0.08,
        charSpacing: 0,
        wordSpacing: 0,
        lineDrift: 0.08,
        opacityVar: 0.10,
        writingRhythm: 0.15,
        writingSpeed: 0.35,
        imperfectionIntensity: 0.10,
        enableLigatures: false,
        sameFontAllographs: true
    },
    natural_everyday: {
        id: 'natural_everyday',
        label: 'Natural Everyday',
        description: 'Balanced hand variation with believable rhythm and pressure.',
        glyphWarp: 0.48,
        baselineDrift: 0.38,
        pressureVar: 0.48,
        slantAngle: -3,
        slantVar: 0.28,
        charSizeVar: 0.28,
        letterRotation: 0.30,
        wordRotation: 0.25,
        charSpacing: 0,
        wordSpacing: 0,
        lineDrift: 0.32,
        opacityVar: 0.25,
        writingRhythm: 0.48,
        writingSpeed: 0.52,
        imperfectionIntensity: 0.42,
        enableLigatures: true,
        sameFontAllographs: true
    },
    student_notebook: {
        id: 'student_notebook',
        label: 'Student Notebook',
        description: 'Relaxed college notebook look with gentle baseline wander.',
        glyphWarp: 0.62,
        baselineDrift: 0.48,
        pressureVar: 0.55,
        slantAngle: -4,
        slantVar: 0.36,
        charSizeVar: 0.38,
        letterRotation: 0.42,
        wordRotation: 0.32,
        charSpacing: 0.2,
        wordSpacing: 0.4,
        lineDrift: 0.45,
        opacityVar: 0.32,
        writingRhythm: 0.58,
        writingSpeed: 0.58,
        imperfectionIntensity: 0.55,
        enableLigatures: true,
        sameFontAllographs: false
    },
    fast_classroom: {
        id: 'fast_classroom',
        label: 'Fast Classroom Notes',
        description: 'Forward slant, quicker strokes, and natural lecture pace.',
        glyphWarp: 0.78,
        baselineDrift: 0.65,
        pressureVar: 0.62,
        slantAngle: -8,
        slantVar: 0.52,
        charSizeVar: 0.52,
        letterRotation: 0.56,
        wordRotation: 0.48,
        charSpacing: -0.3,
        wordSpacing: 0.8,
        lineDrift: 0.68,
        opacityVar: 0.42,
        writingRhythm: 0.72,
        writingSpeed: 0.82,
        imperfectionIntensity: 0.72,
        enableLigatures: true,
        sameFontAllographs: false
    },
    slightly_messy: {
        id: 'slightly_messy',
        label: 'Slightly Messy',
        description: 'Noticeable unevenness, varied sizes, and organic imperfections.',
        glyphWarp: 0.88,
        baselineDrift: 0.78,
        pressureVar: 0.68,
        slantAngle: -6,
        slantVar: 0.68,
        charSizeVar: 0.68,
        letterRotation: 0.72,
        wordRotation: 0.58,
        charSpacing: 0.1,
        wordSpacing: 1.0,
        lineDrift: 0.76,
        opacityVar: 0.48,
        writingRhythm: 0.80,
        writingSpeed: 0.78,
        imperfectionIntensity: 0.86,
        enableLigatures: true,
        sameFontAllographs: false
    },
    exam_style: {
        id: 'exam_style',
        label: 'Exam-Style Writing',
        description: 'Crisp, legible, moderately brisk handwriting under time pressure.',
        glyphWarp: 0.42,
        baselineDrift: 0.34,
        pressureVar: 0.50,
        slantAngle: -5,
        slantVar: 0.28,
        charSizeVar: 0.26,
        letterRotation: 0.28,
        wordRotation: 0.22,
        charSpacing: 0.1,
        wordSpacing: 0.3,
        lineDrift: 0.28,
        opacityVar: 0.26,
        writingRhythm: 0.44,
        writingSpeed: 0.68,
        imperfectionIntensity: 0.38,
        enableLigatures: true,
        sameFontAllographs: true
    },
    technical_notes: {
        id: 'technical_notes',
        label: 'Technical Notes',
        description: 'Upright, steady engineering print aligned tightly to ruling.',
        glyphWarp: 0.28,
        baselineDrift: 0.18,
        pressureVar: 0.36,
        slantAngle: 0,
        slantVar: 0.14,
        charSizeVar: 0.16,
        letterRotation: 0.16,
        wordRotation: 0.12,
        charSpacing: 0.3,
        wordSpacing: 0.2,
        lineDrift: 0.14,
        opacityVar: 0.18,
        writingRhythm: 0.25,
        writingSpeed: 0.42,
        imperfectionIntensity: 0.22,
        enableLigatures: false,
        sameFontAllographs: true
    },
    relaxed_cursive: {
        id: 'relaxed_cursive',
        label: 'Relaxed Cursive',
        description: 'Word-shaped cursive joins with soft slant and gentle flow.',
        glyphWarp: 0.36,
        baselineDrift: 0.35,
        pressureVar: 0.52,
        slantAngle: -7,
        slantVar: 0.26,
        charSizeVar: 0.22,
        letterRotation: 0.18,
        wordRotation: 0.28,
        charSpacing: 0,
        wordSpacing: 0.5,
        lineDrift: 0.36,
        opacityVar: 0.30,
        writingRhythm: 0.55,
        writingSpeed: 0.58,
        imperfectionIntensity: 0.38,
        enableLigatures: true,
        sameFontAllographs: true,
        preserveCursive: true
    }
};

/**
 * Character intrinsic complexity table (0.2 = simple straight stroke, 1.0 = multi-turn high curvature)
 */
export const CHAR_CURVATURE_COMPLEXITY = {
    'i': 0.22, 'l': 0.20, '1': 0.22, '|': 0.15, '-': 0.15, 'I': 0.25, 'j': 0.35,
    'c': 0.38, 'o': 0.42, 'u': 0.44, 'v': 0.38, 'n': 0.46, 'r': 0.40, 't': 0.45,
    'a': 0.58, 'e': 0.56, 's': 0.68, 'f': 0.66, 'g': 0.72, 'y': 0.62, 'p': 0.58,
    'q': 0.65, 'b': 0.56, 'd': 0.58, 'h': 0.54, 'k': 0.68, 'm': 0.66, 'w': 0.64,
    'x': 0.60, 'z': 0.70, '2': 0.58, '3': 0.66, '4': 0.55, '5': 0.64, '6': 0.58,
    '7': 0.48, '8': 0.78, '9': 0.58, '0': 0.42
};

export default {
    HI_DPI,
    LOGICAL_W,
    LOGICAL_H,
    LINE_SPACING,
    TOP_MARGIN,
    LEFT_MARGIN,
    CORNELL_MARGIN,
    RIGHT_MARGIN_OFFSET,
    INK_PROFILES,
    ALLOGRAPH_ARCHETYPES,
    resolveAllographArchetype,
    HUMANIZATION_PRESETS,
    CHAR_CURVATURE_COMPLEXITY
};
