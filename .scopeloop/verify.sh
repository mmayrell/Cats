#!/usr/bin/env bash
# Acceptance verification for the Offline Support (PWA) work.
# Exit code is the authoritative pass/fail signal.
set -euo pipefail

cd "$(dirname "$0")/.."

echo "== Installing dependencies =="
npm ci 2>/dev/null || npm install

echo "== Regenerating icons (must be deterministic / no drift) =="
npm run icons

echo "== Running dataset + PWA validation tests =="
npm test

echo "== Production build =="
npm run build

echo "== Asserting PWA artifacts are present in dist/ =="
for f in dist/manifest.webmanifest dist/sw.js dist/icons/icon-192.png dist/icons/icon-512.png; do
  if [ ! -f "$f" ]; then
    echo "MISSING expected build artifact: $f" >&2
    exit 1
  fi
done

echo "== Asserting the service worker can discover the hashed app-shell assets =="
node -e '
const fs = require("fs");
const html = fs.readFileSync("dist/index.html", "utf8");
const assets = [...html.matchAll(/(?:src|href)="(\/[^"]+\.(?:js|css|mjs))"/g)].map((m) => m[1]);
if (assets.length === 0) { console.error("No hashed assets found in dist/index.html"); process.exit(1); }
for (const a of assets) {
  const p = "dist" + a;
  if (!fs.existsSync(p)) { console.error("Referenced asset missing on disk: " + p); process.exit(1); }
}
if (!html.includes("rel=\"manifest\"")) { console.error("dist/index.html does not link the manifest"); process.exit(1); }
console.log("App shell assets discoverable and present:", assets.join(", "));
'

echo "All PWA acceptance checks passed."
