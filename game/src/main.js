// Emberfall — boot and the one loop.
// One file, one job: start the game, run the fixed-step loop, route input
// to gather / attack / craft / build, and stage screenshot scenes.
// Screens: title, play, paused, game over.
// ?seed=N fixes the world. ?shot=day|night|build|quest (with &seed=N)
// stages that scene instead of running the loop, paints it twice and sets
// window.__shotReady for a screenshot.

import { BEST_KEY, DAY_LENGTH_S, HOTBAR_SIZE, RECIPES, STEP } from './config.js';
import { createRandom } from './random.js';
import { createWorld } from './world.js';
import { createPlayer } from './player.js';
import { createGather } from './gather.js';
import { createCraft } from './craft.js';
import { createEnemies } from './enemies.js';
import { createQuests } from './quests.js';
import { createAudio } from './audio.js';
import {
  ACTION_BUILD, ACTION_CONFIRM, ACTION_CRAFT, ACTION_DODGE, ACTION_EAT,
  ACTION_GATHER, ACTION_HEAL, ACTION_PAUSE, createInput,
} from './input.js';
import { createRenderer, SCREEN_OVER, SCREEN_PAUSED, SCREEN_PLAY, SCREEN_TITLE } from './render.js';
import { stageShot } from './shots.js';

const MAX_FRAME = 0.25;

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const seedParam = Number.parseInt(params.get('seed') ?? '', 10);
const seed = Number.isInteger(seedParam) ? seedParam : Math.floor(Math.random() * 4294967296);

const canvas = document.getElementById('game');
const status = document.getElementById('status');
const random = createRandom(seed);
const world = createWorld(random);
const player = createPlayer(1600, 1200);
const gather = createGather(world, player);
const craft = createCraft(world, player);
const enemies = createEnemies(random);
const quests = createQuests();
const audio = createAudio();
const renderer = createRenderer(canvas);

function readBest() {
  try { return Number.parseInt(window.localStorage.getItem(BEST_KEY) ?? '0', 10) || 0; } catch { return 0; }
}
function saveBest(value) {
  try { window.localStorage.setItem(BEST_KEY, String(value)); } catch { /* storage off: best lasts this visit */ }
}

const game = { world, player, enemies, quests, gather, craft };

function runShot(name) {
  const scene = stageShot(name, game, random);
  let painted = 0;
  function paint() {
    renderer.draw(game, scene.screen, scene.best, scene.panel, scene.message, scene.banner);
    painted += 1;
    if (painted < 2) requestAnimationFrame(paint);
    else window.__shotReady = true;
  }
  requestAnimationFrame(paint);
}

function runGame() {
  const input = createInput(canvas);
  let screen = SCREEN_TITLE;
  let best = readBest();
  let panel = null; // 'craft' | 'build' | null
  let message = '';
  let messageT = 0;
  let wasNight = false;
  let accumulator = 0;
  let last = performance.now();

  function announce(msg) { status.textContent = msg; }

  function startGame() {
    screen = SCREEN_PLAY;
    panel = null;
    announce('Playing. Gather by day, build by dusk, survive the night.');
  }

  function endGame() {
    screen = SCREEN_OVER;
    if (player.state.score > best) { best = player.state.score; saveBest(best); }
    announce(`Game over. Score ${player.state.score}. Best ${best}.`);
  }

  function step(dt) {
    if (screen !== SCREEN_PLAY) return;
    const p = player.state;
    const night = world.isNight();
    if (night && !wasNight) { audio.night(); message = '🌙 Night falls — stalkers hunt. Stay near firelight!'; messageT = 3; }
    if (!night && wasNight) {
      p.nightsSurvived += 1;
      message = `☀️ Dawn of day ${world.state.day} — you survived the night!`;
      messageT = 3;
    }
    wasNight = night;

    // Movement.
    const mx = input.moveX();
    const my = input.moveY();
    if (mx !== 0 || my !== 0) {
      const sprint = input.sprint() && p.stamina > 0;
      if (sprint) p.stamina = Math.max(0, p.stamina - dt * 8);
      player.move(mx, my, dt * (sprint ? 1.35 : 1), (x, y) => world.inLake(x, y) || x < 20 || y < 20 || x > 3180 || y > 2380);
    } else {
      player.move(0, 0, dt, () => false);
    }
    if (input.wasPressed(ACTION_DODGE)) player.dodge(mx || p.facing, my);

    // Panels: C craft, B build, number keys craft inside a panel.
    if (input.wasPressed(ACTION_CRAFT)) panel = panel === 'craft' ? null : 'craft';
    if (input.wasPressed(ACTION_BUILD)) panel = panel === 'build' ? null : 'build';
    if (panel) {
      const slot = input.hotbarSlot();
      const list = panel === 'craft' ? RECIPES.filter((r) => r.kind !== 'build') : RECIPES.filter((r) => r.kind === 'build');
      if (slot >= 0 && slot < list.length) {
        const made = craft.craft(list[slot].id);
        if (made) audio.craft();
      }
      if (input.wasPressed(ACTION_CONFIRM)) panel = null;
    } else {
      // Click: attack a nearby enemy, else gather the node under the cursor.
      const mouse = input.mouse();
      const wx = mouse.x + Math.max(0, Math.min(3200 - 1280, p.x - 640));
      const wy = mouse.y + Math.max(0, Math.min(2400 - 720, p.y - 360));
      if (input.takeClick()) {
        const weapon = p.hotbar[p.selected];
        if (enemies.attack(wx, wy, weapon)) {
          audio.hit();
        } else if (gather.gatherAt(wx, wy, weapon)) {
          audio.chop();
        }
      }
      if (input.wasPressed(ACTION_GATHER)) {
        if (gather.gatherAt(p.x + 60 * p.facing, p.y, p.hotbar[p.selected])) audio.gather();
      }
    }
    if (input.wasPressed(ACTION_EAT)) {
      const ate = player.eatBest();
      if (ate) { message = `Ate ${ate} (+hunger)`; messageT = 2; audio.gather(); }
    }
    if (input.wasPressed(ACTION_HEAL)) {
      if (player.heal()) { message = 'Bandaged +30 health'; messageT = 2; }
    }
    const slot = input.hotbarSlot();
    if (slot >= 0 && slot < HOTBAR_SIZE && !panel) p.selected = slot;

    // World, threats, quests, body.
    const nearFire = world.nearestStructure(p.x, p.y, 'campfire', 180) != null;
    const inShelter = world.nearestStructure(p.x, p.y, 'shelter', 90) != null;
    world.step(dt);
    enemies.update(dt, player, world);
    player.tick(dt, night, nearFire, inShelter, world.state.weather === 'rain');
    quests.update(player, world);
    const banner = quests.banner();
    if (banner) audio.quest();

    // Messages from the subsystems, newest wins.
    const g = gather.message(dt);
    const c = craft.message(dt);
    if (g) { message = g; messageT = 2.2; }
    if (c) { message = c; messageT = 2.5; }
    messageT = Math.max(0, messageT - dt);
    if (messageT <= 0) message = '';

    if (p.dead) endGame();
    input.endFrame();
  }

  function frame(now) {
    const dt = Math.min(MAX_FRAME, (now - last) / 1000);
    last = now;
    if (input.wasPressed(ACTION_PAUSE) && (screen === SCREEN_PLAY || screen === SCREEN_PAUSED)) {
      screen = screen === SCREEN_PLAY ? SCREEN_PAUSED : SCREEN_PLAY;
      panel = null;
    }
    if (screen === SCREEN_TITLE && input.wasPressed(ACTION_CONFIRM)) startGame();
    if (screen === SCREEN_OVER && input.wasPressed(ACTION_CONFIRM)) {
      window.location.reload();
    }
    accumulator += dt;
    while (accumulator >= STEP) {
      step(STEP);
      accumulator -= STEP;
    }
    const banner = quests.banner();
    renderer.draw(game, screen, best, panel, message, banner);
    requestAnimationFrame(frame);
  }

  // Smelt key: F near a furnace (checked inside the loop via a second listener).
  window.addEventListener('keydown', (e) => {
    if ((e.key === 'f' || e.key === 'F') && screen === SCREEN_PLAY && !panel) {
      if (craft.smelt()) audio.craft();
    }
  });

  requestAnimationFrame(frame);
}

if (shot) runShot(shot);
else runGame();
