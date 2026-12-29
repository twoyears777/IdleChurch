// Spielt die Babel-Quests im Browser einmal durch: Turm stapeln (alle Etagen, einmal daneben), Kamel, Ziegel fangen (ab 1.32.0 statt
// Wimmelbild: einmal alle Herzen verlieren, dann bis die Quest voll ist), Turm-Truhe; macht Bilder davon. Nachbau von werkzeuge/arche/spielen.mjs.
// Aufruf: node werkzeuge/babel/spielen.mjs <zielordner> [breite=390] [höhe=844] [teil: map|turm|fangen]
import { join } from 'node:path';
import { starten } from './starten.mjs';

const ID = 'babel-2026';
const [ziel, breite = 390, hoehe = 844, teil = ''] = process.argv.slice(2);
const { s, fehler, zu } = await starten({ breite, hoehe, aendern: (stand) => { stand.event.anBord = 5; } });
const bild = (n) => s.screenshot({ path: join(ziel, `spiel-${breite}-${n}.png`) });
const stand = () => s.evaluate((id) => { const x = JSON.parse(localStorage.getItem('idlechurch_event_' + id)); return { quests: x.lauf.quests.map((q) => `${q.art} ${q.stand}/${q.ziel}${q.ab ? ' Pause' : ''}`), anBord: x.event.anBord, gesammelt: Math.round(x.event.gesammelt) }; }, ID);
const quest = (n) => s.locator('.quest').nth(n);
const pruefen = (ok, text) => { if (!ok) fehler.push('Falsch: ' + text); };
// setzt die schwebende Etage ab, sobald sie (fast) genau über dem Turm hängt (versatz: so weit daneben, für „Gut“/„Knapp“).
// daneben: setzt weit versetzt ab, bis eine Etage ganz vorbeigeht
const etage = (daneben = false, versatz = 0) => s.evaluate(([d, v]) => new Promise((ok) => {
  const t = document.querySelector('.turm').turm, start = performance.now();
  const schritt = () => {
    const f = t.schwebt(), o = t.oben();
    if (performance.now() - start > (d ? 40000 : 9000)) return ok('zu lange');
    if (d && !f && document.querySelector('.turm-ende:not([hidden])')) return ok('vorbei bei ' + t.hoehe());
    if (f && f.bereit && (d ? f.x > o.x + o.b + 0.01 || f.x + f.b < o.x - 0.01 || Math.abs(f.x - o.x) > o.b * 0.55 : Math.abs(Math.abs(f.x - o.x) - v) < 0.006)) {
      t.absetzen(); if (!d) return ok(t.hoehe());
    }
    requestAnimationFrame(schritt);
  };
  schritt();
}), [daneben, versatz]);
// Ziegel fangen: schiebt den Korb unter den nächsten Ziegel und weg von Krügen, bis n gefangen sind (Quest-Stand) oder das Spiel endet.
// daneben: schiebt den Korb immer weg, bis alle Herzen weg sind
const fangen = (n, daneben = false) => s.evaluate(([n, d]) => new Promise((ok) => {
  const f = document.querySelector('.fangen').fangen, start = performance.now(), K = 0.3, T = 0.12;
  const zahl = () => Number((document.querySelector('.fangen .turm-hoehe').textContent.match(/\d+/) || [0])[0]);
  const anfang = zahl(), patzer = [];
  new MutationObserver((m) => m.forEach((x) => x.addedNodes.forEach((e) => e.classList?.contains('patzer') && patzer.push(e.textContent + '@' + zahl())))).observe(document.querySelector('.fangen .turm-texte'), { childList: true });
  const schritt = () => {
    if (performance.now() - start > 90000) return ok('zu lange');
    if (f.zustand() !== 'spielt') return ok(f.zustand() + ' bei ' + zahl() + (patzer.length ? ' (' + patzer.join(', ') + ')' : ''));
    if (!d && zahl() - anfang >= n) return ok(zahl());
    const teile = f.teile().filter((t) => t.y < f.oben() + 0.01).sort((a, b) => b.y - a.y), erst = teile[0];
    if (d) { if (erst) f.korb(erst.x < 0.5 ? 0.85 : 0.15); }
    else if (erst) {
      const z = teile.find((t) => t.art === 'ziegel'), krug = erst.art === 'krug' ? erst : null;
      let x = z ? z.x : 0.5;
      if (krug && Math.abs(x - krug.x) < K / 2 + T * 0.75) x = krug.x + Math.sign(x - krug.x || (krug.x < 0.5 ? 1 : -1)) * (K / 2 + T * 0.8);
      f.korb(Math.min(1 - K / 2, Math.max(K / 2, x)));
    }
    requestAnimationFrame(schritt);
  };
  schritt();
}), [n, daneben]);
try {
  await s.waitForSelector('html[data-event="babel"] .quest', { timeout: 25000 });
  await s.waitForTimeout(2500); await bild('01-map');
  console.log(await stand());
  if (!teil || teil === 'turm') {
    await quest(2).click({ force: true }); await s.waitForSelector('.turm'); await s.waitForTimeout(900); await bild('02-turm-start');
    console.log('Etage', await etage(false, 0.05), await etage(false, 0.2)); await s.waitForTimeout(250); await bild('03-turm-2');
    console.log('daneben', await etage(true)); await s.waitForTimeout(300); await bild('04-turm-daneben');
    pruefen(!(await s.locator('.turm-ende').isHidden()), 'Fenster „daneben“');
    await s.locator('.turm-nochmal').click({ force: true }); await s.waitForTimeout(500);
    for (let i = 0; i < 10; i++) { const h = await etage(); if (i === 0) { await s.waitForTimeout(250); await bild('05a-turm-unter-linie'); } if (i === 4) { await s.waitForTimeout(200); await bild('05-turm-5'); } if (h === 'zu lange') { pruefen(false, 'Etage ' + i); break; } }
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
  if (!teil || teil === 'fangen') {
    await quest(0).click({ force: true }); await s.waitForSelector('.fangen'); await s.waitForTimeout(1600); await bild('20-fangen-start');
    console.log('gefangen', await fangen(6)); await s.waitForTimeout(150); await bild('21-fangen-kombo');
    console.log('daneben', await fangen(0, true)); await s.waitForTimeout(1300); await bild('22-fangen-vorbei');
    pruefen(!(await s.locator('.turm-ende').isHidden()), 'Fenster „Feierabend“');
    await s.locator('.turm-nochmal').click({ force: true }); await s.waitForTimeout(400);
    const r = await fangen(40); console.log('bis voll', r); await s.waitForTimeout(1500); await bild('23-fangen-fertig');
    pruefen(String(r).startsWith('fertig') || r === 40, 'Fangen-Quest voll (' + r + ')');
    pruefen(!(await s.locator('.turm-ende').isHidden()), 'Fenster „Korb voll“');
    await s.locator('.turm-zu').click({ force: true }); await s.waitForTimeout(400);
    pruefen(await s.locator('.fangen').count() === 0, 'Fangen zu');
    pruefen((await quest(0).getAttribute('class')).includes('fertig'), 'Fangen-Quest fertig');
    console.log(await stand());
  }
} catch (e) { fehler.push('Ablauf: ' + e.message.split('\n')[0]); await bild('fehler'); }
await zu();
console.log(fehler.length ? [...new Set(fehler)].join('\n') : 'keine Fehler');
process.exitCode = fehler.length ? 1 : 0;
