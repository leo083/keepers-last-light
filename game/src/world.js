// The game's rules and state, with no drawing and no browser in it: the three
// hotspots, the two inventory objects, the flags, and what each click does.
// activate() returns the dialogue line to say and any sound to play.
import { DIALOGUE, HOTSPOTS, INVENTORY } from './config.js';

export const SOUND_PICKUP = 'pickup';
export const SOUND_LOCK = 'lock';
export const SOUND_STRIKE = 'strike';
export const SOUND_CHORD = 'chord';
export const SOUND_HORN = 'horn';
export const SOUND_CLICK = 'click';

export function createWorld() {
  const state = {
    hasKey: false,
    hasMatches: false,
    chestOpen: false,
    lampLit: false,
    ended: false,
    selected: null, // inventory id currently selected, or null
    hover: null, // hotspot id under the pointer, or null
    focus: 0, // keyboard-focused hotspot index
    endAt: 0, // clock time the ending began, or 0
  };

  function inventory() {
    const items = [];
    if (state.hasKey) items.push(INVENTORY.key);
    if (state.hasMatches) items.push(INVENTORY.matches);
    return items;
  }

  function hotspotAt(x, y) {
    for (const spot of HOTSPOTS) {
      if (x >= spot.x && x <= spot.x + spot.w && y >= spot.y && y <= spot.y + spot.h) return spot;
    }
    return null;
  }

  // Run one hotspot's rules. The return names the line and the sound.
  function activate(id, now) {
    if (state.ended) return { line: null, sound: null };
    if (id === 'lamp') {
      if (state.hasKey) return { line: DIALOGUE.lampAgain, sound: SOUND_CLICK };
      state.hasKey = true;
      state.selected = 'key';
      return { line: DIALOGUE.lamp, sound: SOUND_PICKUP };
    }
    if (id === 'chest') {
      if (state.chestOpen) return { line: DIALOGUE.chestAgain, sound: SOUND_CLICK };
      if (!state.hasKey) return { line: DIALOGUE.chestLocked, sound: SOUND_CLICK };
      state.chestOpen = true;
      state.hasMatches = true;
      state.selected = 'matches';
      return { line: DIALOGUE.chestOpened, sound: SOUND_LOCK };
    }
    if (id === 'lens') {
      if (!state.hasMatches) return { line: DIALOGUE.lensCold, sound: SOUND_CLICK };
      if (state.lampLit) return { line: null, sound: null };
      state.lampLit = true;
      state.endAt = now;
      return { line: DIALOGUE.lensLit, sound: SOUND_STRIKE };
    }
    return { line: null, sound: null };
  }

  // The ending overlay appears a little after the lamp catches.
  function update(now) {
    if (state.lampLit && !state.ended && now - state.endAt > 2600) {
      state.ended = true;
      return SOUND_CHORD;
    }
    return null;
  }

  function reset() {
    state.hasKey = false;
    state.hasMatches = false;
    state.chestOpen = false;
    state.lampLit = false;
    state.ended = false;
    state.selected = null;
    state.hover = null;
    state.focus = 0;
    state.endAt = 0;
  }

  return { state, inventory, hotspotAt, activate, update, reset };
}
