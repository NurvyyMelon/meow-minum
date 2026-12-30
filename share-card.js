/**
 * Generates a crisp 1080x1350 HD Share Card PNG for WhatsApp Status / IG Story!
 * Renders themed gradient, dressed-up pixel cat (with all equipped accessories),
 * today's hydration progress ring, streak, level badge, and 7-day mini bar chart.
 */
import { drawDressedCatFrame } from './cat-canvas.js';

const THEME_PALETTES = {
  aqua: {
    top: '#bde9fc',
    mid: '#e4f6ff',
    bot: '#f6fbff',
    card: '#ffffff',
    accent: '#0ea5e9',
    accentDark: '#0369a1',
    text: '#19242e',
    muted: '#64748b',
    track: '#e0f2fe',
    pillBg: '#e0f4fe',
  },
  sakura: {
    top: '#ffd0e2',
    mid: '#ffeaf2',
    bot: '#fff7fa',
    card: '#ffffff',
    accent: '#e55284',
    accentDark: '#b62f5f',
    text: '#361926',
    muted: '#8a5c71',
    track: '#fce0eb',
    pillBg: '#ffe6ef',
  },
  pink: {
    top: '#ffc7e7',
    mid: '#ffe7f6',
    bot: '#f4e8ff',
    card: '#ffffff',
    accent: '#ec4899',
    accentDark: '#be185d',
    text: '#351530',
    muted: '#8a5982',
    track: '#fad7eb',
    pillBg: '#fde2f1',
  },
  kyoto: {
    top: '#f6ddc0',
    mid: '#faf2e3',
    bot: '#ebf2e0',
    card: '#fffdf8',
    accent: '#c84b31',
    accentDark: '#98301b',
    text: '#282017',
    muted: '#6e6454',
    track: '#e7e0cf',
    pillBg: '#fbeae5',
  },
  tokyo: {
    top: '#11142b',
    mid: '#1e2249',
    bot: '#2c2254',
    card: '#1d223f',
    accent: '#38bdf8',
    accentDark: '#7dd3fc',
    text: '#f3f5ff',
    muted: '#9da6ce',
    track: '#2a3156',
    pillBg: 'rgba(56,189,248,0.18)',
  },
  ghibli: {
    top: '#a8e6cf',
    mid: '#dcfce7',
    bot: '#f2fdf5',
    card: '#ffffff',
    accent: '#16a34a',
    accentDark: '#15803d',
    text: '#163024',
    muted: '#557a67',
    track: '#d9f5e4',
    pillBg: '#dcfce7',
  },
  galaxy: {
    top: '#140b2d',
    mid: '#281657',
    bot: '#191b4b',
    card: '#22184a',
    accent: '#c084fc',
    accentDark: '#e9d5ff',
    text: '#f5f0ff',
    muted: '#b5a3dc',
    track: '#312466',
    pillBg: 'rgba(192,132,252,0.2)',
  },
  berry: {
    top: '#ffdce6',
    mid: '#fff4f0',
    bot: '#e3f3dc',
    card: '#ffffff',
    accent: '#e14b72',
    accentDark: '#b42c52',
    text: '#2f1f24',
    muted: '#7a6369',
    track: '#f5e6ea',
    pillBg: '#ffe8ee',
  },
};

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function fmtNum(n) {
  return new Intl.NumberFormat('id-ID').format(Math.round(n));
}

export function renderShareCardCanvas({
  theme = 'aqua',
  catName = 'Mochi',
  coat = 'ginger',
  equipped = {},
  levelInfo = { level: 1, title: 'Anak Kucing' },
  consumedMl = 0,
  targetMl = 2000,
  streak = 0,
  weekDays = [],
  dateLabel = '',
}) {
  const W = 1080;
  const H = 1350;
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');
  const pal = THEME_PALETTES[theme] || THEME_PALETTES.aqua;

  // 1. Background gradient
  const bg = ctx.createLinearGradient(0, 0, 0, H);
  bg.addColorStop(0, pal.top);
  bg.addColorStop(0.55, pal.mid);
  bg.addColorStop(1, pal.bot);
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);

  // Decorative soft bokeh circles
  ctx.save();
  ctx.fillStyle = theme === 'tokyo' ? 'rgba(56,189,248,0.12)' : 'rgba(255,255,255,0.45)';
  ctx.beginPath(); ctx.arc(150, 180, 140, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(940, 260, 110, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(920, 1160, 150, 0, Math.PI * 2); ctx.fill();
  ctx.restore();

  // 2. Top Brand Pill
  ctx.save();
  roundRect(ctx, W / 2 - 190, 68, 380, 68, 34);
  ctx.fillStyle = pal.card;
  ctx.shadowColor = 'rgba(0,0,0,0.08)';
  ctx.shadowBlur = 20;
  ctx.fill();
  ctx.restore();

  ctx.fillStyle = pal.accentDark;
  ctx.font = '800 32px "Fredoka", "Plus Jakarta Sans", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('🐾 MeowMinum', W / 2, 113);

  ctx.fillStyle = pal.muted;
  ctx.font = '600 26px "Plus Jakarta Sans", sans-serif';
  ctx.fillText(dateLabel || 'Laporan Hidrasi Hari Ini', W / 2, 186);

  // 3. Dressed-up Pixel Cat Hero (crisp 24x24 * 16 = 384x384!)
  ctx.save();
  ctx.fillStyle = theme === 'tokyo' ? 'rgba(56,189,248,0.2)' : 'rgba(255,255,255,0.72)';
  ctx.beginPath();
  ctx.ellipse(W / 2, 578, 196, 34, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  const catScale = 15;
  const catSize = 24 * catScale;
  const pct = targetMl > 0 ? Math.round((consumedMl / targetMl) * 100) : 0;
  const catPose = pct >= 100 ? 'purr' : 'paw';
  ctx.imageSmoothingEnabled = false;
  drawDressedCatFrame(ctx, {
    coat,
    pose: catPose,
    frameIdx: 1,
    equipped,
    offsetX: Math.round((W - catSize) / 2),
    offsetY: 224,
    scale: catScale,
  });

  // Cat Name + Level Pill
  const nameBadgeText = `${catName}  •  Lv.${levelInfo.level} ${levelInfo.title}`;
  ctx.save();
  roundRect(ctx, W / 2 - 280, 608, 560, 58, 29);
  ctx.fillStyle = pal.card;
  ctx.fill();
  ctx.restore();
  ctx.fillStyle = pal.text;
  ctx.font = '700 27px "Plus Jakarta Sans", sans-serif';
  ctx.fillText(nameBadgeText, W / 2, 647);

  // 4. Main Stats Card
  ctx.save();
  roundRect(ctx, 74, 704, W - 148, 514, 42);
  ctx.fillStyle = pal.card;
  ctx.shadowColor = 'rgba(0,0,0,0.09)';
  ctx.shadowBlur = 32;
  ctx.shadowOffsetY = 12;
  ctx.fill();
  ctx.restore();

  // Progress Ring on left side of card
  const cx = 258;
  const cy = 876;
  const radius = 104;
  ctx.lineWidth = 22;
  ctx.strokeStyle = pal.track;
  ctx.beginPath();
  ctx.arc(cx, cy, radius, 0, Math.PI * 2);
  ctx.stroke();

  const clampedPct = Math.min(100, pct);
  ctx.strokeStyle = pct >= 100 ? '#10b981' : pal.accent;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.arc(cx, cy, radius, -Math.PI / 2, -Math.PI / 2 + (Math.PI * 2 * clampedPct) / 100);
  ctx.stroke();

  ctx.fillStyle = pct >= 100 ? '#10b981' : pal.accentDark;
  ctx.font = '700 54px "Fredoka", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(`${pct}%`, cx, cy + 16);

  // Right stats text
  ctx.textAlign = 'left';
  ctx.fillStyle = pal.muted;
  ctx.font = '700 24px "Plus Jakarta Sans", sans-serif';
  ctx.fillText('HIDRASI HARI INI', 410, 816);

  ctx.fillStyle = pal.text;
  ctx.font = '700 66px "Fredoka", sans-serif';
  ctx.fillText(`${fmtNum(consumedMl)} ml`, 410, 892);

  ctx.fillStyle = pal.muted;
  ctx.font = '600 28px "Plus Jakarta Sans", sans-serif';
  ctx.fillText(`dari target ${fmtNum(targetMl)} ml`, 410, 936);

  // Streak chip
  roundRect(ctx, 410, 958, 300, 50, 25);
  ctx.fillStyle = pal.pillBg;
  ctx.fill();
  ctx.fillStyle = pal.accentDark;
  ctx.font = '700 25px "Plus Jakarta Sans", sans-serif';
  ctx.fillText(`🔥 Streak ${streak} Hari`, 438, 992);

  // 7-day mini bar preview at bottom of card
  const barAreaX = 136;
  const barAreaY = 1054;
  const barAreaW = W - 272;
  const barMaxH = 88;
  const days = weekDays.length === 7 ? weekDays : [];
  if (days.length) {
    const step = barAreaW / days.length;
    const barW = 46;
    days.forEach((d, idx) => {
      const bx = barAreaX + idx * step + (step - barW) / 2;
      const ratio = d.target > 0 ? Math.min(1, d.ml / d.target) : 0;
      const bh = Math.max(10, Math.round(ratio * barMaxH));

      // track
      roundRect(ctx, bx, barAreaY, barW, barMaxH, 16);
      ctx.fillStyle = pal.track;
      ctx.fill();

      // fill
      roundRect(ctx, bx, barAreaY + (barMaxH - bh), barW, bh, 16);
      ctx.fillStyle = ratio >= 1 ? '#10b981' : pal.accent;
      ctx.fill();

      ctx.fillStyle = pal.muted;
      ctx.font = '700 22px "Plus Jakarta Sans", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(d.label, bx + barW / 2, barAreaY + barMaxH + 34);
    });
  }

  // Footer
  ctx.fillStyle = pal.muted;
  ctx.font = '600 24px "Plus Jakarta Sans", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('Jaga hidrasimu setiap hari • nurvyymelon.github.io/meow-minum', W / 2, 1286);

  return canvas;
}
