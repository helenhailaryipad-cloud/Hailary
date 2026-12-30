// The cards of the hairstyles (fit-icon-hair-<n>): the WHOLE hairstyle on the figure in a gown (hairs that belong to a costume in that costume), cut by renderHairShot (app.js). Needs the preview running (node scripts/preview.mjs --port 4173); writes PNGs to the folder given, `python3 scripts/build-hair-icons.py <folder>` makes the WebPs.
import { createRequire } from 'node:module'; import fs from 'node:fs';
const { chromium } = createRequire('/opt/node22/lib/node_modules/')('playwright'), out = process.argv[2]; fs.mkdirSync(out, { recursive: true });
const b = await chromium.launch(), p = await b.newPage(); await p.addInitScript(() => { window.WOW_NO_GATE = true; }); await p.goto('http://localhost:4173/'); await p.waitForTimeout(1500);
for (let n = 1; n <= 26; n++) { const u = await p.evaluate(async n => (await renderHairShot(({ 22: 'mermaid', 23: 'xmtree', 24: 'xmfairy', 25: 'xmangel', 26: 'xmelf' })[n] || 'grove', n)).toDataURL(), n); fs.writeFileSync(`${out}/${n}.png`, Buffer.from(u.split(',')[1], 'base64')); }
await b.close();
