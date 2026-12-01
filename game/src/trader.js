// Emberfall — Bram the Wandering Trader: the barter economy.
// One file, one job: the trader NPC, his six-exchange board, and the
// trade itself. Bram appears from day 2, wanders the vale, and restocks
// at every dawn. A Market Stall pins him to your camp and doubles his
// stock. Selling surplus for coins, then spending coins on the scarce
// thing, is the game's spend-one-resource-to-save-another choice.

import { RESOURCES, TRADES } from './config.js';

export function createTrader(random, world) {
  const state = {
    x: 1700, y: 1330, visible: false, targetX: 1700, targetY: 1330,
    waitT: 0, lastDay: 1,
  };
  const offers = TRADES.map((t) => ({ ...t, stockLeft: t.stock }));
  let lastMessage = '';
  let messageT = 0;

  function stall() {
    return world.nearestStructure(state.x, state.y, 'marketStall', 400);
  }
  function stockCap(offer) {
    return offer.stock * (stall() ? 2 : 1);
  }
  function restock() {
    for (const o of offers) o.stockLeft = stockCap(o);
  }
  function anchor() {
    // With a stall, Bram camps beside it; without one he wanders the vale.
    const s = world.nearestStructure(state.x, state.y, 'marketStall', 600);
    return s ? { x: s.x + 60, y: s.y + 40 } : null;
  }

  function update(dt, player) {
    const day = world.state.day;
    if (day >= 2) state.visible = true;
    if (day !== state.lastDay) {
      state.lastDay = day;
      restock();
    }
    if (!state.visible) return;
    const a = anchor();
    if (a) {
      // Walk home to the stall, then stand by it.
      const dx = a.x - state.x;
      const dy = a.y - state.y;
      const d = Math.hypot(dx, dy);
      if (d > 12) { state.x += (dx / d) * 55 * dt; state.y += (dy / d) * 55 * dt; }
      return;
    }
    // Wander: pick a nearby point, stroll to it, idle a while.
    state.waitT -= dt;
    const dx = state.targetX - state.x;
    const dy = state.targetY - state.y;
    const d = Math.hypot(dx, dy);
    if (d > 20) {
      state.x += (dx / d) * 34 * dt;
      state.y += (dy / d) * 34 * dt;
    } else if (state.waitT <= 0) {
      state.waitT = 6;
      state.targetX = Math.max(120, Math.min(3080, player.state.x + random.range(-320, 320)));
      state.targetY = Math.max(120, Math.min(2280, player.state.y + random.range(-320, 320)));
    }
  }

  function nearPlayer(player) {
    return state.visible && Math.hypot(player.state.x - state.x, player.state.y - state.y) < 150;
  }

  function trade(offerId, player) {
    const offer = offers.find((o) => o.id === offerId);
    if (!offer) return false;
    if (offer.stockLeft <= 0) {
      lastMessage = 'Bram is out of that deal today — come back at dawn';
      messageT = 2.5;
      return false;
    }
    if (!player.has(offer.cost)) {
      lastMessage = 'Not enough to trade — Bram shakes his head';
      messageT = 2.5;
      return false;
    }
    player.spend(offer.cost);
    for (const [id, n] of Object.entries(offer.give)) {
      // The Amber Amulet is Bram's favourite: he pays one coin more per sale.
      const bonus = player.state.amulet && id === 'coin' ? 1 : 0;
      player.addItem(id, n + bonus);
    }
    offer.stockLeft -= 1;
    player.state.tradesMade += 1;
    player.state.score += Math.round(25 * (player.state.scoreMult || 1));
    const giveText = Object.entries(offer.give).map(([id, n]) => `${n + (player.state.amulet && id === 'coin' ? 1 : 0)} ${RESOURCES[id].name}`).join(', ');
    lastMessage = `Traded! ${offer.label} for ${giveText}`;
    messageT = 2.5;
    return true;
  }

  function message(dt) {
    messageT = Math.max(0, messageT - dt);
    return messageT > 0 ? lastMessage : '';
  }

  return { state, offers, update, nearPlayer, trade, message, restock, stockCap };
}
