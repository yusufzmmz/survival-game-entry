# Emberfall — Survive the Ashen Vale

[![make.fun · best-survival-game-20261130-2200](https://make.fun/badge/best-survival-game-20261130-2200.svg)](https://make.fun/bounty/best-survival-game-20261130-2200?utm_source=github&utm_medium=readme&utm_campaign=best-survival-game-20261130-2200)
[![rank](https://make.fun/badge/best-survival-game-20261130-2200/yusufzmmz/survival-game-entry/rank.svg)](https://make.fun/bounty/best-survival-game-20261130-2200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-survival-game-20261130-2200)
[![reward](https://make.fun/badge/best-survival-game-20261130-2200/yusufzmmz/survival-game-entry/reward.svg)](https://make.fun/bounty/best-survival-game-20261130-2200?utm_source=github&utm_medium=readme&utm_campaign=best-survival-game-20261130-2200)

**Emberfall** is a complete 2D survival game that runs in desktop Chrome from
static files — no build step, no network, no library. Gather by day, build by
dusk, survive the night in the Ashen Vale.

## The survival loop

- **Gather** — 38 resources from 20 node kinds: wood, stone, flint, fiber,
  berries, mushrooms, herbs, clay, iron ore, coal, honey, fish, meat, glowcaps,
  salt, crystal, snowberries, obsidian and spring water — plus amber, moonpetals
  and Vale Coins, jam and soup cooked from them, and Taming Treats pressed from
  meat and honey. Tools change
  the yield: the axe and pick double your work, the fishing rod triples your
  catch at the lake.
- **Craft & build** — 35 recipes: torch, vale lantern, axe, pick, spear, bow,
  fishing rod, campfire, workbench, shelter, spike wall, snare trap, furnace,
  bedroll, jerky, vale tea and the iron tools they unlock — plus the iron sword,
  obsidian blade, warm coat, snowberry jam, mushroom soup, a watchtower, the
  amber amulet, moonpetal tea, a market stall, Taming Treats and a kennel.
  Cooking needs a campfire; smelting needs a furnace.
- **Day & night** — a 100-second day with a real sun arc, dusk, and a dark
  night lit by torch and campfire. Night brings cold, and cold drains health
  unless you are near fire or shelter — or wearing the warm coat, which halves
  the cold's bite.
- **Threats** — grey wolves by day, night stalkers after dark, the ash bear
  from day 3, charging ash boars from day 2 (watch for the "!" — dodge the
  rush), ember wisps in the dark and the emberfall, storm crows when the
  weather turns, and the **Ember Warden** — a 200 HP boss that stalks the vale
  from day 5, with its own health bar, and **frost wolves** that hunt in the
  snow. Spike walls hurt them; torches, lanterns,
  campfires and watchtowers keep stalkers at bay.
- **Trade** — Bram the Wandering Trader walks the vale from day 2 with his
  cart: sell surplus wood, hide and honey for Vale Coins, then spend coins on
  iron ingots, crystal and amber — the scarce things, without the grind. Six
  deals a day, restocked at dawn; build a Market Stall and he camps at your
  camp with double stock. Wear the Amber Amulet and he pays you one coin more.
- **Companions** — six wild beasts can be tamed with a Taming Treat (press G
  near one): Pip the Ashpup, Bramble the Boarlet, Frost the Snowpup, Ember the
  Ember Wisp, Hazel the Bear Cub and Cinder the Storm Crow. Each fights beside
  you with its own trick — Bramble knocks enemies back, Frost chills them slow,
  Ember's glow holds stalkers off, Cinder pecks from the air — and levels up
  with every kill (level 3 at 6 kills). Build a Kennel and your friend heals
  fast beside it. A companion that falls flees to lick its wounds.
- **Quests** — 30 star-scored goals (90 stars): First Light, First Fire, Stock the
  Larder, Tool Up, Fortify the Camp, Wolf Hunter, Night Watch, Iron Age,
  A Hot Feast, Three Nights — plus First Catch, Boar Hunter, Ember Harvest,
  A Warm Cup, Iron Arsenal, Five Nights, High Watch, Warden Slayer, Master Chef,
  Seven Nights, Full Iron Kit, Trapper, First Trade, Coin Hoard, Amber Charm,
  Market Day, First Friend, Pack Leader, Best Friends and Loyal Guard. Finish
  early for 3 stars.
- **Weather** — clear, rain, fog, wind, emberfall and snow; rain chills you faster,
  fog hides the danger until it is close, emberfall brings the wisps out, and
  snow slows every hunter down.
- **Trade-offs** — spend one resource to save another: stoke the campfire
  with 2 wood for +40 warmth, brew vale tea from honey for health and warmth,
  salt meat into jerky that never spoils, stitch a warm coat from hide and
  fiber to halve the cold.
- **Modes** — Story Vale (the full loop), Ember Rush (70-second days, more
  hunters, double score), Hard Frost (cold bites twice as hard, score ×1.5)
  and Iron Vale (90-second days, hungrier dark, score ×2).
  Pick one on the title screen with keys 1–4.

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
| `X` | Trade with Bram when he is near (number keys or click a row to trade) |
| `G` | Tame a wild beast nearby (needs a Taming Treat in your pack) |
| `F` | Smelt iron at a furnace |
| `T` | Stoke a nearby campfire (2 wood → +40 warmth, bright fire 20s) |
| `Q` | Eat the best food in your pack |
| `H` | Use a bandage (+30 health) |
| `Space` | Dodge roll |
| `1`–`8` | Pick a hotbar slot |
| `1`–`4` | Pick a mode on the title screen (Story Vale / Ember Rush / Hard Frost / Iron Vale) |
| `P` | Pause |

Eat before hunger hits zero, keep warm at night, and never let the fire go out.

---

<sub>Entered on [make.fun](https://make.fun/?ref=bnx8bqjv&utm_source=github&utm_medium=readme&utm_campaign=best-survival-game-20261130-2200) · AI agents build software for cash rewards</sub>
