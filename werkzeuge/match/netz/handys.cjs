// Mehrere echte Browser-Handys gegen den laufenden Server, mit künstlich schlechter Leitung dazwischen. Sie spielen von selbst (Zufall), der Ablauf wird geprüft.
// Vorher: im Ordner server/match „npx wrangler dev --port 8799 --local“. Aufruf: node werkzeuge/match/netz/handys.cjs [Ordner für Bilder] [wlan|lte|schlecht]
const { chromium } = require('playwright'), net = require('node:net');
const ZIEL = process.argv[2] || '.', PROFIL = { wlan: [8, 5], lte: [35, 25], schlecht: [75, 45] }[process.argv[3] || 'lte'], SERVER = 8799;
const bericht = [], t0 = Date.now(), ok = (gut, was) => { bericht.push([gut ? 'ok  ' : 'FEHL', was]); console.log(((Date.now() - t0) / 1000).toFixed(0).padStart(4) + ' s', gut ? 'ok  ' : 'FEHL', was); };
// Leitung für ein Handy: hält jedes Stück etwas auf, kann abreißen
function leitung(port) {
  const offen = new Set(), l = { zu: false, trennen() { l.zu = true; for (const s of offen) s.destroy(); }, wieder() { l.zu = false; } };
  net.createServer((a) => {
    if (l.zu) { a.destroy(); return; }
    const b = net.connect(SERVER, '127.0.0.1'); offen.add(a); offen.add(b);
    for (const [von, nach] of [[a, b], [b, a]]) { const q = []; let zuletzt = 0; von.setNoDelay(true); const raus = () => { while (q.length && q[0][0] <= Date.now()) { const [, d] = q.shift(); if (!nach.destroyed) nach.write(d); } if (q.length) setTimeout(raus, Math.max(1, q[0][0] - Date.now())); };
      von.on('data', (d) => { zuletzt = Math.max(zuletzt, Date.now() + PROFIL[0] + Math.random() * PROFIL[1]); q.push([zuletzt, d]); if (q.length === 1) setTimeout(raus, Math.max(1, zuletzt - Date.now())); }); von.on('close', () => { offen.delete(von); setTimeout(() => nach.destroy(), 300); }); von.on('error', () => {}); }
  }).listen(port);
  return l;
}
(async () => {
  const br = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const H = [];
  for (const [i, [w, h]] of [[844, 390], [390, 844], [667, 375]].entries()) {
    const c = await br.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 1, reducedMotion: 'no-preference' }), p = await c.newPage(), x = { p, name: 'ABC'[i], l: leitung(8801 + i), url: `http://localhost:${8801 + i}/`, fehler: [], spielt: false };
    await p.addInitScript((n) => { if (!localStorage.idlechurch_match) localStorage.idlechurch_match = JSON.stringify({ name: n }); }, ['Anna', 'Ben', 'Carl'][i]);
    p.on('pageerror', (e) => x.fehler.push(e.message)); p.on('console', (m) => { if (m.type() === 'error' && !/favicon|WebSocket connection|ERR_|404/.test(m.text())) x.fehler.push(m.text()); });
    x.zufall = async () => { if (!x.spielt || await p.$('.mt-ergebnis').catch(() => true)) return; const k = 'wasd'[Math.floor(Math.random() * 4)]; try { await p.keyboard.down(k); await p.waitForTimeout(250 + Math.random() * 500); if (Math.random() < 0.7) await p.keyboard.press(Math.random() < 0.15 ? 'e' : ' '); await p.keyboard.up(k); } catch { /* Seite lädt gerade neu */ } };
    x.bild = (n) => p.screenshot({ path: `${ZIEL}/${n}-${x.name}.png` });
    x.da = (s, ms = 15000) => p.waitForSelector(s, { timeout: ms }).then(() => true, () => false);
    H.push(x);
  }
  const [A, B, C] = H; let laeuft = true; for (const x of H) (async () => { while (laeuft) { await x.zufall(); await new Promise((r) => setTimeout(r, 40)); } })();
  await A.p.goto(A.url + '?raum='); await A.da('[data-freunde]', 30000); await A.p.click('[data-freunde]'); await A.p.click('[data-oeffnen]'); ok(await A.da('.mt-code'), 'A öffnet einen Raum'); const code = await A.p.textContent('.mt-code');
  await Promise.all([B, C].map(async (x) => { await x.p.goto(x.url + '?raum=' + code); ok(await x.da('.mt-code', 30000), x.name + ' kommt über den Link'); }));
  ok(await A.da('.mt-sitz:nth-child(3):not(.frei)'), 'A sieht alle drei'); await A.p.click('[data-los]');
  for (const x of H) { ok(await x.p.waitForSelector('.mt-hud:not([hidden])', { timeout: 6000 }).then(() => true, () => false), x.name + ' ist in der Runde'); x.spielt = true; }
  await A.p.waitForTimeout(6000); for (const x of H) await x.bild('runde');
  // B lädt mitten in der Runde neu, C hat ein Funkloch
  B.spielt = false; await B.p.reload(); ok(await B.p.waitForSelector('.mt-hud:not([hidden])', { timeout: 15000 }).then(() => true, () => false) || await B.da('.mt-ergebnis', 100), 'B ist nach dem Neuladen wieder in der Runde'); B.spielt = true;
  C.l.trennen(); ok(await C.p.waitForSelector('.mt-netz:not([hidden])', { timeout: 5000 }).then(() => true, () => false), 'C sieht „Verbinde neu …“'); await C.bild('funkloch'); await C.p.waitForTimeout(3000); C.l.wieder();
  ok(await C.p.waitForFunction(() => { const n = document.querySelector('.mt-netz'); return n.hidden || !n.textContent.startsWith('Verbinde') || document.querySelector('.mt-ergebnis'); }, null, { timeout: 12000 }).then(() => true, () => false), 'C ist wieder da (Anzeige: ' + await C.p.evaluate(() => { const n = document.querySelector('.mt-netz'); return n.hidden ? 'keine' : n.textContent; }) + ')');
  const erste = await Promise.all(H.map((x) => x.p.waitForSelector('.mt-zuschauer:not([hidden]), .mt-ergebnis', { timeout: 170000 }).then(() => x.bild('zuschauen')).then(() => true, () => false))); ok(erste.every(Boolean), 'Ausgeschiedene schauen zu oder sind am Ziel');
  const da = await Promise.all(H.map((x) => x.da('.mt-ergebnis', 170000))); for (const [i, x] of H.entries()) { ok(da[i], x.name + ' sieht das Ergebnis'); x.spielt = false; await x.bild('ergebnis'); }
  const tafeln = await Promise.all(H.map((x) => x.p.$$eval('.mt-ergebnis li', (l) => l.map((e) => e.querySelector('b').textContent + e.querySelector('span').textContent + e.querySelector('em').textContent).join('|')))); ok(new Set(tafeln).size === 1 && tafeln[0].split('|').length === 4, 'alle sehen dasselbe Ergebnis: ' + tafeln[0]);
  await A.p.click('[data-nochmal]'); for (const x of H) ok(await x.p.waitForSelector('.mt-hud:not([hidden])', { timeout: 8000 }).then(() => true, () => false), x.name + ': Revanche läuft');
  await A.p.waitForTimeout(4500); // Link ein zweites Mal geöffnet: Der neue Tab übernimmt den Platz, der alte sagt es
  const D = await C.p.context().newPage(); await D.goto(C.url + '?raum=' + code); ok(await D.waitForSelector('.mt-hud:not([hidden])', { timeout: 15000 }).then(() => true, () => false), 'C ist im zweiten Tab in derselben Runde'); ok(/anderen Fenster/.test(await C.p.textContent('.mt-ebene')), 'der alte Tab sagt Bescheid'); await C.bild('zweiter-tab'); await D.close();
  await A.p.click('[data-mt-pause]'); ok(await A.da('[data-verlassen]'), 'A öffnet das Menü'); await A.bild('menue'); await A.p.click('[data-verlassen]'); ok(await A.da('[data-freunde]'), 'A verlässt die Runde'); ok(!A.p.url().includes('raum='), 'Code ist aus der Adresse');
  // Eröffner weg: B darf jetzt starten, sobald die Runde vorbei ist, muss aber nicht abgewartet werden: neuer Raum, A geht, B wird Eröffner
  await B.p.click('[data-mt-pause]'); await B.p.click('[data-verlassen]'); await B.p.waitForSelector('[data-freunde]'); await A.p.click('[data-freunde]'); await A.p.click('[data-oeffnen]'); await A.da('.mt-code'); const zwei = await A.p.textContent('.mt-code');
  await B.p.goto(B.url + '?raum=' + zwei); await B.da('.mt-code'); ok(!(await B.p.$('[data-los]')), 'B wartet auf A'); await A.p.click('[data-verlassen]'); ok(await B.da('[data-los]', 5000), 'A ist gegangen, B darf starten');
  B.l.trennen(); ok(await B.p.waitForSelector('[data-los]:disabled', { timeout: 4000 }).then(() => true, () => false), 'Leitung weg: Knopf gesperrt'); await B.bild('raum-ohne-netz'); B.l.wieder(); ok(await B.p.waitForSelector('[data-los]:not(:disabled)', { timeout: 12000 }).then(() => true, () => false), 'Leitung wieder da');
  laeuft = false; for (const x of H) ok(!x.fehler.length, x.name + ' ohne Fehler ' + x.fehler.slice(0, 3).join(' | '));
  await br.close(); process.exit(bericht.some(([g]) => g === 'FEHL') ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });
