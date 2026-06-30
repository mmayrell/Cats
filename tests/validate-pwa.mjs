// Validates the Progressive Web App scaffolding so the site stays installable
// and offline-capable. Run with: node tests/validate-pwa.mjs
// No third-party dependencies; uses only the Node.js standard library.

import { readFileSync, existsSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const here = dirname(fileURLToPath(import.meta.url));
const root = join(here, "..");

const errors = [];
const fail = (message) => errors.push(message);
const read = (relativePath) => readFileSync(join(root, relativePath), "utf8");
const exists = (relativePath) => existsSync(join(root, relativePath));

// 1. Web app manifest: installability essentials.
let manifest;
try {
  manifest = JSON.parse(read("public/manifest.webmanifest"));
} catch {
  fail("public/manifest.webmanifest is missing or not valid JSON");
}

if (manifest) {
  for (const field of ["name", "short_name", "start_url", "display", "theme_color"]) {
    if (!manifest[field]) fail(`manifest is missing required field "${field}"`);
  }
  if (manifest.display !== "standalone") {
    fail(`manifest "display" should be "standalone" for installability (got "${manifest.display}")`);
  }

  const icons = Array.isArray(manifest.icons) ? manifest.icons : [];
  for (const size of ["192x192", "512x512"]) {
    if (!icons.some((icon) => icon.sizes === size)) {
      fail(`manifest must declare a ${size} icon for installability`);
    }
  }
  if (!icons.some((icon) => String(icon.purpose || "").includes("maskable"))) {
    fail("manifest should declare at least one maskable icon");
  }
  for (const icon of icons) {
    if (icon.src && icon.src.startsWith("/") && !exists(join("public", icon.src))) {
      fail(`manifest icon file is missing: public${icon.src}`);
    }
  }
}

// 2. Service worker: caches the shell and handles fetch + lifecycle + updates.
if (!exists("public/sw.js")) {
  fail("public/sw.js (service worker) is missing");
} else {
  const sw = read("public/sw.js");
  for (const [label, listener] of [
    ["install", "addEventListener(\"install\""],
    ["activate", "addEventListener(\"activate\""],
    ["fetch", "addEventListener(\"fetch\""],
  ]) {
    if (!sw.includes(listener)) fail(`service worker has no "${label}" handler`);
  }
  if (!sw.includes("SKIP_WAITING")) {
    fail("service worker needs a SKIP_WAITING message handler for the update flow");
  }
  if (!sw.includes("caches.open")) {
    fail("service worker should open a cache to store the app shell");
  }
}

// 3. HTML wiring: manifest link + theme color so browsers offer installation.
const html = read("index.html");
if (!html.includes("rel=\"manifest\"")) fail("index.html does not link the web manifest");
if (!html.includes("name=\"theme-color\"")) fail("index.html is missing a theme-color meta tag");

// 4. App registers the worker and exposes offline/update affordances.
if (!exists("src/usePwa.js")) {
  fail("src/usePwa.js (service worker registration hook) is missing");
} else {
  const hook = read("src/usePwa.js");
  if (!hook.includes("serviceWorker.register")) {
    fail("usePwa hook does not register the service worker");
  }
}
const app = read("src/App.jsx");
if (!app.includes("usePwa")) fail("App.jsx does not use the usePwa hook");
if (!app.includes("pwa-offline")) fail("App.jsx does not render an offline indicator");
if (!app.includes("pwa-update")) fail("App.jsx does not render an update prompt");

if (errors.length > 0) {
  console.error("PWA validation failed:");
  for (const message of errors) console.error(`  - ${message}`);
  process.exit(1);
}

console.log("PWA validation passed.");
