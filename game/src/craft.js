// Emberfall — crafting and building.
// One file, one job: recipes in, structures out. A recipe checks its cost,
// its station (campfire, workbench) and, for builds, a free patch of ground.

import { RECIPES } from './config.js';

export function createCraft(world, player) {
  let lastMessage = '';
  let messageT = 0;

  function stationNearby(kind) {
    const p = player.state;
    return world.nearestStructure(p.x, p.y, kind, 160) != null;
  }

  function canCraft(recipe) {
    if (!player.has(recipe.cost)) return { ok: false, why: 'Not enough materials' };
    if (recipe.needs === 'campfire' && !stationNearby('campfire')) return { ok: false, why: 'Needs a campfire nearby' };
    if (recipe.needs === 'workbench' && !stationNearby('workbench')) return { ok: false, why: 'Needs a workbench nearby' };
    if (recipe.id === 'bed' && !stationNearby('shelter')) return { ok: false, why: 'Needs a shelter to put it in' };
    return { ok: true };
  }

  function craft(id) {
    const recipe = RECIPES.find((r) => r.id === id);
    if (!recipe) return false;
    const check = canCraft(recipe);
    if (!check.ok) {
      lastMessage = check.why;
      messageT = 2;
      return false;
    }
    player.spend(recipe.cost);
    if (recipe.kind === 'build') {
      const p = player.state;
      const s = world.addStructure(recipe.id, p.x + 70 * p.facing, p.y + 30);
      lastMessage = `${recipe.name} built!`;
      messageT = 2.5;
      return s;
    }
    if (recipe.id === 'cooked') {
      player.addItem('cooked', 1);
      player.state.mealsCooked += 1;
      player.state.dishesCooked += 1;
    } else if (recipe.id === 'jerky') {
      player.addItem('jerky', 1);
    } else if (recipe.id === 'valeTea') {
      player.addItem('valeTea', 1);
      player.state.teasBrewed += 1;
    } else if (recipe.id === 'snowJam') {
      player.addItem('snowJam', 1);
      player.state.dishesCooked += 1;
    } else if (recipe.id === 'mushSoup') {
      player.addItem('mushSoup', 1);
      player.state.dishesCooked += 1;
    } else if (recipe.id === 'moonTea') {
      player.addItem('moonTea', 1);
      player.state.dishesCooked += 1;
    } else if (recipe.id === 'treat') {
      // Two lures per batch: one to tame with, one spare for the next beast.
      player.addItem('treat', 2);
    } else if (recipe.id === 'amberAmulet') {
      // Worn, not carried: amber warms the body and sweetens Bram's prices.
      player.state.amulet = true;
      player.state.maxHealth += 25;
      player.state.health = Math.min(player.state.maxHealth, player.state.health + 25);
    } else if (recipe.id === 'warmCoat') {
      // Worn, not carried: the coat leaves the hotbar free for tools.
      player.state.coat = true;
    } else if (recipe.id === 'rope') {
      player.addItem('rope', 1);
    } else if (recipe.id === 'bandage') {
      player.addItem('bandage', 1);
    } else if (recipe.id === 'arrows') {
      player.addItem('arrow', 5);
    } else {
      // Tools and weapons go to the hotbar's first free slot.
      const slot = player.state.hotbar.findIndex((s) => s === null);
      if (slot >= 0) player.state.hotbar[slot] = recipe.id;
      else player.addItem(recipe.id, 1);
    }
    lastMessage = `${recipe.name} crafted!`;
    messageT = 2.5;
    return true;
  }

  function smelt() {
    // The furnace turns ore into ingots while the player stands by it.
    if (!stationNearby('furnace')) return false;
    if (!player.has({ iron: 2, coal: 1 })) {
      lastMessage = 'Smelting needs 2 iron ore + 1 coal';
      messageT = 2;
      return false;
    }
    player.spend({ iron: 2, coal: 1 });
    player.addItem('ironIngot', 1);
    lastMessage = 'Smelted 1 iron ingot!';
    messageT = 2.5;
    return true;
  }

  function message(dt) {
    messageT = Math.max(0, messageT - dt);
    return messageT > 0 ? lastMessage : '';
  }

  return { craft, canCraft, smelt, stationNearby, message };
}
