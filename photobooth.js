/**
 * MeowMinum v7.0.0 — Cat Photo Booth & HD Travel Postcard Compositor (1080x1080 PNG)
 */
import { PALETTES, SPRITE_PACK } from './cat-data.js';
import { SHOP_BY_ID } from './gamification.js';
import { GACHA_BY_ID } from './features-v5.js';

const ALL_WEARABLES = { ...SHOP_BY_ID, ...GACHA_BY_ID };

function loadImg(src) {
  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

function drawPixelCat(ctx, { x, y, size, coat = 'ginger', pose = 'idle', equipped = {} }) {
  const pal = PALETTES[coat]?.colors || PALETTES.ginger.colors;
  const anim = SPRITE_PACK.animations[pose] || SPRITE_PACK.animations.idle;
  const grid = anim.frames[0];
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

export async function renderPhotoBoothCanvas({
  bgSrc,
  caption = 'Jangan lupa minum air cuy! 💧',
  badge = 'MeowMinum Studio',
  pose = 'purr',
  cats = [{ name: 'Mochi', coat: 'ginger', equipped: {} }],
} = {}) {
  const W = 1080;
  const H = 1080;
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');

  // Background artwork (cover fit)
  const bg = bgSrc ? await loadImg(bgSrc) : null;
  if (bg) {
    const scale = Math.max(W / bg.width, H / bg.height);
    const dw = bg.width * scale;
    const dh = bg.height * scale;
    ctx.drawImage(bg, (W - dw) / 2, (H - dh) / 2, dw, dh);
  } else {
    const grad = ctx.createLinearGradient(0, 0, 0, H);
    grad.addColorStop(0, '#bde9fc');
    grad.addColorStop(1, '#fff6eb');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, W, H);
  }

  // Soft decorative polaroid border
  ctx.strokeStyle = 'rgba(255,255,255,0.92)';
  ctx.lineWidth = 34;
  ctx.strokeRect(17, 17, W - 34, H - 34);

  // Top badge pill
  ctx.fillStyle = 'rgba(255,255,255,0.9)';
  ctx.beginPath();
  ctx.roundRect(62, 58, 390, 62, 31);
  ctx.fill();
  ctx.fillStyle = '#0369a1';
  ctx.font = '700 28px "Plus Jakarta Sans", sans-serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(`🐾 ${badge}`, 92, 90);

  // Draw 1, 2, or 3 pixel cats!
  const list = cats.slice(0, 3);
  if (list.length === 1) {
    drawPixelCat(ctx, { x: 310, y: 410, size: 460, coat: list[0].coat, pose, equipped: list[0].equipped });
  } else if (list.length === 2) {
    drawPixelCat(ctx, { x: 180, y: 455, size: 390, coat: list[0].coat, pose, equipped: list[0].equipped });
    drawPixelCat(ctx, { x: 525, y: 495, size: 340, coat: list[1].coat, pose, equipped: {} });
  } else {
    drawPixelCat(ctx, { x: 85, y: 505, size: 310, coat: list[1].coat, pose, equipped: {} });
    drawPixelCat(ctx, { x: 360, y: 455, size: 365, coat: list[0].coat, pose, equipped: list[0].equipped });
    drawPixelCat(ctx, { x: 695, y: 515, size: 295, coat: list[2].coat, pose, equipped: {} });
  }

  // Bottom sticker caption card
  ctx.fillStyle = 'rgba(255,255,255,0.94)';
  ctx.beginPath();
  ctx.roundRect(72, 875, W - 144, 132, 36);
  ctx.fill();

  ctx.fillStyle = '#172531';
  ctx.font = '700 40px "Fredoka", "Plus Jakarta Sans", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(caption.slice(0, 36), W / 2, 926);

  ctx.fillStyle = '#64748b';
  ctx.font = '700 24px "Plus Jakarta Sans", sans-serif';
  const names = list.map((c) => c.name).join(' • ');
  ctx.fillText(`${names}  •  MeowMinum v7`, W / 2, 976);

  return canvas;
}
