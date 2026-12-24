// GitHub Pages lets browsers keep files for ten minutes, so a new page could meet an old script.
// This puts a version on every script and style address. Run it before every publish: npm run stamp
import { readFileSync, writeFileSync, readdirSync } from 'node:fs';
import { createHash } from 'node:crypto';
const root = new URL('../', import.meta.url), scripts = readdirSync(new URL('js/', root)).map(f => 'js/' + f), pages = readdirSync(root).filter(f => f.endsWith('.html'));
const read = f => readFileSync(new URL(f, root), 'utf8'), bare = s => s.replace(/(\.(?:js|css|webp))\?v=\w+/g, '$1'), hash = createHash('sha1');
for (const f of [...scripts, 'style.css', 'site.css']) hash.update(bare(read(f))); for (const f of readdirSync(new URL('shots/', root))) hash.update(readFileSync(new URL('shots/' + f, root))); const v = hash.digest('hex').slice(0, 7);
for (const f of scripts) writeFileSync(new URL(f, root), bare(read(f)).replace(/(from '\.\/[\w-]+\.js)'/g, `$1?v=${v}'`));
for (const f of pages) writeFileSync(new URL(f, root), bare(read(f)).replace(/((?:src|href|srcset)="(?:js|shots)?\/?[\w-]+\.(?:js|css|webp))"/g, `$1?v=${v}"`));
console.log('stamped', v);
