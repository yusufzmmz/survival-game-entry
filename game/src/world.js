// Emberfall — the world: terrain, gather nodes, the day-night clock,
// weather, and everything the player builds on it.
// One file, one job: it owns the map and the clock; nothing here draws.

import { DAY_LENGTH_S, NODE_TYPES, WORLD_H, WORLD_W } from './config.js';

const NODE_COUNTS = {
  tree: 90, oak: 40, rock: 55, ironRock: 14, coalRock: 12,
  bush: 46, grass: 70, mushroomPatch: 26, herbPatch: 30,
  clayPit: 18, beehive: 10, crystalNode: 8, emberVent: 6,
  glowcapPatch: 20, saltRock: 12,
  snowberryBush: 24, obsidianRock: 10, spring: 8,
  amberStone: 8, moonpetalPatch: 18,
};

export function createWorld(random) {
  const nodes = [];
  let id = 0;
  for (const [type, count] of Object.entries(NODE_COUNTS)) {
    for (let i = 0; i < count; i += 1) {
      nodes.push({
        id: id++,
        type,
        x: random.range(80, WORLD_W - 80),
        y: random.range(80, WORLD_H - 80),
        hitsLeft: NODE_TYPES[type].hits,
        maxHits: NODE_TYPES[type].hits,
        sway: random.range(0, Math.PI * 2),
      });
    }
  }
  // The lake: a clear ellipse of water in the south-west, with fish.
  const lake = { x: 620, y: 1850, rx: 320, ry: 200 };
  // The ruined watchtower: a landmark at the world's heart.
  const landmark = { x: WORLD_W / 2, y: WORLD_H / 2, kind: 'watchtower' };

  const state = {
    nodes,
    lake,
    landmark,
    structures: [], // {kind, x, y, hp} — campfires, shelters, walls, traps...
    timeOfDay: 0.12, // 0..1 across one day; 0.25 = noon, 0.75 = midnight
    day: 1,
    elapsed: 0,
    dayLength: DAY_LENGTH_S, // a mode may shorten the day (Ember Rush: 70s)
    weather: 'clear',
    weatherT: 0,
    weatherSeed: random,
    storm: false,
    stokedT: 0, // seconds the campfire burns bright after a stoke (T key)
    trapsCaught: 0, // snare traps that caught game overnight
  };

  function isNight() {
    const t = state.timeOfDay;
    return t < 0.08 || t > 0.58; // night runs dusk 0.58 -> dawn 0.08
  }
  function daylight() {
    // 1 at noon, 0 at midnight; smooth across dawn and dusk.
    const t = state.timeOfDay;
    if (t >= 0.08 && t <= 0.58) return Math.sin(((t - 0.08) / 0.5) * Math.PI);
    return 0;
  }
  function clockLabel() {
    const hours = Math.floor(state.timeOfDay * 24);
    const mins = Math.floor((state.timeOfDay * 24 - hours) * 60);
    return `${String(hours).padStart(2, '0')}:${String(mins).padStart(2, '0')}`;
  }

  function step(dt) {
    state.elapsed += dt;
    state.stokedT = Math.max(0, state.stokedT - dt);
    state.timeOfDay += dt / state.dayLength;
    if (state.timeOfDay >= 1) {
      state.timeOfDay -= 1;
      state.day += 1;
    }
    state.weatherT += dt;
    if (state.weatherT > 45) {
      state.weatherT = 0;
      const roll = state.weatherSeed.next();
      state.weather = roll < 0.45 ? 'clear' : roll < 0.62 ? 'rain' : roll < 0.77 ? 'fog' : roll < 0.87 ? 'wind' : roll < 0.95 ? 'emberfall' : 'snow';
      state.storm = state.weather === 'rain' && state.weatherSeed.next() < 0.35;
    }
    // Traps catch game overnight: checked once per dawn.
    if (state.timeOfDay >= 0.08 && state.timeOfDay - dt / state.dayLength < 0.08) {
      for (const s of state.structures) {
        if (s.kind === 'trap' && !s.sprung) {
          s.sprung = true;
          s.catch = state.weatherSeed.pick(['hide', 'bone', 'fish']);
          state.trapsCaught += 1;
        }
      }
    }
  }

  function addNode(type, x, y) {
    // Stage a node at a chosen spot (screenshots only): the world still
    // grows the same kinds by itself; this just picks what is in frame.
    const n = { id: id++, type, x, y, hitsLeft: NODE_TYPES[type].hits, maxHits: NODE_TYPES[type].hits, sway: 0 };
    nodes.push(n);
    return n;
  }

  function nearestNode(x, y, maxDist, tool) {
    let best = null;
    let bestD = maxDist;
    for (const n of state.nodes) {
      if (n.hitsLeft <= 0) continue;
      if (tool && NODE_TYPES[n.type].tool !== 'hand' && NODE_TYPES[n.type].tool !== tool) continue;
      const d = Math.hypot(n.x - x, n.y - y);
      if (d < bestD) { bestD = d; best = n; }
    }
    return best;
  }

  function nearestStructure(x, y, kind, maxDist) {
    let best = null;
    let bestD = maxDist;
    for (const s of state.structures) {
      if (kind && s.kind !== kind) continue;
      const d = Math.hypot(s.x - x, s.y - y);
      if (d < bestD) { bestD = d; best = s; }
    }
    return best;
  }

  function addStructure(kind, x, y) {
    const s = { kind, x, y, hp: kind === 'wall' ? 60 : kind === 'watchtower' ? 200 : 100, lit: kind === 'campfire', sprung: false, catch: null };
    state.structures.push(s);
    return s;
  }

  function inLake(x, y) {
    const dx = (x - lake.x) / lake.rx;
    const dy = (y - lake.y) / lake.ry;
    return dx * dx + dy * dy < 1;
  }

  function setDayLength(seconds) { state.dayLength = seconds; }

  return { state, step, isNight, daylight, clockLabel, nearestNode, nearestStructure, addStructure, addNode, inLake, setDayLength };
}
