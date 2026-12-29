// Spielt die Babel-Quests im Browser einmal durch: Turm stapeln (alle Etagen, einmal daneben), Kamel, Wimmelbild (alle drei Paare),
// Turm-Truhe; macht Bilder davon. Nachbau von werkzeuge/arche/spielen.mjs.
// Aufruf: node werkzeuge/babel/spielen.mjs <zielordner> [breite=390] [höhe=844] [teil: map|turm|wimmel]
import { join } from 'node:path';
import { starten } from './starten.mjs';

const ID = 'babel-2026';
const [ziel, breite = 390, hoehe = 844, teil = ''] = process.argv.slice(2);
const { s, fehler, zu } = await starten({ breite, hoehe, aendern: (stand) => { stand.event.anBord = 5; } });
const bild = (n) => s.screenshot({ path: join(ziel, `spiel-${breite}-${n}.png`) });
const stand = () => s.evaluate((id) => { const x = JSON.parse(localStorage.getItem('idlechurch_event_' + id)); return { quests: x.lauf.quests.map((q) => `${q.art} ${q.stand}/${q.ziel}${q.ab ? ' Pause' : ''}`), anBord: x.event.anBord, gesammelt: Math.round(x.event.gesammelt) }; }, ID);
const quest = (n) => s.locator('.quest').nth(n);
const pruefen = (ok, text) => { if (!ok) fehler.push('Falsch: ' + text); };
// setzt die schwebende Etage ab, sobald sie (fast) genau über dem Turm hängt. daneben: setzt weit versetzt ab, bis eine Etage ganz vorbeigeht
const etage = (daneben = false) => s.evaluate((d) => new Promise((ok) => {
  const t = document.querySelector('.turm').turm, start = performance.now();
  const schritt = () => {
    const f = t.schwebt(), o = t.oben();
    if (performance.now() - start > (d ? 40000 : 9000)) return ok('zu lange');
    if (d && !f && document.querySelector('.turm-ende:not([hidden])')) return ok('vorbei bei ' + t.hoehe());
    if (f && f.bereit && (d ? f.x > o.x + o.b + 0.01 || f.x + f.b < o.x - 0.01 || Math.abs(f.x - o.x) > o.b * 0.55 : Math.abs(f.x - o.x) < 0.006)) {
      t.absetzen(); if (!d) return ok(t.hoehe());
    }
    requestAnimationFrame(schritt);
  };
  schritt();
}), daneben);
try {
  await s.waitForSelector('html[data-event="babel"] .quest', { timeout: 25000 });
  await s.waitForTimeout(2500); await bild('01-map');
  console.log(await stand());
  if (!teil || teil === 'turm') {
    await quest(2).click({ force: true }); await s.waitForSelector('.turm'); await s.waitForTimeout(900); await bild('02-turm-start');
    console.log('Etage', await etage(), await etage()); await s.waitForTimeout(400); await bild('03-turm-2');
    console.log('daneben', await etage(true)); await s.waitForTimeout(300); await bild('04-turm-daneben');
    pruefen(!(await s.locator('.turm-ende').isHidden()), 'Fenster „daneben“');
    await s.locator('.turm-nochmal').click({ force: true }); await s.waitForTimeout(500);
    for (let i = 0; i < 10; i++) { const h = await etage(); if (i === 4) { await s.waitForTimeout(200); await bild('05-turm-5'); } if (h === 'zu lange') { pruefen(false, 'Etage ' + i); break; } }
    await s.waitForTimeout(1700); await bild('06-turm-fertig');
    pruefen(!(await s.locator('.turm-ende').isHidden()), 'Fenster „Bis in den Himmel“');
    await s.locator('.turm-zu').click({ force: true }); await s.waitForTimeout(400);
    pruefen(await s.locator('.turm').count() === 0, 'Turm zu');
    pruefen((await quest(2).getAttribute('class')).includes('fertig'), 'Stapel-Quest fertig');
    console.log(await stand());
  }
  if (!teil || teil === 'map') {
    await quest(1).click({ force: true }); await s.waitForTimeout(900);
    for (let i = 0; i < 3; i++) { await s.locator('.karren').first().click({ force: true }); await s.waitForTimeout(350); if (i === 1) await bild('07-kamel'); await s.waitForTimeout(500); }
    console.log(await stand());
    const fertig = s.locator('html[data-event="babel"] .quest.fertig').first(); // nur mit fertiger Quest (z. B. nach dem Teil „turm“)
    if (await fertig.count()) {
      await fertig.click({ force: true }); await s.waitForTimeout(450); await bild('08-stockwerk'); await s.waitForTimeout(1200); await bild('09-truhe-bereit');
      await s.locator('.arche-stand').click({ force: true }); await s.waitForTimeout(1300); await bild('10-truhe-zu');
      await s.locator('.arche-show-truhe').click({ force: true }); await s.waitForTimeout(900); await bild('11-truhe-auf');
      await s.locator('.arche-show .segen-knopf').click({ force: true }); await s.waitForTimeout(300);
      console.log(await stand());
    } else console.log('keine fertige Quest: Truhe übersprungen (ganz durchspielen ohne Teil)');
  }
  if (!teil || teil === 'wimmel') {
    await quest(0).click({ force: true }); await s.waitForSelector('.wimmel.bereit'); await s.waitForTimeout(300); await bild('20-wimmel-start');
    await s.waitForTimeout(2600); await bild('21-wimmel');
    const ort = (nr) => s.evaluate((n) => {
      const w = document.querySelector('.wimmel').wimmelbild, f = w.tiere.filter(w.istGesucht)[n];
      if (!f) return null;
      const r = document.querySelector('.wimmel').getBoundingClientRect(), z = w.zoom();
      w.kamera.fahrt = null; w.kamera.vx = w.kamera.vy = 0;
      w.kamera.x = Math.max(0, Math.min(1200 - r.width / z, f.x - r.width / z / 2)); w.kamera.y = Math.max(0, Math.min(1560 - r.height / z, f.y - r.height / z * 0.6));
      return { x: (f.x - w.kamera.x) * z, y: (f.y - w.kamera.y) * z, tier: f.tier };
    }, nr);
    let rest = 6, runde = 0;
    while (rest > 0 && runde++ < 8) {
      const t = await ort(0); if (!t) break;
      await s.waitForTimeout(250); if (runde < 4) await bild(`22-suche-${runde}`);
      const vorher = await s.locator('.wimmel-paar canvas.da').count();
      for (const [dx, dy] of [[0, -22], [8, -32], [-8, -32], [0, -42], [14, -20], [-14, -20], [0, -10], [18, -36], [-18, -36], [0, -56], [10, -62], [-10, -62], [24, -26], [-24, -26]]) {
        await s.touchscreen.tap(t.x + dx, t.y + dy); await s.waitForTimeout(60);
        if (await s.locator('.wimmel-paar canvas.da').count() > vorher) break;
      }
      const nun = await s.locator('.wimmel-paar canvas.da').count();
      pruefen(nun === vorher + 1, 'Figur antippbar: ' + t.tier);
      await s.waitForTimeout(350); await bild(`23-fund-${runde}`); rest = 6 - nun;
      if (nun === 2) { await s.waitForTimeout(1300); await bild('24-paar'); await s.waitForTimeout(900); await bild('25-laeuft'); }
    }
    await s.waitForTimeout(3400); await bild('26-finale'); await s.waitForSelector('.wimmel-fertig:not([hidden])', { timeout: 6000 }); await s.waitForTimeout(700); await bild('27-fertig');
    await s.locator('.wimmel-fertig button').click({ force: true }); await s.waitForTimeout(500);
    pruefen(await s.locator('.wimmel').count() === 0, 'Wimmelbild zu');
    pruefen((await quest(0).getAttribute('class')).includes('fertig'), 'Paare-Quest fertig');
    console.log(await stand());
  }
} catch (e) { fehler.push('Ablauf: ' + e.message.split('\n')[0]); await bild('fehler'); }
await zu();
console.log(fehler.length ? [...new Set(fehler)].join('\n') : 'keine Fehler');
process.exitCode = fehler.length ? 1 : 0;
