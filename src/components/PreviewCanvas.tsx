import React, { useEffect, useRef, useState } from 'react';
import {
  ZoomIn,
  ZoomOut,
  Maximize,
  ChevronLeft,
  ChevronRight,
  MousePointer2,
  PenTool,
  Pencil,
  Highlighter,
  Eraser,
  Minus,
  ArrowUpRight,
  Square,
  Circle,
  Type,
  ScanEye,
  Trash2,
  Copy,
  Layers,
  Grid,
  Plus,
  X,
  RotateCw,
} from 'lucide-react';
import { useLipiStore, type CanvasTool } from '../store/useLipiStore';
import { renderLipiDocument, clearRenderCaches } from '../engines/rendering-engine/bridge';
import { ensureFontLoaded } from '../engines/handwriting-engine/provider';
import { subscribeTextureLoad } from '../engines/paper-engine/textures';
import type { LipiCanvasObject } from '../schemas/documentSchema';

interface PreviewCanvasProps {
  canvasesRef: React.MutableRefObject<HTMLCanvasElement[]>;
  style?: React.CSSProperties;
}

const TOOLS: Array<{ id: CanvasTool; label: string; icon: React.ComponentType<{ size?: number }> }> = [
  { id: 'select', label: 'Select', icon: MousePointer2 },
  { id: 'pen', label: 'Pen', icon: PenTool },
  { id: 'pencil', label: 'Pencil', icon: Pencil },
  { id: 'highlighter', label: 'Highlighter', icon: Highlighter },
  { id: 'eraser', label: 'Eraser', icon: Eraser },
  { id: 'line', label: 'Line', icon: Minus },
  { id: 'arrow', label: 'Arrow', icon: ArrowUpRight },
  { id: 'rect', label: 'Rectangle', icon: Square },
  { id: 'circle', label: 'Circle', icon: Circle },
  { id: 'text', label: 'Text note', icon: Type },
];

export const PreviewCanvas: React.FC<PreviewCanvasProps> = ({ canvasesRef, style }) => {
  const {
    document: doc,
    resolvedTheme,
    editMode,
    zoom,
    setZoom,
    activePageIndex,
    setActivePageIndex,
    renderedPageCount,
    glyphCount,
    renderElapsedMs,
    renderWarnings,
    setRenderStats,
    selectedObjectIds,
    selectObjects,
    updateObject,
    addObject,
    deleteSelectedObjects,
    duplicateSelectedObjects,
    activeTool,
    setActiveTool,
    toolColor,
    toolSize,
    toolOpacity,
    gridSnap,
    setGridSnap,
    showThumbnails,
    setShowThumbnails,
    performanceMode,
    inspectVariance,
    setInspectVariance,
    customPaperDataUrl,
    customBgDataUrl,
    compareRawPaper,
    livePreview,
    renderNonce,
    addPage,
    setActiveModal,
    setEditingDiagram,
    setActiveNav,
    setRightPanelOpen,
  } = useLipiStore();

  const pageWrapRef = useRef<HTMLDivElement>(null);
  const wellRef = useRef<HTMLDivElement>(null);
  const imageCacheRef = useRef<Map<string, HTMLImageElement>>(new Map());
  const customPaperImgRef = useRef<HTMLImageElement | null>(null);
  const customBgImgRef = useRef<HTMLImageElement | null>(null);
  const [pageDims, setPageDims] = useState<{ w: number; h: number; pad: number }>({ w: 820, h: 1100, pad: 0 });
  const [thumbs, setThumbs] = useState<string[]>([]);
  const [fontReadyTick, setFontReadyTick] = useState(0);

  // Drag/resize/rotate/draw state
  const interactionRef = useRef<{
    kind: 'move' | 'resize' | 'rotate' | 'draw' | 'shape';
    objectId?: string;
    startClientX: number;
    startClientY: number;
    origX: number;
    origY: number;
    origW: number;
    origH: number;
    origRot: number;
    points?: Array<{ x: number; y: number; pressure?: number }>;
  } | null>(null);
  const [liveStroke, setLiveStroke] = useState<Array<{ x: number; y: number }>>([]);
  const [guideLines, setGuideLines] = useState<{ x: number | null; y: number | null }>({ x: null, y: null });

  // Pinch-to-zoom tracking
  const pinchRef = useRef<{ dist: number; startZoom: number } | null>(null);

  // Clear glyph sprite cache and re-render whenever fonts finish loading
  useEffect(() => {
    let alive = true;
    ensureFontLoaded(doc.handwriting.fontFamily).then(() => {
      if (alive) {
        clearRenderCaches();
        setFontReadyTick((n) => n + 1);
      }
    });
    if (typeof document !== 'undefined' && 'fonts' in document) {
      document.fonts.ready.then(() => {
        if (alive) {
          clearRenderCaches();
          setFontReadyTick((n) => n + 1);
        }
      });
    }
    const unsubTex = subscribeTextureLoad(() => {
      if (alive) setFontReadyTick((n) => n + 1);
    });
    return () => {
      alive = false;
      unsubTex();
    };
  }, [doc.handwriting.fontFamily]);

  // Custom paper image preload
  useEffect(() => {
    if (!customPaperDataUrl) {
      customPaperImgRef.current = null;
      return;
    }
    const img = new Image();
    img.onload = () => {
      customPaperImgRef.current = img;
      setFontReadyTick((n) => n + 1);
    };
    img.src = customPaperDataUrl;
  }, [customPaperDataUrl]);

  // Custom background image preload
  useEffect(() => {
    if (!customBgDataUrl) {
      customBgImgRef.current = null;
      return;
    }
    const img = new Image();
    img.onload = () => {
      customBgImgRef.current = img;
      setFontReadyTick((n) => n + 1);
    };
    img.src = customBgDataUrl;
  }, [customBgDataUrl]);

  // Core debounced deterministic render pass
  useEffect(() => {
    if (!livePreview && renderNonce === 0) return;
    const timer = window.setTimeout(() => {
      const container = pageWrapRef.current;
      if (!container) return;

      const out = renderLipiDocument(doc, {
        uiTheme: resolvedTheme,
        inspectVariance,
        performanceMode,
        existingCanvases: canvasesRef.current,
        imageCache: imageCacheRef.current,
        customPaperImage: customPaperImgRef.current,
        customBgImage: customBgImgRef.current,
        compareRawPaper,
      });

      canvasesRef.current = out.pages.map((p) => p.canvas);
      setRenderStats({
        pageCount: out.pageCount,
        glyphCount: out.glyphCount,
        wordCount: out.wordCount,
        elapsedMs: out.elapsedMs,
        warnings: out.warnings,
      });

      const active = out.pages[Math.min(activePageIndex, out.pages.length - 1)];
      if (active) {
        setPageDims({ w: active.width, h: active.height, pad: active.framePad || 0 });
        // Mount active canvas into the page frame
        const existing = container.querySelector('canvas');
        if (existing !== active.canvas) {
          container.innerHTML = '';
          active.canvas.className = 'lipi-page-canvas';
          active.canvas.setAttribute('aria-label', `Rendered handwritten page ${active.pageIndex + 1}`);
          container.appendChild(active.canvas);
        }
      }

      if (showThumbnails) {
        setThumbs(
          out.pages.map((p) => {
            try {
              const t = document.createElement('canvas');
              t.width = 64;
              t.height = Math.round((64 * p.height) / Math.max(1, p.width));
              t.getContext('2d')?.drawImage(p.canvas, 0, 0, t.width, t.height);
              return t.toDataURL('image/jpeg', 0.65);
            } catch {
              return '';
            }
          })
        );
      }
    }, 65);

    return () => window.clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [doc, resolvedTheme, activePageIndex, inspectVariance, performanceMode, renderNonce, fontReadyTick, showThumbnails, compareRawPaper]);

  const toPageCoords = (clientX: number, clientY: number) => {
    const rect = pageWrapRef.current?.getBoundingClientRect();
    if (!rect) return { x: 0, y: 0 };
    const scaleX = pageDims.w / Math.max(1, rect.width);
    const scaleY = pageDims.h / Math.max(1, rect.height);
    return {
      x: (clientX - rect.left) * scaleX - pageDims.pad,
      y: (clientY - rect.top) * scaleY - pageDims.pad,
    };
  };

  const snap = (v: number) => (gridSnap ? Math.round(v / 16) * 16 : v);

  const handleCanvasPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0 && e.pointerType === 'mouse') return;
    if (activeTool === 'select') {
      if (e.target === e.currentTarget || (e.target as HTMLElement).tagName === 'CANVAS') {
        selectObjects([]);
      }
      return;
    }

    const pt = toPageCoords(e.clientX, e.clientY);
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);

    if (activeTool === 'eraser') {
      const hit = [...doc.objects]
        .filter((o) => o.pageIndex === activePageIndex && !o.locked)
        .reverse()
        .find((o) => pt.x >= o.x - 10 && pt.x <= o.x + o.width + 10 && pt.y >= o.y - 10 && pt.y <= o.y + o.height + 10);
      if (hit) {
        selectObjects([hit.id]);
        deleteSelectedObjects();
      }
      return;
    }

    if (activeTool === 'text') {
      addObject({
        type: 'text',
        pageIndex: activePageIndex,
        name: 'Text annotation',
        x: snap(pt.x),
        y: snap(pt.y),
        width: 220,
        height: 48,
        rotation: 0,
        locked: false,
        visible: true,
        content: 'Handwritten note',
        fontSize: 22,
        fontFamily: doc.handwriting.fontFamily,
        color: toolColor,
      });
      setActiveTool('select');
      return;
    }

    if (activeTool === 'pen' || activeTool === 'pencil' || activeTool === 'highlighter') {
      interactionRef.current = {
        kind: 'draw',
        startClientX: e.clientX,
        startClientY: e.clientY,
        origX: pt.x,
        origY: pt.y,
        origW: 0,
        origH: 0,
        origRot: 0,
        points: [{ x: pt.x, y: pt.y, pressure: e.pressure || 0.5 }],
      };
      setLiveStroke([{ x: pt.x, y: pt.y }]);
      return;
    }

    // Geometric shape tools (line, arrow, rect, circle)
    interactionRef.current = {
      kind: 'shape',
      startClientX: e.clientX,
      startClientY: e.clientY,
      origX: snap(pt.x),
      origY: snap(pt.y),
      origW: 0,
      origH: 0,
      origRot: 0,
    };
  };

  const handleCanvasPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const it = interactionRef.current;
    if (!it) return;
    const rect = pageWrapRef.current?.getBoundingClientRect();
    if (!rect) return;
    const scaleX = pageDims.w / Math.max(1, rect.width);
    const scaleY = pageDims.h / Math.max(1, rect.height);

    if (it.kind === 'draw' && it.points) {
      const pt = toPageCoords(e.clientX, e.clientY);
      it.points.push({ x: pt.x, y: pt.y, pressure: e.pressure || 0.5 });
      setLiveStroke([...it.points]);
      return;
    }

    if (it.kind === 'move' && it.objectId) {
      const dx = (e.clientX - it.startClientX) * scaleX;
      const dy = (e.clientY - it.startClientY) * scaleY;
      let nx = snap(it.origX + dx);
      let ny = snap(it.origY + dy);
      // Alignment guides to page center
      const gx = Math.abs(nx + it.origW / 2 - pageDims.w / 2) < 8 ? pageDims.w / 2 : null;
      const gy = Math.abs(ny + it.origH / 2 - pageDims.h / 2) < 8 ? pageDims.h / 2 : null;
      if (gx !== null) nx = gx - it.origW / 2;
      if (gy !== null) ny = gy - it.origH / 2;
      setGuideLines({ x: gx, y: gy });
      updateObject(it.objectId, { x: Math.round(nx), y: Math.round(ny) }, true);
      return;
    }

    if (it.kind === 'resize' && it.objectId) {
      const dw = (e.clientX - it.startClientX) * scaleX;
      const dh = (e.clientY - it.startClientY) * scaleY;
      updateObject(
        it.objectId,
        {
          width: Math.max(24, Math.round(snap(it.origW + dw))),
          height: Math.max(20, Math.round(snap(it.origH + dh))),
        },
        true
      );
      return;
    }

    if (it.kind === 'rotate' && it.objectId) {
      const pt = toPageCoords(e.clientX, e.clientY);
      const cx = it.origX + it.origW / 2;
      const cy = it.origY + it.origH / 2;
      const deg = (Math.atan2(pt.y - cy, pt.x - cx) * 180) / Math.PI + 90;
      updateObject(it.objectId, { rotation: Math.round(deg) }, true);
    }
  };

  const handleCanvasPointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    const it = interactionRef.current;
    interactionRef.current = null;
    setGuideLines({ x: null, y: null });
    if (!it) return;

    if (it.kind === 'draw' && it.points && it.points.length >= 2) {
      const xs = it.points.map((p) => p.x);
      const ys = it.points.map((p) => p.y);
      const minX = Math.min(...xs);
      const minY = Math.min(...ys);
      const maxX = Math.max(...xs);
      const maxY = Math.max(...ys);
      const isHi = activeTool === 'highlighter';
      addObject({
        type: 'freehand',
        pageIndex: activePageIndex,
        name: activeTool === 'pencil' ? 'Pencil sketch' : isHi ? 'Highlight stroke' : 'Pen stroke',
        x: Math.round(minX),
        y: Math.round(minY),
        width: Math.max(12, Math.round(maxX - minX)),
        height: Math.max(12, Math.round(maxY - minY)),
        rotation: 0,
        locked: false,
        visible: true,
        color: isHi ? '#d4b44a' : toolColor,
        strokeWidth: isHi ? 16 : activeTool === 'pencil' ? Math.max(1.5, toolSize * 0.8) : toolSize,
        opacity: isHi ? 0.34 : activeTool === 'pencil' ? 0.72 : toolOpacity,
        points: it.points,
      });
      setLiveStroke([]);
      return;
    }

    if (it.kind === 'shape') {
      const pt = toPageCoords(e.clientX, e.clientY);
      const x = Math.min(it.origX, pt.x);
      const y = Math.min(it.origY, pt.y);
      const w = Math.max(24, Math.abs(pt.x - it.origX));
      const h = Math.max(20, Math.abs(pt.y - it.origY));
      addObject({
        type: 'shape',
        pageIndex: activePageIndex,
        name: `${activeTool} shape`,
        shapeKind: activeTool === 'circle' ? 'circle' : activeTool === 'line' ? 'line' : activeTool === 'arrow' ? 'arrow' : 'rect',
        x: Math.round(activeTool === 'line' || activeTool === 'arrow' ? it.origX : x),
        y: Math.round(activeTool === 'line' || activeTool === 'arrow' ? it.origY : y),
        width: Math.round(activeTool === 'line' || activeTool === 'arrow' ? pt.x - it.origX : w),
        height: Math.round(activeTool === 'line' || activeTool === 'arrow' ? pt.y - it.origY : h),
        rotation: 0,
        locked: false,
        visible: true,
        color: toolColor,
        strokeWidth: Math.max(1.5, toolSize * 0.7),
      });
      setActiveTool('select');
    }
  };

  // Two-finger pinch-to-zoom on touch screens
  const handleTouchStart = (e: React.TouchEvent) => {
    if (e.touches.length === 2) {
      const dx = e.touches[0].clientX - e.touches[1].clientX;
      const dy = e.touches[0].clientY - e.touches[1].clientY;
      pinchRef.current = { dist: Math.hypot(dx, dy), startZoom: zoom };
    }
  };
  const handleTouchMove = (e: React.TouchEvent) => {
    if (e.touches.length === 2 && pinchRef.current) {
      const dx = e.touches[0].clientX - e.touches[1].clientX;
      const dy = e.touches[0].clientY - e.touches[1].clientY;
      const dist = Math.hypot(dx, dy);
      setZoom(pinchRef.current.startZoom * (dist / Math.max(10, pinchRef.current.dist)));
    }
  };
  const handleTouchEnd = () => {
    pinchRef.current = null;
  };

  const fitWidth = () => {
    const wellW = wellRef.current?.clientWidth || 680;
    setZoom(Math.min(1.3, Math.max(0.35, (wellW - 44) / Math.max(1, pageDims.w))));
  };

  const fitPage = () => {
    const wellW = wellRef.current?.clientWidth || 680;
    const wellH = wellRef.current?.clientHeight || 600;
    setZoom(Math.min((wellW - 44) / Math.max(1, pageDims.w), (wellH - 44) / Math.max(1, pageDims.h), 1.25));
  };

  const startObjInteraction = (
    e: React.PointerEvent,
    obj: LipiCanvasObject,
    kind: 'move' | 'resize' | 'rotate'
  ) => {
    if (obj.locked && kind !== 'move') return;
    e.stopPropagation();
    if (e.shiftKey) {
      selectObjects(selectedObjectIds.includes(obj.id) ? selectedObjectIds.filter((i) => i !== obj.id) : [...selectedObjectIds, obj.id]);
    } else if (!selectedObjectIds.includes(obj.id)) {
      selectObjects([obj.id]);
    }
    if (obj.locked) return;
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
    interactionRef.current = {
      kind,
      objectId: obj.id,
      startClientX: e.clientX,
      startClientY: e.clientY,
      origX: obj.x,
      origY: obj.y,
      origW: obj.width,
      origH: obj.height,
      origRot: obj.rotation,
    };
  };

  const [containerW, setContainerW] = useState<number>(680);
  const [mobileToolsOpen, setMobileToolsOpen] = useState<boolean>(false);
  useEffect(() => {
    const el = wellRef.current;
    if (!el) return;
    const ro = new ResizeObserver(() => setContainerW(el.clientWidth || 680));
    ro.observe(el);
    setContainerW(el.clientWidth || 680);
    return () => ro.disconnect();
  }, []);

  const pageObjects = doc.objects.filter((o) => o.pageIndex === activePageIndex && o.visible);
  const autoFitBase = Math.max(220, Math.min(containerW - 24, editMode === 'split' ? 560 : 720));
  const displayWidthPx = Math.max(220, Math.round(autoFitBase * zoom));

  return (
    <section className="lipi-card" style={style} aria-label="Handwriting preview and visual canvas">
      <div className="lipi-card-header">
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, minWidth: 0 }}>
          <h2 className="lipi-card-title">{editMode === 'canvas' ? 'Visual Canvas' : 'Live Preview'}</h2>
          <span className="badge hide-mobile">{glyphCount} glyphs</span>
          <span className="badge hide-mobile">{renderElapsedMs} ms</span>
        </div>

        {/* Desktop controls */}
        <div className="hide-mobile" style={{ display: 'flex', alignItems: 'center', gap: 5, flexWrap: 'wrap' }}>
          <button
            type="button"
            className={`btn btn-sm ${inspectVariance ? 'active' : ''}`}
            onClick={() => setInspectVariance(!inspectVariance)}
            title="Inspect per-character allograph variance & seed overlay"
          >
            <ScanEye size={13} />
            <span>Inspect</span>
          </button>
          <button
            type="button"
            className={`btn btn-sm ${showThumbnails ? 'active' : ''}`}
            onClick={() => setShowThumbnails(!showThumbnails)}
            title="Toggle page thumbnails"
          >
            <Layers size={13} />
            <span>Pages</span>
          </button>
          <button
            type="button"
            className="btn btn-icon btn-sm"
            onClick={() => setZoom(zoom - 0.1)}
            aria-label="Zoom out"
          >
            <ZoomOut size={13} />
          </button>
          <button
            type="button"
            className="btn btn-sm"
            onClick={fitWidth}
            title="Fit width"
            style={{ minWidth: 48, fontFamily: 'var(--font-mono)' }}
          >
            {Math.round(zoom * 100)}%
          </button>
          <button
            type="button"
            className="btn btn-icon btn-sm"
            onClick={() => setZoom(zoom + 0.1)}
            aria-label="Zoom in"
          >
            <ZoomIn size={13} />
          </button>
          <button
            type="button"
            className="btn btn-icon btn-sm"
            onClick={fitPage}
            title="Fit whole page"
            aria-label="Fit whole page"
          >
            <Maximize size={13} />
          </button>
        </div>

        {/* Clean Mobile Preview Actions (progressive disclosure!) */}
        <div className="show-mobile lipi-inline-row-md">
          <button
            type="button"
            className={`btn btn-sm ${mobileToolsOpen ? 'active' : ''}`}
            onClick={() => setMobileToolsOpen((v) => !v)}
            aria-expanded={mobileToolsOpen}
          >
            <PenTool size={13} />
            <span>Tools</span>
          </button>
          <button
            type="button"
            className="btn btn-primary btn-sm"
            onClick={() => setActiveModal('export')}
          >
            <span>Export</span>
          </button>
        </div>
      </div>

      {/* Freehand & Object Editing Toolbar (always visible on desktop; toggled via Tools on mobile) */}
      <div
        className={`lipi-editor-toolbar lipi-canvas-toolbar ${mobileToolsOpen ? 'mobile-open' : ''}`}
        role="toolbar"
        aria-label="Canvas drawing tools"
      >
        {TOOLS.map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            type="button"
            className={`btn btn-sm ${activeTool === id ? 'active' : 'btn-ghost'}`}
            onClick={() => setActiveTool(id)}
            title={label}
            aria-label={label}
            aria-pressed={activeTool === id}
          >
            <Icon size={13} />
          </button>
        ))}

        <button
          type="button"
          className={`btn btn-sm ${gridSnap ? 'active' : 'btn-ghost'}`}
          onClick={() => setGridSnap(!gridSnap)}
          title="Snap objects to 16px grid"
          aria-pressed={gridSnap}
        >
          <Grid size={13} />
        </button>

        {selectedObjectIds.length > 0 && (
          <div style={{ display: 'flex', alignItems: 'center', gap: 4, marginLeft: 'auto' }}>
            {selectedObjectIds.length === 1 && doc.objects.find((o) => o.id === selectedObjectIds[0])?.type === 'diagram' && (
              <button
                type="button"
                className="btn btn-sm btn-primary"
                onClick={() => {
                  setEditingDiagram(selectedObjectIds[0], null);
                  setActiveModal('diagramEditor');
                }}
              >
                Edit Diagram
              </button>
            )}
            <button type="button" className="btn btn-sm" onClick={duplicateSelectedObjects} title="Duplicate (Ctrl+D)">
              <Copy size={12} />
            </button>
            <button type="button" className="btn btn-sm btn-danger" onClick={deleteSelectedObjects} title="Delete (Del)">
              <Trash2 size={12} />
            </button>
            <button
              type="button"
              className="btn btn-sm hide-mobile"
              onClick={() => { setActiveNav('elements'); setRightPanelOpen(true); }}
            >
              Properties
            </button>
          </div>
        )}
      </div>

      {renderWarnings.length > 0 && (
        <div style={{ padding: '4px 12px', background: 'var(--warning-bg)', color: 'var(--warning)', fontSize: 11, borderBottom: '1px solid var(--border-subtle)' }}>
          {renderWarnings[0]}
        </div>
      )}

      <div
        ref={wellRef}
        className="lipi-canvas-well"
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
      >
        <div
          className="lipi-page-frame"
          style={{
            width: displayWidthPx,
            aspectRatio: `${pageDims.w} / ${pageDims.h}`,
            cursor: activeTool === 'select' ? 'default' : 'crosshair',
          }}
          onPointerDown={handleCanvasPointerDown}
          onPointerMove={handleCanvasPointerMove}
          onPointerUp={handleCanvasPointerUp}
        >
          <div ref={pageWrapRef} style={{ width: '100%', height: '100%' }} />

          {/* Interactive overlay layer for positioned objects */}
          {pageObjects.map((obj) => {
            const isSel = selectedObjectIds.includes(obj.id);
            const leftPct = ((obj.x + pageDims.pad) / pageDims.w) * 100;
            const topPct = ((obj.y + pageDims.pad) / pageDims.h) * 100;
            const wPct = (Math.abs(obj.width) / pageDims.w) * 100;
            const hPct = (Math.abs(obj.height) / pageDims.h) * 100;
            return (
              <div
                key={obj.id}
                role="button"
                tabIndex={0}
                aria-label={`${obj.name}${obj.locked ? ' (locked)' : ''}`}
                className={`lipi-obj-box ${isSel ? 'selected' : ''} ${obj.locked ? 'locked' : ''}`}
                style={{
                  left: `${leftPct}%`,
                  top: `${topPct}%`,
                  width: `${Math.max(2, wPct)}%`,
                  height: `${Math.max(2, hPct)}%`,
                  transform: obj.rotation ? `rotate(${obj.rotation}deg)` : undefined,
                  pointerEvents: activeTool === 'select' ? 'auto' : 'none',
                }}
                onPointerDown={(e) => startObjInteraction(e, obj, 'move')}
                onPointerMove={handleCanvasPointerMove}
                onPointerUp={handleCanvasPointerUp}
              >
                {isSel && !obj.locked && (
                  <>
                    <div className="lipi-rotate-stem" aria-hidden="true" />
                    <button
                      type="button"
                      className="lipi-rotate-handle"
                      title="Drag to rotate"
                      aria-label={`Rotate ${obj.name}`}
                      onPointerDown={(e) => startObjInteraction(e, obj, 'rotate')}
                    >
                      <RotateCw size={11} />
                    </button>
                    <button
                      type="button"
                      className="lipi-delete-handle"
                      title="Remove from page"
                      aria-label={`Remove ${obj.name}`}
                      onPointerDown={(e) => e.stopPropagation()}
                      onClick={(e) => {
                        e.stopPropagation();
                        selectObjects([obj.id]);
                        deleteSelectedObjects();
                      }}
                    >
                      <X size={11} />
                    </button>
                    <div
                      className="lipi-resize-handle"
                      title="Drag to resize"
                      aria-label={`Resize ${obj.name}`}
                      onPointerDown={(e) => startObjInteraction(e, obj, 'resize')}
                    />
                  </>
                )}
              </div>
            );
          })}

          {/* Alignment Guides */}
          {guideLines.x !== null && (
            <div style={{ position: 'absolute', left: `${((guideLines.x + pageDims.pad) / pageDims.w) * 100}%`, top: 0, bottom: 0, width: 1, background: 'var(--litchi)', pointerEvents: 'none' }} />
          )}
          {guideLines.y !== null && (
            <div style={{ position: 'absolute', top: `${((guideLines.y + pageDims.pad) / pageDims.h) * 100}%`, left: 0, right: 0, height: 1, background: 'var(--litchi)', pointerEvents: 'none' }} />
          )}

          {/* Live freehand stroke preview */}
          {liveStroke.length > 1 && (
            <svg
              viewBox={`${-pageDims.pad} ${-pageDims.pad} ${pageDims.w} ${pageDims.h}`}
              style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', pointerEvents: 'none' }}
            >
              <polyline
                fill="none"
                stroke={activeTool === 'highlighter' ? '#d4b44a' : toolColor}
                strokeOpacity={activeTool === 'highlighter' ? 0.4 : toolOpacity}
                strokeWidth={activeTool === 'highlighter' ? 16 : toolSize}
                strokeLinecap="round"
                strokeLinejoin="round"
                points={liveStroke.map((p) => `${p.x},${p.y}`).join(' ')}
              />
            </svg>
          )}
        </div>
      </div>

      {/* Page Navigation Bar */}
      <div className="lipi-editor-footer">
        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
          <button
            type="button"
            className="btn btn-icon btn-sm"
            disabled={activePageIndex === 0}
            onClick={() => setActivePageIndex(activePageIndex - 1)}
            aria-label="Previous page"
          >
            <ChevronLeft size={14} />
          </button>
          <span style={{ fontFamily: 'var(--font-mono)', fontSize: 11.5 }}>
            {activePageIndex + 1} / {renderedPageCount}
          </span>
          <button
            type="button"
            className="btn btn-icon btn-sm"
            disabled={activePageIndex >= renderedPageCount - 1}
            onClick={() => setActivePageIndex(activePageIndex + 1)}
            aria-label="Next page"
          >
            <ChevronRight size={14} />
          </button>
          <button type="button" className="btn btn-sm" onClick={addPage} title="Add blank page">
            <Plus size={12} />
            <span className="hide-mobile">Add page</span>
          </button>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
          <button type="button" className="btn btn-sm" onClick={() => setActiveModal('fullscreenPreview')}>
            <Maximize size={12} />
            <span>Fullscreen</span>
          </button>
        </div>
      </div>

      {showThumbnails && (
        <div className="lipi-thumbs-strip" aria-label="Page thumbnails">
          {thumbs.map((src, i) => (
            <button
              key={i}
              type="button"
              className={`lipi-thumb-item ${i === activePageIndex ? 'active' : ''}`}
              onClick={() => setActivePageIndex(i)}
            >
              {src ? <img src={src} alt={`Page ${i + 1}`} style={{ width: 52, height: 'auto', display: 'block', borderRadius: 2 }} /> : <div style={{ width: 52, height: 68, background: '#fcfaf2' }} />}
              <span style={{ fontSize: 10, color: 'var(--text-muted)' }}>Pg {i + 1}</span>
            </button>
          ))}
        </div>
      )}
    </section>
  );
};
