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
  const { world, player, enemies, quests } = game;
  world.state.timeOfDay = 0.3;
  world.state.day = 1;
  world.state.weather = 'clear';
  player.state.x = 1600;
  player.state.y = 1200;
  player.state.health = 92;
  player.state.hunger = 78;
  player.state.warmth = 100;
  player.state.score = 340;
  stock(player, { wood: 14, stone: 9, fiber: 6, berry: 5, flint: 3, mushroom: 2, herb: 2 });
  arm(player, ['axe', 'pickaxe', 'spear', 'torch']);
  place(world, 'campfire', 1560, 1130);
  place(world, 'shelter', 1700, 1100);
  place(world, 'wall', 1480, 1260);
  foe(enemies, 'wolf', 1760, 1300);
  foe(enemies, 'wolf', 1450, 1050);
  // Two quests already done so the tracker shows stars, not just promises.
  quests.state[0].done = true; quests.state[0].stars = 3; quests.state[0].progress = 1;
  quests.state[2].progress = 9;
  quests.state[4].progress = 1;
  return { screen: SCREEN_PLAY, best: 340, panel: null, message: 'Oak cleared! +4 wood, +2 apple', banner: null };
}

function shotNight(game) {
  const { world, player, enemies, quests } = game;
  world.state.timeOfDay = 0.78;
  world.state.day = 2;
  world.state.weather = 'clear';
  player.state.x = 1600;
  player.state.y = 1200;
  player.state.health = 68;
  player.state.hunger = 54;
  player.state.warmth = 61;
  player.state.score = 720;
  stock(player, { wood: 8, coal: 4, berry: 3, cooked: 2, bandage: 1, iron: 3 });
  arm(player, ['spear', 'bow', 'torch', 'axe']);
  place(world, 'campfire', 1560, 1140);
  place(world, 'shelter', 1700, 1100);
  place(world, 'trap', 1500, 1300);
  foe(enemies, 'stalker', 1720, 1280);
  foe(enemies, 'stalker', 1420, 1120);
  foe(enemies, 'wolf', 1800, 1080);
  quests.state[0].done = true; quests.state[0].stars = 3; quests.state[0].progress = 1;
  quests.state[1].done = true; quests.state[1].stars = 3; quests.state[1].progress = 1;
  quests.state[2].progress = 8;
  return { screen: SCREEN_PLAY, best: 720, panel: null, message: '🌙 Night falls — stalkers hunt. Stay near firelight!', banner: null };
}

function shotBuild(game) {
  const { world, player, quests } = game;
  world.state.timeOfDay = 0.52;
  world.state.day = 2;
  world.state.weather = 'wind';
  player.state.x = 1600;
  player.state.y = 1200;
  player.state.health = 100;
  player.state.hunger = 82;
  player.state.warmth = 88;
  player.state.score = 1150;
  stock(player, { wood: 22, stone: 14, fiber: 10, rope: 2, flint: 4, clay: 6, iron: 4, coal: 3 });
  arm(player, ['axe', 'pickaxe', 'torch', 'spear']);
  place(world, 'campfire', 1560, 1140);
  place(world, 'shelter', 1700, 1100);
  place(world, 'wall', 1480, 1260);
  place(world, 'wall', 1740, 1260);
  place(world, 'workbench', 1660, 1240);
  quests.state[1].done = true; quests.state[1].stars = 3; quests.state[1].progress = 1;
  quests.state[4].done = true; quests.state[4].stars = 2; quests.state[4].progress = 2;
  const banner = { name: 'Fortify the Camp', stars: 2, desc: 'Raise a shelter and a spike wall' };
  return { screen: SCREEN_PLAY, best: 1150, panel: 'build', message: 'Spike Wall built!', banner };
}

function shotQuest(game) {
  const { world, player, enemies, quests } = game;
  world.state.timeOfDay = 0.1;
  world.state.day = 4;
  world.state.weather = 'clear';
  player.state.x = 1600;
  player.state.y = 1200;
  player.state.health = 84;
  player.state.hunger = 66;
  player.state.warmth = 95;
  player.state.score = 2400;
  stock(player, { wood: 18, ironIngot: 3, cooked: 3, honey: 2, hide: 4, bone: 3, crystal: 2 });
  arm(player, ['ironAxe', 'bow', 'torch', 'spear']);
  place(world, 'campfire', 1560, 1140);
  place(world, 'shelter', 1700, 1100);
  place(world, 'furnace', 1660, 1240);
  place(world, 'workbench', 1740, 1180);
  foe(enemies, 'bear', 1800, 1320);
  quests.state.forEach((q, i) => {
    if (i < 7) { q.done = true; q.stars = i % 3 === 0 ? 3 : 2; q.progress = q.target; }
  });
  quests.state[9].progress = 4;
  const banner = { name: 'Three Nights', stars: 3, desc: 'Survive to the dawn of day 4' };
  return { screen: SCREEN_PLAY, best: 2400, panel: null, message: '☀️ Dawn of day 4 — you survived the night!', banner };
}

export function stageShot(name, game) {
  if (name === 'night') return shotNight(game);
  if (name === 'build') return shotBuild(game);
  if (name === 'quest') return shotQuest(game);
  return shotDay(game);
}
