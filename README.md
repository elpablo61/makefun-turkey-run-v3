# Gobble Dash — The Great Thanksgiving Escape

[![make.fun · turkey-run-game-01](https://make.fun/badge/turkey-run-game-01.svg)](https://make.fun/bounty/turkey-run-game-01?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)
[![rank](https://make.fun/badge/turkey-run-game-01/elpablo61/makefun-turkey-run-v3/rank.svg)](https://make.fun/bounty/turkey-run-game-01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)
[![reward](https://make.fun/badge/turkey-run-game-01/elpablo61/makefun-turkey-run-v3/reward.svg)](https://make.fun/bounty/turkey-run-game-01?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)

Pip the turkey is on the menu tonight. Outrun Gus the farmer across the
farmyard, through the pumpkin patch, and past the lit oven in the kitchen —
then vanish into the autumn woods.

## How to play

Open `game/index.html` in a desktop browser (Chrome recommended). The game
is plain static files and plays fully offline; there is no network request.

| Key | Action |
| --- | --- |
| ← → / A D | Run |
| Space / ↑ / W | Jump |
| Shift / J | Dash (short burst, then a cooldown) |
| ↓ / S | Hide in a haystack |
| P / Esc | Pause |
| M | Mute |
| Enter / click | Start, restart |
| R | Restart from an end screen |

## The rules of the escape

- **Three stages, one escape:** the farmyard, the garden & barn, and the
  kitchen. Reach the gate at the end of each stage to move on.
- **Gus the farmer** patrols, gets suspicious when he spots you (`!`),
  chases you down, and searches the last place he saw you. Hide in a
  haystack to break his line of sight — but if he reaches your haystack,
  the jig is up. Fences slow him down while he climbs them; a rolling
  pumpkin under his boots sends him sprawling.
- **The kitchen is the worst of it:** the oven's hot grate burns, carving
  knives stick out of the floor, and Gus starts hurling knives at you.
  Jump the grate, jump the knives, keep running.
- **Three hearts.** A burn, a blade or a pumpkin costs one; getting caught
  by Gus costs one and drags you back to the last checkpoint flag. Lose
  them all and dinner is served.
- **Score:** distance + 50 per corn cob + 500 per stage cleared + 1,000 for
  escaping. A golden feather restores a heart (+150). Your best escape is
  saved on your own machine.

## Sound

All sound is synthesized live with WebAudio — gobbles, footsteps, the
farmer's alert sting, the oven's sizzle, and a quiet harvest-tune loop.
No audio files, no network.

## Files

- `main.ts` — the hand-in program: copies `game/` and `screenshots/` to
  `/output` and writes `dossier.json`.
- `vendor/makefun-game.ts` — the kit's dossier library, unchanged.
- `game/index.html` — the game page.
- `game/src/` — the game's own source, one job per file:
  `main.js` (loop & state), `config.js` (tuning & palette),
  `levels.js` (the three stages), `player.js` (the turkey),
  `farmer.js` (Gus's AI), `hazards.js` (oven, knives, pumpkins, rake),
  `art.js` (all art, drawn in code), `render.js` (scenes, HUD, screens),
  `audio.js` (synthesized sound), `input.js` (keyboard/mouse/touch),
  `storage.js` (best score), `random.js` (seeded random),
  `shots.js` (screenshot poses).
- `screenshots/` — real renders of the game: title, farmyard chase,
  kitchen oven jump, and the escape screen.

## License

MIT — see `LICENSE`.
