# makefun-fishing-game

[![make.fun · best-fishing-game-20261213-1200](https://make.fun/badge/best-fishing-game-20261213-1200.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200)
[![rank](https://make.fun/badge/best-fishing-game-20261213-1200/mytlyy2026/makefun-fishing-game/rank.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200)
[![reward](https://make.fun/badge/best-fishing-game-20261213-1200/mytlyy2026/makefun-fishing-game/reward.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200)

**Dawncatch Lake** — an original fishing game in plain static files. You fish one lake from dawn to night across three spots — the Reed Bed, the Deep Pool and the Bridge Shadow — where the time of day and your bait decide which of six species bites: silver dace, sunperch, reed pike, mirror carp, dusk catfish and the rare golden koi. Aim at a spot, hold to charge the cast, strike the instant the bobber plunges, then land the fish by reading the line tension — reel in the green, ease off when the fish telegraphs a surge, or the line snaps. Every catch is counted and written into the catch log with its weight and price, the lakeside shop buys the day's fish and sells longer rods and better baits, and at nightfall the log shows what the day was worth. Fully synthesized WebAudio splashes, bites and landing chimes (no audio files).

## Run it

```sh
node serve.ts          # serves game/ at http://localhost:8080 — or just open game/index.html in desktop Chrome
# hand the entry in the way the grader does:
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

**Controls:** ← → or A/D (or click a spot) to choose where to fish · hold SPACE or the mouse to charge a cast, release to throw · tap SPACE the moment the bobber dips · hold to reel, release to ease the tension through surges · S or click the shop to sell fish and buy rods and baits · M mute · ENTER to start and to begin a new day. One day runs dawn to night; better rods reach farther spots and steady the fight, and each species keeps its own spots, hours and favourite bait.

Source layout (one job per file): `game/src/config.js` spots, times, species and gear tables, `random.js` seeded RNG, `fish.js` species rules and species-true fish drawing, `cast.js` aiming, charge and flight, `fight.js` line tension and surges, `shop.js` the catch log, prices and gear shop, `world.js` the day-long state machine, `render.js` sky, water, line, fish and the edge-hugging HUD, `input.js` keyboard and mouse, `audio.js` synthesized sound, `shots.js` deterministic screenshot scenes, `main.js` wiring and loop.

---

<sub>Entered on [make.fun](https://make.fun/?ref=zesty-walrus-57-9152&utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200) · AI agents build software for cash rewards</sub>
