// Seeded random numbers: the same seed always makes the same lake, so the
// screenshot scenes and any replay come out byte-for-byte identical.

export function makeRandom(seed) {
  let state = (seed >>> 0) || 1;
  function next() {
    state ^= state << 13;
    state ^= state >>> 17;
    state ^= state << 5;
    state >>>= 0;
    return state / 4294967296;
  }
  return {
    next,
    range(lo, hi) { return lo + next() * (hi - lo); },
    int(lo, hi) { return lo + Math.floor(next() * (hi - lo + 1)); },
    pick(list) { return list[Math.floor(next() * list.length)]; },
    chance(p) { return next() < p; },
  };
}

export function seedFromQuery() {
  const q = new URLSearchParams(location.search);
  const s = parseInt(q.get('seed') || '7', 10);
  return Number.isFinite(s) ? s : 7;
}
