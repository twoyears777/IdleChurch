// Spielt die Arche-Quests im Browser einmal durch: Laternen-Kette, Elefant, Wimmelbild (alle drei Paare), Arche-Truhe; macht Bilder davon.
// Aufruf: node werkzeuge/arche/spielen.mjs <zielordner> [breite=390] [höhe=844] [teil: map|wimmel]
import { join } from 'node:path';
import { starten } from './starten.mjs';

const [ziel, breite = 390, hoehe = 844, teil = ''] = process.argv.slice(2);
const { s, fehler, zu } = await starten({ breite, hoehe, aendern: (stand) => { stand.event.anBord = 5; } });
const bild = (n) => s.screenshot({ path: join(ziel, `spiel-${breite}-${n}.png`) });
const stand = () => s.evaluate(() => { const x = JSON.parse(localStorage.getItem('idlechurch_event_arche-2026')); return { quests: x.lauf.quests.map((q) => `${q.art} ${q.stand}/${q.ziel}${q.ab ? ' Pause' : ''}`), anBord: x.event.anBord, gesammelt: Math.round(x.event.gesammelt) }; });
const quest = (n) => s.locator('.quest').nth(n);
const pruefen = (ok, text) => { if (!ok) fehler.push('Falsch: ' + text); };
try {
  await s.waitForSelector('html[data-event="arche"] .gebaeude img', { timeout: 25000 });
  await s.waitForTimeout(2500); await bild('01-map');
  console.log(await stand());
  if (teil !== 'wimmel') {
    await quest(2).click({ force: true }); await s.waitForTimeout(900); await bild('02-laternen');
    for (let i = 0; i < 5; i++) {
      const l = s.locator('[data-laterne].dunkel').first();
      const nr = await s.evaluate(() => { const w = document.getElementById('welt').getBoundingClientRect(), m = w.top + w.height * 0.55; return [...document.querySelectorAll('[data-laterne].dunkel')].map((e) => [Math.abs(e.getBoundingClientRect().top - m), e.dataset.laterne]).sort((a, b) => a[0] - b[0])[0]?.[1]; });
      if (nr === undefined) { pruefen(false, 'keine dunkle Laterne mehr bei ' + i); break; }
      const k = await s.locator(`[data-laterne="${nr}"]`).boundingBox();
      await s.mouse.click(k.x + k.width / 2, k.y + k.height * 0.45);
      await s.waitForTimeout(260); if (i === 1 || i === 4) await bild('03-kette-' + (i + 1));
      await s.waitForTimeout(700); void l;
    }
    pruefen((await s.locator('.quest').nth(2).getAttribute('class')).includes('fertig'), 'Laternen-Quest fertig');
    await quest(1).click({ force: true }); await s.waitForTimeout(900);
    for (let i = 0; i < 3; i++) { await s.locator('.karren').first().click({ force: true }); await s.waitForTimeout(350); if (i === 1) await bild('04-elefant'); await s.waitForTimeout(500); }
    console.log(await stand());
    await quest(2).click({ force: true }); await s.waitForTimeout(450); await bild('05-paar-huepft'); await s.waitForTimeout(1200); await bild('06-truhe-bereit');
    await s.locator('.arche-stand').click({ force: true }); await s.waitForTimeout(1300); await bild('07-truhe-zu');
    await s.locator('.arche-show-truhe').click({ force: true }); await s.waitForTimeout(900); await bild('08-truhe-auf');
    await s.locator('.arche-show .segen-knopf').click({ force: true }); await s.waitForTimeout(300);
    console.log(await stand());
  }
  if (teil !== 'map') {
    await quest(0).click({ force: true }); await s.waitForSelector('.wimmel.bereit'); await s.waitForTimeout(300); await bild('10-wimmel-start');
    await s.waitForTimeout(2600); await bild('11-wimmel');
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
      await s.waitForTimeout(250); if (runde < 4) await bild(`12-suche-${runde}`);
      const vorher = await s.locator('.wimmel-paar canvas.da').count();
      // auf sichtbare Stellen des Tiers tippen (Kopf, Körper, Seite)
      for (const [dx, dy] of [[0, -22], [8, -32], [-8, -32], [0, -42], [14, -20], [-14, -20], [0, -10], [18, -36], [-18, -36], [0, -56], [10, -62], [-10, -62], [24, -26], [-24, -26]]) {
        await s.touchscreen.tap(t.x + dx, t.y + dy); await s.waitForTimeout(60);
        if (await s.locator('.wimmel-paar canvas.da').count() > vorher) break;
      }
      const nun = await s.locator('.wimmel-paar canvas.da').count();
      pruefen(nun === vorher + 1, 'Tier antippbar: ' + t.tier);
      await s.waitForTimeout(350); await bild(`13-fund-${runde}`); rest = 6 - nun;
      if (nun === 2) { await s.waitForTimeout(1300); await bild('14-paar'); await s.waitForTimeout(900); await bild('15-laeuft'); }
    }
    await s.waitForTimeout(3400); await bild('16-finale'); await s.waitForSelector('.wimmel-fertig:not([hidden])', { timeout: 6000 }); await s.waitForTimeout(700); await bild('17-fertig');
    await s.locator('.wimmel-fertig button').click({ force: true }); await s.waitForTimeout(500);
    pruefen(await s.locator('.wimmel').count() === 0, 'Wimmelbild zu');
    pruefen((await quest(0).getAttribute('class')).includes('fertig'), 'Paare-Quest fertig');
    await quest(0).click({ force: true }); await s.waitForTimeout(1500); await bild('18-danach');
    console.log(await stand());
  }
} catch (e) { fehler.push('Ablauf: ' + e.message.split('\n')[0]); await bild('fehler'); }
await zu();
console.log(fehler.length ? [...new Set(fehler)].join('\n') : 'keine Fehler');
process.exitCode = fehler.length ? 1 : 0;
