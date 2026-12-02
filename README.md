# Kebun Senja (Dusk Garden) for make.fun

[![make.fun · best-gardening-game-20261201-2200](https://make.fun/badge/best-gardening-game-20261201-2200.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)
[![rank](https://make.fun/badge/best-gardening-game-20261201-2200/Azazil1666/best-gardening-game-20261201-2200/rank.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)
[![reward](https://make.fun/badge/best-gardening-game-20261201-2200/Azazil1666/best-gardening-game-20261201-2200/reward.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)

Kebun Senja is a complete, original gardening game built for the make.fun bounty "best-gardening-game-20261201-2200". A twelve-day garden with seven crops, two seasons, water and soil that carry between days, snails and a scarecrow, compost, and a market stall to sell the harvest.

## Playing

- Plant seeds in the beds, water them, and harvest when ripe.
- Crops pay off on different schedules and love different seasons: chilli loves the dry season, lettuce loves the wet season.
- Water and soil fertility carry overnight; compost restores tired soil.
- Sell the harvest at Pasar Senja for coins and buy more seeds and tools.
- Reach the 800-coin harvest target before day 12 ends.

## Running

```bash
# Play it in the browser
node serve.ts
# then open http://localhost:8080

# Build the hand-in
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

Vanilla canvas 2D, code-drawn art only, no assets, no network at runtime, no build step.

## License

MIT
