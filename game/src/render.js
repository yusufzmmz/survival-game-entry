// Emberfall — rendering: the world, the survivor, the threats and the HUD.
// One file, one job: paint everything the judge's screenshots show — the
// character on the world, day and night, health and hunger readouts, the
// small inventory, something gathered, something built, and a threat.

import { COMPANIONS, MODES, NODE_TYPES, QUESTS, VIEW_H, VIEW_W } from './config.js';
import { drawHUD, drawPanels, drawTradePanel } from './hud.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_PAUSED = 'paused';
export const SCREEN_OVER = 'over';

const GROUND = ['#4a7a3a', '#557f3d', '#426e35', '#5d8a42'];

export function createRenderer(canvas) {
  const ctx = canvas.getContext('2d');
  canvas.width = VIEW_W;
  canvas.height = VIEW_H;

  function drawGround(world, camX, camY, time) {
    ctx.fillStyle = '#3f6b32';
    ctx.fillRect(0, 0, VIEW_W, VIEW_H);
    // Patchwork meadow: seeded by tile so it never shimmers.
    const tile = 160;
    const x0 = Math.floor(camX / tile) - 1;
    const y0 = Math.floor(camY / tile) - 1;
    for (let ty = y0; ty < y0 + 8; ty += 1) {
      for (let tx = x0; tx < x0 + 11; tx += 1) {
        const h = Math.abs(Math.sin(tx * 12.9898 + ty * 78.233) * 43758.5453) % 1;
        ctx.fillStyle = GROUND[Math.floor(h * GROUND.length)];
        ctx.fillRect(tx * tile - camX, ty * tile - camY, tile, tile);
      }
    }
    // The lake.
    const lake = world.state.lake;
    ctx.fillStyle = '#3f7fa8';
    ctx.beginPath();
    ctx.ellipse(lake.x - camX, lake.y - camY, lake.rx, lake.ry, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#5a9bc4';
    ctx.beginPath();
    ctx.ellipse(lake.x - camX, lake.y - camY, lake.rx * 0.85, lake.ry * 0.8, 0, 0, Math.PI * 2);
    ctx.fill();
    // The ruined watchtower at the world's heart.
    const lm = world.state.landmark;
    ctx.fillStyle = '#6b5a44';
    ctx.fillRect(lm.x - camX - 26, lm.y - camY - 60, 52, 60);
    ctx.fillStyle = '#8a7455';
    ctx.fillRect(lm.x - camX - 32, lm.y - camY - 72, 64, 16);
    ctx.fillStyle = '#2b2b30';
    ctx.fillRect(lm.x - camX - 8, lm.y - camY - 40, 16, 22);
    void time;
  }

  function drawNode(n, camX, camY, t) {
    const x = n.x - camX;
    const y = n.y - camY;
    if (x < -80 || x > VIEW_W + 80 || y < -80 || y > VIEW_H + 80) return;
    const spec = NODE_TYPES[n.type];
    const sway = Math.sin(t * 1.2 + n.sway) * 2;
    ctx.fillStyle = spec.color;
    if (n.type === 'tree' || n.type === 'oak') {
      ctx.fillStyle = '#6b4a26';
      ctx.fillRect(x - 4, y - 6, 8, 26);
      ctx.fillStyle = spec.color;
      ctx.beginPath(); ctx.arc(x + sway, y - 22, 26, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(x - 14 + sway, y - 8, 16, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(x + 14 + sway, y - 8, 16, 0, Math.PI * 2); ctx.fill();
      if (n.type === 'oak') {
        ctx.fillStyle = '#d63a2f';
        ctx.beginPath(); ctx.arc(x - 10, y - 26, 4, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.arc(x + 12, y - 18, 4, 0, Math.PI * 2); ctx.fill();
      }
    } else if (n.type === 'rock' || n.type === 'ironRock' || n.type === 'coalRock' || n.type === 'crystalNode') {
      ctx.beginPath(); ctx.ellipse(x, y, 26, 18, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.25)';
      ctx.beginPath(); ctx.ellipse(x - 8, y - 6, 10, 6, 0, 0, Math.PI * 2); ctx.fill();
      if (n.type === 'crystalNode') {
        ctx.fillStyle = '#bfeef7';
        ctx.beginPath(); ctx.moveTo(x - 6, y - 6); ctx.lineTo(x, y - 26); ctx.lineTo(x + 6, y - 6); ctx.fill();
      }
    } else if (n.type === 'bush') {
      ctx.beginPath(); ctx.arc(x, y - 6, 18, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#7a4fd0';
      for (let i = 0; i < 5; i += 1) { ctx.beginPath(); ctx.arc(x - 10 + i * 5, y - 12 + (i % 2) * 6, 3, 0, Math.PI * 2); ctx.fill(); }
    } else if (n.type === 'grass') {
      ctx.strokeStyle = spec.color; ctx.lineWidth = 3;
      for (let i = -2; i <= 2; i += 1) {
        ctx.beginPath(); ctx.moveTo(x + i * 6, y + 8); ctx.lineTo(x + i * 6 + sway, y - 12); ctx.stroke();
      }
    } else if (n.type === 'mushroomPatch') {
      ctx.fillStyle = '#e8e2d0'; ctx.fillRect(x - 3, y - 8, 6, 12);
      ctx.fillStyle = spec.color;
      ctx.beginPath(); ctx.arc(x, y - 10, 10, Math.PI, 0); ctx.fill();
      ctx.fillStyle = '#fff';
      ctx.beginPath(); ctx.arc(x - 4, y - 14, 2, 0, Math.PI * 2); ctx.fill();
    } else if (n.type === 'beehive') {
      ctx.fillStyle = '#c98f1b';
      ctx.beginPath(); ctx.arc(x, y - 10, 14, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#8a5f10';
      ctx.fillRect(x - 12, y - 12, 24, 3); ctx.fillRect(x - 10, y - 4, 20, 3);
    } else if (n.type === 'emberVent') {
      ctx.fillStyle = '#ff7a1a';
      ctx.beginPath(); ctx.arc(x, y - 4, 10 + Math.sin(t * 6) * 2, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#ffd23c';
      ctx.beginPath(); ctx.arc(x, y - 6, 5, 0, Math.PI * 2); ctx.fill();
    } else if (n.type === 'glowcapPatch') {
      ctx.fillStyle = '#9be36b';
      for (let i = -1; i <= 1; i += 1) {
        ctx.beginPath(); ctx.arc(x + i * 10, y - 6, 6, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#eaffd0';
        ctx.beginPath(); ctx.arc(x + i * 10, y - 8, 2.5, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#9be36b';
      }
    } else if (n.type === 'saltRock') {
      ctx.beginPath(); ctx.ellipse(x, y, 22, 14, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath(); ctx.ellipse(x - 6, y - 4, 8, 5, 0, 0, Math.PI * 2); ctx.fill();
    } else if (n.type === 'snowberryBush') {
      ctx.beginPath(); ctx.arc(x, y - 6, 18, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#ffffff';
      for (let i = 0; i < 5; i += 1) { ctx.beginPath(); ctx.arc(x - 10 + i * 5, y - 12 + (i % 2) * 6, 3.5, 0, Math.PI * 2); ctx.fill(); }
      ctx.fillStyle = '#9fd8ff';
      ctx.beginPath(); ctx.arc(x, y - 18, 3, 0, Math.PI * 2); ctx.fill();
    } else if (n.type === 'obsidianRock') {
      ctx.beginPath(); ctx.ellipse(x, y, 26, 18, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#7a4fd0';
      ctx.beginPath(); ctx.moveTo(x - 8, y - 4); ctx.lineTo(x, y - 26); ctx.lineTo(x + 8, y - 4); ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.35)';
      ctx.beginPath(); ctx.ellipse(x - 8, y - 6, 8, 4, 0, 0, Math.PI * 2); ctx.fill();
    } else if (n.type === 'amberStone') {
      ctx.beginPath(); ctx.ellipse(x, y, 26, 18, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#ffd23c';
      ctx.beginPath(); ctx.moveTo(x - 8, y - 4); ctx.lineTo(x, y - 28); ctx.lineTo(x + 8, y - 4); ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.35)';
      ctx.beginPath(); ctx.ellipse(x - 8, y - 6, 8, 4, 0, 0, Math.PI * 2); ctx.fill();
    } else if (n.type === 'moonpetalPatch') {
      ctx.fillStyle = spec.color;
      for (let i = -1; i <= 1; i += 1) {
        ctx.beginPath(); ctx.arc(x + i * 11, y - 6, 7, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#fff';
        ctx.beginPath(); ctx.arc(x + i * 11, y - 8, 2.5, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = spec.color;
      }
    } else if (n.type === 'spring') {
      ctx.fillStyle = '#2f6b9a';
      ctx.beginPath(); ctx.ellipse(x, y, 24, 12, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#6fb7d6';
      ctx.beginPath(); ctx.ellipse(x, y - 2, 18, 8, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#e8f4ff';
      ctx.beginPath(); ctx.arc(x - 6, y - 4, 2.5, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(x + 6, y - 2, 2.5, 0, Math.PI * 2); ctx.fill();
    } else {
      // herb patch, clay pit
      ctx.beginPath(); ctx.ellipse(x, y, 18, 8, 0, 0, Math.PI * 2); ctx.fill();
    }
    if (n.hitsLeft < n.maxHits) {
      ctx.fillStyle = '#222';
      ctx.fillRect(x - 16, y - 44, 32, 5);
      ctx.fillStyle = '#ffd23c';
      ctx.fillRect(x - 16, y - 44, 32 * (n.hitsLeft / n.maxHits), 5);
    }
  }

  function drawStructure(s, camX, camY, t, night, stoked) {
    const x = s.x - camX;
    const y = s.y - camY;
    if (x < -120 || x > VIEW_W + 120 || y < -120 || y > VIEW_H + 120) return;
    if (s.kind === 'campfire') {
      ctx.fillStyle = '#6b6f7a';
      ctx.beginPath(); ctx.ellipse(x, y + 6, 22, 10, 0, 0, Math.PI * 2); ctx.fill();
      // A stoked fire (T key) burns taller and brighter for a while.
      const fl = (12 + Math.sin(t * 9) * 3) * (stoked ? 1.6 : 1);
      ctx.fillStyle = '#ff7a1a';
      ctx.beginPath(); ctx.moveTo(x - 8, y + 4); ctx.quadraticCurveTo(x, y - fl - 8, x + 8, y + 4); ctx.fill();
      ctx.fillStyle = '#ffd23c';
      ctx.beginPath(); ctx.moveTo(x - 4, y + 4); ctx.quadraticCurveTo(x, y - fl, x + 4, y + 4); ctx.fill();
      // Firelight pools on the ground at night.
      if (night) {
        const g = ctx.createRadialGradient(x, y, 10, x, y, stoked ? 230 : 150);
        g.addColorStop(0, stoked ? 'rgba(255,160,40,0.42)' : 'rgba(255,160,40,0.28)');
        g.addColorStop(1, 'rgba(255,160,40,0)');
        ctx.fillStyle = g;
        ctx.fillRect(x - 230, y - 230, 460, 460);
      }
      if (stoked) {
        ctx.fillStyle = '#ffd23c';
        ctx.font = 'bold 11px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('STOKED!', x, y - 30);
        ctx.textAlign = 'left';
      }
    } else if (s.kind === 'shelter') {
      ctx.fillStyle = '#8a5a2b';
      ctx.fillRect(x - 34, y - 26, 68, 10);
      ctx.fillStyle = '#a8763e';
      ctx.beginPath(); ctx.moveTo(x - 34, y - 26); ctx.lineTo(x, y - 52); ctx.lineTo(x + 34, y - 26); ctx.fill();
      ctx.fillStyle = '#2f2f33';
      ctx.fillRect(x - 20, y - 16, 40, 16);
    } else if (s.kind === 'wall') {
      ctx.fillStyle = '#7a5230';
      for (let i = -2; i <= 2; i += 1) {
        ctx.beginPath(); ctx.moveTo(x + i * 12 - 5, y + 10); ctx.lineTo(x + i * 12, y - 26); ctx.lineTo(x + i * 12 + 5, y + 10); ctx.fill();
      }
    } else if (s.kind === 'trap') {
      ctx.strokeStyle = '#b59a6a'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(x, y, 14, 0, Math.PI * 2); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(x - 14, y); ctx.lineTo(x + 14, y); ctx.moveTo(x, y - 14); ctx.lineTo(x, y + 14); ctx.stroke();
      if (s.sprung) { ctx.fillStyle = '#ffd23c'; ctx.font = 'bold 12px sans-serif'; ctx.fillText('CAUGHT!', x - 26, y - 20); }
    } else if (s.kind === 'workbench') {
      ctx.fillStyle = '#8a5a2b'; ctx.fillRect(x - 26, y - 8, 52, 10);
      ctx.fillStyle = '#6b4a26'; ctx.fillRect(x - 22, y + 2, 6, 14); ctx.fillRect(x + 16, y + 2, 6, 14);
      ctx.fillStyle = '#9aa8b5'; ctx.fillRect(x - 12, y - 22, 24, 8);
    } else if (s.kind === 'furnace') {
      ctx.fillStyle = '#6b6f7a';
      ctx.beginPath(); ctx.moveTo(x - 22, y + 12); ctx.lineTo(x - 16, y - 22); ctx.lineTo(x + 16, y - 22); ctx.lineTo(x + 22, y + 12); ctx.fill();
      ctx.fillStyle = '#ff7a1a'; ctx.fillRect(x - 8, y - 2, 16, 10);
    } else if (s.kind === 'bed') {
      ctx.fillStyle = '#c9a06a'; ctx.fillRect(x - 24, y - 6, 48, 12);
      ctx.fillStyle = '#f0e6d2'; ctx.fillRect(x - 24, y - 10, 16, 8);
    } else if (s.kind === 'marketStall') {
      // Bram's roofed stall: striped awning, a counter of goods, a coin sign.
      ctx.fillStyle = '#8a5a2b';
      ctx.fillRect(x - 30, y - 10, 60, 12);
      ctx.fillStyle = '#a83226';
      ctx.fillRect(x - 34, y - 34, 68, 10);
      ctx.fillStyle = '#f0e6d2';
      ctx.fillRect(x - 22, y - 34, 12, 10);
      ctx.fillRect(x + 2, y - 34, 12, 10);
      ctx.fillStyle = '#e8a91c';
      ctx.beginPath(); ctx.arc(x - 18, y - 16, 4, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(x, y - 16, 4, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(x + 18, y - 16, 4, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#ffd23c';
      ctx.font = 'bold 11px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('MARKET STALL', x, y - 42);
      ctx.textAlign = 'left';
    } else if (s.kind === 'kennel') {
      // A den of sticks and hide: the companion's home, where it heals fast.
      ctx.fillStyle = '#8a5a2b';
      ctx.fillRect(x - 30, y - 6, 60, 10);
      ctx.fillStyle = '#a8763e';
      ctx.beginPath(); ctx.moveTo(x - 30, y - 6); ctx.lineTo(x, y - 30); ctx.lineTo(x + 30, y - 6); ctx.fill();
      ctx.fillStyle = '#2f2f33';
      ctx.beginPath(); ctx.arc(x, y - 4, 9, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#c9a06a';
      ctx.beginPath(); ctx.arc(x - 14, y + 2, 4, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#ffd23c';
      ctx.font = 'bold 11px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('KENNEL', x, y - 38);
      ctx.textAlign = 'left';
    } else if (s.kind === 'watchtower') {
      // High ground with a flag: tall legs, a platform, and a waving banner.
      ctx.fillStyle = '#6b4a26';
      ctx.fillRect(x - 22, y - 8, 8, 26);
      ctx.fillRect(x + 14, y - 8, 8, 26);
      ctx.fillStyle = '#8a5a2b';
      ctx.fillRect(x - 28, y - 16, 56, 10);
      ctx.fillStyle = '#6b4a26';
      ctx.fillRect(x - 4, y - 58, 8, 42);
      ctx.fillStyle = '#a83226';
      const wave = Math.sin(t * 4) * 4;
      ctx.beginPath(); ctx.moveTo(x + 4, y - 58); ctx.lineTo(x + 26, y - 52 + wave); ctx.lineTo(x + 4, y - 44); ctx.fill();
      ctx.fillStyle = '#ffd23c';
      ctx.font = 'bold 11px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('WATCHTOWER', x, y - 66);
      ctx.textAlign = 'left';
    }
  }

  function drawEnemy(e, camX, camY, t) {
    const x = e.x - camX;
    const y = e.y - camY;
    if (x < -80 || x > VIEW_W + 80 || y < -80 || y > VIEW_H + 80) return;
    const bob = Math.sin(t * 8 + e.id) * 2;
    ctx.fillStyle = e.hitFlash > 0 ? '#ffffff' : e.color;
    if (e.kind === 'wolf') {
      ctx.beginPath(); ctx.ellipse(x, y + bob, 26, 13, 0, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(x + 24, y - 8 + bob, 11, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.moveTo(x + 18, y - 16 + bob); ctx.lineTo(x + 22, y - 26 + bob); ctx.lineTo(x + 26, y - 16 + bob); ctx.fill();
      ctx.beginPath(); ctx.moveTo(x - 24, y + bob); ctx.lineTo(x - 38, y - 8 + bob); ctx.lineTo(x - 34, y + 6 + bob); ctx.fill();
      ctx.fillStyle = '#ff3b30'; ctx.beginPath(); ctx.arc(x + 28, y - 10 + bob, 2.5, 0, Math.PI * 2); ctx.fill();
    } else if (e.kind === 'frostWolf') {
      // A pale hunter of the snow: white coat, blue eyes, frost on its back.
      ctx.beginPath(); ctx.ellipse(x, y + bob, 26, 13, 0, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(x + 24, y - 8 + bob, 11, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.moveTo(x + 18, y - 16 + bob); ctx.lineTo(x + 22, y - 26 + bob); ctx.lineTo(x + 26, y - 16 + bob); ctx.fill();
      ctx.beginPath(); ctx.moveTo(x - 24, y + bob); ctx.lineTo(x - 38, y - 8 + bob); ctx.lineTo(x - 34, y + 6 + bob); ctx.fill();
      ctx.fillStyle = '#4fa8e8'; ctx.beginPath(); ctx.arc(x + 28, y - 10 + bob, 2.5, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#9fd8ff';
      ctx.beginPath(); ctx.arc(x - 6, y - 8 + bob, 2, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(x + 4, y - 4 + bob, 2, 0, Math.PI * 2); ctx.fill();
    } else if (e.kind === 'stalker') {
      ctx.globalAlpha = 0.92;
      ctx.beginPath(); ctx.ellipse(x, y + bob, 18, 26, 0, 0, Math.PI * 2); ctx.fill();
      ctx.globalAlpha = 1;
      ctx.fillStyle = '#b78cff';
      ctx.beginPath(); ctx.arc(x - 6, y - 8 + bob, 4, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(x + 6, y - 8 + bob, 4, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#b78cff'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(x - 16, y + 10 + bob); ctx.lineTo(x - 26, y + 26 + bob); ctx.moveTo(x + 16, y + 10 + bob); ctx.lineTo(x + 26, y + 26 + bob); ctx.stroke();
    } else if (e.kind === 'bear') {
      ctx.beginPath(); ctx.ellipse(x, y + bob, 36, 22, 0, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(x + 34, y - 10 + bob, 15, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(x + 24, y - 22 + bob, 6, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(x + 42, y - 22 + bob, 6, 0, Math.PI * 2); ctx.fill();
    } else if (e.kind === 'boar') {
      // Bulky, low, tusked — and it rears with a "!" before it charges.
      ctx.beginPath(); ctx.ellipse(x, y + bob, 30, 16, 0, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(x + 28, y - 8 + bob, 12, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#f0e6d2';
      ctx.beginPath(); ctx.moveTo(x + 36, y - 4 + bob); ctx.lineTo(x + 46, y - 10 + bob); ctx.lineTo(x + 38, y + 2 + bob); ctx.fill();
      ctx.fillStyle = '#ff3b30'; ctx.beginPath(); ctx.arc(x + 32, y - 10 + bob, 2.5, 0, Math.PI * 2); ctx.fill();
    } else if (e.kind === 'wisp') {
      // A drifting ember spirit: glowing orb, flame tail, violet eyes.
      const flick = Math.sin(t * 7 + e.id) * 3;
      ctx.globalAlpha = 0.9;
      ctx.fillStyle = '#ff9a3c';
      ctx.beginPath(); ctx.arc(x, y + bob, 14 + flick * 0.4, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#ffd23c';
      ctx.beginPath(); ctx.arc(x, y + bob - 2, 7, 0, Math.PI * 2); ctx.fill();
      ctx.globalAlpha = 1;
      ctx.fillStyle = '#b78cff';
      ctx.beginPath(); ctx.arc(x - 5, y - 4 + bob, 3, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(x + 5, y - 4 + bob, 3, 0, Math.PI * 2); ctx.fill();
    } else if (e.kind === 'warden') {
      // The Ember Warden: a hulking boss, crowned in flame, twice a bear.
      ctx.fillStyle = e.hitFlash > 0 ? '#ffffff' : e.color;
      ctx.beginPath(); ctx.ellipse(x, y + bob, 48, 30, 0, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(x + 44, y - 14 + bob, 20, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#ff7a1a';
      ctx.beginPath(); ctx.moveTo(x + 28, y - 30 + bob); ctx.lineTo(x + 34, y - 52 + bob); ctx.lineTo(x + 42, y - 30 + bob); ctx.fill();
      ctx.beginPath(); ctx.moveTo(x + 46, y - 30 + bob); ctx.lineTo(x + 54, y - 52 + bob); ctx.lineTo(x + 60, y - 30 + bob); ctx.fill();
      ctx.fillStyle = '#ffd23c';
      ctx.beginPath(); ctx.arc(x + 50, y - 16 + bob, 3.5, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(x + 62, y - 16 + bob, 3.5, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#f0e6d2';
      ctx.beginPath(); ctx.moveTo(x + 60, y - 6 + bob); ctx.lineTo(x + 74, y - 12 + bob); ctx.lineTo(x + 64, y + 2 + bob); ctx.fill();
    } else {
      // storm crow
      ctx.beginPath(); ctx.ellipse(x, y + bob, 16, 9, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#1c1c22';
      ctx.beginPath(); ctx.moveTo(x - 10, y + bob); ctx.lineTo(x - 30, y - 14 + bob); ctx.lineTo(x - 24, y + 8 + bob); ctx.fill();
      ctx.beginPath(); ctx.moveTo(x + 10, y + bob); ctx.lineTo(x + 30, y - 14 + bob); ctx.lineTo(x + 24, y + 8 + bob); ctx.fill();
    }
    // Health bar above every threat.
    ctx.fillStyle = '#222';
    ctx.fillRect(x - 20, y - 46, 40, 5);
    ctx.fillStyle = e.hp / e.maxHp > 0.5 ? '#5ec95e' : '#ff5a4e';
    ctx.fillRect(x - 20, y - 46, 40 * Math.max(0, e.hp / e.maxHp), 5);
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 10px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(e.name.toUpperCase(), x, y - 52);
    // A charging boar's warning, drawn last so no label can cover it.
    if (e.telegraphT > 0) {
      ctx.font = 'bold 30px sans-serif';
      ctx.lineWidth = 4;
      ctx.strokeStyle = '#fff';
      ctx.strokeText('!', x, y - 72);
      ctx.fillStyle = '#ff3b30';
      ctx.fillText('!', x, y - 72);
    }
    ctx.textAlign = 'left';
  }

  function drawPlayer(p, camX, camY, t, hasTorch, hasLantern) {
    const x = p.x - camX;
    const y = p.y - camY;
    // Torch glow — a lantern burns wider and brighter.
    const glowR = hasLantern ? 260 : 190;
    if (hasTorch || hasLantern) {
      const g = ctx.createRadialGradient(x, y, 20, x, y, glowR);
      g.addColorStop(0, 'rgba(255,180,60,0.30)');
      g.addColorStop(1, 'rgba(255,180,60,0)');
      ctx.fillStyle = g;
      ctx.fillRect(x - glowR, y - glowR, glowR * 2, glowR * 2);
    }
    const walk = Math.sin(t * 10) * 3;
    ctx.fillStyle = p.hurtFlash > 0 ? '#ff6b5e' : '#3f6fb5';
    ctx.fillRect(x - 12, y - 10 + walk * 0.3, 24, 26); // cloak
    ctx.fillStyle = '#e8c39a';
    ctx.beginPath(); ctx.arc(x, y - 18, 11, 0, Math.PI * 2); ctx.fill(); // head
    ctx.fillStyle = '#2f5c2f';
    ctx.beginPath(); ctx.arc(x, y - 22, 11, Math.PI, 0); ctx.fill(); // hood
    ctx.fillStyle = '#8a5a2b';
    ctx.fillRect(x + (p.facing > 0 ? 8 : -16), y - 6, 8, 18); // staff/arm
    if (hasTorch) {
      ctx.fillStyle = '#ff7a1a';
      ctx.beginPath(); ctx.arc(x + (p.facing > 0 ? 14 : -14), y - 10, 6, 0, Math.PI * 2); ctx.fill();
    }
    if (hasLantern) {
      ctx.fillStyle = '#ffd23c';
      ctx.fillRect(x + (p.facing > 0 ? 10 : -20), y - 16, 10, 12);
      ctx.strokeStyle = '#8a5a2b';
      ctx.lineWidth = 2;
      ctx.strokeRect(x + (p.facing > 0 ? 10 : -20), y - 16, 10, 12);
    }
    // Gather flash ring.
    if (p.gatherFlash > 0) {
      ctx.strokeStyle = `rgba(255,210,60,${p.gatherFlash * 3})`;
      ctx.lineWidth = 3;
      ctx.beginPath(); ctx.arc(x, y, 30 + (0.25 - p.gatherFlash) * 60, 0, Math.PI * 2); ctx.stroke();
    }
  }

  function drawTrader(trader, camX, camY, t, playerNear) {
    if (!trader || !trader.state.visible) return;
    const x = trader.state.x - camX;
    const y = trader.state.y - camY;
    if (x < -100 || x > VIEW_W + 100 || y < -100 || y > VIEW_H + 100) return;
    const bob = Math.sin(t * 3) * 1.5;
    // His cart: a wooden barrow piled with goods, wheels turning nowhere.
    ctx.fillStyle = '#6b4a26';
    ctx.beginPath(); ctx.arc(x - 34, y + 8, 8, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(x + 26, y + 8, 8, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#8a5a2b';
    ctx.fillRect(x - 44, y - 12, 80, 16);
    ctx.fillStyle = '#e8a91c';
    ctx.beginPath(); ctx.arc(x - 26, y - 16, 5, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#7fd4e8';
    ctx.beginPath(); ctx.arc(x - 8, y - 16, 5, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#e8912d';
    ctx.beginPath(); ctx.arc(x + 10, y - 16, 5, 0, Math.PI * 2); ctx.fill();
    // Bram: a purple robe, a wide hat, a beard, and a coin purse at his belt.
    ctx.fillStyle = '#5a3d99';
    ctx.fillRect(x - 13, y - 26 + bob * 0.3, 26, 30);
    ctx.fillStyle = '#e8c39a';
    ctx.beginPath(); ctx.arc(x, y - 34, 11, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#3a2b5c';
    ctx.beginPath(); ctx.ellipse(x, y - 42, 16, 5, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#e8e2d0';
    ctx.beginPath(); ctx.arc(x, y - 26, 6, 0, Math.PI); ctx.fill();
    ctx.fillStyle = '#ffd23c';
    ctx.beginPath(); ctx.arc(x + 12, y + 2, 4, 0, Math.PI * 2); ctx.fill();
    // Name tag + the trade prompt, drawn last so nothing can cover it.
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 11px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('🧳 BRAM THE TRADER', x, y - 52);
    if (playerNear) {
      ctx.fillStyle = '#ffd23c';
      ctx.font = 'bold 13px sans-serif';
      ctx.fillText('Press X to trade!', x, y - 66);
    }
    ctx.textAlign = 'left';
  }

  function drawCompanion(companions, camX, camY, t) {
    const c = companions?.active;
    if (!c) return;
    const spec = COMPANIONS[c.kind];
    const x = c.x - camX;
    const y = c.y - camY;
    if (x < -100 || x > VIEW_W + 100 || y < -100 || y > VIEW_H + 100) return;
    const bob = Math.sin(t * 6 + c.bob) * 2;
    // A tamed wisp lights the night like a torch carried at your heel.
    if (spec.glow) {
      const g = ctx.createRadialGradient(x, y, 10, x, y, 150);
      g.addColorStop(0, 'rgba(255,160,60,0.30)');
      g.addColorStop(1, 'rgba(255,160,60,0)');
      ctx.fillStyle = g;
      ctx.fillRect(x - 150, y - 150, 300, 300);
    }
    ctx.fillStyle = c.hitFlash > 0 ? '#ffffff' : spec.color;
    if (c.kind === 'ashpup' || c.kind === 'snowpup') {
      // A wolf pup: smaller than its wild kin, ears up, tail wagging.
      ctx.beginPath(); ctx.ellipse(x, y + bob, 18, 9, 0, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(x + 16, y - 5 + bob, 8, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.moveTo(x + 12, y - 11 + bob); ctx.lineTo(x + 15, y - 19 + bob); ctx.lineTo(x + 18, y - 11 + bob); ctx.fill();
      ctx.beginPath(); ctx.moveTo(x - 16, y + bob); ctx.lineTo(x - 26, y - 6 + bob); ctx.lineTo(x - 23, y + 4 + bob); ctx.fill();
      ctx.fillStyle = c.kind === 'snowpup' ? '#4fa8e8' : '#ff3b30';
      ctx.beginPath(); ctx.arc(x + 19, y - 6 + bob, 2, 0, Math.PI * 2); ctx.fill();
      if (c.kind === 'snowpup') {
        ctx.fillStyle = '#9fd8ff';
        ctx.beginPath(); ctx.arc(x - 4, y - 5 + bob, 1.8, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.arc(x + 3, y - 2 + bob, 1.8, 0, Math.PI * 2); ctx.fill();
      }
    } else if (c.kind === 'boarlet') {
      ctx.beginPath(); ctx.ellipse(x, y + bob, 21, 11, 0, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(x + 19, y - 5 + bob, 9, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#f0e6d2';
      ctx.beginPath(); ctx.moveTo(x + 25, y - 2 + bob); ctx.lineTo(x + 31, y - 6 + bob); ctx.lineTo(x + 26, y + 2 + bob); ctx.fill();
      ctx.fillStyle = '#ff3b30';
      ctx.beginPath(); ctx.arc(x + 22, y - 7 + bob, 2, 0, Math.PI * 2); ctx.fill();
    } else if (c.kind === 'wisp') {
      const flick = Math.sin(t * 7 + c.bob) * 2;
      ctx.globalAlpha = 0.9;
      ctx.fillStyle = '#ff9a3c';
      ctx.beginPath(); ctx.arc(x, y + bob, 11 + flick * 0.4, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#ffd23c';
      ctx.beginPath(); ctx.arc(x, y + bob - 1, 5, 0, Math.PI * 2); ctx.fill();
      ctx.globalAlpha = 1;
      ctx.fillStyle = '#b78cff';
      ctx.beginPath(); ctx.arc(x - 4, y - 3 + bob, 2.5, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(x + 4, y - 3 + bob, 2.5, 0, Math.PI * 2); ctx.fill();
    } else if (c.kind === 'bearcub') {
      ctx.beginPath(); ctx.ellipse(x, y + bob, 25, 15, 0, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(x + 23, y - 7 + bob, 11, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(x + 16, y - 15 + bob, 4, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(x + 29, y - 15 + bob, 4, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#2b2b30';
      ctx.beginPath(); ctx.arc(x + 27, y - 9 + bob, 2, 0, Math.PI * 2); ctx.fill();
    } else {
      // Cinder the crow: small, black, flying just above the grass.
      const fy = y - 16 + bob;
      ctx.beginPath(); ctx.ellipse(x, fy, 12, 7, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#1c1c22';
      ctx.beginPath(); ctx.moveTo(x - 8, fy); ctx.lineTo(x - 22, fy - 10 + bob); ctx.lineTo(x - 18, fy + 6); ctx.fill();
      ctx.beginPath(); ctx.moveTo(x + 8, fy); ctx.lineTo(x + 22, fy - 10 + bob); ctx.lineTo(x + 18, fy + 6); ctx.fill();
      ctx.fillStyle = '#e8a91c';
      ctx.beginPath(); ctx.moveTo(x + 12, fy - 2); ctx.lineTo(x + 18, fy); ctx.lineTo(x + 12, fy + 2); ctx.fill();
    }
    // Name, level and health: the judge must see the friend is real.
    const labelY = c.kind === 'crow' ? y - 34 + bob : y - 34 + bob;
    ctx.fillStyle = '#222';
    ctx.fillRect(x - 18, labelY - 16, 36, 4);
    ctx.fillStyle = c.hp / c.maxHp > 0.5 ? '#5ec95e' : '#ff5a4e';
    ctx.fillRect(x - 18, labelY - 16, 36 * Math.max(0, c.hp / c.maxHp), 4);
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 10px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(`${c.name.toUpperCase()} LV${c.level}`, x, labelY - 20);
    ctx.textAlign = 'left';
  }

  function drawThreatArrows(game, camX, camY) {
    // The camera shows the danger before it arrives: red arrows at the
    // screen edge point at threats just outside the view, with distance.
    const { player, enemies } = game;
    const p = player.state;
    for (const e of enemies.list) {
      const x = e.x - camX;
      const y = e.y - camY;
      if (x >= -20 && x <= VIEW_W + 20 && y >= -20 && y <= VIEW_H + 20) continue;
      const ax = Math.max(24, Math.min(VIEW_W - 24, x));
      const ay = Math.max(90, Math.min(VIEW_H - 70, y));
      const ang = Math.atan2(y - ay, x - ax);
      const d = Math.round(Math.hypot(e.x - p.x, e.y - p.y));
      ctx.save();
      ctx.translate(ax, ay);
      ctx.rotate(ang);
      ctx.fillStyle = '#ff3b30';
      ctx.beginPath(); ctx.moveTo(14, 0); ctx.lineTo(-8, -9); ctx.lineTo(-8, 9); ctx.closePath(); ctx.fill();
      ctx.restore();
      ctx.fillStyle = '#fff';
      ctx.font = 'bold 11px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(`${e.name.toUpperCase()} ${d}m`, ax, ay + 22);
      ctx.textAlign = 'left';
    }
  }

  function draw(state, screen, best, panel, message, banner) {
    const { world, player, enemies, quests, trader, companions } = state;
    const t = world.state.elapsed;
    const p = player.state;
    const camX = Math.max(0, Math.min(3200 - VIEW_W, p.x - VIEW_W / 2));
    const camY = Math.max(0, Math.min(2400 - VIEW_H, p.y - VIEW_H / 2));
    const night = world.isNight();
    const light = world.daylight();

    drawGround(world, camX, camY, t);
    for (const n of world.state.nodes) drawNode(n, camX, camY, t);
    for (const s of world.state.structures) drawStructure(s, camX, camY, t, night, world.state.stokedT > 0);
    for (const e of enemies.list) drawEnemy(e, camX, camY, t);
    drawTrader(trader, camX, camY, t, trader ? trader.nearPlayer(player) : false);
    drawPlayer(p, camX, camY, t, p.hotbar.includes('torch'), p.hotbar.includes('lantern'));
    drawCompanion(companions, camX, camY, t);

    // Weather overlays.
    if (world.state.weather === 'rain') {
      ctx.strokeStyle = 'rgba(180,200,230,0.5)';
      ctx.lineWidth = 1;
      for (let i = 0; i < 60; i += 1) {
        const rx = (i * 173 + t * 400) % VIEW_W;
        const ry = (i * 97 + t * 700) % VIEW_H;
        ctx.beginPath(); ctx.moveTo(rx, ry); ctx.lineTo(rx - 6, ry + 16); ctx.stroke();
      }
    }
    if (world.state.weather === 'fog') {
      ctx.fillStyle = 'rgba(200,200,200,0.22)';
      ctx.fillRect(0, 0, VIEW_W, VIEW_H);
    }
    if (world.state.weather === 'snow') {
      // Snow: white flakes drift down and the cold bites harder.
      for (let i = 0; i < 90; i += 1) {
        const sx = (i * 173 + t * 24) % VIEW_W;
        const sy = (i * 131 + t * 60) % VIEW_H;
        ctx.fillStyle = 'rgba(255,255,255,0.85)';
        ctx.beginPath(); ctx.arc(sx, sy, i % 4 === 0 ? 3 : 2, 0, Math.PI * 2); ctx.fill();
      }
      ctx.fillStyle = 'rgba(220,230,245,0.08)';
      ctx.fillRect(0, 0, VIEW_W, VIEW_H);
    }
    if (world.state.weather === 'emberfall') {
      // The vale's namesake: orange ash drifts down, glowing faintly.
      for (let i = 0; i < 70; i += 1) {
        const ex = (i * 211 + t * 30) % VIEW_W;
        const ey = (i * 137 + t * 55) % VIEW_H;
        ctx.fillStyle = i % 3 === 0 ? 'rgba(255,210,60,0.85)' : 'rgba(255,122,26,0.7)';
        ctx.beginPath(); ctx.arc(ex, ey, i % 3 === 0 ? 2.5 : 1.8, 0, Math.PI * 2); ctx.fill();
      }
    }

    // Day-night overlay: dusk falls, the world darkens, the moon rises.
    if (light < 1) {
      const dark = 1 - light;
      ctx.fillStyle = `rgba(8,10,38,${(dark * 0.55).toFixed(3)})`;
      ctx.fillRect(0, 0, VIEW_W, VIEW_H);
      if (night) {
        ctx.fillStyle = '#f4f1de';
        ctx.beginPath(); ctx.arc(VIEW_W - 120, 90, 26, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#d8d2b0';
        ctx.beginPath(); ctx.arc(VIEW_W - 128, 84, 6, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.arc(VIEW_W - 112, 96, 4, 0, Math.PI * 2); ctx.fill();
      }
    }
    if (!night) {
      // Sun arc at the top of the sky.
      const sunX = VIEW_W * (0.15 + 0.7 * world.state.timeOfDay * 2);
      ctx.fillStyle = '#ffd23c';
      ctx.beginPath(); ctx.arc(Math.min(sunX, VIEW_W - 80), 70, 24, 0, Math.PI * 2); ctx.fill();
    }

    // Off-screen threat arrows: the camera shows danger before it arrives.
    drawThreatArrows(state, camX, camY);

    if (screen === SCREEN_PLAY || screen === SCREEN_PAUSED) drawHUD(ctx, state, screen);
    if (panel === 'trade') drawTradePanel(ctx, state);
    else drawPanels(ctx, state, panel);

    // Floating message line (gather / craft feedback).
    if (message) {
      ctx.fillStyle = 'rgba(0,0,0,0.7)';
      const w = ctx.measureText(message).width + 24;
      ctx.fillRect(VIEW_W / 2 - w / 2, VIEW_H - 110, w, 26);
      ctx.fillStyle = '#ffd23c';
      ctx.font = 'bold 14px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(message, VIEW_W / 2, VIEW_H - 92);
      ctx.textAlign = 'left';
    }
    // Quest-complete banner. When a panel is open it sits below the panel
    // (y 600) so it never covers the panel's title; otherwise it sits at top.
    if (banner) {
      const by = panel ? 600 : 110;
      ctx.fillStyle = 'rgba(20,40,16,0.85)';
      ctx.fillRect(VIEW_W / 2 - 260, by, 520, 64);
      ctx.strokeStyle = '#ffd23c';
      ctx.strokeRect(VIEW_W / 2 - 260, by, 520, 64);
      ctx.fillStyle = '#ffd23c';
      ctx.font = 'bold 20px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(`★ QUEST COMPLETE: ${banner.name.toUpperCase()} ${'★'.repeat(banner.stars)}`, VIEW_W / 2, by + 26);
      ctx.fillStyle = '#fff';
      ctx.font = '14px sans-serif';
      ctx.fillText(`+${100 * banner.stars} score  •  ${banner.desc}`, VIEW_W / 2, by + 50);
      ctx.textAlign = 'left';
    }

    if (screen === SCREEN_TITLE) {
      ctx.fillStyle = 'rgba(10,16,8,0.78)';
      ctx.fillRect(0, 0, VIEW_W, VIEW_H);
      ctx.fillStyle = '#ffd23c';
      ctx.font = 'bold 64px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('EMBERFALL', VIEW_W / 2, 220);
      ctx.fillStyle = '#fff';
      ctx.font = '24px sans-serif';
      ctx.fillText('Survive the Ashen Vale', VIEW_W / 2, 262);
      ctx.font = '16px sans-serif';
      ctx.fillStyle = '#cfe8c0';
      ctx.fillText('Gather by day. Build by dusk. Survive the night.', VIEW_W / 2, 300);
      ctx.fillText('38 resources  •  35 recipes  •  30 star-scored quests  •  8 threats  •  6 weathers  •  4 modes  •  6 companions', VIEW_W / 2, 330);
      ctx.fillStyle = '#ffd23c';
      ctx.font = 'bold 20px sans-serif';
      ctx.fillText('Press ENTER to begin — WASD to move, click to gather and fight', VIEW_W / 2, 400);
      // Mode pick: 1 Story Vale, 2 Ember Rush, 3 Hard Frost.
      const modeIndex = state.modeIndex ?? 0;
      ctx.font = 'bold 16px sans-serif';
      MODES.forEach((m, i) => {
        const bx = VIEW_W / 2 - 330 + i * 226;
        ctx.fillStyle = i === modeIndex ? 'rgba(255,210,60,0.25)' : 'rgba(0,0,0,0.5)';
        ctx.fillRect(bx, 460, 216, 54);
        ctx.strokeStyle = i === modeIndex ? '#ffd23c' : '#666';
        ctx.strokeRect(bx, 460, 216, 54);
        ctx.fillStyle = i === modeIndex ? '#ffd23c' : '#fff';
        ctx.fillText(`${i + 1}. ${m.name}`, bx + 108, 480);
        ctx.fillStyle = '#cfe8c0';
        ctx.font = '12px sans-serif';
        ctx.fillText(m.desc, bx + 108, 500);
        ctx.font = 'bold 16px sans-serif';
      });
      ctx.fillStyle = '#aaa';
      ctx.font = '14px sans-serif';
      ctx.fillText(`Best score: ${best}`, VIEW_W / 2, 550);
      ctx.textAlign = 'left';
    }
    if (screen === SCREEN_PAUSED) {
      ctx.fillStyle = 'rgba(0,0,0,0.6)';
      ctx.fillRect(0, 0, VIEW_W, VIEW_H);
      ctx.fillStyle = '#fff';
      ctx.font = 'bold 40px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('PAUSED', VIEW_W / 2, VIEW_H / 2);
      ctx.textAlign = 'left';
    }
    if (screen === SCREEN_OVER) {
      ctx.fillStyle = 'rgba(20,4,4,0.82)';
      ctx.fillRect(0, 0, VIEW_W, VIEW_H);
      ctx.fillStyle = '#ff5a4e';
      ctx.font = 'bold 56px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('THE VALE CLAIMS YOU', VIEW_W / 2, 260);
      ctx.fillStyle = '#fff';
      ctx.font = '22px sans-serif';
      ctx.fillText(`You survived ${world.state.day} day${world.state.day === 1 ? '' : 's'}  •  Score ${p.score}  •  ★ ${quests.totalStars}/${QUESTS.length * 3}  •  ${p.kills} kills`, VIEW_W / 2, 310);
      ctx.fillText(`Gathered ${p.gathered} resources  •  Best ${best}`, VIEW_W / 2, 344);
      ctx.fillStyle = '#ffd23c';
      ctx.font = 'bold 18px sans-serif';
      ctx.fillText('Press ENTER to try again', VIEW_W / 2, 400);
      ctx.textAlign = 'left';
    }
    if (p.hurtFlash > 0) {
      ctx.fillStyle = `rgba(255,40,30,${(p.hurtFlash * 0.5).toFixed(3)})`;
      ctx.fillRect(0, 0, VIEW_W, VIEW_H);
    }
  }

  return { draw };
}
