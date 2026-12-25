/* CCNA Course PWA Service Worker
 *
 * All critical assets (app shell, bundled React app, Tailwind CSS, Inter fonts)
 * are same-origin local files — no CDN or opaque no-cors fallback is used.
 * This makes offline cold-start deterministic and removes CDN-related cache risk.
 *
 * Caching model:
 * - STATIC_CACHE (versioned): app shell + local built assets. Precached on install,
 *   background-refreshed, and replaced when VERSION is bumped on deploy.
 * - RUNTIME_CACHE (versioned): routine JSON (vu_sicip_routine.json) and any
 *   optional cross-origin OK responses. Cleared on activate.
 *
 * Strategies:
 * - vu_sicip_routine.json: network-first (fresh when online), cache fallback offline.
 * - Navigation: network-first, fallback to cached index.html offline.
 * - Same-origin static assets: cache-first, background refresh into STATIC_CACHE.
 * - Cross-origin: cache-first, then network; only OK (non-opaque) responses cached.
 */
const VERSION = 'vu-sicip-2026-12-25-2';
const STATIC_CACHE = `static-${VERSION}`;
const RUNTIME_CACHE = `runtime-${VERSION}`;

const APP_SHELL = [
  './',
  './index.html',
  './manifest.webmanifest',
  './vu_sicip_routine.json',
  './assets/app.css',
  './assets/app.js',
  './assets/fonts/inter-latin-400-normal.woff2',
  './assets/fonts/inter-latin-500-normal.woff2',
  './assets/fonts/inter-latin-600-normal.woff2',
  './assets/fonts/inter-latin-700-normal.woff2',
  './assets/fonts/inter-latin-800-normal.woff2',
  './logo.png',
  './favicon.png',
  './icon-192.png',
  './icon-512.png',
  './icon-maskable-192.png',
  './icon-maskable-512.png'
];

// Normalize same-origin keys to stable, query-free absolute URLs so precache and
// fetch refreshes never create duplicate CacheStorage entries across deploys.
// Cross-origin requests keep their Request object (URL + mode) as the key.
function normalizeCacheKey(input) {
  if (typeof input !== 'string' && input && input.url) {
    const parsed = new URL(input.url);
    if (parsed.origin === self.location.origin) {
      parsed.search = '';
      parsed.hash = '';
      return parsed.href;
    }
    return input;
  }
  const parsed = new URL(String(input), self.location.href);
  if (parsed.origin === self.location.origin) {
    parsed.search = '';
    parsed.hash = '';
  }
  return parsed.href;
}

async function putInCache(cacheName, request, response) {
  if (!response || !response.ok) return;
  const cache = await caches.open(cacheName);
  await cache.put(normalizeCacheKey(request), response.clone());
}

async function precache() {
  const staticCache = await caches.open(STATIC_CACHE);
  // Strict precache: all local assets must succeed for reliable offline support.
  await Promise.all(APP_SHELL.map(async (url) => {
    const req = new Request(url, { cache: 'reload' });
    const res = await fetch(req);
    if (!res.ok) throw new Error(`Failed to precache ${url}: ${res.status}`);
    await staticCache.put(normalizeCacheKey(req), res);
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

// Always look up by the normalized key (URL string for same-origin, Request for cross-origin).
async function matchCached(request) {
  const key = normalizeCacheKey(request);
  return (await caches.match(key))
    || (await caches.match(key, { ignoreSearch: true }));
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
          || (await matchCached('./'))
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

  // Cross-origin (optional): cache-first, then network; never cache opaque responses.
  event.respondWith((async () => {
    const cached = await matchCached(request);
    if (cached) return cached;
    try {
      const response = await fetch(request);
      await putInCache(RUNTIME_CACHE, request, response);
      return response;
    } catch (err) {
      return new Response('', { status: 504, statusText: 'Offline' });
    }
  })());
});

self.addEventListener('message', (event) => {
  if (event.data && event.data.type === 'SKIP_WAITING') {
    self.skipWaiting();
  }
});
