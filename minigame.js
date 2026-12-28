/**
 * MeowMinum v4.0.0 — "Tangkap Tetesan Air" (Water Catcher Mini-Game)
 * 25-second arcade game where your dressed-up pixel Mochi catches falling
 * water drops (+2) & golden drops (+5) while dodging spicy chilies (-2)!
 */
import { drawDressedCatFrame } from './cat-canvas.js';

export function createWaterCatcherGame(canvas, { onCatchSound, onEnd } = {}) {
  const ctx = canvas.getContext('2d');
  const W = canvas.width; // 360
  const H = canvas.height; // 400
  const catScale = 3; // 24*3 = 72px crisp pixel cat!
  const catSize = 24 * catScale;

  let rafId = null;
  let running = false;
  let coat = 'ginger';
  let equipped = {};
  let catX = W / 2 - catSize / 2;
  let targetX = catX;
  let score = 0;
  let timeLeft = 25;
  let lastTs = 0;
  let spawnAcc = 0;
  let items = []; // { x, y, vy, kind: 'drop' | 'gold' | 'chili', r }
  let popups = []; // { x, y, text, color, age }
  let frameTick = 0;

  function setPointerClientX(clientX) {
    const rect = canvas.getBoundingClientRect();
    if (!rect.width) return;
    const norm = (clientX - rect.left) / rect.width;
    targetX = Math.max(4, Math.min(W - catSize - 4, norm * W - catSize / 2));
  }

  function handlePointerDown(e) {
    setPointerClientX(e.clientX);
  }

  function handlePointerMove(e) {
    if (e.buttons > 0 || e.pointerType === 'touch') {
      setPointerClientX(e.clientX);
    }
  }

  canvas.addEventListener('pointerdown', handlePointerDown);
  canvas.addEventListener('pointermove', handlePointerMove);

  function spawnItem() {
    const roll = Math.random();
    let kind = 'drop';
    if (roll > 0.84) kind = 'gold';
    else if (roll < 0.2) kind = 'chili';

    items.push({
      x: 24 + Math.random() * (W - 48),
      y: -18,
      vy: (kind === 'gold' ? 195 : kind === 'chili' ? 175 : 145) + Math.random() * 55,
      kind,
      r: 15,
    });
  }

  function drawBg() {
    const grad = ctx.createLinearGradient(0, 0, 0, H);
    grad.addColorStop(0, '#cfeefd');
    grad.addColorStop(0.7, '#eef9ff');
    grad.addColorStop(1, '#d8f1fc');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, W, H);

    // Soft clouds
    ctx.fillStyle = 'rgba(255,255,255,0.72)';
    ctx.beginPath(); ctx.arc(62, 68, 22, 0, Math.PI * 2); ctx.arc(88, 62, 26, 0, Math.PI * 2); ctx.arc(114, 68, 18, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(266, 98, 18, 0, Math.PI * 2); ctx.arc(290, 92, 24, 0, Math.PI * 2); ctx.arc(314, 98, 18, 0, Math.PI * 2); ctx.fill();

    // Ground strip
    ctx.fillStyle = 'rgba(14, 165, 233, 0.14)';
    ctx.fillRect(0, H - 30, W, 30);
  }

  function drawItem(it) {
    ctx.save();
    ctx.translate(it.x, it.y);
    if (it.kind === 'chili') {
      ctx.font = '24px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('🌶️', 0, 0);
    } else {
      // Crisp cute droplet
      ctx.fillStyle = it.kind === 'gold' ? '#f59e0b' : '#0ea5e9';
      ctx.beginPath();
      ctx.moveTo(0, -14);
      ctx.bezierCurveTo(12, 0, 12, 12, 0, 13);
      ctx.bezierCurveTo(-12, 12, -12, 0, 0, -14);
      ctx.fill();

      ctx.fillStyle = it.kind === 'gold' ? '#fef08a' : '#bae6fd';
      ctx.beginPath();
      ctx.arc(-3.5, 2, 3, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  function drawHud() {
    ctx.save();
    ctx.fillStyle = 'rgba(255,255,255,0.88)';
    ctx.beginPath();
    ctx.roundRect(12, 10, 118, 32, 16);
    ctx.roundRect(W - 110, 10, 98, 32, 16);
    ctx.fill();

    ctx.fillStyle = '#0369a1';
    ctx.font = '800 15px "Plus Jakarta Sans", sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText(`💧 Skor: ${score}`, 24, 31);

    ctx.fillStyle = timeLeft <= 5 ? '#dc2626' : '#1e293b';
    ctx.textAlign = 'right';
    ctx.fillText(`⏱️ ${Math.ceil(timeLeft)}s`, W - 24, 31);
    ctx.restore();
  }

  function tick(now) {
    if (!running) return;
    if (!lastTs) lastTs = now;
    const dt = Math.min(0.06, Math.max(0, (now - lastTs) / 1000));
    lastTs = now;

    timeLeft -= dt;
    if (timeLeft <= 0) {
      timeLeft = 0;
      running = false;
      draw();
      if (typeof onEnd === 'function') onEnd(score);
      return;
    }

    // Smooth cat glide
    catX += (targetX - catX) * Math.min(1, dt * 15);
    frameTick += dt * 6;

    // Spawn falling items faster slightly over time
    spawnAcc += dt;
    const spawnRate = Math.max(0.36, 0.62 - (25 - timeLeft) * 0.008);
    if (spawnAcc >= spawnRate) {
      spawnAcc = 0;
      spawnItem();
    }

    const catY = H - catSize - 12;
    const catchLeft = catX + 10;
    const catchRight = catX + catSize - 10;
    const catchTop = catY + 12;
    const catchBottom = catY + catSize - 6;

    for (let i = items.length - 1; i >= 0; i--) {
      const it = items[i];
      it.y += it.vy * dt;

      if (it.x >= catchLeft && it.x <= catchRight && it.y >= catchTop && it.y <= catchBottom) {
        if (it.kind === 'chili') {
          score = Math.max(0, score - 2);
          popups.push({ x: it.x, y: it.y, text: '-2 🌶️', color: '#dc2626', age: 0 });
          if (onCatchSound) onCatchSound(false, true);
        } else if (it.kind === 'gold') {
          score += 5;
          popups.push({ x: it.x, y: it.y, text: '+5 ⭐', color: '#d97706', age: 0 });
          if (onCatchSound) onCatchSound(true, false);
        } else {
          score += 2;
          popups.push({ x: it.x, y: it.y, text: '+2 💧', color: '#0284c7', age: 0 });
          if (onCatchSound) onCatchSound(false, false);
        }
        items.splice(i, 1);
        continue;
      }

      if (it.y > H + 24) {
        items.splice(i, 1);
      }
    }

    for (let i = popups.length - 1; i >= 0; i--) {
      popups[i].age += dt;
      popups[i].y -= 36 * dt;
      if (popups[i].age > 0.7) popups.splice(i, 1);
    }

    draw();
    rafId = requestAnimationFrame(tick);
  }

  function draw() {
    drawBg();
    for (const it of items) drawItem(it);

    ctx.imageSmoothingEnabled = false;
    drawDressedCatFrame(ctx, {
      coat,
      pose: 'paw',
      frameIdx: Math.floor(frameTick) % 4,
      equipped,
      offsetX: Math.round(catX),
      offsetY: H - catSize - 12,
      scale: catScale,
    });

    for (const p of popups) {
      ctx.save();
      ctx.globalAlpha = Math.max(0, 1 - p.age / 0.7);
      ctx.fillStyle = p.color;
      ctx.font = '800 16px "Plus Jakarta Sans", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(p.text, p.x, p.y);
      ctx.restore();
    }

    drawHud();
  }

  function start({ catCoat = 'ginger', catEquipped = {} } = {}) {
    stop();
    coat = catCoat;
    equipped = { ...catEquipped };
    score = 0;
    timeLeft = 25;
    items = [];
    popups = [];
    catX = W / 2 - catSize / 2;
    targetX = catX;
    lastTs = 0;
    spawnAcc = 0;
    running = true;
    draw();
    rafId = requestAnimationFrame(tick);
  }

  function stop() {
    running = false;
    if (rafId != null) {
      cancelAnimationFrame(rafId);
      rafId = null;
    }
  }

  function nudge(dir) {
    targetX = Math.max(4, Math.min(W - catSize - 4, targetX + dir * 48));
  }

  return { start, stop, nudge };
}
