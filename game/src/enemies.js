// Emberfall — threats: wolves, night stalkers, the ash bear and storm crows.
// One file, one job: spawning by time of day and weather, chasing, attacking,
// and dying with loot. Wolves hunt in daylight, stalkers own the night.

import { ENEMIES } from './config.js';

export function createEnemies(random) {
  const list = [];
  let id = 0;
  let spawnT = 0;

  function spawn(kind, x, y) {
    const spec = ENEMIES[kind];
    const e = { id: id++, kind, name: spec.name, x, y, hp: spec.hp, maxHp: spec.hp, speed: spec.speed, damage: spec.damage, color: spec.color, state: 'hunt', attackT: 0, hitFlash: 0, wanderA: random.range(0, Math.PI * 2) };
    list.push(e);
    return e;
  }

  function update(dt, player, world) {
    spawnT -= dt;
    const night = world.isNight();
    const px = player.state.x;
    const py = player.state.y;
    // Spawn pressure grows with the day count; night brings stalkers.
    const want = night ? 2 + Math.floor(world.state.day / 2) : 1 + Math.floor(world.state.day / 3);
    if (spawnT <= 0 && list.length < want + 1) {
      spawnT = night ? 9 : 16;
      const a = random.range(0, Math.PI * 2);
      const d = random.range(520, 700);
      const kind = night
        ? (random.next() < 0.75 ? 'stalker' : 'wolf')
        : (world.state.day >= 3 && random.next() < 0.15 ? 'bear' : 'wolf');
      spawn(kind, px + Math.cos(a) * d, py + Math.sin(a) * d);
      if (world.state.storm && random.next() < 0.5) spawn('stormCrow', px + Math.cos(a + 1) * d, py + Math.sin(a + 1) * d);
    }

    for (const e of list) {
      e.attackT = Math.max(0, e.attackT - dt);
      e.hitFlash = Math.max(0, e.hitFlash - dt);
      const dx = px - e.x;
      const dy = py - e.y;
      const dist = Math.hypot(dx, dy) || 1;
      // A torch or a lit campfire keeps stalkers at bay.
      const repelled = e.kind === 'stalker' && (player.state.hotbar.includes('torch') || world.nearestStructure(px, py, 'campfire', 200));
      if (repelled && dist < 260) {
        e.x -= (dx / dist) * e.speed * dt * 0.8;
        e.y -= (dy / dist) * e.speed * dt * 0.8;
        continue;
      }
      // Spike walls hurt whatever walks into them.
      const wall = world.nearestStructure(e.x, e.y, 'wall', 46);
      if (wall) {
        e.hp -= dt * 12;
        e.hitFlash = 0.15;
      }
      if (dist > 420) {
        // Wander until the player is close enough to smell.
        e.wanderA += (random.next() - 0.5) * dt * 2;
        e.x += Math.cos(e.wanderA) * e.speed * 0.4 * dt;
        e.y += Math.sin(e.wanderA) * e.speed * 0.4 * dt;
      } else if (dist > 34) {
        e.x += (dx / dist) * e.speed * dt;
        e.y += (dy / dist) * e.speed * dt;
      } else if (e.attackT <= 0) {
        e.attackT = 1.1;
        player.hurt(e.damage);
      }
    }
    // Remove the dead; their loot drops into the pack.
    for (let i = list.length - 1; i >= 0; i -= 1) {
      if (list[i].hp <= 0) {
        const dead = list[i];
        for (const [res, n] of Object.entries(ENEMIES[dead.kind].drops)) player.addItem(res, n);
        player.state.kills += 1;
        player.state.score += dead.kind === 'bear' ? 150 : dead.kind === 'stalker' ? 100 : 50;
        list.splice(i, 1);
      }
    }
  }

  function attack(wx, wy, weapon) {
    // A click attacks the nearest enemy in reach; damage depends on the weapon.
    const dmg = weapon === 'spear' ? 22 : weapon === 'bow' ? 16 : weapon === 'axe' ? 14 : weapon === 'ironAxe' ? 26 : 8;
    let best = null;
    let bestD = 110;
    for (const e of list) {
      const d = Math.hypot(e.x - wx, e.y - wy);
      if (d < bestD) { bestD = d; best = e; }
    }
    if (!best) return false;
    best.hp -= dmg;
    best.hitFlash = 0.2;
    // A hit knocks the enemy back a step.
    const dx = best.x - wx;
    const dy = best.y - wy;
    const len = Math.hypot(dx, dy) || 1;
    best.x += (dx / len) * 26;
    best.y += (dy / len) * 26;
    return true;
  }

  return { list, update, attack, spawn };
}
