// The checks on this page are run here, on the reader's device, with the same engine the trials use.
import { SOURCES } from './sources.js';
import { rng, freshSeed } from './rng.js';
import { trial, gap, peeker } from './world.js';
import { imagine } from './learner.js';
import { sprite, wild } from './moth.js';

for (const [say, url] of SOURCES) { const li = document.createElement('li'), a = document.createElement('a'); a.href = url; a.textContent = say; li.append(a); document.getElementById('sources').append(li); }

// crowd, coin, two groups
{ const c = document.getElementById('split'), x = c.getContext('2d'), r = rng(8), S = {}; const moth = (tone, X, Y, s = 24) => { const k = tone + r.int(6), p = S[k] || (S[k] = sprite(wild(r.int(90), tone), s, 90)); x.drawImage(p.wings, X - p.wings.width / 2, Y - p.wings.height / 2); x.drawImage(p.body, X - p.body.width / 2, Y - p.body.height / 2); };
  for (let i = 0; i < 30; i++) moth('pale', 60 + (i % 6) * 62, 75 + Math.floor(i / 6) * 70); for (let i = 0; i < 15; i++) { moth('olive', 830 + (i % 5) * 72, 55 + Math.floor(i / 5) * 58); moth('pink', 830 + (i % 5) * 72, 265 + Math.floor(i / 5) * 58); }
  x.strokeStyle = '#2d3111'; x.lineWidth = 7; x.lineCap = 'round'; const line = (...p) => { x.beginPath(); x.moveTo(p[0], p[1]); x.bezierCurveTo(...p.slice(2)); x.stroke(); }; line(420, 215, 440, 215, 460, 215, 480, 215); line(655, 190, 710, 180, 710, 113, 775, 113); line(655, 240, 710, 250, 710, 323, 775, 323);
  x.fillStyle = '#e7ad25'; x.beginPath(); x.arc(567, 215, 74, 0, 7); x.fill(); x.fillStyle = '#ffd95e'; x.beginPath(); x.arc(567, 215, 62, 0, 7); x.fill(); document.fonts.load('800 38px "Anek Latin"').finally(() => { x.fillStyle = '#2d3111'; x.textAlign = 'center'; x.font = '800 38px "Anek Latin"'; x.fillText('coin', 567, 226); }); }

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
