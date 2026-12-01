// Lumen Tide — the world: everything that swims, drifts, explodes or gets
// eaten. Pure simulation, no drawing here. The loop owns the score, lives,
// wave and combo; this module owns the entities and their collisions.
import { VIEW, FISH, PLANKTON, MINE, JELLY, WAVE, POWERUP, PARTICLES } from './config.js';

export function makeWorld() {
  return {
    time: 0,
    wave: 1,
    waveTime: 0,
    score: 0,
    lives: FISH.startLives,
    combo: 0,
    comboTimer: 0,
    bestCombo: 0,
    eaten: 0,
    slowTimer: 0,
    magnetTimer: 0,
    shield: false,
    fish: {
      x: VIEW.width / 2, y: VIEW.height / 2,
      vx: 0, vy: 0, angle: 0,
      invulnerable: 0, alive: true,
    },
    plankton: [],
    mines: [],
    jellies: [],
    powerups: [],
    particles: [],
    bubbles: [],
    floats: [],
    spawnAcc: { plankton: 0, mine: 0, jelly: 0, powerup: 0 },
    events: [],
  };
}

function rand(min, max) { return min + Math.random() * (max - min); }
function pick(arr) { return arr[Math.floor(Math.random() * arr.length)]; }

export function spawnPlankton(world) {
  world.plankton.push({
    x: rand(30, VIEW.width - 30),
    y: rand(70, VIEW.height - 30),
    r: PLANKTON.radius * rand(0.8, 1.25),
    phase: rand(0, Math.PI * 2),
    hue: pick(['#7dffd4', '#8afff0', '#a5ff8a', '#ffe066']),
    value: PLANKTON.baseValue,
  });
}

export function spawnMine(world) {
  const fromLeft = Math.random() < 0.5;
  world.mines.push({
    x: fromLeft ? -30 : VIEW.width + 30,
    y: rand(70, VIEW.height - 40),
    vx: (fromLeft ? 1 : -1) * (MINE.baseSpeed + WAVE.speedPerWave * 0 + (world.wave - 1) * MINE.speedPerWave) * rand(0.8, 1.3),
    vy: rand(-18, 18),
    r: MINE.radius * rand(0.85, 1.2),
    rot: rand(0, Math.PI * 2),
    spin: rand(-MINE.spinSpeed, MINE.spinSpeed),
  });
}

export function spawnJelly(world) {
  world.jellies.push({
    x: rand(60, VIEW.width - 60),
    y: -30,
    vx: rand(-14, 14),
    vy: (JELLY.baseSpeed + (world.wave - 1) * JELLY.speedPerWave) * rand(0.85, 1.25),
    r: JELLY.radius * rand(0.9, 1.3),
    phase: rand(0, Math.PI * 2),
    baseX: 0,
  });
  const j = world.jellies[world.jellies.length - 1];
  j.baseX = j.x;
}

export function spawnPowerup(world) {
  const kind = pick(POWERUP.kinds);
  world.powerups.push({
    x: rand(50, VIEW.width - 50),
    y: rand(80, VIEW.height - 50),
    r: POWERUP.radius,
    kind,
    phase: rand(0, Math.PI * 2),
    life: 12,
  });
}

export function burst(world, x, y, color, count, speed) {
  for (let i = 0; i < count; i++) {
    const a = Math.random() * Math.PI * 2;
    const s = rand(speed * 0.3, speed);
    world.particles.push({
      x, y,
      vx: Math.cos(a) * s, vy: Math.sin(a) * s,
      life: rand(0.3, PARTICLES.sparkLife),
      maxLife: PARTICLES.sparkLife,
      r: rand(1.5, 3.5),
      color,
    });
  }
}

export function addFloat(world, x, y, text, color) {
  world.floats.push({ x, y, text, color, life: 1.1, maxLife: 1.1 });
}

// One simulation step. Returns nothing; appends to world.events:
// 'eat', 'hit', 'powerup', 'wave' — the loop turns those into sound + HUD.
export function stepWorld(world, input, dt) {
  const fish = world.fish;
  const slow = world.slowTimer > 0 ? 0.55 : 1;
  const sdt = dt * slow;
  world.time += dt;
  world.waveTime += sdt;
  if (world.slowTimer > 0) world.slowTimer -= dt;
  if (world.magnetTimer > 0) world.magnetTimer -= dt;
  if (fish.invulnerable > 0) fish.invulnerable -= dt;
  if (world.comboTimer > 0) {
    world.comboTimer -= dt;
    if (world.comboTimer <= 0) world.combo = 0;
  }

  // Wave rolls over every WAVE.lengthSeconds: faster water, a fanfare event,
  // and a survival bonus that grows with the wave just cleared.
  if (world.waveTime >= WAVE.lengthSeconds) {
    world.waveTime -= WAVE.lengthSeconds;
    world.wave += 1;
    const bonus = WAVE.clearBonus * (world.wave - 1);
    world.score += bonus;
    addFloat(world, fish.x, fish.y - 30, `WAVE BONUS +${bonus}`, '#7dffd4');
    world.events.push('wave');
    burst(world, fish.x, fish.y, '#7dffd4', 30, 160);
  }

  // --- steer the fish: keys push, mouse pulls ---
  const ax = input.axis();
  fish.vx += ax.x * FISH.accel * dt;
  fish.vy += ax.y * FISH.accel * dt;
  if (input.mouse.active && (input.mouse.down || input.mouse.x !== 0)) {
    const dx = input.mouse.x - fish.x;
    const dy = input.mouse.y - fish.y;
    const dist = Math.hypot(dx, dy);
    if (dist > 14) {
      const pull = Math.min(1, dist / 160) * FISH.accel * 0.9;
      fish.vx += (dx / dist) * pull * dt;
      fish.vy += (dy / dist) * pull * dt;
    }
  }
  const drag = Math.exp(-FISH.drag * dt);
  fish.vx *= drag;
  fish.vy *= drag;
  const speed = Math.hypot(fish.vx, fish.vy);
  if (speed > FISH.maxSpeed) {
    fish.vx = (fish.vx / speed) * FISH.maxSpeed;
    fish.vy = (fish.vy / speed) * FISH.maxSpeed;
  }
  fish.x += fish.vx * dt;
  fish.y += fish.vy * dt;
  fish.x = Math.max(FISH.radius, Math.min(VIEW.width - FISH.radius, fish.x));
  fish.y = Math.max(56 + FISH.radius, Math.min(VIEW.height - FISH.radius, fish.y));
  if (speed > 40) fish.angle = Math.atan2(fish.vy, fish.vx);

  // --- spawning, scaled by wave ---
  const acc = world.spawnAcc;
  acc.plankton += WAVE.planktonPerSecond * sdt;
  while (acc.plankton >= 1) { acc.plankton -= 1; spawnPlankton(world); }
  const mineRate = WAVE.minesPerSecond + (world.wave - 1) * WAVE.minesPerSecondPerWave;
  acc.mine += mineRate * sdt;
  while (acc.mine >= 1) {
    acc.mine -= 1;
    if (world.mines.length < WAVE.maxMines) spawnMine(world);
  }
  const jellyRate = WAVE.jelliesPerSecond + (world.wave - 1) * WAVE.jelliesPerSecondPerWave;
  acc.jelly += jellyRate * sdt;
  while (acc.jelly >= 1) {
    acc.jelly -= 1;
    if (world.jellies.length < WAVE.maxJellies) spawnJelly(world);
  }
  acc.powerup += sdt / POWERUP.everySeconds;
  while (acc.powerup >= 1) { acc.powerup -= 1; spawnPowerup(world); }

  // --- plankton drift, magnet pull, eating ---
  for (let i = world.plankton.length - 1; i >= 0; i--) {
    const p = world.plankton[i];
    p.phase += sdt;
    p.y += Math.sin(p.phase * 0.8) * PLANKTON.driftSpeed * 0.4 * sdt;
    p.x += Math.cos(p.phase * 0.5) * 8 * sdt;
    if (world.magnetTimer > 0) {
      const dx = fish.x - p.x;
      const dy = fish.y - p.y;
      const d = Math.hypot(dx, dy);
      if (d < 240 && d > 1) {
        p.x += (dx / d) * 260 * sdt;
        p.y += (dy / d) * 260 * sdt;
      }
    }
    const d = Math.hypot(fish.x - p.x, fish.y - p.y);
    if (d < FISH.radius + p.r + 2) {
      world.plankton.splice(i, 1);
      world.combo = Math.min(world.combo + 1, PLANKTON.maxCombo);
      world.bestCombo = Math.max(world.bestCombo, world.combo);
      world.comboTimer = PLANKTON.comboWindowSeconds;
      const mult = 1 + (world.combo - 1) * PLANKTON.comboStep;
      const gained = Math.round(p.value * mult);
      world.score += gained;
      world.eaten += 1;
      burst(world, p.x, p.y, p.hue, 8, 90);
      addFloat(world, p.x, p.y - 12, `+${gained}`, '#eafff6');
      world.events.push('eat');
    }
  }

  // --- mines drift across and spin ---
  for (let i = world.mines.length - 1; i >= 0; i--) {
    const m = world.mines[i];
    m.x += m.vx * sdt;
    m.y += m.vy * sdt;
    m.rot += m.spin * sdt;
    if (m.x < -60 || m.x > VIEW.width + 60 || m.y < 20 || m.y > VIEW.height + 60) {
      world.mines.splice(i, 1);
      continue;
    }
    if (fish.invulnerable <= 0 && Math.hypot(fish.x - m.x, fish.y - m.y) < FISH.radius + m.r - 4) {
      world.mines.splice(i, 1);
      hitFish(world, m.x, m.y);
    }
  }

  // --- jellyfish drift down, wobbling ---
  for (let i = world.jellies.length - 1; i >= 0; i--) {
    const j = world.jellies[i];
    j.phase += sdt * JELLY.pulseSpeed;
    j.y += j.vy * sdt;
    j.x = j.baseX + Math.sin(j.phase * 0.7) * JELLY.wobble;
    if (j.y > VIEW.height + 50) { world.jellies.splice(i, 1); continue; }
    if (fish.invulnerable <= 0 && Math.hypot(fish.x - j.x, fish.y - j.y) < FISH.radius + j.r - 5) {
      world.jellies.splice(i, 1);
      hitFish(world, j.x, j.y);
    }
  }

  // --- power-ups: bob, expire, collect ---
  for (let i = world.powerups.length - 1; i >= 0; i--) {
    const u = world.powerups[i];
    u.phase += sdt;
    u.life -= sdt;
    if (u.life <= 0) { world.powerups.splice(i, 1); continue; }
    if (Math.hypot(fish.x - u.x, fish.y - u.y) < FISH.radius + u.r + 4) {
      world.powerups.splice(i, 1);
      applyPowerup(world, u.kind);
      addFloat(world, u.x, u.y - 16, u.kind.toUpperCase() + '!', '#ffd166');
      world.events.push('powerup');
    }
  }

  // --- particles, bubbles, floating score text ---
  for (let i = world.particles.length - 1; i >= 0; i--) {
    const p = world.particles[i];
    p.life -= dt;
    if (p.life <= 0) { world.particles.splice(i, 1); continue; }
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.vx *= 0.98;
    p.vy *= 0.98;
  }
  if (Math.random() < dt * 6) {
    world.bubbles.push({ x: rand(10, VIEW.width - 10), y: VIEW.height + 6, r: rand(2, 6), vy: rand(18, 46) });
  }
  for (let i = world.bubbles.length - 1; i >= 0; i--) {
    const b = world.bubbles[i];
    b.y -= b.vy * dt;
    b.x += Math.sin(world.time * 2 + b.r * 10) * 8 * dt;
    if (b.y < -10) world.bubbles.splice(i, 1);
  }
  for (let i = world.floats.length - 1; i >= 0; i--) {
    const f = world.floats[i];
    f.life -= dt;
    f.y -= 34 * dt;
    if (f.life <= 0) world.floats.splice(i, 1);
  }
}

function applyPowerup(world, kind) {
  if (kind === 'magnet') world.magnetTimer = POWERUP.magnetSeconds;
  if (kind === 'shield') world.shield = true;
  if (kind === 'slow') world.slowTimer = POWERUP.slowSeconds;
}

function hitFish(world, x, y) {
  const fish = world.fish;
  burst(world, x, y, '#ff5d73', PARTICLES.burst, 220);
  if (world.shield) {
    world.shield = false;
    fish.invulnerable = FISH.invulnerableSeconds;
    addFloat(world, fish.x, fish.y - 24, 'SHIELD!', '#8afff0');
    world.events.push('shield');
    return;
  }
  world.lives -= 1;
  world.combo = 0;
  world.comboTimer = 0;
  fish.invulnerable = FISH.invulnerableSeconds;
  burst(world, fish.x, fish.y, '#ffd166', 16, 180);
  world.events.push('hit');
  if (world.lives <= 0) {
    fish.alive = false;
    burst(world, fish.x, fish.y, '#ffd166', 60, 320);
    world.events.push('over');
  }
}
