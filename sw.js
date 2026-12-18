const CACHE_NAME = 'abukabir-pwa-v3';
const ASSETS_TO_CACHE = [
  './',
  './index.html',
  './driver.html',
  './manifest.json',
  './manifest-driver.json'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    /* لو ملف مش موجود مش بنفشّل التثبيت كله */
    caches.open(CACHE_NAME).then((cache) => Promise.all(ASSETS_TO_CACHE.map((a) => cache.add(a).catch(() => null))))
  );
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((key) => key !== CACHE_NAME).map((key) => caches.delete(key)))
    )
  );
  self.clients.claim();
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  const url = new URL(request.url);

  /* الطلبات للسيرفر والخرائط والخدمات الخارجية بتعدّي زي ما هي (مفيهاش كاش) */
  if (request.method !== 'GET' || url.origin !== self.location.origin) {
    return;
  }

  event.respondWith(
    fetch(request)
      .then((response) => {
        if (response && response.status === 200) {
          const clone = response.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(request, clone));
        }
        return response;
      })
      .catch(() =>
        caches.match(request).then((cached) => {
          if (cached) return cached;
          /* أوفلاين: صفحة السواق ترجع لصفحة السواق، وغيرها لصفحة العميل */
          if (request.mode === 'navigate') {
            return caches.match(url.pathname.endsWith('driver.html') ? './driver.html' : './index.html');
          }
          return undefined;
        })
      )
  );
});
