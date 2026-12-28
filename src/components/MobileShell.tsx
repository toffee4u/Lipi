import React from 'react';
import { PenLine, Palette, Eye, FileText, Sparkles, Shapes, Sigma, Layers, BookTemplate, Package, FolderOpen, Settings } from 'lucide-react';
import { useLipiStore, type NavSection } from '../store/useLipiStore';
import { RightPanel } from './RightPanel';

interface MobileShellProps {
  onSaveNow: () => Promise<void>;
}

const STYLE_HUB_ITEMS: Array<{ id: NavSection; label: string; desc: string; icon: React.ComponentType<{ size?: number }> }> = [
  { id: 'handwriting', label: 'Handwriting & Ink', desc: '54 real pen fonts, 11 pens, upload', icon: PenLine },
  { id: 'paper', label: 'Paper Studio', desc: '30+ papers, sizes, folds & texture', icon: FileText },
  { id: 'humanization', label: 'Humanization & Corrections', desc: 'Realism sliders, word cuts & rewrites', icon: Sparkles },
  { id: 'diagrams', label: 'Diagrams & JSON', desc: 'Circuits, PN junction, SVG, Mermaid', icon: Shapes },
  { id: 'mathematics', label: 'Mathematics', desc: 'KaTeX equation editor & templates', icon: Sigma },
  { id: 'elements', label: 'Elements & Layers', desc: 'Shapes, images, layer order & locking', icon: Layers },
  { id: 'templates', label: 'Templates', desc: '16 editable study & science notebooks', icon: BookTemplate },
  { id: 'packages', label: 'Packages', desc: 'Enable/disable Lipi modules', icon: Package },
  { id: 'projects', label: 'Projects & Pages', desc: 'Local IndexedDB saves & page order', icon: FolderOpen },
  { id: 'settings', label: 'Settings', desc: 'Theme, performance mode & offline info', icon: Settings },
];

export const MobileBottomNav: React.FC = () => {
  const { mobileTab, setMobileTab } = useLipiStore();
  return (
    <nav className="lipi-mobile-nav" aria-label="Mobile workspace navigation">
      <button type="button" className={`lipi-mobile-tab ${mobileTab === 'edit' ? 'active' : ''}`} onClick={() => setMobileTab('edit')}>
        <PenLine size={18} />
        <span>Edit</span>
      </button>
      <button type="button" className={`lipi-mobile-tab ${mobileTab === 'styles' ? 'active' : ''}`} onClick={() => setMobileTab('styles')}>
        <Palette size={18} />
        <span>Styles</span>
      </button>
      <button type="button" className={`lipi-mobile-tab ${mobileTab === 'preview' ? 'active' : ''}`} onClick={() => setMobileTab('preview')}>
        <Eye size={18} />
        <span>Preview</span>
      </button>
    </nav>
  );
};

export const MobileStylesHub: React.FC = () => {
  const { setMobileSheet } = useLipiStore();
  return (
    <section className="lipi-card" style={{ flex: 1, overflowY: 'auto', padding: 12 }}>
      <h2 className="lipi-card-title" style={{ marginBottom: 10 }}>Styles & Studio Tools</h2>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
        {STYLE_HUB_ITEMS.map(({ id, label, desc, icon: Icon }) => (
          <button
            key={id}
            type="button"
            className="list-card"
            style={{ flexDirection: 'row', alignItems: 'center', gap: 12, padding: '12px' }}
            onClick={() => setMobileSheet(id)}
          >
            <Icon size={18} />
            <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
              <span style={{ fontSize: 13, fontWeight: 600 }}>{label}</span>
              <span style={{ fontSize: 11.5, color: 'var(--text-muted)' }}>{desc}</span>
            </div>
          </button>
        ))}
      </div>
    </section>
  );
};

export const MobileSheet: React.FC<MobileShellProps> = ({ onSaveNow }) => {
  const { mobileSheet, setMobileSheet } = useLipiStore();
  if (!mobileSheet) return null;
  const navSections: NavSection[] = [
    'workspace', 'handwriting', 'paper', 'diagrams', 'mathematics',
    'elements', 'humanization', 'templates', 'packages', 'projects', 'settings',
  ];
  const isNav = navSections.includes(mobileSheet as NavSection);
  if (!isNav) return null;

  return (
    <div className="lipi-sheet-backdrop" onClick={() => setMobileSheet(null)}>
      <div className="lipi-sheet" onClick={(e) => e.stopPropagation()}>
        <RightPanel
          onSaveNow={onSaveNow}
          overrideSection={mobileSheet as NavSection}
          onClose={() => setMobileSheet(null)}
        />
      </div>
    </div>
  );
};
