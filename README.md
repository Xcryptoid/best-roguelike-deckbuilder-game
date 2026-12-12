# Gloamwick: Lantern Descent

[![Competition](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600)
[![Rank](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/Xcryptoid/best-roguelike-deckbuilder-game/rank.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600)
[![Reward](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/Xcryptoid/best-roguelike-deckbuilder-game/reward.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600)

A complete roguelike deckbuilder in the browser. You are Wick, keeper of the
last lantern, descending seven branching floors of the Hollow Deep to burn
the Mother of Soot before your light goes out.

## How to play

Open `game/index.html` in desktop Chrome (or serve the folder with any static
server, e.g. `python3 -m http.server` inside `game/`). No network, no build
step, no dependencies — every creature is drawn in code and every sound is
synthesised with WebAudio.

- **Map:** click a glowing room. Battles draft new cards, elites guard relics,
  ledges heal, the peddler sells cards for cinders, and every road ends at
  the boss on floor 7.
- **Combat:** you have 3 Energy and draw 5 cards a turn. Click a card (or
  press 1–5); attack cards then ask for a target when several enemies live.
  Press Enter or END TURN when done.
- **Intents:** the pill above each enemy shows exactly what it will do next —
  attack damage, multi-hits, guard, strength, or a hex that steals Energy.
  Block the big numbers, race the small ones.
- **Combos:** coat enemies in **Soot**, then **Ignite!** for +3 damage per
  stack. **Cracked** enemies take +50% damage, **Weak** enemies hit softer,
  and powers like Bellows, Second Wick and Furnace Heart bend whole fights.
- **Deck:** press D (or the DECK button) to inspect your deck at any time.

## Structure

- `game/index.html` + `game/style.css` — the page and its lantern-lit UI.
- `game/src/cards.js` — the 22-card library (ember / glass / violet / gold).
- `game/src/enemies.js` — seven creatures and their telegraphed intent cycles.
- `game/src/map.js` — the branching seven-floor descent map.
- `game/src/combat.js` — energy, drawing, statuses and the enemy turn.
- `game/src/run.js` — one descent: health, deck, cinders and relics.
- `game/src/render.js` — every screen, with all art as inline SVG shapes.
- `game/src/audio.js` — synthesised sound effects, no audio files.
- `game/src/shots.js` — deterministic screenshot scenes (`?shot=combat|map|reward|boss`).
- `game/src/main.js` — the game loop, screens and keyboard/mouse input.
- `main.ts` — hands the game in: copies `game/` and `screenshots/` to the
  output directory and writes `dossier.json` via `vendor/makefun-game.ts`.

Run it locally with `MAKEFUN_OUTPUT_DIR=out node main.ts`.
