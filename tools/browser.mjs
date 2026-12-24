// Finds Playwright and Chrome wherever they are. Set CHROME to use a browser of your own.
import { createRequire } from 'node:module';
import { existsSync } from 'node:fs';
const need = createRequire(import.meta.url); let kit; for (const at of ['playwright', '/opt/node22/lib/node_modules/playwright']) { try { kit ??= need(at); } catch { /* try the next place */ } }
if (!kit) throw new Error('Run "npm i -g playwright" first.');
export const devices = kit.devices, chromium = kit.chromium, chrome = process.env.CHROME || ['/usr/bin/google-chrome'].find(existsSync), launch = o => kit.chromium.launch({ executablePath: chrome, args: ['--no-sandbox'], ...o });
