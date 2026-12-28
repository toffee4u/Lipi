import React from 'react';
import { X } from 'lucide-react';
import { useLipiStore, type NavSection } from '../store/useLipiStore';
import { HandwritingPanel } from './panels/HandwritingPanel';
import { PaperPanel } from './panels/PaperPanel';
import { DiagramsPanel } from './panels/DiagramsPanel';
import { MathPanel } from './panels/MathPanel';
import { ElementsPanel } from './panels/ElementsPanel';
import { HumanizationPanel } from './panels/HumanizationPanel';
import { TemplatesPanel } from './panels/TemplatesPanel';
import { PackagesPanel } from './panels/PackagesPanel';
import { ProjectsPanel } from './panels/ProjectsPanel';
import { SettingsPanel } from './panels/SettingsPanel';

interface RightPanelProps {
  onSaveNow: () => Promise<void>;
  overrideSection?: NavSection;
  onClose?: () => void;
}

const TITLES: Record<NavSection, string> = {
  workspace: 'Quick Controls',
  handwriting: 'Handwriting & Ink',
  paper: 'Paper Studio',
  diagrams: 'Diagrams & JSON',
  mathematics: 'Mathematics',
  elements: 'Elements & Layers',
  humanization: 'Humanization & Corrections',
  templates: 'Templates',
  packages: 'Packages',
  projects: 'Projects & Pages',
  settings: 'Settings',
};

export const RightPanel: React.FC<RightPanelProps> = ({ onSaveNow, overrideSection, onClose }) => {
  const { activeNav, rightPanelOpen, setRightPanelOpen } = useLipiStore();
  const section = overrideSection || activeNav;
  if (!overrideSection && !rightPanelOpen) return null;

  const renderContent = () => {
    switch (section) {
      case 'paper': return <PaperPanel />;
      case 'diagrams': return <DiagramsPanel />;
      case 'mathematics': return <MathPanel />;
      case 'elements': return <ElementsPanel />;
      case 'humanization': return <HumanizationPanel />;
      case 'templates': return <TemplatesPanel />;
      case 'packages': return <PackagesPanel />;
      case 'projects': return <ProjectsPanel onSaveNow={onSaveNow} />;
      case 'settings': return <SettingsPanel />;
      case 'handwriting':
      case 'workspace':
      default:
        return <HandwritingPanel />;
    }
  };

  return (
    <aside className={overrideSection ? '' : 'lipi-right-panel'} aria-label={TITLES[section]} style={overrideSection ? { display: 'flex', flexDirection: 'column', flex: 1, minHeight: 0 } : undefined}>
      <div className="lipi-panel-header">
        <h2 className="lipi-panel-title">{TITLES[section]}</h2>
        <button
          type="button"
          className="btn btn-ghost btn-icon"
          onClick={onClose || (() => setRightPanelOpen(false))}
          aria-label="Close panel"
        >
          <X size={15} />
        </button>
      </div>
      <div className="lipi-panel-scroll">{renderContent()}</div>
    </aside>
  );
};
