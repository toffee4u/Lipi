import React, { useEffect, useState } from 'react';
import { Plus, Save, Star, Trash2, Copy, ArrowUp, ArrowDown, Edit3 } from '../icons';
import { useLipiStore, createInitialDocument } from '../../store/useLipiStore';
import { listProjects, loadProject, saveProject, deleteProject, type ProjectSummary } from '../../storage/projectStore';

interface ProjectsPanelProps {
  onSaveNow: () => Promise<void>;
}

export const ProjectsPanel: React.FC<ProjectsPanelProps> = ({ onSaveNow }) => {
  const {
    document: doc,
    setTitle,
    replaceDocument,
    addPage,
    deletePage,
    duplicatePage,
    reorderPage,
    activePageIndex,
    setActivePageIndex,
    renderedPageCount,
    setMobileSheet,
    setMobileTab,
    showToast,
  } = useLipiStore();

  const [projects, setProjects] = useState<ProjectSummary[]>([]);
  const [query, setQuery] = useState('');
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [renamingId, setRenamingId] = useState<string | null>(null);
  const [renameDraft, setRenameDraft] = useState('');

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
    fresh.title = `Notebook ${projects.length + 1}`;
    fresh.source = '# New Notebook\n\nStart writing here…';
    replaceDocument(fresh);
    await saveProject(fresh, { pageCount: 1 });
    refresh();
    showToast('Created new notebook.', 'success');
  };

  const handleOpen = async (id: string) => {
    const rec = await loadProject(id);
    if (rec?.document) {
      replaceDocument(rec.document);
      showToast(`Opened "${rec.title}"`, 'success');
      if (window.innerWidth < 1024) {
        setMobileSheet(null);
        setMobileTab('preview');
      }
    }
  };

  const handleDuplicate = async (id: string) => {
    const rec = await loadProject(id);
    if (!rec?.document) return;
    const copy = structuredClone(rec.document);
    copy.id = `doc-${Date.now()}`;
    copy.title = `${rec.title} (copy)`;
    await saveProject(copy, { pageCount: rec.pageCount, thumbnail: rec.thumbnail });
    refresh();
    showToast('Duplicated project.', 'success');
  };

  const handleCommitRename = async (id: string) => {
    const next = renameDraft.trim();
    setRenamingId(null);
    if (!next) return;
    const rec = await loadProject(id);
    if (!rec) return;
    rec.document.title = next;
    await saveProject(rec.document, { favorite: rec.favorite, pageCount: rec.pageCount, thumbnail: rec.thumbnail });
    if (id === doc.id) setTitle(next);
    refresh();
    showToast(`Renamed to "${next}"`, 'success');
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
    <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
      {/* Current Notebook Title + Save */}
      <div className="section-group" style={{ gap: 8 }}>
        <div className="field-row">
          <p className="section-group-title" style={{ margin: 0 }}>Pages ({renderedPageCount})</p>
          <button type="button" className="btn btn-sm" onClick={addPage}>
            <Plus size={12} /> Add Page
          </button>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 5 }}>
          {Array.from({ length: renderedPageCount }).map((_, idx) => (
            <div
              key={idx}
              className={`field-row list-card ${idx === activePageIndex ? 'active' : ''}`}
              style={{ flexDirection: 'row', padding: '6px 9px' }}
              onClick={() => setActivePageIndex(idx)}
            >
              <span style={{ fontSize: 12, fontWeight: 600, flex: 1 }}>Page {idx + 1}</span>
              <button type="button" className="btn btn-ghost btn-icon" style={{ width: 28, height: 28 }} onClick={(e) => { e.stopPropagation(); reorderPage(idx, idx - 1); }} disabled={idx === 0} aria-label="Move page up"><ArrowUp size={13} /></button>
              <button type="button" className="btn btn-ghost btn-icon" style={{ width: 28, height: 28 }} onClick={(e) => { e.stopPropagation(); reorderPage(idx, idx + 1); }} disabled={idx >= doc.pages.length - 1} aria-label="Move page down"><ArrowDown size={13} /></button>
              <button type="button" className="btn btn-ghost btn-icon" style={{ width: 28, height: 28 }} onClick={(e) => { e.stopPropagation(); duplicatePage(idx); }} aria-label="Duplicate page"><Copy size={13} /></button>
              <button type="button" className="btn btn-ghost btn-icon" style={{ width: 28, height: 28 }} onClick={(e) => { e.stopPropagation(); deletePage(idx); }} disabled={doc.pages.length <= 1} aria-label="Delete page"><Trash2 size={13} /></button>
            </div>
          ))}
        </div>
      </div>

      {/* Saved Notebooks (with real thumbnails & inline rename) */}
      <div className="section-group" style={{ gap: 8 }}>
        <div className="field-row">
          <p className="section-group-title" style={{ margin: 0 }}>Saved ({projects.length})</p>
          <div style={{ display: 'flex', gap: 5 }}>
            <button type="button" className="btn btn-sm" onClick={async () => { await onSaveNow(); refresh(); }}><Save size={12} /> Save</button>
            <button type="button" className="btn btn-sm btn-primary" onClick={handleCreate}><Plus size={12} /> New</button>
          </div>
        </div>
        <input type="search" className="input" placeholder="Search notebooks…" value={query} onChange={(e) => setQuery(e.target.value)} />

        {filtered.length === 0 ? (
          <p style={{ fontSize: 11.5, color: 'var(--text-muted)', margin: '2px 0 0', textAlign: 'center' }}>
            Tap Save to keep this notebook locally.
          </p>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 7, maxHeight: 380, overflowY: 'auto' }}>
            {filtered.map((p) => (
              <div key={p.id} className={`list-card ${p.id === doc.id ? 'active' : ''}`} onClick={() => handleOpen(p.id)}>
                <div className="project-thumb-row">
                  {p.thumbnail ? (
                    <img src={p.thumbnail} alt="" className="project-mini-thumb" />
                  ) : (
                    <div className="project-mini-thumb" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#8a8692', fontSize: 10, fontWeight: 600 }}>
                      A4
                    </div>
                  )}

                  <div style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', gap: 3 }}>
                    {renamingId === p.id ? (
                      <div style={{ display: 'flex', gap: 4 }} onClick={(e) => e.stopPropagation()}>
                        <input
                          className="input"
                          style={{ padding: '4px 8px', fontSize: 12 }}
                          value={renameDraft}
                          autoFocus
                          onChange={(e) => setRenameDraft(e.target.value)}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter') handleCommitRename(p.id);
                            if (e.key === 'Escape') setRenamingId(null);
                          }}
                        />
                        <button type="button" className="btn btn-sm btn-primary" onClick={() => handleCommitRename(p.id)}>OK</button>
                      </div>
                    ) : (
                      <span style={{ fontSize: 12.5, fontWeight: 600, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                        {p.title}
                      </span>
                    )}
                    <span style={{ fontSize: 10.5, color: 'var(--text-muted)' }}>
                      {p.pageCount} pg · {new Date(p.updatedAt).toLocaleDateString()}
                    </span>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 2, marginTop: 2 }} onClick={(e) => e.stopPropagation()}>
                      <button type="button" className="btn btn-ghost btn-icon" style={{ width: 28, height: 28 }} onClick={() => handleToggleFav(p)} aria-label="Favorite project">
                        <Star size={13} color={p.favorite ? 'var(--litchi)' : 'var(--text-muted)'} />
                      </button>
                      <button type="button" className="btn btn-ghost btn-icon" style={{ width: 28, height: 28 }} onClick={() => { setRenamingId(p.id); setRenameDraft(p.title); }} aria-label="Rename project">
                        <Edit3 size={13} />
                      </button>
                      <button type="button" className="btn btn-ghost btn-icon" style={{ width: 28, height: 28 }} onClick={() => handleDuplicate(p.id)} aria-label="Duplicate project">
                        <Copy size={13} />
                      </button>
                      <button type="button" className="btn btn-ghost btn-icon" style={{ width: 28, height: 28 }} onClick={() => setConfirmDeleteId(p.id)} aria-label="Delete project">
                        <Trash2 size={13} />
                      </button>
                    </div>
                  </div>
                </div>

                {confirmDeleteId === p.id && (
                  <div className="field-row" style={{ marginTop: 6 }} onClick={(e) => e.stopPropagation()}>
                    <span style={{ fontSize: 11, color: 'var(--error)' }}>Delete permanently?</span>
                    <div style={{ display: 'flex', gap: 5 }}>
                      <button type="button" className="btn btn-sm btn-danger" onClick={() => handleDelete(p.id)}>Delete</button>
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
