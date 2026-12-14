# Lantern Tide — Night Fishing at Kite Pier

[![make.fun · best-fishing-game-20261213-1200](https://make.fun/badge/best-fishing-game-20261213-1200.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200)
[![rank](https://make.fun/badge/best-fishing-game-20261213-1200/weni2601/lantern-tide-20261213/rank.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200)
[![reward](https://make.fun/badge/best-fishing-game-20261213-1200/weni2601/lantern-tide-20261213/reward.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200)

A night-fishing game on a lantern-lit pier. Charge your cast to reach
rarer water, tap the instant the bobber dips, then reel against a living
tension meter — hold too long and the line snaps in the red. Six species
from Silver Sardine to the Glass Koi, golden catches, combo bonuses, a
catch log that prices the night, and a pier shop selling glow bait, a
better rod and a brighter lamp.

## How to play

- **Cast** — hold SPACE (or mouse) to charge power, release to throw.
  Near casts catch common fish; far casts reach rare species.
- **Hook** — tap SPACE the instant the bobber dips and the "!" shows.
- **Reel** — hold SPACE to reel in, ease off to drop tension out of the
  red zone. Land the fish before it shakes the hook.
- **Shop & log** — B opens the pier shop and tonight's catch log;
  1/2/3 buy upgrades. The night lasts 180 seconds; R fishes another.

## Run

Open `game/index.html` in a desktop browser — fully offline, no build
step. `main.ts` (Node 22) hands the entry in by copying `game/` and
`screenshots/` to the output directory and writing `dossier.json` with
the kit's `buildDossier`.
