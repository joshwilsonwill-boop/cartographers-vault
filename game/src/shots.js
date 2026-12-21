// Deterministic screenshot scenes, selected with ?shot=1..4.
// Each scene sets a real mid-game state, paints once synchronously in
// main.js, then flags window.__shotReady for the capture rig.
export function applyShot(state, shot) {
  state.shot = shot;
  state.hintReady = false;
  if (shot === '1') {
    // Cover: full room mid-game, inventory full, first bolt open.
    state.rugLifted = true;
    state.hasKey = true;
    state.drawerOpen = true;
    state.hasNote = true;
    state.hasCrank = true;
    state.bolt1 = true;
    state.clicks = 14;
    state.frozenSeconds = 132;
    state.message = 'Bolt I is open. The dial rings are next.';
  } else if (shot === '2') {
    // Keypad close-up with a partial entry.
    state.rugLifted = true;
    state.hasKey = true;
    state.drawerOpen = true;
    state.hasNote = true;
    state.hasCrank = true;
    state.panel = 'keypad';
    state.keypadEntry = '57';
    state.clicks = 11;
    state.frozenSeconds = 96;
    state.message = 'Moth 5, Ship 7, then the Crown.';
  } else if (shot === '3') {
    // Dial rings close-up, crank fitted, two rings aligned.
    state.rugLifted = true;
    state.hasKey = true;
    state.drawerOpen = true;
    state.hasNote = true;
    state.hasCrank = true;
    state.crankInstalled = true;
    state.crankTurns = 5;
    state.bolt1 = true;
    state.dials = [1, 2, 4];
    state.panel = 'dials';
    state.clicks = 19;
    state.frozenSeconds = 171;
    state.message = 'Ship, Crown, then turn the last ring to Moth.';
  } else if (shot === '4') {
    // Door open, daylight spilling out, win panel up.
    state.rugLifted = true;
    state.hasKey = true;
    state.drawerOpen = true;
    state.hasNote = true;
    state.hasCrank = true;
    state.crankInstalled = true;
    state.bolt1 = true;
    state.bolt2 = true;
    state.bolt3 = true;
    state.dials = [1, 2, 0];
    state.studsPressed = ['Moon', 'Star', 'Sun'];
    state.doorOpen = 1;
    state.won = true;
    state.panel = 'win';
    state.clicks = 27;
    state.frozenSeconds = 204;
    state.message = 'Moonrise, starlight, dawn. The vault swings open.';
  }
  return state;
}
