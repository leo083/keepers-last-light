// The dialogue box: a queue of lines, shown one at a time with a typewriter
// effect in play, and all at once in a screenshot. The box itself is drawn by
// the renderer; this module owns the words and their timing.
import { FONT_SERIF } from './config.js';

const TYPE_MS_PER_CHAR = 28;

export function createDialogue() {
  let queue = [];
  let current = null; // { speaker, line, shown, startedAt, instant }
  let instant = false; // screenshots show the whole line at once

  function say(speaker, line) {
    queue.push({ speaker, line });
    if (current === null) next();
  }

  function next() {
    current = queue.shift() || null;
    if (current !== null) {
      current.shown = 0;
      current.startedAt = performance.now();
    }
  }

  function setInstant(value) {
    instant = value;
    if (current !== null && value) current.shown = current.line.length;
  }

  function isBusy() {
    return current !== null && current.shown < current.line.length;
  }

  // Advance the typewriter; returns true when a line finished this tick.
  function update(now) {
    if (current === null) return false;
    if (instant) {
      current.shown = current.line.length;
      return false;
    }
    const target = Math.min(
      current.line.length,
      Math.floor((now - current.startedAt) / TYPE_MS_PER_CHAR),
    );
    const finished = target >= current.line.length && current.shown < current.line.length;
    current.shown = target;
    return finished;
  }

  // Skip the typewriter, or move to the next queued line.
  function advance() {
    if (current === null) return;
    if (current.shown < current.line.length) {
      current.shown = current.line.length;
      return;
    }
    next();
  }

  function text() {
    if (current === null) return { speaker: '', line: '' };
    return { speaker: current.speaker, line: current.line.slice(0, current.shown) };
  }

  function clear() {
    queue = [];
    current = null;
  }

  return { say, next, setInstant, isBusy, update, advance, text, clear };
}
