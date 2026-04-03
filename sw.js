// ── NOELLE SERVICE WORKER v0.1.0 ──
const CACHE_NAME = 'noelle-v0.1.0';
const OFFLINE_CACHE = 'noelle-offline-v0.1.0';

// Files to cache on install
const PRECACHE_URLS = [
  './',
  './index.html',
  './app.html',
  './manifest.json',
  './icons/icon-192.png',
  './icons/icon-512.png',
];

// Google Fonts to cache
const FONT_URLS = [
  'https://fonts.googleapis.com/css2?family=Share+Tech+Mono&family=Orbitron:wght@400;700;900&family=VT323&display=swap',
];

// ── INSTALL ──
self.addEventListener('install', (event) => {
  event.waitUntil(
    Promise.all([
      // Cache app shell
      caches.open(CACHE_NAME).then((cache) => {
        return cache.addAll(PRECACHE_URLS).catch((err) => {
          console.warn('[SW] Precache partial failure:', err);
        });
      }),
      // Cache fonts
      caches.open(OFFLINE_CACHE).then((cache) => {
        return cache.addAll(FONT_URLS).catch(() => {
          // Fonts may fail offline — that's ok
        });
      }),
    ])
  );
  self.skipWaiting();
});

// ── ACTIVATE ──
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) => {
      return Promise.all(
        keys
          .filter((key) => key !== CACHE_NAME && key !== OFFLINE_CACHE)
          .map((key) => {
            console.log('[SW] Deleting old cache:', key);
            return caches.delete(key);
          })
      );
    })
  );
  self.clients.claim();
});

// ── FETCH ──
self.addEventListener('fetch', (event) => {
  const { request } = event;
  const url = new URL(request.url);

  // Let Ollama API calls pass through — never cache them
  if (url.hostname === 'localhost' || url.hostname === '127.0.0.1') {
    return; // No event.respondWith — browser handles it directly
  }

  // For navigation requests (HTML pages), use cache-first with network fallback
  if (request.mode === 'navigate') {
    event.respondWith(
      caches.match(request).then((cached) => {
        return cached || fetch(request).then((response) => {
          // Cache fresh navigations
          if (response.ok) {
            const clone = response.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(request, clone));
          }
          return response;
        }).catch(() => {
          // Serve index.html as fallback for SPA navigation
          return caches.match('./index.html');
        });
      })
    );
    return;
  }

  // For Google Fonts and static assets — cache first
  if (
    url.hostname === 'fonts.googleapis.com' ||
    url.hostname === 'fonts.gstatic.com'
  ) {
    event.respondWith(
      caches.match(request).then((cached) => {
        return cached || fetch(request).then((response) => {
          if (response.ok) {
            const clone = response.clone();
            caches.open(OFFLINE_CACHE).then((cache) => cache.put(request, clone));
          }
          return response;
        }).catch(() => cached);
      })
    );
    return;
  }

  // For all other requests — network first, fall back to cache
  if (request.method === 'GET') {
    event.respondWith(
      fetch(request).then((response) => {
        if (response.ok) {
          const clone = response.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(request, clone));
        }
        return response;
      }).catch(() => {
        return caches.match(request);
      })
    );
  }
});

// ── MESSAGE HANDLER ──
// Allows pages to send messages to the SW (e.g., force refresh)
self.addEventListener('message', (event) => {
  if (event.data?.type === 'SKIP_WAITING') {
    self.skipWaiting();
  }
  if (event.data?.type === 'CLEAR_CACHE') {
    caches.keys().then((keys) => Promise.all(keys.map((k) => caches.delete(k))));
  }
});
