import React from 'react';
import { Plus, Sparkles } from 'lucide-react';
import { useLipiStore } from '../../store/useLipiStore';
import { LIPI_PACKAGES } from '../../data/packages';

export const PackagesPanel: React.FC = () => {
  const { enabledPackages, togglePackage, insertIntoSource, setActiveModal, showToast } = useLipiStore();

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
      <div className="section-group">
        <div className="field-row">
          <p className="section-group-title">Active Packages ({enabledPackages.length}/{LIPI_PACKAGES.length})</p>
          <button type="button" className="btn btn-sm" onClick={() => setActiveModal('aiguide')}>
            <Sparkles size={12} /> AI Guide
          </button>
        </div>
        <p style={{ fontSize: 11.5, color: 'var(--text-muted)', margin: 0 }}>
          Built-in Lipi & Lipi modules run locally with zero external network execution.
        </p>
      </div>

      {LIPI_PACKAGES.map((pkg) => {
        const enabled = enabledPackages.includes(pkg.id);
        return (
          <div key={pkg.id} className="section-group" style={{ gap: 6 }}>
            <div className="field-row">
              <div>
                <div style={{ fontSize: 12.5, fontWeight: 600 }}>{pkg.name}</div>
                <div style={{ display: 'flex', gap: 4, marginTop: 2 }}>
                  <span className="badge" style={{ fontSize: 9.5 }}>{pkg.origin}</span>
                  <span className="badge" style={{ fontSize: 9.5 }}>v{pkg.version}</span>
                </div>
              </div>
              <input
                type="checkbox"
                checked={enabled}
                onChange={() => togglePackage(pkg.id)}
                aria-label={`Toggle ${pkg.name}`}
                style={{ width: 16, height: 16, cursor: 'pointer', accentColor: 'var(--primary)' }}
              />
            </div>
            <p style={{ fontSize: 11.5, color: 'var(--text-secondary)', margin: 0 }}>{pkg.description}</p>
            <code style={{ fontSize: 10.5, fontFamily: 'var(--font-mono)', padding: '4px 6px', borderRadius: 4, background: 'var(--bg-input)', color: 'var(--text-muted)', overflowX: 'auto' }}>
              {pkg.syntax}
            </code>
            {pkg.example && (
              <button
                type="button"
                className="btn btn-sm"
                style={{ alignSelf: 'flex-start' }}
                onClick={() => {
                  insertIntoSource(pkg.example);
                  showToast(`Inserted ${pkg.name} example`, 'success');
                }}
              >
                <Plus size={12} /> Insert Example
              </button>
            )}
          </div>
        );
      })}
    </div>
  );
};
