/**
 * Lipi Unified Document & Workspace Store (Zustand)
 * Single source of truth shared between Source Editor, Live Preview, Visual Canvas,
 * Properties Inspector, Storage, and Export — with shared Undo/Redo history.
 */

import { create } from 'zustand';
import { HUMANIZATION_PRESETS, INK_PROFILES } from '../core/config.js';
import { DEFAULT_PAPER_EFFECTS, getPaperPreset } from '../engines/paper-engine/presets.js';
import { findEmptyPlacement } from '../engines/paper-engine/a4Pipeline';
import { DEFAULT_CORRECTION_SETTINGS } from '../engines/correction-engine/index.js';
import type { LipiDocument, LipiCanvasObject, LipiCorrectionObject } from '../schemas/documentSchema';
import type { LipiDiagram } from '../schemas/diagramSchema';

export interface PendingCanvasObject extends Omit<LipiCanvasObject, 'id' | 'zIndex'> {
  tempId: string;
  needsNewPage?: boolean;
}

export type NavSection =
  | 'workspace'
  | 'handwriting'
  | 'paper'
  | 'diagrams'
  | 'mathematics'
  | 'elements'
  | 'humanization'
  | 'settings';

export type EditMode = 'source' | 'split' | 'canvas';
export type MobileTab = 'write' | 'style' | 'insert' | 'preview';
export type ThemeMode = 'dark' | 'light' | 'system';
export type CanvasTool =
  | 'select'
  | 'pen'
  | 'pencil'
  | 'highlighter'
  | 'eraser'
  | 'line'
  | 'arrow'
  | 'rect'
  | 'circle'
  | 'text';

export const DEFAULT_SOURCE = `# Welcome to Lipi — Study Notes

Transform typed prose, equations, sketches, and diagrams into natural handwritten A4 notebook pages. Everything renders locally with deterministic variation.

## Kinematics & Energy
When an object slides with net force down a smooth slope, ~~uniform speed~~ steady acceleration increases velocity over time:

$$ v^2 = u^2 + 2as $$

[sketch:
  title "Block on an Inclined Plane"
  incline at=(0, 0) angle=30 mass="$m$" friction="$f_k$" components=true
]

[DIAGRAM: canvas2d | fn=0.18*x^2 | domain=-2.5,2.5 | xlabel=t | ylabel=s | label=Displacement vs Time]`;

export function createInitialDocument(): LipiDocument {
  const now = new Date().toISOString();
  return {
    schemaVersion: 1,
    type: 'lipi-document',
    id: `doc-${Date.now()}`,
    title: 'Physics & Study Notes',
    createdAt: now,
    updatedAt: now,
    source: DEFAULT_SOURCE,
    handwriting: {
      fontFamily: 'Caveat',
      fontWeight: '400',
      symbolFontFamily: 'GFS Neohellenic Math',
      useSymbolPairing: true,
      seed: 4219,
      presetId: 'natural_everyday',
      glyphWarp: 0.26,
      baselineDrift: 0.30,
      pressureVar: 0.48,
      slantAngle: -2,
      slantVar: 0.22,
      charSizeVar: 0.18,
      letterRotation: 0.20,
      wordRotation: 0.20,
      charSpacing: 0.1,
      wordSpacing: 0.2,
      lineDrift: 0.24,
      opacityVar: 0.20,
      writingRhythm: 0.48,
      writingSpeed: 0.48,
      imperfectionIntensity: 0.32,
      enableLigatures: true,
      preserveCursive: true,
      sameFontAllographs: true,
    },
    ink: {
      profileKey: 'ballpoint_blue',
      customColor: '#193c91',
      opacity: 0.94,
      thickness: 1.0,
      grain: 0.18,
      feathering: 0.04,
      bleeding: 0.02,
    },
    paper: {
      presetId: 'real_sheet_3',
      sizeId: 'a4',
      orientation: 'portrait',
      showPageNumbers: false,
      alignBaselines: true,
      headerText: '',
      footerText: '',
    },
    paperEffects: { ...DEFAULT_PAPER_EFFECTS },
    corrections: {
      ...DEFAULT_CORRECTION_SETTINGS,
      replacementPosition: 'above' as const,
      manual: [],
    },
    pages: [{ id: 'page-1', index: 0 }],
    objects: [],
  };
}

function readLocalPref<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function writeLocalPref(key: string, value: unknown) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch { /* ignore */ }
}

const MAX_HISTORY = 80;

interface LipiState {
  document: LipiDocument;
  past: LipiDocument[];
  future: LipiDocument[];
  lastHistoryAt: number;
  dirty: boolean;
  saveStatus: 'saved' | 'saving' | 'unsaved' | 'error';
  lastSavedAt: string | null;

  // UI & layout
  theme: ThemeMode;
  resolvedTheme: 'dark' | 'light';
  activeNav: NavSection;
  editMode: EditMode;
  mobileTab: MobileTab;
  sidebarMode: 'expanded' | 'compact' | 'collapsed';
  rightPanelOpen: boolean;
  splitRatio: number;
  mobileSheet: NavSection | 'export' | 'aiguide' | 'layers' | 'find' | 'corrections' | null;
  commandPaletteOpen: boolean;
  settingsOpen: boolean;
  activeModal: null | 'export' | 'aiguide' | 'find' | 'jsonDiagram' | 'diagramEditor' | 'corrections' | 'newProject' | 'fullscreenPreview' | 'shortcuts';
  editingDiagramObjectId: string | null;
  editingDiagramDraft: LipiDiagram | null;
  toast: { message: string; tone: 'info' | 'success' | 'warning' | 'error' } | null;

  // Canvas & view
  zoom: number;
  activePageIndex: number;
  renderedPageCount: number;
  glyphCount: number;
  wordCount: number;
  renderElapsedMs: number;
  renderWarnings: string[];
  selectedObjectIds: string[];
  pendingObject: PendingCanvasObject | null;
  pendingReturnPageIndex: number;
  pageContentBounds: Record<number, { contentBottomY: number; pageW: number; pageH: number }>;
  clipboard: LipiCanvasObject[];
  activeTool: CanvasTool;
  toolColor: string;
  toolSize: number;
  toolOpacity: number;
  gridSnap: boolean;
  showThumbnails: boolean;
  performanceMode: boolean;
  inspectVariance: boolean;
  customPaperDataUrl: string | null;
  customBgDataUrl: string | null;
  compareRawPaper: boolean;
  livePreview: boolean;
  renderNonce: number;

  // Preferences
  favoriteFonts: string[];
  recentFonts: string[];
  customPaperPresets: Array<{ id: string; name: string; bgColor: string; lineColor: string; marginColor: string; lineSpacing: number }>;
  customRealismPresets: Array<{ id: string; name: string; paperId: string; effects: Record<string, string | number | boolean> }>;

  // Actions
  setTheme: (theme: ThemeMode) => void;
  setActiveNav: (nav: NavSection) => void;
  setEditMode: (mode: EditMode) => void;
  setMobileTab: (tab: MobileTab) => void;
  setSidebarMode: (mode: 'expanded' | 'compact' | 'collapsed') => void;
  setRightPanelOpen: (open: boolean) => void;
  setSplitRatio: (ratio: number) => void;
  setMobileSheet: (sheet: LipiState['mobileSheet']) => void;
  setCommandPaletteOpen: (open: boolean) => void;
  setSettingsOpen: (open: boolean) => void;
  setActiveModal: (modal: LipiState['activeModal']) => void;
  setEditingDiagram: (objectId: string | null, draft?: LipiDiagram | null) => void;
  showToast: (message: string, tone?: 'info' | 'success' | 'warning' | 'error') => void;
  clearToast: () => void;

  setZoom: (zoom: number) => void;
  setActivePageIndex: (idx: number) => void;
  setRenderStats: (stats: { pageCount: number; glyphCount: number; wordCount: number; elapsedMs: number; warnings: string[]; contentBounds?: Record<number, { contentBottomY: number; pageW: number; pageH: number }> }) => void;
  setActiveTool: (tool: CanvasTool) => void;
  setToolColor: (color: string) => void;
  setToolSize: (size: number) => void;
  setToolOpacity: (opacity: number) => void;
  setGridSnap: (snap: boolean) => void;
  setShowThumbnails: (show: boolean) => void;
  setPerformanceMode: (on: boolean) => void;
  setInspectVariance: (on: boolean) => void;
  setCustomPaperDataUrl: (url: string | null) => void;
  setCustomBgDataUrl: (url: string | null) => void;
  setCompareRawPaper: (on: boolean) => void;
  setLivePreview: (on: boolean) => void;
  triggerRender: () => void;

  // Document mutations (history-aware)
  updateDoc: (updater: (doc: LipiDocument) => LipiDocument, opts?: { coalesce?: boolean; skipHistory?: boolean }) => void;
  replaceDocument: (doc: LipiDocument) => void;
  setTitle: (title: string) => void;
  setSource: (source: string) => void;
  insertIntoSource: (snippet: string) => void;
  applyHumanizationPreset: (presetId: string) => void;
  selectFont: (family: string, isCursive?: boolean, preferredWeight?: string) => void;
  setSymbolPairing: (enabled: boolean, symbolFontFamily?: string) => void;
  selectInkProfile: (profileKey: string) => void;
  regenerateSeed: () => void;
  addManualCorrection: (corr: LipiCorrectionObject) => void;
  removeManualCorrection: (id: string) => void;

  // Object & Layer operations
  stageObject: (obj: Omit<LipiCanvasObject, 'id' | 'zIndex'> & { preferredPageIndex?: number }) => void;
  updatePendingObject: (patch: Partial<PendingCanvasObject>) => void;
  confirmPendingObject: () => string | null;
  cancelPendingObject: () => void;
  addObject: (obj: Omit<LipiCanvasObject, 'id' | 'zIndex'> & { id?: string }) => string;
  updateObject: (id: string, patch: Partial<LipiCanvasObject>, coalesce?: boolean) => void;
  deleteSelectedObjects: () => void;
  duplicateSelectedObjects: () => void;
  copySelected: () => void;
  cutSelected: () => void;
  pasteClipboard: () => void;
  selectObjects: (ids: string[]) => void;
  reorderObjectZ: (id: string, mode: 'front' | 'back' | 'forward' | 'backward') => void;
  groupSelectedObjects: () => void;
  ungroupSelectedObjects: () => void;
  nudgeSelected: (dx: number, dy: number) => void;

  // Pages
  addPage: () => void;
  deletePage: (idx: number) => void;
  duplicatePage: (idx: number) => void;
  reorderPage: (fromIdx: number, toIdx: number) => void;

  // History
  undo: () => void;
  redo: () => void;
  markSaved: (ts?: string) => void;
  setSaveStatus: (s: LipiState['saveStatus']) => void;

  // Prefs
  toggleFavoriteFont: (family: string) => void;
  saveCustomPaperPreset: (preset: { name: string; bgColor: string; lineColor: string; marginColor: string; lineSpacing: number }) => void;
  saveCustomRealismPreset: (preset: { name: string; paperId: string; effects: Record<string, string | number | boolean> }) => void;
}

function resolveSystemTheme(mode: ThemeMode): 'dark' | 'light' {
  if (mode === 'dark' || mode === 'light') return mode;
  if (typeof window !== 'undefined' && window.matchMedia?.('(prefers-color-scheme: light)').matches) {
    return 'light';
  }
  return 'dark';
}

const initialTheme = readLocalPref<ThemeMode>('lipi-theme', 'dark');
const initialResolved = resolveSystemTheme(initialTheme);

export const useLipiStore = create<LipiState>((set, get) => ({
  document: createInitialDocument(),
  past: [],
  future: [],
  lastHistoryAt: 0,
  dirty: false,
  saveStatus: 'saved',
  lastSavedAt: null,

  theme: initialTheme,
  resolvedTheme: initialResolved,
  activeNav: 'workspace',
  editMode: 'split',
  mobileTab: 'write',
  sidebarMode: 'expanded',
  rightPanelOpen: true,
  splitRatio: 0.44,
  mobileSheet: null,
  commandPaletteOpen: false,
  settingsOpen: false,
  activeModal: null,
  editingDiagramObjectId: null,
  editingDiagramDraft: null,
  toast: null,

  zoom: 1,
  activePageIndex: 0,
  renderedPageCount: 1,
  glyphCount: 0,
  wordCount: 0,
  renderElapsedMs: 0,
  renderWarnings: [],
  selectedObjectIds: [],
  pendingObject: null,
  pendingReturnPageIndex: 0,
  pageContentBounds: {},
  clipboard: [],
  activeTool: 'select',
  toolColor: '#193c91',
  toolSize: 3,
  toolOpacity: 0.94,
  gridSnap: false,
  showThumbnails: false,
  performanceMode: readLocalPref<boolean>('lipi-perf-mode', false),
  inspectVariance: false,
  customPaperDataUrl: null,
  customBgDataUrl: null,
  compareRawPaper: false,
  livePreview: true,
  renderNonce: 0,

  favoriteFonts: readLocalPref<string[]>('lipi-fav-fonts', ['Caveat', 'Edu AU VIC WA NT Hand', 'Cedarville Cursive', 'Kalam']),
  recentFonts: readLocalPref<string[]>('lipi-recent-fonts', ['Caveat', 'Edu AU VIC WA NT Hand', 'Kalam']),
  customPaperPresets: readLocalPref('lipi-custom-papers', []),
  customRealismPresets: readLocalPref('lipi-custom-realism', []),

  setTheme: (theme) => {
    const resolvedTheme = resolveSystemTheme(theme);
    writeLocalPref('lipi-theme', theme);
    if (typeof document !== 'undefined') {
      document.documentElement.setAttribute('data-theme', resolvedTheme);
    }
    set({ theme, resolvedTheme });
  },
  setActiveNav: (activeNav) => set({ activeNav }),
  setEditMode: (editMode) => set({ editMode }),
  setMobileTab: (mobileTab) => set({ mobileTab }),
  setSidebarMode: (sidebarMode) => set({ sidebarMode }),
  setRightPanelOpen: (rightPanelOpen) => set({ rightPanelOpen }),
  setSplitRatio: (splitRatio) => set({ splitRatio: Math.max(0.24, Math.min(0.76, splitRatio)) }),
  setMobileSheet: (mobileSheet) => set({ mobileSheet }),
  setCommandPaletteOpen: (commandPaletteOpen) => set({ commandPaletteOpen }),
  setSettingsOpen: (settingsOpen) => set({ settingsOpen }),
  setActiveModal: (activeModal) => set({ activeModal }),
  setEditingDiagram: (editingDiagramObjectId, editingDiagramDraft = null) => set({ editingDiagramObjectId, editingDiagramDraft }),
  showToast: (message, tone = 'info') => set({ toast: { message, tone } }),
  clearToast: () => set({ toast: null }),

  setZoom: (zoom) => set({ zoom: Math.max(0.35, Math.min(2.5, Number(zoom.toFixed(2)))) }),
  setActivePageIndex: (activePageIndex) => set({ activePageIndex: Math.max(0, activePageIndex) }),
  setRenderStats: (s) =>
    set((prev) => ({
      renderedPageCount: s.pageCount,
      glyphCount: s.glyphCount,
      wordCount: s.wordCount,
      renderElapsedMs: s.elapsedMs,
      renderWarnings: s.warnings,
      pageContentBounds: s.contentBounds ?? prev.pageContentBounds,
    })),
  setActiveTool: (activeTool) => set({ activeTool }),
  setToolColor: (toolColor) => set({ toolColor }),
  setToolSize: (toolSize) => set({ toolSize }),
  setToolOpacity: (toolOpacity) => set({ toolOpacity }),
  setGridSnap: (gridSnap) => set({ gridSnap }),
  setShowThumbnails: (showThumbnails) => set({ showThumbnails }),
  setPerformanceMode: (performanceMode) => {
    writeLocalPref('lipi-perf-mode', performanceMode);
    set({ performanceMode });
  },
  setInspectVariance: (inspectVariance) => set({ inspectVariance }),
  setCustomPaperDataUrl: (customPaperDataUrl) => set({ customPaperDataUrl }),
  setCustomBgDataUrl: (customBgDataUrl) => set({ customBgDataUrl }),
  setCompareRawPaper: (compareRawPaper) => set({ compareRawPaper }),
  setLivePreview: (livePreview) => set({ livePreview }),
  triggerRender: () => set((s) => ({ renderNonce: s.renderNonce + 1 })),

  updateDoc: (updater, opts) => {
    const now = Date.now();
    set((s) => {
      const next = updater(structuredClone(s.document));
      next.updatedAt = new Date().toISOString();
      if (opts?.skipHistory) {
        return { document: next, dirty: true, saveStatus: 'unsaved' };
      }
      const shouldCoalesce = Boolean(opts?.coalesce) && now - s.lastHistoryAt < 650 && s.past.length > 0;
      const past = shouldCoalesce ? s.past : [...s.past.slice(-(MAX_HISTORY - 1)), s.document];
      return {
        document: next,
        past,
        future: [],
        lastHistoryAt: now,
        dirty: true,
        saveStatus: 'unsaved',
      };
    });
  },

  replaceDocument: (doc) =>
    set({
      document: structuredClone(doc),
      past: [],
      future: [],
      selectedObjectIds: [],
      activePageIndex: 0,
      dirty: false,
      saveStatus: 'saved',
      lastSavedAt: doc.updatedAt || new Date().toISOString(),
    }),

  setTitle: (title) => get().updateDoc((d) => ({ ...d, title }), { coalesce: true }),
  setSource: (source) => get().updateDoc((d) => ({ ...d, source }), { coalesce: true }),
  insertIntoSource: (snippet) =>
    get().updateDoc((d) => ({
      ...d,
      source: d.source ? `${d.source.trimEnd()}\n\n${snippet.trim()}\n` : `${snippet.trim()}\n`,
    })),

  applyHumanizationPreset: (presetId) => {
    const p = (HUMANIZATION_PRESETS as Record<string, Record<string, unknown>>)[presetId];
    if (!p) return;
    get().updateDoc((d) => ({
      ...d,
      handwriting: {
        ...d.handwriting,
        presetId,
        glyphWarp: Number(p.glyphWarp ?? d.handwriting.glyphWarp),
        baselineDrift: Number(p.baselineDrift ?? d.handwriting.baselineDrift),
        pressureVar: Number(p.pressureVar ?? d.handwriting.pressureVar),
        slantAngle: Number(p.slantAngle ?? d.handwriting.slantAngle),
        slantVar: Number(p.slantVar ?? d.handwriting.slantVar),
        charSizeVar: Number(p.charSizeVar ?? d.handwriting.charSizeVar),
        letterRotation: Number(p.letterRotation ?? d.handwriting.letterRotation),
        wordRotation: Number(p.wordRotation ?? d.handwriting.wordRotation),
        charSpacing: Number(p.charSpacing ?? d.handwriting.charSpacing),
        wordSpacing: Number(p.wordSpacing ?? d.handwriting.wordSpacing),
        lineDrift: Number(p.lineDrift ?? d.handwriting.lineDrift),
        opacityVar: Number(p.opacityVar ?? d.handwriting.opacityVar),
        writingRhythm: Number(p.writingRhythm ?? d.handwriting.writingRhythm),
        writingSpeed: Number(p.writingSpeed ?? d.handwriting.writingSpeed),
        imperfectionIntensity: Number(p.imperfectionIntensity ?? d.handwriting.imperfectionIntensity),
        enableLigatures: Boolean(p.enableLigatures ?? d.handwriting.enableLigatures),
        // Enforce single handwriting font rule: NEVER mix two handwriting fonts in one document.
        sameFontAllographs: true,
        preserveCursive: Boolean(p.preserveCursive ?? d.handwriting.preserveCursive),
      },
    }));
  },

  selectFont: (family, isCursive = false, preferredWeight) => {
    set((s) => {
      const recentFonts = [family, ...s.recentFonts.filter((f) => f !== family)].slice(0, 10);
      writeLocalPref('lipi-recent-fonts', recentFonts);
      return { recentFonts };
    });
    get().updateDoc((d) => ({
      ...d,
      handwriting: {
        ...d.handwriting,
        fontFamily: family,
        fontWeight: preferredWeight || '400',
        preserveCursive: isCursive,
        // Strictly one handwriting font at a time (symbol font pairs separately for symbols only).
        sameFontAllographs: true,
      },
    }));
  },

  setSymbolPairing: (enabled, symbolFontFamily) =>
    get().updateDoc((d) => ({
      ...d,
      handwriting: {
        ...d.handwriting,
        useSymbolPairing: enabled,
        symbolFontFamily: symbolFontFamily || d.handwriting.symbolFontFamily || 'GFS Neohellenic Math',
      },
    })),

  selectInkProfile: (profileKey) => {
    const prof = (INK_PROFILES as Record<string, typeof INK_PROFILES.ballpoint_blue>)[profileKey];
    if (!prof) return;
    get().updateDoc((d) => ({
      ...d,
      ink: {
        profileKey,
        customColor: prof.color,
        opacity: prof.alpha,
        thickness: 1.0,
        grain: prof.grain ?? 0.2,
        feathering: prof.feathering ?? 0.04,
        bleeding: prof.bleeding ?? 0.02,
      },
    }));
    set({ toolColor: prof.color });
  },

  regenerateSeed: () => {
    const seed = Math.floor(Math.random() * 900000) + 1000;
    get().updateDoc((d) => ({ ...d, handwriting: { ...d.handwriting, seed } }));
    get().showToast(`Variation regenerated (seed ${seed})`, 'info');
  },

  addManualCorrection: (corr) =>
    get().updateDoc((d) => ({
      ...d,
      corrections: {
        ...d.corrections,
        manual: [...d.corrections.manual, corr],
      },
    })),

  removeManualCorrection: (id) =>
    get().updateDoc((d) => ({
      ...d,
      corrections: {
        ...d.corrections,
        manual: d.corrections.manual.filter((c) => c.id !== id),
      },
    })),

  stageObject: (raw) => {
    const state = get();
    const doc = state.document;
    const preset = getPaperPreset(doc.paper.presetId);
    const preferred = raw.preferredPageIndex ?? state.activePageIndex;
    const totalPages = Math.max(state.renderedPageCount, doc.pages.length, 1);
    const bounds = state.pageContentBounds[preferred] || state.pageContentBounds[0];
    const pageW = bounds?.pageW || 840;
    const pageH = bounds?.pageH || 1188;
    const contentBottomByPage: Record<number, number> = {};
    for (const [k, v] of Object.entries(state.pageContentBounds)) {
      contentBottomByPage[Number(k)] = v.contentBottomY;
    }

    const slot = findEmptyPlacement({
      existingObjects: doc.objects,
      width: raw.width,
      height: raw.height,
      pageWidth: pageW,
      pageHeight: pageH,
      preferredPageIndex: preferred,
      totalPages,
      marginLeft: doc.paper.marginLeft ?? preset.marginLeft ?? 92,
      marginRight: doc.paper.marginRight ?? preset.marginRight ?? 40,
      marginTop: doc.paper.marginTop ?? preset.marginTop ?? 96,
      marginBottom: doc.paper.marginBottom ?? preset.marginBottom ?? 56,
      contentBottomByPage,
    });

    const { preferredPageIndex: _ignored, ...rest } = raw;
    const tempId = `pending-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
    set((s) => ({
      pendingReturnPageIndex: s.pendingObject ? s.pendingReturnPageIndex : s.activePageIndex,
      pendingObject: {
        ...rest,
        tempId,
        pageIndex: slot.pageIndex,
        x: slot.x,
        y: slot.y,
        needsNewPage: slot.needsNewPage,
      },
      selectedObjectIds: [],
      activePageIndex: slot.pageIndex,
      editMode: s.editMode === 'source' ? 'split' : s.editMode,
    }));

    if (typeof window !== 'undefined' && window.innerWidth < 1024) {
      set({ mobileSheet: null, mobileTab: 'preview' });
    }
    state.showToast(
      slot.needsNewPage
        ? `Ready on new blank Page ${slot.pageIndex + 1} — move anywhere & confirm.`
        : `Ready on Page ${slot.pageIndex + 1} — move anywhere & confirm.`,
      'info'
    );
  },

  updatePendingObject: (patch) =>
    set((s) => (s.pendingObject ? { pendingObject: { ...s.pendingObject, ...patch } } : s)),

  confirmPendingObject: () => {
    const pending = get().pendingObject;
    if (!pending) return null;
    const { tempId: _t, needsNewPage: _n, ...objData } = pending;
    const id = `obj-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
    get().updateDoc((d) => {
      while (d.pages.length <= objData.pageIndex) {
        d.pages.push({ id: `page-${Date.now()}-${d.pages.length}`, index: d.pages.length });
      }
      const maxZ = d.objects.reduce((m, o) => Math.max(m, o.zIndex), 0);
      d.objects.push({ ...objData, id, zIndex: maxZ + 1 });
      return d;
    });
    set({ pendingObject: null, selectedObjectIds: [id], activePageIndex: objData.pageIndex });
    get().showToast(`Added "${objData.name}" to Page ${objData.pageIndex + 1}.`, 'success');
    return id;
  },

  cancelPendingObject: () => {
    const prev = get().pendingObject;
    if (!prev) return;
    const realMaxPage = Math.max(0, get().document.pages.length - 1);
    const restoreIdx = prev.needsNewPage ? Math.min(get().pendingReturnPageIndex, realMaxPage) : get().activePageIndex;
    set({
      pendingObject: null,
      activePageIndex: Math.max(0, restoreIdx),
    });
    get().showToast('Placement cancelled.', 'info');
  },

  addObject: (raw) => {
    const id = raw.id || `obj-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
    get().updateDoc((d) => {
      const maxZ = d.objects.reduce((m, o) => Math.max(m, o.zIndex), 0);
      d.objects.push({ ...raw, id, zIndex: maxZ + 1 });
      return d;
    });
    set({ selectedObjectIds: [id] });
    return id;
  },

  updateObject: (id, patch, coalesce = false) =>
    get().updateDoc((d) => {
      const idx = d.objects.findIndex((o) => o.id === id);
      if (idx !== -1) d.objects[idx] = { ...d.objects[idx], ...patch };
      return d;
    }, { coalesce }),

  deleteSelectedObjects: () => {
    const ids = new Set(get().selectedObjectIds);
    if (!ids.size) return;
    get().updateDoc((d) => ({ ...d, objects: d.objects.filter((o) => !ids.has(o.id) || o.locked) }));
    set({ selectedObjectIds: [] });
  },

  duplicateSelectedObjects: () => {
    const ids = new Set(get().selectedObjectIds);
    if (!ids.size) return;
    const newIds: string[] = [];
    get().updateDoc((d) => {
      let maxZ = d.objects.reduce((m, o) => Math.max(m, o.zIndex), 0);
      const clones = d.objects
        .filter((o) => ids.has(o.id))
        .map((o) => {
          const nid = `obj-${Date.now()}-${Math.floor(Math.random() * 9999)}`;
          newIds.push(nid);
          return { ...structuredClone(o), id: nid, name: `${o.name} copy`, x: o.x + 22, y: o.y + 22, zIndex: ++maxZ, locked: false };
        });
      d.objects.push(...clones);
      return d;
    });
    set({ selectedObjectIds: newIds });
  },

  copySelected: () => {
    const ids = new Set(get().selectedObjectIds);
    const items = get().document.objects.filter((o) => ids.has(o.id));
    if (items.length) set({ clipboard: structuredClone(items) });
  },
  cutSelected: () => {
    get().copySelected();
    get().deleteSelectedObjects();
  },
  pasteClipboard: () => {
    const cb = get().clipboard;
    if (!cb.length) return;
    const newIds: string[] = [];
    const pageIdx = get().activePageIndex;
    get().updateDoc((d) => {
      let maxZ = d.objects.reduce((m, o) => Math.max(m, o.zIndex), 0);
      for (const item of cb) {
        const nid = `obj-${Date.now()}-${Math.floor(Math.random() * 9999)}`;
        newIds.push(nid);
        d.objects.push({ ...structuredClone(item), id: nid, pageIndex: pageIdx, x: item.x + 24, y: item.y + 24, zIndex: ++maxZ, locked: false });
      }
      return d;
    });
    set({ selectedObjectIds: newIds });
  },

  selectObjects: (selectedObjectIds) => set({ selectedObjectIds }),

  reorderObjectZ: (id, mode) =>
    get().updateDoc((d) => {
      const sorted = [...d.objects].sort((a, b) => a.zIndex - b.zIndex);
      const idx = sorted.findIndex((o) => o.id === id);
      if (idx === -1) return d;
      const [item] = sorted.splice(idx, 1);
      if (mode === 'front') sorted.push(item);
      else if (mode === 'back') sorted.unshift(item);
      else if (mode === 'forward') sorted.splice(Math.min(sorted.length, idx + 1), 0, item);
      else sorted.splice(Math.max(0, idx - 1), 0, item);
      sorted.forEach((o, i) => { o.zIndex = i + 1; });
      return { ...d, objects: sorted };
    }),

  groupSelectedObjects: () => {
    const ids = get().selectedObjectIds;
    if (ids.length < 2) return;
    const gid = `grp-${Date.now()}`;
    get().updateDoc((d) => {
      d.objects.forEach((o) => { if (ids.includes(o.id)) o.groupId = gid; });
      return d;
    });
  },

  ungroupSelectedObjects: () => {
    const ids = get().selectedObjectIds;
    if (!ids.length) return;
    get().updateDoc((d) => {
      d.objects.forEach((o) => { if (ids.includes(o.id)) delete o.groupId; });
      return d;
    });
  },

  nudgeSelected: (dx, dy) => {
    const ids = new Set(get().selectedObjectIds);
    if (!ids.size) return;
    get().updateDoc((d) => {
      d.objects.forEach((o) => {
        if (ids.has(o.id) && !o.locked) {
          o.x += dx;
          o.y += dy;
        }
      });
      return d;
    }, { coalesce: true });
  },

  addPage: () => {
    get().updateDoc((d) => {
      const nextIdx = d.pages.length;
      d.pages.push({ id: `page-${Date.now()}`, index: nextIdx });
      return d;
    });
    set({ activePageIndex: Math.max(0, get().document.pages.length - 1) });
  },

  deletePage: (idx) => {
    if (get().document.pages.length <= 1) return;
    get().updateDoc((d) => {
      d.pages = d.pages.filter((_, i) => i !== idx).map((p, i) => ({ ...p, index: i }));
      d.objects = d.objects.filter((o) => o.pageIndex !== idx).map((o) => (o.pageIndex > idx ? { ...o, pageIndex: o.pageIndex - 1 } : o));
      return d;
    });
    set({ activePageIndex: Math.max(0, Math.min(idx, get().document.pages.length - 1)) });
  },

  duplicatePage: (idx) => {
    get().updateDoc((d) => {
      const src = d.pages[idx];
      if (!src) return d;
      d.pages.splice(idx + 1, 0, { ...src, id: `page-${Date.now()}`, index: idx + 1 });
      d.pages.forEach((p, i) => { p.index = i; });
      const clones = d.objects
        .filter((o) => o.pageIndex === idx)
        .map((o) => ({ ...structuredClone(o), id: `obj-${Date.now()}-${Math.floor(Math.random() * 9999)}`, pageIndex: idx + 1 }));
      d.objects.forEach((o) => { if (o.pageIndex > idx) o.pageIndex += 1; });
      d.objects.push(...clones);
      return d;
    });
  },

  reorderPage: (fromIdx, toIdx) => {
    get().updateDoc((d) => {
      if (toIdx < 0 || toIdx >= d.pages.length || fromIdx === toIdx) return d;
      const [moved] = d.pages.splice(fromIdx, 1);
      d.pages.splice(toIdx, 0, moved);
      d.pages.forEach((p, i) => { p.index = i; });
      return d;
    });
  },

  undo: () =>
    set((s) => {
      if (!s.past.length) return s;
      const prev = s.past[s.past.length - 1];
      return {
        document: prev,
        past: s.past.slice(0, -1),
        future: [s.document, ...s.future].slice(0, MAX_HISTORY),
        dirty: true,
        saveStatus: 'unsaved',
      };
    }),

  redo: () =>
    set((s) => {
      if (!s.future.length) return s;
      const next = s.future[0];
      return {
        document: next,
        past: [...s.past.slice(-(MAX_HISTORY - 1)), s.document],
        future: s.future.slice(1),
        dirty: true,
        saveStatus: 'unsaved',
      };
    }),

  markSaved: (ts) => set({ dirty: false, saveStatus: 'saved', lastSavedAt: ts || new Date().toISOString() }),
  setSaveStatus: (saveStatus) => set({ saveStatus }),

  toggleFavoriteFont: (family) =>
    set((s) => {
      const favoriteFonts = s.favoriteFonts.includes(family)
        ? s.favoriteFonts.filter((x) => x !== family)
        : [...s.favoriteFonts, family];
      writeLocalPref('lipi-fav-fonts', favoriteFonts);
      return { favoriteFonts };
    }),

  saveCustomPaperPreset: (preset) =>
    set((s) => {
      const entry = { ...preset, id: `custom-paper-${Date.now()}` };
      const customPaperPresets = [entry, ...s.customPaperPresets];
      writeLocalPref('lipi-custom-papers', customPaperPresets);
      return { customPaperPresets };
    }),

  saveCustomRealismPreset: (preset) =>
    set((s) => {
      const entry = { ...preset, id: `custom-realism-${Date.now()}` };
      const customRealismPresets = [entry, ...s.customRealismPresets];
      writeLocalPref('lipi-custom-realism', customRealismPresets);
      return { customRealismPresets };
    }),
}));
