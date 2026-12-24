// The start page: three small loops that really run, and one guess.
import { Stage, calm, warm } from './stage.js?v=5f2a0fb';
import { rng, freshSeed } from './rng.js?v=5f2a0fb';
import { trial, peeker, scores } from './world.js?v=5f2a0fb';
import { individual, wild, sprite, SPECIES } from './moth.js?v=5f2a0fb';
import { seats, height, PINK, OLIVE } from './show.js?v=5f2a0fb';
import { mean } from './stats.js?v=5f2a0fb';
import { kept } from './keep.js?v=5f2a0fb';

const $ = q => document.querySelector(q), r = rng(freshSeed()), sleep = ms => new Promise(ok => setTimeout(ok, ms));
const stageIn = (el, look) => new Stage(el.querySelector('canvas'), el.querySelector('.sheet'), look);
// a loop that rests while nobody can see it
async function loop(stage, act) { for (let i = 0; ; i++) { while (!stage.seen || document.hidden) await sleep(250); await act(i); if (calm.matches) return; } }

if (kept().seen) { const s = $('#skip'); s.textContent = 'Welcome back. Skip to the trials'; }
warm();

// a trial, over and over: moths split into two sides, then the averages drop
const DUSK = { sky: '#f58ba5', far: '#d2587d', near: '#7b7f23', front: '#2d3111' }, NIGHT = { sky: '#8e1f4c', far: '#6b1642', near: '#521036', front: '#3a0f2c' };
const top = stageIn($('#top'), DUSK);
const run = (stage, n, size, effect, base = 0) => { const people = trial(r, { n, effect }); people.forEach(p => { p.score += base; }); const at = seats(stage, people, size); people.forEach((p, i) => { const [u, v] = at.get(p); p.moth = stage.send({ u, v, size, tone: p.arm ? 'pink' : 'olive', delay: i / n * 1.6 }); }); return people; };
const drop = (stage, people) => { const m = [0, 1].map(a => { const s = scores(people, a); return s.length ? mean(s) : 50; }); stage.string('a', 0.04, 0.46, height(m[0]), OLIVE); stage.string('b', 0.54, 0.96, height(m[1]), PINK); };
loop(top, async () => { const b = top.want(), size = Math.max(9, Math.min(19, Math.sqrt(b[2] * b[3]) / 34)), people = run(top, b[2] < 420 ? 44 : 64, size, 0.9); await sleep(4200); drop(top, people); await sleep(4200); if (!calm.matches) { top.clear(); await sleep(1500); } });

// 1. one moth at a time, with its name
const pics = [...document.querySelectorAll('.pic')], one = stageIn(pics[0], { ...DUSK, front: '#2d3111' });
let name = ''; one.under = (x, sx, sy, sw, sh) => { x.fillStyle = '#2d3111'; x.textAlign = 'center'; x.font = `800 ${sw * 0.17}px "Anek Latin"`; x.fillText(name, sx + sw / 2, sy + sh * 0.93); };
loop(one, async i => { const kind = [0, 4, 1, 2, 6, 3, 5, 7][i % 8], b = one.want(); for (const m of one.moths) { one.leave(m); m.rush = 2; } name = SPECIES[kind].name; one.repaint(); const m = one.send({ u: 0.5, v: 0.41, size: b[3] * 0.29, pic: sprite(individual(kind, i + 5), 130, 420), from: [i % 2 ? one.w * 0.1 : one.w * 0.9, one.h * 0.1] }); m.rush = 2; await sleep(1900); });

// 2. a gap that vanishes once the sides are fair
const two = stageIn(pics[1], NIGHT);
loop(two, async () => {
  const b = two.want(), size = b[2] / 30, people = trial(r, { n: 46 }), base = people.map(p => p.score); for (const a of [0, 1]) { const m = mean(scores(people, a)); people.forEach((p, i) => { if (p.arm === a) base[i] += 47 - m; }); }
  const set = up => people.forEach((p, i) => { p.score = base[i] + (p.arm ? up : 0); }); set(20); const at = seats(two, people, size); people.forEach((p, i) => { p.moth = two.send({ u: at.get(p)[0], v: at.get(p)[1], size, tone: p.arm ? 'pink' : 'olive', delay: i * 0.02 }); });
  await sleep(2400); drop(two, people); await sleep(1700); set(0); const to = seats(two, people, size); people.forEach(p => two.move(p.moth, ...to.get(p))); await sleep(700); drop(two, people); await sleep(2600); if (!calm.matches) { two.clear(); await sleep(1100); }
});

// 3. four lamps light, then the trial runs
const three = stageIn(pics[2], { sky: '#4f1c42', far: '#6b2756', near: '#38122f', front: '#240a24' }); let lit = 0;
three.under = (x, sx, sy, sw, sh) => { for (let i = 0; i < 4; i++) { const X = sx + sw * (0.17 + i * 0.22), Y = sy + sh * 0.13, s = sw * 0.045; if (i < lit) { x.fillStyle = '#ffc21f55'; x.beginPath(); x.arc(X, Y, s * 2.1, 0, 7); x.fill(); } x.fillStyle = i < lit ? '#ffc21f' : '#b9a5a5'; x.strokeStyle = '#2d3111'; x.lineWidth = s * 0.34; x.beginPath(); x.roundRect(X - s, Y - s * 1.25, s * 2, s * 2.5, s * 0.7); x.fill(); x.stroke(); } };
loop(three, async () => { for (lit = calm.matches ? 4 : 0; lit < 4; lit++) { three.repaint(); await sleep(420); } three.repaint(); const people = run(three, 46, three.want()[2] / 32, 0.8, -9); await sleep(3000); drop(three, people); await sleep(2600); if (!calm.matches) { three.clear(); lit = 0; three.repaint(); await sleep(900); } });

// the guess: a hundred real runs of a method that does nothing
const guess = stageIn($('#guess'), { sky: '#4f1c42', far: '#6b2756', near: '#38122f', front: '#240a24' }), hung = []; let busy = 0;
const place = i => { const b = guess.want(), cols = 10, rows = 10; return { u: 0.5 + (i % cols - (cols - 1) / 2) * 0.93 / cols, v: 0.13 + Math.floor(i / cols) * 0.8 / rows, size: Math.min(b[2] / cols / 2.4, b[3] * 0.8 / rows / 1.75) }; };
const seen = new IntersectionObserver(e => { if (!e.at(-1).isIntersecting) return; seen.disconnect(); for (let i = 0; i < 100; i++) hung.push(guess.send({ ...place(i), tone: 'pale', delay: i * 0.012 })); }, { threshold: 0.25 }); seen.observe($('#guess'));
for (const b of $('#picks').children) b.onclick = async () => {
  const me = ++busy, said = +b.dataset.n; for (const o of $('#picks').children) o.setAttribute('aria-pressed', o === b);
  hung.forEach((m, i) => { if (m.tone === 'pink') { guess.leave(m); hung[i] = guess.send({ ...place(i), tone: 'pale' }); } }); $('#ask').textContent = 'Watch them stop early.'; $('#ask2').textContent = 'Pink moths say it works.';
  let k = 0; const fooled = Array.from({ length: 100 }, () => peeker(r, { pairs: 100 }) > 0);
  for (let i = 0; i < 100; i++) if (fooled[i]) { k++; const old = hung[i]; guess.leave(old); hung[i] = guess.send({ ...place(i), tone: 'pink' }); if (!calm.matches) await sleep(70); if (me !== busy) return; }
  await sleep(calm.matches ? 0 : 1100); if (me !== busy) return; $('#ask').textContent = `${k} say it works.`; $('#ask2').textContent = said === 30 ? 'You saw it coming. Luck looks like proof if you stop at the right moment.' : 'Luck looks like proof if you stop at the right moment. It should be about 5.';
};

// three small pictures of the other pages
document.fonts.load('800 80px "Anek Latin"').finally(() => { for (const c of document.querySelectorAll('[data-draw]')) { const x = c.getContext('2d'), kind = c.dataset.draw, put = (tone, i, X, Y, s, d = 120) => { const p = sprite(wild(i * 17 + 3, tone), s, d); x.drawImage(p.wings, X - p.wings.width / 2, Y - p.wings.height / 2); x.drawImage(p.body, X - p.body.width / 2, Y - p.body.height / 2); };
  x.fillStyle = { product: '#b5305c', about: '#4f1c42', made: '#ffe3a1' }[kind]; x.fillRect(0, 0, 640, 440); x.textAlign = 'center';
  if (kind === 'product') { x.fillStyle = '#fff8ef'; x.font = '800 210px "Anek Latin"'; x.fillText('+31', 320, 250); x.strokeStyle = '#ffd95e'; x.lineWidth = 22; x.lineCap = 'round'; x.beginPath(); x.moveTo(120, 215); x.lineTo(520, 165); x.stroke(); for (let i = 0; i < 4; i++) { x.fillStyle = '#ffc21f'; x.beginPath(); x.roundRect(170 + i * 82, 318, 52, 66, 18); x.fill(); } }
  if (kind === 'about') for (let i = 0; i < 50; i++) { const col = i % 10, row = Math.floor(i / 10), left = col < 5, n = row * 5 + col % 5; put(n < (left ? 5.5 : 19.5) ? 'pink' : 'olive', i % 9, 58 + col * 54 + (left ? 0 : 40), 62 + row * 78, 27, 60); }
  if (kind === 'made') { const p = sprite(individual(5, 3), 170, 700), W = p.wings.width / 2; x.drawImage(p.wings, 210 - W, 235 - W); x.drawImage(p.body, 210 - W, 235 - W); x.lineCap = 'round'; for (let i = 0; i < 3; i++) { x.strokeStyle = '#2d3111'; x.lineWidth = 10; x.beginPath(); x.moveTo(450, 130 + i * 90); x.lineTo(590, 130 + i * 90); x.stroke(); x.fillStyle = '#c4123f'; x.beginPath(); x.arc([560, 480, 530][i], 130 + i * 90, 23, 0, 7); x.fill(); } }
} });
addEventListener('keydown', e => { if (e.key === 'Escape') location.href = 'play.html#trials'; });
