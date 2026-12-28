import React from 'react';
import {
  LayoutDashboard,
  PenTool,
  FileText,
  Shapes,
  Sigma,
  Layers,
  Sparkles,
  BookTemplate,
  Package,
  FolderOpen,
  Settings,
  ChevronsLeft,
  ChevronsRight,
} from 'lucide-react';
import { useLipiStore, type NavSection } from '../store/useLipiStore';

const NAV_ITEMS: Array<{ id: NavSection; label: string; icon: React.ComponentType<{ size?: number }> }> = [
  { id: 'workspace', label: 'Workspace', icon: LayoutDashboard },
  { id: 'handwriting', label: 'Handwriting', icon: PenTool },
  { id: 'paper', label: 'Paper', icon: FileText },
  { id: 'diagrams', label: 'Diagrams', icon: Shapes },
  { id: 'mathematics', label: 'Mathematics', icon: Sigma },
  { id: 'elements', label: 'Elements', icon: Layers },
  { id: 'humanization', label: 'Humanization', icon: Sparkles },
  { id: 'templates', label: 'Templates', icon: BookTemplate },
  { id: 'packages', label: 'Packages', icon: Package },
  { id: 'projects', label: 'Projects', icon: FolderOpen },
  { id: 'settings', label: 'Settings', icon: Settings },
];

export const Sidebar: React.FC = () => {
  const { activeNav, setActiveNav, sidebarMode, setSidebarMode, setRightPanelOpen } = useLipiStore();

  return (
    <aside
      className={`lipi-sidebar ${sidebarMode}`}
      aria-label="Studio navigation"
    >
      {NAV_ITEMS.map(({ id, label, icon: Icon }) => (
        <button
          key={id}
          type="button"
          className={`lipi-nav-item ${activeNav === id ? 'active' : ''}`}
          onClick={() => {
            setActiveNav(id);
            setRightPanelOpen(true);
          }}
          title={label}
          aria-current={activeNav === id ? 'page' : undefined}
        >
          <Icon size={16} />
          <span className="lipi-nav-label">{label}</span>
        </button>
      ))}

      <div className="lipi-sidebar-footer">
        <button
          type="button"
          className="lipi-nav-item"
          onClick={() => setSidebarMode(sidebarMode === 'expanded' ? 'compact' : 'expanded')}
          title={sidebarMode === 'expanded' ? 'Collapse to icons' : 'Expand sidebar'}
          aria-label={sidebarMode === 'expanded' ? 'Collapse sidebar to icons' : 'Expand sidebar'}
        >
          {sidebarMode === 'expanded' ? <ChevronsLeft size={16} /> : <ChevronsRight size={16} />}
          <span className="lipi-nav-label">{sidebarMode === 'expanded' ? 'Compact' : 'Expand'}</span>
        </button>
      </div>
    </aside>
  );
};
