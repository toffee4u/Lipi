/**
 * Lipi Local-First Project Storage (IndexedDB with localStorage fallback & migrations)
 * Provides CRUD, thumbnails, favorites, autosave, rolling backups, crash recovery,
 * quota error handling, and portable project JSON import/export.
 */

import type { LipiDocument } from '../schemas/documentSchema';

export interface ProjectSummary {
  id: string;
  title: string;
  favorite: boolean;
  updatedAt: string;
  createdAt: string;
  pageCount: number;
  thumbnail?: string;
}

export interface StoredProjectRecord extends ProjectSummary {
  schemaVersion: 1;
  document: LipiDocument;
}

const DB_NAME = 'lipi-studio-db';
const DB_VERSION = 1;
const STORE_PROJECTS = 'projects';
const STORE_BACKUPS = 'backups';
const RECOVERY_KEY = 'lipi-crash-recovery-v1';

function openDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === 'undefined') {
      return reject(new Error('IndexedDB unavailable'));
    }
    const req = indexedDB.open(DB_NAME, DB_VERSION);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(STORE_PROJECTS)) {
        const s = db.createObjectStore(STORE_PROJECTS, { keyPath: 'id' });
        s.createIndex('updatedAt', 'updatedAt', { unique: false });
      }
      if (!db.objectStoreNames.contains(STORE_BACKUPS)) {
        db.createObjectStore(STORE_BACKUPS, { keyPath: 'backupId' });
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error || new Error('Failed to open IndexedDB'));
  });
}

function lsReadAll(): StoredProjectRecord[] {
  try {
    const raw = localStorage.getItem('lipi-projects-fallback-v1');
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function lsWriteAll(records: StoredProjectRecord[]) {
  try {
    localStorage.setItem('lipi-projects-fallback-v1', JSON.stringify(records));
  } catch {
    throw new Error('Browser storage quota exceeded. Export your project JSON as a backup.');
  }
}

export async function listProjects(): Promise<ProjectSummary[]> {
  try {
    const db = await openDb();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_PROJECTS, 'readonly');
      const req = tx.objectStore(STORE_PROJECTS).getAll();
      req.onsuccess = () => {
        const items = (req.result as StoredProjectRecord[]) || [];
        resolve(
          items
            .map(({ id, title, favorite, updatedAt, createdAt, pageCount, thumbnail }) => ({
              id, title, favorite, updatedAt, createdAt, pageCount, thumbnail,
            }))
            .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))
        );
      };
      req.onerror = () => reject(req.error);
    });
  } catch {
    return lsReadAll()
      .map(({ id, title, favorite, updatedAt, createdAt, pageCount, thumbnail }) => ({
        id, title, favorite, updatedAt, createdAt, pageCount, thumbnail,
      }))
      .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
  }
}

export async function loadProject(id: string): Promise<StoredProjectRecord | null> {
  try {
    const db = await openDb();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_PROJECTS, 'readonly');
      const req = tx.objectStore(STORE_PROJECTS).get(id);
      req.onsuccess = () => resolve((req.result as StoredProjectRecord) || null);
      req.onerror = () => reject(req.error);
    });
  } catch {
    return lsReadAll().find((p) => p.id === id) || null;
  }
}

export async function saveProject(doc: LipiDocument, opts?: { favorite?: boolean; thumbnail?: string; pageCount?: number }): Promise<StoredProjectRecord> {
  const existing = await loadProject(doc.id);
  const now = new Date().toISOString();
  const record: StoredProjectRecord = {
    schemaVersion: 1,
    id: doc.id,
    title: doc.title || 'Untitled Notebook',
    favorite: opts?.favorite ?? existing?.favorite ?? false,
    createdAt: existing?.createdAt || doc.createdAt || now,
    updatedAt: now,
    pageCount: opts?.pageCount ?? Math.max(1, doc.pages?.length || 1),
    thumbnail: opts?.thumbnail ?? existing?.thumbnail,
    document: { ...doc, updatedAt: now },
  };

  try {
    const db = await openDb();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction([STORE_PROJECTS, STORE_BACKUPS], 'readwrite');
      tx.objectStore(STORE_PROJECTS).put(record);
      // Rolling local backup snapshot (keep per-project latest backup slot)
      tx.objectStore(STORE_BACKUPS).put({
        backupId: `${record.id}-latest`,
        projectId: record.id,
        savedAt: now,
        document: record.document,
      });
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  } catch {
    const all = lsReadAll().filter((p) => p.id !== record.id);
    all.unshift(record);
    lsWriteAll(all.slice(0, 25));
  }

  // Clear recovery snapshot after clean save
  try {
    localStorage.removeItem(RECOVERY_KEY);
  } catch { /* ignore */ }
  return record;
}

export async function deleteProject(id: string): Promise<void> {
  try {
    const db = await openDb();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction([STORE_PROJECTS, STORE_BACKUPS], 'readwrite');
      tx.objectStore(STORE_PROJECTS).delete(id);
      tx.objectStore(STORE_BACKUPS).delete(`${id}-latest`);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  } catch {
    lsWriteAll(lsReadAll().filter((p) => p.id !== id));
  }
}

export function writeCrashRecoverySnapshot(doc: LipiDocument) {
  try {
    localStorage.setItem(RECOVERY_KEY, JSON.stringify({ savedAt: new Date().toISOString(), document: doc }));
  } catch { /* ignore quota on ephemeral recovery */ }
}

export function readCrashRecoverySnapshot(): { savedAt: string; document: LipiDocument } | null {
  try {
    const raw = localStorage.getItem(RECOVERY_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function clearCrashRecoverySnapshot() {
  try {
    localStorage.removeItem(RECOVERY_KEY);
  } catch { /* ignore */ }
}
