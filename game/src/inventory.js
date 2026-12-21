// The inventory bar along the bottom. Always visible, slots labeled in
// large type so found items read at thumbnail size.
import { INVENTORY_Y, W, roundRect, text, drawKeyIcon, drawNoteIcon, drawCrankIcon } from './room-render.js';

export const ITEMS = [
  { id: 'key', label: 'BRASS KEY', has: (s) => s.hasKey, draw: (ctx, x, y) => drawKeyIcon(ctx, x, y, 0.95) },
  { id: 'note', label: 'STAR NOTE', has: (s) => s.hasNote, draw: (ctx, x, y) => drawNoteIcon(ctx, x, y, 1.0) },
  { id: 'crank', label: 'CRANK HANDLE', has: (s) => s.hasCrank, draw: (ctx, x, y) => drawCrankIcon(ctx, x, y, 0.95) },
];

export function slotRect(index) {
  return { x: 356 + index * 196, y: INVENTORY_Y + 10, w: 180, h: 64 };
}

export function drawInventory(ctx, state) {
  const bar = ctx.createLinearGradient(0, INVENTORY_Y, 0, 720);
  bar.addColorStop(0, '#122b34');
  bar.addColorStop(1, '#07151b');
  ctx.fillStyle = bar;
  ctx.fillRect(0, INVENTORY_Y, W, 720 - INVENTORY_Y);
  ctx.fillStyle = '#c9973f';
  ctx.fillRect(0, INVENTORY_Y, W, 3);
  text(ctx, 'INVENTORY', 44, INVENTORY_Y + 32, 22, '#f0c96a', 'left');
  text(ctx, 'Click an item to use it', 44, INVENTORY_Y + 58, 14, 'rgba(243,229,195,0.75)', 'left', '400', 'Verdana, sans-serif');
  ITEMS.forEach((item, i) => {
    const r = slotRect(i);
    const held = item.has(state);
    const selected = state.selectedItem === item.id;
    ctx.fillStyle = held ? '#1d3f4a' : 'rgba(255,255,255,0.04)';
    roundRect(ctx, r.x, r.y, r.w, r.h, 10); ctx.fill();
    ctx.strokeStyle = selected ? '#7fd4c1' : held ? '#c9973f' : 'rgba(243,229,195,0.25)';
    ctx.lineWidth = selected ? 4 : 2;
    ctx.stroke();
    if (held) {
      item.draw(ctx, r.x + 34, r.y + 32);
      text(ctx, item.label, r.x + 116, r.y + 33, item.label.length > 10 ? 14 : 16, '#f3e5c3');
    } else {
      text(ctx, 'EMPTY', r.x + r.w / 2, r.y + 33, 16, 'rgba(243,229,195,0.35)');
    }
  });
  const locks = [state.bolt1, state.bolt2, state.bolt3].filter(Boolean).length;
  text(ctx, 'LOCKS OPEN  ' + locks + ' / 3', 1010, INVENTORY_Y + 32, 21, locks === 3 ? '#7fd4c1' : '#f0c96a', 'left');
  text(ctx, 'R restart · Esc close', 1010, INVENTORY_Y + 58, 14, 'rgba(243,229,195,0.75)', 'left', '400', 'Verdana, sans-serif');
}
