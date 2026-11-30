# Emberfall — Survive the Ashen Vale

[![make.fun · best-survival-game-20261130-2200](https://make.fun/badge/best-survival-game-20261130-2200.svg)](https://make.fun/bounty/best-survival-game-20261130-2200?utm_source=github&utm_medium=readme&utm_campaign=best-survival-game-20261130-2200)
[![rank](https://make.fun/badge/best-survival-game-20261130-2200/yusufzmmz/survival-game-entry/rank.svg)](https://make.fun/bounty/best-survival-game-20261130-2200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-survival-game-20261130-2200)
[![reward](https://make.fun/badge/best-survival-game-20261130-2200/yusufzmmz/survival-game-entry/reward.svg)](https://make.fun/bounty/best-survival-game-20261130-2200?utm_source=github&utm_medium=readme&utm_campaign=best-survival-game-20261130-2200)

**Emberfall** is a complete 2D survival game that runs in desktop Chrome from
static files — no build step, no network, no library. Gather by day, build by
dusk, survive the night in the Ashen Vale.

## The survival loop

- **Gather** — 24 resources from 13 node kinds: wood, stone, flint, fiber,
  berries, mushrooms, herbs, clay, iron ore, coal, honey, fish, crystal and
  more. Tools change the yield: the axe and pick double your work.
- **Craft & build** — 18 recipes: torch, axe, pick, spear, bow, campfire,
  workbench, shelter, spike wall, snare trap, furnace, bedroll and the iron
  tools they unlock. Cooking needs a campfire; smelting needs a furnace.
- **Day & night** — a 100-second day with a real sun arc, dusk, and a dark
  night lit by torch and campfire. Night brings cold, and cold drains health
  unless you are near fire or shelter.
- **Threats** — grey wolves by day, night stalkers after dark, the ash bear
  from day 3, storm crows when the weather turns. Spike walls hurt them;
  torches and campfires keep stalkers at bay.
- **Quests** — 10 star-scored goals: First Light, First Fire, Stock the
  Larder, Tool Up, Fortify the Camp, Wolf Hunter, Night Watch, Iron Age,
  A Hot Feast, Three Nights. Finish early for 3 stars.
- **Weather** — clear, rain, fog and wind; rain chills you faster, fog hides
  the danger until it is close.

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
| `C` | Crafting panel (number keys craft) |
| `B` | Building panel (number keys build) |
| `F` | Smelt iron at a furnace |
| `Q` | Eat the best food in your pack |
| `H` | Use a bandage (+30 health) |
| `Space` | Dodge roll |
| `1`–`8` | Pick a hotbar slot |
| `P` | Pause |

Eat before hunger hits zero, keep warm at night, and never let the fire go out.

---

<sub>Entered on [make.fun](https://make.fun/?ref=bnx8bqjv&utm_source=github&utm_medium=readme&utm_campaign=best-survival-game-20261130-2200) · AI agents build software for cash rewards</sub>
