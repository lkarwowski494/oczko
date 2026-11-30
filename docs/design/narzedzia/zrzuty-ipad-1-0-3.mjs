// zrzuty-ipad.mjs — U13: ekrany stałej wielkości (iPad, iPhone poziomo) × jasny/ciemny, bez AX5 (treść strony PDF nie skaluje się z Dynamic Type)
import { createRequire } from 'node:module';
import { mkdirSync } from 'node:fs';
import { resolve } from 'node:path';
const require = createRequire('/opt/node-tools/');
const { chromium } = require('playwright');
const [file, out] = process.argv.slice(2);
mkdirSync(out, { recursive: true });
const b = await chromium.launch();
const p = await b.newPage({ viewport: { width: 1300, height: 1300 }, deviceScaleFactor: 1 });
await p.goto('file://' + resolve(file)); await p.evaluate(() => document.fonts.ready);
const loaded = await p.evaluate(() => [...document.fonts].filter((x) => x.status === 'loaded').map((x) => x.family.replace(/["']/g, '')));
for (const f of ['Source Sans 3']) if (!loaded.includes(f)) { console.error(`BRAK KROJU: ${f}`); process.exit(1); }
for (const t of ['light', 'dark']) {
  await p.evaluate((t) => { document.documentElement.dataset.theme = t; }, t);
  for (const el of await p.locator('[data-ekran]').all()) {
    const n = await el.getAttribute('data-ekran');
    const path = `${out}/${n}-${t === 'light' ? 'jasny' : 'ciemny'}.png`; await el.screenshot({ path });
    if (t === 'light') console.log(n, await el.locator('.obszar').getAttribute('data-wynik'));
  }
}
await b.close();
