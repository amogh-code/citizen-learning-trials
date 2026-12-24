// Six small trials. Each has one thing wrong with it, and one thing you can move.
import { Stage, calm } from './stage.js?v=5f2a0fb';
import { rng, freshSeed } from './rng.js?v=5f2a0fb';
import { trial, scores, gap, pair, peeker, SPREAD } from './world.js?v=5f2a0fb';
import { Purse, welch } from './stats.js?v=5f2a0fb';
import { sprite, wild } from './moth.js?v=5f2a0fb';
import { kept, keep } from './keep.js?v=5f2a0fb';
import { el, button, wait, seat, seats, sizeFor, averages, stamp, points, candles, slider, height, PINK, OLIVE } from './show.js?v=5f2a0fb';

const $ = id => document.getElementById(id);

export function lab() {
  const root = $('lab'), box = $('lab-in'), tray = $('lab-tray'), jars = $('jars'), ends = root.querySelector('.ends');
  const stage = new Stage(root.querySelector('canvas'), $('lab-sheet'), { sky: '#b5305c', far: '#8e1f4c', near: '#5e1440', front: '#3a0f2c' });
  const r = rng(+new URLSearchParams(location.search).get('seed') || freshSeed()), done = new Set(kept().done || []); let now = 0, run = 0;
  const say = (a, b = '') => { $('lab-line').textContent = a; $('lab-sub').textContent = b; };
  const old = text => { ends.firstElementChild.textContent = text; };

  const pots = Array.from({ length: 6 }, (_, i) => { const b = button('', '', () => open(i)); b.setAttribute('aria-label', `Trial ${i + 1}`); b.dataset.key = i + 1; jars.append(b); return b; });
  const fill = i => { const c = el('canvas'), x = c.getContext('2d'), s = sprite(wild(i * 5 + 2, 'pink'), 40, 90); c.width = c.height = 100; x.drawImage(s.wings, 0, 0); x.drawImage(s.body, 0, 0); pots[i].append(c); pots[i].setAttribute('aria-label', `Trial ${i + 1}, solved`); }; done.forEach(fill);
  const hint = text => box.replaceChildren(el('div', 'hint', text)); // an empty sheet says what fills it
  function solved(verdict, sub) {
    if (sub) $('lab-sub').textContent = sub; if (verdict) stamp(box, verdict);
    if (!done.has(now)) { done.add(now); keep({ done: [...done] }); fill(now); }
    if (!tray.querySelector('.next')) { const b = now < 5 ? button('Next trial', 'go next', () => open(now + 1)) : button('Now hang your own', 'go next', () => $('bench').scrollIntoView()); tray.append(b); }
  }
  function open(i) {
    now = i; run++; stage.clear(); stage.under = null; box.replaceChildren(); tray.replaceChildren(); ends.className = 'ends'; old('usual way'); pots.forEach((p, k) => p.setAttribute('aria-current', k === i)); LEVELS[i](run); if (HINT[i]) hint(HINT[i]);
  }

  const HINT = ['110 moths are waiting', 'Nobody has tried it yet', '', 'Two at a time', '', '110 moths are waiting'];
  const LEVELS = [
    function humming(me) {
      say('Does humming help you learn?'); $('lab-new').textContent = 'humming'; let draw = 'pick';
      const pick = button('they choose', '', () => set('pick')), coin = button('flip a coin', 'coin', () => { coin.classList.remove('spin'); void coin.offsetWidth; coin.classList.add('spin'); set('coin'); }), row = el('div', 'choice'); coin.dataset.key = 'c'; pick.dataset.key = 'p'; row.append(pick, coin);
      const set = d => { draw = d; pick.setAttribute('aria-pressed', d === 'pick'); coin.setAttribute('aria-pressed', d === 'coin'); }; set('pick');
      tray.append(row, button('Let them in', 'go', async () => {
        const id = ++run, how = draw; box.replaceChildren(); stage.clear(); await wait(250); if (id !== run) return; const people = trial(r, { n: 110, draw: how });
        seat(stage, people, { tone: p => p.keen > 0.7 ? 'you' : p.arm ? 'pink' : 'olive' }); await wait(2300); if (id !== run) return; const g = averages(stage, people); await wait(900); if (id !== run) return;
        if (how === 'pick') { stamp(box, `Humming wins by ${points(g)}?`); await wait(1900); if (id !== run) return; $('lab-sub').textContent = 'Yellow moths always study hard. Look where they went. Now try the coin.'; coin.classList.add('ring'); }
        else { coin.classList.remove('ring'); solved(Math.abs(g) < 6 ? 'Humming does nothing.' : `${points(g)}. Just luck.`, 'The coin sends hard workers to both sides.'); }
      }));
    },
    function ink(me) {
      say('Say blue ink adds 5 points.', 'Can your trial see it?'); $('lab-new').textContent = 'blue ink'; let n = 8; const seen = [];
      stage.under = (x, sx, sy, sw, sh) => { // every finished run leaves a mark on the ruler
        const Y = sy + sh * 0.12, X = g => sx + sw * (0.5 + g / 70); x.strokeStyle = '#2d3111'; x.lineWidth = 3; x.beginPath(); x.moveTo(X(-32), Y); x.lineTo(X(32), Y); x.stroke();
        x.fillStyle = '#2d3111'; x.font = '700 17px "Anek Latin"'; x.textAlign = 'center'; for (const g of [-30, -15, 0, 15, 30]) { x.fillRect(X(g) - 1.5, Y - 5, 3, 10); x.fillText(g > 0 ? '+' + g : g, X(g), Y + 25); }
        x.fillStyle = 'rgba(196,18,63,.25)'; x.fillRect(X(5) - 3, Y - 40, 6, 40); for (const s of seen) { x.globalAlpha = 0.85; x.fillStyle = s.n < 60 ? '#b9a48f' : PINK; x.beginPath(); x.arc(X(Math.max(-32, Math.min(32, s.g))), Y - 10 - s.row * 9, 5.5, 0, 7); x.fill(); } x.globalAlpha = 1; };
      tray.append(slider(4, 200, n, 'moths', 'Number of moths', v => { n = v; }), button('Run it 5 times', 'go', async () => {
        const id = ++run, gs = []; box.replaceChildren(); $('lab-sub').textContent = '';
        for (let k = 0; k < 5; k++) { stage.clear(true); const people = trial(r, { n, effect: 5 / SPREAD }); while (!people.some(p => p.arm) || people.every(p => p.arm)) people[0].arm ^= 1; people.forEach(p => { p.score = 6 + p.score * 0.72; }); seat(stage, people, { stagger: 0.15 }); await wait(1000); if (id !== run) return; people.forEach(p => { p.score = (p.score - 6) / 0.72; }); const g = averagesLow(people); gs.push(g); const col = Math.round(g / 1.5); seen.push({ g, n, row: seen.filter(s => Math.round(s.g / 1.5) === col).length % 8 }); stage.repaint(); await wait(520); if (id !== run) return; }
        if (n < 90) { const lo = Math.round(Math.min(...gs)), hi = Math.round(Math.max(...gs)), sign = v => v > 0 ? '+' + v : '' + v; stamp(box, `${sign(lo)} to ${sign(hi)}?`); $('lab-sub').textContent = 'Same ink, five answers. Send more moths.'; }
        else solved('Now it holds still.', 'Few moths, loud luck. Many moths, quiet luck.');
      }));
      function averagesLow(people) { const m = [0, 1].map(a => scores(people, a).reduce((s, v) => s + v, 0) / Math.max(1, scores(people, a).length)), h = v => height(6 + v * 0.72); stage.string('a', 0.03, 0.47, h(m[0]), OLIVE); stage.string('b', 0.53, 0.97, h(m[1]), PINK); return m[1] - m[0]; }
    },
    function leg(me) {
      say('Standing on one leg works?', 'Candles show minutes of study. Make it fair.'); $('lab-new').textContent = 'on one leg'; old('two legs'); const minutes = [5, 16], people = trial(r, { n: 90 }), base = people.map(p => p.score); let over = false;
      // the two sides start level, so only the candles can open a gap
      for (const a of [0, 1]) { const s = scores(people, a), d = 50 - s.reduce((x, y) => x + y, 0) / s.length; people.forEach((p, i) => { if (p.arm === a) base[i] += d; }); }
      const size = sizeFor(stage, 90), put = () => people.forEach((p, i) => { p.score = Math.max(2, Math.min(98, base[i] + 0.11 * SPREAD * (minutes[p.arm] - 10))); });
      put(); seat(stage, people, { size }); wait(2200).then(() => { if (me === run) { averages(stage, people); if (!over) stamp(box, `One leg wins by ${points(averages(stage, people))}?`); } });
      tray.append(candles(minutes, () => { put(); const at = seats(stage, people, size); people.forEach(p => { if (p.moth) stage.move(p.moth, ...at.get(p)); }); const g = averages(stage, people); box.querySelector('.stamp')?.remove(); if (minutes[0] === minutes[1] && !over) { over = true; setTimeout(() => { if (me === run) solved('It was the extra minutes.', 'Change one thing only.'); }, 900); } }));
    },
    function mint(me) {
      say('Does mint help?', 'Stop as soon as you are sure.'); $('lab-new').textContent = 'mint';
      let seed = r.int(1e6); for (let k = 0; k < 3000; k++, seed++) { const at = peeker(rng(seed), { pairs: 60 }); if (at > 14) break; } // a run in which luck looks like an answer
      const q = rng(seed), people = [], size = sizeFor(stage, 110), g = el('div', 'gauge'), bar = el('i'), sure = el('span', '', '0% sure'); bar.style.setProperty('--v', 0); g.append(bar, sure); let going = false, was = false;
      const go = button('Start', 'go', async () => { if (going) return end(); going = true; box.replaceChildren(); go.textContent = 'Stop'; const id = ++run;
        while (going && people.length < 130) { const [a, b] = pair(q); add(0, a); add(1, b); const n = people.length / 2, w = n > 4 ? welch(scores(people, 0), scores(people, 1)) : null, s = w ? Math.min(99, Math.floor(100 * (1 - w.p))) : 0; bar.style.setProperty('--v', s); sure.textContent = s + '% sure'; if (n > 4) averages(stage, people, { say: false }); if (s >= 95) { was = true; go.classList.add('ring'); go.textContent = 'Stop! It works!'; } else { go.classList.remove('ring'); go.textContent = 'Stop'; } await new Promise(ok => setTimeout(ok, s >= 95 ? 1100 : 230)); if (id !== run) return; } if (going) end(); });
      function add(arm, score) { const p = { arm, score }; people.push(p); const b = stage.want(), k = people.filter(o => o.arm === arm && Math.abs(o.score - score) < 3.4).length - 1; stage.send({ u: (arm ? 0.74 : 0.26) + (k % 2 ? 1 : -1) * Math.ceil(k / 2) * size * 2 / b[2], v: height(score), size, tone: arm ? 'pink' : 'olive' }); }
      async function end() { going = false; const id = ++run; go.classList.remove('ring'); const s = parseInt(sure.textContent); stamp(box, s >= 95 ? 'Fooled! Mint does nothing.' : was ? 'Phew. Mint does nothing.' : 'Right. Mint does nothing.'); $('lab-sub').textContent = 'Check often enough and luck will look like proof.'; go.remove(); g.remove(); tray.prepend(button('Try 100 scientists', 'go', () => hundred('luck', id))); }
      tray.append(g, go);
    },
    function bet(me) {
      say('Make it bet instead.', 'Every pair of moths is a bet. 20 coins means it is real.'); ends.className = 'ends'; old('mint'); $('lab-new').textContent = 'something real'; const purse = [new Purse(), new Purse()], effect = [0, 0.85], shown = [1, 1]; let n = 0;
      stage.under = (x, sx, sy, sw, sh) => { const Y = sy + sh * 0.88, step = sh * 0.68 / 20; x.strokeStyle = PINK; x.lineWidth = 3; x.setLineDash([9, 8]); x.beginPath(); x.moveTo(sx + sw * 0.06, Y - step * 20); x.lineTo(sx + sw * 0.94, Y - step * 20); x.stroke(); x.setLineDash([]); x.fillStyle = PINK; x.font = '700 19px "Anek Latin"'; x.textAlign = 'left'; x.fillText('20 coins', sx + sw * 0.06, Y - step * 20 - 9);
        [0.26, 0.74].forEach((u, i) => { const c = Math.min(22, shown[i]), X = sx + sw * u, w = Math.min(64, sw * 0.12); for (let k = 0; k < Math.ceil(c - 0.02); k++) { const part = Math.min(1, c - k), y = Y - k * step; x.fillStyle = '#d8941a'; x.beginPath(); x.ellipse(X, y, w * (0.25 + 0.75 * part), step * 0.55 + 4, 0, 0, 7); x.fill(); x.fillStyle = '#ffd95e'; x.beginPath(); x.ellipse(X, y - 4, w * (0.25 + 0.75 * part), step * 0.5 + 3, 0, 0, 7); x.fill(); } x.fillStyle = '#2d3111'; x.font = '800 34px "Anek Latin"'; x.textAlign = 'center'; x.fillText(shown[i] < 1 ? shown[i].toFixed(1) : Math.floor(shown[i]), X, Y - Math.max(1, Math.ceil(c)) * step - 22); }); };
      const go = button('Place the bets', 'go', async () => { const id = ++run; go.disabled = true; while (n < 400 && purse[1].coins < 20 && purse[0].coins < 20) { for (const i of [0, 1]) { const [a, b] = pair(r, effect[i]); purse[i].add(0.5 + (b - a) / 200); shown[i] = purse[i].coins; } n++; if (n % 3 === 1) for (const i of [0, 1]) { const m = stage.send({ u: i ? 0.74 : 0.26, v: 0.95, size: 11, tone: i ? 'pink' : 'olive' }); setTimeout(() => stage.leave(m), 900); } stage.repaint(); await wait(110); if (id !== run) return; }
        const won = purse[1].coins >= 20; stamp(box, won ? 'The real one wins.' : 'Mint got lucky.').classList.add('left'); $('lab-sub').textContent = `${n * 2} moths each. Mint never had an edge, so its coins drain away.`; if (!won) $('lab-sub').textContent = 'At most 1 time in 20.'; go.remove(); tray.prepend(button('Try 100 scientists', 'go', () => hundred('bet', id))); });
      tray.append(go);
    },
    function feet(me) {
      say('Do cold feet help?'); $('lab-new').textContent = 'cold feet'; old('warm feet'); let people = trial(r, { n: 110, quit: 0.96 });
      for (let k = 0; k < 60 && (Math.abs(gap(people, true).diff) > 2.5 || gap(people).diff < 6); k++) people = trial(r, { n: 110, quit: 0.96 });
      const size = sizeFor(stage, 110), at = seats(stage, people, size), stay = people.filter(p => !p.gone), gone = people.filter(p => p.gone);
      const go = button('Let them in', 'go', async () => { const id = ++run; go.disabled = true; box.replaceChildren(); stay.forEach((p, i) => stage.send({ u: at.get(p)[0], v: at.get(p)[1], size, tone: p.arm ? 'pink' : 'olive', delay: i * 0.012 })); await wait(2400); if (id !== run) return; const g = averages(stage, stay); await wait(700); if (id !== run) return; stamp(box, `Cold feet win by ${points(g)}?`); await wait(900); $('lab-sub').textContent = `${people.length} came. Only ${stay.length} are here.`; go.replaceWith(button('Find the missing moths', 'go ring', async e => { e.currentTarget.remove(); const me2 = ++run; box.replaceChildren(); const b = stage.want(); gone.forEach((p, i) => stage.send({ u: at.get(p)[0], v: at.get(p)[1], size, tone: 'pale', delay: i * 0.07, from: [b[0] + b[2] * 0.9, stage.h + 40] })); await wait(2600); if (me2 !== run) return; averages(stage, people, { all: true }); await wait(1300); if (me2 !== run) return; solved('Cold feet do nothing.', `${gone.length} moths did badly, felt miserable and went home. Count them too.`); })); });
      tray.append(go);
    },
  ];
  // The same useless method, tested by a hundred people at once.
  async function hundred(how) {
    const id = ++run; stage.clear(); stage.under = null; box.replaceChildren(); $('lab-sub').textContent = ''; tray.replaceChildren(); ends.className = 'ends one'; ends.firstElementChild.textContent = 'each moth tested mint once'; $('lab-new').textContent = ''; await wait(400); if (id !== run) return; const b = stage.want(), cols = b[2] > b[3] * 0.8 ? 12 : 10, size = Math.min(b[2] / cols / 2.4, b[3] * 0.62 / (100 / cols) / 1.8); let fooled = 0; const all = Array.from({ length: 100 }, () => peeker(r, { pairs: 100, how }) > 0);
    all.sort((x, y) => y - x).forEach((bad, i) => { fooled += bad; stage.send({ u: 0.5 + (i % cols - (cols - 1) / 2) * 0.93 / cols, v: 0.27 + Math.floor(i / cols) * 0.61 / Math.ceil(100 / cols), size, tone: bad ? 'pink' : 'pale', delay: i * 0.018 }); });
    await wait(3200); if (id !== run) return; const t = el('div', 'big top', `${fooled} of 100 got fooled.`); t.style.textAlign = 'center'; box.append(t); solved('', how === 'bet' ? 'They looked after every pair too. The bet stays honest.' : 'They all looked after every pair and stopped when “95% sure”.');
  }
  // on a phone, swipe the sheet for the next trial
  const sheet = $('lab-sheet'); let from = null; sheet.addEventListener('pointerdown', e => { from = e.pointerType === 'touch' ? [e.clientX, e.clientY] : null; });
  sheet.addEventListener('pointerup', e => { if (!from) return; const dx = e.clientX - from[0], dy = e.clientY - from[1]; from = null; if (Math.abs(dx) > 55 && Math.abs(dx) > Math.abs(dy) * 1.6) go(dx < 0 ? 1 : -1); });
  const go = by => { const to = now + by; if (to >= 0 && to < 6) open(to); }; root.addEventListener('step', e => go(e.detail));
  const first = [0, 1, 2, 3, 4, 5].find(i => !done.has(i)) ?? 0; open(first); return { stage, open };
}
