import React, { useState } from 'react';
import { Copy, Eye, EyeOff, Plus } from 'lucide-react';
import {
  DIAGRAM_EXAMPLE_JSON,
  DIAGRAM_JSON_AI_PROMPT,
  SKETCH_AI_PROMPT,
  SKETCH_EXAMPLE_MARKUP,
} from '../data/btechDiagrams';
import { useLipiStore } from '../store/useLipiStore';

interface PromptAndExamplesProps {
  /** Compact stacked layout for the 312px Diagrams sidebar vs 2-column layout for the AI Guide modal */
  layout?: 'panel' | 'modal';
  /** Optional handler to load the Diagram JSON example straight into an editor textarea */
  onLoadDiagramJson?: (json: string) => void;
}

const DIAGRAM_EXAMPLE_TEXT = JSON.stringify(DIAGRAM_EXAMPLE_JSON, null, 2);

export const PromptAndExamples: React.FC<PromptAndExamplesProps> = ({
  layout = 'panel',
  onLoadDiagramJson,
}) => {
  const { insertIntoSource, addObject, activePageIndex, showToast } = useLipiStore();
  const [showSketchPrompt, setShowSketchPrompt] = useState(false);
  const [showDiagramPrompt, setShowDiagramPrompt] = useState(false);
  const [showSketchCode, setShowSketchCode] = useState(false);
  const [showDiagramCode, setShowDiagramCode] = useState(false);

  const copyText = async (text: string, label: string, fallbackOpen: () => void) => {
    try {
      await navigator.clipboard.writeText(text);
      showToast(`Copied ${label}!`, 'success');
    } catch {
      fallbackOpen();
      showToast('Clipboard blocked — copy directly from the preview box.', 'warning');
    }
  };

  const insertDiagramExample = () => {
    if (onLoadDiagramJson) {
      onLoadDiagramJson(DIAGRAM_EXAMPLE_TEXT);
      showToast('Loaded PN Junction JSON example into editor.', 'info');
      return;
    }
    addObject({
      type: 'diagram',
      pageIndex: activePageIndex,
      name: DIAGRAM_EXAMPLE_JSON.title,
      x: 110,
      y: 260,
      width: 520,
      height: Math.round((520 * DIAGRAM_EXAMPLE_JSON.height) / DIAGRAM_EXAMPLE_JSON.width),
      rotation: 0,
      locked: false,
      visible: true,
      diagram: structuredClone(DIAGRAM_EXAMPLE_JSON),
    });
    showToast('Added PN Junction example diagram to page.', 'success');
  };

  const insertSketchExample = () => {
    insertIntoSource(SKETCH_EXAMPLE_MARKUP);
    showToast('Inserted Inclined Plane sketch example.', 'success');
  };

  const gridStyle: React.CSSProperties =
    layout === 'modal'
      ? { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(290px, 1fr))', gap: 12 }
      : { display: 'flex', flexDirection: 'column', gap: 12 };

  return (
    <div style={gridStyle}>
      {/* 1. Diagram JSON Prompt + Example Image */}
      <div className="section-group" style={{ gap: 8 }}>
        <div className="field-row" style={{ flexWrap: 'wrap', gap: 6 }}>
          <p className="section-group-title">Diagram JSON Prompt</p>
          <button
            type="button"
            className="btn btn-sm"
            onClick={() =>
              copyText(DIAGRAM_JSON_AI_PROMPT, 'Diagram JSON prompt', () => setShowDiagramPrompt(true))
            }
          >
            <Copy size={12} /> Copy Prompt
          </button>
        </div>

        <p style={{ margin: 0, fontSize: 11.5, color: 'var(--text-secondary)', lineHeight: 1.4 }}>
          Copy this prompt for any AI to convert circuits, flowcharts, or physics figures into editable JSON.
        </p>

        <button
          type="button"
          className="btn btn-ghost btn-sm"
          style={{ alignSelf: 'flex-start' }}
          onClick={() => setShowDiagramPrompt((v) => !v)}
        >
          {showDiagramPrompt ? <EyeOff size={12} /> : <Eye size={12} />}
          {showDiagramPrompt ? 'Hide prompt' : 'Preview prompt'}
        </button>

        {showDiagramPrompt && (
          <textarea
            className="textarea-sm"
            rows={7}
            readOnly
            value={DIAGRAM_JSON_AI_PROMPT}
            aria-label="Diagram JSON prompt"
          />
        )}

        {/* Diagram Example Card with real rendered image */}
        <div
          style={{
            border: '1px solid var(--border)',
            borderRadius: 'var(--radius-sm)',
            background: '#ffffff',
            overflow: 'hidden',
            padding: 6,
            height: 156,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <img
            src="/examples/diagram-example.png"
            alt="Example rendered PN Junction Diode JSON diagram"
            style={{ maxWidth: '100%', maxHeight: '100%', objectFit: 'contain', display: 'block', borderRadius: 3 }}
            loading="lazy"
          />
        </div>

        <div className="field-row" style={{ flexWrap: 'wrap', gap: 6 }}>
          <span style={{ fontSize: 11, color: 'var(--text-muted)' }}>
            Example: <strong>PN Junction Diode</strong> (JSON)
          </span>
          <div style={{ display: 'flex', gap: 4 }}>
            <button
              type="button"
              className="btn btn-ghost btn-sm"
              style={{ height: 24, fontSize: 10.5 }}
              onClick={() => setShowDiagramCode((v) => !v)}
            >
              {showDiagramCode ? 'Hide JSON' : 'View JSON'}
            </button>
            <button
              type="button"
              className="btn btn-sm"
              style={{ height: 24, fontSize: 10.5 }}
              onClick={insertDiagramExample}
            >
              <Plus size={11} /> {onLoadDiagramJson ? 'Load' : 'Insert'}
            </button>
          </div>
        </div>

        {showDiagramCode && (
          <textarea
            className="textarea-sm"
            rows={6}
            readOnly
            value={DIAGRAM_EXAMPLE_TEXT}
            aria-label="Diagram JSON example"
          />
        )}
      </div>

      {/* 2. Sketch Prompt + Example Image */}
      <div className="section-group" style={{ gap: 8 }}>
        <div className="field-row" style={{ flexWrap: 'wrap', gap: 6 }}>
          <p className="section-group-title">Sketch Notes Prompt</p>
          <button
            type="button"
            className="btn btn-sm"
            onClick={() =>
              copyText(SKETCH_AI_PROMPT, 'Sketch prompt', () => setShowSketchPrompt(true))
            }
          >
            <Copy size={12} /> Copy Prompt
          </button>
        </div>

        <p style={{ margin: 0, fontSize: 11.5, color: 'var(--text-secondary)', lineHeight: 1.4 }}>
          Copy this prompt for any AI to generate handwritten notes with humanized <code>[sketch:]</code> diagrams.
        </p>

        <button
          type="button"
          className="btn btn-ghost btn-sm"
          style={{ alignSelf: 'flex-start' }}
          onClick={() => setShowSketchPrompt((v) => !v)}
        >
          {showSketchPrompt ? <EyeOff size={12} /> : <Eye size={12} />}
          {showSketchPrompt ? 'Hide prompt' : 'Preview prompt'}
        </button>

        {showSketchPrompt && (
          <textarea
            className="textarea-sm"
            rows={7}
            readOnly
            value={SKETCH_AI_PROMPT}
            aria-label="Sketch notes prompt"
          />
        )}

        {/* Sketch Example Card with real rendered image */}
        <div
          style={{
            border: '1px solid var(--border)',
            borderRadius: 'var(--radius-sm)',
            background: '#ffffff',
            overflow: 'hidden',
            padding: 6,
            height: 156,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <img
            src="/examples/sketch-example.png"
            alt="Example rendered Block on an Inclined Plane sketch diagram"
            style={{ maxWidth: '100%', maxHeight: '100%', objectFit: 'contain', display: 'block', borderRadius: 3 }}
            loading="lazy"
          />
        </div>

        <div className="field-row" style={{ flexWrap: 'wrap', gap: 6 }}>
          <span style={{ fontSize: 11, color: 'var(--text-muted)' }}>
            Example: <strong>Inclined Plane</strong> (Sketch)
          </span>
          <div style={{ display: 'flex', gap: 4 }}>
            <button
              type="button"
              className="btn btn-ghost btn-sm"
              style={{ height: 24, fontSize: 10.5 }}
              onClick={() => setShowSketchCode((v) => !v)}
            >
              {showSketchCode ? 'Hide Code' : 'View Code'}
            </button>
            <button
              type="button"
              className="btn btn-sm"
              style={{ height: 24, fontSize: 10.5 }}
              onClick={insertSketchExample}
            >
              <Plus size={11} /> Insert
            </button>
          </div>
        </div>

        {showSketchCode && (
          <textarea
            className="textarea-sm"
            rows={4}
            readOnly
            value={SKETCH_EXAMPLE_MARKUP}
            aria-label="Sketch example markup"
          />
        )}
      </div>
    </div>
  );
};
