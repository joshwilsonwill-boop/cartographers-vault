// Procedural rendering of the vault room. Every shape is drawn with canvas
// paths, gradients and shadows. No images, no fonts beyond system serif.
import { DIAL_SYMBOLS, elapsedSeconds, formatTime } from './state.js';

export const W = 1280;
export const H = 720;
export const INVENTORY_Y = 636;

const INK = '#0b1e24';
const TEAL = '#12333d';
const BRASS = '#c9973f';
const BRASS_LIGHT = '#f0c96a';
const CREAM = '#f3e5c3';

export function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

export function text(ctx, str, x, y, size, color, align = 'center', weight = '700', font = 'Georgia, serif') {
  ctx.fillStyle = color;
  ctx.font = weight + ' ' + size + 'px ' + font;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.fillText(str, x, y);
}

function grain(ctx, seed) {
  ctx.save();
  ctx.globalAlpha = 0.05;
  let n = seed;
  const rnd = () => { n = (n * 16807) % 2147483647; return n / 2147483647; };
  ctx.fillStyle = '#ffffff';
  for (let i = 0; i < 900; i++) ctx.fillRect(rnd() * W, rnd() * INVENTORY_Y, 1.4, 1.4);
  ctx.restore();
}

function drawWallsAndFloor(ctx) {
  const wall = ctx.createLinearGradient(0, 0, 0, 500);
  wall.addColorStop(0, '#0a222b');
  wall.addColorStop(0.55, TEAL);
  wall.addColorStop(1, '#0d2831');
  ctx.fillStyle = wall;
  ctx.fillRect(0, 0, W, 500);
  // Wallpaper diamonds, faint.
  ctx.save();
  ctx.strokeStyle = 'rgba(240,201,106,0.07)';
  ctx.lineWidth = 1;
  for (let x = -40; x < W + 40; x += 64) {
    for (let y = 20; y < 500; y += 64) {
      ctx.beginPath();
      ctx.moveTo(x, y - 18); ctx.lineTo(x + 18, y); ctx.lineTo(x, y + 18); ctx.lineTo(x - 18, y);
      ctx.closePath(); ctx.stroke();
    }
  }
  ctx.restore();
  // Wainscot rail.
  ctx.fillStyle = '#08181f';
  ctx.fillRect(0, 452, W, 48);
  ctx.fillStyle = BRASS;
  ctx.fillRect(0, 452, W, 3);
  for (let x = 24; x < W; x += 128) {
    ctx.strokeStyle = 'rgba(201,151,63,0.35)';
    ctx.lineWidth = 2;
    ctx.strokeRect(x, 462, 96, 30);
  }
  // Floorboards in perspective.
  const floor = ctx.createLinearGradient(0, 500, 0, INVENTORY_Y);
  floor.addColorStop(0, '#3a2417');
  floor.addColorStop(1, '#1d110a');
  ctx.fillStyle = floor;
  ctx.fillRect(0, 500, W, INVENTORY_Y - 500);
  ctx.strokeStyle = 'rgba(0,0,0,0.55)';
  ctx.lineWidth = 2;
  for (let i = -8; i <= 16; i++) {
    ctx.beginPath();
    ctx.moveTo(640 + i * 62, 500);
    ctx.lineTo(640 + i * 118, INVENTORY_Y);
    ctx.stroke();
  }
  for (let y = 516; y < INVENTORY_Y; y += 26) {
    ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke();
  }
  // Candlelight pools.
  for (const [x, y, r] of [[300, 330, 340], [980, 300, 380], [640, 120, 300]]) {
    const glow = ctx.createRadialGradient(x, y, 10, x, y, r);
    glow.addColorStop(0, 'rgba(255,190,90,0.20)');
    glow.addColorStop(1, 'rgba(255,190,90,0)');
    ctx.fillStyle = glow;
    ctx.fillRect(x - r, y - r, r * 2, r * 2);
  }
}

function drawRug(ctx, state) {
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.6)';
  ctx.shadowBlur = 18;
  ctx.shadowOffsetY = 8;
  const rugGrad = ctx.createLinearGradient(120, 520, 720, 630);
  rugGrad.addColorStop(0, '#6e1f2a');
  rugGrad.addColorStop(1, '#43121d');
  ctx.fillStyle = rugGrad;
  ctx.beginPath();
  ctx.moveTo(150, 528); ctx.lineTo(700, 528); ctx.lineTo(760, 628); ctx.lineTo(90, 628);
  ctx.closePath(); ctx.fill();
  ctx.restore();
  ctx.strokeStyle = BRASS;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(170, 540); ctx.lineTo(685, 540); ctx.lineTo(735, 618); ctx.lineTo(118, 618);
  ctx.closePath(); ctx.stroke();
  ctx.strokeStyle = 'rgba(243,229,195,0.5)';
  ctx.lineWidth = 1.5;
  for (let x = 210; x < 680; x += 58) {
    ctx.beginPath();
    ctx.moveTo(x, 560); ctx.lineTo(x + 22, 580); ctx.lineTo(x, 600); ctx.lineTo(x - 22, 580);
    ctx.closePath(); ctx.stroke();
  }
  // Fringe.
  ctx.strokeStyle = '#d9c49a';
  ctx.lineWidth = 2;
  for (let x = 96; x < 756; x += 14) {
    ctx.beginPath(); ctx.moveTo(x, 628); ctx.lineTo(x - 3, 636); ctx.stroke();
  }
  if (state.rugLifted) {
    // Lifted corner revealing the key hollow.
    ctx.fillStyle = '#120b06';
    ctx.beginPath();
    ctx.moveTo(150, 528); ctx.lineTo(300, 528); ctx.lineTo(250, 592); ctx.lineTo(128, 580);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#8c2b38';
    ctx.beginPath();
    ctx.moveTo(150, 528); ctx.lineTo(300, 528); ctx.lineTo(268, 566);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = BRASS_LIGHT; ctx.lineWidth = 2; ctx.stroke();
    if (!state.hasKey) drawKeyIcon(ctx, 205, 562, 1.15, true);
  } else {
    ctx.fillStyle = 'rgba(240,201,106,0.85)';
    ctx.beginPath();
    ctx.moveTo(150, 528); ctx.lineTo(196, 528); ctx.lineTo(158, 552);
    ctx.closePath(); ctx.fill();
  }
}

export function drawKeyIcon(ctx, x, y, scale = 1, glow = false) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.rotate(-0.5);
  if (glow) { ctx.shadowColor = BRASS_LIGHT; ctx.shadowBlur = 16; }
  ctx.strokeStyle = BRASS_LIGHT;
  ctx.lineWidth = 5;
  ctx.beginPath(); ctx.arc(-16, 0, 10, 0, Math.PI * 2); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(-6, 0); ctx.lineTo(30, 0); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(20, 0); ctx.lineTo(20, 10); ctx.moveTo(30, 0); ctx.lineTo(30, 13); ctx.stroke();
  ctx.restore();
}

export function drawNoteIcon(ctx, x, y, scale = 1) {
  ctx.save();
  ctx.translate(x, y); ctx.scale(scale, scale); ctx.rotate(-0.08);
  ctx.fillStyle = '#e8d9ae';
  ctx.beginPath();
  ctx.moveTo(-16, -20); ctx.lineTo(10, -20); ctx.lineTo(18, -8); ctx.lineTo(14, 20); ctx.lineTo(-14, 18);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = '#8a6d35'; ctx.lineWidth = 2; ctx.stroke();
  ctx.fillStyle = '#31424d';
  for (const [sx, sy] of [[-8, -10], [2, -4], [8, 6], [-4, 10]]) {
    ctx.beginPath(); ctx.arc(sx, sy, 2.4, 0, Math.PI * 2); ctx.fill();
  }
  ctx.strokeStyle = 'rgba(49,66,77,0.7)'; ctx.lineWidth = 1.4;
  ctx.beginPath(); ctx.moveTo(-8, -10); ctx.lineTo(2, -4); ctx.lineTo(8, 6); ctx.lineTo(-4, 10); ctx.stroke();
  ctx.restore();
}

export function drawCrankIcon(ctx, x, y, scale = 1, angle = 0) {
  ctx.save();
  ctx.translate(x, y); ctx.scale(scale, scale); ctx.rotate(angle);
  ctx.strokeStyle = BRASS_LIGHT;
  ctx.lineWidth = 6;
  ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(-20, 0); ctx.lineTo(6, 0); ctx.lineTo(6, -16); ctx.stroke();
  ctx.fillStyle = '#7a4a21';
  roundRect(ctx, -2, -24, 16, 10, 5); ctx.fill();
  ctx.fillStyle = BRASS;
  ctx.beginPath(); ctx.arc(-20, 0, 7, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

// Constellation star layouts. Counts are the puzzle: Moth 5, Ship 7, Crown 4.
export const CONSTELLATIONS = [
  { name: 'MOTH', stars: [[0, 0], [-26, -16], [26, -16], [-34, 14], [34, 14]] },
  { name: 'SHIP', stars: [[0, -30], [0, -8], [-30, 12], [30, 12], [-18, 26], [18, 26], [0, 26]] },
  { name: 'CROWN', stars: [[-32, 16], [-18, -18], [0, 6], [20, -20], ] },
];

export function drawConstellation(ctx, index, x, y, scale) {
  const c = CONSTELLATIONS[index];
  ctx.save();
  ctx.translate(x, y); ctx.scale(scale, scale);
  ctx.strokeStyle = 'rgba(168,216,234,0.65)';
  ctx.lineWidth = 1.6 / scale;
  ctx.beginPath();
  c.stars.forEach(([sx, sy], i) => { if (i === 0) ctx.moveTo(sx, sy); else ctx.lineTo(sx, sy); });
  ctx.stroke();
  for (const [sx, sy] of c.stars) {
    ctx.fillStyle = '#fff6d8';
    ctx.shadowColor = '#ffe9a3'; ctx.shadowBlur = 8;
    ctx.beginPath(); ctx.arc(sx, sy, 3.4, 0, Math.PI * 2); ctx.fill();
    ctx.shadowBlur = 0;
    ctx.strokeStyle = 'rgba(255,246,216,0.8)';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(sx - 7, sy); ctx.lineTo(sx + 7, sy);
    ctx.moveTo(sx, sy - 7); ctx.lineTo(sx, sy + 7);
    ctx.stroke();
  }
  ctx.restore();
}

function drawPainting(ctx) {
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.65)'; ctx.shadowBlur = 22; ctx.shadowOffsetY = 10;
  const frame = ctx.createLinearGradient(330, 96, 660, 330);
  frame.addColorStop(0, '#8a6425'); frame.addColorStop(0.5, BRASS_LIGHT); frame.addColorStop(1, '#6e4f1c');
  ctx.fillStyle = frame;
  roundRect(ctx, 322, 92, 348, 246, 10); ctx.fill();
  ctx.restore();
  const sky = ctx.createLinearGradient(0, 108, 0, 322);
  sky.addColorStop(0, '#071426'); sky.addColorStop(1, '#14324a');
  ctx.fillStyle = sky;
  ctx.fillRect(338, 108, 316, 214);
  // Background pin stars.
  let n = 12345;
  const rnd = () => { n = (n * 16807) % 2147483647; return n / 2147483647; };
  ctx.fillStyle = 'rgba(255,255,255,0.55)';
  for (let i = 0; i < 70; i++) ctx.fillRect(342 + rnd() * 308, 112 + rnd() * 170, 1.6, 1.6);
  // Moon.
  ctx.fillStyle = '#f6ead0';
  ctx.beginPath(); ctx.arc(622, 136, 15, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#0a1c33';
  ctx.beginPath(); ctx.arc(630, 130, 13, 0, Math.PI * 2); ctx.fill();
  const centers = [[408, 185], [500, 178], [592, 188]];
  centers.forEach(([x, y], i) => {
    drawConstellation(ctx, i, x, y, 0.92);
    text(ctx, CONSTELLATIONS[i].name, x, 252, 19, BRASS_LIGHT);
  });
  // Plaque under the chart: the dial order, in plain sight.
  ctx.fillStyle = '#0a1a21';
  roundRect(ctx, 386, 274, 220, 36, 6); ctx.fill();
  ctx.strokeStyle = BRASS; ctx.lineWidth = 1.5; ctx.stroke();
  text(ctx, 'SHIP  ·  CROWN  ·  MOTH', 496, 293, 17, CREAM);
  text(ctx, 'THE STAR CHART', 496, 124, 15, 'rgba(243,229,195,0.85)');
}

function drawBookshelf(ctx, state, t) {
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.6)'; ctx.shadowBlur = 18; ctx.shadowOffsetX = 8;
  ctx.fillStyle = '#241407';
  ctx.fillRect(28, 110, 168, 392);
  ctx.restore();
  ctx.strokeStyle = '#4a2c12'; ctx.lineWidth = 4; ctx.strokeRect(28, 110, 168, 392);
  const bookColors = ['#6e1f2a', '#14532d', '#1e3a5f', '#7c4a12', '#4a235a', '#0f4c4c', '#833c1d'];
  let n = 777;
  const rnd = () => { n = (n * 16807) % 2147483647; return n / 2147483647; };
  for (let shelf = 0; shelf < 3; shelf++) {
    const yBase = 216 + shelf * 104;
    let x = 40;
    while (x < 178) {
      const bw = 12 + rnd() * 10;
      const bh = 62 + rnd() * 26;
      ctx.fillStyle = bookColors[Math.floor(rnd() * bookColors.length)];
      ctx.fillRect(x, yBase - bh, bw, bh);
      ctx.fillStyle = 'rgba(240,201,106,0.75)';
      ctx.fillRect(x + 2, yBase - bh + 8, bw - 4, 3);
      x += bw + 3;
    }
    ctx.fillStyle = '#3a2110';
    ctx.fillRect(32, yBase, 160, 8);
  }
  // Orrery on the bottom shelf: the crank socket.
  const ox = 112, oy = 458;
  ctx.strokeStyle = BRASS; ctx.lineWidth = 3;
  for (const r of [16, 27, 38]) { ctx.beginPath(); ctx.arc(ox, oy - 18, r, 0, Math.PI * 2); ctx.stroke(); }
  ctx.fillStyle = BRASS_LIGHT;
  ctx.beginPath(); ctx.arc(ox, oy - 18, 8, 0, Math.PI * 2); ctx.fill();
  const spin = state.crankInstalled ? t * 0.0012 : 0.6;
  for (const [r, a, col] of [[16, spin, '#7fd4c1'], [27, spin * 0.7 + 2, '#e8a13a'], [38, spin * 0.45 + 4, '#c65b6e']]) {
    ctx.fillStyle = col;
    ctx.beginPath();
    ctx.arc(ox + Math.cos(a) * r, oy - 18 + Math.sin(a) * r * 0.42, 5.5, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = '#160c04';
  ctx.beginPath(); ctx.arc(ox + 58, oy - 6, 11, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = state.crankInstalled ? '#7fd4c1' : BRASS_LIGHT;
  ctx.lineWidth = 3; ctx.stroke();
  if (state.crankInstalled) drawCrankIcon(ctx, ox + 66, oy - 6, 0.85, state.crankTurns * 0.9);
  text(ctx, state.crankInstalled ? 'CRANK FITTED' : 'ORRERY', ox, 494, 13, 'rgba(243,229,195,0.8)');
}

function drawDesk(ctx, state, t) {
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.65)'; ctx.shadowBlur = 20; ctx.shadowOffsetY = 10;
  const wood = ctx.createLinearGradient(210, 360, 210, 520);
  wood.addColorStop(0, '#4a2c12'); wood.addColorStop(1, '#241407');
  ctx.fillStyle = wood;
  ctx.fillRect(214, 392, 300, 118);
  ctx.restore();
  ctx.fillStyle = '#5d3a18';
  ctx.fillRect(200, 378, 328, 18);
  ctx.strokeStyle = BRASS; ctx.lineWidth = 2;
  ctx.strokeRect(200, 378, 328, 18);
  // Drawer face.
  const open = state.drawerOpen;
  ctx.fillStyle = open ? '#120b04' : '#3a2110';
  roundRect(ctx, 238, 416, 252, 62, 6); ctx.fill();
  ctx.strokeStyle = open ? '#7fd4c1' : BRASS; ctx.lineWidth = 3; ctx.stroke();
  if (open) {
    ctx.fillStyle = '#2a1a0c';
    ctx.fillRect(246, 424, 236, 38);
    ctx.strokeStyle = 'rgba(201,151,63,0.4)'; ctx.lineWidth = 1.5;
    for (let px = 286; px < 482; px += 40) { ctx.beginPath(); ctx.moveTo(px, 424); ctx.lineTo(px, 462); ctx.stroke(); }
    ctx.fillStyle = '#5d3a18';
    ctx.fillRect(238, 462, 252, 16);
    if (!state.hasNote) drawNoteIcon(ctx, 320, 446, 0.95);
    if (!state.hasCrank) drawCrankIcon(ctx, 420, 446, 1.05);
    text(ctx, 'DRAWER OPEN', 364, 402, 14, '#7fd4c1');
  } else {
    ctx.fillStyle = BRASS;
    ctx.beginPath(); ctx.arc(364, 447, 13, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = INK;
    ctx.beginPath(); ctx.arc(364, 443, 4.5, 0, Math.PI * 2); ctx.fill();
    ctx.fillRect(361.5, 443, 5, 10);
    text(ctx, 'LOCKED DRAWER', 364, 402, 14, 'rgba(243,229,195,0.85)');
  }
  // Legs.
  ctx.fillStyle = '#1a0e04';
  ctx.fillRect(226, 510, 16, 26); ctx.fillRect(486, 510, 16, 26);
  // Candle with flicker.
  const flick = Math.sin(t * 0.011) * 2 + Math.sin(t * 0.023) * 1.4;
  ctx.fillStyle = '#e8dcc0';
  ctx.fillRect(248, 338, 14, 40);
  ctx.fillStyle = BRASS;
  ctx.fillRect(240, 374, 30, 6);
  const flame = ctx.createRadialGradient(255 + flick, 324, 2, 255 + flick, 324, 26);
  flame.addColorStop(0, 'rgba(255,230,160,0.95)');
  flame.addColorStop(0.4, 'rgba(255,170,60,0.55)');
  flame.addColorStop(1, 'rgba(255,140,40,0)');
  ctx.fillStyle = flame;
  ctx.beginPath(); ctx.arc(255 + flick, 324, 26, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#fff3c4';
  ctx.beginPath();
  ctx.ellipse(255 + flick, 326, 5, 11 + flick, 0, 0, Math.PI * 2);
  ctx.fill();
  // Globe and stacked books on the desk.
  ctx.fillStyle = '#14586b';
  ctx.beginPath(); ctx.arc(452, 344, 30, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = BRASS; ctx.lineWidth = 2.5;
  ctx.beginPath(); ctx.ellipse(452, 344, 30, 12, -0.4, 0, Math.PI * 2); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(452, 374); ctx.lineTo(452, 380); ctx.stroke();
  ctx.fillStyle = '#6e1f2a'; ctx.fillRect(296, 362, 74, 14);
  ctx.fillStyle = '#14532d'; ctx.fillRect(304, 348, 60, 14);
  ctx.fillStyle = 'rgba(240,201,106,0.8)';
  ctx.fillRect(300, 367, 66, 3); ctx.fillRect(308, 353, 52, 3);
}

function drawClock(ctx) {
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.6)'; ctx.shadowBlur = 16; ctx.shadowOffsetY = 6;
  ctx.fillStyle = '#241407';
  ctx.beginPath(); ctx.arc(724, 168, 56, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
  ctx.strokeStyle = BRASS; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.arc(724, 168, 56, 0, Math.PI * 2); ctx.stroke();
  ctx.fillStyle = '#efe3c2';
  ctx.beginPath(); ctx.arc(724, 168, 46, 0, Math.PI * 2); ctx.fill();
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    ctx.strokeStyle = INK; ctx.lineWidth = i % 3 === 0 ? 4 : 2;
    ctx.beginPath();
    ctx.moveTo(724 + Math.sin(a) * 36, 168 - Math.cos(a) * 36);
    ctx.lineTo(724 + Math.sin(a) * 43, 168 - Math.cos(a) * 43);
    ctx.stroke();
  }
  // Stopped at dawn, 6:00. The note's last word is dawn.
  ctx.strokeStyle = INK; ctx.lineCap = 'round';
  ctx.lineWidth = 6;
  ctx.beginPath(); ctx.moveTo(724, 168); ctx.lineTo(724, 196); ctx.stroke();
  ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(724, 168); ctx.lineTo(724, 130); ctx.stroke();
  ctx.fillStyle = BRASS;
  ctx.beginPath(); ctx.arc(724, 168, 6, 0, Math.PI * 2); ctx.fill();
  text(ctx, 'DAWN · 6:00', 724, 240, 13, 'rgba(243,229,195,0.8)');
}

function drawPlant(ctx, t) {
  ctx.fillStyle = '#5d2f1a';
  ctx.beginPath();
  ctx.moveTo(612, 470); ctx.lineTo(668, 470); ctx.lineTo(656, 528); ctx.lineTo(624, 528);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = BRASS; ctx.lineWidth = 2; ctx.stroke();
  const sway = Math.sin(t * 0.0009) * 3;
  for (let i = 0; i < 9; i++) {
    const a = -Math.PI / 2 + (i - 4) * 0.32;
    const len = 74 + (i % 3) * 22;
    const tipX = 640 + Math.cos(a) * len + sway;
    const tipY = 472 + Math.sin(a) * len;
    ctx.strokeStyle = i % 2 ? '#1d6b4a' : '#2a8a5f';
    ctx.lineWidth = 7; ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(640, 472);
    ctx.quadraticCurveTo(640 + Math.cos(a) * len * 0.5, 472 + Math.sin(a) * len * 0.7, tipX, tipY);
    ctx.stroke();
  }
}

export function drawSymbol(ctx, name, x, y, size, color) {
  ctx.save();
  ctx.translate(x, y);
  ctx.strokeStyle = color; ctx.fillStyle = color;
  ctx.lineWidth = Math.max(2, size * 0.09);
  ctx.lineCap = 'round';
  const s = size;
  if (name === 'Moth') {
    ctx.beginPath(); ctx.ellipse(-s * 0.42, -s * 0.1, s * 0.42, s * 0.26, -0.6, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.ellipse(s * 0.42, -s * 0.1, s * 0.42, s * 0.26, 0.6, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(0, -s * 0.5); ctx.lineTo(0, s * 0.55); ctx.stroke();
  } else if (name === 'Ship') {
    ctx.beginPath();
    ctx.moveTo(-s * 0.7, s * 0.3); ctx.lineTo(s * 0.7, s * 0.3); ctx.lineTo(s * 0.42, s * 0.62); ctx.lineTo(-s * 0.42, s * 0.62);
    ctx.closePath(); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(0, s * 0.3); ctx.lineTo(0, -s * 0.62); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(0, -s * 0.62); ctx.lineTo(s * 0.48, -s * 0.05); ctx.lineTo(0, -s * 0.05); ctx.closePath(); ctx.stroke();
  } else if (name === 'Crown') {
    ctx.beginPath();
    ctx.moveTo(-s * 0.65, s * 0.5); ctx.lineTo(-s * 0.55, -s * 0.35); ctx.lineTo(-s * 0.18, s * 0.05);
    ctx.lineTo(0, -s * 0.55); ctx.lineTo(s * 0.2, s * 0.05); ctx.lineTo(s * 0.55, -s * 0.35); ctx.lineTo(s * 0.65, s * 0.5);
    ctx.closePath(); ctx.stroke();
  } else if (name === 'Moon') {
    ctx.beginPath(); ctx.arc(0, 0, s * 0.55, Math.PI * 0.35, Math.PI * 1.65); ctx.stroke();
    ctx.beginPath(); ctx.arc(s * 0.28, 0, s * 0.44, Math.PI * 1.55, Math.PI * 0.45, true); ctx.stroke();
  } else if (name === 'Sun') {
    ctx.beginPath(); ctx.arc(0, 0, s * 0.34, 0, Math.PI * 2); ctx.stroke();
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      ctx.beginPath();
      ctx.moveTo(Math.cos(a) * s * 0.48, Math.sin(a) * s * 0.48);
      ctx.lineTo(Math.cos(a) * s * 0.72, Math.sin(a) * s * 0.72);
      ctx.stroke();
    }
  } else if (name === 'Star') {
    ctx.beginPath();
    for (let i = 0; i < 10; i++) {
      const a = -Math.PI / 2 + (i * Math.PI) / 5;
      const r = i % 2 === 0 ? s * 0.68 : s * 0.3;
      const px = Math.cos(a) * r, py = Math.sin(a) * r;
      if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
    }
    ctx.closePath(); ctx.stroke();
  } else if (name === 'Key') {
    ctx.beginPath(); ctx.arc(-s * 0.35, 0, s * 0.28, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-s * 0.07, 0); ctx.lineTo(s * 0.65, 0); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(s * 0.4, 0); ctx.lineTo(s * 0.4, s * 0.3); ctx.moveTo(s * 0.65, 0); ctx.lineTo(s * 0.65, s * 0.38); ctx.stroke();
  } else { // Comet
    ctx.beginPath(); ctx.arc(s * 0.3, -s * 0.3, s * 0.24, 0, Math.PI * 2); ctx.fill();
    for (const off of [-0.18, 0, 0.18]) {
      ctx.beginPath();
      ctx.moveTo(s * 0.18, -s * 0.18 + off * s);
      ctx.lineTo(-s * 0.65, s * 0.55 + off * s);
      ctx.stroke();
    }
  }
  ctx.restore();
}

function boltBar(ctx, x, y, done, label) {
  ctx.save();
  const slide = done ? -26 : 0;
  ctx.fillStyle = done ? '#1d6b4a' : '#3d4750';
  roundRect(ctx, x + slide, y, 150, 26, 8); ctx.fill();
  ctx.strokeStyle = done ? '#7fd4c1' : BRASS; ctx.lineWidth = 2.5; ctx.stroke();
  ctx.fillStyle = 'rgba(255,255,255,0.18)';
  ctx.fillRect(x + slide + 8, y + 4, 134, 5);
  text(ctx, done ? 'OPEN' : label, x + slide + 75, y + 14, 15, done ? '#d8fff2' : CREAM);
  ctx.restore();
}

function drawVault(ctx, state, t) {
  const x = 792, y = 78, w = 428, h = 544;
  // Stone arch surround.
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.7)'; ctx.shadowBlur = 28; ctx.shadowOffsetX = -10;
  const stone = ctx.createLinearGradient(x, y, x + w, y + h);
  stone.addColorStop(0, '#2b3a42'); stone.addColorStop(1, '#141f26');
  ctx.fillStyle = stone;
  ctx.beginPath();
  ctx.moveTo(x - 18, y + h);
  ctx.lineTo(x - 18, y + 150);
  ctx.quadraticCurveTo(x - 18, y - 18, x + w / 2, y - 18);
  ctx.quadraticCurveTo(x + w + 18, y - 18, x + w + 18, y + 150);
  ctx.lineTo(x + w + 18, y + h);
  ctx.closePath(); ctx.fill();
  ctx.restore();
  ctx.strokeStyle = 'rgba(201,151,63,0.5)'; ctx.lineWidth = 3; ctx.stroke();

  // Light spilling from behind the door as it opens.
  if (state.doorOpen > 0.02) {
    const spill = ctx.createLinearGradient(x, 0, x + w, 0);
    spill.addColorStop(0, 'rgba(255,224,150,' + (0.95 * state.doorOpen) + ')');
    spill.addColorStop(1, 'rgba(255,180,80,' + (0.55 * state.doorOpen) + ')');
    ctx.fillStyle = spill;
    ctx.beginPath();
    ctx.moveTo(x, y + h); ctx.lineTo(x, y + 150);
    ctx.quadraticCurveTo(x, y, x + w / 2, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + 150);
    ctx.lineTo(x + w, y + h);
    ctx.closePath(); ctx.fill();
    // Floor light wedge.
    ctx.fillStyle = 'rgba(255,205,110,' + (0.28 * state.doorOpen) + ')';
    ctx.beginPath();
    ctx.moveTo(x + 20, y + h); ctx.lineTo(x + w - 20, y + h);
    ctx.lineTo(x + w + 60, INVENTORY_Y); ctx.lineTo(x - 160, INVENTORY_Y);
    ctx.closePath(); ctx.fill();
    text(ctx, 'DAYLIGHT', x + w / 2, y + 250, 30, 'rgba(90,55,10,0.75)');
  }

  // The door itself, swinging toward the viewer on its right hinge.
  const squeeze = 1 - state.doorOpen * 0.66;
  ctx.save();
  ctx.translate(x + w, 0);
  ctx.scale(squeeze, 1);
  ctx.translate(-(x + w), 0);
  const door = ctx.createLinearGradient(x, y, x + w, y + h);
  door.addColorStop(0, '#175263');
  door.addColorStop(0.5, '#0f3d4a');
  door.addColorStop(1, '#082630');
  ctx.fillStyle = door;
  ctx.beginPath();
  ctx.moveTo(x, y + h); ctx.lineTo(x, y + 150);
  ctx.quadraticCurveTo(x, y, x + w / 2, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + 150);
  ctx.lineTo(x + w, y + h);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = BRASS; ctx.lineWidth = 5; ctx.stroke();
  // Rivets around the rim.
  ctx.fillStyle = BRASS_LIGHT;
  for (let i = 0; i < 14; i++) {
    const ry = y + 170 + i * 28;
    if (ry > y + h - 16) break;
    ctx.beginPath(); ctx.arc(x + 20, ry, 5, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(x + w - 20, ry, 5, 0, Math.PI * 2); ctx.fill();
  }
  for (let i = 0; i < 9; i++) {
    const a = Math.PI + (i / 8) * Math.PI;
    ctx.beginPath();
    ctx.arc(x + w / 2 + Math.cos(a) * (w / 2 - 22), y + 150 + Math.sin(a) * 128, 5, 0, Math.PI * 2);
    ctx.fill();
  }
  text(ctx, 'THE VAULT', x + w / 2, y + 64, 34, BRASS_LIGHT);
  text(ctx, 'THREE LOCKS · ONE DOOR', x + w / 2, y + 96, 15, 'rgba(243,229,195,0.85)');

  // Lock 1: keypad plate, left.
  ctx.fillStyle = '#0a1a21';
  roundRect(ctx, x + 34, 216, 104, 150, 12); ctx.fill();
  ctx.strokeStyle = state.bolt1 ? '#7fd4c1' : BRASS; ctx.lineWidth = 3; ctx.stroke();
  text(ctx, 'KEYPAD', x + 86, 236, 16, CREAM);
  for (let r = 0; r < 3; r++) {
    for (let c = 0; c < 3; c++) {
      const bx = x + 52 + c * 34, by = 262 + r * 34;
      ctx.fillStyle = '#1c3038';
      roundRect(ctx, bx - 13, by - 13, 26, 26, 6); ctx.fill();
      ctx.strokeStyle = 'rgba(240,201,106,0.7)'; ctx.lineWidth = 1.5; ctx.stroke();
      text(ctx, String(r * 3 + c + 1), bx, by + 1, 16, BRASS_LIGHT);
    }
  }
  text(ctx, state.bolt1 ? 'ACCEPTED' : '3 DIGITS', x + 86, 352, 13, state.bolt1 ? '#7fd4c1' : 'rgba(243,229,195,0.75)');

  // Lock 2: three dial rings, center.
  text(ctx, 'DIAL RINGS', x + 278, 216, 16, CREAM);
  state.dials.forEach((dial, i) => {
    const cx = x + 196 + i * 82, cy = 292;
    const ring = ctx.createRadialGradient(cx - 12, cy - 12, 8, cx, cy, 42);
    ring.addColorStop(0, '#e9c46a'); ring.addColorStop(1, '#7c5a1e');
    ctx.fillStyle = ring;
    ctx.beginPath(); ctx.arc(cx, cy, 40, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#0a1a21';
    ctx.beginPath(); ctx.arc(cx, cy, 30, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = state.bolt2 ? '#7fd4c1' : BRASS_LIGHT; ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.arc(cx, cy, 30, 0, Math.PI * 2); ctx.stroke();
    // Ticks.
    ctx.strokeStyle = 'rgba(240,201,106,0.8)'; ctx.lineWidth = 2;
    for (let k = 0; k < 6; k++) {
      const a = (k / 6) * Math.PI * 2 - Math.PI / 2;
      ctx.beginPath();
      ctx.moveTo(cx + Math.cos(a) * 33, cy + Math.sin(a) * 33);
      ctx.lineTo(cx + Math.cos(a) * 38, cy + Math.sin(a) * 38);
      ctx.stroke();
    }
    drawSymbol(ctx, DIAL_SYMBOLS[dial], cx, cy, 30, state.bolt2 ? '#7fd4c1' : BRASS_LIGHT);
    // Marker triangle at top.
    ctx.fillStyle = '#e4572e';
    ctx.beginPath();
    ctx.moveTo(cx - 8, cy - 52); ctx.lineTo(cx + 8, cy - 52); ctx.lineTo(cx, cy - 40);
    ctx.closePath(); ctx.fill();
    text(ctx, DIAL_SYMBOLS[dial].toUpperCase(), cx, cy + 56, 14, CREAM);
  });

  // Bolts.
  boltBar(ctx, x + 40, 392, state.bolt1, 'BOLT I');
  boltBar(ctx, x + 238, 392, state.bolt2, 'BOLT II');

  // Lock 3: brass studs.
  text(ctx, 'BRASS STUDS', x + w / 2, 452, 16, CREAM);
  ['Moon', 'Star', 'Sun'].forEach((name, i) => {
    const cx = x + 128 + i * 86, cy = 498;
    const pressed = state.studsPressed.includes(name) || state.bolt3;
    const g = ctx.createRadialGradient(cx - 10, cy - 12, 6, cx, cy, 36);
    g.addColorStop(0, pressed ? '#a7e8d4' : '#f0c96a');
    g.addColorStop(1, pressed ? '#1d6b4a' : '#7c5a1e');
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.arc(cx, cy, 34, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = pressed ? '#7fd4c1' : '#5d4310'; ctx.lineWidth = 3; ctx.stroke();
    drawSymbol(ctx, name, cx, cy, 30, pressed ? '#08301f' : '#3a2a08');
    text(ctx, name.toUpperCase(), cx, cy + 50, 15, CREAM);
  });
  boltBar(ctx, x + 139, 562, state.bolt3, 'BOLT III');
  ctx.restore();
}

function drawDust(ctx, t) {
  ctx.save();
  ctx.fillStyle = 'rgba(255,235,190,0.5)';
  for (let i = 0; i < 42; i++) {
    const x = (i * 173 + Math.sin(t * 0.0004 + i) * 26 + 1280) % 1280;
    const y = (i * 97 + t * 0.008 * (1 + (i % 3))) % 620;
    ctx.globalAlpha = 0.12 + (i % 4) * 0.06;
    ctx.beginPath(); ctx.arc(x, y, 1.6, 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();
}

function drawHud(ctx, state) {
  // Title block, top left.
  ctx.fillStyle = 'rgba(5,18,23,0.82)';
  roundRect(ctx, 18, 14, 470, 76, 12); ctx.fill();
  ctx.strokeStyle = 'rgba(201,151,63,0.8)'; ctx.lineWidth = 2; ctx.stroke();
  text(ctx, "THE CARTOGRAPHER'S VAULT", 36, 40, 27, BRASS_LIGHT, 'left');
  text(ctx, 'One room. Three locks. Get out.', 36, 70, 17, CREAM, 'left', '400', 'Verdana, sans-serif');
  // Timer and clicks, top right of the room area.
  ctx.fillStyle = 'rgba(5,18,23,0.82)';
  roundRect(ctx, 560, 14, 196, 52, 10); ctx.fill();
  ctx.strokeStyle = 'rgba(201,151,63,0.8)'; ctx.lineWidth = 2; ctx.stroke();
  text(ctx, 'TIME ' + formatTime(elapsedSeconds(state)), 658, 32, 19, CREAM);
  text(ctx, 'CLICKS ' + state.clicks, 658, 54, 14, 'rgba(243,229,195,0.8)');
  // Objective toast along the floor line.
  ctx.fillStyle = 'rgba(5,18,23,0.88)';
  roundRect(ctx, 196, 596, 888, 34, 17); ctx.fill();
  ctx.strokeStyle = 'rgba(201,151,63,0.65)'; ctx.lineWidth = 1.5; ctx.stroke();
  text(ctx, state.message, 640, 614, 18, CREAM, 'center', '600', 'Verdana, sans-serif');
  if (state.hintReady && !state.won) {
    ctx.fillStyle = '#7c4a12';
    roundRect(ctx, 1128, 14, 134, 46, 10); ctx.fill();
    ctx.strokeStyle = BRASS_LIGHT; ctx.lineWidth = 2; ctx.stroke();
    text(ctx, 'HINT  (H)', 1195, 38, 19, '#fff3c4');
  }
}

export function drawRoom(ctx, state, t) {
  const shake = performance.now() < state.shakeUntil ? Math.sin(t * 0.09) * 5 : 0;
  ctx.save();
  ctx.translate(shake, 0);
  drawWallsAndFloor(ctx);
  drawBookshelf(ctx, state, t);
  drawPainting(ctx);
  drawClock(ctx);
  drawPlant(ctx, t);
  drawDesk(ctx, state, t);
  drawRug(ctx, state);
  drawVault(ctx, state, t);
  drawDust(ctx, t);
  grain(ctx, 4242);
  // Vignette.
  const vig = ctx.createRadialGradient(640, 330, 320, 640, 330, 820);
  vig.addColorStop(0, 'rgba(0,0,0,0)');
  vig.addColorStop(1, 'rgba(0,0,0,0.52)');
  ctx.fillStyle = vig;
  ctx.fillRect(0, 0, W, INVENTORY_Y);
  if (performance.now() < state.flashUntil) {
    ctx.fillStyle = 'rgba(200,40,40,0.16)';
    ctx.fillRect(0, 0, W, INVENTORY_Y);
  }
  drawHud(ctx, state);
  ctx.restore();
}
