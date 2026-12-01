// Emberfall — the player: movement, health, hunger, warmth, stamina,
// and the inventory with its hotbar.
// One file, one job: it owns the survivor's body and pack; combat and
// gathering call into it, they do not own it.

import { GATHER_RANGE, HOTBAR_SIZE, INVENTORY_SIZE, PLAYER_RADIUS, PLAYER_SPEED, RESOURCES } from './config.js';

export function createPlayer(x, y) {
  const state = {
    x, y, radius: PLAYER_RADIUS,
    vx: 0, vy: 0, facing: 1,
    health: 100, maxHealth: 100,
    hunger: 100, maxHunger: 100,
    warmth: 100, maxWarmth: 100,
    stamina: 100, maxStamina: 100,
    inventory: {}, // resource id -> count
    hotbar: [null, null, null, null, null, null, null, null],
    selected: 0,
    score: 0,
    kills: 0,
    gathered: 0,
    foodGathered: 0,
    mealsCooked: 0,
    nightsSurvived: 0,
    fishCaught: 0,
    boarKills: 0,
    teasBrewed: 0,
    embersGathered: 0,
    wardenKills: 0, // Ember Wardens slain (day 5+ boss)
    dishesCooked: 0, // hot dishes cooked at a campfire (meals, jam, soup)
    coat: false, // Warm Coat worn: the cold bites half as hard
    tradesMade: 0, // trades completed with Bram the Wandering Trader
    amulet: false, // Amber Amulet worn: +25 max health, Bram pays +1 coin
    companionsTamed: 0, // beasts tamed in total (First Friend / Pack Leader)
    companionsKinds: [], // distinct companion kinds tamed (Pack Leader)
    companionLevel: 0, // the active companion's level (Best Friends)
    companionKills: 0, // enemies the active companion slew (Loyal Guard)
    scoreMult: 1, // a mode may pay double (Ember Rush) or x1.5 (Hard Frost)
    coldMult: 1, // a mode may make the cold bite harder (Hard Frost: x2)
    spawnBonus: 0, // a mode may send more hunters
    dodgeCooldown: 0,
    hurtFlash: 0,
    gatherFlash: 0,
    dead: false,
  };

  function move(dx, dy, dt, blocked) {
    const len = Math.hypot(dx, dy) || 1;
    const speed = PLAYER_SPEED * (state.stamina > 20 ? 1 : 0.75);
    const nx = state.x + (dx / len) * speed * dt;
    const ny = state.y + (dy / len) * speed * dt;
    if (!blocked(nx, state.y)) state.x = nx;
    if (!blocked(state.x, ny)) state.y = ny;
    if (dx !== 0) state.facing = dx > 0 ? 1 : -1;
    if (dx !== 0 || dy !== 0) state.stamina = Math.max(0, state.stamina - dt * 4);
    else state.stamina = Math.min(state.maxStamina, state.stamina + dt * 10);
  }

  function dodge(dx, dy) {
    if (state.dodgeCooldown > 0 || state.stamina < 15) return false;
    state.dodgeCooldown = 0.9;
    state.stamina -= 15;
    const len = Math.hypot(dx, dy) || 1;
    state.x += (dx / len) * 90;
    state.y += (dy / len) * 90;
    return true;
  }

  function addItem(id, n) {
    state.inventory[id] = (state.inventory[id] ?? 0) + n;
    if (RESOURCES[id]?.food) state.foodGathered += n;
    if (id === 'ember') state.embersGathered += n;
    state.gathered += n;
  }
  function count(id) { return state.inventory[id] ?? 0; }
  function has(cost) { return Object.entries(cost).every(([id, n]) => count(id) >= n); }
  function spend(cost) {
    if (!has(cost)) return false;
    for (const [id, n] of Object.entries(cost)) state.inventory[id] -= n;
    return true;
  }
  function inventoryUsed() { return Object.values(state.inventory).reduce((a, b) => a + b, 0); }
  function inventoryFull() { return Object.keys(state.inventory).filter((k) => state.inventory[k] > 0).length >= INVENTORY_SIZE; }

  function eatBest() {
    // Eat the most filling food in the pack.
    let best = null;
    let bestFood = 0;
    for (const [id, n] of Object.entries(state.inventory)) {
      if (n > 0 && (RESOURCES[id]?.food ?? 0) > bestFood) { best = id; bestFood = RESOURCES[id].food; }
    }
    if (!best || state.hunger >= state.maxHunger) return null;
    state.inventory[best] -= 1;
    state.hunger = Math.min(state.maxHunger, state.hunger + bestFood);
    state.health = Math.min(state.maxHealth, state.health + 4);
    // Vale tea is drunk warm: it heals and warms beyond its food value —
    // the trade is honey spent now for a body saved later.
    if (best === 'valeTea') {
      state.health = Math.min(state.maxHealth, state.health + 15);
      state.warmth = Math.min(state.maxWarmth, state.warmth + 30);
    }
    // Moonpetal tea is pale and calming: it heals as well as it feeds.
    if (best === 'moonTea') {
      state.health = Math.min(state.maxHealth, state.health + 20);
    }
    return best;
  }

  function heal() {
    if (count('bandage') <= 0 || state.health >= state.maxHealth) return false;
    state.inventory.bandage -= 1;
    state.health = Math.min(state.maxHealth, state.health + 30);
    return true;
  }

  function tick(dt, night, nearFire, inShelter, raining, coldMult = 1) {
    // Hunger always drains; faster when sprinting or cold.
    state.hunger = Math.max(0, state.hunger - dt * (night ? 0.55 : 0.4));
    if (state.hunger <= 0) state.health = Math.max(0, state.health - dt * 3);
    // Warmth: night and rain chill; fire and shelter restore.
    if (nearFire || inShelter) state.warmth = Math.min(state.maxWarmth, state.warmth + dt * 25);
    else if (night) state.warmth = Math.max(0, state.warmth - dt * (raining ? 6 : 4) * coldMult);
    else state.warmth = Math.min(state.maxWarmth, state.warmth + dt * 6);
    if (state.warmth <= 0) state.health = Math.max(0, state.health - dt * 4);
    // Slow regen when fed and warm.
    if (state.hunger > 50 && state.warmth > 50 && state.health > 0) {
      state.health = Math.min(state.maxHealth, state.health + dt * 1.5);
    }
    state.dodgeCooldown = Math.max(0, state.dodgeCooldown - dt);
    state.hurtFlash = Math.max(0, state.hurtFlash - dt);
    state.gatherFlash = Math.max(0, state.gatherFlash - dt);
    if (state.health <= 0) state.dead = true;
  }

  function hurt(amount) {
    state.health = Math.max(0, state.health - amount);
    state.hurtFlash = 0.35;
    if (state.health <= 0) state.dead = true;
  }

  function inRange(tx, ty) { return Math.hypot(tx - state.x, ty - state.y) <= GATHER_RANGE; }

  return { state, move, dodge, addItem, count, has, spend, inventoryUsed, inventoryFull, eatBest, heal, tick, hurt, inRange };
}
