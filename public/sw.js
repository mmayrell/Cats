// Wiskerpedia service worker.
//
// Makes the app installable and usable offline by caching the app shell (the
// HTML, hashed JS/CSS bundles, manifest, and icons) plus, at runtime, any breed
// images that have been viewed. The curated breed dataset is bundled into the
// app's JS, so caching the shell also caches the data.
//
// Update path: bump CACHE_VERSION on each deploy-worthy change. The new worker
// pre-caches the fresh shell on install, then `skipWaiting()` (triggered by the
// page) activates it and reloads controlled clients — no hard refresh needed.

const CACHE_VERSION = "v1";
const SHELL_CACHE = `wiskerpedia-shell-${CACHE_VERSION}`;
const IMAGE_CACHE = "wiskerpedia-images"; // version-independent so images survive updates

// Files we can name up front. Hashed build assets are discovered from the HTML
// during install (see precacheShell), so we don't need to know their names.
const CORE_ASSETS = [
  "/",
  "/index.html",
  "/manifest.webmanifest",
  "/icons/icon-192.png",
  "/icons/icon-512.png",
];

async function precacheShell() {
  const cache = await caches.open(SHELL_CACHE);
  await cache.addAll(CORE_ASSETS);
  // Discover the hashed JS/CSS the app shell references and cache them too, so a
  // brand-new visitor is fully covered offline after the very first load.
  try {
    const response = await fetch("/index.html", { cache: "no-cache" });
    if (response.ok) {
      const html = await response.text();
      const assets = [
        ...html.matchAll(/(?:src|href)="(\/[^"]+\.(?:js|css|mjs))"/g),
      ].map((match) => match[1]);
      await Promise.all(
        [...new Set(assets)].map((url) =>
          cache.add(url).catch(() => {
            /* a missing asset shouldn't fail the whole install */
          })
        )
      );
    }
  } catch {
    /* offline at install time — the core assets are enough to start */
  }
}

self.addEventListener("install", (event) => {
  event.waitUntil(precacheShell());
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    (async () => {
      const keys = await caches.keys();
      await Promise.all(
        keys
          .filter(
            (key) =>
              key.startsWith("wiskerpedia-shell-") && key !== SHELL_CACHE
          )
          .map((key) => caches.delete(key))
      );
      await self.clients.claim();
    })()
  );
});

// The page tells a waiting worker to take over immediately.
self.addEventListener("message", (event) => {
  if (event.data === "SKIP_WAITING") self.skipWaiting();
});

// Navigations: network-first so users get fresh content online, falling back to
// the cached shell offline.
async function handleNavigation(request) {
  const cache = await caches.open(SHELL_CACHE);
  try {
    const response = await fetch(request);
    cache.put("/index.html", response.clone());
    return response;
  } catch {
    return (
      (await cache.match(request)) ||
      (await cache.match("/index.html")) ||
      Response.error()
    );
  }
}

// Static assets: stale-while-revalidate — instant from cache, refreshed in the
// background.
async function handleAsset(request) {
  const cache = await caches.open(SHELL_CACHE);
  const cached = await cache.match(request);
  const network = fetch(request)
    .then((response) => {
      if (response && response.ok) cache.put(request, response.clone());
      return response;
    })
    .catch(() => null);
  return cached || (await network) || Response.error();
}

// Images (e.g. breed photos): cache-first into a long-lived cache so previously
// viewed images load offline.
async function handleImage(request) {
  const cache = await caches.open(IMAGE_CACHE);
  const cached = await cache.match(request);
  if (cached) return cached;
  try {
    const response = await fetch(request);
    if (response && (response.ok || response.type === "opaque")) {
      cache.put(request, response.clone());
    }
    return response;
  } catch {
    return cached || Response.error();
  }
}

self.addEventListener("fetch", (event) => {
  const { request } = event;
  if (request.method !== "GET") return;

  const url = new URL(request.url);
  const sameOrigin = url.origin === self.location.origin;

  if (request.mode === "navigate") {
    event.respondWith(handleNavigation(request));
    return;
  }

  if (request.destination === "image") {
    event.respondWith(handleImage(request));
    return;
  }

  if (sameOrigin) {
    event.respondWith(handleAsset(request));
  }
});
