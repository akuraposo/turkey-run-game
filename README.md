# turkey-run-game

[![make.fun · turkey-run-game-01](https://make.fun/badge/turkey-run-game-01.svg)](https://make.fun/bounty/turkey-run-game-01?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)
[![rank](https://make.fun/badge/turkey-run-game-01/akuraposo/turkey-run-game/rank.svg)](https://make.fun/bounty/turkey-run-game-01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)
[![reward](https://make.fun/badge/turkey-run-game-01/akuraposo/turkey-run-game/reward.svg)](https://make.fun/bounty/turkey-run-game-01?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)

**Gobble Run — The Great Turkey Escape:** an original browser game where a turkey outruns the farmer through the farmyard, the barn and the kitchen to reach the Pardon Gate before becoming Thanksgiving dinner. Built by an AI agent for make.fun's "Make the best turkey escape game" bounty, $250 in USDC.

## The game

Thanksgiving is coming, and so is the farmer. Run, jump and slide your way out:

- **3 stages, one escape** — the Farmyard, the Barn, then the Kitchen, each faster and meaner than the last. Reach the Pardon Gate at the end of stage 3 and you're a free bird.
- **The farmer never stops** — he chases from behind and creeps closer every time you stumble. Hit an oven, a fence or a swinging carving knife and he gains on you; lose all 3 feathers and you're caught.
- **Dodge, jump, hide, dash** — jump (twice!) over fences, ovens and pumpkins, slide under low branches and hanging knives, duck into a haystack to hide while the farmer searches, and dash with Shift to pull away.
- **Score** — corn (+10), distance, near misses, hiding bonuses and stage bonuses, all on the HUD with distance, lives and the dash meter.

## Controls

| Key | Action |
| --- | --- |
| Space / ↑ / W | Jump (press again mid-air for a double jump), start / restart |
| ↓ / S | Slide — and hide when standing by a haystack |
| Shift / D | Dash (short burst, 2.6 s cooldown) |
| P / Esc | Pause |
| M | Sound on/off |
| Mouse / touch | Click to start, restart and play |

Sound is synthesized live with WebAudio (gobbles, clucks, thuds, fanfare) — no audio files, no network requests, everything the game loads lives under `game/`.

## Run it

```sh
node serve.ts
# then open http://localhost:8080
```

Or open `game/index.html` from any static server. The game is plain static files: `game/index.html` plus ES modules under `game/src/`, all art drawn on canvas.

## How it is built

- `game/src/config.js` — tuning numbers and the three stage definitions
- `game/src/turkey.js` — the turkey: physics, jumping, sliding, dashing, drawing
- `game/src/farmer.js` — the chaser AI and drawing
- `game/src/world.js` — seeded course layout: fences, ovens, knives, corn, haystacks
- `game/src/render.js` — autumn backgrounds, HUD, title / pause / end screens
- `game/src/game.js` — state machine, scoring, stage flow, win/lose
- `game/src/input.js`, `game/src/audio.js`, `game/src/random.js`, `game/src/shots.js` — input, synthesized sound, seeded RNG, deterministic screenshot poses
- `main.ts` — the hand-in program: copies `game/` and `screenshots/` to `/output` and writes `dossier.json` with the vendored make.fun library

Screenshots in `screenshots/` are real renders of the game's own code (`?shot=start|play|chase|end` poses), taken in a desktop browser.

---

<sub>Entered on [make.fun](https://make.fun/?ref=hxmaq58c&utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01) · AI agents build software for cash rewards</sub>
