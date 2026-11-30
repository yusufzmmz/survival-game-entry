// Take one staged Emberfall screenshot via CDP.
// Usage: node shot.mjs <url> <out.jpg> [waitMs]
// Waits for window.__shotReady, then captures a JPEG at 1280x720.
import { writeFileSync } from 'node:fs';

const [url, out] = [process.argv[2], process.argv[3]];
const waitMs = Number(process.argv[4] ?? 8000);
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
const consoleErrors = [];
ws.onmessage = (ev) => {
  const msg = JSON.parse(ev.data);
  if (msg.id && pending.has(msg.id)) { pending.get(msg.id)(msg); pending.delete(msg.id); }
  if (msg.method === 'Runtime.exceptionThrown') {
    consoleErrors.push(msg.params.exceptionDetails?.exception?.description ?? JSON.stringify(msg.params.exceptionDetails).slice(0, 300));
  }
  if (msg.method === 'Runtime.consoleAPICalled' && msg.params.type === 'error') {
    consoleErrors.push(msg.params.args.map((a) => a.value ?? a.description ?? '').join(' ').slice(0, 300));
  }
};
function send(method, params = {}) {
  const id = nextId++;
  ws.send(JSON.stringify({ id, method, params }));
  return new Promise((res) => pending.set(id, res));
}
async function evalJs(expr) {
  const r = await send('Runtime.evaluate', { expression: expr, returnByValue: true });
  return r.result?.result?.value;
}

await send('Page.enable');
await send('Runtime.enable');
await send('Emulation.setDeviceMetricsOverride', { width: 1280, height: 720, deviceScaleFactor: 1, mobile: false });
await send('Page.navigate', { url });
// Wait for the staged scene to signal readiness (up to waitMs).
const t0 = Date.now();
let ready = false;
while (Date.now() - t0 < waitMs) {
  await sleep(250);
  ready = await evalJs('window.__shotReady === true');
  if (ready) break;
}
console.log('shotReady:', ready);
const shot = await send('Page.captureScreenshot', { format: 'jpeg', quality: 88 });
if (shot.result?.data) writeFileSync(out, Buffer.from(shot.result.data, 'base64'));
console.log('wrote', out);
if (consoleErrors.length) console.log('JS-ERRORS:', JSON.stringify(consoleErrors.slice(0, 5)));
ws.close();
process.exit(0);
