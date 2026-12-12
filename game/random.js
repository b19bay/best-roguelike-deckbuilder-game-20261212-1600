// HIVEFALL — seeded randomness. Every run is reproducible from its seed:
// the same seed deals the same comb map, the same drafts, the same shuffles.
(function (root) {
  'use strict';

  // mulberry32: small, fast, good enough for shuffling a deck of bees.
  function makeRng(seed) {
    let state = seed >>> 0;
    function next() {
      state = (state + 0x6d2b79f5) >>> 0;
      let t = state;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    }
    return {
      next: next,
      int: function (n) { return Math.floor(next() * n); },
      range: function (lo, hi) { return lo + Math.floor(next() * (hi - lo + 1)); },
      pick: function (arr) { return arr[Math.floor(next() * arr.length)]; },
      chance: function (p) { return next() < p; },
      shuffle: function (arr) {
        const a = arr.slice();
        for (let i = a.length - 1; i > 0; i--) {
          const j = Math.floor(next() * (i + 1));
          const tmp = a[i]; a[i] = a[j]; a[j] = tmp;
        }
        return a;
      },
      // Weighted pick from [{item, weight}, ...]
      weighted: function (entries) {
        let total = 0;
        for (const e of entries) total += e.weight;
        let roll = next() * total;
        for (const e of entries) {
          roll -= e.weight;
          if (roll <= 0) return e.item;
        }
        return entries[entries.length - 1].item;
      }
    };
  }

  // Turn a typed seed word ("honey", "winter-7") into a number.
  function hashSeed(text) {
    let h = 2166136261;
    const s = String(text);
    for (let i = 0; i < s.length; i++) {
      h ^= s.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return h >>> 0;
  }

  root.HF = root.HF || {};
  root.HF.makeRng = makeRng;
  root.HF.hashSeed = hashSeed;
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = { makeRng: makeRng, hashSeed: hashSeed };
  }
})(typeof window !== 'undefined' ? window : globalThis);
