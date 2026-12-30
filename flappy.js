/**
 * MeowMinum v8.0.0 — Mini-Game #4: Flappy Meow (Winged Pixel Cat Cloud Flight!)
 */
import { PALETTES, SPRITE_PACK } from './cat-data.js';

export function createFlappyMeowGame(canvas, { onSound, onEnd } = {}) {
  const ctx = canvas.getContext('2d');
  const W = canvas.width;
  const H = canvas.height;

  let running = false;
  let rafId = null;
  let coat = 'ginger';
  let score = 0;
  let frame = 0;
  let catY = H * 0.45;
  let catVy = 0;
  let pipes = [];
  let pipeCd = 65;

  function flap() {
    if (!running) return;
    catVy = -6.6;
    if (typeof onSound === 'function') onSound(false, false);
  }

  function drawWingedCat(x, y) {
    // Animated golden angel wings behind cat!
    const wingY = y + 18 + Math.sin(frame * 0.45) * 6;
    ctx.fillStyle = '#ffffff';
    ctx.strokeStyle = '#fbbf24';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(x + 8, wingY, 16, 8, -0.35, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    const pal = PALETTES[coat]?.colors || PALETTES.ginger.colors;
    const grid = SPRITE_PACK.animations.purr.frames[0];
    const s = 1.9;
    for (let r = 0; r < grid.length; r++) {
      const row = grid[r];
      for (let c = 0; c < row.length; c++) {
        const ch = row[c];
        if (ch === '.' || ch === ' ') continue;
        const col = pal[ch];
        if (!col) continue;
        ctx.fillStyle = col;
        ctx.fillRect(Math.floor(x + c * s), Math.floor(y + r * s), Math.ceil(s), Math.ceil(s));
      }
    }
  }

  function step() {
    if (!running) return;
    frame++;

    // Physics
    catVy += 0.34;
    catY += catVy;

    if (catY < -8 || catY > H - 40) {
      if (typeof onSound === 'function') onSound(false, true);
      stop();
      if (typeof onEnd === 'function') onEnd(score);
      return;
    }

    // Spawn cloud pipes
    pipeCd--;
    if (pipeCd <= 0) {
      const gapH = 104;
      const topH = 44 + Math.random() * (H - gapH - 96);
      pipes.push({
        x: W + 24,
        w: 44,
        topH,
        gapH,
        passed: false,
        hasDrop: true,
      });
      pipeCd = 82;
    }

    // Sky backdrop
    const sky = ctx.createLinearGradient(0, 0, 0, H);
    sky.addColorStop(0, '#7dd3fc');
    sky.addColorStop(0.65, '#e0f2fe');
    sky.addColorStop(1, '#fef9c3');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, W, H);

    const catX = 82;
    const hitX = catX + 22;
    const hitY = catY + 24;

    for (let i = pipes.length - 1; i >= 0; i--) {
      const p = pipes[i];
      p.x -= 2.9;

      // Top & bottom pastel cloud pillars
      ctx.fillStyle = '#ffffff';
      ctx.strokeStyle = '#93c5fd';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.roundRect(p.x, -8, p.w, p.topH + 8, 14);
      ctx.fill();
      ctx.stroke();

      const botY = p.topH + p.gapH;
      ctx.beginPath();
      ctx.roundRect(p.x, botY, p.w, H - botY + 8, 14);
      ctx.fill();
      ctx.stroke();

      // Collectible water drop inside the gap
      if (p.hasDrop) {
        const dropX = p.x + p.w / 2;
        const dropY = p.topH + p.gapH / 2;
        ctx.font = '22px sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('💧', dropX, dropY);
        if (Math.hypot(hitX - dropX, hitY - dropY) < 26) {
          p.hasDrop = false;
          score += 2;
          if (typeof onSound === 'function') onSound(true, false);
        }
      }

      // Passing score
      if (!p.passed && p.x + p.w < catX) {
        p.passed = true;
        score += 1;
      }

      // Collision check (forgiving hitbox)
      if (hitX + 12 > p.x && hitX - 12 < p.x + p.w) {
        if (hitY - 12 < p.topH || hitY + 12 > botY) {
          if (typeof onSound === 'function') onSound(false, true);
          stop();
          if (typeof onEnd === 'function') onEnd(score);
          return;
        }
      }

      if (p.x + p.w < -20) pipes.splice(i, 1);
    }

    drawWingedCat(catX, catY);

    // Score HUD
    ctx.fillStyle = 'rgba(15, 23, 42, 0.72)';
    ctx.beginPath();
    ctx.roundRect(12, 12, 124, 30, 15);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.font = '700 14px "Plus Jakarta Sans", sans-serif';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText(`🪽 Skor: ${score}`, 24, 27);

    rafId = requestAnimationFrame(step);
  }

  function start({ catCoat = 'ginger' } = {}) {
    stop();
    coat = catCoat;
    score = 0;
    frame = 0;
    catY = H * 0.42;
    catVy = -3.2;
    pipes = [];
    pipeCd = 48;
    running = true;
    rafId = requestAnimationFrame(step);
  }

  function stop() {
    running = false;
    if (rafId) {
      cancelAnimationFrame(rafId);
      rafId = null;
    }
  }

  canvas.addEventListener('pointerdown', (e) => {
    e.preventDefault();
    flap();
  });

  return { start, stop, flap };
}
