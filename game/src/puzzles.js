// Puzzle logic: every lock, item and wrong-attempt response.
// Kept free of rendering so the solution path can be tested headlessly.
import { CODE, DIAL_TARGET, STUD_ORDER, progress } from './state.js';
import { sfx } from './audio.js';

export function fail(state, text) {
  state.fails += 1;
  state.message = text;
  state.shakeUntil = performance.now() + 320;
  state.flashUntil = performance.now() + 260;
  if (state.fails >= 3) state.hintReady = true;
  sfx.thunk();
}

export function liftRug(state) {
  if (state.rugLifted) {
    if (!state.hasKey) takeKey(state);
    else state.message = 'Dust, and a key-shaped hollow.';
    return;
  }
  state.rugLifted = true;
  sfx.click();
  progress(state, 'Under the rug corner: a brass key.');
}

export function takeKey(state) {
  if (state.hasKey) return;
  state.hasKey = true;
  sfx.pickup();
  progress(state, 'Brass key taken. The desk drawer has a keyhole.');
}

export function tryDrawer(state) {
  if (state.drawerOpen) {
    if (!state.hasNote) {
      state.hasNote = true;
      sfx.pickup();
      progress(state, 'Torn star note taken. Click it in the inventory to read.');
      state.panel = 'note';
    } else if (!state.hasCrank) {
      state.hasCrank = true;
      sfx.pickup();
      progress(state, 'Crank handle taken. Something in here turns.');
    } else {
      state.message = 'The drawer is empty now.';
    }
    return;
  }
  if (!state.hasKey) {
    fail(state, 'Locked. The keyhole is brass, and empty.');
    return;
  }
  state.drawerOpen = true;
  sfx.unlock();
  progress(state, 'The drawer opens: a torn note and a crank handle.');
}

export function pressKeypad(state, key) {
  if (state.bolt1) return;
  if (key === 'C') {
    state.keypadEntry = '';
    sfx.click();
    return;
  }
  if (key === 'OK') {
    submitCode(state);
    return;
  }
  if (state.keypadEntry.length >= 3) return;
  state.keypadEntry += key;
  sfx.click();
  if (state.keypadEntry.length === 3) submitCode(state);
}

export function submitCode(state) {
  if (state.keypadEntry === CODE) {
    state.bolt1 = true;
    sfx.clunk();
    progress(state, 'Clunk. Bolt I retracts. Two locks remain.');
    state.panel = null;
  } else {
    state.keypadEntry = '';
    fail(state, 'A dull thunk. Wrong code. Count again, in note order.');
  }
}

export function installCrank(state) {
  if (state.crankInstalled) {
    state.message = 'The crank is fitted. Open the dial rings on the vault.';
    return;
  }
  if (!state.hasCrank) {
    state.message = 'An orrery with a square socket. It wants a crank handle.';
    sfx.click();
    return;
  }
  state.crankInstalled = true;
  state.crankTurns += 1;
  sfx.ratchet();
  progress(state, 'Crank fitted. The vault dial rings can turn now.');
}

export function turnDial(state, index) {
  if (state.bolt2) return;
  if (!state.crankInstalled) {
    fail(state, 'The ring will not budge. Fit the crank to the orrery first.');
    return;
  }
  state.dials[index] = (state.dials[index] + 1) % 6;
  state.crankTurns += 1;
  sfx.ratchet();
  if (state.dials.every((d, i) => d === DIAL_TARGET[i])) {
    state.bolt2 = true;
    sfx.clunk();
    progress(state, 'Ship, Crown, Moth. Bolt II retracts. One lock remains.');
    state.panel = null;
  } else {
    state.message = 'The ring ratchets round.';
    state.lastProgressAt = performance.now();
  }
}

export function pressStud(state, name) {
  if (state.bolt3) return;
  if (!state.bolt1 || !state.bolt2) {
    fail(state, 'The studs are dead until the first two bolts open.');
    return;
  }
  const expected = STUD_ORDER[state.studsPressed.length];
  if (name !== expected) {
    state.studsPressed = [];
    fail(state, 'The studs reset with a thunk. Remember the sky in the note.');
    return;
  }
  state.studsPressed.push(name);
  sfx.stud();
  if (state.studsPressed.length === STUD_ORDER.length) {
    state.bolt3 = true;
    state.won = true;
    sfx.clunk();
    setTimeout(() => sfx.chime(), 350);
    progress(state, 'Moonrise, starlight, dawn. The vault swings open.');
  } else {
    progress(state, name + ' glows. ' + (STUD_ORDER.length - state.studsPressed.length) + ' studs to go.');
  }
}

export function useItem(state, itemId) {
  if (itemId === 'note' && state.hasNote) {
    state.panel = 'note';
    sfx.click();
    return;
  }
  if (itemId === 'key' && state.hasKey) {
    state.selectedItem = state.selectedItem === 'key' ? null : 'key';
    state.message = state.selectedItem ? 'Brass key in hand. Click the desk drawer.' : 'Key put away.';
    sfx.click();
    return;
  }
  if (itemId === 'crank' && state.hasCrank) {
    state.selectedItem = state.selectedItem === 'crank' ? null : 'crank';
    state.message = state.selectedItem ? 'Crank in hand. Click the orrery by the bookshelf.' : 'Crank put away.';
    sfx.click();
  }
}
