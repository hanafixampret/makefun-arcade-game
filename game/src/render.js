// Lumen Tide — every pixel the player sees. Canvas 2D, no images: the fish,
// mines, jellyfish and plankton are all drawn shapes with glow (shadowBlur).
// The HUD is drawn on the same canvas: score centred at the top, lives in the
// top-left corner, wave top-right, combo meter under the score.
import { VIEW, COLORS, FISH, JELLY } from './config.js';

export function drawBackground(ctx, world) {
  const g = ctx.createLinearGradient(0, 0, 0, VIEW.height);
  g.addColorStop(0, COLORS.waterTop);
  g.addColorStop(1, COLORS.waterBottom);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  // Distant light shafts.
  ctx.save();
  ctx.globalAlpha = 0.05;
  ctx.fillStyle = '#9fe8ff';
  for (let i = 0; i < 4; i++) {
    const x = 120 + i * 220 + Math.sin(world.time * 0.1 + i) * 20;
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x + 90, 0);
    ctx.lineTo(x + 40, VIEW.height);
    ctx.lineTo(x - 60, VIEW.height);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();
  // Rising bubbles.
  for (const b of world.bubbles) {
    ctx.globalAlpha = 0.35;
    ctx.strokeStyle = '#bfefff';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.globalAlpha = 1;
}

export function drawPlankton(ctx, world) {
  for (const p of world.plankton) {
    const pulse = 0.75 + Math.sin(p.phase * 3) * 0.25;
    ctx.save();
    ctx.shadowColor = p.hue;
    ctx.shadowBlur = 14 * pulse;
    ctx.fillStyle = p.hue;
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.r * pulse, 0, Math.PI * 2);
    ctx.fill();
    ctx.shadowBlur = 0;
    ctx.fillStyle = COLORS.planktonCore;
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.r * 0.45 * pulse, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
}

export function drawMines(ctx, world) {
  for (const m of world.mines) {
    ctx.save();
    ctx.translate(m.x, m.y);
    ctx.rotate(m.rot);
    ctx.shadowColor = COLORS.mine;
    ctx.shadowBlur = 12;
    ctx.fillStyle = '#3a0d18';
    ctx.strokeStyle = COLORS.mine;
    ctx.lineWidth = 2.5;
    // Eight spikes.
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      ctx.beginPath();
      ctx.moveTo(Math.cos(a) * m.r * 0.7, Math.sin(a) * m.r * 0.7);
      ctx.lineTo(Math.cos(a) * m.r * 1.35, Math.sin(a) * m.r * 1.35);
      ctx.stroke();
    }
    ctx.beginPath();
    ctx.arc(0, 0, m.r * 0.72, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = COLORS.mine;
    ctx.beginPath();
    ctx.arc(0, 0, m.r * 0.28, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
}

export function drawJellies(ctx, world) {
  for (const j of world.jellies) {
    const squash = 1 + Math.sin(j.phase) * 0.12;
    ctx.save();
    ctx.translate(j.x, j.y);
    ctx.scale(1, squash);
    ctx.shadowColor = COLORS.jelly;
    ctx.shadowBlur = 16;
    // Dome.
    ctx.fillStyle = 'rgba(199, 139, 255, 0.85)';
    ctx.beginPath();
    ctx.arc(0, 0, j.r, Math.PI, 0);
    ctx.closePath();
    ctx.fill();
    ctx.shadowBlur = 0;
    // Tentacles.
    ctx.strokeStyle = 'rgba(220, 180, 255, 0.8)';
    ctx.lineWidth = 2;
    for (let t = -2; t <= 2; t++) {
      const sway = Math.sin(j.phase * 1.3 + t) * 6;
      ctx.beginPath();
      ctx.moveTo(t * j.r * 0.32, j.r * 0.1);
      ctx.quadraticCurveTo(t * j.r * 0.32 + sway, j.r * 0.8, t * j.r * 0.32 + sway * 1.6, j.r * 1.35);
      ctx.stroke();
    }
    // Glowing spots on the dome.
    ctx.fillStyle = '#f3e8ff';
    for (let s = 0; s < 3; s++) {
      ctx.beginPath();
      ctx.arc((s - 1) * j.r * 0.4, -j.r * 0.45, 2.4, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }
}

export function drawPowerups(ctx, world) {
  for (const u of world.powerups) {
    const bob = Math.sin(u.phase * 2) * 4;
    const blink = u.life < 3 ? (Math.sin(u.phase * 10) > 0 ? 1 : 0.35) : 1;
    ctx.save();
    ctx.globalAlpha = blink;
    ctx.translate(u.x, u.y + bob);
    ctx.shadowBlur = 14;
    if (u.kind === 'magnet') {
      ctx.shadowColor = '#ff6b9d';
      ctx.strokeStyle = '#ff6b9d';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(0, 0, u.r, Math.PI, 0);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(-u.r, 0);
      ctx.lineTo(-u.r, 6);
      ctx.moveTo(u.r, 0);
      ctx.lineTo(u.r, 6);
      ctx.stroke();
    } else if (u.kind === 'shield') {
      ctx.shadowColor = '#8afff0';
      ctx.strokeStyle = '#8afff0';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(0, 0, u.r, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = 'rgba(138, 255, 240, 0.35)';
      ctx.beginPath();
      ctx.arc(0, 0, u.r - 5, 0, Math.PI * 2);
      ctx.fill();
    } else {
      ctx.shadowColor = '#9fe8ff';
      ctx.strokeStyle = '#9fe8ff';
      ctx.fillStyle = '#9fe8ff';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(0, 0, u.r, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(-3, -6);
      ctx.lineTo(5, 0);
      ctx.lineTo(-3, 6);
      ctx.lineTo(-3, -6);
      ctx.fill();
    }
    ctx.restore();
  }
}

export function drawFish(ctx, world) {
  const fish = world.fish;
  if (!fish.alive) return;
  const blink = fish.invulnerable > 0 && Math.floor(world.time * 12) % 2 === 0;
  ctx.save();
  ctx.translate(fish.x, fish.y);
  ctx.rotate(fish.angle);
  if (blink) ctx.globalAlpha = 0.35;
  // Glow halo.
  ctx.shadowColor = COLORS.fishGlow;
  ctx.shadowBlur = 22;
  // Tail.
  ctx.fillStyle = '#ff9f1c';
  ctx.beginPath();
  ctx.moveTo(-FISH.radius * 0.7, 0);
  ctx.lineTo(-FISH.radius * 1.7, -FISH.radius * 0.75);
  ctx.lineTo(-FISH.radius * 1.7, FISH.radius * 0.75);
  ctx.closePath();
  ctx.fill();
  // Body: a lanternfish teardrop.
  ctx.fillStyle = COLORS.fishBody;
  ctx.beginPath();
  ctx.ellipse(0, 0, FISH.radius * 1.25, FISH.radius * 0.8, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.shadowBlur = 0;
  // Belly stripe.
  ctx.fillStyle = '#fff3c4';
  ctx.beginPath();
  ctx.ellipse(2, FISH.radius * 0.35, FISH.radius * 0.9, FISH.radius * 0.3, 0, 0, Math.PI * 2);
  ctx.fill();
  // The lantern: a glowing lure above the head.
  ctx.strokeStyle = '#ffd166';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(FISH.radius * 0.5, -FISH.radius * 0.55);
  ctx.quadraticCurveTo(FISH.radius * 0.9, -FISH.radius * 1.5, FISH.radius * 1.5, -FISH.radius * 1.1);
  ctx.stroke();
  ctx.shadowColor = '#fff7ae';
  ctx.shadowBlur = 16;
  ctx.fillStyle = '#fff7ae';
  ctx.beginPath();
  ctx.arc(FISH.radius * 1.5, -FISH.radius * 1.1, 4.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.shadowBlur = 0;
  // Eye.
  ctx.fillStyle = '#1a1a1a';
  ctx.beginPath();
  ctx.arc(FISH.radius * 0.6, -FISH.radius * 0.2, 3.4, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(FISH.radius * 0.7, -FISH.radius * 0.3, 1.3, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  // Shield bubble.
  if (world.shield) {
    ctx.save();
    ctx.strokeStyle = 'rgba(138, 255, 240, 0.9)';
    ctx.lineWidth = 2.5;
    ctx.shadowColor = '#8afff0';
    ctx.shadowBlur = 12;
    ctx.beginPath();
    ctx.arc(fish.x, fish.y, FISH.radius + 12, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }
}

export function drawParticles(ctx, world) {
  for (const p of world.particles) {
    ctx.globalAlpha = Math.max(0, p.life / p.maxLife);
    ctx.fillStyle = p.color;
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
  for (const f of world.floats) {
    ctx.globalAlpha = Math.max(0, f.life / f.maxLife);
    ctx.fillStyle = f.color;
    ctx.font = 'bold 15px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(f.text, f.x, f.y);
  }
  ctx.globalAlpha = 1;
}

export function drawHud(ctx, world) {
  ctx.save();
  ctx.fillStyle = 'rgba(2, 10, 20, 0.55)';
  ctx.fillRect(0, 0, VIEW.width, 52);
  ctx.fillStyle = COLORS.hud;
  ctx.textAlign = 'center';
  ctx.font = 'bold 26px system-ui, sans-serif';
  ctx.fillText(`SCORE ${world.score}`, VIEW.width / 2, 34);
  // Lives top-left: little fish icons.
  ctx.textAlign = 'left';
  ctx.font = 'bold 15px system-ui, sans-serif';
  ctx.fillStyle = COLORS.hudDim;
  ctx.fillText('LIVES', 16, 22);
  for (let i = 0; i < world.lives; i++) {
    const x = 78 + i * 26;
    ctx.fillStyle = COLORS.fishBody;
    ctx.beginPath();
    ctx.ellipse(x, 30, 9, 6, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(x - 8, 30);
    ctx.lineTo(x - 15, 24);
    ctx.lineTo(x - 15, 36);
    ctx.closePath();
    ctx.fill();
  }
  if (world.shield) {
    ctx.fillStyle = '#8afff0';
    ctx.beginPath();
    ctx.arc(78 + world.lives * 26 + 8, 30, 7, 0, Math.PI * 2);
    ctx.stroke();
  }
  // Wave top-right.
  ctx.textAlign = 'right';
  ctx.fillStyle = COLORS.hud;
  ctx.font = 'bold 20px system-ui, sans-serif';
  ctx.fillText(`WAVE ${world.wave}`, VIEW.width - 16, 30);
  ctx.fillStyle = COLORS.hudDim;
  ctx.font = '13px system-ui, sans-serif';
  ctx.fillText(`eaten ${world.eaten} · best combo x${world.bestCombo}`, VIEW.width - 16, 48);
  // Combo meter under the score.
  if (world.combo >= 2) {
    const w = 130;
    const frac = world.comboTimer / 3.5;
    ctx.fillStyle = 'rgba(125, 255, 212, 0.25)';
    ctx.fillRect(VIEW.width / 2 - w / 2, 42, w, 5);
    ctx.fillStyle = '#7dffd4';
    ctx.fillRect(VIEW.width / 2 - w / 2, 42, w * Math.max(0, frac), 5);
    ctx.fillStyle = '#7dffd4';
    ctx.font = 'bold 13px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(`COMBO x${world.combo}`, VIEW.width / 2, 62);
  }
  // Wave progress: a thin tide line creeping across the bottom of the HUD.
  const waveFrac = Math.min(1, world.waveTime / 24);
  ctx.fillStyle = 'rgba(125, 255, 212, 0.18)';
  ctx.fillRect(0, 52, VIEW.width, 3);
  ctx.fillStyle = '#7dffd4';
  ctx.fillRect(0, 52, VIEW.width * waveFrac, 3);
  // Active power-up timers, bottom-left.
  let ty = VIEW.height - 18;
  ctx.textAlign = 'left';
  ctx.font = 'bold 13px system-ui, sans-serif';
  if (world.magnetTimer > 0) {
    ctx.fillStyle = '#ff6b9d';
    ctx.fillText(`MAGNET ${Math.ceil(world.magnetTimer)}s`, 16, ty);
    ty -= 18;
  }
  if (world.slowTimer > 0) {
    ctx.fillStyle = '#9fe8ff';
    ctx.fillText(`SLOW CURRENT ${Math.ceil(world.slowTimer)}s`, 16, ty);
  }
  ctx.restore();
}

function panel(ctx, title, lines, accent) {
  ctx.save();
  ctx.fillStyle = 'rgba(2, 10, 20, 0.72)';
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  ctx.textAlign = 'center';
  ctx.fillStyle = accent;
  ctx.font = 'bold 54px system-ui, sans-serif';
  ctx.shadowColor = accent;
  ctx.shadowBlur = 26;
  ctx.fillText(title, VIEW.width / 2, 190);
  ctx.shadowBlur = 0;
  ctx.fillStyle = '#d8f6ff';
  ctx.font = '19px system-ui, sans-serif';
  lines.forEach((line, i) => ctx.fillText(line, VIEW.width / 2, 250 + i * 32));
  ctx.restore();
}

export function drawTitle(ctx, world) {
  drawBackground(ctx, world);
  drawPlankton(ctx, world);
  panel(ctx, 'LUMEN TIDE', [
    'Guide the lanternfish through the deep.',
    'Eat glowing plankton — chain them for combos.',
    'Dodge spiky mines and drifting jellyfish.',
    '',
    'Move: mouse, arrow keys or WASD · Pause: P · Mute: M',
    'Grab MAGNET, SHIELD and SLOW CURRENT power-ups.',
    '',
    'Press SPACE or CLICK to dive in',
  ], '#7dffd4');
}

export function drawPaused(ctx) {
  ctx.save();
  ctx.fillStyle = 'rgba(2, 10, 20, 0.6)';
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  ctx.fillStyle = '#d8f6ff';
  ctx.textAlign = 'center';
  ctx.font = 'bold 44px system-ui, sans-serif';
  ctx.fillText('PAUSED', VIEW.width / 2, VIEW.height / 2 - 10);
  ctx.font = '18px system-ui, sans-serif';
  ctx.fillText('Press P to keep swimming', VIEW.width / 2, VIEW.height / 2 + 30);
  ctx.restore();
}

export function drawGameOver(ctx, world) {
  drawBackground(ctx, world);
  panel(ctx, 'THE TIDE TOOK YOU', [
    `FINAL SCORE  ${world.score}`,
    `You reached WAVE ${world.wave} and ate ${world.eaten} plankton.`,
    `Best combo x${world.bestCombo}.`,
    '',
    'Press SPACE or CLICK to swim again',
  ], '#ff5d73');
}

export function drawWaveBanner(ctx, world, bannerTimer) {
  if (bannerTimer <= 0) return;
  ctx.save();
  ctx.globalAlpha = Math.min(1, bannerTimer);
  ctx.fillStyle = '#7dffd4';
  ctx.textAlign = 'center';
  ctx.font = 'bold 40px system-ui, sans-serif';
  ctx.shadowColor = '#7dffd4';
  ctx.shadowBlur = 20;
  ctx.fillText(`WAVE ${world.wave}`, VIEW.width / 2, 150);
  ctx.restore();
}
