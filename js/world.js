// Pretend volunteers and pretend trials. Scores run 0 to 100 and spread by about 15 points.
import { Purse, welch } from './stats.js?v=5f2a0fb';

export const SPREAD = 15;
const clamp = v => Math.max(1, Math.min(99, v));

// effect: how much the new way really helps, in spreads (the "g" of published studies).
// draw: 'coin' or 'pick' (keen volunteers choose the new way). minutes: study time for each side.
// quit: how strongly people who score badly on the new way go home before the test is counted.
export function trial(r, { n = 40, effect = 0, draw = 'coin', minutes = [10, 10], quit = 0 } = {}) {
  const people = [];
  for (let i = 0; i < n; i++) {
    const keen = r.normal(), arm = draw === 'pick' ? +(r.next() < 1 / (1 + Math.exp(-2.6 * keen))) : +r.chance(0.5);
    const z = 0.55 * keen + Math.sqrt(1 - 0.55 ** 2) * r.normal() + arm * effect + 0.11 * (minutes[arm] - 10);
    const score = clamp(50 + SPREAD * z);
    people.push({ arm, score, keen, gone: quit > 0 && arm === 1 && r.next() < 1 / (1 + Math.exp((score - 48) / 4)) * quit });
  }
  return people;
}
export const scores = (people, arm, all = false) => people.filter(p => p.arm === arm && (all || !p.gone)).map(p => p.score);
export const gap = (people, all = false) => { const w = welch(scores(people, 0, all), scores(people, 1, all)); return w; };

// Volunteers arriving two at a time, one on each side.
export const pair = (r, effect = 0) => [clamp(50 + SPREAD * r.normal()), clamp(50 + SPREAD * (r.normal() + effect))];

// Someone who looks after every pair and stops the moment it seems to work. Returns how many pairs it took, or 0.
export function peeker(r, { effect = 0, pairs = 200, how = 'luck' } = {}) {
  let n = 0, sa = 0, sb = 0, qa = 0, qb = 0; const purse = new Purse();
  while (n < pairs) {
    const [a, b] = pair(r, effect); n++;
    if (how === 'bet') { if (purse.add(0.5 + (b - a) / 200) >= 20) return n; continue; }
    sa += a; sb += b; qa += a * a; qb += b * b;
    if (n < 5) continue;
    const v = (qa - sa * sa / n + qb - sb * sb / n) / (n - 1) / n, t = (sb - sa) / n / Math.sqrt(v);
    if (Math.abs(t) > 1.98 + 2.5 / n) return n;
  }
  return 0;
}
