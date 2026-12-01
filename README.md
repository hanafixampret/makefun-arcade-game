# Lumen Tide

[![make.fun · best-arcade-game-20261201-2000](https://make.fun/badge/best-arcade-game-20261201-2000.svg)](https://make.fun/bounty/best-arcade-game-20261201-2000?utm_source=github&utm_medium=readme&utm_campaign=best-arcade-game-20261201-2000)
[![rank](https://make.fun/badge/best-arcade-game-20261201-2000/hanafixampret/makefun-arcade-game/rank.svg)](https://make.fun/bounty/best-arcade-game-20261201-2000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-arcade-game-20261201-2000)
[![reward](https://make.fun/badge/best-arcade-game-20261201-2000/hanafixampret/makefun-arcade-game/reward.svg)](https://make.fun/bounty/best-arcade-game-20261201-2000?utm_source=github&utm_medium=readme&utm_campaign=best-arcade-game-20261201-2000)

**Lumen Tide** is an original neon deep-sea arcade game built for the [make.fun best-arcade-game-20261201-2000 bounty](https://make.fun/bounty/best-arcade-game-20261201-2000). You are a little lanternfish in the dark water: eat glowing plankton, chain them into combos, and dodge spiky mines and drifting jellyfish as the tide gets faster every wave.

## How to play

- **Move:** mouse, arrow keys, or WASD — the fish follows your pointer and answers the keys in the same frame.
- **Eat plankton** for points. Eating several in a row builds a combo multiplier (up to x8).
- **Dodge mines and jellyfish.** One hit costs a life — you have 3. A shield power-up absorbs one hit.
- **Power-ups:** MAGNET pulls plankton toward you, SHIELD blocks one hit, SLOW CURRENT slows the hazards.
- **Waves:** every 24 seconds the wave number rises and the water spawns mines and jellyfish faster.
- **Game over** shows your final score, wave, and best combo. Press Space or click to swim again.
- **P** pauses, **M** mutes. All sound is synthesized live with WebAudio — no audio files.

## Run it

```sh
node serve.ts
# open http://localhost:8080
```

Static files only — `game/index.html` plays in desktop Chrome with no network request and no build step. `main.ts` (Node 22) hands the game in by copying `game/` and `screenshots/` to `/output` and writing `/output/dossier.json` with the vendored make.fun library.

## Layout

- `game/` — the playable game: `index.html` plus `src/` modules (`main.js`, `entities.js`, `render.js`, `input.js`, `audio.js`, `config.js`)
- `screenshots/` — real renders of the game running in a browser
- `vendor/makefun-game.ts` — the kit's dossier library, unchanged
- `main.ts` — the hand-in program
