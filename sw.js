/* VU-SICIP Routine Service Worker
 * Strategy:
 * - App shell: precached, served cache-first with background refresh.
 * - Routine JSON: network-first (so updates appear when online), fallback to cache for offline.
 * - Other GET assets (icons, fonts, CDN): stale-while-revalidate.
 * This avoids stale routine data while keeping offline support.
 */
const VERSION = 'vu-sicip-2026-05-15-1';
const STATIC_CACHE = `static-${VERSION}`;
const RUNTIME_CACHE = `runtime-${VERSION}`;

const APP_SHELL = [
  './',
  './index.html',
  './manifest.webmanifest',
  './vu_sicip_routine.json',
  './logo.png',
  './favicon.png',
  './icon-192.png',
  './icon-512.png',
  './icon-maskable-192.png',
  './icon-maskable-512.png'
];

self.addEventListener('install', (event) => {
  event.waitUntil((async () => {
    const cache = await caches.open(STATIC_CACHE);
    await cache.addAll(APP_SHELL.map((url) => new Request(url, { cache: 'reload' })));
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys
      .filter((k) => k.startsWith('static-') || k.startsWith('runtime-'))
      .filter((k) => k !== STATIC_CACHE && k !== RUNTIME_CACHE)
      .map((k) => caches.delete(k)));
    await self.clients.claim();
  })());
});

async function networkFirst(request) {
  const cache = await caches.open(RUNTIME_CACHE);
  try {
    const response = await fetch(new Request(request, { cache: 'no-store' }));
    if (response && response.ok) {
      cache.put(request, response.clone());
    }
    return response;
  } catch (err) {
    const cached = await cache.match(request);
    if (cached) return cached;
    // Also check static cache for precached JSON
    const staticCached = await caches.match(request);
    if (staticCached) return staticCached;
    throw err;
  }
}

async function staleWhileRevalidate(request) {
  const cache = await caches.open(RUNTIME_CACHE);
  const cached = await cache.match(request);
  const fetchPromise = fetch(request).then((response) => {
    if (response && (response.ok || response.type === 'opaque')) {
      cache.put(request, response.clone());
    }
    return response;
  }).catch(() => null);
  return cached || fetchPromise || fetch(request);
}

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return;

  const url = new URL(request.url);
  const sameOrigin = url.origin === self.location.origin;

  // Routine JSON: network-first so updates show when online, offline fallback.
  if (sameOrigin && url.pathname.endsWith('/vu_sicip_routine.json')) {
    event.respondWith(networkFirst(request));
    return;
  }

  // Navigation: network-first for freshness, fallback to cached app shell offline.
  if (request.mode === 'navigate') {
    event.respondWith((async () => {
      try {
        const response = await fetch(request);
        const cache = await caches.open(STATIC_CACHE);
        cache.put('./index.html', response.clone());
        return response;
      } catch (err) {
        return (await caches.match('./index.html')) || (await caches.match('./'));
      }
    })());
    return;
  }

  // Same-origin static assets: cache-first, then network.
  if (sameOrigin) {
    event.respondWith((async () => {
      const cached = await caches.match(request);
      if (cached) {
        // Refresh in background
        event.waitUntil(staleWhileRevalidate(request));
        return cached;
      }
      return staleWhileRevalidate(request);
    })());
    return;
  }

  // Cross-origin (fonts, CDN): stale-while-revalidate.
  event.respondWith(staleWhileRevalidate(request));
});

self.addEventListener('message', (event) => {
  if (event.data && event.data.type === 'SKIP_WAITING') {
    self.skipWaiting();
  }
});
