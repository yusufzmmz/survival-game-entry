// Play-test Emberfall live: open the game, press Enter, move and gather,
// report console errors and the game state after a few seconds.
import { writeFileSync } from 'node:fs';

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const list = await (await fetch('http://127.0.0.1:9222/json/list')).json();
let target = list.find((t) => t.type === 'page');
if (!target) {
  const res = await fetch('http://127.0.0.1:9222/json/new?about:blank', { method: 'PUT' });
  target = await res.json();
}
const ws = new WebSocket(target.webSocketDebuggerUrl);
await new Promise((res, rej) => { ws.onopen = res; ws.onerror = rej; });
let nextId = 1;
const pending = new Map();
const errors = [];
ws.onmessage = (ev) => {
  const msg = JSON.parse(ev.data);
  if (msg.id && pending.has(msg.id)) { pending.get(msg.id)(msg); pending.delete(msg.id); }
  if (msg.method === 'Runtime.exceptionThrown') errors.push(msg.params.exceptionDetails?.exception?.description ?? 'exception');
  if (msg.method === 'Runtime.consoleAPICalled' && msg.params.type === 'error') errors.push(msg.params.args.map((a) => a.value ?? a.description ?? '').join(' '));
};
function send(method, params = {}) {
  const id = nextId++;
  ws.send(JSON.stringify({ id, method, params }));
  return new Promise((res) => pending.set(id, res));
}
async function evalJs(expr) {
  const r = await send('Runtime.evaluate', { expression: expr, returnByValue: true, awaitPromise: true });
  return r.result?.result?.value;
}
async function key(type, k, code, keyCode) {
  await send('Input.dispatchKeyEvent', { type, key: k, code, windowsVirtualKeyCode: keyCode, nativeVirtualKeyCode: keyCode });
}

await send('Page.enable');
await send('Runtime.enable');
await send('Emulation.setDeviceMetricsOverride', { width: 1280, height: 720, deviceScaleFactor: 1, mobile: false });
await send('Page.navigate', { url: 'http://localhost:8123/?seed=7' });
await sleep(2500);
// Start the game.
await key('keyDown', 'Enter', 'Enter', 13);
await key('keyUp', 'Enter', 'Enter', 13);
await sleep(500);
// Walk right for 2s.
await key('keyDown', 'd', 'KeyD', 68);
await sleep(2000);
await key('keyUp', 'd', 'KeyD', 68);
// Gather in front (E) a few times.
for (let i = 0; i < 3; i++) {
  await key('keyDown', 'e', 'KeyE', 69);
  await key('keyUp', 'e', 'KeyE', 69);
  await sleep(300);
}
// Open craft panel, then close.
await key('keyDown', 'c', 'KeyC', 67);
await key('keyUp', 'c', 'KeyC', 67);
await sleep(600);
const shot1 = await send('Page.captureScreenshot', { format: 'jpeg', quality: 85 });
if (shot1.result?.data) writeFileSync('/tmp/play-craft.jpg', Buffer.from(shot1.result.data, 'base64'));
await key('keyDown', 'c', 'KeyC', 67);
await key('keyUp', 'c', 'KeyC', 67);
await sleep(4000);
const state = await evalJs(`(() => {
  const s = document.getElementById('status')?.textContent;
  return JSON.stringify({ status: s, shotReady: !!window.__shotReady });
})()`);
console.log('STATE', state);
console.log('ERRORS', JSON.stringify(errors.slice(0, 5)));
const shot2 = await send('Page.captureScreenshot', { format: 'jpeg', quality: 85 });
if (shot2.result?.data) writeFileSync('/tmp/play-after.jpg', Buffer.from(shot2.result.data, 'base64'));
console.log('wrote /tmp/play-craft.jpg /tmp/play-after.jpg');
ws.close();
process.exit(0);
