import { hero } from './hero.js';
import { lab } from './lab.js';
import { bench } from './bench.js';
import { card } from './card.js';
import { keep } from './keep.js';

hero(); lab(); bench(); card(); keep({ seen: 1 });
if (location.hash === '#trials') requestAnimationFrame(() => document.getElementById('lab').scrollIntoView({ behavior: 'instant' }));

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
