// A pretend learner. It looks at the same moths in the same order as a person, stores what it noticed,
// and names new moths by how much they resemble the stored ones.
// The one idea in it (Carvalho and Goldstone's sequential attention): you notice what CHANGED since the
// last moth. If the last one had another name, the change you notice is the one that matters.
// And the fifth moth in a row with the same name gets less of a look than the first.
import { SPECIES } from './moth.js?v=5f2a0fb';
import { rng } from './rng.js?v=5f2a0fb';

// What can be seen on a moth, as plain numbers. Shade and size are there too, as distractions.
const LOOK = SPECIES.map(s => [s.group * 3, s.bands.length === 1 ? 0 : s.bands.length === 2 ? 1 : 2, s.eye ? (s.eye[0] === 'fore' ? 1 : -1) : 0, s.eye && s.eye[0] === 'fore' ? (s.eye[1] > 0.5 ? 1 : 0) : 0.5, s.scallop ? 1 : 0, s.dots ? 1 : 0]);
export const see = (kind, r) => [...LOOK[kind].map(v => v + r.normal(0, 0.16)), r.normal(0, 0.9), r.normal(0, 0.9)];

// Tuned so a crowd of them gives the three numbers Kornell and Bjork (2008) got from 120 people:
// 35% right one kind at a time, 61% right mixed, and 78 in 100 people better off mixed.
export const FIT = { notice: 0.35, fresh: 0.3, sharp: 1.02, slip: 0.05, spread: 0.5, bored: 0.75, vary: 0.5 };

export function plan(seed, perKind = 5) { // the order of study: blocks of one kind, with rounds of the mixed kinds between them
  const r = rng(seed), mixedGroup = r.int(2), ids = [0, 1, 2, 3].map(i => i), mixed = r.shuffle(ids.map(i => i + mixedGroup * 4)), alone = r.shuffle(ids.map(i => i + (1 - mixedGroup) * 4));
  const cards = []; let last = -1, n = 1;
  for (let round = 0; round < perKind; round++) {
    let order = r.shuffle(mixed); if (order[0] === last) order.push(order.shift()); last = order[3];
    for (const kind of order) cards.push({ kind, how: 'mixed', seed: seed % 1e6 + n++ });
    if (round < 4) for (let i = 0; i < perKind; i++) cards.push({ kind: alone[round], how: 'alone', seed: seed % 1e6 + n++ });
  }
  const test = [0, 1].flatMap(() => r.shuffle([...mixed, ...alone])).map(kind => ({ kind, how: mixed.includes(kind) ? 'mixed' : 'alone', seed: seed % 1e6 + n++ }));
  return { cards, test, mixed, alone };
}

export function imagine(seed, fit = FIT, order = plan(seed)) {
  const r = rng(seed ^ 0x5bd1e995), sharp = fit.sharp * Math.exp(r.normal(0, fit.spread)), heed = fit.fresh * Math.max(-0.5, 1 + r.normal(0, fit.vary)), tire = Math.min(0.95, Math.max(0, fit.bored * (1 + r.normal(0, fit.vary)))), memory = []; let prev = null, run = 0;
  for (const c of order.cards) {
    const x = see(c.kind, r); run = prev && prev.kind === c.kind ? run + 1 : 0;
    // attention: on what differs when the name changed, on what stayed when it did not
    const w = x.map((v, i) => {
      if (!prev) return fit.notice;
      const changed = Math.abs(v - prev.x[i]) > 0.5, newName = prev.kind !== c.kind;
      return Math.max(0, fit.notice + (newName === changed ? heed : -heed) * (newName ? 1 : 0.6));
    });
    memory.push({ kind: c.kind, x, w, strong: (1 - tire) ** run }); prev = memory.at(-1);
  }
  const hits = { mixed: 0, alone: 0 }, of = { mixed: 0, alone: 0 };
  for (const q of order.test) {
    const x = see(q.kind, r), like = new Float64Array(8);
    for (const m of memory) { let d = 0; for (let i = 0; i < x.length; i++) d += m.w[i] * (x[i] - m.x[i]) ** 2; like[m.kind] += m.strong * Math.exp(-sharp * d); }
    let total = 0; for (const v of like) total += v;
    let answer = r.int(8);
    if (total > 1e-12 && !r.chance(fit.slip)) { let u = r.next() * total; for (answer = 0; answer < 7 && (u -= like[answer]) > 0; answer++); }
    of[q.how]++; if (answer === q.kind) hits[q.how]++;
  }
  return { mixed: hits.mixed / of.mixed, alone: hits.alone / of.alone };
}
