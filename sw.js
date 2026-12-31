/* ============================================================================
 * JLPT N2 PWA SERVICE WORKER (sw.js)
 * - Network-First cho HTML (luôn nhận bản cập nhật mới sau mỗi lần push, vẫn chạy offline)
 * - Stale-While-Revalidate cho data JSON, JS modules & brand assets (tải tức thì < 50ms)
 * - Bỏ qua hoàn toàn API động (/api/tts, Supabase, Google Sheets)
 * ============================================================================ */
const CACHE_NAME = 'jlpt-n1-pwa-v2';
const CORE_ASSETS = [
  './',
  './index.html',
  './manifest.json',
  './data/fsrs6.js?v=1'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) => cache.addAll(CORE_ASSETS).catch(() => {}))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
    ).then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;

  const url = new URL(req.url);
  // Chỉ xử lý cùng origin; bỏ qua API động (tts, netlify functions, supabase)
  if (url.origin !== self.location.origin) return;
  if (url.pathname.startsWith('/api/') || url.pathname.startsWith('/.netlify/')) return;

  // Navigation / index.html: Network-First
  if (req.mode === 'navigate' || url.pathname === '/' || url.pathname.endsWith('/index.html')) {
    event.respondWith(
      fetch(req)
        .then((res) => {
          if (res && res.status === 200) {
            const clone = res.clone();
            caches.open(CACHE_NAME).then((c) => c.put(req, clone)).catch(() => {});
          }
          return res;
        })
        .catch(() => caches.match(req).then((r) => r || caches.match('./index.html')))
    );
    return;
  }

  // Static data JSON, JS modules, images: Stale-While-Revalidate
  if (url.pathname.includes('/data/')) {
    event.respondWith(
      caches.open(CACHE_NAME).then((cache) =>
        cache.match(req).then((cached) => {
          const networkPromise = fetch(req)
            .then((res) => {
              if (res && res.status === 200) cache.put(req, res.clone()).catch(() => {});
              return res;
            })
            .catch(() => cached);
          return cached || networkPromise;
        })
      )
    );
  }
});
