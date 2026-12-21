// Clickable regions of the room, with hover labels. Coordinates match
// the drawing in room-render.js at the 1280x720 logical size.
import { liftRug, takeKey, tryDrawer, installCrank, pressStud } from './puzzles.js';
import { sfx } from './audio.js';

export const HOTSPOTS = [
  {
    id: 'rug', label: (s) => (s.rugLifted && !s.hasKey ? 'Take the brass key' : 'Rug corner'),
    rect: { x: 96, y: 520, w: 300, h: 108 },
    act: (s) => (s.rugLifted && !s.hasKey ? takeKey(s) : liftRug(s)),
  },
  {
    id: 'drawer', label: (s) => (s.drawerOpen ? 'Open drawer' : 'Locked desk drawer'),
    rect: { x: 214, y: 392, w: 300, h: 118 },
    act: (s) => tryDrawer(s),
  },
  {
    id: 'painting', label: () => 'Star chart painting',
    rect: { x: 322, y: 92, w: 348, h: 246 },
    act: (s) => { s.panel = 'painting'; sfx.click(); },
  },
  {
    id: 'clock', label: () => 'Clock, stopped at dawn',
    rect: { x: 664, y: 106, w: 120, h: 140 },
    act: (s) => { s.message = 'Stopped at 6:00, the hour of dawn. It has not ticked since.'; sfx.click(); },
  },
  {
    id: 'orrery', label: (s) => (s.crankInstalled ? 'Crank and orrery' : 'Orrery socket'),
    rect: { x: 36, y: 396, w: 160, h: 106 },
    act: (s) => installCrank(s),
  },
  {
    id: 'books', label: () => 'Bookshelf',
    rect: { x: 28, y: 110, w: 168, h: 280 },
    act: (s) => { s.message = 'Charts of coasts that do not exist. Beautiful, useless.'; sfx.click(); },
  },
  {
    id: 'plant', label: () => 'Plant',
    rect: { x: 580, y: 360, w: 120, h: 170 },
    act: (s) => { s.message = 'A plant, thriving in the dark. Suspicious.'; sfx.click(); },
  },
  {
    id: 'keypad', label: (s) => (s.bolt1 ? 'Keypad, bolt open' : 'Vault keypad'),
    rect: { x: 826, y: 216, w: 104, h: 150 },
    act: (s) => { if (!s.bolt1) { s.panel = 'keypad'; sfx.click(); } else s.message = 'Bolt I is open.'; },
  },
  {
    id: 'dials', label: (s) => (s.bolt2 ? 'Dial rings, bolt open' : 'Dial rings'),
    rect: { x: 940, y: 206, w: 268, h: 160 },
    act: (s) => { if (!s.bolt2) { s.panel = 'dials'; sfx.click(); } else s.message = 'Bolt II is open.'; },
  },
  {
    id: 'stud-moon', label: () => 'Moon stud',
    rect: { x: 886, y: 464, w: 68, h: 68 },
    act: (s) => pressStud(s, 'Moon'),
  },
  {
    id: 'stud-star', label: () => 'Star stud',
    rect: { x: 972, y: 464, w: 68, h: 68 },
    act: (s) => pressStud(s, 'Star'),
  },
  {
    id: 'stud-sun', label: () => 'Sun stud',
    rect: { x: 1058, y: 464, w: 68, h: 68 },
    act: (s) => pressStud(s, 'Sun'),
  },
];

export function hotspotAt(state, x, y) {
  // Later entries win, so studs and keypad beat the wider vault area.
  for (let i = HOTSPOTS.length - 1; i >= 0; i--) {
    const h = HOTSPOTS[i];
    const r = h.rect;
    if (x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h) return h;
  }
  return null;
}
