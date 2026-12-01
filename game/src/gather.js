// Emberfall — gathering: chopping, mining, picking and fishing.
// One file, one job: turning a node (or the lake) into resources in the
// pack. Tools change the yield; the axe and pick double the work.

import { NODE_TYPES } from './config.js';

export function createGather(world, player) {
  let lastMessage = '';
  let messageT = 0;

  function toolBonus(toolId) {
    if (toolId === 'axe') return { tool: 'axe', mult: 2 };
    if (toolId === 'pickaxe' || toolId === 'ironAxe' || toolId === 'ironPick') return { tool: 'pick', mult: 2 };
    if (toolId === 'fishingRod') return { tool: 'rod', mult: 1 };
    return { tool: 'hand', mult: 1 };
  }

  function gatherAt(wx, wy, toolId) {
    const p = player.state;
    const { tool, mult } = toolBonus(toolId);
    const node = world.nearestNode(wx, wy, 110, tool === 'hand' ? null : tool);
    if (node) {
      const spec = NODE_TYPES[node.type];
      node.hitsLeft -= 1;
      const first = node.hitsLeft === node.maxHits - 1;
      for (const [id, n] of Object.entries(spec.yields)) {
        player.addItem(id, n * (first ? mult : 1));
      }
      p.gatherFlash = 0.25;
      if (node.hitsLeft <= 0) {
        lastMessage = `${spec.label} cleared! +${Object.entries(spec.yields).map(([id, n]) => `${n} ${id}`).join(', ')}`;
      } else {
        lastMessage = `${spec.label}: ${node.hitsLeft} hits left`;
      }
      messageT = 2.2;
      return true;
    }
    // Fishing in the lake with bare hands or a rod.
    if (world.inLake(wx, wy)) {
      const n = toolId === 'fishingRod' ? 3 : 1;
      player.addItem('fish', n);
      player.state.fishCaught += n;
      lastMessage = toolId === 'fishingRod' ? `Rod cast! Caught ${n} fish!` : 'Caught a fish! +1 fish';
      messageT = 2.2;
      p.gatherFlash = 0.25;
      return true;
    }
    return false;
  }

  function message(dt) {
    messageT = Math.max(0, messageT - dt);
    return messageT > 0 ? lastMessage : '';
  }

  return { gatherAt, message };
}
