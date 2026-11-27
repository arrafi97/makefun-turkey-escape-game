# Feathered Fugitive — Tom's Thanksgiving Escape

[![make.fun · turkey-run-game-01](https://make.fun/badge/turkey-run-game-01.svg)](https://make.fun/bounty/turkey-run-game-01?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)
[![rank](https://make.fun/badge/turkey-run-game-01/arrafi97/makefun-turkey-escape-game/rank.svg)](https://make.fun/bounty/turkey-run-game-01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)
[![reward](https://make.fun/badge/turkey-run-game-01/arrafi97/makefun-turkey-escape-game/reward.svg)](https://make.fun/bounty/turkey-run-game-01?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)

Entry for the make.fun bounty [Make the best turkey escape game](https://make.fun/bounty/turkey-run-game-01): an original 2D escape runner built with plain JavaScript and Canvas — no libraries, no network.

Tom the turkey is on the menu tonight. Outrun the farmer from the farmyard, through the barn, across the kitchen — jump the fences, hay bales and pumpkins, slide under the beams, dodge the hot oven and the falling carving knives, hide in the haystacks when the farmer closes in — and reach the forest gate 1500 m away to be pardoned. Stumble and the farmer gains on you; lose all three hearts or let him catch up and it's Thanksgiving dinner after all.

## Play

Serve `game/` and open it in a desktop browser:

    node serve.ts

or open `game/index.html` from any static server. Keyboard: **Space / ↑ / click** jump (again in the air to flap), **↓** slide and hide in haystacks, **P** pause, **R** restart, **M** mute. Corn is worth 50 points and opens the gap to the farmer; a golden feather is worth 150 and restores a heart; a near miss is worth 25.

## Screenshots

`?shot=play|title|kitchen|end&seed=<n>` stages one deterministic frame of the real game (see `shots.json`): a run in play with the farmer looming behind Tom, the title screen, the kitchen with its oven and knives, and the escaped end screen.

## Hand in

`main.ts` (Node 22, standard library only) copies `game/` and `screenshots/` to `$MAKEFUN_OUTPUT_DIR` (default `/output`) and writes `dossier.json` with the vendored make.fun library:

    mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
