// A boast, taken apart. The same 160 pretend moths stay throughout: each question removes one unfair thing.
import { Stage, calm, warm } from './stage.js?v=5f2a0fb';
import { rng } from './rng.js?v=5f2a0fb';
import { SPREAD } from './world.js?v=5f2a0fb';
import { mean } from './stats.js?v=5f2a0fb';
import { seats, sizeFor, height, PINK, OLIVE } from './show.js?v=5f2a0fb';

const $ = id => document.getElementById(id), stage = new Stage(document.querySelector('#boast canvas'), document.querySelector('#boast .sheet'), { sky: '#f58ba5', far: '#d2587d', near: '#7b7f23', front: '#2d3111' });
const NONE = [0, 0, 0, 0], sizes = () => fixed[3] ? 160 : 16; let fixed = [...NONE];
const crowd = seed => { const r = rng(seed); return Array.from({ length: 160 }, () => ({ keen: r.normal(), luck: r.normal(), coin: r.next(), stay: r.next() })); };
// questions: 0 who picked the sides, 1 same minutes, 2 who went home, 3 how many
function outcome(people, [sides, minutes, home, many]) {
  return people.slice(0, many ? 160 : 16).map(p => { const arm = +(sides ? p.coin < 0.5 : p.coin < 1 / (1 + Math.exp(-2.6 * p.keen))), time = minutes ? 10 : arm ? 12 : 6, z = 0.55 * p.keen + 0.835 * p.luck + 0.11 * (time - 10), score = Math.max(3, Math.min(97, 50 + SPREAD * z)); return { who: p, arm, score, gone: !home && arm === 1 && p.stay < 0.95 / (1 + Math.exp((score - 48) / 4)) }; }).filter(p => !p.gone);
}
const gapOf = seen => { const side = a => seen.filter(p => p.arm === a).map(p => p.score); return side(0).length > 2 && side(1).length > 2 ? Math.round(mean(side(1))) - Math.round(mean(side(0))) : NaN; };
let people; for (let s = 1; s < 20000; s++) { people = crowd(s); const steps = [[0, 0, 0, 0], [1, 0, 0, 0], [1, 1, 0, 0], [1, 1, 1, 0], [1, 1, 1, 1]].map(f => gapOf(outcome(people, f))); if (steps[0] >= 24 && steps[0] <= 34 && steps[4] === 0 && steps.every((g, i) => !i || g < steps[i - 1] - 1)) break; } // a crowd in which each answer costs the boast something

const SAY = ['The keen ones had picked cold feet.', 'Cold feet had studied twice as long.', 'The strugglers had gone home.', 'Sixteen moths is mostly luck.']; let turn = 0;
function show(said) {
  const me = ++turn, seen = outcome(people, fixed), size = sizeFor(stage, sizes()), at = seats(stage, seen, size), now = new Set(seen.map(p => p.who));
  for (const p of people) if (p.moth && !now.has(p)) { stage.leave(p.moth); p.moth = null; }
  seen.forEach((p, i) => { const [u, v] = at.get(p), m = p.who.moth, tone = p.arm ? 'pink' : 'olive'; if (m && m.tone === tone) { m.size = size; stage.move(m, u, v); } else { if (m) stage.leave(m); p.who.moth = stage.send({ u, v, size, tone, delay: i / seen.length * 0.7 }); } });
  stage.repaint(); const g = gapOf(seen), left = fixed.filter(f => !f).length; $('gain').textContent = (g < 0 ? '−' : '+') + Math.abs(g); $('gain').parentElement.style.textDecoration = ''; $('boast-say').textContent = !left ? 'Nothing left. It was never the feet.' : said ?? 'A made-up boast. Higher moths scored more. Ask away.';
  setTimeout(() => { if (me !== turn) return; const avg = a => mean(seen.filter(p => p.arm === a).map(p => p.score)); stage.string('a', 0.04, 0.46, height(avg(0)), OLIVE); stage.string('b', 0.54, 0.96, height(avg(1)), PINK); }, calm.matches ? 0 : 900);
}
[...$('asks').children].forEach((b, i) => { b.onclick = () => { fixed[i] ^= 1; b.setAttribute('aria-pressed', !!fixed[i]); show(fixed[i] ? SAY[i] : fixed.some(Boolean) ? 'Put back. Look at the gap.' : undefined); }; });
warm(); let first = new IntersectionObserver(e => { if (e.at(-1).isIntersecting) { first.disconnect(); show(); } }); first.observe(document.querySelector('#boast .sheet'));
let w = innerWidth; addEventListener('resize', () => { if (innerWidth !== w) { w = innerWidth; show($('boast-say').textContent); } });
