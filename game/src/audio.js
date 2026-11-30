// Emberfall — sound: tiny WebAudio blips, no audio files.
// One file, one job: a gather thunk, a hit thud, a craft chime and a
// quest fanfare, all synthesized so the game ships no sound assets.

export function createAudio() {
  let ctx = null;
  function ensure() {
    if (!ctx) {
      try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch { ctx = null; }
    }
    return ctx;
  }
  function blip(freq, dur, type, vol) {
    const c = ensure();
    if (!c) return;
    const o = c.createOscillator();
    const g = c.createGain();
    o.type = type || 'sine';
    o.frequency.value = freq;
    g.gain.setValueAtTime(vol || 0.08, c.currentTime);
    g.gain.exponentialRampToValueAtTime(0.001, c.currentTime + dur);
    o.connect(g).connect(c.destination);
    o.start();
    o.stop(c.currentTime + dur);
  }
  return {
    gather() { blip(520, 0.08, 'triangle', 0.06); },
    chop() { blip(180, 0.07, 'square', 0.05); },
    hit() { blip(110, 0.12, 'sawtooth', 0.09); },
    craft() { blip(660, 0.1, 'sine', 0.07); setTimeout(() => blip(880, 0.14, 'sine', 0.07), 90); },
    quest() { [523, 659, 784].forEach((f, i) => setTimeout(() => blip(f, 0.18, 'triangle', 0.08), i * 110)); },
    hurt() { blip(90, 0.2, 'sawtooth', 0.1); },
    night() { blip(220, 0.4, 'sine', 0.05); setTimeout(() => blip(165, 0.5, 'sine', 0.05), 200); },
  };
}
