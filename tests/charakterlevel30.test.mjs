// Ab 0.86.0 (Wunsch Lukas): Charakter-Karten bis Lv. 30, Lv. 11–30 mit halber Steigerung der Gabe.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { REGELN } from '../js/inhalte/regeln.js';
import { MITARBEITER, BESONDERE, charakterFuer } from '../js/inhalte/mitarbeiter/index.js';
import { mitarbeiterBoni, alleMinistriesFaktor, charakterStufen, charakterStufenAbwechselnd } from '../js/logik/formeln.js';
import { kartenFuerLevel, hoechstesLevel, kartenStand, charakterMaxLevel } from '../js/logik/karten.js';
import { schalterSetzen } from '../js/logik/schalter.js';
import { neuerLauf, neuDauerhaft, ergaenzen } from '../js/logik/speicher.js';
import { MINISTRIES } from '../js/inhalte/ministries/index.js';
import { zeitSegenWert } from '../js/logik/zeitsegen.js';
import { evaWerte } from '../js/logik/eva.js';
import { ruthWerte } from '../js/logik/ruth.js';
import { jesusWerte } from '../js/logik/jesus.js';
import { mannaWerte } from '../js/logik/mose.js';

const ALLE = [...MITARBEITER, ...BESONDERE];

test('Schalter charakterlevel30: aus = höchstes Level 10 (wie bisher), an = 30; erreichte Level bleiben', () => {
  assert.equal(REGELN.mitarbeiterMaxLevel, 30);
  schalterSetzen({});
  assert.equal(charakterMaxLevel(), 10); // Voreinstellung aus
  assert.equal(hoechstesLevel('charakter', 'hirte'), 10);
  const d = neuDauerhaft(MINISTRIES), lauf = neuerLauf(MINISTRIES);
  d.mitarbeiter.hirte = { level: 15, anzahl: 0 };
  ergaenzen(lauf, d, MINISTRIES);
  assert.equal(d.mitarbeiter.hirte.level, 15, 'Spielstand behält Lv. 15 auch bei Schalter aus');
  assert.equal(kartenStand({ lauf, dauerhaft: d }, 'charakter', 'hirte').hoechstes, true);
  schalterSetzen({ charakterlevel30: true });
  assert.equal(hoechstesLevel('charakter', 'hirte'), 30);
  assert.equal(kartenStand({ lauf, dauerhaft: d }, 'charakter', 'hirte').hoechstes, false);
  schalterSetzen({});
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
  assert.deepEqual([jesusWerte(30).wunderSek / 60, jesusWerte(30).abklingSek / 3600], [250, 8.5]);
});

test('Hirte ab Lv. 11 (0.88.1): Offline-Anteil bleibt höchstens 100 %, dafür längere Offline-Zeit (Lv. 30 = 12 h)', async () => {
  const { offlineMaxStunden, offlineStundenPlus, offlineAnteil, nachholen } = await import('../js/logik/spiel.js');
  const hirte = charakterFuer('hirte');
  assert.equal(offlineStundenPlus(hirte, 10), 0);
  assert.equal(offlineStundenPlus(hirte, 11), 0.2);
  assert.ok(Math.abs(offlineStundenPlus(hirte, 30) - 4) < 1e-9);
  const mit = (lv) => {
    const z = { lauf: neuerLauf(MINISTRIES), dauerhaft: neuDauerhaft(MINISTRIES) };
    z.dauerhaft.mitarbeiter.hirte = { level: lv, anzahl: 0 };
    ergaenzen(z.lauf, z.dauerhaft, MINISTRIES);
    z.lauf.charaktere = ['hirte']; // im Durchlauf gewählt
    return z;
  };
  const z10 = mit(10), z30 = mit(30);
  assert.equal(offlineAnteil(z10), 1);
  assert.equal(offlineAnteil(z30), 1);
  assert.equal(offlineMaxStunden(z10), 8);
  assert.equal(offlineMaxStunden(z30), 12);
  // Nachholen: 20 h weg → Lv. 30 zählt 12 h, Lv. 10 8 h
  assert.equal(nachholen(z30, [], 1, 1 + 20 * 3600 * 1000).sek, 12 * 3600);
  assert.equal(nachholen(z10, [], 1, 1 + 20 * 3600 * 1000).sek, 8 * 3600);
});
