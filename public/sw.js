/**
 * HerRoute — Offline-First Service Worker
 * Designed for Indian Transit Survival: Low/Zero Network Resilience
 */

const CACHE_NAME = "herroute-safety-v3";
const LEGACY_CACHE_NAME = "herroute-safety-v2";
const OFFLINE_URL = "/offline";

// Public, non-authenticated safety routes & static assets safe to precache
const PRECACHE_ASSETS = [
  "/",
  OFFLINE_URL,
  "/emergency",
  "/medical-emergency",
  "/transit-safety",
  "/stay-safety",
  "/destinations",
  "/manifest.json",
  "/icons/icon.svg",
  "/icons/website-logo.png",
  "/icons/mobile-logo.png",
  "/icons/icon-192x192.png",
  "/icons/icon-512x512.png",
];

// Never cache authenticated, PII, or RPC routes in Service Worker Cache Storage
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
  "/trip-dossier",
  "/_next/data/",
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches
      .open(CACHE_NAME)
      .then(async (cache) => {
        await Promise.allSettled(
          PRECACHE_ASSETS.map(async (assetUrl) => {
            try {
              const res = await fetch(assetUrl, { cache: "no-cache" });
              if (res && res.ok && res.status === 200 && !res.redirected) {
                await cache.put(assetUrl, res);
              }
            } catch {
              // Individual asset failure must not abort installation of /offline & /emergency
            }
          })
        );
      })
      .then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys.map((key) => {
            if (key !== CACHE_NAME || key === LEGACY_CACHE_NAME) {
              return caches.delete(key);
            }
          })
        )
      )
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (event) => {
  const req = event.request;
  const url = new URL(req.url);

  // Bypass non-GET, cross-origin, Next-Action RPCs, and sensitive authenticated paths
  if (
    req.method !== "GET" ||
    url.origin !== self.location.origin ||
    req.headers.has("Next-Action")
  ) {
    return;
  }

  const isSensitive = SENSITIVE_PREFIXES.some((prefix) =>
    url.pathname.startsWith(prefix)
  );

  // For sensitive/authenticated navigations when offline, serve the /offline survival hub
  if (isSensitive) {
    if (req.mode === "navigate") {
      event.respondWith(
        fetch(req).catch(async () => {
          const cache = await caches.open(CACHE_NAME);
          return (await cache.match(OFFLINE_URL)) || Response.error();
        })
      );
    }
    return;
  }

  // Handle public HTML navigation requests (network-first + runtime cache; fallback to cached page or /offline)
  if (req.mode === "navigate") {
    event.respondWith(
      fetch(req)
        .then((networkResponse) => {
          if (
            networkResponse &&
            networkResponse.ok &&
            networkResponse.status === 200 &&
            !networkResponse.redirected
          ) {
            const resClone = networkResponse.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(req, resClone));
          }
          return networkResponse;
        })
        .catch(async () => {
          const cache = await caches.open(CACHE_NAME);
          const cachedPage = await cache.match(req);
          if (cachedPage) return cachedPage;
          const offlinePage = await cache.match(OFFLINE_URL);
          return offlinePage || Response.error();
        })
    );
    return;
  }

  // Handle static assets, JS/CSS chunks & icons (cache-first for immutable assets)
  if (
    url.pathname.startsWith("/_next/static/") ||
    url.pathname.startsWith("/icons/") ||
    url.pathname.endsWith(".svg") ||
    url.pathname.endsWith(".png") ||
    url.pathname.endsWith(".webp") ||
    url.pathname.endsWith(".woff2")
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
