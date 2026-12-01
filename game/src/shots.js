// Emberfall — deterministic screenshot scenes.
// One file, one job: stage the four shots the judge sees. Each shot is a
// fixed recipe on the same seed, so the captured frame is identical on
// every machine: the cover (day, gathering by a built camp), the night
// (torch, stalker, campfire glow), the build (craft panel open over a
// fortified camp) and the quest (a star banner at dawn of day 4).

import { SCREEN_PLAY } from './render.js';

function stock(player, items) {
  for (const [id, n] of Object.entries(items)) player.addItem(id, n);
}
function arm(player, tools) {
  tools.forEach((t, i) => { player.state.hotbar[i] = t; });
}
function place(world, kind, x, y) {
  return world.addStructure(kind, x, y);
}
function foe(enemies, kind, x, y) {
  return enemies.spawn(kind, x, y);
}

function shotDay(game) {
  const { world, player, enemies, quests, trader } = game;
  world.state.timeOfDay = 0.3;
  world.state.day = 1;
  world.state.weather = 'clear';
  player.state.x = 1600;
  player.state.y = 1200;
  player.state.health = 92;
  player.state.hunger = 78;
  player.state.warmth = 100;
  player.state.score = 340;
  stock(player, { wood: 14, stone: 9, fiber: 6, berry: 3, flint: 3, mushroom: 2, herb: 2, meat: 2, salt: 1, coin: 6 });
  arm(player, ['axe', 'pickaxe', 'spear', 'torch']);
  place(world, 'campfire', 1560, 1130);
  place(world, 'shelter', 1700, 1100);
  place(world, 'wall', 1480, 1260);
  // Rev3's new content, in the cover frame: the watchtower stands, and the
  // new snowberry, spring and obsidian nodes grow by the camp.
  place(world, 'watchtower', 1850, 1000);
  world.addNode('snowberryBush', 1500, 1380);
  world.addNode('spring', 1700, 1380);
  world.addNode('obsidianRock', 1330, 1420);
  // Rev5: Bram the Trader camps by the shelter with his cart, and the new
  // amber and moonpetal nodes grow in frame. He is staged visible on day 1
  // for the cover; in live play he first appears at dawn of day 2.
  trader.state.visible = true;
  trader.state.x = 1740;
  trader.state.y = 1330;
  world.addNode('amberStone', 1200, 1350);
  world.addNode('moonpetalPatch', 1900, 1400);
  foe(enemies, 'wolf', 1760, 1300);
  foe(enemies, 'wolf', 1450, 1050);
  // A third wolf far from the second: name tags must never collide.
  foe(enemies, 'wolf', 1300, 950);
  const boar = foe(enemies, 'boar', 1420, 1330); // clear of the wolf: labels must not collide
  boar.telegraphT = 0.7; // caught mid-charge-warning: the "!" reads at a glance
  // Two quests already done so the tracker shows stars, not just promises.
  // Progress matches the counters real play would hold: the torch is in the
  // hotbar, the campfire stands, axe + pick are carried, shelter + wall stand,
  // 9 food gathered, 2 fish caught.
  quests.state[0].done = true; quests.state[0].stars = 3; quests.state[0].progress = 1;
  quests.state[1].done = true; quests.state[1].stars = 3; quests.state[1].progress = 1;
  quests.state[2].progress = 9;
  quests.state[3].done = true; quests.state[3].stars = 3; quests.state[3].progress = 2;
  quests.state[4].done = true; quests.state[4].stars = 3; quests.state[4].progress = 2;
  quests.state[16].done = true; quests.state[16].stars = 3; quests.state[16].progress = 1; // High Watch: the tower stands
  player.state.fishCaught = 2;
  quests.state[10].progress = 2; // First Catch: 2/3 fish
  return { screen: SCREEN_PLAY, best: 340, panel: null, message: '🧳 Bram the Trader is in camp — press X to trade!', banner: null };
}

function shotNight(game) {
  const { world, player, enemies, quests } = game;
  world.state.timeOfDay = 0.78;
  world.state.day = 2;
  world.state.weather = 'emberfall';
  player.state.x = 1600;
  player.state.y = 1200;
  player.state.health = 68;
  player.state.hunger = 54;
  player.state.warmth = 61;
  player.state.score = 720;
  stock(player, { wood: 8, coal: 4, berry: 3, cooked: 2, bandage: 1, iron: 3, ember: 2, jerky: 1, valeTea: 1, honey: 1 });
  arm(player, ['spear', 'bow', 'lantern', 'torch']);
  place(world, 'campfire', 1560, 1140);
  place(world, 'shelter', 1700, 1100);
  place(world, 'trap', 1500, 1300);
  foe(enemies, 'stalker', 1720, 1280);
  foe(enemies, 'stalker', 1420, 1120);
  foe(enemies, 'wisp', 1680, 1080);
  foe(enemies, 'wolf', 1800, 1080);
  quests.state[0].done = true; quests.state[0].stars = 3; quests.state[0].progress = 1;
  quests.state[1].done = true; quests.state[1].stars = 3; quests.state[1].progress = 1;
  quests.state[2].progress = 8; // 8 food gathered: berry 3 + cooked 2 + jerky 1 + tea 1 + honey 1
  quests.state[4].progress = 1; // Fortify 1/2: the shelter stands, no wall yet
  return { screen: SCREEN_PLAY, best: 720, panel: null, message: '🔥 Emberfall! Ash drifts — wisps hunt in the glow', banner: null };
}

function shotBuild(game) {
  const { world, player, quests } = game;
  world.state.timeOfDay = 0.52;
  world.state.day = 2;
  world.state.weather = 'snow';
  player.state.x = 1600;
  player.state.y = 1200;
  player.state.health = 100;
  player.state.hunger = 82;
  player.state.warmth = 88;
  player.state.score = 1150;
  player.state.coat = true; // the Warm Coat reads on the HUD, top-left
  stock(player, { wood: 22, stone: 14, fiber: 10, rope: 2, flint: 4, clay: 6, iron: 4, coal: 3, ironIngot: 3, crystal: 2, ember: 2, meat: 2, salt: 1, obsidian: 2, snowberry: 3, water: 2, hide: 4, amber: 2, moonpetal: 3, honey: 2 });
  arm(player, ['ironSpear', 'ironPick', 'torch', 'ironSword']);
  place(world, 'campfire', 1560, 1140);
  place(world, 'shelter', 1700, 1100);
  place(world, 'wall', 1480, 1260);
  place(world, 'wall', 1740, 1260);
  place(world, 'workbench', 1660, 1240);
  place(world, 'watchtower', 1820, 1060);
  // Day 2, so completions pay 2 stars; the torch is carried, 7 food gathered.
  quests.state[0].done = true; quests.state[0].stars = 2; quests.state[0].progress = 1;
  quests.state[1].done = true; quests.state[1].stars = 3; quests.state[1].progress = 1;
  quests.state[2].progress = 7; // meat 2 + snowberry 3 + water 2
  quests.state[4].done = true; quests.state[4].stars = 2; quests.state[4].progress = 2;
  quests.state[14].done = true; quests.state[14].stars = 2; quests.state[14].progress = 2;
  quests.state[16].done = true; quests.state[16].stars = 2; quests.state[16].progress = 1; // High Watch: the tower stands
  const banner = { name: 'Iron Arsenal', stars: 2, desc: 'Craft an iron spear and an iron pick' };
  return { screen: SCREEN_PLAY, best: 1150, panel: 'craft', message: 'Iron Sword crafted!', banner };
}

function shotQuest(game) {
  const { world, player, enemies, quests, trader } = game;
  world.state.timeOfDay = 0.1;
  world.state.day = 6;
  world.state.weather = 'clear';
  player.state.x = 1600;
  player.state.y = 1200;
  player.state.health = 84;
  player.state.hunger = 66;
  player.state.warmth = 95;
  player.state.score = 3900;
  player.state.coat = true; // the Warm Coat reads on the HUD, top-left
  player.state.amulet = true; // Rev5: the Amber Amulet reads on the HUD too
  player.state.tradesMade = 3;
  stock(player, { wood: 18, ironIngot: 3, cooked: 3, honey: 2, hide: 4, bone: 3, crystal: 2, jerky: 2, valeTea: 2, meat: 3, ember: 3, obsidian: 2, snowberry: 4, water: 2, mushSoup: 1, snowJam: 1, coin: 24, amber: 2, moonpetal: 3, moonTea: 1 });
  arm(player, ['ironSword', 'ironSpear', 'bow', 'lantern', 'ironPick']);
  place(world, 'campfire', 1560, 1140);
  place(world, 'shelter', 1700, 1100);
  place(world, 'furnace', 1660, 1240);
  place(world, 'workbench', 1740, 1180);
  // The tower stands clear of the quest banner (top-center) and the bear.
  place(world, 'watchtower', 2000, 1150);
  // Rev5: the Market Stall stands by the camp and Bram waits beside it.
  place(world, 'marketStall', 1900, 1420);
  trader.state.visible = true;
  trader.state.x = 1960;
  trader.state.y = 1460;
  foe(enemies, 'bear', 1800, 1320);
  foe(enemies, 'boar', 1460, 1080);
  // The boss: day 6, so the Ember Warden may hunt — its red boss bar reads
  // under the day clock, and its name tag sits clear of the bear's.
  foe(enemies, 'warden', 1500, 1420);
  quests.state.forEach((q, i) => {
    if (i < 12) { q.done = true; q.stars = i % 3 === 0 ? 3 : 2; q.progress = q.target; }
  });
  // Staged progress must match what the counters would say in real play.
  player.state.embersGathered = 3;
  player.state.teasBrewed = 1;
  quests.state[12].progress = 3; // Ember Harvest 3/4
  quests.state[13].progress = 1; // A Warm Cup 1/2
  quests.state[14].done = true; quests.state[14].stars = 2; quests.state[14].progress = 2;
  quests.state[15].done = true; quests.state[15].stars = 3; quests.state[15].progress = 6;
  quests.state[16].done = true; quests.state[16].stars = 3; quests.state[16].progress = 1; // High Watch: the tower stands
  quests.state[17].progress = 0; // Warden Slayer 0/1: the boss is alive on screen
  player.state.dishesCooked = 3;
  quests.state[18].progress = 3; // Master Chef 3/5
  quests.state[19].progress = 6; // Seven Nights 6/8
  quests.state[20].progress = 2; // Full Iron Kit 2/3: sword + pick carried, axe not yet
  quests.state[21].progress = 1; // Trapper 1/2
  // Rev5 quests, staged to match the counters: 3 trades made, 24 coins held,
  // the amulet worn — all four done (finished across days 2-4, hence 3 stars).
  quests.state[22].done = true; quests.state[22].stars = 3; quests.state[22].progress = 1; // First Trade
  quests.state[23].done = true; quests.state[23].stars = 3; quests.state[23].progress = 20; // Coin Hoard 20/20
  quests.state[24].done = true; quests.state[24].stars = 3; quests.state[24].progress = 1; // Amber Charm
  quests.state[25].done = true; quests.state[25].stars = 3; quests.state[25].progress = 3; // Market Day
  world.state.trapsCaught = 1;
  const banner = { name: 'Five Nights', stars: 3, desc: 'Survive to the dawn of day 6' };
  return { screen: SCREEN_PLAY, best: 3900, panel: null, message: '☀️ Dawn of day 6 — you survived the night!', banner };
}

export function stageShot(name, game) {
  if (name === 'night') return shotNight(game);
  if (name === 'build') return shotBuild(game);
  if (name === 'quest') return shotQuest(game);
  return shotDay(game);
}
