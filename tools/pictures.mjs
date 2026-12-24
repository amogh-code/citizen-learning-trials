// Takes every screenshot on the Product page by playing the real tool, once as a laptop and once as a phone.
// npm start, then: node tools/pictures.mjs [http://localhost:8123]
import { writeFileSync, mkdirSync } from 'node:fs';
import { launch } from './browser.mjs';
import { plan } from '../js/learner.js';
import { SPECIES } from '../js/moth.js';

const at = process.argv[2] || 'http://localhost:8123', SEED = 77, shots = new URL('../shots/', import.meta.url); mkdirSync(shots, { recursive: true });
const browser = await launch(), order = plan(SEED);
async function visit(phone) {
  const c = await browser.newContext({ viewport: phone ? { width: 390, height: 700 } : { width: 1280, height: 800 }, hasTouch: phone, isMobile: phone }), p = await c.newPage(); p.setDefaultTimeout(40000);
  await p.route('**/signature.js*', r => r.fulfill({ body: '', contentType: 'text/javascript' })); // the credit would cover the picture
  const squeeze = async (png, name, w, h) => { const data = await p.evaluate(async ([src, w, h]) => { const i = new Image(); i.src = src; await i.decode(); const c = document.createElement('canvas'); c.width = w; c.height = h; c.getContext('2d').drawImage(i, 0, 0, w, h); return c.toDataURL('image/webp', 0.84); }, ['data:image/png;base64,' + png.toString('base64'), w, h]); writeFileSync(new URL(name + '.webp', shots), Buffer.from(data.split(',')[1], 'base64')); };
  const shoot = async name => squeeze(await p.screenshot(), phone ? name + '-p' : name, ...(phone ? [390, 700] : [1280, 800])), wait = ms => p.waitForTimeout(ms);
  const go = async (where = '') => { await p.goto('about:blank'); await p.goto(`${at}/play.html?seed=${SEED}${where}`); await wait(700); }, press = s => p.locator(s).first().click({ force: true });

  await go(); await p.locator('#cord').press('Enter'); await wait(2500); await press('#hero-ask .go'); await p.waitForSelector('.name'); await wait(1500); await shoot('learn');
  await go('&quick'); await p.locator('#cord').press('Enter'); await wait(2500); await press('#hero-ask .go'); await p.waitForSelector('.names'); await wait(1300); await shoot('name');
  const names = [...order.mixed, ...order.alone].sort((a, b) => SPECIES[a].name < SPECIES[b].name ? -1 : 1);
  for (let i = 0; i < 16; i++) { const { kind, how } = order.test[i], miss = i % 3 === 1 && how === 'alone' || i % 7 === 6; await p.waitForFunction(n => +document.querySelector('.dots span')?.textContent === n, 16 - i); await p.locator('.names button').nth((names.indexOf(kind) + miss) % 8).click(); }
  await press('.gut button'); await p.waitForSelector('#hero-in .go'); await wait(1500); await press('#hero-in .go'); await p.waitForFunction(() => /yellow/.test(document.querySelector('#hero-in .big')?.textContent)); await wait(400); await shoot('crowd');
  if (!phone) { const data = await p.evaluate(() => { document.getElementById('end').scrollIntoView(); return document.getElementById('card').toDataURL(); }); await squeeze(Buffer.from(data.split(',')[1], 'base64'), 'sheet', 1080, 1350); }

  const trial = async (n, play) => { await go(`#trial-${n}`); await play(); await shoot(`trial-${n}`); }, run = () => press('#lab-tray .go'), stamped = () => p.waitForSelector('#lab-in .stamp');
  await trial(1, async () => { await run(); await stamped(); await wait(600); });
  await trial(2, async () => { await run(); await stamped(); await wait(600); });
  await trial(3, async () => { await stamped(); await wait(600); });
  await trial(4, async () => { await run(); await p.waitForSelector('.go.ring'); await press('.go.ring'); await wait(400); await run(); await p.waitForSelector('.next'); await wait(600); });
  await trial(5, async () => { await run(); await stamped(); await wait(1200); });
  await trial(6, async () => { await run(); await p.waitForSelector('.go.ring'); await wait(300); await press('.go.ring'); await wait(3400); });
  await go('#way=space&coin=1&peek=0&n=160&min=10-10'); await press('#bench-tray .go'); await p.waitForSelector('.answer'); await wait(500); await shoot('bench'); await c.close();
}
await Promise.all([visit(false), visit(true)]); await browser.close(); process.exit(0);
