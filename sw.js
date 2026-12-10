/* learn service worker: internetsiz çalışma */
const CACHE = 'mektebi-v40';
const ASSETS = [
  './', 'index.html', 'css/style.css', 'js/data.js', 'js/app.js', 'js/icons.js', 'manifest.webmanifest',
  'icons/icon-192.png', 'icons/icon-512.png', 'icons/maskable-512.png', 'icons/apple-touch-icon.png', 'icons/favicon.png', 'icons/logo.png',
  'fonts/cardo-Regular.woff', 'fonts/tnr-Regular.woff', 'fonts/tnr-Bold.woff', 'fonts/tnr-Italic.woff', 'fonts/tnr-BoldItalic.woff'
];
self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(ASSETS)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
// Önce ağ (güncel içerik), ağ yoksa önbellek.
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(
    fetch(e.request).then(r => {
      const copy = r.clone();
      caches.open(CACHE).then(c => c.put(e.request, copy));
      return r;
    }).catch(() => caches.match(e.request, { ignoreSearch: true }).then(r => r || caches.match('index.html')))
  );
});
