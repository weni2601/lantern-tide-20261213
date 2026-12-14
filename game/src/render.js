// All canvas drawing for Lantern Tide: pier, lantern light, water, fish,
// HUD, tension meter, catch card, log and shop panels.
import { SPECIES, UPGRADES } from './world.js';

export const W = 1280, H = 720;
export const WATER_Y = 430;

function rr(c, x, y, w, h, r) {
  c.beginPath();
  c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r);
  c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath();
}
function text(c, s, x, y, size, color, align = 'left', weight = 700) {
  c.fillStyle = color; c.font = `${weight} ${size}px system-ui, sans-serif`;
  c.textAlign = align; c.textBaseline = 'middle'; c.fillText(s, x, y);
}

export function drawFishShape(c, x, y, len, color, accent, flip = 1, wiggle = 0) {
  c.save(); c.translate(x, y); c.scale(flip, 1); c.rotate(wiggle);
  const h = len * 0.34;
  c.fillStyle = color;
  c.beginPath();
  c.moveTo(-len / 2, 0);
  c.quadraticCurveTo(-len * 0.1, -h, len * 0.34, -h * 0.45);
  c.quadraticCurveTo(len / 2, 0, len * 0.34, h * 0.45);
  c.quadraticCurveTo(-len * 0.1, h, -len / 2, 0);
  c.fill();
  c.fillStyle = accent;
  c.beginPath(); // tail
  c.moveTo(-len / 2, 0); c.lineTo(-len * 0.78, -h * 0.95); c.lineTo(-len * 0.72, 0);
  c.lineTo(-len * 0.78, h * 0.95); c.closePath(); c.fill();
  c.beginPath(); // dorsal fin
  c.moveTo(-len * 0.05, -h * 0.72); c.lineTo(len * 0.16, -h * 1.25); c.lineTo(len * 0.26, -h * 0.6);
  c.closePath(); c.fill();
  c.fillStyle = 'rgba(255,255,255,.55)';
  c.beginPath(); c.ellipse(len * 0.05, h * 0.28, len * 0.30, h * 0.34, 0, 0, Math.PI * 2); c.fill();
  c.fillStyle = '#10202e';
  c.beginPath(); c.arc(len * 0.34, -h * 0.16, Math.max(2, len * 0.045), 0, Math.PI * 2); c.fill();
  c.strokeStyle = accent; c.lineWidth = Math.max(1.5, len * 0.03);
  c.beginPath(); c.arc(len * 0.20, 0, h * 0.55, -1.1, 1.1); c.stroke();
  c.restore();
}

function drawSky(c, t) {
  const g = c.createLinearGradient(0, 0, 0, WATER_Y);
  g.addColorStop(0, '#0a1e38'); g.addColorStop(0.65, '#14406b'); g.addColorStop(1, '#2a6b8f');
  c.fillStyle = g; c.fillRect(0, 0, W, WATER_Y);
  // stars
  for (let i = 0; i < 90; i++) {
    const x = (i * 173) % W, y = (i * 97) % 300;
    c.fillStyle = `rgba(255,255,255,${0.25 + 0.55 * Math.abs(Math.sin(t * 0.7 + i))})`;
    c.fillRect(x, y, 2, 2);
  }
  // moon + halo
  const mg = c.createRadialGradient(1085, 105, 10, 1085, 105, 150);
  mg.addColorStop(0, 'rgba(255,244,200,.55)'); mg.addColorStop(1, 'rgba(255,244,200,0)');
  c.fillStyle = mg; c.fillRect(920, 0, 330, 280);
  c.fillStyle = '#fdf3cf'; c.beginPath(); c.arc(1085, 105, 46, 0, Math.PI * 2); c.fill();
  c.fillStyle = '#14406b'; c.beginPath(); c.arc(1062, 92, 40, 0, Math.PI * 2); c.fill();
  // distant hills + lighthouse
  c.fillStyle = '#0d2c47';
  c.beginPath(); c.moveTo(0, WATER_Y);
  for (let x = 0; x <= W; x += 80) c.lineTo(x, WATER_Y - 42 - 46 * Math.abs(Math.sin(x * 0.004 + 1.2)));
  c.lineTo(W, WATER_Y); c.closePath(); c.fill();
  c.fillStyle = '#e8eef4'; c.fillRect(1176, 300, 26, 92);
  c.fillStyle = '#e05252'; c.fillRect(1176, 322, 26, 16); c.fillRect(1176, 356, 26, 16);
  c.fillStyle = '#263238'; c.fillRect(1170, 288, 38, 14);
  const beam = c.createLinearGradient(1189, 295, 760, 250);
  beam.addColorStop(0, 'rgba(255,240,170,.35)'); beam.addColorStop(1, 'rgba(255,240,170,0)');
  c.fillStyle = beam;
  c.beginPath(); c.moveTo(1189, 288); c.lineTo(760, 215); c.lineTo(760, 300); c.closePath(); c.fill();
}

function drawWater(c, t, lampLevel) {
  const g = c.createLinearGradient(0, WATER_Y, 0, H);
  g.addColorStop(0, '#1b6f8e'); g.addColorStop(0.35, '#12506e'); g.addColorStop(1, '#082a42');
  c.fillStyle = g; c.fillRect(0, WATER_Y, W, H - WATER_Y);
  // moon glitter path
  for (let i = 0; i < 46; i++) {
    const y = WATER_Y + 12 + i * 6;
    const wob = Math.sin(t * 2 + i * 1.7) * 26;
    c.fillStyle = `rgba(255,244,200,${0.20 - i * 0.003})`;
    c.fillRect(1040 + wob - i * 1.6, y, 60 + i * 3.2, 3);
  }
  // wave strokes
  c.strokeStyle = 'rgba(180,230,255,.28)'; c.lineWidth = 2;
  for (let r = 0; r < 6; r++) {
    c.beginPath();
    for (let x = 0; x <= W; x += 24) {
      const y = WATER_Y + 26 + r * 44 + Math.sin(x * 0.02 + t * 1.6 + r * 2) * 4;
      x === 0 ? c.moveTo(x, y) : c.lineTo(x, y);
    }
    c.stroke();
  }
  // lantern glow pool near pier
  const lg = c.createRadialGradient(330, WATER_Y + 60, 10, 330, WATER_Y + 60, 330 + lampLevel * 90);
  lg.addColorStop(0, 'rgba(255,190,90,.34)'); lg.addColorStop(1, 'rgba(255,190,90,0)');
  c.fillStyle = lg; c.fillRect(0, WATER_Y, 760, H - WATER_Y);
}

function drawPier(c, t) {
  // deck
  c.fillStyle = '#5d4037'; c.fillRect(0, WATER_Y - 26, 430, 22);
  c.fillStyle = '#795548';
  for (let x = 6; x < 430; x += 44) c.fillRect(x, WATER_Y - 26, 38, 6);
  c.fillStyle = '#4e342e';
  for (const x of [40, 170, 300, 405]) c.fillRect(x, WATER_Y - 4, 18, 150);
  // crates, bucket, coiled rope
  c.fillStyle = '#8d6e63'; c.fillRect(36, WATER_Y - 78, 58, 52); c.fillRect(48, WATER_Y - 118, 44, 42);
  c.strokeStyle = '#5d4037'; c.lineWidth = 3; c.strokeRect(36, WATER_Y - 78, 58, 52);
  c.fillStyle = '#90a4ae';
  c.beginPath(); c.moveTo(118, WATER_Y - 64); c.lineTo(158, WATER_Y - 64);
  c.lineTo(152, WATER_Y - 26); c.lineTo(124, WATER_Y - 26); c.closePath(); c.fill();
  c.strokeStyle = '#d7b98a'; c.lineWidth = 5;
  c.beginPath(); c.ellipse(215, WATER_Y - 32, 30, 9, 0, 0, Math.PI * 2); c.stroke();
  c.beginPath(); c.ellipse(215, WATER_Y - 38, 22, 7, 0, 0, Math.PI * 2); c.stroke();
  // lantern post
  c.fillStyle = '#37474f'; c.fillRect(288, WATER_Y - 196, 9, 170);
  c.fillRect(288, WATER_Y - 196, 52, 8);
  const sway = Math.sin(t * 1.3) * 4;
  const lx = 338 + sway, ly = WATER_Y - 158;
  const glow = c.createRadialGradient(lx, ly, 4, lx, ly, 120);
  glow.addColorStop(0, 'rgba(255,205,110,.85)'); glow.addColorStop(1, 'rgba(255,205,110,0)');
  c.fillStyle = glow; c.fillRect(lx - 120, ly - 120, 240, 240);
  c.strokeStyle = '#263238'; c.lineWidth = 3;
  c.beginPath(); c.moveTo(338, WATER_Y - 188); c.lineTo(lx, ly - 26); c.stroke();
  c.fillStyle = '#ffca6a'; rr(c, lx - 15, ly - 24, 30, 44, 8); c.fill();
  c.strokeStyle = '#5d4037'; c.lineWidth = 3; rr(c, lx - 15, ly - 24, 30, 44, 8); c.stroke();
  c.fillStyle = '#fff3d6'; c.beginPath(); c.ellipse(lx, ly, 7, 13, 0, 0, Math.PI * 2); c.fill();
}

function drawAngler(c, t, rodTip, lean) {
  const x = 352, deckY = WATER_Y - 26;
  c.save(); c.translate(x, deckY); c.rotate(lean);
  // legs + boots
  c.strokeStyle = '#29465e'; c.lineWidth = 13; c.lineCap = 'round';
  c.beginPath(); c.moveTo(0, -62); c.lineTo(-14, -4); c.moveTo(0, -62); c.lineTo(18, -4); c.stroke();
  c.fillStyle = '#263238'; c.fillRect(-26, -10, 24, 9); c.fillRect(8, -10, 24, 9);
  // coat
  c.fillStyle = '#f2a541';
  c.beginPath(); c.moveTo(-17, -58); c.lineTo(-13, -118); c.quadraticCurveTo(0, -128, 15, -118);
  c.lineTo(19, -58); c.quadraticCurveTo(0, -48, -17, -58); c.fill();
  c.fillStyle = '#d98324'; c.fillRect(-3, -120, 6, 62);
  // head + hat
  c.fillStyle = '#f2c49b'; c.beginPath(); c.arc(2, -136, 15, 0, Math.PI * 2); c.fill();
  c.fillStyle = '#2e6f6a';
  c.beginPath(); c.ellipse(2, -146, 24, 7, 0, 0, Math.PI * 2); c.fill();
  c.beginPath(); c.arc(2, -148, 14, Math.PI, 0); c.fill();
  // arms to rod grip
  c.strokeStyle = '#f2a541'; c.lineWidth = 11;
  c.beginPath(); c.moveTo(8, -108); c.lineTo(38, -88); c.stroke();
  c.beginPath(); c.moveTo(4, -100); c.lineTo(30, -76); c.stroke();
  c.fillStyle = '#f2c49b'; c.beginPath(); c.arc(38, -88, 7, 0, Math.PI * 2); c.fill();
  c.restore();
  // rod: grip to tip with bend
  const grip = { x: x + 38, y: deckY - 88 };
  c.strokeStyle = '#6d4c41'; c.lineWidth = 5; c.lineCap = 'round';
  c.beginPath(); c.moveTo(grip.x - 26, grip.y + 16);
  c.quadraticCurveTo((grip.x + rodTip.x) / 2, Math.min(grip.y, rodTip.y) - 46, rodTip.x, rodTip.y);
  c.stroke();
  c.strokeStyle = '#90a4ae'; c.lineWidth = 3;
  c.beginPath(); c.arc(grip.x + 4, grip.y + 12, 11, 0, Math.PI * 2); c.stroke();
  return grip;
}

function drawShadows(c, shadows, t) {
  for (const s of shadows) {
    c.save(); c.globalAlpha = 0.34;
    drawFishShape(c, s.x, s.y, s.len, '#06283d', '#041c2c', s.dir, Math.sin(t * 6 + s.phase) * 0.08);
    c.restore();
  }
}

function panel(c, x, y, w, h, title) {
  c.fillStyle = 'rgba(6,26,42,.88)'; rr(c, x, y, w, h, 14); c.fill();
  c.strokeStyle = 'rgba(255,202,106,.65)'; c.lineWidth = 2; rr(c, x, y, w, h, 14); c.stroke();
  if (title) text(c, title, x + 20, y + 28, 21, '#ffca6a');
}

export function drawScene(c, s) {
  const t = s.time;
  drawSky(c, t);
  drawWater(c, t, s.upgrades.lamp ? 1 : 0);
  drawShadows(c, s.shadows, t);
  drawPier(c, t);
  const lean = s.phase === 'fight' ? 0.06 + Math.sin(t * 9) * 0.02 : s.phase === 'cast' ? -0.05 : 0;
  drawAngler(c, t, s.rodTip, lean);

  // line + bobber / hooked fish
  if (s.lineTo) {
    c.strokeStyle = 'rgba(240,248,255,.9)'; c.lineWidth = 2;
    c.beginPath(); c.moveTo(s.rodTip.x, s.rodTip.y);
    const sag = s.phase === 'fight' ? 6 : 42;
    c.quadraticCurveTo((s.rodTip.x + s.lineTo.x) / 2, Math.max(s.rodTip.y, s.lineTo.y) + sag - 60, s.lineTo.x, s.lineTo.y);
    c.stroke();
  }
  if (s.bobber) {
    const b = s.bobber, bob = Math.sin(t * 3.2) * 3;
    c.strokeStyle = 'rgba(200,235,255,.55)'; c.lineWidth = 2;
    for (let i = 0; i < 3; i++) {
      c.beginPath();
      c.ellipse(b.x, WATER_Y + 8 + bob * 0.4, 16 + i * 13 + Math.sin(t * 2.4 - i) * 3, 5 + i * 3, 0, 0, Math.PI * 2);
      c.stroke();
    }
    c.fillStyle = '#e05252'; c.beginPath(); c.arc(b.x, b.y + bob, 9, Math.PI, 0); c.fill();
    c.fillStyle = '#f5f5f5'; c.beginPath(); c.arc(b.x, b.y + bob, 9, 0, Math.PI); c.fill();
    if (s.phase === 'bite') {
      text(c, '!', b.x, b.y - 46 + Math.sin(t * 14) * 4, 44, '#ffd54f', 'center', 900);
    }
  }
  if (s.hooked) {
    const f = s.hooked;
    const splash = Math.abs(Math.sin(t * 7)) * 26;
    c.fillStyle = 'rgba(220,245,255,.85)';
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI;
      c.beginPath();
      c.arc(f.x + Math.cos(a) * (26 + splash), WATER_Y + 4 - Math.sin(a) * (14 + splash * 0.7), 3.2, 0, Math.PI * 2);
      c.fill();
    }
    drawFishShape(c, f.x, f.y, f.len, f.species.color, f.species.accent, -1, Math.sin(t * 11) * 0.35);
  }
  // particles
  for (const p of s.particles) {
    c.fillStyle = p.color; c.globalAlpha = Math.max(0, p.life);
    c.beginPath(); c.arc(p.x, p.y, p.r, 0, Math.PI * 2); c.fill();
  }
  c.globalAlpha = 1;

  drawHud(c, s);
  if (s.phase === 'aim') drawPower(c, s);
  if (s.phase === 'fight') drawTension(c, s);
  if (s.phase === 'caught' && s.lastCatch) drawCatchCard(c, s);
  if (s.phase === 'shop') drawShop(c, s);
  if (s.phase === 'dayend') drawDayEnd(c, s);
  if (s.message) {
    c.fillStyle = 'rgba(6,26,42,.82)'; rr(c, W / 2 - 330, 648, 660, 48, 12); c.fill();
    text(c, s.message, W / 2, 672, 21, '#eaf6ff', 'center');
  }
}

function drawHud(c, s) {
  panel(c, 18, 16, 430, 92);
  text(c, 'LANTERN TIDE', 38, 44, 25, '#ffca6a', 'left', 900);
  text(c, `Coins ${s.coins}   Caught ${s.caughtCount}   Best ${s.bestKg.toFixed(1)} kg`, 38, 80, 19, '#eaf6ff');
  // day clock
  panel(c, W - 300, 16, 282, 92);
  const frac = Math.max(0, s.dayLeft / s.dayLength);
  text(c, s.phase === 'dayend' ? 'Dawn — day over' : `Night left ${Math.ceil(s.dayLeft)}s`, W - 280, 44, 20, '#eaf6ff');
  c.fillStyle = '#123a56'; rr(c, W - 280, 66, 242, 16, 8); c.fill();
  c.fillStyle = frac > 0.25 ? '#4fc3f7' : '#e05252';
  if (frac > 0) { rr(c, W - 280, 66, Math.max(16, 242 * frac), 16, 8); c.fill(); }
  text(c, 'SPACE cast / hook · hold reel · B shop · L log', W / 2, 40, 17, 'rgba(234,246,255,.85)', 'center', 600);
  if (s.combo > 1) text(c, `Combo x${s.combo}`, W / 2, 74, 24, '#ffd54f', 'center', 900);
}

function drawPower(c, s) {
  const x = 470, y = 600, w = 420;
  panel(c, x - 18, y - 46, w + 36, 104);
  text(c, 'CAST POWER — release SPACE to throw', x + w / 2, y - 20, 19, '#eaf6ff', 'center');
  const g = c.createLinearGradient(x, 0, x + w, 0);
  g.addColorStop(0, '#66bb6a'); g.addColorStop(0.7, '#ffd54f'); g.addColorStop(1, '#e05252');
  c.fillStyle = '#123a56'; rr(c, x, y, w, 26, 9); c.fill();
  c.fillStyle = g; rr(c, x, y, Math.max(18, w * s.power), 26, 9); c.fill();
  text(c, 'near = common · far = rare', x + w / 2, y + 44, 16, '#b9d9ea', 'center', 600);
}

function drawTension(c, s) {
  const x = 400, y = 588, w = 520;
  panel(c, x - 18, y - 52, w + 36, 122);
  text(c, `${s.hooked.species.name} on the line! Hold to reel, ease off in red`, x + w / 2, y - 26, 19, '#eaf6ff', 'center');
  c.fillStyle = '#123a56'; rr(c, x, y, w, 30, 10); c.fill();
  const zoneW = w * (s.upgrades.rod ? 0.34 : 0.26);
  const zoneX = x + w * 0.52 - zoneW / 2;
  c.fillStyle = 'rgba(102,187,106,.85)'; rr(c, zoneX, y, zoneW, 30, 10); c.fill();
  c.fillStyle = 'rgba(224,82,82,.9)'; rr(c, x + w * 0.86, y, w * 0.14, 30, 10); c.fill();
  const mx = x + w * Math.min(1, s.tension);
  c.fillStyle = '#fff'; c.fillRect(mx - 3, y - 7, 6, 44);
  // progress to land
  c.fillStyle = '#123a56'; rr(c, x, y + 42, w, 14, 7); c.fill();
  c.fillStyle = '#4fc3f7'; rr(c, x, y + 42, Math.max(14, w * s.reelProgress), 14, 7); c.fill();
}

function drawCatchCard(c, s) {
  const f = s.lastCatch;
  panel(c, 760, 150, 440, 300, f.golden ? 'GOLDEN CATCH!' : 'CATCH COUNTED');
  drawFishShape(c, 980, 248, 190, f.species.color, f.species.accent, 1, Math.sin(s.time * 5) * 0.06);
  text(c, f.species.name, 980, 322, 30, '#ffffff', 'center', 900);
  text(c, `${f.kg.toFixed(1)} kg · worth ${f.price} coins`, 980, 358, 22, '#ffca6a', 'center');
  text(c, `Catch #${s.caughtCount} tonight · combo x${Math.max(1, s.combo)}`, 980, 392, 18, '#b9d9ea', 'center', 600);
  text(c, 'SPACE to cast again', 980, 424, 18, '#eaf6ff', 'center');
}

function drawLogRows(c, s, x, y, maxRows) {
  const rows = [...s.log].slice(-maxRows).reverse();
  if (!rows.length) { text(c, 'No fish yet tonight.', x, y + 14, 18, '#b9d9ea'); return; }
  rows.forEach((r, i) => {
    const yy = y + 16 + i * 34;
    drawFishShape(c, x + 34, yy, 56, r.species.color, r.species.accent, 1, 0);
    text(c, `${r.species.name}${r.golden ? ' ★' : ''}`, x + 78, yy, 19, '#eaf6ff');
    text(c, `${r.kg.toFixed(1)} kg · ${r.price}c`, x + 420, yy, 19, '#ffca6a', 'right');
  });
}

function drawShop(c, s) {
  panel(c, 300, 96, 680, 520, 'PIER SHOP & CATCH LOG');
  text(c, `Coins ${s.coins} · caught ${s.caughtCount} · log value ${s.logValue}c`, 332, 156, 20, '#eaf6ff');
  UPGRADES.forEach((u, i) => {
    const y = 196 + i * 66;
    const owned = s.upgrades[u.id];
    c.fillStyle = owned ? 'rgba(102,187,106,.20)' : 'rgba(79,195,247,.14)';
    rr(c, 332, y - 26, 616, 54, 10); c.fill();
    text(c, `${i + 1}. ${u.name} — ${u.desc}`, 352, y, 20, '#ffffff');
    text(c, owned ? 'OWNED' : `${u.cost}c`, 928, y, 20, owned ? '#81c784' : '#ffca6a', 'right', 900);
  });
  text(c, 'Tonight\'s log (newest first)', 332, 414, 19, '#ffca6a');
  drawLogRows(c, s, 332, 428, 4);
  text(c, '1/2/3 buy · B or SPACE back to fishing', 640, 592, 18, '#b9d9ea', 'center', 600);
}

function drawDayEnd(c, s) {
  panel(c, 340, 120, 600, 470, 'DAWN AT KITE PIER');
  text(c, `The night was worth ${s.logValue} coins`, 640, 196, 28, '#ffffff', 'center', 900);
  text(c, `${s.caughtCount} fish counted · best ${s.bestKg.toFixed(1)} kg · coins ${s.coins}`, 640, 234, 20, '#b9d9ea', 'center', 600);
  drawLogRows(c, s, 400, 262, 6);
  text(c, 'Press R to fish another night', 640, 556, 20, '#ffca6a', 'center');
}

export { SPECIES };
