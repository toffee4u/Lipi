import React, { useEffect, useState } from 'react';
import { Plus, Save, Star, Trash2, Copy, ArrowUp, ArrowDown } from 'lucide-react';
import { useLipiStore, createInitialDocument } from '../../store/useLipiStore';
import { listProjects, loadProject, saveProject, deleteProject, type ProjectSummary } from '../../storage/projectStore';

interface ProjectsPanelProps {
  onSaveNow: () => Promise<void>;
}

export const ProjectsPanel: React.FC<ProjectsPanelProps> = ({ onSaveNow }) => {
  const {
    document: doc,
    replaceDocument,
    addPage,
    deletePage,
    duplicatePage,
    reorderPage,
    activePageIndex,
    setActivePageIndex,
    renderedPageCount,
    showToast,
  } = useLipiStore();

  const [projects, setProjects] = useState<ProjectSummary[]>([]);
  const [query, setQuery] = useState('');
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const refresh = async () => {
    try {
      setProjects(await listProjects());
    } catch { /* ignore */ }
  };

  useEffect(() => {
    refresh();
  }, [doc.updatedAt]);

  const filtered = projects.filter((p) => p.title.toLowerCase().includes(query.toLowerCase()));

  const handleCreate = async () => {
    const fresh = createInitialDocument();
    fresh.title = `Untitled Notebook ${projects.length + 1}`;
    fresh.source = '# New Notebook\n\nStart writing here…';
    replaceDocument(fresh);
    await saveProject(fresh, { pageCount: 1 });
    refresh();
    showToast('Created new local project.', 'success');
  };

  const handleOpen = async (id: string) => {
    const rec = await loadProject(id);
    if (rec?.document) {
      replaceDocument(rec.document);
      showToast(`Opened "${rec.title}"`, 'success');
    }
  };

  const handleDuplicate = async (id: string) => {
    const rec = await loadProject(id);
    if (!rec?.document) return;
    const copy = structuredClone(rec.document);
    copy.id = `doc-${Date.now()}`;
    copy.title = `${rec.title} (copy)`;
    await saveProject(copy, { pageCount: rec.pageCount });
    refresh();
    showToast('Duplicated project.', 'success');
  };

  const handleToggleFav = async (p: ProjectSummary) => {
    const rec = await loadProject(p.id);
    if (!rec) return;
    await saveProject(rec.document, { favorite: !p.favorite, pageCount: rec.pageCount, thumbnail: rec.thumbnail });
    refresh();
  };

  const handleDelete = async (id: string) => {
    await deleteProject(id);
    setConfirmDeleteId(null);
    refresh();
    showToast('Deleted project.', 'info');
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
      {/* Pages Manager */}
      <div className="section-group">
        <div className="field-row">
          <p className="section-group-title">Document Pages ({renderedPageCount})</p>
          <button type="button" className="btn btn-sm" onClick={addPage}><Plus size={12} /> Add</button>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
          {Array.from({ length: renderedPageCount }).map((_, idx) => (
            <div key={idx} className={`field-row list-card ${idx === activePageIndex ? 'active' : ''}`} style={{ flexDirection: 'row', padding: '5px 8px' }} onClick={() => setActivePageIndex(idx)}>
              <span style={{ fontSize: 12, fontWeight: 500, flex: 1 }}>Page {idx + 1}</span>
              <button type="button" className="btn btn-ghost btn-icon" style={{ width: 22, height: 22 }} onClick={(e) => { e.stopPropagation(); reorderPage(idx, idx - 1); }} disabled={idx === 0} aria-label="Move page up"><ArrowUp size={12} /></button>
              <button type="button" className="btn btn-ghost btn-icon" style={{ width: 22, height: 22 }} onClick={(e) => { e.stopPropagation(); reorderPage(idx, idx + 1); }} disabled={idx >= doc.pages.length - 1} aria-label="Move page down"><ArrowDown size={12} /></button>
              <button type="button" className="btn btn-ghost btn-icon" style={{ width: 22, height: 22 }} onClick={(e) => { e.stopPropagation(); duplicatePage(idx); }} aria-label="Duplicate page"><Copy size={12} /></button>
              <button type="button" className="btn btn-ghost btn-icon" style={{ width: 22, height: 22 }} onClick={(e) => { e.stopPropagation(); deletePage(idx); }} disabled={doc.pages.length <= 1} aria-label="Delete page"><Trash2 size={12} /></button>
            </div>
          ))}
        </div>
      </div>

      {/* Local IndexedDB Projects */}
      <div className="section-group">
        <div className="field-row">
          <p className="section-group-title">Local Projects ({projects.length})</p>
          <div style={{ display: 'flex', gap: 4 }}>
            <button type="button" className="btn btn-sm" onClick={async () => { await onSaveNow(); refresh(); }}><Save size={12} /> Save</button>
            <button type="button" className="btn btn-sm btn-primary" onClick={handleCreate}><Plus size={12} /> New</button>
          </div>
        </div>
        <input type="search" className="input" placeholder="Search saved projects…" value={query} onChange={(e) => setQuery(e.target.value)} />

        {filtered.length === 0 ? (
          <p style={{ fontSize: 11.5, color: 'var(--text-muted)', margin: 0 }}>
            No saved projects match. Click Save to store the current notebook in IndexedDB.
          </p>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 6, maxHeight: 360, overflowY: 'auto' }}>
            {filtered.map((p) => (
              <div key={p.id} className={`list-card ${p.id === doc.id ? 'active' : ''}`} onClick={() => handleOpen(p.id)}>
                <div className="field-row">
                  <span style={{ fontSize: 12, fontWeight: 600, flex: 1, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{p.title}</span>
                  <button type="button" className="btn btn-ghost btn-icon" style={{ width: 22, height: 22 }} onClick={(e) => { e.stopPropagation(); handleToggleFav(p); }} aria-label="Favorite project">
                    <Star size={12} fill={p.favorite ? 'var(--litchi)' : 'none'} color={p.favorite ? 'var(--litchi)' : 'var(--text-muted)'} />
                  </button>
                  <button type="button" className="btn btn-ghost btn-icon" style={{ width: 22, height: 22 }} onClick={(e) => { e.stopPropagation(); handleDuplicate(p.id); }} aria-label="Duplicate project">
                    <Copy size={12} />
                  </button>
                  <button type="button" className="btn btn-ghost btn-icon" style={{ width: 22, height: 22 }} onClick={(e) => { e.stopPropagation(); setConfirmDeleteId(p.id); }} aria-label="Delete project">
                    <Trash2 size={12} />
                  </button>
                </div>
                <span style={{ fontSize: 10.5, color: 'var(--text-muted)' }}>
                  {p.pageCount} pg · {new Date(p.updatedAt).toLocaleDateString()}
                </span>
                {confirmDeleteId === p.id && (
                  <div className="field-row" style={{ marginTop: 4 }} onClick={(e) => e.stopPropagation()}>
                    <span style={{ fontSize: 11, color: 'var(--error)' }}>Delete project?</span>
                    <div style={{ display: 'flex', gap: 4 }}>
                      <button type="button" className="btn btn-sm btn-danger" onClick={() => handleDelete(p.id)}>Confirm</button>
                      <button type="button" className="btn btn-sm" onClick={() => setConfirmDeleteId(null)}>Cancel</button>
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
