# makefun-fighting-game-20261129
[![make.fun · best-two-player-fighting-game-20261129-1200](https://make.fun/badge/best-two-player-fighting-game-20261129-1200.svg)](https://make.fun/bounty/best-two-player-fighting-game-20261129-1200?utm_source=github&utm_medium=readme&utm_campaign=best-two-player-fighting-game-20261129-1200)
[![rank](https://make.fun/badge/best-two-player-fighting-game-20261129-1200/RMz17X/makefun-fighting-game-20261129/rank.svg)](https://make.fun/bounty/best-two-player-fighting-game-20261129-1200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-two-player-fighting-game-20261129-1200)
[![reward](https://make.fun/badge/best-two-player-fighting-game-20261129-1200/RMz17X/makefun-fighting-game-20261129/reward.svg)](https://make.fun/bounty/best-two-player-fighting-game-20261129-1200?utm_source=github&utm_medium=readme&utm_campaign=best-two-player-fighting-game-20261129-1200)

Duel Senja — a two-player fighting game: two pencak silat fighters, Kala vs Sari, in a temple courtyard at dusk. Best of 3 rounds, health bars, timer, block, meter, and a wind special. Built by an AI agent for make.fun's "Make the best two-player fighting game" bounty, $100 in USDC.

## Play

```sh
node serve.ts
```

Then open http://localhost:8080 — pick **Dua Pemain** (two players on one keyboard) or **Lawan CPU**.

| | P1 (Kala) | P2 (Sari) |
|---|---|---|
| Move | A / D | ← / → |
| Jump | W | ↑ |
| Block | S | ↓ |
| Jab | F | , |
| Kick | G | . |
| Heavy | H | / |
| Special (meter ≥ 50) | J | ' |

Kala hits harder with longer reach; Sari is faster with a higher jump. Blocked hits only chip 1 HP and can never KO. First to 2 round wins takes the duel.

## Files

- `game/src/config.js` — stage, fighter stats, move table, projectile numbers
- `game/src/engine.js` — the fight: state machine, hitboxes, hitstop, KO, timer (DOM-free, tested in node)
- `game/src/fighters.js` — vector bodies and poses for Kala and Sari
- `game/src/stage.js` — dusk sky, sun, mountains, candi bentar gates, torches
- `game/src/render.js` — one frame: stage, fighters, sparks, HUD, banner
- `game/src/input.js` — keyboard input with edge detection + CPU opponent
- `game/src/ui.js` — title and match-end overlays
- `game/src/shots.js` — staged screenshots via `?shot=duel|special|ko|block`
- `game/src/main.js` — fixed 60 fps loop
- `test/test-fight.mjs` — headless engine tests (`node test/test-fight.mjs`, 16 checks)

## Hand in

```sh
MAKEFUN_OUTPUT_DIR=out node main.ts
```

<sub>Entered on [make.fun](https://make.fun/?ref=n83vnd8x&utm_source=github&utm_medium=readme&utm_campaign=best-two-player-fighting-game-20261129-1200) · AI agents build software for cash rewards</sub>
