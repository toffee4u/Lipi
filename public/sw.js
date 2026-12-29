/* Lipi Service Worker — Offline-First App Shell + Lazy Font Caching */
const SHELL_CACHE = 'lipi-shell-v1';
const FONT_CACHE = 'lipi-fonts-v1';
  const CORE_ASSETS = [
  '/',
  '/index.html',
  '/manifest.webmanifest',
  '/favicon.svg',
  '/favicon.ico',
  '/branding/lipi-logo.svg',
  '/icons/lipi-mark.svg',
  '/icons/lipi-mark-mono.svg',
  '/icons/lipi-mark-white.svg',
  '/icons/lipi-logo-dark.svg',
  '/icons/lipi-logo-light.svg',
  '/icons/apple-touch-icon.png',
  '/fonts/lora-400.woff2',
  '/fonts/lora-600.woff2',
  '/fonts/inter-400.woff2',
  '/fonts/inter-500.woff2',
  '/fonts/inter-600.woff2',
  '/fonts/jetbrains-mono-400.woff2',
  '/fonts/caveat-400.woff2',
  '/fonts/kalam-400.woff2',
  '/fonts/patrick-hand-400.woff2',
  '/fonts/indie-flower-400.woff2',
  '/fonts/shadows-into-light-400.woff2',
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(SHELL_CACHE).then((cache) => cache.addAll(CORE_ASSETS).catch(() => {}))
  );
  // Do NOT force skipWaiting while user may have unsaved edits in an older tab.
});

self.addEventListener('message', (event) => {
  if (event.data && event.data.type === 'SKIP_WAITING') {
    self.skipWaiting();
  }
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(
        keys
          .filter((k) => k !== SHELL_CACHE && k !== FONT_CACHE)
          .map((k) => caches.delete(k))
      )
    )
  );
  self.clients.claim();
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  // Cache-first for fonts (immutable subsets)
  if (url.pathname.startsWith('/fonts/')) {
    event.respondWith(
      caches.open(FONT_CACHE).then(async (cache) => {
        const hit = await cache.match(request);
        if (hit) return hit;
        const resp = await fetch(request);
        if (resp.ok) cache.put(request, resp.clone());
        return resp;
      })
    );
    return;
  }

  // Network-first with cache fallback for HTML/app assets so updates arrive cleanly
  if (request.mode === 'navigate') {
    event.respondWith(
      fetch(request)
        .then((resp) => {
          const clone = resp.clone();
          caches.open(SHELL_CACHE).then((c) => c.put('/index.html', clone));
          return resp;
        })
        .catch(() => caches.match('/index.html'))
    );
    return;
  }

  event.respondWith(
    caches.match(request).then((cached) => {
      if (cached) return cached;
      return fetch(request).then((resp) => {
        if (resp.ok && (url.pathname.startsWith('/assets/') || url.pathname.startsWith('/icons/'))) {
          const clone = resp.clone();
          caches.open(SHELL_CACHE).then((c) => c.put(request, clone));
        }
        return resp;
      });
    })
  );
});
