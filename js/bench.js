// Your own trial, on a study method that real researchers have tested.
import { Stage } from './stage.js?v=5f2a0fb';
import { rng, freshSeed } from './rng.js?v=5f2a0fb';
import { trial, gap, pair, SPREAD } from './world.js?v=5f2a0fb';
import { welch } from './stats.js?v=5f2a0fb';
import { el, button, wait, seat, averages, candles, slider } from './show.js?v=5f2a0fb';

const $ = id => document.getElementById(id);
const pic = d => `<svg viewBox="0 0 52 42" fill="none" stroke="currentColor" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
// g: how much each way helped in published reviews, in spreads.
export const WAYS = [
  { id: 'test', name: 'test yourself', old: 'read it again', g: 0.51, pic: '<rect x="7" y="5" width="38" height="32" rx="5"/><path d="M20 16c0-8 13-7 12 0-1 4-6 4-6 8M26 30v.5"/>' },
  { id: 'space', name: 'spread it out', old: 'all in one go', g: 0.74, pic: '<path d="M7 34V18M20 34V8M33 34V18M46 34V8"/>' },
  { id: 'mix', name: 'mix it up', old: 'one kind at a time', g: 0.42, pic: '<path d="M5 31h8c12 0 14-20 26-20h7M40 5l7 6-7 6M5 11h8c5 0 8 4 11 8M30 27c3 3 6 4 9 4h7M40 25l7 6-7 6"/>' },
  { id: 'guess', name: 'guess first', old: 'just read it', g: 0.54, pic: '<path d="M7 7h38v23H27l-9 8v-8H7zM18 19h.5M26 19h.5M34 19h.5"/>' },
  { id: 'mark', name: 'highlighter', old: 'no highlighter', g: 0.36, pic: '<path d="M10 28 32 6l9 9-22 22H10zM27 11l9 9M30 38h16"/>' },
  { id: 'lofi', name: 'lo-fi music', old: 'silence', g: 0, pic: '<path d="M8 28v-6a18 16 0 0 1 36 0v6M8 25h7v12H8zM37 25h7v12h-7z"/>' },
];

export function bench() {
  const root = $('bench'), box = $('bench-in'), tray = $('bench-tray'), r = rng(freshSeed()); let run = 0;
  const stage = new Stage(root.querySelector('canvas'), $('bench-sheet'), { sky: '#4f1c42', far: '#6b2756', near: '#38122f', front: '#240a24' });
  const d = { way: 0, coin: 0, peek: 1, n: 16, minutes: [6, 12] };
  const h = new URLSearchParams(location.hash.slice(1)); if (h.has('way')) { d.way = Math.max(0, WAYS.findIndex(w => w.id === h.get('way'))); d.coin = +(h.get('coin') === '1'); d.peek = +(h.get('peek') === '1'); d.n = Math.max(4, Math.min(300, parseInt(h.get('n')) || 16)); const m = (h.get('min') || '').split('-').map(Number); if (m.length === 2 && m.every(v => v >= 2 && v <= 20)) d.minutes = m; }

  const ways = WAYS.map((w, i) => { const b = button('', '', () => { d.way = i; clean(); }); b.innerHTML = pic(w.pic); b.append(w.name); b.dataset.key = i + 1; $('ways').append(b); return b; });
  const LAMPS = [['coin', () => d.coin], ['minutes', () => d.minutes[0] === d.minutes[1]], ['moths', () => d.n >= 100], ['one look', () => !d.peek]];
  const lamps = LAMPS.map(([say]) => { const s = el('span'); s.append(el('i'), say); $('lights').append(s); return s; });
  const row = el('div', 'flips'), coin = button('', '', () => { d.coin ^= 1; clean(); }), peek = button('', '', () => { d.peek ^= 1; clean(); }); row.append(coin, peek);
  const two = el('div', 'row'); two.append(candles(d.minutes, () => clean()), slider(4, 300, d.n, 'moths', 'Number of moths', v => { d.n = v; clean(); })); two.className = 'row dials';
  const go = button('Run it', 'go', () => release()), dud = button('What if it did nothing?', 'soft', () => placebo()), send = button('Send it', 'soft', async () => { const url = location.origin + location.pathname + '#' + new URLSearchParams({ way: WAYS[d.way].id, coin: d.coin, peek: d.peek, n: d.n, min: d.minutes.join('-') }); try { if (navigator.share && matchMedia('(pointer: coarse)').matches) await navigator.share({ url, title: 'Is this a fair trial?' }); else { await navigator.clipboard.writeText(url); send.textContent = 'Link copied'; setTimeout(() => { send.textContent = 'Send it'; }, 1800); } } catch (e) { if (e.name !== 'AbortError') prompt('Copy this link', url); } });
  const acts = el('div', 'row'); acts.append(go, dud, send); tray.append(two, row, acts);

  function clean() {
    run++; if (stage.moths.length) stage.clear(); stage.under = null; box.replaceChildren(el('div', 'hint', 'Nobody has tried it yet')); draw();
  }
  function draw() {
    const w = WAYS[d.way]; ways.forEach((b, i) => b.setAttribute('aria-pressed', i === d.way)); $('bench-old').textContent = w.old; $('bench-new').textContent = w.name;
    coin.textContent = d.coin ? 'a coin decides' : 'they choose sides'; coin.setAttribute('aria-pressed', !!d.coin); peek.textContent = d.peek ? 'stop when it looks good' : 'look once, at the end'; peek.setAttribute('aria-pressed', !d.peek);
    lamps.forEach((s, i) => { const ok = !!LAMPS[i][1](); s.className = ok ? 'ok' : ''; s.setAttribute('aria-label', `${LAMPS[i][0]}: ${ok ? 'yes' : 'no'}`); });
    const lit = LAMPS.filter(l => l[1]()).length; $('bench-line').textContent = lit === 4 ? 'All four lamps. Run it.' : 'Light all four lamps.';
  }
  function experiment(effect) { // follows the design exactly, flaws included
    const make = n => trial(r, { n, effect, draw: d.coin ? 'coin' : 'pick', minutes: d.minutes }); if (!d.peek) return make(d.n); const all = make(d.n), some = []; for (const p of all) { some.push(p); if (some.length >= 10 && gap(some).p < 0.05) break; } return some;
  }
  async function release() {
    const id = ++run, w = WAYS[d.way]; stage.clear(); box.replaceChildren(); stage.under = null; await wait(250); if (id !== run) return; let people = experiment(w.g); while (!people.some(p => p.arm) || people.every(p => p.arm)) people = trial(r, { n: Math.max(6, d.n), effect: w.g, minutes: d.minutes });
    const low = stage.want()[3] < 300 ? 0.56 : 0.74; people.forEach(p => { p.score *= low; }); seat(stage, people); await wait(2300); if (id !== run) return; people.forEach(p => { p.score /= low; }); const g = Math.round(gap(people).diff), real = Math.round(w.g * SPREAD), sign = v => v > 0 ? '+' + v : v;
    const a = el('div', 'answer'), one = el('div'), two = el('div', 't'); one.append(el('b', '', sign(g)), 'your trial'); two.append(el('b', '', sign(real)), 'real studies'); a.append(one, two); box.append(a);
    const fair = LAMPS.every(l => l[1]()); $('bench-line').textContent = Math.abs(g - real) <= 4 ? fair ? 'You found the truth.' : 'Right, by luck.' : fair ? 'Fair, but unlucky. Again?' : Math.abs(g) > Math.abs(real) ? 'Your trial made it up.' : 'Your trial missed it.';
  }
  async function placebo() { // a hundred trials of a method that does nothing, run with this same design
    const id = ++run; stage.clear(); box.replaceChildren(); stage.under = null; await wait(250); if (id !== run) return; const gs = []; let wins = 0; for (let i = 0; i < 100; i++) { const w = gap(experiment(0)), win = w.p < 0.05 && w.diff > 0; wins += win; gs.push(win); }
    const b = stage.want(), cols = b[2] > b[3] * 0.8 ? 12 : 10, rows = Math.ceil(100 / cols), size = Math.min(b[2] / cols / 2.4, b[3] * 0.5 / rows / 1.7);
    gs.sort((x, y) => y - x).forEach((win, i) => stage.send({ u: 0.5 + (i % cols - (cols - 1) / 2) * 0.93 / cols, v: 0.4 + Math.floor(i / cols) * 0.5 / rows, size, tone: win ? 'pink' : 'pale', delay: i * 0.014 })); await wait(2700); if (id !== run) return;
    const t = el('div', 'big top', `${wins} of 100 say it works.`); t.style.cssText = 'text-align:center;top:21%'; box.append(t); $('bench-line').textContent = wins > 8 ? 'Your trial invents winners.' : 'Your trial is hard to fool.';
  }
  coin.dataset.key = 'c'; clean(); if (h.has('way')) requestAnimationFrame(() => root.scrollIntoView()); return { stage, release, placebo, design: d };
}
