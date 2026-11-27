// Offline service worker. vite.config.ts fills in VERSION and FILES at build time.
// Strategy: pre-cache the whole app on install, then serve it from the cache first
// (venue Wi-Fi is bad). Data never lives here — it is in IndexedDB.
const VERSION = '1a56c8113722';
const FILES = ["./","./apple-touch-icon.png","./assets/index-DiTJU1oN.js","./assets/index-DjRaG0BO.css","./icon-192.png","./icon-512.png","./index.html","./manifest.webmanifest"];
const CACHE = 'biobuzz-scout-' + VERSION;

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches
      .open(CACHE)
      .then((cache) => cache.addAll(FILES.map((f) => new Request(f, { cache: 'reload' }))))
      .then(() => self.skipWaiting()),
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((k) => k.startsWith('biobuzz-scout-') && k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  );
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return; // FTCScout etc. go straight to the network

  if (req.mode === 'navigate') {
    const shell = new URL('./', self.location).href;
    event.respondWith(
      caches.open(CACHE).then((cache) =>
        cache.match(shell).then((hit) => hit || fetch(req).catch(() => cache.match(shell))),
      ),
    );
    return;
  }

  event.respondWith(
    caches.open(CACHE).then((cache) =>
      cache.match(req, { ignoreSearch: true }).then(
        (hit) =>
          hit ||
          fetch(req).then((res) => {
            if (res.ok) cache.put(req, res.clone());
            return res;
          }),
      ),
    ),
  );
});

self.addEventListener('message', (event) => {
  if (event.data === 'version') event.source.postMessage({ version: VERSION });
});
