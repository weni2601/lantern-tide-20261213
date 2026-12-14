// Tiny WebAudio synth: cast whoosh, plip, bite ding, reel clicks, catch chime.
let ctx = null;
function ac() {
  if (!ctx) ctx = new (window.AudioContext || window.webkitAudioContext)();
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}
function tone(freq, dur, type = 'sine', gain = 0.12, slideTo = null, delay = 0) {
  try {
    const a = ac(), t = a.currentTime + delay;
    const o = a.createOscillator(), g = a.createGain();
    o.type = type; o.frequency.setValueAtTime(freq, t);
    if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
    g.gain.setValueAtTime(gain, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g).connect(a.destination); o.start(t); o.stop(t + dur + 0.02);
  } catch (e) { /* audio is optional */ }
}
export const sfx = {
  cast()  { tone(300, 0.35, 'sine', 0.06, 900); },
  plip()  { tone(700, 0.18, 'sine', 0.14, 180); },
  bite()  { tone(1180, 0.12, 'triangle', 0.16); tone(1560, 0.16, 'triangle', 0.14, null, 0.09); },
  click() { tone(1900, 0.03, 'square', 0.03); },
  snap()  { tone(1400, 0.25, 'sawtooth', 0.10, 200); },
  coin()  { tone(1320, 0.10, 'triangle', 0.12); tone(1760, 0.18, 'triangle', 0.12, null, 0.08); },
  catch_() { [523, 659, 784, 1046].forEach((f, i) => tone(f, 0.22, 'triangle', 0.13, null, i * 0.09)); },
};
