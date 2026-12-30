/**
 * MeowMinum v8.0.0 — Official Cat ID Card ("Kartu KTP Kucing") HD Generator (1080x680 PNG)
 */
import { PALETTES, SPRITE_PACK } from './cat-data.js';
import { SHOP_BY_ID } from './gamification.js';
import { GACHA_BY_ID } from './features-v5.js';

const ALL_WEARABLES = { ...SHOP_BY_ID, ...GACHA_BY_ID };

function drawPixelCat(ctx, { x, y, size, coat = 'ginger', equipped = {} }) {
  const pal = PALETTES[coat]?.colors || PALETTES.ginger.colors;
  const grid = SPRITE_PACK.animations.purr.frames[0];
  const cell = size / 24;

  for (let r = 0; r < grid.length; r++) {
    const row = grid[r];
    for (let c = 0; c < row.length; c++) {
      const ch = row[c];
      if (ch === '.' || ch === ' ') continue;
      const col = pal[ch];
      if (!col) continue;
      ctx.fillStyle = col;
      ctx.fillRect(Math.floor(x + c * cell), Math.floor(y + r * cell), Math.ceil(cell), Math.ceil(cell));
    }
  }

  for (const slot of ['neck', 'eyes', 'head']) {
    const item = equipped?.[slot] ? ALL_WEARABLES[equipped[slot]] : null;
    if (!item?.rows) continue;
    for (const [r, c0, pat] of item.rows) {
      for (let i = 0; i < pat.length; i++) {
        const ch = pat[i];
        if (ch === '.') continue;
        const col = item.colors?.[ch];
        if (!col) continue;
        ctx.fillStyle = col;
        ctx.fillRect(Math.floor(x + (c0 + i) * cell), Math.floor(y + r * cell), Math.ceil(cell), Math.ceil(cell));
      }
    }
  }
}

export function renderCatIdCardCanvas({
  catName = 'Mochi',
  coat = 'ginger',
  equipped = {},
  level = 1,
  rankTitle = '🌱 Kucing Pemula Segar',
  personalityName = 'Cuy Santai',
  lifetimeLiters = 0,
  streak = 0,
  adoptedDate = '2026',
  catCount = 1,
  idNumber = 'MM-2026-0001',
} = {}) {
  const W = 1080;
  const H = 680;
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');

  // Holographic pastel card gradient
  const bg = ctx.createLinearGradient(0, 0, W, H);
  bg.addColorStop(0, '#dff4ff');
  bg.addColorStop(0.5, '#fff6fb');
  bg.addColorStop(1, '#fef9d7');
  ctx.fillStyle = bg;
  ctx.beginPath();
  ctx.roundRect(0, 0, W, H, 42);
  ctx.fill();

  // Subtle decorative circles
  ctx.fillStyle = 'rgba(14, 165, 233, 0.08)';
  ctx.beginPath();
  ctx.arc(920, 120, 210, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(236, 72, 153, 0.08)';
  ctx.beginPath();
  ctx.arc(160, 610, 180, 0, Math.PI * 2);
  ctx.fill();

  // Outer metallic border
  ctx.strokeStyle = '#38bdf8';
  ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.roundRect(18, 18, W - 36, H - 36, 34);
  ctx.stroke();

  // Top Official Header Bar
  const hdr = ctx.createLinearGradient(34, 34, W - 34, 134);
  hdr.addColorStop(0, '#0284c7');
  hdr.addColorStop(1, '#0ea5e9');
  ctx.fillStyle = hdr;
  ctx.beginPath();
  ctx.roundRect(34, 34, W - 68, 102, 24);
  ctx.fill();

  ctx.fillStyle = '#ffffff';
  ctx.font = '700 32px "Fredoka", "Plus Jakarta Sans", sans-serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText('🐾 REPUBLIK HIDRASI MEOWMINUM', 64, 72);

  ctx.font = '700 20px "Plus Jakarta Sans", sans-serif';
  ctx.fillStyle = 'rgba(255,255,255,0.9)';
  ctx.fillText(`KARTU TANDA KUCING RESMI  •  NO: ${idNumber}`, 64, 108);

  // Portrait Photo Box (Right Side like real KTP!)
  ctx.fillStyle = '#ffffff';
  ctx.strokeStyle = '#bae6fd';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.roundRect(710, 168, 310, 355, 28);
  ctx.fill();
  ctx.stroke();

  const photoGrad = ctx.createLinearGradient(710, 168, 710, 523);
  photoGrad.addColorStop(0, '#e0f2fe');
  photoGrad.addColorStop(1, '#fce7f3');
  ctx.fillStyle = photoGrad;
  ctx.beginPath();
  ctx.roundRect(722, 180, 286, 270, 20);
  ctx.fill();

  drawPixelCat(ctx, { x: 745, y: 192, size: 244, coat, equipped });

  ctx.fillStyle = '#0369a1';
  ctx.font = '800 22px "Plus Jakarta Sans", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(`Lv.${level} • ${PALETTES[coat]?.name || 'Ginger'}`, 865, 486);

  // Left Data Fields (KTP Style!)
  const fields = [
    ['NAMA KUCING', catName],
    ['GELAR SULTAN', rankTitle],
    ['RAS / KEPRIBADIAN', `${PALETTES[coat]?.name || 'Ginger'} • ${personalityName}`],
    ['TOTAL AIR SEUMUR HIDUP', `${lifetimeLiters.toFixed(1).replace('.', ',')} Liter 💧`],
    ['REKOR STREAK / KELUARGA', `🔥 ${streak} Hari  •  ${catCount} Ekor Kucing`],
    ['BERLAKU SEJAK', `${adoptedDate} (SEUMUR HIDUP)`],
  ];

  ctx.textAlign = 'left';
  fields.forEach(([label, val], idx) => {
    const y = 186 + idx * 72;
    ctx.fillStyle = '#64748b';
    ctx.font = '800 16px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(label, 58, y);

    ctx.fillStyle = '#0f172a';
    ctx.font = '700 27px "Fredoka", "Plus Jakarta Sans", sans-serif';
    ctx.fillText(String(val).slice(0, 34), 58, y + 32);
  });

  // Footer Stamp
  ctx.fillStyle = 'rgba(14, 165, 233, 0.14)';
  ctx.beginPath();
  ctx.roundRect(34, 600, W - 68, 46, 16);
  ctx.fill();
  ctx.fillStyle = '#0369a1';
  ctx.font = '800 19px "Plus Jakarta Sans", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('✓ TERVERIFIKASI SEHAT & RAJIN MINUM AIR — MEOWMINUM v8.0', W / 2, 624);

  return canvas;
}
