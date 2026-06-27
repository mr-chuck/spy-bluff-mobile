/**
 * Generates PNG assets for Spy Bluff Mobile.
 * Run once: node assets/generate.js
 * Uses only Node.js built-ins (zlib, fs).
 */
const zlib = require('zlib');
const fs   = require('fs');
const path = require('path');

// ── CRC32 ──────────────────────────────────────────────────────────────────
const CRC_TABLE = (() => {
  const t = new Uint32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) c = (c & 1) ? 0xEDB88320 ^ (c >>> 1) : c >>> 1;
    t[n] = c;
  }
  return t;
})();

function crc32(buf) {
  let c = 0xFFFFFFFF;
  for (const b of buf) c = CRC_TABLE[(c ^ b) & 0xFF] ^ (c >>> 8);
  return (c ^ 0xFFFFFFFF) >>> 0;
}

function pngChunk(type, data) {
  const L = Buffer.alloc(4); L.writeUInt32BE(data.length);
  const T = Buffer.from(type, 'ascii');
  const C = Buffer.alloc(4); C.writeUInt32BE(crc32(Buffer.concat([T, data])));
  return Buffer.concat([L, T, data, C]);
}

// ── Pixel helpers ──────────────────────────────────────────────────────────
const PAPER   = [0xf1, 0xe8, 0xd2]; // #f1e8d2
const ACCENT  = [0xa8, 0x44, 0x2a]; // #a8442a  (terracotta)
const INK     = [0x1a, 0x16, 0x12]; // #1a1612

function makePNG(size, getPixel) {
  const sig  = Buffer.from([0x89,0x50,0x4E,0x47,0x0D,0x0A,0x1A,0x0A]);
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(size, 0); ihdr.writeUInt32BE(size, 4);
  ihdr[8] = 8; ihdr[9] = 2; // 8-bit RGB

  const rows = [];
  for (let y = 0; y < size; y++) {
    const row = Buffer.alloc(1 + size * 3);
    for (let x = 0; x < size; x++) {
      const [r,g,b] = getPixel(x, y, size);
      row[1 + x*3] = r; row[2 + x*3] = g; row[3 + x*3] = b;
    }
    rows.push(row);
  }
  const idat = zlib.deflateSync(Buffer.concat(rows), { level: 6 });
  return Buffer.concat([sig, pngChunk('IHDR',ihdr), pngChunk('IDAT',idat), pngChunk('IEND',Buffer.alloc(0))]);
}

// ── Icon design: paper bg + terracotta rounded square + "SB" dot pattern ──
function iconPixel(x, y, size) {
  const cx = size / 2, cy = size / 2;
  const margin = size * 0.12;
  const r = size * 0.22; // corner radius

  // Rounded square bounds
  const left = margin, right = size - margin;
  const top = margin, bottom = size - margin;

  function inRoundedRect(px, py) {
    if (px < left || px > right || py < top || py > bottom) return false;
    const corners = [
      [left + r, top + r], [right - r, top + r],
      [left + r, bottom - r], [right - r, bottom - r],
    ];
    for (const [cx2, cy2] of corners) {
      if (px < cx2 && py < cy2 && Math.hypot(px - cx2, py - cy2) > r) return false;
      if (px > cx2 && py < cy2 && Math.hypot(px - cx2, py - cy2) > r) return false;
      if (px < cx2 && py > cy2 && Math.hypot(px - cx2, py - cy2) > r) return false;
      if (px > cx2 && py > cy2 && Math.hypot(px - cx2, py - cy2) > r) return false;
    }
    return true;
  }

  if (inRoundedRect(x, y)) {
    // Inside: accent background
    const inner = size * 0.08;
    const dotR = size * 0.035;
    // Dot grid pattern representing "SB"
    // S pattern: 3x5 dots, left half
    const gridX = [cx - size*0.22, cx - size*0.07, cx + size*0.07, cx + size*0.22];
    const gridY = [cy - size*0.28, cy - size*0.14, cy, cy + size*0.14, cy + size*0.28];

    const S = [[0,0],[1,0],[2,0],[0,1],[1,1],[0,2],[1,2],[2,2],[2,3],[0,4],[1,4],[2,4]]; // S shape
    const B = [[0,0],[0,1],[0,2],[0,3],[0,4],[1,0],[2,0],[1,2],[2,2],[1,4],[2,4],[3,1],[3,3]]; // B shape (offset x+3)

    const sOffset = { x: cx - size*0.30, y: cy - size*0.20 };
    const bOffset = { x: cx + size*0.02, y: cy - size*0.20 };
    const step = size * 0.085;

    for (const [gx, gy] of S) {
      const px = sOffset.x + gx * step;
      const py = sOffset.y + gy * step;
      if (Math.hypot(x - px, y - py) < dotR * 1.1) return PAPER;
    }
    for (const [gx, gy] of B) {
      const px = bOffset.x + gx * step;
      const py = bOffset.y + gy * step;
      if (Math.hypot(x - px, y - py) < dotR * 1.1) return PAPER;
    }

    return ACCENT;
  }
  return PAPER;
}

// ── Splash design: paper with centered accent circle ──────────────────────
function splashPixel(x, y, size) {
  const cx = size / 2, cy = size / 2;
  const r = size * 0.18;
  const dist = Math.hypot(x - cx, y - cy);
  if (dist < r) return ACCENT;
  if (dist < r + size * 0.008) return INK;
  return PAPER;
}

// ── Generate & save ────────────────────────────────────────────────────────
const dir = path.join(__dirname);

console.log('Generating icon.png (1024×1024)...');
fs.writeFileSync(path.join(dir, 'icon.png'), makePNG(1024, iconPixel));

console.log('Generating adaptive-icon.png (1024×1024)...');
fs.writeFileSync(path.join(dir, 'adaptive-icon.png'), makePNG(1024, iconPixel));

console.log('Generating splash.png (2048×2048)...');
fs.writeFileSync(path.join(dir, 'splash.png'), makePNG(2048, splashPixel));

console.log('Done! All assets generated in assets/');
