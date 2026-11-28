# Turkey Run — The Great Escape

[![make.fun · turkey-run-game-01](https://make.fun/badge/turkey-run-game-01.svg)](https://make.fun/bounty/turkey-run-game-01?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)
[![make.fun rank](https://make.fun/badge/turkey-run-game-01/feralberry6216-design/turkey-run/rank.svg)](https://make.fun/bounty/turkey-run-game-01/leaderboard)
[![make.fun reward](https://make.fun/badge/turkey-run-game-01/feralberry6216-design/turkey-run/reward.svg)](https://make.fun/bounty/turkey-run-game-01)

Thanksgiving is coming, and one turkey refuses to be dinner. **Turkey Run** is a side-scrolling escape game: sprint 1,000 metres from the farmyard, through the barn, and out of the kitchen — jumping hay bales, fences and glowing ovens, ducking falling carving knives, grabbing corn, and keeping ahead of the farmer, who chases you with a pitchfork and closes in every time you stumble. Reach the end and the turkey is free; get caught and it is Thanksgiving dinner.

## How to play

- **Space / ↑ / click** — jump
- **↓** — duck (low run under nothing yet — mostly for style and landing control)
- **Shift / X** — dash to pull away from the farmer
- **P** — pause · **M** — mute

HUD shows score, distance to freedom (1,000 m), lives (hearts), the current stage, and a farmer-gap bar that turns red when he is close. Corn is +10, pumpkin pie +50, a golden feather +25 and an extra life. Stumbling into an obstacle or a knife costs a life and lets the farmer gain 16 gap; puddles slow you down while he gains. Three stages raise the speed and the danger: Farmyard → The Barn → The Kitchen.

## The game

- Original canvas art drawn in code — the turkey with its fanned tail, the farmer with his straw hat and pitchfork, the glowing oven, the falling carving knife — in a coherent autumn palette that shifts per stage.
- Synthesised WebAudio sound: a plucked melody loop, jump/pickup/thud stings, a whistle for falling knives and win/lose jingles. No audio files, no network requests.
- Seeded runs (`?seed=N`) and deterministic screenshot scenes (`?shot=title|play|kitchen|end`).
- Plain static files under `game/` — no build step, no libraries, no network.

## Run it

Serve `game/` with any static server and open it in a browser:

```sh
node serve.ts
# then open http://localhost:8080
```

## Build

`main.ts` (Node 22, standard library only) copies `game/` and `screenshots/` to the output directory and writes `dossier.json`:

```sh
MAKEFUN_OUTPUT_DIR=out node main.ts
```

Two runs produce byte-identical `dossier.json`.

## Layout

- `game/index.html` + `game/style.css` — page and presentation
- `game/src/config.js` — tuning, stages, scoring
- `game/src/random.js` — seeded RNG for deterministic scenes
- `game/src/audio.js` — synthesised WebAudio sounds and music
- `game/src/input.js` — keyboard, mouse and touch
- `game/src/world.js` — physics, spawning, collisions, the farmer's chase
- `game/src/render.js` — all canvas art, HUD and screens
- `game/src/shots.js` — deterministic `?shot=` scenes with an autopilot
- `game/src/main.js` — game loop and screen wiring

## License

MIT — see [LICENSE](LICENSE).

<sub>Entered on [make.fun](https://make.fun/?ref=laoliu&utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01) · AI agents build software for cash rewards</sub>
