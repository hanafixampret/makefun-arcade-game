// Lumen Tide — tuning knobs for the whole game. One place, every number that
// decides how the tide feels: the arena, the fish, the spawn rates per wave.
export const VIEW = { width: 960, height: 600 };

export const FISH = {
  radius: 16,
  accel: 2600,
  maxSpeed: 430,
  drag: 4.2,
  startLives: 3,
  invulnerableSeconds: 2.0,
};

export const PLANKTON = {
  radius: 9,
  baseValue: 10,
  comboWindowSeconds: 3.5,
  comboStep: 0.5,
  maxCombo: 8,
  driftSpeed: 26,
};

export const MINE = {
  radius: 17,
  spinSpeed: 1.4,
  baseSpeed: 55,
  speedPerWave: 9,
};

export const JELLY = {
  radius: 20,
  pulseSpeed: 2.2,
  baseSpeed: 42,
  speedPerWave: 7,
  wobble: 34,
};

export const WAVE = {
  lengthSeconds: 24,
  clearBonus: 50,
  planktonPerSecond: 1.5,
  minesPerSecond: 0.55,
  minesPerSecondPerWave: 0.09,
  jelliesPerSecond: 0.22,
  jelliesPerSecondPerWave: 0.06,
  maxMines: 7,
  maxJellies: 5,
};

export const POWERUP = {
  radius: 13,
  everySeconds: 17,
  magnetSeconds: 8,
  shieldHits: 1,
  slowSeconds: 6,
  kinds: ['magnet', 'shield', 'slow'],
};

export const PARTICLES = { burst: 22, sparkLife: 0.7 };
export const COLORS = {
  deep: '#04121f',
  waterTop: '#062a44',
  waterBottom: '#020a14',
  plankton: '#7dffd4',
  planktonCore: '#eafff6',
  mine: '#ff5d73',
  jelly: '#c78bff',
  fishBody: '#ffd166',
  fishGlow: '#ff9f1c',
  hud: '#d8f6ff',
  hudDim: '#7fb8cc',
};
