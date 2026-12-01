// Emberfall — companions: six tameable beasts that fight beside you.
// One file, one job: taming with a Taming Treat (G near a wild beast),
// following the player, fighting the nearest threat, levelling up with
// kills, and fleeing to lick its wounds when its health runs out. A
// companion is the spend-one-to-save-another choice made flesh: food spent
// now buys a second set of teeth for every night after.

import { COMPANIONS } from './config.js';

function levelFor(kills) { return kills >= 6 ? 3 : kills >= 3 ? 2 : 1; }

export function createCompanions(random) {
  void random;
  const state = { active: null, tamedKinds: [], totalTamed: 0 };
  let lastMessage = '';
  let messageT = 0;

  function specOf(kind) { return COMPANIONS[kind]; }

  function spawn(kind, x, y) {
    const spec = specOf(kind);
    state.active = {
      kind, name: spec.name, species: spec.species,
      x, y, hp: spec.hp, maxHp: spec.hp, level: 1, kills: 0,
      attackT: 0, hitFlash: 0, bob: Math.random() * 6,
    };
    return state.active;
  }

  function tryTame(player, enemies) {
    const p = player.state;
    if (player.count('treat') < 1) {
      lastMessage = 'No Taming Treat in your pack — cook one at a campfire';
      messageT = 2.5;
      return false;
    }
    // The nearest tameable beast in reach: wolf, boar, frost wolf, wisp,
    // bear or storm crow — each becomes its own named companion.
    let best = null;
    let bestD = 130;
    for (const e of enemies.list) {
      const kind = Object.keys(COMPANIONS).find((k) => COMPANIONS[k].from === e.kind);
      if (!kind) continue;
      const d = Math.hypot(e.x - p.x, e.y - p.y);
      if (d < bestD) { bestD = d; best = { enemy: e, kind }; }
    }
    if (!best) {
      lastMessage = 'No wild beast close enough to tame — walk up to one';
      messageT = 2.5;
      return false;
    }
    // A new friend sends the old one back to the wild.
    if (state.active) {
      lastMessage = `${state.active.name} the ${state.active.species} runs off into the trees — ${specOf(best.kind).name} joins you!`;
    } else {
      lastMessage = `${specOf(best.kind).name} the ${specOf(best.kind).species} joins you!`;
    }
    messageT = 3;
    player.spend({ treat: 1 });
    const idx = enemies.list.indexOf(best.enemy);
    if (idx >= 0) enemies.list.splice(idx, 1);
    spawn(best.kind, best.enemy.x, best.enemy.y);
    if (!state.tamedKinds.includes(best.kind)) state.tamedKinds.push(best.kind);
    state.totalTamed += 1;
    p.companionsTamed = state.totalTamed;
    p.companionsKinds = [...state.tamedKinds];
    p.companionLevel = 1;
    p.score += Math.round(150 * (p.scoreMult || 1));
    return true;
  }

  function hurt(amount) {
    const c = state.active;
    if (!c) return;
    c.hp -= amount;
    c.hitFlash = 0.2;
    if (c.hp <= 0) flee();
  }

  function flee() {
    const c = state.active;
    if (!c) return;
    lastMessage = `${c.name} the ${c.species} fled to lick its wounds — tame another beast!`;
    messageT = 3;
    state.active = null;
  }

  function glows() {
    return !!state.active && !!specOf(state.active.kind).glow;
  }

  function update(dt, player, enemies, world) {
    const c = state.active;
    if (!c) return;
    const p = player.state;
    const spec = specOf(c.kind);
    c.attackT = Math.max(0, c.attackT - dt);
    c.hitFlash = Math.max(0, c.hitFlash - dt);
    c.bob += dt;
    // Level from kills: 3 kills to level 2, 6 to level 3. A level heals
    // the companion whole and hardens it: +20 max health, +25% damage.
    const level = levelFor(c.kills);
    if (level > c.level) {
      c.level = level;
      c.maxHp = spec.hp + 20 * (level - 1);
      c.hp = c.maxHp;
      p.companionLevel = level;
      lastMessage = `${c.name} reached level ${level}! Stronger teeth, tougher hide.`;
      messageT = 3;
      p.score += Math.round(100 * (p.scoreMult || 1));
    }
    // Heal: slow on the trail, fast beside the kennel.
    const nearKennel = world.nearestStructure(c.x, c.y, 'kennel', 150) != null;
    c.hp = Math.min(c.maxHp, c.hp + dt * (nearKennel ? 6 : 1));
    // Fight: the nearest threat inside the companion's reach. The crow
    // pecks from the air at range; the rest close in and bite.
    let foe = null;
    let foeD = spec.range + 40;
    for (const e of enemies.list) {
      const d = Math.hypot(e.x - c.x, e.y - c.y);
      if (d < foeD) { foeD = d; foe = e; }
    }
    const dmg = Math.round(spec.dmg * (1 + 0.25 * (c.level - 1)));
    if (foe && c.attackT <= 0) {
      c.attackT = 1.0;
      foe.hp -= dmg;
      foe.hitFlash = 0.2;
      if (spec.knock) {
        const len = Math.hypot(foe.x - c.x, foe.y - c.y) || 1;
        foe.x += ((foe.x - c.x) / len) * 30;
        foe.y += ((foe.y - c.y) / len) * 30;
      }
      if (spec.chill) foe.chillT = 3;
      if (foe.hp <= 0) {
        c.kills += 1;
        p.companionKills = c.kills;
      }
    }
    // Follow: stay at the player's heel unless closing on a foe.
    let tx = p.x - p.facing * 46;
    let ty = p.y + 30;
    if (foe && !spec.ranged && foeD > spec.range) { tx = foe.x; ty = foe.y; }
    const dx = tx - c.x;
    const dy = ty - c.y;
    const d = Math.hypot(dx, dy);
    if (d > 8) {
      const step = Math.min(d, spec.speed * dt);
      c.x += (dx / d) * step;
      c.y += (dy / d) * step;
    }
  }

  function message(dt) {
    messageT = Math.max(0, messageT - dt);
    return messageT > 0 ? lastMessage : '';
  }

  return {
    state,
    get active() { return state.active; },
    tryTame, update, hurt, flee, glows, message, spawn,
  };
}
