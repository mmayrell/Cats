// Generates the PWA app icons used by the web manifest.
//
// We draw a simple white paw print on Wiskerpedia's accent purple and encode it
// as a PNG using only the Node.js standard library (no third-party image deps),
// keeping the project a plain static build. Re-run after changing the artwork:
//
//   node scripts/generate-icons.mjs
//
// The generated files live in public/icons/ and are referenced by the manifest.

import { deflateSync } from "node:zlib";
import { writeFileSync, mkdirSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const here = dirname(fileURLToPath(import.meta.url));
const outDir = join(here, "..", "public", "icons");
mkdirSync(outDir, { recursive: true });

// Wiskerpedia palette (matches src/styles.css).
const ACCENT = [124, 92, 255]; // #7c5cff
const WHITE = [255, 255, 255];

// CRC-32 used by the PNG chunk format.
const crcTable = (() => {
  const table = new Uint32Array(256);
  for (let n = 0; n < 256; n += 1) {
    let c = n;
    for (let k = 0; k < 8; k += 1) {
      c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    }
    table[n] = c >>> 0;
  }
  return table;
})();

function crc32(buf) {
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i += 1) {
    c = crcTable[(c ^ buf[i]) & 0xff] ^ (c >>> 8);
  }
  return (c ^ 0xffffffff) >>> 0;
}

function chunk(type, data) {
  const typeBuf = Buffer.from(type, "ascii");
  const body = Buffer.concat([typeBuf, data]);
  const out = Buffer.alloc(4 + body.length + 4);
  out.writeUInt32BE(data.length, 0);
  body.copy(out, 4);
  out.writeUInt32BE(crc32(body), 4 + body.length);
  return out;
}

function encodePng(size, pixels) {
  const signature = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);

  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(size, 0); // width
  ihdr.writeUInt32BE(size, 4); // height
  ihdr.writeUInt8(8, 8); // bit depth
  ihdr.writeUInt8(6, 9); // color type: RGBA
  ihdr.writeUInt8(0, 10); // compression
  ihdr.writeUInt8(0, 11); // filter
  ihdr.writeUInt8(0, 12); // interlace

  // Raw scanlines: each row prefixed with a filter-type byte (0 = none).
  const stride = size * 4;
  const raw = Buffer.alloc((stride + 1) * size);
  for (let y = 0; y < size; y += 1) {
    raw[y * (stride + 1)] = 0;
    pixels.copy(raw, y * (stride + 1) + 1, y * stride, y * stride + stride);
  }

  return Buffer.concat([
    signature,
    chunk("IHDR", ihdr),
    chunk("IDAT", deflateSync(raw)),
    chunk("IEND", Buffer.alloc(0)),
  ]);
}

// Soft-edged filled circle, alpha-blended over the existing pixel.
function blendCircle(pixels, size, cx, cy, r, color) {
  const r2 = r * r;
  const edge = 1.5; // anti-alias width in pixels
  for (let y = 0; y < size; y += 1) {
    for (let x = 0; x < size; x += 1) {
      const dx = x + 0.5 - cx;
      const dy = y + 0.5 - cy;
      const dist = Math.sqrt(dx * dx + dy * dy);
      let coverage = 0;
      if (dist <= r - edge) coverage = 1;
      else if (dist < r) coverage = (r - dist) / edge;
      if (coverage <= 0) continue;
      const i = (y * size + x) * 4;
      for (let c = 0; c < 3; c += 1) {
        pixels[i + c] = Math.round(pixels[i + c] * (1 - coverage) + color[c] * coverage);
      }
      pixels[i + 3] = 255;
    }
  }
  void r2;
}

function drawIcon(size) {
  const pixels = Buffer.alloc(size * size * 4);
  // Full-bleed accent background (safe for maskable icons).
  for (let i = 0; i < size * size; i += 1) {
    pixels[i * 4] = ACCENT[0];
    pixels[i * 4 + 1] = ACCENT[1];
    pixels[i * 4 + 2] = ACCENT[2];
    pixels[i * 4 + 3] = 255;
  }

  // Keep the paw inside the central ~60% so it survives maskable cropping.
  const u = size / 100;
  // Main pad.
  blendCircle(pixels, size, 50 * u, 62 * u, 17 * u, WHITE);
  // Four toe beans arranged in an arc above the pad.
  const toes = [
    [31, 40, 8],
    [43, 30, 8.5],
    [57, 30, 8.5],
    [69, 40, 8],
  ];
  for (const [tx, ty, tr] of toes) {
    blendCircle(pixels, size, tx * u, ty * u, tr * u, WHITE);
  }
  return encodePng(size, pixels);
}

const targets = [
  ["icon-192.png", 192],
  ["icon-512.png", 512],
];

for (const [name, size] of targets) {
  writeFileSync(join(outDir, name), drawIcon(size));
  console.log(`wrote public/icons/${name} (${size}x${size})`);
}
