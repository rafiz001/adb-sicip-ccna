/* VU-SICIP Routine Service Worker
 * Offline strategy:
 * - Precache app shell + required CDN scripts/styles on install.
 * - Routine JSON: network-first (updates when online), cache fallback offline.
 * - Navigation: network-first, fallback to cached index.html offline.
 * - Other assets: cache-first, then network, then cache.
 */
const VERSION = 'vu-sicip-2026-05-15-4';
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

// Critical external assets needed for the app to render offline.
const CDN_ASSETS = [
  'https://cdn.tailwindcss.com',
  'https://unpkg.com/react@18/umd/react.production.min.js',
  'https://unpkg.com/react-dom@18/umd/react-dom.production.min.js',
  'https://unpkg.com/@babel/standalone/babel.min.js',
  'https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&display=swap'
];

async function putInCache(cacheName, request, response) {
  if (!response) return;
  if (response.ok || response.type === 'opaque') {
    const cache = await caches.open(cacheName);
    await cache.put(request, response.clone());
  }
}

async function precache() {
  const cache = await caches.open(STATIC_CACHE);

  // Same-origin shell: required.
  await Promise.all(APP_SHELL.map(async (url) => {
    const req = new Request(url, { cache: 'reload' });
    const res = await fetch(req);
    if (!res.ok) throw new Error(`Failed to precache ${url}`);
    await cache.put(req, res.clone());
  }));

  // Cross-origin CDN assets: best-effort but important for offline rendering.
  await Promise.all(CDN_ASSETS.map(async (url) => {
    try {
      const res = await fetch(new Request(url, { mode: 'no-cors' }));
      if (res) await cache.put(url, res.clone());
    } catch (e) {
      // ignore; runtime cache may cover it after first online use
    }
  }));
}

self.addEventListener('install', (event) => {
  event.waitUntil((async () => {
    await precache();
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys
      .filter((k) => (k.startsWith('static-') || k.startsWith('runtime-')) && k !== STATIC_CACHE && k !== RUNTIME_CACHE)
      .map((k) => caches.delete(k)));
    await self.clients.claim();
  })());
});

async function matchCached(request) {
  // Try exact match, then ignoreSearch, then URL-only match for cross-origin scripts/styles.
  const exact = await caches.match(request);
  if (exact) return exact;
  const ignoreSearch = await caches.match(request, { ignoreSearch: true });
  if (ignoreSearch) return ignoreSearch;
  if (request.url) {
    const byUrl = await caches.match(request.url);
    if (byUrl) return byUrl;
  }
  return null;
}

async function networkFirst(request, { cacheName = RUNTIME_CACHE, cacheKey = request } = {}) {
  try {
    const response = await fetch(request);
    await putInCache(cacheName, cacheKey, response);
    return response;
  } catch (err) {
    const cached = await matchCached(cacheKey);
    if (cached) return cached;
    throw err;
  }
}

async function cacheFirst(request, { cacheName = RUNTIME_CACHE } = {}) {
  const cached = await matchCached(request);
  if (cached) {
    // Background refresh for same-origin.
    if (new URL(request.url).origin === self.location.origin) {
      eventWaitUntilSafe(fetch(request).then((res) => putInCache(cacheName, request, res)).catch(() => {}));
    }
    return cached;
  }
  try {
    const response = await fetch(request);
    await putInCache(cacheName, request, response);
    return response;
  } catch (err) {
    // Last-resort: for navigation return app shell.
    if (request.mode === 'navigate') {
      const shell = await caches.match('./index.html', { ignoreSearch: true }) || await caches.match('./');
      if (shell) return shell;
    }
    return new Response('Offline', { status: 503, statusText: 'Offline', headers: { 'Content-Type': 'text/plain' } });
  }
}

// Helper to use waitUntil when available from event context; no-op fallback.
function eventWaitUntilSafe(promise) {
  // This is only meaningful when called from a fetch handler where we can access the event.
  // We intentionally swallow here; callers in fetch will use event.waitUntil directly when needed.
  return promise;
}

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return;

  const url = new URL(request.url);
  const sameOrigin = url.origin === self.location.origin;

  // Routine JSON: network-first so updates show when online, offline fallback.
  if (sameOrigin && url.pathname.endsWith('/vu_sicip_routine.json')) {
    event.respondWith(networkFirst(new Request(request, { cache: 'no-store' }), { cacheName: RUNTIME_CACHE, cacheKey: request }));
    return;
  }

  // Navigation: network-first for freshness, fallback to cached app shell offline.
  if (request.mode === 'navigate') {
    event.respondWith((async () => {
      try {
        const response = await fetch(request);
        await putInCache(STATIC_CACHE, './index.html', response);
        return response;
      } catch (err) {
        return (await matchCached(new Request('./index.html')))
          || (await caches.match('./index.html', { ignoreSearch: true }))
          || (await caches.match('./', { ignoreSearch: true }))
          || new Response('Offline. Please reconnect and reload once.', { status: 503, headers: { 'Content-Type': 'text/plain' } });
      }
    })());
    return;
  }

  // Same-origin static assets.
  if (sameOrigin) {
    event.respondWith((async () => {
      const cached = await matchCached(request);
      if (cached) {
        // Refresh static assets in background.
        event.waitUntil(fetch(request).then((res) => putInCache(RUNTIME_CACHE, request, res)).catch(() => {}));
        return cached;
      }
      try {
        const response = await fetch(request);
        await putInCache(RUNTIME_CACHE, request, response);
        return response;
      } catch (err) {
        return new Response('', { status: 504 });
      }
    })());
    return;
  }

  // Cross-origin (CDN scripts/styles/fonts): cache-first for offline reliability.
  event.respondWith((async () => {
    const cached = await matchCached(request);
    if (cached) return cached;
    try {
      const response = await fetch(request);
      await putInCache(RUNTIME_CACHE, request, response);
      return response;
    } catch (err) {
      // Try URL-only match as last resort
      const byUrl = await caches.match(request.url);
      if (byUrl) return byUrl;
      return new Response('', { status: 504 });
    }
  })());
});

self.addEventListener('message', (event) => {
  if (event.data && event.data.type === 'SKIP_WAITING') {
    self.skipWaiting();
  }
});
