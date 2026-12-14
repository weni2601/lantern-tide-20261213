// Lantern Tide — night fishing at Kite Pier.
// Loop: hold SPACE to charge a cast, release to throw; wait for the bite,
// tap SPACE to hook, then hold/release to reel inside the tension zone.
// Far casts reach rarer species. Sell value is tracked in the catch log;
// coins buy bait, rod and lamp upgrades in the pier shop (B).
import { drawScene, W, H, WATER_Y } from './render.js';
import { pickSpecies, fishWeight, fishPrice } from './world.js';
import { sfx } from './audio.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const params = new URLSearchParams(location.search);
const shot = params.get('shot');

const DAY = 180;
const state = {
  time: 0, phase: 'idle', power: 0, powerDir: 1,
  rodTip: { x: 560, y: 300 }, lineTo: null, bobber: null,
  shadows: [], particles: [], hooked: null, lastCatch: null,
  tension: 0.3, reelProgress: 0, biteTimer: 0, biteWindow: 0,
  coins: 40, caughtCount: 0, bestKg: 0, combo: 0, log: [], logValue: 0,
  upgrades: { bait: false, rod: false, lamp: false },
  dayLeft: DAY, dayLength: DAY, message: 'Hold SPACE to charge your cast, release to throw.',
  castDepth: 0, spaceHeld: false, clickAcc: 0,
};

function resetShadows() {
  state.shadows = Array.from({ length: 7 }, (_, i) => ({
    x: 480 + i * 115 + Math.random() * 60,
    y: WATER_Y + 70 + Math.random() * 180,
    len: 46 + Math.random() * 70,
    dir: Math.random() < 0.5 ? 1 : -1,
    speed: 14 + Math.random() * 26,
    phase: Math.random() * 9,
  }));
}
resetShadows();

function burst(x, y, color, n = 16) {
  for (let i = 0; i < n; i++) {
    state.particles.push({
      x, y, r: 2 + Math.random() * 3.4, color, life: 1,
      vx: (Math.random() - 0.5) * 190, vy: -Math.random() * 210 - 30,
    });
  }
}

function startCast() {
  state.phase = 'cast';
  state.castDepth = state.power;
  const targetX = 560 + state.power * 640;
  state.bobber = { x: 560, y: 300, tx: targetX, ty: WATER_Y + 6, t: 0 };
  state.lineTo = state.bobber;
  state.message = '';
  sfx.cast();
}

function landBobber() {
  state.phase = 'wait';
  const base = state.upgrades.bait ? 1.6 : 3.2;
  state.biteTimer = base + Math.random() * 3.4;
  state.message = 'Watch the bobber… tap SPACE the instant it dips!';
  sfx.plip();
  burst(state.bobber.x, WATER_Y + 6, '#cfeeff', 12);
}

function hookFish() {
  const depth = Math.min(1, state.castDepth + (state.upgrades.lamp ? 0.10 : 0));
  const species = pickSpecies(depth, Math.random());
  const kg = fishWeight(species, Math.random());
  const golden = Math.random() < 0.06;
  state.hooked = {
    species, kg, golden, price: fishPrice(species, kg, golden),
    x: state.bobber.x, y: WATER_Y + 26, len: 84 + kg * 9,
  };
  state.phase = 'fight';
  state.tension = 0.45; state.reelProgress = 0.08;
  state.bobber = null; state.lineTo = state.hooked;
  state.message = '';
  sfx.bite();
}

function landFish() {
  const f = state.hooked;
  state.caughtCount += 1;
  state.combo += 1;
  state.bestKg = Math.max(state.bestKg, f.kg);
  const bonus = Math.round(f.price * 0.1 * Math.min(5, state.combo - 1));
  const paid = f.price + bonus;
  state.coins += paid; state.logValue += paid;
  state.log.push({ species: f.species, kg: f.kg, price: paid, golden: f.golden });
  state.lastCatch = { ...f, price: paid };
  state.hooked = null; state.lineTo = null;
  state.phase = 'caught';
  state.message = bonus ? `Combo bonus +${bonus} coins!` : '';
  burst(980, 250, '#ffd54f', 26);
  sfx.catch_(); sfx.coin();
}

function loseFish(why) {
  state.hooked = null; state.bobber = null; state.lineTo = null;
  state.combo = 0; state.phase = 'idle';
  state.message = why;
  sfx.snap();
}

function buy(id, cost) {
  if (state.upgrades[id]) { state.message = 'Already owned.'; return; }
  if (state.coins < cost) { state.message = 'Not enough coins yet — catch more fish.'; return; }
  state.coins -= cost; state.upgrades[id] = true;
  state.message = 'Upgrade fitted. Happy fishing!';
  sfx.coin();
}

function newNight() {
  state.dayLeft = DAY; state.phase = 'idle'; state.combo = 0;
  state.message = 'A new night. Hold SPACE to charge your cast.';
}

function press() {
  if (state.phase === 'idle') { state.phase = 'aim'; state.power = 0; state.powerDir = 1; }
  else if (state.phase === 'bite') hookFish();
  else if (state.phase === 'caught') { state.phase = 'aim'; state.power = 0; state.powerDir = 1; state.message = ''; }
  else if (state.phase === 'shop') state.phase = 'idle';
}
function release() {
  if (state.phase === 'aim') startCast();
}

addEventListener('keydown', (e) => {
  if (e.repeat) return;
  if (e.code === 'Space') { e.preventDefault(); state.spaceHeld = true; press(); }
  if (e.code === 'KeyB' && ['idle', 'caught', 'shop'].includes(state.phase)) {
    state.phase = state.phase === 'shop' ? 'idle' : 'shop'; state.message = '';
  }
  if (state.phase === 'shop') {
    if (e.code === 'Digit1') buy('bait', 60);
    if (e.code === 'Digit2') buy('rod', 140);
    if (e.code === 'Digit3') buy('lamp', 220);
  }
  if (e.code === 'KeyR' && state.phase === 'dayend') newNight();
});
addEventListener('keyup', (e) => {
  if (e.code === 'Space') { state.spaceHeld = false; release(); }
});
canvas.addEventListener('pointerdown', () => { state.spaceHeld = true; press(); });
addEventListener('pointerup', () => { if (state.spaceHeld) { state.spaceHeld = false; release(); } });

function update(dt) {
  state.time += dt;
  for (const s of state.shadows) {
    s.x += s.dir * s.speed * dt;
    if (s.x > W + 90) { s.x = 440; } if (s.x < 420) { s.x = W + 60; }
  }
  for (const p of state.particles) {
    p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 520 * dt; p.life -= dt * 1.1;
  }
  state.particles = state.particles.filter(p => p.life > 0);

  if (state.phase !== 'dayend' && state.phase !== 'shop') {
    state.dayLeft -= dt;
    if (state.dayLeft <= 0) {
      state.dayLeft = 0; state.phase = 'dayend';
      state.hooked = null; state.bobber = null; state.lineTo = null; state.message = '';
    }
  }

  if (state.phase === 'aim') {
    state.power += state.powerDir * dt * 0.85;
    if (state.power > 1) { state.power = 1; state.powerDir = -1; }
    if (state.power < 0) { state.power = 0; state.powerDir = 1; }
    state.rodTip = { x: 540 + state.power * 60, y: 320 - state.power * 70 };
  } else if (state.phase === 'cast' && state.bobber) {
    const b = state.bobber; b.t += dt * 1.5;
    b.x = 560 + (b.tx - 560) * b.t;
    b.y = 300 + (b.ty - 300) * b.t - Math.sin(Math.min(1, b.t) * Math.PI) * 150;
    state.lineTo = b;
    if (b.t >= 1) { b.x = b.tx; b.y = b.ty; landBobber(); }
  } else if (state.phase === 'wait') {
    state.biteTimer -= dt;
    state.lineTo = state.bobber;
    if (state.biteTimer <= 0) {
      state.phase = 'bite'; state.biteWindow = 0.85;
      state.bobber.y = WATER_Y + 16;
      sfx.bite();
    }
  } else if (state.phase === 'bite') {
    state.biteWindow -= dt;
    if (state.biteWindow <= 0) {
      state.bobber = null; state.lineTo = null; state.combo = 0; state.phase = 'idle';
      state.message = 'Too slow — it stole the bait. Cast again.';
    }
  } else if (state.phase === 'fight' && state.hooked) {
    const f = state.hooked;
    const surge = Math.sin(state.time * 2.1) * 0.22 + Math.sin(state.time * 5.3) * 0.10;
    if (state.spaceHeld) {
      state.tension += dt * (0.34 * f.species.fight + surge);
      state.reelProgress += dt * 0.16;
      state.clickAcc += dt;
      if (state.clickAcc > 0.09) { state.clickAcc = 0; sfx.click(); }
    } else {
      state.tension -= dt * 0.42;
      state.reelProgress -= dt * 0.045;
    }
    state.tension = Math.max(0, state.tension);
    f.x += (520 - f.x) * dt * (state.spaceHeld ? 0.35 : -0.06);
    f.y = WATER_Y + 24 + Math.sin(state.time * 7) * 9;
    state.lineTo = f;
    if (state.tension >= 1) loseFish('Snap! The line broke — ease off in the red zone.');
    else if (state.reelProgress >= 1 || f.x < 500) landFish();
    else if (state.reelProgress <= -0.25) loseFish('It shook the hook and slipped away.');
  }
  if (['idle', 'caught', 'shop', 'dayend'].includes(state.phase)) {
    state.rodTip = { x: 560, y: 300 };
  }
}

// Deterministic staged scenes for screenshots: ?shot=1..4
function stageShot(n) {
  state.time = 4.2; state.dayLeft = 132;
  state.coins = 286; state.caughtCount = 6; state.bestKg = 7.4; state.combo = 3;
  state.logValue = 412;
  state.upgrades = { bait: true, rod: false, lamp: false };
  import('./world.js').then(({ SPECIES }) => {
    state.log = [
      { species: SPECIES[1], kg: 1.8, price: 18, golden: false },
      { species: SPECIES[2], kg: 3.6, price: 41, golden: false },
      { species: SPECIES[3], kg: 7.4, price: 96, golden: false },
      { species: SPECIES[4], kg: 11.2, price: 172, golden: false },
      { species: SPECIES[2], kg: 2.9, price: 85, golden: true },
    ];
    if (n === 1) {
      state.phase = 'aim'; state.power = 0.78;
      state.rodTip = { x: 587, y: 265 };
      state.message = 'Far cast: rarer water beyond the lantern light.';
    } else if (n === 2) {
      state.phase = 'fight';
      state.hooked = { species: SPECIES[4], kg: 11.2, golden: false, price: 172, x: 880, y: WATER_Y + 22, len: 185 };
      state.lineTo = state.hooked; state.tension = 0.58; state.reelProgress = 0.55;
      state.message = '';
    } else if (n === 3) {
      state.phase = 'caught'; state.caughtCount = 7;
      state.lastCatch = { species: SPECIES[3], kg: 7.4, golden: true, price: 288 };
      state.message = 'Combo bonus +26 coins!';
    } else {
      state.phase = 'shop'; state.message = '';
    }
    drawScene(ctx, state);
  });
}

if (shot) {
  stageShot(Number(shot));
} else {
  let last = performance.now();
  const frame = (now) => {
    const dt = Math.min(0.05, (now - last) / 1000); last = now;
    update(dt);
    drawScene(ctx, state);
    requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);
}
