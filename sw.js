const CACHE_NAME = "fortune-current-pwa-20270103-v29-local";
const APP_SHELL = [
  "./", "./index.html", "./styles.css?v=20270101_learning2", "./config.js?v=20261229_hk2", "./app.js?v=20270103_fix29", "./pwa.js?v=20260901_hao_parser_5",
  "./manifest.json", "./offline.html", "./icons/icon-192.png", "./icons/icon-512.png",
  "./icons/maskable-512.png"
];

self.addEventListener("install", (event) => {
  self.skipWaiting();
  event.waitUntil(caches.open(CACHE_NAME).then((cache) => cache.addAll(APP_SHELL)));
});

self.addEventListener("activate", (event) => {
  event.waitUntil(caches.keys().then((keys) => Promise.all(
    keys.filter((key) => key.startsWith("fortune-current-pwa-") && key !== CACHE_NAME).map((key) => caches.delete(key))
  )).then(() => self.clients.claim()));
});

self.addEventListener("fetch", (event) => {
  if (event.request.method !== "GET" || event.request.destination === "video" || event.request.headers.has("range")) return;
  const url = new URL(event.request.url);
  if (url.origin !== self.location.origin || url.pathname.includes("/api/")) return;
  if (event.request.mode === "navigate") {
    event.respondWith(fetch(event.request, {cache:"no-cache"}).then((response) => {
      if (!response.ok) throw Error("offline");
      const copy=response.clone();
      caches.open(CACHE_NAME).then((cache) => cache.put("./index.html", copy));
      return response;
    }).catch(() => caches.match("./index.html").then((response) => response || caches.match("./offline.html"))));
    return;
  }
  event.respondWith(caches.match(event.request).then((cached) => cached || fetch(event.request).then((response) => {
    if (response.ok) caches.open(CACHE_NAME).then((cache) => cache.put(event.request, response.clone()));
    return response;
  })));
});
