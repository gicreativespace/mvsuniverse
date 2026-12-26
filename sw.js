const CACHE = 'mvs-universe-shell-v1';
const ROOT = new URL('./', self.location.href);
const files = ['./','index.html','home.html','site.webmanifest','assets/css/mvs-global.css','assets/js/mvs-global.js','assets/images/universe-background.webp','assets/logo/mvs-universe-logo.webp','assets/logo/favicon.ico','assets/logo/apple-touch-icon.png'];
self.addEventListener('install', event => {
  event.waitUntil(caches.open(CACHE).then(cache => Promise.all(files.map(path => cache.add(new URL(path, ROOT).href).catch(() => {})))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', event => {
  event.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(key => key.startsWith('mvs-universe-shell-') && key !== CACHE).map(key => caches.delete(key)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', event => {
  const request = event.request, url = new URL(request.url);
  if (request.method !== 'GET' || url.origin !== ROOT.origin || !url.pathname.startsWith(ROOT.pathname)) return;
  event.respondWith((async () => {
    const cache = await caches.open(CACHE);
    try {
      const response = await fetch(request);
      if (response.ok) await cache.put(request, response.clone());
      return response;
    } catch (_) {
      return (await cache.match(request)) || (request.mode === 'navigate' ? (await cache.match(new URL('index.html', ROOT).href)) : null) || Response.error();
    }
  })());
});
