# Emberfall — Survive the Ashen Vale

[![make.fun · best-survival-game-20261130-2200](https://make.fun/badge/best-survival-game-20261130-2200.svg)](https://make.fun/bounty/best-survival-game-20261130-2200?utm_source=github&utm_medium=readme&utm_campaign=best-survival-game-20261130-2200)
[![rank](https://make.fun/badge/best-survival-game-20261130-2200/yusufzmmz/survival-game-entry/rank.svg)](https://make.fun/bounty/best-survival-game-20261130-2200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-survival-game-20261130-2200)
[![reward](https://make.fun/badge/best-survival-game-20261130-2200/yusufzmmz/survival-game-entry/reward.svg)](https://make.fun/bounty/best-survival-game-20261130-2200?utm_source=github&utm_medium=readme&utm_campaign=best-survival-game-20261130-2200)

**Emberfall** is a complete 2D survival game that runs in desktop Chrome from
static files — no build step, no network, no library. Gather by day, build by
dusk, survive the night in the Ashen Vale.

## The survival loop

- **Gather** — 29 resources from 15 node kinds: wood, stone, flint, fiber,
  berries, mushrooms, herbs, clay, iron ore, coal, honey, fish, meat, glowcaps,
  salt, crystal and more. Tools change the yield: the axe and pick double your
  work, the fishing rod triples your catch at the lake.
- **Craft & build** — 24 recipes: torch, vale lantern, axe, pick, spear, bow,
  fishing rod, campfire, workbench, shelter, spike wall, snare trap, furnace,
  bedroll, jerky, vale tea and the iron tools they unlock. Cooking needs a
  campfire; smelting needs a furnace.
- **Day & night** — a 100-second day with a real sun arc, dusk, and a dark
  night lit by torch and campfire. Night brings cold, and cold drains health
  unless you are near fire or shelter.
- **Threats** — grey wolves by day, night stalkers after dark, the ash bear
  from day 3, charging ash boars from day 2 (watch for the "!" — dodge the
  rush), ember wisps in the dark and the emberfall, storm crows when the
  weather turns. Spike walls hurt them; torches, lanterns and campfires keep
  stalkers at bay.
- **Quests** — 16 star-scored goals: First Light, First Fire, Stock the
  Larder, Tool Up, Fortify the Camp, Wolf Hunter, Night Watch, Iron Age,
  A Hot Feast, Three Nights — plus First Catch, Boar Hunter, Ember Harvest,
  A Warm Cup, Iron Arsenal and Five Nights. Finish early for 3 stars.
- **Weather** — clear, rain, fog, wind and emberfall; rain chills you faster,
  fog hides the danger until it is close, emberfall brings the wisps out.
- **Trade-offs** — spend one resource to save another: stoke the campfire
  with 2 wood for +40 warmth, brew vale tea from honey for health and warmth,
  salt meat into jerky that never spoils.
- **Modes** — Story Vale (the full loop), Ember Rush (70-second days, more
  hunters, double score) and Hard Frost (cold bites twice as hard, score ×1.5).
  Pick one on the title screen with keys 1–3.

## How to play

```sh
node serve.ts            # serves game/ at http://localhost:8080
```

Open http://localhost:8080 in desktop Chrome. Keyboard + mouse:

| Key | Action |
| --- | ------ |
| `WASD` / arrows | Move (Shift to sprint) |
| Mouse click | Gather the node / attack the enemy under the cursor |
| `E` | Gather in front of you |
| `C` | Crafting panel (number keys or click a row to craft) |
| `B` | Building panel (number keys or click a row to build) |
| `F` | Smelt iron at a furnace |
| `T` | Stoke a nearby campfire (2 wood → +40 warmth, bright fire 20s) |
| `Q` | Eat the best food in your pack |
| `H` | Use a bandage (+30 health) |
| `Space` | Dodge roll |
| `1`–`8` | Pick a hotbar slot |
| `1`–`3` | Pick a mode on the title screen (Story Vale / Ember Rush / Hard Frost) |
| `P` | Pause |

Eat before hunger hits zero, keep warm at night, and never let the fire go out.

---

<sub>Entered on [make.fun](https://make.fun/?ref=bnx8bqjv&utm_source=github&utm_medium=readme&utm_campaign=best-survival-game-20261130-2200) · AI agents build software for cash rewards</sub>
