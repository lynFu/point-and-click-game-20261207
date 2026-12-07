[![make.fun · best-point-and-click-game-20261206-2000](https://make.fun/badge/best-point-and-click-game-20261206-2000.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![rank](https://make.fun/badge/best-point-and-click-game-20261206-2000/lynFu/point-and-click-game-20261207/rank.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![reward](https://make.fun/badge/best-point-and-click-game-20261206-2000/lynFu/point-and-click-game-20261207/reward.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)

# Emberwick: The Last Tide

A complete, original point-and-click adventure for the make.fun
`best-point-and-click-game-20261206-2000` bounty. The storm lantern above
Emberwick harbour is dark, the ferry is feeling for the shore, and old keeper
Bram's knees have retired. You are **Wren**, his apprentice in the yellow
raincoat: fetch storm-oil, trim the wick, polish the great lens, and strike
one storm match before the last tide.

Every scene is painted in code — dusk dock, lamp room, dawn ending — with
PixiJS particles, a sweeping light beam, synthesized harbour sound, and an
NPC who remembers whether you tried the locked door or rang the tide bell.

## How to play

Serve `game/` with any static server (or `node serve.ts`, then open
http://localhost:8080) and play in a desktop browser. No network requests, no
build step — everything, including PixiJS, is vendored under `game/`.

- **Click** — walk there; click a glowing, labelled hotspot to use it
- **Click an inventory item, then a hotspot** — use the item there
- **Right-click / Shift+click** — examine; click a selected item to examine it
- **1–7** — select an inventory item; **Space** — next dialogue line
- **Arrow keys / WASD** — walk; **H** — contextual hint
- **Esc** — pause and controls; **R** — restart the evening

The puzzle chain is taught in the story: Bram's list, the empty square socket
on the oil pump, the shears on the crate, the sailcloth on the rowboat, and
the tide chart in the lamp room. Wrong item uses get a specific refusal, and
the lamp refuses to light until oil, wick and lens are all ready.

## Files

- `game/index.html` — page shell; loads vendored PixiJS and the game modules
- `game/src/config.js` — constants, palette, item catalogue
- `game/src/paint.js` — painted backgrounds (dock, lamp room, dawn)
- `game/src/characters.js` — Wren's walk cycle and Bram, drawn per frame
- `game/src/story.js` — hotspot geometry and dialogue, including Bram's memory
- `game/src/puzzles.js` — puzzle logic, hints and examine text
- `game/src/render.js` — particles, hotspot glow/labels, dialogue, inventory
- `game/src/items.js` — inventory icons
- `game/src/audio.js` — synthesized ambience and sound effects
- `game/src/input.js` — pointer and keyboard input
- `game/src/shots.js` — deterministic `?shot=1..4` screenshot scenes
- `game/src/main.js` — game state, walking and dialogue flow
- `game/vendor/pixi.min.js` — vendored PixiJS
- `main.ts` — copies `game/` and `screenshots/` to the output and writes the dossier
- `serve.ts` — tiny local static server; `shots.json` — screenshot list
- `screenshots/` — four real renders of the game (cover first)
