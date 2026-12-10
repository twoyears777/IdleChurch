// Ab 0.86.0 (Wunsch Lukas): Charakter-Karten bis Lv. 30, Lv. 11–30 mit halber Steigerung der Gabe.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { REGELN } from '../js/inhalte/regeln.js';
import { MITARBEITER, BESONDERE, charakterFuer } from '../js/inhalte/mitarbeiter/index.js';
import { mitarbeiterBoni, alleMinistriesFaktor, charakterStufen, charakterStufenAbwechselnd } from '../js/logik/formeln.js';
import { kartenFuerLevel, hoechstesLevel } from '../js/logik/karten.js';
import { zeitSegenWert } from '../js/logik/zeitsegen.js';
import { evaWerte } from '../js/logik/eva.js';
import { ruthWerte } from '../js/logik/ruth.js';
import { jesusWerte } from '../js/logik/jesus.js';
import { mannaWerte } from '../js/logik/mose.js';

const ALLE = [...MITARBEITER, ...BESONDERE];

test('Charakter-Karten: höchstes Level 30, Ministries weiter 30', () => {
  assert.equal(REGELN.mitarbeiterMaxLevel, 30);
  assert.equal(hoechstesLevel('charakter', 'hirte'), 30);
});

test('Kartenzahlen Charaktere: bis Lv. 10 wie bisher, dann 55 … 150; Episch/Legendär 1/2/3', () => {
  assert.equal(REGELN.kartenFuerLevelCharakter.length, REGELN.mitarbeiterMaxLevel - 1);
  assert.deepEqual(REGELN.kartenFuerLevelCharakter.slice(0, 9), REGELN.kartenFuerLevel.slice(0, 9));
  assert.equal(kartenFuerLevel(10, 'gewoehnlich', 'charakter'), 55);
  assert.equal(kartenFuerLevel(29, 'ultraSelten', 'charakter'), 150);
  assert.equal(kartenFuerLevel(10, 'gewoehnlich'), 60); // Ministries unverändert
  for (const s of ['episch', 'legendaer']) {
    assert.equal(REGELN.kartenFuerLevelJeSeltenheit[s].length, REGELN.mitarbeiterMaxLevel - 1);
    assert.equal(kartenFuerLevel(9, s, 'charakter'), 1);
    assert.equal(kartenFuerLevel(10, s, 'charakter'), 2);
    assert.equal(kartenFuerLevel(20, s, 'charakter'), 3);
  }
});

test('Stufen: bis Lv. 10 voll, danach halb', () => {
  assert.deepEqual(charakterStufen(10), { voll: 9, danach: 0, wert: 9 });
  assert.deepEqual(charakterStufen(30), { voll: 9, danach: 20, wert: 19 });
  assert.equal(charakterStufenAbwechselnd(10, true), 5);
  assert.equal(charakterStufenAbwechselnd(30, true), 10);
  assert.equal(charakterStufenAbwechselnd(30, false), 9); // Lv. 3–9 voll (4), Lv. 11–29 halb (10 × ½)
});

test('Normale Mitarbeiter: Lv. 10 unverändert, Lv. 11–30 kleiner (×1,2 / ×1,1)', () => {
  const z = mitarbeiterBoni(10), d = mitarbeiterBoni(30);
  assert.equal(Math.round(z.ertrag * 10) / 10, 41.6);
  assert.ok(Math.abs(d.ertrag / z.ertrag - 1.2 ** 10) < 1e-9);
  assert.ok(Math.abs(d.geschwindigkeit / z.geschwindigkeit - 1.1 ** 10) < 1e-9);
});

test('Gaben mit fester Steigerung: Lv. 10 unverändert, Hirte Lv. 30 ×2,6, Maria Lv. 30 ×3,2', () => {
  const hirte = charakterFuer('hirte'), maria = charakterFuer('maria');
  assert.equal(alleMinistriesFaktor(hirte.offlineBonus, 10), 2);
  assert.equal(alleMinistriesFaktor(hirte.offlineBonus, 30), 2.6);
  assert.equal(alleMinistriesFaktor(maria.alleMinistries, 10), 2.2);
  assert.equal(alleMinistriesFaktor(maria.alleMinistries, 30), 3.2);
});

test('Jede Gabe wird bis Lv. 30 mit jedem Level besser (Tabellen bis Lv. 30)', () => {
  for (const c of ALLE) {
    const l = c.zeitSegen || c.zeitKarten || c.zeitSpenden || c.zeitBrunnen || c.zeitDienst;
    if (l) assert.equal(l.length, REGELN.mitarbeiterMaxLevel, c.id);
  }
  const proStunde = (c, lv) => { const w = zeitSegenWert(c, lv); return (w.segen ?? w.karten) / w.sek; };
  for (const c of ALLE.filter((x) => x.zeitSegen || x.zeitKarten)) {
    for (let lv = 11; lv <= 30; lv++) assert.ok(proStunde(c, lv) > proStunde(c, lv - 1), `${c.id} Lv. ${lv}`);
  }
  for (let lv = 11; lv <= 30; lv++) {
    assert.ok(jesusWerte(lv).wunderSek > jesusWerte(lv - 1).wunderSek && jesusWerte(lv).abklingSek < jesusWerte(lv - 1).abklingSek);
    assert.ok(mannaWerte(lv).karten[1] >= mannaWerte(lv - 1).karten[1]);
    const e = evaWerte(lv), ev = evaWerte(lv - 1);
    assert.ok(e.dauerSek > ev.dauerSek || e.faktor > ev.faktor, `Eva Lv. ${lv}`);
    assert.ok(ruthWerte(lv).faktor >= ruthWerte(lv - 1).faktor);
  }
  assert.deepEqual([jesusWerte(30).wunderSek / 60, jesusWerte(30).abklingSek / 3600], [220, 10]);
});
