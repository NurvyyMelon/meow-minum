/**
 * Interactive 24x24 pixel cat canvas engine for MeowMinum v3.0.0.
 * Reuses the exact sprite frames & 4 palettes from pixel-cat,
 * PLUS renders live pixel-art wearable accessories (head, eyes, neck)!
 */
import { GRID_WIDTH, GRID_HEIGHT, PALETTES, PALETTE_IDS, SPRITE_PACK } from './cat-data.js';
import { SHOP_BY_ID } from './gamification.js';
import { GACHA_BY_ID } from './features-v5.js';

const ALL_WEARABLES_BY_ID = { ...SHOP_BY_ID, ...GACHA_BY_ID };

const HEART_SHAPE = [
  '.H.H.',
  'HHHHH',
  'HHHHH',
  '.HHH.',
  '..H..',
];

const DROP_SHAPE = [
  '..D..',
  '.DLD.',
  'DLLDD',
  'DDDDD',
  '.DDD.',
];

const STAR_SHAPE = [
  '..S..',
  '.SSS.',
  'SSYSS',
  '.SSS.',
  '..S..',
];

function parseHexToRgbaCss(hex) {
  if (!hex) return null;
  let s = hex.startsWith('#') ? hex.slice(1) : hex;
  if (s.length === 6) s += 'ff';
  const r = parseInt(s.slice(0, 2), 16);
  const g = parseInt(s.slice(2, 4), 16);
  const b = parseInt(s.slice(4, 6), 16);
  const a = parseInt(s.slice(6, 8), 16);
  return `rgba(${r},${g},${b},${(a / 255).toFixed(4)})`;
}

function buildColorCache() {
  const cache = {};
  for (const id of PALETTE_IDS) {
    const map = {};
    const colors = PALETTES[id]?.colors || {};
    for (const [sym, hex] of Object.entries(colors)) {
      map[sym] = parseHexToRgbaCss(hex);
    }
    cache[id] = map;
  }
  return cache;
}

const ACCESSORY_COLOR_CACHE = {};
for (const [id, item] of Object.entries(ALL_WEARABLES_BY_ID)) {
  if (!item.colors) continue;
  const map = {};
  for (const [sym, hex] of Object.entries(item.colors)) {
    map[sym] = parseHexToRgbaCss(hex);
  }
  ACCESSORY_COLOR_CACHE[id] = map;
}

/**
 * Draws a single 24x24 cat frame + equipped pixel-art accessories onto any 2D canvas context.
 * Exported so Share Card PNG generator renders the EXACT same dressed-up Mochi!
 */
export function drawDressedCatFrame(ctx, {
  coat = 'ginger',
  pose = 'idle',
  frameIdx = 0,
  equipped = {},
  offsetX = 0,
  offsetY = 0,
  scale = 12,
  colorCache = null,
}) {
  const cache = colorCache || buildColorCache();
  const anim = SPRITE_PACK.animations[pose] || SPRITE_PACK.animations.idle;
  const frame = anim.frames[frameIdx % anim.frames.length];
  const colors = cache[coat] || {};

  for (let r = 0; r < GRID_HEIGHT; r++) {
    const row = frame[r];
    for (let c = 0; c < GRID_WIDTH; c++) {
      const ch = row[c];
      if (ch === '.') continue;
      const fill = colors[ch];
      if (!fill) continue;
      ctx.fillStyle = fill;
      ctx.fillRect(offsetX + c * scale, offsetY + r * scale, scale, scale);
    }
  }

  // Skip seated overlays only when cat is curled in sleep loaf (except subtle neck/head)
  if (pose === 'sleep') return;

  // Match subtle 1px head bob on idle frame 2
  const headBobY = pose === 'idle' && frameIdx % anim.frames.length === 2 ? 1 : 0;

  const slots = [
    { id: equipped?.neck, dy: 0 },
    { id: equipped?.eyes, dy: headBobY },
    { id: equipped?.head, dy: headBobY },
  ];

  for (const s of slots) {
    if (!s.id) continue;
    const item = ALL_WEARABLES_BY_ID[s.id];
    const itemColors = ACCESSORY_COLOR_CACHE[s.id];
    if (!item || !item.rows || !itemColors) continue;
    for (const [rowIdx, colIdx, pattern] of item.rows) {
      const r = rowIdx + s.dy;
      if (r < 0 || r >= GRID_HEIGHT) continue;
      for (let i = 0; i < pattern.length; i++) {
        const ch = pattern[i];
        if (ch === '.') continue;
        const fill = itemColors[ch];
        if (!fill) continue;
        const c = colIdx + i;
        if (c < 0 || c >= GRID_WIDTH) continue;
        ctx.fillStyle = fill;
        ctx.fillRect(offsetX + c * scale, offsetY + r * scale, scale, scale);
      }
    }
  }
}

export function createCatStage(canvas) {
  const ctx = canvas.getContext('2d');
  const colorCache = buildColorCache();
  const scale = canvas.width / GRID_WIDTH;
  const reducedMotion =
    typeof window !== 'undefined' &&
    window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

  let coat = 'ginger';
  let equipped = {};
  let basePose = 'idle';
  let activePose = 'idle';
  let overrideUntil = 0;
  let nextBlinkAt = performance.now() + 3200;
  let frameIdx = 0;
  let acc = 0;
  let lastTs = 0;
  let particles = [];
  let rafId = null;

  function setCoat(id) {
    if (PALETTES[id]) coat = id;
  }

  function setEquipped(eq = {}) {
    equipped = { ...eq };
  }

  function setBasePose(pose) {
    if (!SPRITE_PACK.animations[pose]) return;
    if (basePose !== pose) {
      basePose = pose;
      if (performance.now() >= overrideUntil) {
        activePose = pose;
        frameIdx = 0;
        acc = 0;
      }
    }
  }

  function triggerTemporaryPose(pose, durationMs = 1700) {
    if (!SPRITE_PACK.animations[pose]) return;
    activePose = pose;
    frameIdx = 0;
    acc = 0;
    overrideUntil = performance.now() + durationMs;
  }

  function spawnParticles(kind = 'heart', count = 6) {
    const n = reducedMotion ? Math.min(2, count) : count;
    for (let i = 0; i < n; i++) {
      particles.push({
        kind,
        x: 36 + Math.random() * (canvas.width - 92),
        y: canvas.height * (0.42 + Math.random() * 0.25),
        vy: -(34 + Math.random() * 28),
        life: 900 + Math.random() * 450,
        age: 0,
        sway: Math.random() * Math.PI * 2,
        amp: 3 + Math.random() * 5,
        block: Math.max(3, Math.round(scale * 0.34)),
      });
    }
  }

  function drawParticles() {
    const colors = colorCache[coat] || {};
    const heartColor = colors.H || 'rgba(255,107,139,1)';
    for (const p of particles) {
      const t = p.age / p.life;
      if (t >= 1) continue;
      const alpha = t < 0.65 ? 1 : Math.max(0, 1 - (t - 0.65) / 0.35);
      const px = Math.round(p.x + Math.sin(p.age / 180 + p.sway) * p.amp);
      const py = Math.round(p.y);
      const b = p.block;
      const shape = p.kind === 'drop' ? DROP_SHAPE : p.kind === 'star' ? STAR_SHAPE : HEART_SHAPE;
      ctx.globalAlpha = alpha * 0.95;
      for (let r = 0; r < shape.length; r++) {
        for (let c = 0; c < shape[r].length; c++) {
          const ch = shape[r][c];
          if (ch === '.') continue;
          if (p.kind === 'drop') {
            ctx.fillStyle = ch === 'L' ? '#d8f6ff' : '#18a4e0';
          } else if (p.kind === 'star') {
            ctx.fillStyle = ch === 'Y' ? '#ffffff' : '#fbbf24';
          } else {
            ctx.fillStyle = r === 1 && c === 0 ? 'rgba(255,255,255,0.85)' : heartColor;
          }
          ctx.fillRect(px + c * b, py + r * b, b, b);
        }
      }
    }
    ctx.globalAlpha = 1;
  }

  function render() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    drawDressedCatFrame(ctx, {
      coat,
      pose: activePose,
      frameIdx,
      equipped,
      offsetX: 0,
      offsetY: 0,
      scale,
      colorCache,
    });
    if (particles.length) drawParticles();
  }

  function tick(now) {
    if (!lastTs) lastTs = now;
    const dt = Math.min(100, Math.max(0, now - lastTs));
    lastTs = now;

    if (overrideUntil > 0 && now >= overrideUntil) {
      overrideUntil = 0;
      activePose = basePose;
      frameIdx = 0;
      acc = 0;
    } else if (overrideUntil === 0 && basePose === 'idle' && now >= nextBlinkAt) {
      activePose = 'blink';
      frameIdx = 0;
      acc = 0;
      overrideUntil = now + 820;
      nextBlinkAt = now + 3800 + Math.random() * 3400;
    }

    const anim = SPRITE_PACK.animations[activePose] || SPRITE_PACK.animations.idle;
    const frameDur = 1000 / (anim.fps || 4);
    acc += dt;
    while (acc >= frameDur) {
      acc -= frameDur;
      frameIdx = (frameIdx + 1) % anim.frames.length;
    }

    if (particles.length) {
      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];
        p.age += dt;
        p.y += (p.vy * dt) / 1000;
        if (p.age >= p.life) particles.splice(i, 1);
      }
    }

    render();
    rafId = window.requestAnimationFrame(tick);
  }

  function start() {
    if (rafId != null) return;
    render();
    rafId = window.requestAnimationFrame(tick);
  }

  function stop() {
    if (rafId != null) {
      window.cancelAnimationFrame(rafId);
      rafId = null;
    }
  }

  return {
    setCoat,
    setEquipped,
    setBasePose,
    triggerTemporaryPose,
    spawnParticles,
    start,
    stop,
  };
}
