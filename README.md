# CCNA Course (adb-sicip-ccna)

Offline-first PWA for the VU-SICIP routine (`vu_sicip_routine.json`).

- React + Tailwind CSS + Inter font are **bundled locally** in `assets/` — no CDN or opaque `no-cors` responses, so offline cold-start is deterministic.
- `sw.js` precaches the app shell and all local assets; `vu_sicip_routine.json` is fetched network-first (fresh when online, cached when offline).
- Manifest/icons: `manifest.webmanifest`, `logo.png`, `icon-*.png`.

## Rebuild UI assets

```bash
npm install
npm run build
```

Bump `VERSION` in `sw.js` whenever you deploy changes to `index.html`, `manifest.webmanifest`, `assets/`, or icons so the service worker refreshes its caches.
