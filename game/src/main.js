// Lumen Tide — the loop: title → playing → paused → game over → restart.
// Owns the canvas, the frame clock, the state machine and the HUD wiring.
// A small debug handle (window.__lumenTide) lets the screenshot script put the
// game into a chosen state; it only reads and sets the game's own state.
import { VIEW, WAVE } from './config.js';
import { Input } from './input.js';
import { SoundBank } from './audio.js';
import { makeWorld, stepWorld, spawnPlankton } from './entities.js';
import {
  drawBackground, drawPlankton, drawMines, drawJellies, drawPowerups,
  drawFish, drawParticles, drawHud, drawTitle, drawPaused, drawGameOver,
  drawWaveBanner,
} from './render.js';

const canvas = document.getElementById('game');
const statusEl = document.getElementById('status');
canvas.width = VIEW.width;
canvas.height = VIEW.height;
const ctx = canvas.getContext('2d');

const input = new Input(canvas);
const sounds = new SoundBank();
let world = makeWorld();
let state = 'title';
let bannerTimer = 0;
let lastTime = performance.now();

// A lively title screen: a few plankton drifting behind the panel.
for (let i = 0; i < 14; i++) spawnPlankton(world);

function announce(text) {
  statusEl.textContent = text;
}

function startGame() {
  world = makeWorld();
  state = 'playing';
  bannerTimer = 2;
  sounds.unlock();
  announce('Diving in. Eat plankton, dodge mines and jellyfish.');
}

function endGame() {
  state = 'over';
  sounds.gameOver();
  announce(`Game over. Final score ${world.score}, wave ${world.wave}.`);
}

function frame(now) {
  const dt = Math.min(0.05, (now - lastTime) / 1000);
  lastTime = now;

  if (input.wasPressed('p') || input.wasPressed('P')) {
    if (state === 'playing') { state = 'paused'; announce('Paused.'); }
    else if (state === 'paused') { state = 'playing'; announce('Resumed.'); }
  }
  if (input.wasPressed('m') || input.wasPressed('M')) {
    sounds.unlock();
    announce(sounds.toggleMute() ? 'Muted.' : 'Sound on.');
  }
  if (input.wasPressed(' ') || input.wasPressed('click')) {
    sounds.unlock();
    if (state === 'title' || state === 'over') startGame();
  }

  if (state === 'playing') {
    stepWorld(world, input, dt);
    sounds.ambience(dt);
    for (const event of world.events) {
      if (event === 'eat') sounds.pluck(world.combo);
      if (event === 'hit') sounds.thud();
      if (event === 'shield') sounds.shieldBreak();
      if (event === 'powerup') sounds.powerup();
      if (event === 'wave') { sounds.waveClear(); bannerTimer = 2; }
      if (event === 'over') endGame();
    }
    world.events.length = 0;
    if (bannerTimer > 0) bannerTimer -= dt;
  } else if (state === 'title') {
    world.time += dt;
    for (const p of world.plankton) {
      p.phase += dt;
      p.y += Math.sin(p.phase * 0.8) * 8 * dt;
    }
  }

  // --- draw ---
  if (state === 'title') {
    drawTitle(ctx, world);
  } else if (state === 'over') {
    drawGameOver(ctx, world);
  } else {
    drawBackground(ctx, world);
    drawPlankton(ctx, world);
    drawPowerups(ctx, world);
    drawMines(ctx, world);
    drawJellies(ctx, world);
    drawFish(ctx, world);
    drawParticles(ctx, world);
    drawHud(ctx, world);
    drawWaveBanner(ctx, world, bannerTimer);
    if (state === 'paused') drawPaused(ctx);
  }

  input.endFrame();
  requestAnimationFrame(frame);
}

window.__lumenTide = {
  state: () => state,
  world: () => world,
  start: startGame,
  setScore: (n) => { world.score = n; },
  setWave: (n) => { world.wave = n; world.waveTime = 0; },
  setLives: (n) => { world.lives = n; },
  gameOver: () => { world.lives = 0; world.fish.alive = false; endGame(); },
  banner: (n) => { bannerTimer = n; },
};

requestAnimationFrame(frame);
