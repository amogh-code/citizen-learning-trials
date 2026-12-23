import { hero } from './hero.js';
import { lab } from './lab.js';
import { bench } from './bench.js';

const SOURCES = [
  ['The moth experiment: Kornell and Bjork 2008, 120 people', 'https://doi.org/10.1111/j.1467-9280.2008.02127.x'],
  ['The betting purse: Waudby-Smith and Ramdas', 'https://arxiv.org/abs/2010.09686'],
  ['Test yourself, 0.51: Adesope and others 2017', 'https://doi.org/10.3102/0034654316689306'],
  ['Spread it out, 0.74: Latimier and others 2021', 'https://doi.org/10.1007/s10648-020-09572-8'],
  ['Mix it up, 0.42: Brunmair and Richter 2019', 'https://doi.org/10.1037/bul0000209'],
  ['Guess first, 0.54: St. Hilaire and others 2023', 'https://doi.org/10.3758/s13423-023-02353-8'],
  ['Highlighter, 0.36: Ponce and others 2022', 'https://doi.org/10.1007/s10648-021-09654-1'],
  ['Lo-fi music, no clear effect: Souza and Barbosa 2023', 'https://doi.org/10.5334/joc.273'],
];
for (const [say, url] of SOURCES) { const li = document.createElement('li'), a = document.createElement('a'); a.href = url; a.textContent = say; li.append(a); document.getElementById('sources').append(li); }

hero(); lab(); bench();
