/**
 * MeowMinum v9.5.0 — 60 FPS Living Pixel Pet Physics & Sprite Animation Engine (Kamar Kucing!)
 * - Real 4-frame galloping `run`, 2-frame `jump` pounce, 2-frame `eat` nom-nom, `sleep`, `paw`, `purr`, `idle`
 * - True 2D+elevation kinematics (x, y, z, vx, vy, vz, gravity, ground shadow separation)
 * - Disney Squash & Stretch on takeoff, apex, landing, and petting!
 * - Interactive bouncing yarn ball physics, live laser pointer beam & chase, poppable soap bubbles,
 *   tossed fish chomp feast, walk-to-bed nap, 2-stage leap onto the wooden cat tree!
 * - 100% independent multi-cat AI & per-cat hit-testing (tapping 1 cat ONLY moves THAT cat!)
 */
import { PALETTES, SPRITE_PACK } from './cat-data.js';
import { SHOP_BY_ID } from './gamification.js';
import { GACHA_BY_ID } from './features-v5.js';

const ALL_WEARABLES = { ...SHOP_BY_ID, ...GACHA_BY_ID };

export function createRoomPhysicsEngine(canvas, callbacks = {}) {
  const ctx = canvas.getContext('2d');
  const W = 400;
  const H = 300;
  const DPR = Math.min(2, window.devicePixelRatio || 1);
  canvas.width = W * DPR;
  canvas.height = H * DPR;
  ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
  ctx.imageSmoothingEnabled = false;

  // Room walkable floor bounds (matches assets/room/cat-room.jpg layout!)
  const FLOOR_MIN_X = 48;
  const FLOOR_MAX_X = 352;
  const FLOOR_MIN_Y = 228;
  const FLOOR_MAX_Y = 278;

  // Landmarks matching cat-room.jpg!
  const CAT_TREE_MID = { x: 74, y: 236, z: 48 };
  const CAT_TREE_TOP = { x: 64, y: 236, z: 96 };
  const CUSHION_BED = { x: 332, y: 244 };

  let rafId = null;
  let lastTs = 0;
  let elapsed = 0;
  let active = true;

  // Up to 3 independent cat actors
  const cats = [
    makeCatActor(0, 200, 254, 'ginger', 'Mochi', true, 1.0),
    makeCatActor(1, 134, 246, 'sakura', 'Neko', false, 0.86),
    makeCatActor(2, 268, 248, 'calico', 'Yuki', false, 0.84),
  ];

  let yarnBall = null;     // { x, y, z, vx, vy, vz, rot, batsLeft, life }
  let fishTreat = null;    // { x, y, z, vx, vy, vz, rot, eaten }
  let laser = null;        // { x, y, auto, waypoints, wpIdx, holdTimer, trail: [] }
  let bubbles = [];        // [{ x, y, vy, wobble, r, hue, life }]
  let particles = [];      // [{ kind, x, y, vx, vy, life, maxLife, color, size, text }]

  // Pointer drag/tap state
  let pointerActive = false;
  let pointerMoved = false;
  let downPos = { x: 0, y: 0 };

  function makeCatActor(index, x, y, coat, name, enabled, scale) {
    return {
      index,
      enabled,
      name,
      coat,
      equipped: {},
      x,
      y,
      z: 0,
      vx: 0,
      vy: 0,
      vz: 0,
      facing: 1, // 1 = right, -1 = left
      baseScale: scale,
      sqX: 1,
      sqY: 1,
      state: 'idle', // idle | roam | chase_ball | chase_laser | chase_bubble | chase_fish | eat | goto_bed | nap | climb_tree | perched | pet
      stateTimer: 1.8 + index * 1.4,
      targetX: x,
      targetY: y,
      targetZ: 0,
      treeStage: 0,
      animFrame: 0,
      dustCd: 0,
      zzzCd: 0,
      combo: 0,
      lastPetTs: 0,
    };
  }

  function syncCats(configs = []) {
    for (let i = 0; i < 3; i++) {
      const cfg = configs[i];
      const c = cats[i];
      if (!cfg || !cfg.enabled) {
        c.enabled = false;
        continue;
      }
      c.enabled = true;
      c.name = cfg.name || c.name;
      c.coat = cfg.coat || c.coat;
      c.equipped = cfg.equipped || {};
    }
  }

  function spawnParticle(kind, x, y, count = 1, extra = {}) {
    for (let i = 0; i < count; i++) {
      const ang = Math.random() * Math.PI * 2;
      const spd = kind === 'dust' ? 12 + Math.random() * 24 : 24 + Math.random() * 48;
      particles.push({
        kind,
        x: x + (Math.random() - 0.5) * 14,
        y: y + (Math.random() - 0.5) * 10,
        vx: extra.vx ?? Math.cos(ang) * spd,
        vy: extra.vy ?? (kind === 'heart' || kind === 'zzz' ? -26 - Math.random() * 22 : Math.sin(ang) * spd - 20),
        life: extra.life ?? (kind === 'zzz' ? 1.5 : 0.75 + Math.random() * 0.45),
        maxLife: extra.life ?? 1.1,
        color: extra.color || (kind === 'star' ? '#fde047' : kind === 'drop' ? '#38bdf8' : kind === 'crumb' ? '#f59e0b' : '#ffffff'),
        size: extra.size ?? (kind === 'dust' ? 4 + Math.random() * 4 : 6),
        text: extra.text || '',
      });
    }
  }

  function triggerSquash(cat, sx, sy) {
    cat.sqX = sx;
    cat.sqY = sy;
  }

  /* ------------------------------------------------------------------ */
  /* Public Toy Triggers (called from Toy Bar OR direct Room Tap/Drag!) */
  /* ------------------------------------------------------------------ */

  function tossYarnBall(targetX = null, targetY = null) {
    const startX = 200 + (Math.random() - 0.5) * 60;
    const tx = targetX != null ? Math.max(FLOOR_MIN_X + 8, Math.min(FLOOR_MAX_X - 8, targetX)) : 80 + Math.random() * 240;
    const ty = targetY != null ? Math.max(FLOOR_MIN_Y + 4, Math.min(FLOOR_MAX_Y - 4, targetY)) : 240 + Math.random() * 30;
    yarnBall = {
      x: startX,
      y: ty,
      z: 75,
      vx: (tx - startX) * 1.8,
      vy: 0,
      vz: 110,
      rot: 0,
      batsLeft: 2,
      life: 9.0,
    };
    laser = null;
    const chaser = cats[0];
    chaser.state = 'chase_ball';
    chaser.stateTimer = 8.5;
    chaser.targetZ = 0;
    triggerSquash(chaser, 1.16, 0.85);
    callbacks.onSound?.('pop');
  }

  function startAutoLaser() {
    yarnBall = null;
    const pts = [
      { x: 86, y: 248 },
      { x: 314, y: 262 },
      { x: 118, y: 268 },
      { x: 288, y: 238 },
      { x: 196, y: 256 },
    ];
    laser = {
      x: pts[0].x,
      y: pts[0].y,
      auto: true,
      waypoints: pts,
      wpIdx: 0,
      holdTimer: 0.75,
      life: 6.2,
      trail: [],
    };
    cats.forEach((c, idx) => {
      if (!c.enabled) return;
      if (idx === 0 || Math.random() < 0.75) {
        c.state = 'chase_laser';
        c.stateTimer = 6.5;
        c.targetZ = 0;
      }
    });
    callbacks.onSound?.('pop');
  }

  function spawnBubbles(count = 12) {
    laser = null;
    for (let i = 0; i < count; i++) {
      bubbles.push({
        x: 64 + Math.random() * 272,
        y: 238 + Math.random() * 34,
        vy: -(24 + Math.random() * 24),
        wobble: Math.random() * Math.PI * 2,
        r: 11 + Math.random() * 8,
        life: 6.5 + Math.random() * 2.5,
      });
    }
    const chaser = cats[0];
    chaser.state = 'chase_bubble';
    chaser.stateTimer = 6.5;
    chaser.targetZ = 0;
    callbacks.onSound?.('bubble');
  }

  function tossFishTreat() {
    laser = null;
    const tx = 110 + Math.random() * 180;
    const ty = 248 + Math.random() * 18;
    fishTreat = {
      x: tx < 200 ? tx + 90 : tx - 90,
      y: ty,
      z: 80,
      vx: tx < 200 ? -125 : 125,
      vy: 0,
      vz: 115,
      rot: 0,
      eaten: false,
    };
    const c = cats[0];
    c.state = 'chase_fish';
    c.stateTimer = 7.0;
    c.targetZ = 0;
    callbacks.onSound?.('pop');
  }

  function sendToBed() {
    laser = null;
    yarnBall = null;
    const c = cats[0];
    c.state = 'goto_bed';
    c.targetX = CUSHION_BED.x;
    c.targetY = CUSHION_BED.y;
    c.targetZ = 0;
    c.stateTimer = 8.0;
  }

  function sendToCatTree() {
    laser = null;
    yarnBall = null;
    const c = cats[0];
    c.state = 'climb_tree';
    c.treeStage = 0;
    c.targetX = 104;
    c.targetY = 244;
    c.targetZ = 0;
    c.stateTimer = 8.5;
  }

  /* ------------------------------------------------------------------ */
  /* Individual Cat Petting (ONLY moves the exact cat tapped!)           */
  /* ------------------------------------------------------------------ */

  function petSpecificCat(cat) {
    const now = performance.now();
    cat.combo = now - cat.lastPetTs < 1350 ? cat.combo + 1 : 1;
    cat.lastPetTs = now;

    // Give ONLY this cat a joyful hop, squash/stretch, purr & hearts!
    if (cat.z < 4) {
      cat.vz = 175;
      triggerSquash(cat, 0.84, 1.2);
    }
    cat.state = 'pet';
    cat.stateTimer = 1.65;
    spawnParticle('heart', cat.x, cat.y - cat.z - 34, 6);
    if (cat.combo >= 3) {
      spawnParticle('text', cat.x, cat.y - cat.z - 56, 1, {
        vx: 0,
        vy: -32,
        life: 1.05,
        text: cat.combo >= 5 ? `SUPER PURR x${cat.combo}!` : `Purr x${cat.combo}!`,
        color: '#f43f5e',
      });
      if (cat.combo % 5 === 0) {
        spawnParticle('star', cat.x, cat.y - cat.z - 32, 10);
      }
    }
    callbacks.onPetCat?.(cat.index, cat.combo);
  }

  /* ------------------------------------------------------------------ */
  /* Pointer Interaction: Tap Bubble -> Pop | Tap Cat -> Pet THAT Cat | */
  /* Tap Floor -> Toss Yarn Ball | Drag Finger -> Live Red Laser Beam!  */
  /* ------------------------------------------------------------------ */

  function canvasCoords(e) {
    const r = canvas.getBoundingClientRect();
    return {
      x: ((e.clientX - r.left) / r.width) * W,
      y: ((e.clientY - r.top) / r.height) * H,
    };
  }

  canvas.addEventListener('pointerdown', (e) => {
    const pt = canvasCoords(e);
    pointerActive = true;
    pointerMoved = false;
    downPos = pt;

    // 1. Check poppable soap bubbles first!
    for (let i = bubbles.length - 1; i >= 0; i--) {
      const b = bubbles[i];
      if (Math.hypot(pt.x - b.x, pt.y - b.y) <= b.r + 14) {
        spawnParticle('drop', b.x, b.y, 7);
        spawnParticle('star', b.x, b.y, 3);
        bubbles.splice(i, 1);
        callbacks.onSound?.('bubble');
        pointerActive = false;
        return;
      }
    }

    // 2. Check individual cat hit-test (front-most y first!)
    const hitCats = cats.filter((c) => c.enabled).sort((a, b) => b.y - a.y);
    for (const c of hitCats) {
      const cy = c.y - c.z - 32 * c.baseScale;
      if (Math.abs(pt.x - c.x) <= 36 * c.baseScale && Math.abs(pt.y - cy) <= 38 * c.baseScale) {
        petSpecificCat(c);
        pointerActive = false;
        return;
      }
    }
  });

  canvas.addEventListener('pointermove', (e) => {
    if (!pointerActive) return;
    const pt = canvasCoords(e);
    if (!pointerMoved && Math.hypot(pt.x - downPos.x, pt.y - downPos.y) > 10) {
      pointerMoved = true;
      yarnBall = null;
      laser = {
        x: pt.x,
        y: Math.max(FLOOR_MIN_Y - 12, Math.min(FLOOR_MAX_Y + 4, pt.y)),
        auto: false,
        life: 99,
        trail: [],
      };
      cats.forEach((c, i) => {
        if (!c.enabled) return;
        c.state = 'chase_laser';
        c.stateTimer = 8;
        c.targetZ = 0;
        if (i === 0) callbacks.onLaserDrag?.();
      });
    }
    if (pointerMoved && laser) {
      laser.x = Math.max(28, Math.min(W - 28, pt.x));
      laser.y = Math.max(FLOOR_MIN_Y - 16, Math.min(FLOOR_MAX_Y + 6, pt.y));
      laser.trail.push({ x: laser.x, y: laser.y, life: 0.25 });
      if (laser.trail.length > 12) laser.trail.shift();
    }
  });

  function endPointer(e) {
    if (!pointerActive) return;
    pointerActive = false;
    if (pointerMoved) {
      pointerMoved = false;
      if (laser && !laser.auto) {
        laser = null;
        cats.forEach((c) => {
          if (c.enabled && c.state === 'chase_laser') {
            c.state = 'idle';
            c.stateTimer = 1.6;
          }
        });
      }
    } else if (e) {
      const pt = canvasCoords(e);
      tossYarnBall(pt.x, Math.max(FLOOR_MIN_Y, Math.min(FLOOR_MAX_Y, pt.y)));
      callbacks.onTossBall?.();
    }
  }

  canvas.addEventListener('pointerup', endPointer);
  canvas.addEventListener('pointercancel', endPointer);

  /* ------------------------------------------------------------------ */
  /* 60 FPS Simulation Step                                              */
  /* ------------------------------------------------------------------ */

  function moveCatToward(c, tx, ty, speed, dt) {
    const dx = tx - c.x;
    const dy = ty - c.y;
    const dist = Math.hypot(dx, dy);
    if (dist < 4) {
      c.vx = 0;
      c.vy = 0;
      return true;
    }
    const step = Math.min(dist, speed * dt);
    c.vx = (dx / dist) * speed;
    c.vy = (dy / dist) * speed;
    c.x += (dx / dist) * step;
    c.y += (dy / dist) * step;
    if (Math.abs(dx) > 2) c.facing = dx >= 0 ? 1 : -1;

    c.dustCd -= dt;
    if (c.dustCd <= 0 && c.z < 3 && speed > 65) {
      c.dustCd = 0.14;
      spawnParticle('dust', c.x - c.facing * 18, c.y - 2, 1, {
        vx: -c.facing * (18 + Math.random() * 14),
        vy: -8 - Math.random() * 10,
        life: 0.42,
      });
    }
    return false;
  }

  function updatePhysics(dt) {
    elapsed += dt;

    // 1. Update Yarn Ball physics (real gravity, floor bounce, wall bounce, spin!)
    if (yarnBall) {
      yarnBall.life -= dt;
      yarnBall.x += yarnBall.vx * dt;
      yarnBall.y += yarnBall.vy * dt;
      yarnBall.vz -= 520 * dt;
      yarnBall.z += yarnBall.vz * dt;
      yarnBall.rot += yarnBall.vx * dt * 0.055;

      if (yarnBall.z <= 0) {
        yarnBall.z = 0;
        if (Math.abs(yarnBall.vz) > 45) {
          yarnBall.vz = -yarnBall.vz * 0.56;
          yarnBall.vx *= 0.85;
          spawnParticle('dust', yarnBall.x, yarnBall.y, 2);
        } else {
          yarnBall.vz = 0;
          yarnBall.vx *= Math.pow(0.28, dt);
          yarnBall.vy *= Math.pow(0.28, dt);
        }
      }
      if (yarnBall.x < FLOOR_MIN_X) { yarnBall.x = FLOOR_MIN_X; yarnBall.vx = Math.abs(yarnBall.vx) * 0.72; }
      if (yarnBall.x > FLOOR_MAX_X) { yarnBall.x = FLOOR_MAX_X; yarnBall.vx = -Math.abs(yarnBall.vx) * 0.72; }
      if (yarnBall.y < FLOOR_MIN_Y) { yarnBall.y = FLOOR_MIN_Y; yarnBall.vy = Math.abs(yarnBall.vy) * 0.6; }
      if (yarnBall.y > FLOOR_MAX_Y) { yarnBall.y = FLOOR_MAX_Y; yarnBall.vy = -Math.abs(yarnBall.vy) * 0.6; }
      if (yarnBall.life <= 0) yarnBall = null;
    }

    // 2. Update Fish Treat physics
    if (fishTreat && !fishTreat.eaten) {
      fishTreat.x += fishTreat.vx * dt;
      fishTreat.vz -= 540 * dt;
      fishTreat.z += fishTreat.vz * dt;
      if (fishTreat.z <= 0) {
        fishTreat.z = 0;
        fishTreat.vz = Math.abs(fishTreat.vz) > 55 ? -fishTreat.vz * 0.35 : 0;
        fishTreat.vx *= 0.5;
      } else {
        fishTreat.rot += dt * 7;
      }
      fishTreat.x = Math.max(FLOOR_MIN_X + 12, Math.min(FLOOR_MAX_X - 12, fishTreat.x));
    }

    // 3. Update Auto Laser waypoints
    if (laser) {
      laser.life -= dt;
      for (let i = laser.trail.length - 1; i >= 0; i--) {
        laser.trail[i].life -= dt;
        if (laser.trail[i].life <= 0) laser.trail.splice(i, 1);
      }
      if (laser.auto) {
        const wp = laser.waypoints[laser.wpIdx];
        const dx = wp.x - laser.x;
        const dy = wp.y - laser.y;
        const d = Math.hypot(dx, dy);
        if (d < 5) {
          laser.holdTimer -= dt;
          if (laser.holdTimer <= 0) {
            laser.wpIdx = (laser.wpIdx + 1) % laser.waypoints.length;
            laser.holdTimer = 0.65;
          }
        } else {
          const spd = 290;
          laser.x += (dx / d) * Math.min(d, spd * dt);
          laser.y += (dy / d) * Math.min(d, spd * dt);
          laser.trail.push({ x: laser.x, y: laser.y, life: 0.22 });
        }
        if (laser.life <= 0) laser = null;
      }
    }

    // 4. Update Soap Bubbles
    for (let i = bubbles.length - 1; i >= 0; i--) {
      const b = bubbles[i];
      b.life -= dt;
      b.wobble += dt * 3.2;
      b.y += b.vy * dt;
      b.x += Math.sin(b.wobble) * 16 * dt;
      if (b.life <= 0 || b.y < 24) bubbles.splice(i, 1);
    }

    // 5. Update Every Cat Independently!
    for (const c of cats) {
      if (!c.enabled) continue;
      c.animFrame += dt;

      // Spring squash & stretch back to (1, 1)
      c.sqX += (1 - c.sqX) * Math.min(1, dt * 12);
      c.sqY += (1 - c.sqY) * Math.min(1, dt * 12);

      // Vertical jump gravity (when not perched on cat tree)
      if (c.state !== 'perched') {
        const floorZ = c.targetZ || 0;
        if (c.z > floorZ || c.vz !== 0) {
          c.vz -= 640 * dt;
          c.z += c.vz * dt;
          if (c.z <= floorZ) {
            c.z = floorZ;
            if (c.vz < -90) {
              triggerSquash(c, 1.24, 0.76);
              spawnParticle('dust', c.x, c.y - c.z, 4);
            }
            c.vz = 0;
          }
        }
      }

      c.stateTimer -= dt;

      if (c.state === 'pet') {
        if (c.stateTimer <= 0) {
          c.state = 'idle';
          c.stateTimer = 2.5 + Math.random() * 2.5;
        }
      } else if (c.state === 'chase_ball') {
        if (!yarnBall) {
          c.state = 'idle';
          c.stateTimer = 2.0;
        } else {
          const arrived = moveCatToward(c, yarnBall.x, yarnBall.y, 185, dt);
          if (arrived && yarnBall.z < 36) {
            if (yarnBall.batsLeft > 0) {
              // Pounce & swat the yarn ball across the room again!
              yarnBall.batsLeft--;
              const dir = yarnBall.x > 200 ? -1 : 1;
              yarnBall.vx = dir * (165 + Math.random() * 75);
              yarnBall.vz = 185;
              c.vz = 160;
              triggerSquash(c, 0.85, 1.2);
              spawnParticle('star', yarnBall.x, yarnBall.y - 16, 6);
              callbacks.onSound?.('pop');
            } else {
              // Caught it! Happy purr!
              yarnBall = null;
              c.state = 'pet';
              c.stateTimer = 1.7;
              triggerSquash(c, 1.2, 0.8);
              spawnParticle('heart', c.x, c.y - 34, 7);
              callbacks.onSound?.('happy');
            }
          }
        }
      } else if (c.state === 'chase_laser') {
        if (!laser) {
          c.state = 'idle';
          c.stateTimer = 2.0;
        } else {
          const spd = c.index === 0 ? 225 : c.index === 1 ? 175 : 155;
          const offsetX = c.index === 0 ? 0 : c.index === 1 ? -26 : 26;
          const arrived = moveCatToward(c, laser.x + offsetX, Math.max(FLOOR_MIN_Y, Math.min(FLOOR_MAX_Y, laser.y)), spd, dt);
          if (arrived && c.z === 0 && Math.random() < 0.08) {
            c.vz = 155;
            triggerSquash(c, 0.84, 1.22);
            spawnParticle('star', laser.x, laser.y - 6, 4);
          }
        }
      } else if (c.state === 'chase_bubble') {
        if (bubbles.length === 0 || c.stateTimer <= 0) {
          c.state = 'idle';
          c.stateTimer = 2.0;
        } else {
          // Pick lowest reachable bubble
          const targetB = bubbles.reduce((best, b) => (b.y > best.y ? b : best), bubbles[0]);
          const arrived = moveCatToward(c, targetB.x, Math.max(FLOOR_MIN_Y, Math.min(FLOOR_MAX_Y, targetB.y + 30)), 170, dt);
          if (arrived && c.z === 0) {
            c.vz = 235;
            triggerSquash(c, 0.82, 1.24);
          }
          // Pop any bubble the jumping cat touches!
          for (let i = bubbles.length - 1; i >= 0; i--) {
            const b = bubbles[i];
            if (Math.hypot(c.x - b.x, (c.y - c.z - 28) - b.y) < b.r + 24) {
              spawnParticle('drop', b.x, b.y, 7);
              spawnParticle('star', b.x, b.y, 3);
              bubbles.splice(i, 1);
              callbacks.onSound?.('bubble');
            }
          }
        }
      } else if (c.state === 'chase_fish') {
        if (!fishTreat || fishTreat.eaten) {
          c.state = 'idle';
          c.stateTimer = 2.0;
        } else {
          const arrived = moveCatToward(c, fishTreat.x - c.facing * 14, fishTreat.y, 190, dt);
          if (arrived && fishTreat.z < 12) {
            c.facing = fishTreat.x >= c.x ? 1 : -1;
            c.state = 'eat';
            c.stateTimer = 1.9;
            callbacks.onSound?.('chomp');
            spawnParticle('crumb', fishTreat.x, fishTreat.y - 6, 8);
          }
        }
      } else if (c.state === 'eat') {
        if (Math.random() < 0.14 && fishTreat) {
          spawnParticle('crumb', fishTreat.x, fishTreat.y - 8, 1);
        }
        if (c.stateTimer <= 0) {
          if (fishTreat) fishTreat.eaten = true;
          fishTreat = null;
          c.vz = 150;
          triggerSquash(c, 0.85, 1.18);
          c.state = 'pet';
          c.stateTimer = 1.5;
          spawnParticle('heart', c.x, c.y - 36, 8);
          callbacks.onSound?.('happy');
        }
      } else if (c.state === 'goto_bed') {
        const arrived = moveCatToward(c, CUSHION_BED.x, CUSHION_BED.y, 130, dt);
        if (arrived) {
          c.state = 'nap';
          c.stateTimer = 5.5;
          triggerSquash(c, 1.18, 0.82);
        }
      } else if (c.state === 'nap') {
        c.zzzCd -= dt;
        if (c.zzzCd <= 0) {
          c.zzzCd = 1.15;
          spawnParticle('zzz', c.x + 12, c.y - 26, 1, { text: 'Zzz', color: '#6366f1', life: 1.5 });
        }
        if (c.stateTimer <= 0) {
          c.state = 'roam';
          c.targetX = 200;
          c.targetY = 256;
          c.stateTimer = 4.0;
        }
      } else if (c.state === 'climb_tree') {
        if (c.treeStage === 0) {
          const arrived = moveCatToward(c, 108, 244, 155, dt);
          if (arrived) {
            c.treeStage = 1;
            c.facing = -1;
            c.vz = 265;
            c.targetZ = CAT_TREE_MID.z;
            triggerSquash(c, 0.82, 1.24);
            callbacks.onSound?.('pop');
          }
        } else if (c.treeStage === 1) {
          moveCatToward(c, CAT_TREE_MID.x, CAT_TREE_MID.y, 95, dt);
          if (c.z <= CAT_TREE_MID.z + 2 && c.vz === 0) {
            c.treeStage = 2;
            c.vz = 275;
            c.targetZ = CAT_TREE_TOP.z;
            triggerSquash(c, 0.82, 1.24);
            callbacks.onSound?.('pop');
          }
        } else if (c.treeStage === 2) {
          moveCatToward(c, CAT_TREE_TOP.x, CAT_TREE_TOP.y, 70, dt);
          if (c.z <= CAT_TREE_TOP.z + 2 && c.vz === 0) {
            c.state = 'perched';
            c.facing = 1;
            c.stateTimer = 3.2;
            spawnParticle('star', c.x, c.y - c.z - 34, 8);
            callbacks.onSound?.('happy');
          }
        }
      } else if (c.state === 'perched') {
        if (c.stateTimer <= 0) {
          // Graceful leap down from the cat tree!
          c.state = 'roam';
          c.targetX = 165;
          c.targetY = 256;
          c.targetZ = 0;
          c.vz = 110;
          c.stateTimer = 3.5;
        }
      } else if (c.state === 'roam') {
        const arrived = moveCatToward(c, c.targetX, c.targetY, 78, dt);
        if (arrived || c.stateTimer <= 0) {
          c.state = 'idle';
          c.stateTimer = 2.6 + Math.random() * 3.4;
        }
      } else {
        // Autonomous cozy living AI!
        if (c.stateTimer <= 0) {
          const r = Math.random();
          if (r < 0.62) {
            c.state = 'roam';
            c.targetX = FLOOR_MIN_X + 24 + Math.random() * (FLOOR_MAX_X - FLOOR_MIN_X - 48);
            c.targetY = FLOOR_MIN_Y + 6 + Math.random() * (FLOOR_MAX_Y - FLOOR_MIN_Y - 12);
            c.stateTimer = 4.2;
          } else {
            c.state = 'idle';
            c.stateTimer = 2.5 + Math.random() * 2.5;
          }
        }
      }
    }

    // 6. Update particles
    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i];
      p.life -= dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      if (p.kind === 'crumb') p.vy += 180 * dt;
      if (p.life <= 0) particles.splice(i, 1);
    }
  }

  /* ------------------------------------------------------------------ */
  /* Crisp Pixel-Art Renderer (60 FPS)                                   */
  /* ------------------------------------------------------------------ */

  function pickAnimationForCat(c) {
    if (c.z > 8 && (c.state === 'climb_tree' || c.state === 'chase_bubble' || c.state === 'chase_ball' || c.state === 'chase_laser')) {
      return { name: 'jump', frameIdx: c.vz > 0 ? 0 : 1, flipX: c.facing === -1, isSide: true };
    }
    if (c.state === 'eat') {
      const anim = SPRITE_PACK.animations.eat;
      return { name: 'eat', frameIdx: Math.floor(c.animFrame * anim.fps) % anim.frames.length, flipX: c.facing === -1, isSide: true };
    }
    if (c.state === 'nap') {
      const anim = SPRITE_PACK.animations.sleep;
      return { name: 'sleep', frameIdx: Math.floor(c.animFrame * anim.fps) % anim.frames.length, flipX: false, isSide: false };
    }
    if (c.state === 'pet' || c.state === 'perched') {
      const anim = SPRITE_PACK.animations.purr;
      return { name: 'purr', frameIdx: Math.floor(c.animFrame * anim.fps) % anim.frames.length, flipX: false, isSide: false };
    }
    const moving = Math.hypot(c.vx, c.vy) > 12;
    if (moving) {
      const anim = SPRITE_PACK.animations.run;
      const fps = Math.hypot(c.vx, c.vy) > 130 ? 12 : 8;
      return { name: 'run', frameIdx: Math.floor(c.animFrame * fps) % anim.frames.length, flipX: c.facing === -1, isSide: true };
    }
    const anim = SPRITE_PACK.animations.idle;
    return { name: 'idle', frameIdx: Math.floor(c.animFrame * anim.fps) % anim.frames.length, flipX: false, isSide: false };
  }

  function drawCatActor(c) {
    const pal = PALETTES[c.coat]?.colors || PALETTES.ginger.colors;
    const { name, frameIdx, flipX, isSide } = pickAnimationForCat(c);
    const anim = SPRITE_PACK.animations[name] || SPRITE_PACK.animations.idle;
    const grid = anim.frames[frameIdx % anim.frames.length];

    // Dynamic ground shadow (shrinks & softens realistically as cat jumps into the air!)
    const shadowScale = Math.max(0.42, 1 - c.z / 160);
    ctx.save();
    ctx.fillStyle = `rgba(38, 24, 16, ${0.24 * shadowScale})`;
    ctx.beginPath();
    ctx.ellipse(c.x, c.y + 1, 24 * c.baseScale * shadowScale, 6.5 * c.baseScale * shadowScale, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    const spriteSize = 84 * c.baseScale;
    const cell = spriteSize / 24;

    ctx.save();
    ctx.translate(c.x, c.y - c.z);
    ctx.scale((flipX ? -1 : 1) * c.sqX, c.sqY);

    const ox = -spriteSize / 2;
    const oy = -spriteSize + 8 * c.baseScale;

    for (let r = 0; r < grid.length; r++) {
      const row = grid[r];
      for (let colIdx = 0; colIdx < row.length; colIdx++) {
        const ch = row[colIdx];
        if (ch === '.' || ch === ' ' || ch === 'D') continue;
        const color = pal[ch];
        if (!color) continue;
        ctx.fillStyle = color;
        ctx.fillRect(Math.floor(ox + colIdx * cell), Math.floor(oy + r * cell), Math.ceil(cell), Math.ceil(cell));
      }
    }

    // Draw equipped wearables when facing front (idle/purr/pet) — shifts neatly on head when running!
    for (const slot of ['neck', 'eyes', 'head']) {
      if (isSide && slot !== 'head') continue;
      const item = c.equipped?.[slot] ? ALL_WEARABLES[c.equipped[slot]] : null;
      if (!item?.rows) continue;
      const dxOff = isSide ? 4.2 : 0;
      const dyOff = isSide ? 1.0 : 0;
      for (const [r, c0, pat] of item.rows) {
        for (let i = 0; i < pat.length; i++) {
          const ch = pat[i];
          if (ch === '.') continue;
          const color = item.colors?.[ch];
          if (!color) continue;
          ctx.fillStyle = color;
          ctx.fillRect(
            Math.floor(ox + (c0 + i + dxOff) * cell),
            Math.floor(oy + (r + dyOff) * cell),
            Math.ceil(cell),
            Math.ceil(cell),
          );
        }
      }
    }

    ctx.restore();
  }

  function render() {
    ctx.clearRect(0, 0, W, H);

    // Laser Beam + Glowing Trail
    if (laser) {
      // Subtle translucent laser beam coming from top-right edge
      ctx.save();
      ctx.strokeStyle = 'rgba(255, 42, 85, 0.22)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(W - 12, 18);
      ctx.lineTo(laser.x, laser.y);
      ctx.stroke();

      for (const tr of laser.trail) {
        ctx.fillStyle = `rgba(255, 42, 85, ${tr.life * 2.2})`;
        ctx.beginPath();
        ctx.arc(tr.x, tr.y, 4, 0, Math.PI * 2);
        ctx.fill();
      }
      const pulse = 7 + Math.sin(elapsed * 22) * 2;
      const grad = ctx.createRadialGradient(laser.x, laser.y, 1, laser.x, laser.y, pulse + 6);
      grad.addColorStop(0, '#ffffff');
      grad.addColorStop(0.4, '#ff2a55');
      grad.addColorStop(1, 'rgba(255, 42, 85, 0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(laser.x, laser.y, pulse + 6, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // Fish Treat on floor
    if (fishTreat && !fishTreat.eaten) {
      ctx.save();
      ctx.fillStyle = 'rgba(0,0,0,0.2)';
      ctx.beginPath();
      ctx.ellipse(fishTreat.x, fishTreat.y + 2, 12, 4, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.translate(fishTreat.x, fishTreat.y - fishTreat.z - 8);
      ctx.rotate(fishTreat.rot);
      ctx.font = '24px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('🐟', 0, 0);
      ctx.restore();
    }

    // Depth-sorted Cats (so front cats overlap back cats naturally!)
    const sorted = cats.filter((c) => c.enabled).sort((a, b) => a.y - b.y);
    for (const c of sorted) drawCatActor(c);

    // Spinning Yarn Ball with Shadow
    if (yarnBall) {
      const sh = Math.max(0.4, 1 - yarnBall.z / 140);
      ctx.save();
      ctx.fillStyle = `rgba(0,0,0,${0.25 * sh})`;
      ctx.beginPath();
      ctx.ellipse(yarnBall.x, yarnBall.y + 2, 12 * sh, 4 * sh, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.translate(yarnBall.x, yarnBall.y - yarnBall.z - 10);
      ctx.rotate(yarnBall.rot);
      // Hand-drawn crisp yarn ball with thread lines
      ctx.fillStyle = '#ec4899';
      ctx.beginPath();
      ctx.arc(0, 0, 11, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#fbcfe8';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(-2, -2, 7, 0.2, 2.4);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(3, 2, 6, 3.1, 5.4);
      ctx.stroke();
      ctx.strokeStyle = '#be185d';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.arc(0, 0, 11, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    // Shimmering Soap Bubbles
    for (const b of bubbles) {
      ctx.save();
      const grad = ctx.createRadialGradient(b.x - b.r * 0.3, b.y - b.r * 0.3, 1, b.x, b.y, b.r);
      grad.addColorStop(0, 'rgba(255,255,255,0.95)');
      grad.addColorStop(0.55, 'rgba(56,189,248,0.34)');
      grad.addColorStop(1, 'rgba(236,72,153,0.42)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,0.88)';
      ctx.lineWidth = 1.5;
      ctx.stroke();
      ctx.restore();
    }

    // Particles (dust puffs, hearts, stars, crumbs, Zzz, Purr Combo badges!)
    for (const p of particles) {
      const alpha = Math.max(0, Math.min(1, p.life / p.maxLife));
      ctx.save();
      ctx.globalAlpha = alpha;
      if (p.kind === 'dust') {
        ctx.fillStyle = 'rgba(255, 250, 240, 0.85)';
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size * (1.3 - alpha * 0.4), 0, Math.PI * 2);
        ctx.fill();
      } else if (p.kind === 'heart') {
        ctx.font = '16px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('❤️', p.x, p.y);
      } else if (p.kind === 'star') {
        ctx.font = '15px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('✨', p.x, p.y);
      } else if (p.kind === 'drop') {
        ctx.fillStyle = '#38bdf8';
        ctx.beginPath();
        ctx.arc(p.x, p.y, 3.5, 0, Math.PI * 2);
        ctx.fill();
      } else if (p.kind === 'crumb') {
        ctx.fillStyle = '#f59e0b';
        ctx.fillRect(p.x, p.y, 4, 4);
      } else if (p.kind === 'zzz' || p.kind === 'text') {
        ctx.font = '800 14px "Fredoka", "Plus Jakarta Sans", sans-serif';
        ctx.textAlign = 'center';
        ctx.strokeStyle = 'rgba(255,255,255,0.92)';
        ctx.lineWidth = 4;
        ctx.strokeText(p.text, p.x, p.y);
        ctx.fillStyle = p.color;
        ctx.fillText(p.text, p.x, p.y);
      }
      ctx.restore();
    }
  }

  function loop(ts) {
    if (!active) return;
    const dt = lastTs ? Math.min(0.05, (ts - lastTs) / 1000) : 0.016;
    lastTs = ts;
    updatePhysics(dt);
    render();
    rafId = requestAnimationFrame(loop);
  }

  function start() {
    active = true;
    lastTs = 0;
    if (!rafId) rafId = requestAnimationFrame(loop);
  }

  function stop() {
    active = false;
    if (rafId) {
      cancelAnimationFrame(rafId);
      rafId = null;
    }
  }

  return {
    start,
    stop,
    syncCats,
    tossYarnBall,
    startAutoLaser,
    spawnBubbles,
    tossFishTreat,
    sendToBed,
    sendToCatTree,
  };
}
