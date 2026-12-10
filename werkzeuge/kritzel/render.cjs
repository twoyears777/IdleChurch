// Kritzel-Kirche: rendert jede SVG in svg/ (Arbeitsordner = aktuelles Verzeichnis) als durchsichtiges PNG nach png/.
// Skalierung je Datei aus svg/_skala.json (Standard 1). Schrift „Patrick Hand“ wird eingebettet (Banner).
const { chromium } = require('playwright'); const fs = require('fs'); const path = require('path');
const skala = fs.existsSync('svg/_skala.json') ? JSON.parse(fs.readFileSync('svg/_skala.json', 'utf8')) : {};
const schrift = fs.readFileSync(path.join(__dirname, '../../design/schriften/patrick-hand.woff2')).toString('base64');
(async () => {
  const b = await chromium.launch(); fs.mkdirSync('png', { recursive: true });
  for (const f of fs.readdirSync('svg').filter((f) => f.endsWith('.svg'))) {
    const svg = fs.readFileSync('svg/' + f, 'utf8'); const m = svg.match(/width="(\d+)" height="(\d+)"/);
    const w = +m[1], h = +m[2], s = skala[f.replace('.svg', '')] || 1;
    const p = await b.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: s });
    await p.setContent(`<html><head><style>@font-face{font-family:"Patrick Hand";src:url(data:font/woff2;base64,${schrift})}</style></head><body style="margin:0;background:transparent">${svg}</body></html>`);
    await p.evaluate(() => document.fonts.ready);
    await p.screenshot({ path: 'png/' + f.replace('.svg', '.png'), omitBackground: true, clip: { x: 0, y: 0, width: w, height: h } });
    await p.close();
  }
  await b.close();
})();
