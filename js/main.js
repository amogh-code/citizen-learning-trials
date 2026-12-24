import { hero } from './hero.js?v=5f2a0fb';
import { lab } from './lab.js?v=5f2a0fb';
import { bench } from './bench.js?v=5f2a0fb';
import { card } from './card.js?v=5f2a0fb';
import { keep } from './keep.js?v=5f2a0fb';

hero(); const { open } = lab(); bench(); card(); keep({ seen: 1 });
// links from the other pages open one exact place
function visit() { const n = /^#trial-([1-6])$/.exec(location.hash), to = n || location.hash === '#trials' ? 'lab' : location.hash === '#sheet' ? 'end' : null; if (n) open(n[1] - 1); if (to) requestAnimationFrame(() => document.getElementById(to).scrollIntoView({ behavior: 'instant' })); }
visit(); addEventListener('hashchange', visit);

// Keyboard: numbers pick, Enter does the next thing, arrows change trial. Keys act on the sheet you are looking at.
const scenes = [...document.querySelectorAll('.scene')], showing = () => scenes.find(s => { const b = s.getBoundingClientRect(); return b.top < innerHeight / 2 && b.bottom > innerHeight / 2; });
addEventListener('keydown', e => {
  if (e.metaKey || e.ctrlKey || e.altKey || e.repeat) return; const at = showing(); if (!at) return; const on = e.target, typing = on.matches?.('input,[role=slider]');
  if ((e.key === 'ArrowRight' || e.key === 'ArrowLeft') && at.id === 'lab' && !typing) { at.dispatchEvent(new CustomEvent('step', { detail: e.key === 'ArrowRight' ? 1 : -1 })); return; }
  if (e.key === 'Escape') { at.querySelector('.quit')?.click(); return; }
  let hit = null; if (e.key === 'Enter') { if (on.closest?.('button,a,summary')) return; hit = at.querySelector('.next') || [...at.querySelectorAll('.go')].find(b => !b.disabled && b.offsetParent) || at.querySelector('.lit') === null && document.getElementById('cord'); if (hit?.id === 'cord') { hit.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter' })); return; } }
  else hit = [...at.querySelectorAll('[data-key]')].find(b => b.dataset.key === e.key.toLowerCase() && b.offsetParent);
  if (hit) { e.preventDefault(); hit.click(); }
});
