// The arithmetic behind the trials. Nothing here knows about moths or screens.

export const mean = a => a.reduce((s, v) => s + v, 0) / a.length;
export const variance = a => { const m = mean(a); return a.reduce((s, v) => s + (v - m) ** 2, 0) / (a.length - 1); };

export function erf(x) { // W. J. Cody style rational fit, error below 1.2e-7
  const t = 1 / (1 + 0.5 * Math.abs(x));
  const y = 1 - t * Math.exp(-x * x - 1.26551223 + t * (1.00002368 + t * (0.37409196 + t * (0.09678418 + t * (-0.18628806 + t * (0.27886807 + t * (-1.13520398 + t * (1.48851587 + t * (-0.82215223 + t * 0.17087277)))))))));
  return x >= 0 ? y : -y;
}
export const normalCdf = z => 0.5 * (1 + erf(z / Math.SQRT2));

function logGamma(x) {
  const c = [76.18009172947146, -86.50532032941677, 24.01409824083091, -1.231739572450155, 0.1208650973866179e-2, -0.5395239384953e-5];
  let y = x, t = x + 5.5; t -= (x + 0.5) * Math.log(t); let s = 1.000000000190015;
  for (const k of c) s += k / ++y;
  return -t + Math.log(2.5066282746310005 * s / x);
}
function betaInc(a, b, x) { // regularised incomplete beta, by continued fraction
  if (x <= 0) return 0; if (x >= 1) return 1;
  if (x > (a + 1) / (a + b + 2)) return 1 - betaInc(b, a, 1 - x);
  const front = Math.exp(logGamma(a + b) - logGamma(a) - logGamma(b) + a * Math.log(x) + b * Math.log(1 - x)) / a;
  let c = 1, d = 1 / Math.max(1e-300, 1 - (a + b) * x / (a + 1)), f = d;
  for (let m = 1; m < 300; m++) {
    let n = m * (b - m) * x / ((a + 2 * m - 1) * (a + 2 * m));
    d = 1 / (1 + n * d); c = 1 + n / c; f *= c * d;
    n = -(a + m) * (a + b + m) * x / ((a + 2 * m) * (a + 2 * m + 1));
    d = 1 / (1 + n * d); c = 1 + n / c; const step = c * d; f *= step;
    if (Math.abs(step - 1) < 1e-12) break;
  }
  return front * f;
}
export const tTwoSided = (t, df) => betaInc(df / 2, 0.5, df / (df + t * t));

// Welch's test between two groups: the usual textbook answer, right only if you look once.
export function welch(a, b) {
  if (a.length < 2 || b.length < 2) return { diff: 0, se: Infinity, p: 1 };
  const va = variance(a) / a.length, vb = variance(b) / b.length, se = Math.sqrt(va + vb), diff = mean(b) - mean(a);
  if (!se) return { diff, se, p: diff ? 0 : 1 };
  const df = (va + vb) ** 2 / (va * va / (a.length - 1) + vb * vb / (b.length - 1));
  return { diff, se, df, p: tTwoSided(diff / se, df) };
}

// ---- evidence you may look at whenever you like ----
// A gambler starts with 1 coin and bets that the new way is better (and, with half the money, worse).
// Each volunteer gives a number x in 0..1 whose average is m if nothing is going on. The stake is set
// before seeing x, so when nothing is going on the purse cannot be expected to grow: the chance that it
// ever reaches 20 coins is at most 1 in 20, however often you look (Ville's inequality).
// Stakes and interval follow Waudby-Smith and Ramdas, "Estimating means of bounded random variables by betting".
export class Purse {
  constructor(m = 0.5, alpha = 0.05) { this.m = m; this.alpha = alpha; this.up = 0; this.down = 0; this.n = 0; this.sum = 0; this.dev = 0; this.best = 1; }
  stake() {
    const n = this.n, s2 = (0.25 + this.dev) / (n + 1), t = n + 1;
    return Math.sqrt(2 * Math.log(2 / this.alpha) / (s2 * t * Math.log(t + 1)));
  }
  add(x, scale = 1) {
    const l = this.stake() * scale, m = this.m;
    this.up += Math.log1p(Math.min(l, 0.75 / m) * (x - m));
    this.down += Math.log1p(-Math.min(l, 0.75 / (1 - m)) * (x - m));
    this.n++; this.sum += x;
    this.dev += (x - (0.5 + this.sum) / (this.n + 1)) ** 2;
    this.best = Math.max(this.best, this.coins);
    return this.coins;
  }
  get coins() { return 0.5 * Math.exp(this.up) + 0.5 * Math.exp(this.down); }
}

// The range of averages no gambler has ruled out, valid at every moment at once.
export function honestRange(xs, alpha = 0.05, grid = 400) {
  const up = new Float64Array(grid + 1), down = new Float64Array(grid + 1), limit = Math.log(2 / alpha);
  let n = 0, sum = 0, dev = 0, lo = 0, hi = grid; const path = [];
  for (const x of xs) {
    const t = n + 1, l = Math.sqrt(2 * Math.log(2 / alpha) / ((0.25 + dev) / t * t * Math.log(t + 1)));
    let a = -1, b = -1;
    for (let i = lo; i <= hi; i++) {
      const m = i / grid;
      up[i] += Math.log1p(Math.min(l, m ? 0.75 / m : 1e9) * (x - m));
      down[i] += Math.log1p(-Math.min(l, m < 1 ? 0.75 / (1 - m) : 1e9) * (x - m));
      const big = Math.max(up[i], down[i]), small = Math.min(up[i], down[i]);
      if (big + Math.log1p(Math.exp(small - big)) < limit) { if (a < 0) a = i; b = i; }
    }
    if (a >= 0) { lo = Math.max(0, a - 1); hi = Math.min(grid, b + 1); }
    n++; sum += x; dev += (x - (0.5 + sum) / (n + 1)) ** 2;
    path.push([lo / grid, hi / grid]);
  }
  return { lo: lo / grid, hi: hi / grid, mean: sum / n, path };
}
