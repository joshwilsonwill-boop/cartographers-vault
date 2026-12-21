// Close-up panels: keypad, torn note, dial rings, painting, hint, win.
// Panels dim the room but keep the inventory bar visible underneath.
import { roundRect, text, drawConstellation, drawSymbol, CONSTELLATIONS } from './room-render.js';
import { DIAL_SYMBOLS, elapsedSeconds, formatTime } from './state.js';

const BRASS = '#c9973f';
const BRASS_LIGHT = '#f0c96a';
const CREAM = '#f3e5c3';

function panelShell(ctx, x, y, w, h, title) {
  ctx.fillStyle = 'rgba(3,10,14,0.68)';
  ctx.fillRect(0, 0, 1280, 636);
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.8)';
  ctx.shadowBlur = 34;
  ctx.shadowOffsetY = 14;
  const body = ctx.createLinearGradient(x, y, x, y + h);
  body.addColorStop(0, '#173843');
  body.addColorStop(1, '#0a2029');
  ctx.fillStyle = body;
  roundRect(ctx, x, y, w, h, 18); ctx.fill();
  ctx.restore();
  ctx.strokeStyle = BRASS; ctx.lineWidth = 3;
  roundRect(ctx, x, y, w, h, 18); ctx.stroke();
  text(ctx, title, x + w / 2, y + 38, 30, BRASS_LIGHT);
  // Close button.
  ctx.fillStyle = '#6e1f2a';
  ctx.beginPath(); ctx.arc(x + w - 30, y + 30, 17, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = CREAM; ctx.lineWidth = 2.5; ctx.stroke();
  text(ctx, '×', x + w - 30, y + 31, 24, '#ffffff');
  return { x, y, w, h, close: { x: x + w - 30, y: y + 30, r: 20 } };
}

export const KEYPAD_RECT = { x: 430, y: 78, w: 420, h: 500 };
export function keypadButton(index) {
  const col = index % 3;
  const row = Math.floor(index / 3);
  return { x: 500 + col * 104, y: 256 + row * 76, w: 88, h: 62 };
}

function drawKeypad(ctx, state) {
  const p = panelShell(ctx, KEYPAD_RECT.x, KEYPAD_RECT.y, KEYPAD_RECT.w, KEYPAD_RECT.h, 'VAULT KEYPAD');
  text(ctx, 'Three digits. Count the stars.', 640, 144, 19, CREAM, 'center', '400', 'Verdana, sans-serif');
  // Display.
  ctx.fillStyle = '#04120e';
  roundRect(ctx, 500, 162, 280, 76, 12); ctx.fill();
  ctx.strokeStyle = state.bolt1 ? '#7fd4c1' : BRASS; ctx.lineWidth = 3; ctx.stroke();
  const shown = (state.keypadEntry + '___').slice(0, 3).split('').join(' ');
  text(ctx, shown, 640, 202, 54, state.bolt1 ? '#7fd4c1' : '#ffe9a3', 'center', '700', 'Verdana, sans-serif');
  const labels = ['1', '2', '3', '4', '5', '6', '7', '8', '9', 'C', '0', 'OK'];
  labels.forEach((label, i) => {
    const b = keypadButton(i);
    const isOk = label === 'OK';
    ctx.fillStyle = isOk ? '#1d6b4a' : '#1c3038';
    roundRect(ctx, b.x, b.y, b.w, b.h, 12); ctx.fill();
    ctx.strokeStyle = isOk ? '#7fd4c1' : BRASS; ctx.lineWidth = 2.5; ctx.stroke();
    text(ctx, label, b.x + b.w / 2, b.y + b.h / 2 + 1, 34, isOk ? '#d8fff2' : BRASS_LIGHT, 'center', '700', 'Verdana, sans-serif');
  });
  text(ctx, state.bolt1 ? 'Bolt I is open.' : 'Keyboard digits work too.', 640, 560, 17, 'rgba(243,229,195,0.8)', 'center', '400', 'Verdana, sans-serif');
  return p;
}

function drawNote(ctx) {
  const p = panelShell(ctx, 330, 92, 620, 470, 'TORN STAR NOTE');
  ctx.save();
  ctx.translate(640, 340); ctx.rotate(-0.015);
  ctx.fillStyle = '#e8d9ae';
  roundRect(ctx, -252, -168, 504, 336, 6); ctx.fill();
  ctx.strokeStyle = '#8a6d35'; ctx.lineWidth = 3; ctx.stroke();
  ctx.fillStyle = 'rgba(138,109,53,0.16)';
  ctx.beginPath(); ctx.arc(190, -110, 58, 0, Math.PI * 2); ctx.fill();
  text(ctx, 'For whoever locks the vault after me:', 0, -126, 22, '#31424d', 'center', '700', 'Georgia, serif');
  text(ctx, 'Read the chart in my order.', 0, -88, 21, '#31424d', 'center', '400', 'Georgia, serif');
  text(ctx, 'First the MOTH, then the SHIP,', 0, -52, 24, '#6e1f2a');
  text(ctx, 'last the CROWN.', 0, -18, 24, '#6e1f2a');
  text(ctx, 'Count each one. The keypad knows.', 0, 22, 21, '#31424d', 'center', '400', 'Georgia, serif');
  text(ctx, 'For the studs, remember the sky:', 0, 66, 21, '#31424d', 'center', '400', 'Georgia, serif');
  text(ctx, 'moonrise, starlight, then dawn.', 0, 104, 26, '#6e1f2a');
  text(ctx, 'The clock stopped when I left.', 0, 142, 19, '#31424d', 'center', '400', 'Georgia, serif');
  ctx.restore();
  return p;
}

export const DIAL_RECT = { x: 300, y: 92, w: 680, h: 470 };
export function dialCenter(index) {
  return { x: 460 + index * 180, y: 320, r: 78 };
}

function drawDials(ctx, state) {
  const p = panelShell(ctx, DIAL_RECT.x, DIAL_RECT.y, DIAL_RECT.w, DIAL_RECT.h, 'DIAL RINGS');
  text(ctx, state.crankInstalled
    ? 'Click a ring to turn it. The painting plaque gives the order.'
    : 'The rings are stiff. A crank would turn them.', 640, 162, 19, CREAM, 'center', '400', 'Verdana, sans-serif');
  state.dials.forEach((dial, i) => {
    const c = dialCenter(i);
    const ring = ctx.createRadialGradient(c.x - 24, c.y - 24, 14, c.x, c.y, c.r);
    ring.addColorStop(0, '#e9c46a'); ring.addColorStop(1, '#7c5a1e');
    ctx.fillStyle = ring;
    ctx.beginPath(); ctx.arc(c.x, c.y, c.r, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#0a1a21';
    ctx.beginPath(); ctx.arc(c.x, c.y, c.r - 18, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = state.bolt2 ? '#7fd4c1' : BRASS_LIGHT; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(c.x, c.y, c.r - 18, 0, Math.PI * 2); ctx.stroke();
    // Neighbour symbols around the ring show it can rotate.
    for (let k = 0; k < 6; k++) {
      const a = -Math.PI / 2 + (k * Math.PI) / 3;
      const sym = DIAL_SYMBOLS[(dial + k) % 6];
      const alpha = k === 0 ? 0 : 0.42;
      ctx.save();
      ctx.globalAlpha = alpha;
      drawSymbol(ctx, sym, c.x + Math.cos(a) * (c.r - 34), c.y + Math.sin(a) * (c.r - 34), 15, CREAM);
      ctx.restore();
    }
    drawSymbol(ctx, DIAL_SYMBOLS[dial], c.x, c.y, 52, state.bolt2 ? '#7fd4c1' : BRASS_LIGHT);
    ctx.fillStyle = '#e4572e';
    ctx.beginPath();
    ctx.moveTo(c.x - 13, c.y - c.r - 18); ctx.lineTo(c.x + 13, c.y - c.r - 18); ctx.lineTo(c.x, c.y - c.r + 2);
    ctx.closePath(); ctx.fill();
    text(ctx, DIAL_SYMBOLS[dial].toUpperCase(), c.x, c.y + c.r + 30, 24, CREAM);
  });
  text(ctx, state.bolt2 ? 'Bolt II is open.' : 'Target, from the plaque:  SHIP · CROWN · MOTH', 640, 528, 20, state.bolt2 ? '#7fd4c1' : BRASS_LIGHT);
  return p;
}

function drawPaintingPanel(ctx) {
  const p = panelShell(ctx, 260, 84, 760, 500, 'THE STAR CHART');
  const sky = ctx.createLinearGradient(0, 150, 0, 470);
  sky.addColorStop(0, '#071426'); sky.addColorStop(1, '#14324a');
  ctx.fillStyle = sky;
  roundRect(ctx, 300, 148, 680, 330, 12); ctx.fill();
  ctx.strokeStyle = BRASS; ctx.lineWidth = 3; ctx.stroke();
  [430, 640, 850].forEach((x, i) => {
    drawConstellation(ctx, i, x, 290, 1.55);
    text(ctx, CONSTELLATIONS[i].name, x, 420, 28, BRASS_LIGHT);
  });
  text(ctx, 'Count the bright stars in each constellation.', 640, 516, 20, CREAM, 'center', '400', 'Verdana, sans-serif');
  text(ctx, 'Plaque:  SHIP · CROWN · MOTH', 640, 550, 20, BRASS_LIGHT);
  return p;
}

function drawHint(ctx, hintText) {
  const p = panelShell(ctx, 360, 210, 560, 240, 'A QUIET HINT');
  const words = hintText.split(' ');
  const lines = [];
  let line = '';
  for (const word of words) {
    if ((line + ' ' + word).trim().length > 42) { lines.push(line.trim()); line = word; }
    else line += ' ' + word;
  }
  if (line.trim()) lines.push(line.trim());
  lines.forEach((l, i) => text(ctx, l, 640, 300 + i * 34, 22, CREAM, 'center', '400', 'Verdana, sans-serif'));
  return p;
}

function drawWin(ctx, state) {
  const p = panelShell(ctx, 250, 150, 520, 380, 'YOU ESCAPED');
  text(ctx, 'Dawn over the harbour. The chart is yours.', 510, 222, 20, CREAM, 'center', '400', 'Verdana, sans-serif');
  const seconds = elapsedSeconds(state);
  const rating = seconds <= 180 ? 'MASTER CARTOGRAPHER' : seconds <= 360 ? 'SHARP NAVIGATOR' : 'PATIENT EXPLORER';
  text(ctx, 'TIME  ' + formatTime(seconds), 510, 282, 34, BRASS_LIGHT);
  text(ctx, 'CLICKS  ' + state.clicks, 510, 332, 26, CREAM);
  text(ctx, rating, 510, 386, 24, '#7fd4c1');
  ctx.fillStyle = '#1d6b4a';
  roundRect(ctx, 390, 428, 240, 62, 14); ctx.fill();
  ctx.strokeStyle = '#7fd4c1'; ctx.lineWidth = 3; ctx.stroke();
  text(ctx, 'PLAY AGAIN', 510, 460, 25, '#d8fff2');
  return p;
}

export function drawPanel(ctx, state, hintText) {
  if (!state.panel) return null;
  if (state.panel === 'keypad') return drawKeypad(ctx, state);
  if (state.panel === 'note') return drawNote(ctx);
  if (state.panel === 'dials') return drawDials(ctx, state);
  if (state.panel === 'painting') return drawPaintingPanel(ctx);
  if (state.panel === 'hint') return drawHint(ctx, hintText);
  if (state.panel === 'win') return drawWin(ctx, state);
  return null;
}

export const WIN_BUTTON = { x: 390, y: 428, w: 240, h: 62 };
