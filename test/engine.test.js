import test from 'node:test';
import assert from 'node:assert/strict';
import { rng } from '../js/rng.js';
import { tTwoSided, normalCdf, welch, honestRange } from '../js/stats.js';
import { trial, gap, peeker } from '../js/world.js';
import { plan, imagine } from '../js/learner.js';

const near = (a, b, tol, say) => assert.ok(Math.abs(a - b) <= tol, `${say || ''} got ${a}, wanted ${b} within ${tol}`);
const share = (f, n) => { let k = 0; for (let i = 0; i < n; i++) k += f(rng(i * 7 + 1)) ? 1 : 0; return k / n; };
const average = (f, n) => { let k = 0; for (let i = 0; i < n; i++) k += f(rng(i * 7 + 1)); return k / n; };

test('t and normal values match printed tables', () => {
  near(tTwoSided(2.228, 10), 0.05, 1e-4); near(tTwoSided(2.086, 20), 0.05, 1e-4); near(tTwoSided(12.706, 1), 0.05, 1e-4); near(tTwoSided(2.576, 1e6), 0.01, 1e-4);
  near(normalCdf(1.959964), 0.975, 1e-6); near(normalCdf(-1), 0.158655, 1e-5);
});
test('a fair trial of nothing cries wolf 1 time in 20', () => near(share(r => gap(trial(r, { n: 80 })).p < 0.05, 4000), 0.05, 0.012));
test('a fair trial finds the effect that was put in', () => near(average(r => gap(trial(r, { n: 120, effect: 0.5 })).diff, 2000), 7.5, 0.4));
test('choosing your own side makes a gap from nothing, a coin does not', () => {
  assert.ok(average(r => gap(trial(r, { n: 110, draw: 'pick' })).diff, 800) > 8); near(average(r => gap(trial(r, { n: 110 })).diff, 2000), 0, 0.4);
});
test('hidden quitters make a gap from nothing, counting them removes it', () => {
  assert.ok(average(r => gap(trial(r, { n: 110, quit: 0.96 })).diff, 800) > 6); near(average(r => gap(trial(r, { n: 110, quit: 0.96 }), true).diff, 2000), 0, 0.4);
});
test('peeking fools more than 1 in 5, betting at most 1 in 20', () => {
  const luck = share(r => peeker(r, { pairs: 100 }), 2000); assert.ok(luck > 0.2 && luck < 0.4, `peeking ${luck}`);
  assert.ok(share(r => peeker(r, { pairs: 1000, how: 'bet' }), 800) <= 0.05);
});
test('betting still finds a real effect', () => assert.ok(share(r => peeker(r, { pairs: 400, how: 'bet', effect: 0.85 }), 400) > 0.98));
test('the honest range holds the true average at every look', () => {
  const missed = share(r => { const xs = Array.from({ length: 200 }, () => +(r.next() < 0.3)); return honestRange(xs, 0.05, 200).path.some(([a, b]) => a > 0.305 || b < 0.295); }, 250); assert.ok(missed <= 0.06, `missed ${missed}`);
});
test('welch agrees with a hand-worked case', () => { const w = welch([1, 2, 3, 4, 5], [2, 4, 6, 8, 10]); near(w.diff, 3, 1e-12); near(w.se, Math.sqrt(2.5), 1e-12); near(w.df, 3 ** 0 * 5.88235, 1e-4); });
test('the study plan is balanced', () => {
  const p = plan(3), count = h => p.cards.filter(c => c.how === h).length; assert.equal(p.cards.length, 40); assert.equal(count('mixed'), 20); assert.equal(p.test.length, 16);
  assert.equal(new Set([...p.mixed, ...p.alone]).size, 8);
});
test('the pretend crowd matches Kornell and Bjork 2008: 35%, 61%, 78 in 100', () => {
  const n = 3000; let a = 0, m = 0, w = 0; for (let s = 0; s < n; s++) { const r = imagine(s * 11 + 5); a += r.alone; m += r.mixed; w += r.mixed > r.alone; }
  near(a / n, 0.35, 0.03, 'one at a time'); near(m / n, 0.61, 0.03, 'mixed'); near(w / n, 0.78, 0.03, 'better mixed');
});
