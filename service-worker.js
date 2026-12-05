const CACHE_NAME = "mochis-pwa-v5";
const BASE = self.registration.scope;
const urlsToCache = ["./", "./index.html", "./manifest.json", "./service-worker.js", "./mochis-icon-192.png", "./mochis-icon-512.png", "./menu.html", "./pedidos.html", "./promos.html", "./logo.jpeg", "./1.jpeg", "./3.jpeg", "./4.jpeg", "./5.jpeg", "./6.jpeg"];
self.addEventListener("install", event => {
  event.waitUntil(caches.open(CACHE_NAME).then(async cache => {
    // No fallar la instalación completa si una página opcional aún no está subida.
    await Promise.all(urlsToCache.map(url => cache.add(new URL(url, BASE).href).catch(() => null)));
  }).then(() => self.skipWaiting()));
});
self.addEventListener("activate", event => {
  event.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(key => key !== CACHE_NAME).map(key => caches.delete(key)))).then(() => self.clients.claim()));
});
self.addEventListener("fetch", event => {
  if (event.request.method !== "GET" || new URL(event.request.url).origin !== self.location.origin) return;
  event.respondWith(fetch(event.request).then(response => {
    if (response && response.ok) caches.open(CACHE_NAME).then(cache => cache.put(event.request, response.clone()));
    return response;
  }).catch(() => caches.match(event.request).then(cached => cached || caches.match(new URL("./index.html", BASE).href))));
});
