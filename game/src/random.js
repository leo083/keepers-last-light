// A small seeded random number generator (mulberry32) plus the helpers the
// painter uses: the same seed always gives the same scene, which is what makes
// the screenshots repeatable. Nothing here touches the DOM.
export function createRandom(seed) {
  let state = seed | 0;
  function next() {
    state = (state + 0x6d2b79f5) | 0;
    let mixed = Math.imul(state ^ (state >>> 15), 1 | state);
    mixed = (mixed + Math.imul(mixed ^ (mixed >>> 7), 61 | mixed)) ^ mixed;
    return ((mixed ^ (mixed >>> 14)) >>> 0) / 4294967296;
  }
  return {
    next,
    // A value in [min, max).
    range(min, max) {
      return min + next() * (max - min);
    },
    // A whole number in [min, max].
    int(min, max) {
      return min + Math.floor(next() * (max - min + 1));
    },
    // One of the given values, picked at random.
    pick(values) {
      return values[Math.floor(next() * values.length)];
    },
  };
}
