// Emberfall — keyboard and mouse input.
// One file, one job: turns browser events into the game's action set.
// WASD/arrows move, mouse aims and gathers/attacks, E gathers, C crafts,
// B builds, Space dodges, 1-8 picks a hotbar slot, P pauses.

export const ACTION_CONFIRM = 'confirm';
export const ACTION_PAUSE = 'pause';
export const ACTION_CRAFT = 'craft';
export const ACTION_BUILD = 'build';
export const ACTION_DODGE = 'dodge';
export const ACTION_GATHER = 'gather';
export const ACTION_EAT = 'eat';
export const ACTION_HEAL = 'heal';
export const ACTION_TRADE = 'trade';
export const ACTION_TAME = 'tame';

export function createInput(canvas) {
  const keys = new Set();
  const pressed = new Set();
  let mouseX = 0;
  let mouseY = 0;
  let mouseDown = false;
  let mouseClicked = false;

  function keyOf(e) { return e.key.length === 1 ? e.key.toLowerCase() : e.key; }

  window.addEventListener('keydown', (e) => {
    const k = keyOf(e);
    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', ' '].includes(e.key)) e.preventDefault();
    if (!keys.has(k)) pressed.add(k);
    keys.add(k);
  });
  window.addEventListener('keyup', (e) => keys.delete(keyOf(e)));
  canvas.addEventListener('mousemove', (e) => {
    const r = canvas.getBoundingClientRect();
    mouseX = e.clientX - r.left;
    mouseY = e.clientY - r.top;
  });
  canvas.addEventListener('mousedown', (e) => {
    mouseDown = true;
    mouseClicked = true;
    const r = canvas.getBoundingClientRect();
    mouseX = e.clientX - r.left;
    mouseY = e.clientY - r.top;
  });
  window.addEventListener('mouseup', () => { mouseDown = false; });
  canvas.addEventListener('contextmenu', (e) => e.preventDefault());

  return {
    moveX() { return (keys.has('d') || keys.has('ArrowRight') ? 1 : 0) - (keys.has('a') || keys.has('ArrowLeft') ? 1 : 0); },
    moveY() { return (keys.has('s') || keys.has('ArrowDown') ? 1 : 0) - (keys.has('w') || keys.has('ArrowUp') ? 1 : 0); },
    sprint() { return keys.has('Shift'); },
    mouse() { return { x: mouseX, y: mouseY, down: mouseDown, clicked: mouseClicked }; },
    takeClick() { const c = mouseClicked; mouseClicked = false; return c; },
    wasPressed(action) {
      const map = {
        [ACTION_CONFIRM]: ['Enter', ' '],
        [ACTION_PAUSE]: ['p', 'P', 'Escape'],
        [ACTION_CRAFT]: ['c', 'C'],
        [ACTION_BUILD]: ['b', 'B'],
        [ACTION_DODGE]: [' '],
        [ACTION_GATHER]: ['e', 'E'],
        [ACTION_EAT]: ['q', 'Q'],
        [ACTION_HEAL]: ['h', 'H'],
        [ACTION_TRADE]: ['x', 'X'],
        [ACTION_TAME]: ['g', 'G'],
      };
      for (const k of map[action] ?? []) if (pressed.has(k)) return true;
      return false;
    },
    hotbarSlot() {
      for (let i = 1; i <= 9; i += 1) if (pressed.has(String(i))) return i - 1;
      if (pressed.has('0')) return 9;
      return -1;
    },
    endFrame() { pressed.clear(); },
  };
}
