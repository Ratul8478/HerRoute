/**
 * HerRoute — Offline-First Service Worker
 * Designed for Indian Transit Survival: Low/Zero Network Resilience
 */

const CACHE_NAME = "herroute-safety-v2";
const OFFLINE_URL = "/offline";

const PRECACHE_ASSETS = [
  "/",
  OFFLINE_URL,
  "/emergency",
  "/trip-dossier",
  "/medical-emergency",
  "/legal-rights",
  "/transit-safety",
  "/manifest.json",
  "/icons/icon.svg",
  "/icons/icon-192x192.png",
  "/icons/icon-512x512.png",
];

const SENSITIVE_PREFIXES = [
  "/api/",
  "/admin",
  "/login",
  "/register",
  "/forgot-password",
  "/profile",
  "/trusted-contacts",
  "/trips",
  "/check-ins",
  "/_next/data/",
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      return cache.addAll(PRECACHE_ASSETS);
    }).then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) => {
      return Promise.all(
        keys.map((key) => {
          if (key !== CACHE_NAME) {
            return caches.delete(key);
          }
        })
      );
    }).then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (event) => {
  const req = event.request;
  const url = new URL(req.url);

  // Bypass non-GET, cross-origin, Next-Action RPCs, and sensitive authenticated paths
  if (
    req.method !== "GET" ||
    url.origin !== self.location.origin ||
    req.headers.has("Next-Action") ||
    SENSITIVE_PREFIXES.some((prefix) => url.pathname.startsWith(prefix))
  ) {
    return;
  }

  // Handle HTML navigation requests (network-first; fallback to precached safety/offline pages only)
  if (req.mode === "navigate") {
    event.respondWith(
      fetch(req).catch(async () => {
        const cache = await caches.open(CACHE_NAME);
        const cachedEmergency = await cache.match(req);
        if (cachedEmergency) return cachedEmergency;
        const offlinePage = await cache.match(OFFLINE_URL);
        return offlinePage || Response.error();
      })
    );
    return;
  }

  // Handle static assets & icons only (cache-first for immutable assets)
  if (
    url.pathname.startsWith("/_next/static/") ||
    url.pathname.startsWith("/icons/") ||
    url.pathname.endsWith(".svg") ||
    url.pathname.endsWith(".png")
  ) {
    event.respondWith(
      caches.match(req).then((cachedResponse) => {
        if (cachedResponse) return cachedResponse;
        return fetch(req).then((networkResponse) => {
          if (networkResponse && networkResponse.status === 200) {
            const resClone = networkResponse.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(req, resClone));
          }
          return networkResponse;
        });
      })
    );
    return;
  }
});
