import React from 'react';
import {
  Shapes,
  Edit3,
  Code2,
  Sigma,
  Layers,
  BookTemplate,
  Package,
  Sparkles,
  ChevronRight,
  FolderOpen,
} from 'lucide-react';
import { useLipiStore, type NavSection } from '../store/useLipiStore';

const INSERT_ITEMS: Array<{
  id: NavSection;
  label: string;
  desc: string;
  icon: React.ComponentType<{ size?: number }>;
}> = [
  { id: 'diagrams', label: 'Diagrams & B.Tech Library', desc: '47 subject-wise diagrams, prompts & SVG', icon: Shapes },
  { id: 'mathematics', label: 'Mathematics & Equations', desc: 'KaTeX LaTeX builder & templates', icon: Sigma },
  { id: 'elements', label: 'Elements & Layers', desc: 'Images, shapes, locking & ordering', icon: Layers },
  { id: 'templates', label: 'Templates', desc: '16 editable notebook & study layouts', icon: BookTemplate },
  { id: 'packages', label: 'Packages', desc: 'Enable or browse syntax modules', icon: Package },
  { id: 'projects', label: 'Pages & Projects', desc: 'Add pages, reorder & local saves', icon: FolderOpen },
];

export const MobileInsertHub: React.FC = () => {
  const { setMobileSheet, setActiveModal, setEditingDiagram } = useLipiStore();

  return (
    <section className="lipi-mobile-hub" aria-label="Insert diagrams, equations, and elements">
      <div className="lipi-hub-head">
        <h1 className="lipi-hub-title">Insert</h1>
        <p className="lipi-hub-subtitle">Add diagrams, equations, templates, or manage pages</p>
      </div>

      {/* Primary Quick Creation Row */}
      <div className="lipi-hub-quick-grid">
        <button
          type="button"
          className="lipi-hub-hero-btn primary"
          onClick={() => {
            setEditingDiagram(null, null);
            setActiveModal('diagramEditor');
          }}
        >
          <Edit3 size={18} />
          <span className="lipi-hub-hero-label">Visual Editor</span>
          <span className="lipi-hub-hero-sub">Draw &amp; connect</span>
        </button>

        <button
          type="button"
          className="lipi-hub-hero-btn"
          onClick={() => setActiveModal('aiguide')}
        >
          <Code2 size={18} />
          <span className="lipi-hub-hero-label">AI Prompts &amp; JSON</span>
          <span className="lipi-hub-hero-sub">Copy &amp; import</span>
        </button>
      </div>

      <div className="lipi-hub-group">
        {INSERT_ITEMS.map(({ id, label, desc, icon: Icon }) => (
          <button
            key={id}
            type="button"
            className="lipi-hub-row"
            onClick={() => setMobileSheet(id)}
          >
            <span className="lipi-hub-row-icon">
              <Icon size={17} />
            </span>
            <span className="lipi-hub-row-body">
              <span className="lipi-hub-row-title">{label}</span>
              <span className="lipi-hub-row-desc">{desc}</span>
            </span>
            <ChevronRight size={16} className="lipi-chevron" />
          </button>
        ))}
      </div>

      <button
        type="button"
        className="lipi-hub-tip"
        onClick={() => setActiveModal('jsonDiagram')}
      >
        <Sparkles size={15} style={{ color: 'var(--primary)', flexShrink: 0 }} />
        <span>Have diagram JSON ready? Tap to open the direct JSON Diagram Editor.</span>
        <ChevronRight size={14} className="lipi-chevron" />
      </button>
    </section>
  );
};
