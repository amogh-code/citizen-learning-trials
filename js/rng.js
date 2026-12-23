// A small seeded random source, so any run can be repeated exactly from its seed.
export function rng(seed = 1) {
  let a = 0x9e3779b9 ^ seed, b = 0x243f6a88 ^ Math.imul(seed, 2654435761), c = 0xb7e15162, d = 1;
  const next = () => { // sfc32
    a |= 0; b |= 0; c |= 0; d |= 0;
    const t = (a + b | 0) + d | 0;
    d = d + 1 | 0; a = b ^ b >>> 9; b = c + (c << 3) | 0; c = c << 21 | c >>> 11; c = c + t | 0;
    return (t >>> 0) / 4294967296;
  };
  for (let i = 0; i < 15; i++) next();
  let spare = null;
  const r = {
    next,
    int: n => Math.floor(next() * n),
    range: (lo, hi) => lo + (hi - lo) * next(),
    pick: list => list[Math.floor(next() * list.length)],
    chance: p => next() < p,
    normal(mean = 0, sd = 1) {
      if (spare !== null) { const z = spare; spare = null; return mean + sd * z; }
      let u, v, s;
      do { u = next() * 2 - 1; v = next() * 2 - 1; s = u * u + v * v; } while (s >= 1 || s === 0);
      const m = Math.sqrt(-2 * Math.log(s) / s);
      spare = v * m;
      return mean + sd * u * m;
    },
    shuffle(list) {
      const out = list.slice();
      for (let i = out.length - 1; i > 0; i--) { const j = Math.floor(next() * (i + 1)); [out[i], out[j]] = [out[j], out[i]]; }
      return out;
    },
  };
  return r;
}
export const freshSeed = () => (crypto.getRandomValues(new Uint32Array(1))[0] || 1) >>> 0;
