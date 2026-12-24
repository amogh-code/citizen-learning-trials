// The same hundred people twice: what they said, and what they did.
import { Stage, calm, warm } from './stage.js?v=5f2a0fb';
import { sprite, wild, outline } from './moth.js?v=5f2a0fb';
import { kept, forget } from './keep.js?v=5f2a0fb';

const $ = id => document.getElementById(id), stage = new Stage(document.querySelector('#felt canvas'), document.querySelector('#felt .sheet'), { sky: '#f58ba5', far: '#d2587d', near: '#7b7f23', front: '#2d3111' });
const place = i => { const b = stage.want(); return { u: 0.5 + (i % 10 - 4.5) * 0.093, v: 0.14 + Math.floor(i / 10) * 0.083, size: Math.min(b[2] / 24, b[3] * 0.083 / 1.75) }; }, hung = [];
const LINES = [['78 in 100 said mixing was no better.', 'Pink said mixing taught them more. Real people, 2008.'], ['78 in 100 did better mixed.', 'Pink did better mixed. Same people, same test.']]; let side = -1;
function flip(to) {
  if (to === side) return; const start = side < 0; side = to; $('felt-line').textContent = LINES[to][0]; $('felt-sub').textContent = LINES[to][1]; [...$('flip').children].forEach((b, i) => b.setAttribute('aria-pressed', i === to));
  for (let i = 0; i < 100; i++) { const tone = i < [22, 78][to] ? 'pink' : 'olive'; if (hung[i]?.tone === tone) continue; if (hung[i]) stage.leave(hung[i], calm.matches ? 0 : (i - 22) * 0.012); hung[i] = stage.send({ ...place(i), tone, delay: start ? i * 0.012 : (i - 22) * 0.02 }); }
}
[...$('flip').children].forEach((b, i) => { b.onclick = () => flip(i); }); flip(0); warm();

{ // one moth, wings slowly beating, that leans toward the mouse
  const c = $('asker'), x = c.getContext('2d'), p = sprite(wild(4, 'pink'), 250, 900); let on = false, lean = 0, want = 0, raf = 0;
  const draw = t => { raf = 0; const beat = calm.matches ? 1 : 0.8 + 0.2 * Math.cos(t / 900); lean += (want - lean) * 0.06; x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, 640, 560); const C = Math.cos(lean), S = Math.sin(lean), W = p.wings.width / 2; x.setTransform(C * beat, S * beat, -S, C, 320, 300); x.drawImage(p.wings, -W, -W); x.setTransform(C, S, -S, C, 320, 300); x.drawImage(p.body, -W, -W); if (on && !calm.matches) raf = requestAnimationFrame(draw); };
  new IntersectionObserver(e => { on = e.at(-1).isIntersecting; if (on && !raf) raf = requestAnimationFrame(draw); }).observe(c); c.closest('section').addEventListener('pointermove', e => { const b = c.getBoundingClientRect(); want = Math.max(-0.35, Math.min(0.35, (e.clientX - b.left - b.width / 2) / 900)); });
}
// four moths that are not there
document.fonts.load('800 80px "Anek Latin"').finally(() => [...document.querySelectorAll('#cannot canvas')].forEach((c, i) => { const x = c.getContext('2d'); x.translate(150, 116); x.strokeStyle = '#2d3111'; outline(x, wild([12, 7, 30, 21][i], 'pale'), 118); x.fillStyle = '#c4123f'; x.font = '800 92px "Anek Latin"'; x.textAlign = 'center'; x.fillText(['16', '0', '?', '≈'][i], 0, 42); }));

const b = $('forget'), look = () => { const k = kept(), n = (k.done || []).length, some = k.alone !== undefined || n; b.disabled = !some; b.textContent = some ? 'Forget me' : 'Nothing saved yet'; $('kept-say').textContent = some ? `This browser remembers ${[k.alone !== undefined && 'your moth result', n && `${n} solved trial${n > 1 ? 's' : ''}`].filter(Boolean).join(' and ')}. Nothing is sent anywhere.` : 'Nothing is sent anywhere.'; };
b.onclick = () => { forget(); look(); b.textContent = 'Forgotten'; }; look();
