// Emberfall — threats: wolves, night stalkers, the ash bear, storm crows,
// ember wisps and charging ash boars.
// One file, one job: spawning by time of day and weather, chasing, attacking,
// and dying with loot. Wolves hunt in daylight, stalkers own the night.

import { ENEMIES } from './config.js';

export function createEnemies(random) {
  const list = [];
  let id = 0;
  let spawnT = 0;

  function spawn(kind, x, y) {
    const spec = ENEMIES[kind];
    const e = { id: id++, kind, name: spec.name, x, y, hp: spec.hp, maxHp: spec.hp, speed: spec.speed, damage: spec.damage, color: spec.color, state: 'hunt', attackT: 0, hitFlash: 0, wanderA: random.range(0, Math.PI * 2), telegraphT: 0, chargeT: 0, chargeCd: 0, chargeDx: 0, chargeDy: 0 };
    list.push(e);
    return e;
  }

  function update(dt, player, world, companions) {
    spawnT -= dt;
    const night = world.isNight();
    const px = player.state.x;
    const py = player.state.y;
    // A companion draws the hunt: a threat goes for whichever of you is
    // nearer — your friend can take a hit meant for you.
    const comp = companions?.active ?? null;
    // Spawn pressure grows with the day count; night brings stalkers and
    // wisps, day 2+ brings charging boars, day 3+ the ash bear.
    const want = night ? 2 + Math.floor(world.state.day / 2) : 1 + Math.floor(world.state.day / 3);
    if (spawnT <= 0 && list.length < want + 1 + (player.state.spawnBonus || 0)) {
      spawnT = night ? 9 : 16;
      const a = random.range(0, Math.PI * 2);
      const d = random.range(520, 700);
      let kind;
      if (world.state.day >= 5 && !list.some((e) => e.kind === 'warden') && random.next() < 0.12) kind = 'warden';
      else if (world.state.weather === 'snow' && random.next() < 0.3) kind = 'frostWolf';
      else if (world.state.weather === 'emberfall' && random.next() < 0.5) kind = 'wisp';
      else if (night) kind = random.next() < 0.7 ? 'stalker' : random.next() < 0.6 ? 'wisp' : 'wolf';
      else if (world.state.day >= 3 && random.next() < 0.15) kind = 'bear';
      else if (world.state.day >= 2 && random.next() < 0.35) kind = 'boar';
      else kind = 'wolf';
      spawn(kind, px + Math.cos(a) * d, py + Math.sin(a) * d);
      if (world.state.storm && random.next() < 0.5) spawn('stormCrow', px + Math.cos(a + 1) * d, py + Math.sin(a + 1) * d);
    }

    for (const e of list) {
      e.attackT = Math.max(0, e.attackT - dt);
      e.hitFlash = Math.max(0, e.hitFlash - dt);
      e.chargeCd = Math.max(0, e.chargeCd - dt);
      e.chillT = Math.max(0, (e.chillT ?? 0) - dt);
      // The hunt's target: the player, or the nearer companion.
      let tx = px;
      let ty = py;
      let targetComp = false;
      if (comp) {
        const dc = Math.hypot(comp.x - px, comp.y - py);
        const dp = Math.hypot(e.x - px, e.y - py);
        const de = Math.hypot(e.x - comp.x, e.y - comp.y);
        if (de < dp && de < dc + 200) { tx = comp.x; ty = comp.y; targetComp = true; }
      }
      const dx = tx - e.x;
      const dy = ty - e.y;
      const dist = Math.hypot(dx, dy) || 1;
      // A torch, a lantern, a lit campfire, a watchtower — or a tamed wisp
      // glowing at your side — keeps stalkers at bay.
      const repelled = e.kind === 'stalker' && (player.state.hotbar.includes('torch') || player.state.hotbar.includes('lantern') || companions?.glows?.() || world.nearestStructure(px, py, 'campfire', 200) || world.nearestStructure(px, py, 'watchtower', 220));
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
      // The ash boar telegraphs its charge: it rears, shows "!", then rushes.
      if (e.kind === 'boar') {
        if (e.telegraphT > 0) {
          e.telegraphT -= dt;
          if (e.telegraphT <= 0) {
            e.chargeT = 0.55;
            e.chargeDx = dx / dist;
            e.chargeDy = dy / dist;
          }
          continue;
        }
        if (e.chargeT > 0) {
          e.chargeT -= dt;
          e.x += e.chargeDx * e.speed * 2.6 * dt;
          e.y += e.chargeDy * e.speed * 2.6 * dt;
          if (dist < 44 && e.attackT <= 0) { e.attackT = 1.1; targetComp ? companions.hurt(e.damage) : player.hurt(e.damage); }
          if (e.chargeT <= 0) e.chargeCd = 2.5;
          continue;
        }
        if (dist < 230 && dist > 60 && e.chargeCd <= 0) { e.telegraphT = 0.7; continue; }
      }
      // Snow drags every hunter: the vale's cold slows the hunt, not just you.
      // A snowpup's chill bite slows one hunter more, for a few seconds.
      const speed = e.speed * (world.state.weather === 'snow' ? 0.85 : 1) * (e.chillT > 0 ? 0.7 : 1);
      if (dist > 420) {
        // Wander until the player is close enough to smell.
        e.wanderA += (random.next() - 0.5) * dt * 2;
        e.x += Math.cos(e.wanderA) * speed * 0.4 * dt;
        e.y += Math.sin(e.wanderA) * speed * 0.4 * dt;
      } else if (dist > 34) {
        e.x += (dx / dist) * speed * dt;
        e.y += (dy / dist) * speed * dt;
      } else if (e.attackT <= 0) {
        e.attackT = 1.1;
        if (targetComp) companions.hurt(e.damage);
        else player.hurt(e.damage);
      }
    }
    // Remove the dead; their loot drops into the pack.
    for (let i = list.length - 1; i >= 0; i -= 1) {
      if (list[i].hp <= 0) {
        const dead = list[i];
        for (const [res, n] of Object.entries(ENEMIES[dead.kind].drops)) player.addItem(res, n);
        player.state.kills += 1;
        if (dead.kind === 'boar') player.state.boarKills += 1;
        if (dead.kind === 'warden') player.state.wardenKills += 1;
        const base = dead.kind === 'warden' ? 400 : dead.kind === 'bear' ? 150 : dead.kind === 'stalker' ? 100 : dead.kind === 'boar' ? 80 : dead.kind === 'wisp' ? 80 : dead.kind === 'frostWolf' ? 70 : 50;
        player.state.score += Math.round(base * (player.state.scoreMult || 1));
        list.splice(i, 1);
      }
    }
  }

  function attack(wx, wy, weapon) {
    // A click attacks the nearest enemy in reach; damage depends on the weapon.
    const dmg = weapon === 'ironSword' ? 40 : weapon === 'obsidianKnife' ? 30 : weapon === 'ironSpear' ? 34 : weapon === 'spear' ? 22 : weapon === 'bow' ? 16 : weapon === 'axe' ? 14 : weapon === 'ironAxe' ? 26 : weapon === 'ironPick' ? 18 : 8;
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
