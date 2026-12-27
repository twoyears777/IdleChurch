// Zahlen übers Probebild legen: node bild.mjs <gerendert.png> <ziel.png> (vorher: python3 bild.py 1 20 <gerendert.png>)
import { createRequire } from 'module'; import path from 'path';
const { chromium } = createRequire('/usr/lib/node_modules/')('playwright');
const [, , von, nach] = process.argv, br = await chromium.launch(), s = await br.newPage({ viewport: { width: 844, height: 390 }, deviceScaleFactor: 2 });
await s.goto(`${new URL('./bild.html', import.meta.url)}#file://${path.resolve(von)}`); await s.evaluate(() => document.fonts.ready); await s.waitForTimeout(400);
await s.screenshot({ path: nach }); await br.close();
