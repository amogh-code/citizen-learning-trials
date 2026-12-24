// Shared ways of putting a trial on the sheet: two columns of moths, a string at each average.
import { stack, calm } from './stage.js?v=5f2a0fb';
import { scores } from './world.js?v=5f2a0fb';
import { mean } from './stats.js?v=5f2a0fb';

export const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text !== undefined) e.textContent = text; return e; };
export const button = (say, cls, fn) => { const b = el('button', cls, say); b.type = 'button'; b.dataset.touch = ''; b.onclick = fn; return b; };
export const wait = ms => new Promise(r => setTimeout(r, calm.matches ? Math.min(ms, 60) : ms));
export const PINK = '#c4123f', OLIVE = '#62661a';
const U = [0.26, 0.74], TOP = 0.09, BOTTOM = 0.87;
export const height = v => BOTTOM - v / 100 * (BOTTOM - TOP);

export function sizeFor(stage, n) { const b = stage.want(); return Math.max(5, Math.min(22, Math.sqrt(b[2] * b[3] / Math.max(12, n)) * 0.17)); }
// Works out where everyone sits. Scores run up the sheet.
export function seats(stage, people, size) {
  const b = stage.want(), out = new Map();
  for (const arm of [0, 1]) { const mine = people.filter(p => p.arm === arm); stack(mine.map(p => p.score), { u: U[arm], width: 0.42, size, w: b[2], h: b[3], lo: 0, hi: 100, top: TOP, bottom: BOTTOM }).forEach((s, i) => out.set(mine[i], s)); }
  return out;
}
export function seat(stage, people, { tone, size = sizeFor(stage, people.length), stagger = 0.9 } = {}) {
  const at = seats(stage, people, size);
  people.forEach((p, i) => { const [u, v] = at.get(p); p.moth = stage.send({ u, v, size, data: p, tone: tone ? tone(p) : p.arm ? 'pink' : 'olive', delay: i / people.length * stagger }); });
}
export function averages(stage, people, { all = false, say = true } = {}) {
  const m = [0, 1].map(a => { const s = scores(people, a, all); return s.length ? mean(s) : 50; });
  stage.string('a', 0.03, 0.47, height(m[0]), OLIVE, say ? 'average ' + Math.round(m[0]) : ''); stage.string('b', 0.53, 0.97, height(m[1]), PINK, say ? 'average ' + Math.round(m[1]) : '');
  return Math.round(m[1]) - Math.round(m[0]);
}
export function stamp(box, say) { box.querySelector('.stamp')?.remove(); const s = el('div', 'stamp', say); box.append(s); return s; }
export const points = g => g === 0 ? 'no gap' : `${Math.abs(g)} point${Math.abs(g) === 1 ? '' : 's'}`;

// Two candles for study minutes. Drag one, or use the arrow keys.
export function candles(minutes, onChange) {
  const box = el('div', 'candles');
  const parts = ['usual', 'new'].map((which, i) => {
    const c = el('button', 'candle ' + which); c.type = 'button'; c.setAttribute('role', 'slider'); c.setAttribute('aria-valuemin', 2); c.setAttribute('aria-valuemax', 20); c.setAttribute('aria-label', `Study minutes, ${which} way`); let y0 = 0, m0 = 0, on = false;
    const set = v => { v = Math.max(2, Math.min(20, Math.round(v))); if (v !== minutes[i]) { minutes[i] = v; draw(); onChange(minutes); } };
    c.onpointerdown = e => { on = true; y0 = e.clientY; m0 = minutes[i]; c.setPointerCapture(e.pointerId); }; c.onpointermove = e => { if (on) set(m0 + (y0 - e.clientY) / (box.clientHeight - 50) * 20); }; c.onpointerup = c.onpointercancel = () => { on = false; };
    c.onkeydown = e => { const d = { ArrowUp: 1, ArrowRight: 1, ArrowDown: -1, ArrowLeft: -1 }[e.key]; if (d) { e.preventDefault(); set(minutes[i] + d); } };
    box.append(c); return c;
  });
  function draw() { parts.forEach((c, i) => { c.style.height = `calc((100% - 50px) * ${minutes[i] / 20} + 20px)`; c.textContent = minutes[i]; c.setAttribute('aria-valuenow', minutes[i]); }); }
  draw(); return box;
}
export function slider(from, to, value, unit, label, onChange) { // counts grow by the same share each step, so 4 to 8 feels like 100 to 200
  const box = el('label', 'slide'), b = el('b', '', value), i = el('input'); i.type = 'range'; i.min = 0; i.max = 100; i.setAttribute('aria-label', label); const k = Math.log(to / from) / 100; i.value = Math.log(value / from) / k;
  i.oninput = () => { const v = Math.round(from * Math.exp(i.value * k) / 2) * 2; b.textContent = v; i.setAttribute('aria-valuetext', `${v} ${unit}`); onChange(v); }; const line = el('span', '', unit); box.append(b, line, i); return box;
}
