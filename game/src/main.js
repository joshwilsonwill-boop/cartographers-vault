// Entry point: canvas setup, input routing, the animation loop and
// the hint timer. Puzzle rules live in puzzles.js, drawing in
// room-render.js, panels.js and inventory.js.
import { freshState, nextHint } from './state.js';
import { drawRoom, roundRect, text, W, H } from './room-render.js';
import { drawInventory, ITEMS, slotRect } from './inventory.js';
import { drawPanel, keypadButton, dialCenter, WIN_BUTTON } from './panels.js';
import { hotspotAt } from './hotspots.js';
import { pressKeypad, turnDial, useItem } from './puzzles.js';
import { applyShot } from './shots.js';
import { sfx } from './audio.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
let state = freshState();

const params = new URLSearchParams(location.search);
const shot = params.get('shot');
if (shot) applyShot(state, shot);

function toLogical(event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((event.clientX - rect.left) / rect.width) * W,
    y: ((event.clientY - rect.top) / rect.height) * H,
  };
}

const inRect = (p, r) => p.x >= r.x && p.x <= r.x + r.w && p.y >= r.y && p.y <= r.y + r.h;
const inCircle = (p, c) => Math.hypot(p.x - c.x, p.y - c.y) <= c.r;

let lastPanel = null;

function handlePanelClick(p) {
  if (lastPanel && inCircle(p, lastPanel.close)) {
    state.panel = state.won && state.panel === 'win' ? 'win' : null;
    sfx.click();
    return true;
  }
  if (state.panel === 'keypad') {
    const labels = ['1', '2', '3', '4', '5', '6', '7', '8', '9', 'C', '0', 'OK'];
    for (let i = 0; i < labels.length; i++) {
      if (inRect(p, keypadButton(i))) {
        pressKeypad(state, labels[i]);
        return true;
      }
    }
    return true; // clicks outside the panel do nothing while it is open
  }
  if (state.panel === 'dials') {
    for (let i = 0; i < 3; i++) {
      if (inCircle(p, dialCenter(i))) {
        turnDial(state, i);
        return true;
      }
    }
    return true;
  }
  if (state.panel === 'win') {
    if (inRect(p, WIN_BUTTON)) restart();
    return true;
  }
  if (state.panel) {
    state.panel = null;
    sfx.click();
    return true;
  }
  return false;
}

function restart() {
  state = freshState();
  sfx.click();
}

canvas.addEventListener('pointermove', (event) => {
  const p = toLogical(event);
  state.mouse = p;
  state.hover = state.panel ? null : hotspotAt(state, p.x, p.y);
  canvas.style.cursor = state.hover || state.panel ? 'pointer' : 'default';
});

canvas.addEventListener('pointerdown', (event) => {
  const p = toLogical(event);
  state.clicks += 1;
  // Hint button.
  if (state.hintReady && !state.panel && inRect(p, { x: 1128, y: 14, w: 134, h: 46 })) {
    state.panel = 'hint';
    sfx.click();
    return;
  }
  if (state.panel && handlePanelClick(p)) return;
  // Inventory slots.
  for (let i = 0; i < ITEMS.length; i++) {
    if (inRect(p, slotRect(i)) && ITEMS[i].has(state)) {
      useItem(state, ITEMS[i].id);
      return;
    }
  }
  const spot = hotspotAt(state, p.x, p.y);
  if (spot) {
    spot.act(state);
    if (spot.id === 'drawer' || spot.id === 'orrery') state.selectedItem = null;
  }
});

window.addEventListener('keydown', (event) => {
  if (event.key === 'Escape') {
    if (state.panel !== 'win') state.panel = null;
  } else if (event.key === 'r' || event.key === 'R') {
    restart();
  } else if ((event.key === 'h' || event.key === 'H') && state.hintReady && !state.panel) {
    state.panel = 'hint';
  } else if (state.panel === 'keypad' && /^[0-9]$/.test(event.key)) {
    pressKeypad(state, event.key);
  } else if (state.panel === 'keypad' && event.key === 'Backspace') {
    pressKeypad(state, 'C');
  } else if (state.panel === 'keypad' && event.key === 'Enter') {
    pressKeypad(state, 'OK');
  }
});

function drawTooltip() {
  if (!state.hover || state.panel) return;
  const label = state.hover.label(state);
  ctx.font = '600 17px Verdana, sans-serif';
  const w = ctx.measureText(label).width + 28;
  const x = Math.min(Math.max(state.mouse.x - w / 2, 8), W - w - 8);
  const y = Math.max(state.mouse.y - 52, 8);
  ctx.fillStyle = 'rgba(5,18,23,0.92)';
  roundRect(ctx, x, y, w, 34, 9); ctx.fill();
  ctx.strokeStyle = '#c9973f'; ctx.lineWidth = 1.5; ctx.stroke();
  text(ctx, label, x + w / 2, y + 18, 17, '#f3e5c3', 'center', '600', 'Verdana, sans-serif');
  // Hover glow around the hotspot.
  const r = state.hover.rect;
  ctx.strokeStyle = 'rgba(240,201,106,0.55)';
  ctx.lineWidth = 2.5;
  roundRect(ctx, r.x, r.y, r.w, r.h, 12); ctx.stroke();
}

function frame(t) {
  // Hint appears only after a 45 second stall.
  if (!state.won && !state.shot && performance.now() - state.lastProgressAt > 45000) {
    state.hintReady = true;
  }
  // Door swing animation once the third bolt opens.
  if (state.won && state.doorOpen < 1) {
    state.doorOpen = Math.min(1, state.doorOpen + 0.008);
    if (state.doorOpen >= 1 && !state.panel) state.panel = 'win';
  }
  drawRoom(ctx, state, state.shot ? 4000 : t);
  drawInventory(ctx, state);
  lastPanel = drawPanel(ctx, state, nextHint(state));
  drawTooltip();
  if (!state.shot) requestAnimationFrame(frame);
}

// First paint is synchronous so screenshot scenes are deterministic.
frame(4000);
if (shot) {
  window.__shotReady = true;
} else {
  requestAnimationFrame(frame);
}
