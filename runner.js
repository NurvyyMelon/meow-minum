/**
 * MeowMinum v7.0.0 — Mini-Game #3: Meow Runner (Endless Pixel Jump & Double-Jump!)
 */
import { PALETTES, SPRITE_PACK } from './cat-data.js';

export function createMeowRunnerGame(canvas, { onSound, onEnd } = {}) {
  const ctx = canvas.getContext('2d');
  const W = canvas.width;
  const H = canvas.height;
  const GROUND_Y = H - 54;

  let running = false;
  let rafId = null;
  let coat = 'ginger';
  let score = 0;
  let speed = 4.2;
  let frameCount = 0;
  let spawnCd = 42;
  let pickupCd = 28;
  let catY = GROUND_Y - 56;
  let catVy = 0;
  let jumpsLeft = 2;
  let obstacles = [];
  let pickups = [];
  let clouds = [
    { x: 50, y: 52, w: 66 },
    { x: 210, y: 34, w: 80 },
    { x: 330, y: 74, w: 54 },
  ];

  function jump() {
    if (!running || jumpsLeft <= 0) return;
    catVy = jumpsLeft === 2 ? -11.4 : -9.8;
    jumpsLeft--;
    if (typeof onSound === 'function') onSound(false, false);
  }

  function drawCat(x, y) {
    const pal = PALETTES[coat]?.colors || PALETTES.ginger.colors;
    const inAir = catY < GROUND_Y - 58;
    const anim = inAir
      ? (SPRITE_PACK.animations.jump || SPRITE_PACK.animations.paw)
      : (SPRITE_PACK.animations.run || SPRITE_PACK.animations.idle);
    const frameIdx = inAir
      ? (catVy < 0 ? 0 : 1) % anim.frames.length
      : Math.floor(frameCount / 5) % anim.frames.length;
    const grid = anim.frames[frameIdx];
    const s = 2.6;
    for (let r = 0; r < grid.length; r++) {
      const row = grid[r];
      for (let c = 0; c < row.length; c++) {
        const ch = row[c];
        if (ch === '.' || ch === ' ' || ch === 'D') continue;
        const col = pal[ch];
        if (!col) continue;
        ctx.fillStyle = col;
        ctx.fillRect(Math.floor(x + c * s), Math.floor(y + r * s), Math.ceil(s), Math.ceil(s));
      }
    }
  }

  function step() {
    if (!running) return;
    frameCount++;
    speed = Math.min(7.8, 4.2 + frameCount * 0.0016);
    if (frameCount % 12 === 0) score += 1;

    // Physics
    catVy += 0.62;
    catY += catVy;
    if (catY >= GROUND_Y - 56) {
      catY = GROUND_Y - 56;
      catVy = 0;
      jumpsLeft = 2;
    }

    // Spawn obstacles
    spawnCd--;
    if (spawnCd <= 0) {
      obstacles.push({
        x: W + 24,
        y: GROUND_Y - 30,
        w: 28,
        h: 30,
        emoji: Math.random() < 0.5 ? '🌶️' : '☕',
      });
      spawnCd = Math.max(46, Math.round(78 - speed * 3.2 + Math.random() * 28));
    }

    // Spawn water droplets & golden fish
    pickupCd--;
    if (pickupCd <= 0) {
      const isBonus = Math.random() < 0.25;
      pickups.push({
        x: W + 24,
        y: GROUND_Y - 46 - Math.random() * 96,
        emoji: isBonus ? '🐟' : '💧',
        val: isBonus ? 8 : 3,
        isBonus,
      });
      pickupCd = 34 + Math.floor(Math.random() * 34);
    }

    // Draw sky
    const sky = ctx.createLinearGradient(0, 0, 0, H);
    sky.addColorStop(0, '#c7ecfe');
    sky.addColorStop(0.75, '#eef9ff');
    sky.addColorStop(1, '#dcfce7');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, W, H);

    // Clouds
    ctx.fillStyle = 'rgba(255,255,255,0.85)';
    for (const cl of clouds) {
      cl.x -= speed * 0.24;
      if (cl.x + cl.w < 0) cl.x = W + 24;
      ctx.beginPath();
      ctx.roundRect(cl.x, cl.y, cl.w, 20, 10);
      ctx.fill();
    }

    // Ground meadow
    ctx.fillStyle = '#86efac';
    ctx.fillRect(0, GROUND_Y, W, H - GROUND_Y);
    ctx.fillStyle = '#4ade80';
    ctx.fillRect(0, GROUND_Y, W, 6);

    // Pickups
    ctx.font = '24px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const catCx = 74;
    const catCy = catY + 30;
    for (let i = pickups.length - 1; i >= 0; i--) {
      const p = pickups[i];
      p.x -= speed;
      ctx.fillText(p.emoji, p.x, p.y);
      if (Math.hypot(p.x - catCx, p.y - catCy) < 30) {
        score += p.val;
        if (typeof onSound === 'function') onSound(p.isBonus, false);
        pickups.splice(i, 1);
      } else if (p.x < -30) {
        pickups.splice(i, 1);
      }
    }

    // Obstacles & collision
    ctx.font = '28px sans-serif';
    for (let i = obstacles.length - 1; i >= 0; i--) {
      const ob = obstacles[i];
      ob.x -= speed;
      ctx.fillText(ob.emoji, ob.x + 14, ob.y + 15);
      if (Math.abs(ob.x + 14 - catCx) < 22 && Math.abs(ob.y + 15 - (catY + 36)) < 22) {
        if (typeof onSound === 'function') onSound(false, true);
        stop();
        if (typeof onEnd === 'function') onEnd(score);
        return;
      }
      if (ob.x < -40) obstacles.splice(i, 1);
    }

    // Cat
    drawCat(46, catY);

    // HUD
    ctx.fillStyle = 'rgba(15, 23, 42, 0.72)';
    ctx.beginPath();
    ctx.roundRect(12, 12, 118, 30, 15);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.font = '700 14px "Plus Jakarta Sans", sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText(`💧 Skor: ${score}`, 24, 28);

    rafId = requestAnimationFrame(step);
  }

  function start({ catCoat = 'ginger' } = {}) {
    stop();
    coat = catCoat;
    score = 0;
    speed = 4.2;
    frameCount = 0;
    spawnCd = 45;
    pickupCd = 24;
    catY = GROUND_Y - 56;
    catVy = 0;
    jumpsLeft = 2;
    obstacles = [];
    pickups = [];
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
    jump();
  });

  return { start, stop, jump };
}
