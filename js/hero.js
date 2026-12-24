// You are the volunteer. Forty moths in two minutes, sixteen new ones to name, one guess, then the truth.
import { Stage, calm, warm } from './stage.js?v=5f2a0fb';
import { individual, paint, sprite, SPECIES } from './moth.js?v=5f2a0fb';
import { plan, imagine } from './learner.js?v=5f2a0fb';
import { freshSeed } from './rng.js?v=5f2a0fb';
import { keep } from './keep.js?v=5f2a0fb';

const $ = id => document.getElementById(id), wait = ms => new Promise(r => setTimeout(r, ms));
const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text !== undefined) e.textContent = text; return e; };
const LOOK = 2200; // milliseconds per moth
const big = new Map(); // close-up moths are heavy, so only the last few are kept
const picture = card => { const k = card.kind + ':' + card.seed; if (!big.has(k)) { big.set(k, sprite(individual(card.kind, card.seed), 230, 900)); if (big.size > 6) big.delete(big.keys().next().value); } return big.get(k); };

export function hero() {
  const root = $('hero'), inside = $('hero-in'), line = $('line'), ask = $('hero-ask'), tray = $('hero-tray');
  const q = new URLSearchParams(location.search), seed = +q.get('seed') || freshSeed(), order = plan(seed), quick = q.has('quick');
  const stage = new Stage(root.querySelector('canvas'), $('hero-sheet'), { sky: '#f58ba5', far: '#d2587d', near: '#7b7f23', front: '#2d3111', cord: true, lit: 0, onPull: light });
  let run = 0, felt = null;

  const greet = i => greet[i] || (greet[i] = sprite(individual(i % 8, i + 40), 60, 260)); warm(Array.from({ length: 26 }, (_, i) => () => greet(i)));
  const cord = $('cord');
  cord.addEventListener('pointerdown', e => { stage.knob.held = true; cord.setPointerCapture(e.pointerId); const b = stage.canvas.getBoundingClientRect(); stage.pointer = { x: e.clientX - b.left, y: e.clientY - b.top }; stage.downAt = stage.pointer.y; stage.wake(); });
  const drop = e => { if (!stage.knob.held) return; stage.knob.held = false; if (Math.abs((stage.pointer?.y ?? 0) - stage.downAt) < 8 && e.type === 'pointerup') tug(); stage.wake(); };
  cord.addEventListener('pointerup', drop); cord.addEventListener('pointercancel', drop);
  cord.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); tug(); } });
  function tug() { stage.knob.vy = 900; stage.wake(); setTimeout(light, 130); }

  function light() {
    if (root.classList.contains('lit')) return; root.classList.add('lit'); stage.lit = 1; stage.knob.done = true; stage.wake();
    const spots = []; for (let i = 0; i < 26; i++) { let u, v, n = 0; do { u = stage.r.range(0.07, 0.93); v = stage.r.range(0.2, 0.93); } while (n++ < 40 && spots.some(s => Math.hypot((s[0] - u) * 1.2, s[1] - v) < 0.15)); spots.push([u, v]); }
    spots.forEach(([u, v], i) => stage.send({ u, v, size: stage.r.range(0.05, 0.085) * Math.min(stage.want()[2], 620), delay: 0.15 + i * 0.07, pic: greet(i) }));
    line.textContent = 'Learn eight moths.'; ask.replaceChildren();
    const go = el('button', 'go', 'Go. It takes 2½ minutes.'), skip = el('button', 'soft', 'Watch someone else'); go.dataset.touch = ''; const row = el('div', 'row'); row.append(go, skip); ask.append(row);
    go.dataset.key = 'Enter'; go.onclick = () => study(++run); skip.onclick = () => pretend(++run); go.focus({ preventScroll: true });
  }

  function tag(how) { const t = el('div', 'how ' + how, how === 'mixed' ? 'all mixed up' : 'one kind at a time'); return t; }
  async function show(card, ms, me, left) {
    if (me !== run) return; const pic = picture(card); inside.replaceChildren(tag(card.how), corner(left), el('div', 'name', SPECIES[card.kind].name));
    for (const m of stage.moths) { stage.leave(m); m.rush = 2.2; } const m = stage.send({ u: 0.5, v: 0.45, size: size(), pic, from: [stage.w * (stage.r.chance(0.5) ? 0.02 : 0.98), stage.h * 0.2] }); m.still = true; m.vx = 0; hurry(m); await wait(ms);
  }
  const corner = left => { const d = el('div', 'dots'), q = el('button', 'quit', 'Stop'); q.type = 'button'; q.onclick = again; d.append(el('span', '', left), q); return d; }; // how many are left, and a way out
  function again() { run++; root.classList.remove('on', 'lit'); stage.under = null; stage.clear(); inside.replaceChildren(); stage.knob.gone = false; window.Amogh?.tuck(false); light(); }
  const size = () => { const b = stage.want(); return Math.min(b[2] * 0.40, b[3] * 0.31); };
  const hurry = m => { if (calm.matches) return; m.rush = 2.4; const b = stage.want(); m.x = b[0] + b[2] * (0.5 + (m.x < stage.w / 2 ? -0.3 : 0.3)); m.y = b[1] + b[3] * 0.25; m.a = 1; }; // big moths arrive from close by, so study time is spent looking

  async function study(me) {
    root.classList.add('on'); stage.knob.gone = true; window.Amogh?.tuck(); stage.clear(); setTimeout(() => picture(order.cards[0]), 60); await wait(500);
    inside.replaceChildren(el('div', 'big', 'Look at the wings, not the colour.')); await wait(quick ? 300 : 2300);
    for (let i = 0; i < order.cards.length; i++) { const after = order.cards[i + 1] || order.test[0]; setTimeout(() => picture(after), 900); await show(order.cards[i], quick ? 60 : LOOK, me, order.cards.length - i); }
    if (me === run) breather(me);
  }
  async function breather(me) { // clears the last moth from mind, as the original did
    stage.clear(); let n = 97; inside.replaceChildren(el('div', 'big top', 'Count down in threes.'), el('div', 'name', n)); inside.lastChild.style.margin = 'auto';
    for (let i = 0; i < 4; i++) { await wait(quick ? 50 : 1800); if (me !== run) return; inside.lastChild.textContent = i ? '?' : 94; } test(me);
  }
  async function test(me) {
    const hits = { mixed: [], alone: [] }; const names = [...order.mixed, ...order.alone].sort((a, b) => SPECIES[a].name < SPECIES[b].name ? -1 : 1);
    for (let i = 0; i < order.test.length; i++) {
      const c = order.test[i]; for (const m of stage.moths) { stage.leave(m); m.rush = 2.2; }
      const m = stage.send({ u: 0.5, v: 0.38, size: size(), pic: picture(c), from: [stage.w * 0.1, stage.h * 0.2] }); m.still = true; hurry(m); if (order.test[i + 1]) setTimeout(() => picture(order.test[i + 1]), 700);
      const top = corner(order.test.length - i), grid = el('div', 'names'); inside.replaceChildren(top, grid);
      if (!i) { const h = el('div', 'how', 'New moths. Same families.'); h.style.background = '#2d3111'; inside.prepend(h); }
      const said = await new Promise(done => { for (const [j, k] of names.entries()) { const b = el('button', '', SPECIES[k].name); b.dataset.touch = ''; b.dataset.key = j + 1; b.onclick = () => done([k, b]); grid.append(b); } });
      if (me !== run) return; hits[c.how].push(said[0] === c.kind); said[1].classList.add('hit'); await wait(quick ? 30 : 260);
    }
    stage.clear(); guess(me, hits);
  }
  function guess(me, hits) {
    inside.replaceChildren(el('div', 'big top', 'Which way taught you more?')); const g = el('div', 'gut');
    const strip = kinds => { const c = el('canvas'); c.width = 420; c.height = 300; const x = c.getContext('2d'); kinds.forEach((k, i) => { x.save(); x.translate(110 + (i % 2) * 200, 80 + (i > 1) * 145); paint(x, individual(k, 60 + i), 82, { detail: 160 }); x.restore(); }); return c; };
    const o = [['alone', 'one kind at a time', [order.alone[0], order.alone[0], order.alone[0], order.alone[0]]], ['same', 'about the same', [order.alone[0], order.alone[0], order.mixed[0], order.mixed[1]]], ['mixed', 'all mixed up', order.mixed]];
    for (const [j, [k, say, kinds]] of o.entries()) { const b = el('button'); b.dataset.touch = ''; b.dataset.key = j + 1; b.append(strip(kinds), say); b.onclick = () => { felt = k; reveal(me, hits); }; g.append(b); } inside.append(g);
  }
  async function reveal(me, hits, whose = 'you') {
    const n = h => hits[h].filter(Boolean).length, a = n('alone'), m = n('mixed'), won = a === m ? 'same' : m > a ? 'mixed' : 'alone'; if (whose === 'you') keep({ alone: a, mixed: m, felt, won });
    inside.replaceChildren(); const t = el('div', 'tally');
    for (const [h, say] of [['alone', 'one kind at a time'], ['mixed', 'all mixed up']]) { const d = el('div'); d.append(el('b', '', `${n(h)} of 8`), say); t.append(d); } t.style.color = '#2d3111'; inside.append(t); t.style.visibility = 'hidden';
    const spot = (c, i) => [0.25 + c * 0.5 + (i % 4 - 1.5) * 0.105, 0.3 + (i >> 2) * 0.15], big = Math.min(stage.want()[2] * 0.044, stage.want()[3] * 0.06);
    stage.under = (x, sx, sy, sw, sh) => { x.fillStyle = 'rgba(45,49,17,.13)'; for (const c of [0, 1]) for (let i = 0; i < 8; i++) { const [u, v] = spot(c, i); x.beginPath(); x.arc(sx + u * sw, sy + v * sh, big * 0.28, 0, 7); x.fill(); } };
    ['alone', 'mixed'].forEach((h, c) => { for (let i = 0; i < n(h); i++) { const [u, v] = spot(c, i); stage.send({ u, v, size: big, tone: h === 'mixed' ? 'pink' : 'olive', delay: 0.2 + i * 0.13 + c * 0.7 }); } });
    await wait(calm.matches ? 0 : 1900); if (me !== run) return; t.style.visibility = '';
    const say = whose === 'you' ? (felt === won ? 'Your gut was right.' : 'Your gut was wrong.') : won === 'mixed' ? 'Mixed won.' : won === 'same' ? 'A tie.' : 'One at a time won.';
    const next = el('button', 'go', 'See everyone'); next.dataset.touch = ''; next.dataset.key = 'Enter'; next.onclick = () => crowd(me, (m - a) / 8, whose); inside.prepend(el('div', 'big top', say)); inside.append(next); next.focus({ preventScroll: true });
  }
  async function crowd(me, mine, whose) {
    stage.clear(); stage.under = null; inside.replaceChildren(); await wait(350); if (me !== run) return;
    const N = 150, b = stage.want(), people = [], tall = {}; for (let i = 0; i < N; i++) { const r = imagine(seed % 9973 + i * 13 + 1), d = r.mixed - r.alone; people.push(d); tall[d] = (tall[d] || 0) + 1; }
    const room = b[2] * 0.054, most = Math.max(...Object.values(tall)); let per = 1, size = 0; // as big as the sheet allows
    for (let k = 1; k < 7; k++) { const s = Math.min(room / k / 2.02, b[3] * 0.52 / Math.ceil(most / k) / 1.5); if (s > size) { size = s; per = k; } }
    const cols = new Map(), spot = d => { const k = cols.get(d) || 0; cols.set(d, k + 1); return [0.5 + d * 0.44 + ((k % per) - (per - 1) / 2) * size * 2.02 / b[2], 0.84 - Math.floor(k / per) * size * 1.5 / b[3]]; };
    stage.under = (x, sx, sy, sw, sh) => { x.strokeStyle = 'rgba(45,49,17,.4)'; x.lineWidth = 2; x.setLineDash([3, 7]); x.beginPath(); x.moveTo(sx + sw / 2, sy + sh * 0.3); x.lineTo(sx + sw / 2, sy + sh * 0.88); x.stroke(); x.setLineDash([]); };
    people.forEach((d, i) => { const [u, v] = spot(d); stage.send({ u, v, size, tone: d > 0 ? 'pink' : d < 0 ? 'olive' : 'pale', delay: 0.02 * i }); });
    const [u, v] = spot(mine); stage.send({ u, v, size: Math.max(16, size * 2.1), tone: 'you', delay: calm.matches ? 0 : 4.2, z: 2 });
    const u2 = el('div', 'under'); u2.append(el('span', '', '← one at a time taught more'), el('i', '', 'pretend crowd, real odds'), el('span', '', 'mixed taught more →')); inside.append(u2);
    const h = el('div', 'big top', '78 in 100 learn more mixed.'); inside.prepend(h); await wait(calm.matches ? 2500 : 5600); if (me !== run) return;
    h.textContent = '78 in 100 say it’s no better.'; await wait(4200); if (me !== run) return;
    h.textContent = whose === 'you' ? 'The yellow one is you.' : 'The yellow one is theirs.';
    const n = el('button', 'go', 'So who do you trust?'); n.dataset.touch = ''; n.dataset.key = 'Enter'; n.style.marginBottom = '8%'; n.style.position = 'relative'; n.style.zIndex = 2; n.onclick = () => $('lab').scrollIntoView(); const redo = el('button', 'soft', whose === 'you' ? 'Again' : 'My turn'); redo.onclick = again; h.append(document.createElement('br'), n, redo); n.style.margin = '14px 18px 0 0'; window.Amogh?.tuck(false); inside.closest('section').dataset.done = 1;
  }
  async function pretend(me) { // a fast run-through with a pretend visitor in your place
    root.classList.add('on'); stage.knob.gone = true; window.Amogh?.tuck(); stage.clear(); await wait(300);
    for (let i = 0; i < 18; i++) await show(order.cards[i], i < 5 ? 420 : 200, me, 40 - i); if (me !== run) return; stage.clear();
    let s = 1, r; do r = imagine(s++); while (!(r.mixed - r.alone >= 0.25 && r.alone >= 0.25)); felt = 'alone';
    const mk = p => Array.from({ length: 8 }, (_, i) => i < Math.round(p * 8)); reveal(me, { mixed: mk(r.mixed), alone: mk(r.alone) }, 'them');
  }
  return stage;
}
