/**
 * Lazy, cached 2K photorealistic paper & environmental background texture loader.
 * Notifies subscribers whenever a texture finishes decoding so previews re-render automatically.
 */

type Listener = () => void;

const cache = new Map<string, HTMLImageElement>();
const failed = new Set<string>();
const listeners = new Set<Listener>();

function notify() {
  for (const fn of listeners) {
    try {
      fn();
    } catch {
      /* ignore listener errors */
    }
  }
}

export function subscribeTextureLoad(listener: Listener): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

/**
 * Returns the decoded HTMLImageElement immediately if cached, or kicks off an async fetch
 * and returns null until ready (triggering `subscribeTextureLoad` on completion).
 */
export function getTextureImage(src?: string | null): HTMLImageElement | null {
  if (!src || typeof Image === 'undefined') return null;
  if (failed.has(src)) return null;

  const existing = cache.get(src);
  if (existing) {
    return existing.complete && existing.naturalWidth > 0 ? existing : null;
  }

  const img = new Image();
  img.decoding = 'async';
  img.onload = () => {
    notify();
  };
  img.onerror = () => {
    failed.add(src);
    cache.delete(src);
  };
  img.src = src;
  cache.set(src, img);
  return img.complete && img.naturalWidth > 0 ? img : null;
}

/**
 * Preloads a texture URL and resolves once ready (used by high-res export pipeline).
 */
export function ensureTextureLoaded(src?: string | null): Promise<HTMLImageElement | null> {
  if (!src || typeof Image === 'undefined') return Promise.resolve(null);
  const ready = getTextureImage(src);
  if (ready) return Promise.resolve(ready);
  if (failed.has(src)) return Promise.resolve(null);

  return new Promise((resolve) => {
    const img = cache.get(src);
    if (!img) return resolve(null);
    const done = () => resolve(img.complete && img.naturalWidth > 0 ? img : null);
    img.addEventListener('load', done, { once: true });
    img.addEventListener('error', () => resolve(null), { once: true });
  });
}
