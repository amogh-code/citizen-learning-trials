// The lamp menu: a page you have visited keeps its lamp warm. On a phone it sinks once you scroll.
import { kept, keep } from './keep.js?v=5f2a0fb';
const menu = document.querySelector('.lamps'), here = menu.querySelector('[aria-current]')?.dataset.page, been = new Set(kept().been || []); if (here) been.add(here); keep({ been: [...been] });
for (const a of menu.querySelectorAll('[data-page]')) a.classList.toggle('lit', been.has(a.dataset.page));
const end = () => document.documentElement.scrollHeight - innerHeight - scrollY; let was = null;
const sink = () => { const low = scrollY > 60 && end() > 60; if (low !== was) menu.classList.toggle('low', was = low); }; addEventListener('scroll', sink, { passive: true }); addEventListener('resize', sink); sink();
addEventListener('keydown', e => { if (e.key === 'Enter' && !e.repeat && !e.target.closest('a,button,summary,input')) location.href = 'play.html'; });
