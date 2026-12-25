/* MASAR PWA service worker: cache the shell only; never cache Supabase data. */
const CACHE_NAME = "masar-shell-v6";

const APP_SHELL = [
  "/", "/index.html", "/styles.css", "/assistant.css", "/data.js",
  "/places-data.js", "/admin-data.js", "/destination-media.js", "/seo.js", "/app.js", "/router.js",
  "/supabase-config.js", "/supabase-public.js", "/reviews.js", "/contacts.js",
  "/assistant-engine.js", "/robot-chest-fix.js", "/assistant.js",
  "/robot3d.js",
  "/map-preview.html", "/map-preview/map-preview.css", "/map-preview/map-preview.js",
  "/logo-green.png", "/pwa-icon-192.png", "/pwa-icon-512.png",
  "/apple-touch-icon.png", "/manifest.webmanifest"
];

self.addEventListener("install", event => {
  event.waitUntil(
    caches.open(CACHE_NAME).then(cache => cache.addAll(APP_SHELL))
  );
  self.skipWaiting();
});

self.addEventListener("activate", event => {
  event.waitUntil(
    caches.keys().then(keys =>
      Promise.all(
        keys.filter(key => key !== CACHE_NAME).map(key => caches.delete(key))
      )
    )
  );
  self.clients.claim();
});

self.addEventListener("fetch", event => {
  const request = event.request;

  if (request.method !== "GET") return;

  const url = new URL(request.url);

  if (url.origin !== self.location.origin) return;

  if (request.mode === "navigate") {
    event.respondWith(
      fetch(request).then(response => {
        // نخزّن الصفحة الرئيسية فقط كنسخة احتياطية للعمل دون اتصال
        if (response && response.ok && url.pathname === "/") {
          const copy = response.clone();
          caches.open(CACHE_NAME).then(cache =>
            cache.put("/index.html", copy)
          );
        }
        return response;
      }).catch(async () =>
        (await caches.match("/index.html")) || Response.error()
      )
    );
    return;
  }

  event.respondWith(
    fetch(request).then(response => {
      if (response && response.ok && response.type === "basic") {
        const copy = response.clone();
        caches.open(CACHE_NAME).then(cache =>
          cache.put(request, copy)
        );
      }
      return response;
    }).catch(async () =>
      (await caches.match(request)) || Response.error()
    )
  );
});
