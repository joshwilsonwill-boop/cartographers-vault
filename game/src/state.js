// Shared game state and the fixed puzzle answers for The Cartographer's Vault.
// The painting shows three constellations. Their star counts, read in the
// order the torn note names them, form the keypad code.
export const CODE = '574'; // Moth 5, Ship 7, Crown 4
export const DIAL_SYMBOLS = ['Moth', 'Ship', 'Crown', 'Moon', 'Key', 'Comet'];
export const DIAL_TARGET = [1, 2, 0]; // Ship, Crown, Moth, left ring to right ring
export const STUD_ORDER = ['Moon', 'Star', 'Sun']; // moonrise, starlight, then dawn

export function freshState() {
  return {
    startedAt: performance.now(),
    frozenSeconds: null,
    clicks: 0,
    fails: 0,
    lastProgressAt: performance.now(),
    hintReady: false,
    message: 'The vault door is sealed. Search the room.',
    messageUntil: 0,
    panel: null, // keypad, note, dials, painting, hint, win
    rugLifted: false,
    hasKey: false,
    drawerOpen: false,
    hasNote: false,
    hasCrank: false,
    crankInstalled: false,
    crankTurns: 0,
    keypadEntry: '',
    bolt1: false, // keypad bolt
    bolt2: false, // dial rings bolt
    bolt3: false, // brass studs bolt
    dials: [4, 5, 3], // Key, Comet, Moon: none aligned at the start
    studsPressed: [],
    doorOpen: 0, // 0 shut, 1 fully open, animated between
    won: false,
    shakeUntil: 0,
    flashUntil: 0,
    selectedItem: null,
    hover: null,
    mouse: { x: -99, y: -99 },
    shot: null,
  };
}

export function elapsedSeconds(state) {
  if (state.frozenSeconds !== null) return state.frozenSeconds;
  return Math.max(0, Math.floor((performance.now() - state.startedAt) / 1000));
}

export function formatTime(totalSeconds) {
  const m = Math.floor(totalSeconds / 60);
  const s = totalSeconds % 60;
  return m + ':' + String(s).padStart(2, '0');
}

export function progress(state, text) {
  state.message = text;
  state.lastProgressAt = performance.now();
  state.hintReady = false;
}

export function nextHint(state) {
  if (!state.rugLifted) return 'Something brass glints where the rug corner curls.';
  if (!state.hasKey) return 'Take the brass key from under the rug.';
  if (!state.drawerOpen) return 'The brass key fits the desk drawer.';
  if (!state.bolt1) return 'Count the stars in each constellation on the painting. The torn note gives the reading order: Moth, Ship, Crown.';
  if (!state.crankInstalled) return 'Fit the crank handle into the orrery socket beside the bookshelf, then open the dial rings on the vault.';
  if (!state.bolt2) return 'Turn each dial ring until the marker reads Ship, Crown, Moth, as painted under the chart.';
  if (!state.bolt3) return 'The note ends: moonrise, starlight, then dawn. Press the brass studs in that order.';
  return 'The vault is open. Walk out.';
}
