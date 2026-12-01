// Emberfall — quests: thirty structured goals with star scoring.
// One file, one job: it watches the player's numbers and pays stars and
// score the moment a goal is met. Stars are earned by speed: finish a quest
// early and it pays 3 stars, late and it pays 1.

import { QUESTS } from './config.js';

export function createQuests() {
  const state = QUESTS.map((q) => ({ ...q, progress: 0, done: false, stars: 0, doneDay: 0 }));
  let lastCompleted = null;
  let bannerT = 0;

  function progressOf(q, player, world) {
    switch (q.id) {
      case 'firstLight': return player.state.hotbar.includes('torch') ? 1 : 0;
      case 'firstFire': return world.state.structures.some((s) => s.kind === 'campfire') ? 1 : 0;
      case 'larder': return Math.min(q.target, player.state.foodGathered);
      case 'toolUp': return (player.state.hotbar.includes('axe') ? 1 : 0) + (player.state.hotbar.includes('pickaxe') ? 1 : 0);
      case 'fortify': return (world.state.structures.some((s) => s.kind === 'shelter') ? 1 : 0) + (world.state.structures.some((s) => s.kind === 'wall') ? 1 : 0);
      case 'hunter': return Math.min(q.target, player.state.kills);
      case 'nightWatch': return player.state.nightsSurvived;
      case 'ironAge': return player.count('ironIngot') > 0 || player.state.hotbar.includes('ironAxe') ? 1 : 0;
      case 'feast': return Math.min(q.target, player.state.mealsCooked);
      case 'threeNights': return Math.min(q.target, world.state.day);
      case 'firstCatch': return Math.min(q.target, player.state.fishCaught);
      case 'boarHunter': return Math.min(q.target, player.state.boarKills);
      case 'emberHarvest': return Math.min(q.target, player.state.embersGathered);
      case 'warmCup': return Math.min(q.target, player.state.teasBrewed);
      case 'ironArsenal': return (player.state.hotbar.includes('ironSpear') ? 1 : 0) + (player.state.hotbar.includes('ironPick') ? 1 : 0);
      case 'fiveNights': return Math.min(q.target, world.state.day);
      case 'highWatch': return world.state.structures.some((s) => s.kind === 'watchtower') ? 1 : 0;
      case 'wardenSlayer': return Math.min(q.target, player.state.wardenKills);
      case 'masterChef': return Math.min(q.target, player.state.dishesCooked);
      case 'sevenNights': return Math.min(q.target, world.state.day);
      case 'fullKit': return (player.state.hotbar.includes('ironSword') ? 1 : 0) + (player.state.hotbar.includes('ironAxe') ? 1 : 0) + (player.state.hotbar.includes('ironPick') ? 1 : 0);
      case 'trapper': return Math.min(q.target, world.state.trapsCaught);
      case 'firstTrade': return Math.min(q.target, player.state.tradesMade);
      case 'coinHoard': return Math.min(q.target, player.count('coin'));
      case 'amberCharm': return player.state.amulet ? 1 : 0;
      case 'marketDay': return Math.min(q.target, player.state.tradesMade);
      case 'firstFriend': return Math.min(q.target, player.state.companionsTamed);
      case 'packLeader': return Math.min(q.target, player.state.companionsKinds.length);
      case 'bestFriend': return Math.min(q.target, player.state.companionLevel);
      case 'loyalGuard': return Math.min(q.target, player.state.companionKills);
      default: return 0;
    }
  }

  function update(player, world) {
    for (const q of state) {
      if (q.done) continue;
      q.progress = progressOf(q, player, world);
      if (q.progress >= q.target) {
        q.done = true;
        q.doneDay = world.state.day;
        // Stars by speed: day 1 pays 3, day 2 pays 2, later pays 1.
        q.stars = world.state.day <= 1 ? 3 : world.state.day === 2 ? 2 : 1;
        player.state.score += Math.round(100 * q.stars * (player.state.scoreMult || 1));
        lastCompleted = q;
        bannerT = 3;
      }
    }
    bannerT = Math.max(0, bannerT - 1 / 60);
  }

  function banner() { return bannerT > 0 ? lastCompleted : null; }

  return { state, update, banner, get totalStars() { return state.reduce((a, q) => a + q.stars, 0); } };
}
