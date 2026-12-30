/**
 * MeowMinum v7.0.0 — Full-Screen Confetti & Fireworks Celebration Overlay
 */

const COLORS = ['#38bdf8', '#fb7185', '#fde047', '#34d399', '#c084fc', '#fb923c', '#ffffff'];

export function launchCelebration({ fireworks = true, count = 85 } = {}) {
  if (typeof document === 'undefined') return;
  if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;

  const canvas = document.createElement('canvas');
  canvas.style.cssText =
    'position:fixed;inset:0;width:100vw;height:100vh;pointer-events:none;z-index:999;';
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
  document.body.appendChild(canvas);
  const ctx = canvas.getContext('2d');

  const particles = [];
  const W = canvas.width;
  const H = canvas.height;

  // Top-down festive confetti ribbons
  for (let i = 0; i < count; i++) {
    particles.push({
      kind: 'confetti',
      x: Math.random() * W,
      y: -20 - Math.random() * H * 0.35,
      vx: (Math.random() - 0.5) * 4.2,
      vy: 2.6 + Math.random() * 4.5,
      w: 7 + Math.random() * 6,
      h: 4 + Math.random() * 4,
      rot: Math.random() * Math.PI * 2,
      vr: (Math.random() - 0.5) * 0.22,
      color: COLORS[i % COLORS.length],
      life: 1,
    });
  }

  // Twin firework bursts!
  if (fireworks) {
    const origins = [
      [W * 0.28, H * 0.3],
      [W * 0.72, H * 0.26],
      [W * 0.5, H * 0.2],
    ];
    for (const [ox, oy] of origins) {
      for (let i = 0; i < 24; i++) {
        const ang = (Math.PI * 2 * i) / 24 + Math.random() * 0.15;
        const spd = 2.4 + Math.random() * 5.2;
        particles.push({
          kind: 'spark',
          x: ox,
          y: oy,
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd,
          r: 2.8 + Math.random() * 2.4,
          color: COLORS[Math.floor(Math.random() * COLORS.length)],
          life: 1,
        });
      }
    }
  }

  let frame = 0;
  function tick() {
    frame++;
    ctx.clearRect(0, 0, W, H);
    let alive = 0;

    for (const p of particles) {
      p.x += p.vx;
      p.y += p.vy;
      if (p.kind === 'confetti') {
        p.vy += 0.06;
        p.vx *= 0.99;
        p.rot += p.vr;
        if (frame > 95) p.life -= 0.025;
        if (p.life > 0 && p.y < H + 30) {
          alive++;
          ctx.save();
          ctx.globalAlpha = Math.max(0, p.life);
          ctx.translate(p.x, p.y);
          ctx.rotate(p.rot);
          ctx.fillStyle = p.color;
          ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
          ctx.restore();
        }
      } else {
        p.vy += 0.09;
        p.vx *= 0.96;
        p.vy *= 0.96;
        p.life -= 0.018;
        if (p.life > 0) {
          alive++;
          ctx.save();
          ctx.globalAlpha = Math.max(0, p.life);
          ctx.fillStyle = p.color;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }
      }
    }

    if (alive > 0 && frame < 180) {
      requestAnimationFrame(tick);
    } else {
      canvas.remove();
    }
  }

  requestAnimationFrame(tick);
}
