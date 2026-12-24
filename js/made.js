// Everything on this page runs on the same engine as the trials.
import { SOURCES } from './sources.js?v=5f2a0fb';
import { rng, freshSeed } from './rng.js?v=5f2a0fb';
import { trial, gap, peeker, SPREAD } from './world.js?v=5f2a0fb';
import { imagine, FIT } from './learner.js?v=5f2a0fb';
import { individual, wild, paint, sprite } from './moth.js?v=5f2a0fb';

const $ = id => document.getElementById(id);
for (const [say, url] of SOURCES) { const li = document.createElement('li'), a = document.createElement('a'); a.href = url; a.textContent = say; li.append(a); document.getElementById('sources').append(li); }

// ---- a moth you can bend
const big = $('big'), X = big.getContext('2d'); let g, asked = 0, count = 0, moved = false;
const numbers = o => typeof o === 'number' ? 1 : o && typeof o === 'object' ? Object.values(o).reduce((s, v) => s + numbers(v), 0) : 0;
const DIALS = [
  { say: 'Wing length', min: 0.8, max: 1.12, get: () => g.long, set: v => { g.long = v; } },
  { say: 'Eyespots', min: 0, max: 0.24, get: () => g.eye[3], set: v => { g.eye[3] = v; } },
  { say: 'Stripes', min: 0, max: 5, step: 1, get: () => g.bands.length, set: v => { g.bands = Array.from({ length: v }, (_, i) => ({ s: 0.34 + (i + 0.5) * 0.52 / v, w: 0.055, wave: 0.014, f: 1.7, p: i * 2 })); } },
  { say: 'Colour', min: -180, max: 180, get: () => 0, set: v => { for (const k of ['base', 'under', 'band']) g.col[k][0] = g.home[k] + v; } },
];
function draw() { asked = 0; const t = performance.now(); X.setTransform(1, 0, 0, 1, 0, 0); X.clearRect(0, 0, 1000, 840); X.translate(500, 455); paint(X, g, 400, { detail: 1100 }); X.getImageData(0, 0, 1, 1); const ms = performance.now() - t; if (moved) $('moth-say').textContent = `${count} numbers. Drawn in ${ms < 1 ? 'under 1' : Math.round(ms)} ms, on your device.`; }
const soon = () => { if (!asked) asked = requestAnimationFrame(draw); };
function fresh(seed) { g = individual(seed % 8, seed); if (!g.eye) g.eye = ['hind', 0.6, 0.45, 0.11]; g.home = { base: g.col.base[0], under: g.col.under[0], band: g.col.band[0] }; count = numbers({ ...g, home: 0 }) - 1; for (const d of DIALS) d.input.value = d.get(); soon(); }
for (const d of DIALS) { const l = document.createElement('label'); d.input = Object.assign(document.createElement('input'), { type: 'range' }); d.input.min = d.min; d.input.max = d.max; d.input.step = d.step || (d.max - d.min) / 200; l.append(d.say, d.input); $('dials').append(l); d.input.oninput = () => { moved = true; d.set(+d.input.value); count = numbers({ ...g, home: 0 }) - 1; soon(); }; }
$('another').onclick = () => { moved = true; fresh(freshSeed() % 100000); }; fresh(4);

// ---- one volunteer, added up
const PARTS = [['habits', '#7b7f23'], ['skill and luck', '#2d3111'], ['minutes', '#ffd95e'], ['the trick', '#c4123f']], stackup = $('stackup'); const luck = rng(freshSeed());
const bars = [...PARTS, ['score', '#fff8ef']].map(([say, colour]) => { const row = document.createElement('div'); row.className = 'slice'; row.innerHTML = '<span></span><div><i></i></div><b></b>'; row.firstChild.textContent = say; row.querySelector('i').style.background = colour; stackup.append(row); return row; });
function person() { const keen = luck.normal(), rest = luck.normal(), time = luck.int(9) + 6, parts = [0.55 * keen, 0.835 * rest, 0.11 * (time - 10), 0.5].map(v => Math.round(v * SPREAD)); let at = 50; const put = (row, a, b, say) => { const i = row.querySelector('i'); i.style.left = Math.max(0, Math.min(a, b)) + '%'; i.style.width = Math.max(0.8, Math.min(100, Math.max(a, b)) - Math.max(0, Math.min(a, b))) + '%'; row.lastChild.textContent = say; }; parts.forEach((v, k) => { put(bars[k], at, at + v, (v < 0 ? '−' : '+') + Math.abs(v)); at += v; }); at = Math.max(1, Math.min(99, at)); put(bars[4], 0, at, at); }
$('next-person').onclick = person; person();

// ---- what the crowd remembers: the same fade the memory model uses
for (const c of document.querySelectorAll('[data-row]')) { const x = c.getContext('2d'), same = c.dataset.row === 'alone'; for (let i = 0; i < 5; i++) { const s = sprite(individual(same ? 4 : [0, 2, 1, 3, 0][i], i + 3), 92, 320), W = s.wings.width / 2; x.globalAlpha = Math.max(0.03, same ? (1 - FIT.bored) ** i : 1); x.drawImage(s.wings, 120 + i * 240 - W, 100 - W); x.drawImage(s.body, 120 + i * 240 - W, 100 - W); } }

// ---- how a trial flows
{ const put = (x, tone, i, X, Y, s) => { const p = sprite(wild(i * 17 + 3, tone), s, 90); x.drawImage(p.wings, X - p.wings.width / 2, Y - p.wings.height / 2); x.drawImage(p.body, X - p.body.width / 2, Y - p.body.height / 2); }, word = (x, say, size, colour = '#2d3111') => { x.fillStyle = colour; x.textAlign = 'center'; x.font = `800 ${size}px "Anek Latin"`; x.fillText(say, 120, 100 + size * 0.3); };
  const STEPS = [['A number', x => word(x, '48213', 74)], ['Volunteers', x => { for (let i = 0; i < 9; i++) put(x, 'pale', i, 50 + (i % 3) * 70, 40 + Math.floor(i / 3) * 60, 30); }], ['A trial', x => { for (let i = 0; i < 8; i++) put(x, i < 4 ? 'olive' : 'pink', i, (i < 4 ? 45 : 150) + (i % 2) * 52, (i < 4 ? 90 : 45) + Math.floor(i % 4 / 2) * 55, 26); }], ['The sums', x => word(x, '+7', 120, '#c4123f')], ['The sheet', x => { x.fillStyle = '#ffd95e'; x.fillRect(35, 20, 170, 150); x.strokeStyle = '#2d3111'; x.lineWidth = 8; x.lineCap = 'round'; x.beginPath(); x.moveTo(22, 185); x.lineTo(22, 14); x.lineTo(218, 14); x.lineTo(218, 185); x.stroke(); put(x, 'pink', 2, 120, 96, 52); }]];
  document.fonts.load('800 80px "Anek Latin"').finally(() => { for (const [say, f] of STEPS) { const d = document.createElement('div'), c = Object.assign(document.createElement('canvas'), { width: 240, height: 200 }); c.setAttribute('aria-hidden', 'true'); f(c.getContext('2d')); const b = document.createElement('b'); b.textContent = say; d.append(c, b); $('map').append(d); } }); }

// each check: what it should be, and one small piece of the work, repeated between frames so the page never freezes
const crowd = { alone: 0, mixed: 0, better: 0 };
const CHECKS = [
  { say: 'One at a time, right answers', want: 35, n: 1500, one: s => { const p = imagine(s); crowd.alone += p.alone; crowd.mixed += p.mixed; crowd.better += p.mixed > p.alone; return p.alone; } },
  { say: 'Mixed up, right answers', want: 61, from: () => crowd.mixed / 1500 },
  { say: 'People who did better mixed', want: 78, from: () => crowd.better / 1500 },
  { say: 'Fair trial of nothing, fooled', want: 5, n: 3000, one: s => +(gap(trial(rng(s), { n: 80 })).p < 0.05) },
  { say: 'Stopping when it looks good, fooled', want: 5, n: 1500, one: s => +(peeker(rng(s), { pairs: 100 }) > 0) },
  { say: 'The betting purse, fooled', want: 5, n: 600, one: s => +(peeker(rng(s), { pairs: 1000, how: 'bet' }) > 0), most: true },
];
const rows = CHECKS.map(c => { const d = document.createElement('div'); d.className = 'check'; d.innerHTML = '<span></span><div class="bars"><i class="want"></i><i class="got" style="width:0"></i></div><div class="num">…<small></small></div>'; d.firstChild.textContent = c.say; d.querySelector('.want').style.width = c.want + '%'; d.querySelector('small').textContent = (c.want > 5 ? 'real study ' : c.most ? 'at most ' : 'should be ') + c.want; document.getElementById('checks').append(d); return d; });
const show = (i, v) => { rows[i].querySelector('.got').style.width = v * 100 + '%'; rows[i].querySelector('.num').firstChild.data = Math.round(v * 100) + '%'; };
const again = document.getElementById('rerun'), frame = () => new Promise(ok => { requestAnimationFrame(ok); setTimeout(ok, 120); });
async function run() {
  again.disabled = true; again.textContent = 'Working it out'; crowd.alone = crowd.mixed = crowd.better = 0; const seed = freshSeed() % 1e6;
  for (const [i, c] of CHECKS.entries()) { if (c.from) { show(i, c.from()); continue; } let k = 0; for (let j = 0; j < c.n;) { const t = performance.now(); do k += c.one(seed + j++ * 13); while (j < c.n && performance.now() - t < 7); await frame(); } show(i, k / c.n); }
  again.disabled = false; again.textContent = 'Run them again';
}
again.onclick = run; new IntersectionObserver((e, o) => { if (e.at(-1).isIntersecting) { o.disconnect(); run(); } }).observe(document.getElementById('checks'));
