/* VU-SICIP Routine Service Worker
 *
 * Caching model:
 * - STATIC_CACHE (versioned): app shell + precached CDN assets. Refreshed on deploy (VERSION bump).
 * - RUNTIME_CACHE (versioned): runtime-cached items (routine JSON, font files, misc). Cleared on activate.
 *
 * Strategies:
 * - vu_sicip_routine.json: network-first (fresh when online), cache fallback offline.
 * - Navigation: network-first, fallback to cached index.html offline.
 * - Same-origin static assets: cache-first, background refresh into STATIC_CACHE.
 * - Cross-origin (CDN/fonts): cache-first, then network; store in RUNTIME_CACHE.
 */
const VERSION = 'vu-sicip-2026-05-15-6';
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
  // Cache OK responses and opaque cross-origin responses.
  if (response.ok || response.type === 'opaque') {
    const cache = await caches.open(cacheName);
    await cache.put(request, response.clone());
  }
}

async function precache() {
  const staticCache = await caches.open(STATIC_CACHE);

  // Same-origin shell: required.
  await Promise.all(APP_SHELL.map(async (url) => {
    const req = new Request(url, { cache: 'reload' });
    const res = await fetch(req);
    if (!res.ok) throw new Error(`Failed to precache ${url}: ${res.status}`);
    await staticCache.put(req, res);
  }));

  // Cross-origin CDN assets: best-effort but important for offline rendering.
  // Prefer CORS so we can validate response.ok; fall back to no-cors (opaque) if needed.
  await Promise.all(CDN_ASSETS.map(async (url) => {
    try {
      let res;
      try {
        res = await fetch(new Request(url, { mode: 'cors' }));
      } catch (_) {
        res = await fetch(new Request(url, { mode: 'no-cors' }));
      }
      if (res && (res.ok || res.type === 'opaque')) {
        await staticCache.put(new Request(url), res.clone());
      }
    } catch (e) {
      // Ignore individual CDN failure; runtime caching may fill it later.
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
  const exact = await caches.match(request);
  if (exact) return exact;
  const ignoreSearch = await caches.match(request, { ignoreSearch: true });
  if (ignoreSearch) return ignoreSearch;
  if (typeof request === 'string' || request.url) {
    const byUrl = await caches.match(typeof request === 'string' ? request : request.url);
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

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return;

  const url = new URL(request.url);
  const sameOrigin = url.origin === self.location.origin;

  // Routine JSON: network-first so updates show when online, offline fallback.
  if (sameOrigin && url.pathname.endsWith('/vu_sicip_routine.json')) {
    event.respondWith(networkFirst(new Request(request, { cache: 'no-store' }), {
      cacheName: RUNTIME_CACHE,
      cacheKey: './vu_sicip_routine.json'
    }));
    return;
  }

  // Navigation: network-first for freshness, fallback to cached app shell offline.
  if (request.mode === 'navigate') {
    event.respondWith((async () => {
      try {
        const response = await fetch(request);
        if (response && response.ok && response.type === 'basic') {
          event.waitUntil(putInCache(STATIC_CACHE, './index.html', response.clone()));
        }
        return response;
      } catch (err) {
        return (await matchCached('./index.html'))
          || (await caches.match('./index.html', { ignoreSearch: true }))
          || (await caches.match('./', { ignoreSearch: true }))
          || new Response('Offline. Please reconnect and reload once.', { status: 503, headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
      }
    })());
    return;
  }

  // Same-origin static assets: cache-first, then network; background refresh into STATIC_CACHE.
  if (sameOrigin) {
    event.respondWith((async () => {
      const cached = await matchCached(request);
      if (cached) {
        event.waitUntil((async () => {
          try {
            const response = await fetch(request);
            await putInCache(STATIC_CACHE, request, response);
          } catch (_) { /* offline or transient */ }
        })());
        return cached;
      }
      try {
        const response = await fetch(request);
        await putInCache(STATIC_CACHE, request, response);
        return response;
      } catch (err) {
        return new Response('', { status: 504, statusText: 'Offline' });
      }
    })());
    return;
  }

  // Cross-origin (CDN scripts/styles/fonts): cache-first for offline reliability.
  // Cache runtime responses (including font files like fonts.gstatic.com .woff2).
  event.respondWith((async () => {
    const cached = await matchCached(request);
    if (cached) return cached;
    try {
      const response = await fetch(request);
      await putInCache(RUNTIME_CACHE, request, response);
      return response;
    } catch (err) {
      const byUrl = await caches.match(request.url);
      if (byUrl) return byUrl;
      return new Response('', { status: 504, statusText: 'Offline' });
    }
  })());
});

self.addEventListener('message', (event) => {
  if (event.data && event.data.type === 'SKIP_WAITING') {
    self.skipWaiting();
  }
});
