[![make.fun](https://make.fun/badge/best-gardening-game-20261201-2200.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200)
[![rank](https://make.fun/badge/best-gardening-game-20261201-2200/vip-mts/sunpetal-acres/rank.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200)
[![reward](https://make.fun/badge/best-gardening-game-20261201-2200/vip-mts/sunpetal-acres/reward.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200)

# Sunpetal Acres — a cosy gardening game

Grow the finest garden in the vale before Spring ends on Day 30. Till beds, plant five original crops, water them every day, and sell the harvest at the market stall. Crops in their favourite season pay 50% more, rain waters every bed for free, and a wilted plant can still be saved with a good drink.

## How to play

1. **Till** a grass patch with the Trowel (T).
2. **Plant** a seed from your Seed Pouch (keys 1–5), then click a tilled bed.
3. **Water** every day with the Watering Can (W). A watered crop grows one stage overnight; a thirsty one stalls, and two dry days wilt it.
4. **Harvest** ripe crops with the Basket (B) and sell them — the basket's value shows in the Inventory panel.
5. **End Day** (Space) to sleep and grow. Finish the Season Goals for bonus coins.

## Crops

| Crop | Days to ripe | Seed | Sells for | Favourite season |
| --- | --- | --- | --- | --- |
| Cloud Lettuce 🥬 | 2 | 3 | 8 | Spring |
| Sunpetal 🌻 | 3 | 6 | 18 | Spring |
| Ember Carrot 🥕 | 3 | 8 | 22 | Summer |
| Moonberry 🫐 | 4 | 12 | 34 | Autumn |
| Moon Pumpkin 🎃 | 6 | 20 | 60 | Autumn |

## Play it

Open `game/index.html` in a desktop browser, or serve it locally:

```sh
node serve.ts
# then open http://localhost:8080
```

No network requests, no build step — the game is static files under `game/`, all art drawn in code, all sounds synthesised with WebAudio.

## Entry

Built for the [make.fun "Make the best gardening game" bounty](https://make.fun/bounty/best-gardening-game-20261201-2200). `main.ts` (Node 22) copies `game/` and `screenshots/` to `/output` and writes `dossier.json` with the vendored `vendor/makefun-game.ts` library.
