/**
 * Generates 4 crisp nearest-neighbor 192x192 PNG sprite frames of Mochi
 * directly from cat-data.js for the animated Android Home Screen Widget ViewFlipper!
 * Frame 1: Idle sitting cute
 * Frame 2: Blinking + water droplet sparkle
 * Frame 3: Happy paw wave + blue water droplet
 * Frame 4: Purring + floating pink heart!
 */
import fs from 'node:fs/promises';
import path from 'node:path';
import zlib from 'node:zlib';
import { fileURLToPath } from 'node:url';
import { SPRITE_PACK, PALETTES } from '../cat-data.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const outDir = path.resolve(__dirname, '..', 'android-widget');

function crc32(buf) {
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i++) {
    c ^= buf[i];
    for (let k = 0; k < 8; k++) {
      c = (c >>> 1) ^ (0xedb88320 & -(c & 1));
    }
  }
  return (c ^ 0xffffffff) >>> 0;
}

function pngChunk(type, data) {
  const t = Buffer.from(type, 'ascii');
  const len = Buffer.alloc(4);
  len.writeUInt32BE(data.length, 0);
  const crcBuf = Buffer.alloc(4);
  crcBuf.writeUInt32BE(crc32(Buffer.concat([t, data])), 0);
  return Buffer.concat([len, t, data, crcBuf]);
}

function encodeRgbaPng(width, height, rgba) {
  const sig = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(width, 0);
  ihdr.writeUInt32BE(height, 4);
  ihdr[8] = 8; // bit depth
  ihdr[9] = 6; // RGBA
  const raw = Buffer.alloc((width * 4 + 1) * height);
  for (let y = 0; y < height; y++) {
    const rowStart = y * (width * 4 + 1);
    raw[rowStart] = 0;
    rgba.copy(raw, rowStart + 1, y * width * 4, (y + 1) * width * 4);
  }
  const idat = zlib.deflateSync(raw, { level: 9 });
  return Buffer.concat([
    sig,
    pngChunk('IHDR', ihdr),
    pngChunk('IDAT', idat),
    pngChunk('IEND', Buffer.alloc(0)),
  ]);
}

function hexToRgba(hex) {
  const clean = hex.replace('#', '');
  return [
    parseInt(clean.slice(0, 2), 16),
    parseInt(clean.slice(2, 4), 16),
    parseInt(clean.slice(4, 6), 16),
    clean.length >= 8 ? parseInt(clean.slice(6, 8), 16) : 255,
  ];
}

function renderCatFramePng(frameGrid, paletteColors, overlayPixels = [], scale = 8) {
  const size = 24 * scale;
  const rgba = Buffer.alloc(size * size * 4);

  const setCell = (gx, gy, colorHex) => {
    if (gx < 0 || gx >= 24 || gy < 0 || gy >= 24) return;
    const [r, g, b, a] = hexToRgba(colorHex);
    for (let dy = 0; dy < scale; dy++) {
      for (let dx = 0; dx < scale; dx++) {
        const px = gx * scale + dx;
        const py = gy * scale + dy;
        const idx = (py * size + px) * 4;
        rgba[idx] = r;
        rgba[idx + 1] = g;
        rgba[idx + 2] = b;
        rgba[idx + 3] = a;
      }
    }
  };

  for (let y = 0; y < frameGrid.length; y++) {
    const row = frameGrid[y];
    for (let x = 0; x < row.length; x++) {
      const ch = row[x];
      if (ch === '.' || ch === ' ') continue;
      const col = paletteColors[ch];
      if (col) setCell(x, y, col);
    }
  }

  for (const [gx, gy, col] of overlayPixels) {
    setCell(gx, gy, col);
  }

  return encodeRgbaPng(size, size, rgba);
}

async function main() {
  await fs.mkdir(outDir, { recursive: true });
  const colors = PALETTES.ginger.colors;

  const dropOverlay = [
    [19, 3, '#38bdf8'],
    [18, 4, '#0ea5e9'], [19, 4, '#bae6fd'], [20, 4, '#0ea5e9'],
    [18, 5, '#0ea5e9'], [19, 5, '#38bdf8'], [20, 5, '#0284c7'],
    [19, 6, '#0284c7'],
  ];

  const heartOverlay = [
    [18, 3, '#fb7185'], [20, 3, '#fb7185'],
    [17, 4, '#f43f5e'], [18, 4, '#fda4af'], [19, 4, '#fb7185'], [20, 4, '#fb7185'], [21, 4, '#f43f5e'],
    [18, 5, '#f43f5e'], [19, 5, '#fb7185'], [20, 5, '#f43f5e'],
    [19, 6, '#e11d48'],
  ];

  const sparkleOverlay = [
    [3, 3, '#fde047'], [2, 4, '#fde047'], [3, 4, '#ffffff'], [4, 4, '#fde047'], [3, 5, '#fde047'],
    ...dropOverlay,
  ];

  const anims = SPRITE_PACK.animations;
  const idle0 = anims.idle.frames[0];
  const idleBlink = anims.idle.frames[2] || anims.idle.frames[1] || idle0;
  const paw1 = anims.paw?.frames[1] || anims.paw?.frames[0] || idle0;
  const purr0 = anims.purr?.frames[0] || idle0;

  const frames = [
    ['cat_widget_f1.png', idle0, []],
    ['cat_widget_f2.png', idleBlink, dropOverlay],
    ['cat_widget_f3.png', paw1, sparkleOverlay],
    ['cat_widget_f4.png', purr0, heartOverlay],
  ];

  for (const [name, grid, overlay] of frames) {
    const png = renderCatFramePng(grid, colors, overlay, 8);
    await fs.writeFile(path.join(outDir, name), png);
    console.log(`Generated ${name} (${png.length} bytes)`);
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
