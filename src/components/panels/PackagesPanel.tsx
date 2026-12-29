import React, { useState } from 'react';
import { Plus, Sparkles } from '../icons';
import { useLipiStore } from '../../store/useLipiStore';
import { LIPI_PACKAGES } from '../../data/packages';

const PKG_CATEGORIES = ['All', 'Mathematics', 'Diagrams', 'Science', 'Core', 'Input/Output'] as const;

export const PackagesPanel: React.FC = () => {
  const { enabledPackages, togglePackage, insertIntoSource, setActiveModal, setMobileSheet, setMobileTab, showToast } = useLipiStore();
  const [cat, setCat] = useState<string>('All');

  const filtered = LIPI_PACKAGES.filter((p) => cat === 'All' || p.category === cat);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
      <div className="field-row">
        <p className="section-group-title" style={{ margin: 0 }}>
          Packages ({enabledPackages.length}/{LIPI_PACKAGES.length})
        </p>
        <button type="button" className="btn btn-sm" onClick={() => setActiveModal('aiguide')}>
          <Sparkles size={12} /> AI Guide
        </button>
      </div>

      <div className="chip-scroll-row" role="tablist" aria-label="Package categories">
        {PKG_CATEGORIES.map((c) => (
          <button
            key={c}
            type="button"
            role="tab"
            aria-selected={cat === c}
            className={`chip ${cat === c ? 'active' : ''}`}
            onClick={() => setCat(c)}
          >
            {c}
          </button>
        ))}
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 7 }}>
        {filtered.map((pkg) => {
          const enabled = enabledPackages.includes(pkg.id);
          return (
            <div key={pkg.id} className="section-group" style={{ padding: '10px 11px', gap: 6 }}>
              <div className="field-row" style={{ gap: 10 }}>
                <div style={{ minWidth: 0, flex: 1 }}>
                  <div style={{ fontSize: 12.5, fontWeight: 600, color: 'var(--text-primary)' }}>{pkg.name}</div>
                  <div style={{ fontSize: 10.5, color: 'var(--text-muted)' }}>{pkg.category}</div>
                </div>
                <input
                  type="checkbox"
                  className="lipi-switch"
                  checked={enabled}
                  onChange={() => {
                    togglePackage(pkg.id);
                    showToast(`${enabled ? 'Disabled' : 'Enabled'} ${pkg.name}`, 'info');
                  }}
                  aria-label={`Toggle ${pkg.name}`}
                />
              </div>

              {pkg.example && (
                <div className="field-row" style={{ gap: 6 }}>
                  <button
                    type="button"
                    className="btn btn-sm btn-primary"
                    disabled={!enabled}
                    onClick={() => {
                      insertIntoSource(pkg.example);
                      showToast(`Inserted ${pkg.name}`, 'success');
                      if (window.innerWidth < 1024) {
                        setMobileSheet(null);
                        setMobileTab('preview');
                      }
                    }}
                  >
                    <Plus size={11} /> Insert Example
                  </button>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};
