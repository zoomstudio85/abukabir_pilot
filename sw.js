const CACHE_NAME = 'abukabir-pwa-v5';
const ASSETS_TO_CACHE = [
  './',
  './index_2.html',
  './driver_3.html',
  './manifest_2.json',
  './manifest-driver_3.json'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) =>
      Promise.all(
        ASSETS_TO_CACHE.map((asset) => cache.add(asset).catch(() => null))
      )
    )
  );
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter((key) => key !== CACHE_NAME)
            .map((key) => caches.delete(key))
        )
      )
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  const url = new URL(request.url);

  /* الطلبات للسيرفر والخرائط والخدمات الخارجية تعدّي كما هي بدون كاش */
  if (request.method !== 'GET' || url.origin !== self.location.origin) {
    return;
  }

  const isDocOrManifest =
    request.mode === 'navigate' ||
    url.pathname.endsWith('.html') ||
    url.pathname.endsWith('.json');

  const fetchReq = isDocOrManifest
    ? new Request(request, { cache: 'no-store' })
    : request;

  event.respondWith(
    fetch(fetchReq)
      .then((response) => {
        if (response && response.status === 200) {
          const clone = response.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(request, clone));
        }
        return response;
      })
      .catch(async () => {
        const cached = await caches.match(request);
        if (cached) return cached;

        if (request.mode === 'navigate') {
          const isDriver =
            url.pathname.endsWith('driver_3.html') ||
            url.pathname.endsWith('driver_2.html') ||
            url.pathname.endsWith('driver.html');
          return (
            (await caches.match(isDriver ? './driver_3.html' : './index_2.html')) ||
            (await caches.match('./')) ||
            new Response('غير متصل بالإنترنت', {
              status: 503,
              headers: { 'Content-Type': 'text/plain; charset=utf-8' }
            })
          );
        }

        return new Response('', { status: 504, statusText: 'Offline' });
      })
  );
});