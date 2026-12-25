// Automatische Tests für Spielregeln und Logik. Ausführen: npm test
import { offlineWirkung, spendenWirkung } from '../js/logik/pruefungen.js'; // ab 0.35.0
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { zahl } from '../js/ansicht/format.js';
import { REGELN } from '../js/inhalte/regeln.js';
import { MINISTRIES } from '../js/inhalte/ministries/index.js';
const START_MINISTRIES = MINISTRIES.filter((m) => m.start !== false);
import { MITARBEITER, mitarbeiterFuer } from '../js/inhalte/mitarbeiter/index.js';
import { PLAETZE } from '../js/inhalte/plaetze.js';
import { aktiveMinistries, aufPlatz, ziehen, ministryFuer } from '../js/logik/plaetze.js';
import { ertragProSekunde, preis, bezahlbar, maxAnzahl, boniBis, naechsterBonus, vorherigerBonus, ertragProDurchlauf, mitarbeiterBoni, geschwindigkeit, durchlaufDauer } from '../js/logik/formeln.js';
import { neuerLauf, neuDauerhaft, ergaenzen, laden, speichern, meldungMerken, meldungHolen, startMitarbeiter } from '../js/logik/speicher.js';
import {
  zeitVergeht, nachholen, einsammeln, bereit, bauen, stufenKaufen, automatisieren, kannAutomatisieren,
  karteAufsteigen, mitarbeiterAufsteigen, mitarbeiterLevel, meldungZeigen, spendenProSekunde, ertragGesamtProSekunde,
  kannPrestige, prestige, prestigeSegen, prestigeFortschritt, prestigeBonus, prestigeKartenAnzahl,
  karteVerbesserbar, mitarbeiterVerbesserbar, etwasVerbesserbar,
} from '../js/logik/spiel.js';
import { kartenStand, zufallsKarten, kartenGeben, sammelbareKarten, nochZiehbareKarten, kartenFuerLevel, kartenSumme, levelSegenKosten } from '../js/logik/karten.js';
import { truheFuer, truheKaufen, kannTruheKaufen, etwasImShop, korbBereit, korbWartezeit, korbAbholen } from '../js/logik/truhen.js';
import { TRUHEN, KOLLEKTEN_KORB } from '../js/inhalte/truhen.js';

// Für die Tests feste Plätze: die ersten 7 Ministries der Sammlung in dieser Reihenfolge.
const FEST = MINISTRIES.slice(0, PLAETZE.length).map((m) => m.id);
const bibel = aufPlatz(MINISTRIES[0], 1);
const orgel = aufPlatz(MINISTRIES[1], 2);
const neu = () => {
  const z = { lauf: neuerLauf(MINISTRIES, FEST), dauerhaft: neuDauerhaft(MINISTRIES) };
  ergaenzen(z.lauf, z.dauerhaft, MINISTRIES);
  startMitarbeiter(z.lauf, z.dauerhaft); // ab 0.16.0: neuer Spielstand = Mitarbeiter von Platz 1
  return z;
};
const A = (z) => aktiveMinistries(z);
const prestigeBereit = (z) => { z.lauf.ministries[z.lauf.plaetze[z.lauf.plaetze.length - 1]].stufe = REGELN.prestigeAbStufe; }; // ab 0.11.0
const speicherAttrappe = () => { const m = new Map(); return { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, v) }; };

test('Zahlen mit Kürzeln', () => {
  assert.equal(zahl(999), '999');
  assert.equal(zahl(1500), '1,50K');
  assert.equal(zahl(182.3e9), '182,3B');
  assert.equal(zahl(1e15), '1,00aa');
  assert.equal(zahl(999999), '1,00M');
});

test('14 Ministries in der Sammlung (ab 1.12.0 Jüngerschaftsschule), genau 7 zum Start; die alten 8 mit Mitarbeiter; sieben Plätze', () => {
  assert.deepEqual(MINISTRIES.map((m) => m.name),
    ['Bibelstunde', 'Orgelgottesdienst', 'Jugendkreis', 'Seniorennachmittag', 'Lobpreisgottesdienst',
      'Kinderkirche', 'Kirchenchor', 'Jugendgottesdienst',
      'Krabbelgruppe', 'Blasorchester', 'Pfadfinder', 'Gemischte Jungschar', 'Kirchencafé', 'Jüngerschaftsschule']);
  assert.equal(START_MINISTRIES.length, 7, 'ab 0.16.0 genau 7 zum Start (Lukas)');
  assert.ok(!START_MINISTRIES.some((m) => m.id === 'senioren'), 'Seniorennachmittag erst mit der Karte');
  for (const m of MINISTRIES.slice(0, 8)) assert.ok(mitarbeiterFuer(m.id), `${m.id} hat keinen Mitarbeiter`);
  for (const m of MINISTRIES.slice(8)) assert.equal(mitarbeiterFuer(m.id)?.id ?? null, m.id === 'krabbelgruppe' ? 'zachaeus' : null, `${m.id}: neue Ministries ohne Mitarbeiter (ab 0.55.0 außer Krabbelgruppe → Zachäus)`);
  for (const m of MINISTRIES) assert.ok(!('freischaltKosten' in m), `${m.id}: Kosten gehören an den Platz`);
  assert.equal(new Set(MITARBEITER.map((m) => m.ministry)).size, MITARBEITER.length);
  assert.equal(PLAETZE.length, 7);
  assert.equal(PLAETZE[0].freischaltKosten, 0);
  PLAETZE.forEach((p, i) => { if (i > 0) assert.ok(p.freischaltKosten > PLAETZE[i - 1].freischaltKosten); });
});

test('Ziehen: 7 verschiedene aus 8, zufällige Reihenfolge, Platz 1 ist gebaut', () => {
  const ids = ziehen(MINISTRIES, 7);
  assert.equal(ids.length, 7);
  assert.equal(new Set(ids).size, 7);
  const lauf = neuerLauf(MINISTRIES);
  assert.equal(lauf.plaetze.length, 7);
  assert.equal(lauf.ministries[lauf.plaetze[0]].stufe, 1);
  assert.equal(lauf.ministries[lauf.plaetze[1]].stufe, 0);
  // verschiedene Zufallszahlen geben verschiedene Reihenfolgen
  let n = 0; const z = () => ((n = (n * 9301 + 49297) % 233280) / 233280);
  const reihen = new Set(Array.from({ length: 20 }, () => ziehen(MINISTRIES, 7, z).join()));
  assert.ok(reihen.size > 5);
});

test('Ministry auf einem Platz bekommt die Werte des Platzes', () => {
  const z = neu();
  z.lauf = neuerLauf(MINISTRIES, ['lobpreis', 'bibel', 'orgel', 'jugendkreis', 'senioren', 'kinderkirche', 'kirchenchor']);
  ergaenzen(z.lauf, z.dauerhaft, MINISTRIES);
  const [unten, zwei] = A(z);
  assert.equal(unten.id, 'lobpreis');
  assert.equal(unten.nr, 1);
  assert.equal(unten.freischaltKosten, 0);
  assert.equal(unten.basisErtrag, PLAETZE[0].basisErtrag);
  assert.equal(zwei.id, 'bibel');
  assert.equal(zwei.freischaltKosten, PLAETZE[1].freischaltKosten * REGELN.ersterLaufKostenFaktor); // ab 0.33.0: erster Durchlauf günstiger
  assert.equal(z.lauf.ministries.lobpreis.stufe, 1, 'Platz 1 ist gebaut');
  assert.equal(ministryFuer(z, 'jugendgottesdienst').nr, undefined, 'nicht im Lauf');
});

test('Start: Bibelstunde gebaut, Matthäus ist da, sonst nichts', () => {
  const z = neu();
  assert.equal(z.lauf.ministries.bibel.stufe, 1);
  assert.equal(z.lauf.ministries.orgel.stufe, 0);
  assert.equal(mitarbeiterLevel(z, 'bibel'), 1);
  assert.equal(mitarbeiterLevel(z, 'orgel'), 0);
});

test('Ohne Automatisierung: läuft von selbst, wartet am Ende aufs Einsammeln', () => {
  const z = neu();
  zeitVergeht(z, A(z), 1);
  assert.equal(bereit(z, bibel), false);
  zeitVergeht(z, A(z), 5);
  assert.equal(bereit(z, bibel), true);
  assert.equal(z.lauf.spenden, 0, 'nichts ohne Antippen');
  // ab 0.18.0: der Start-Charakter bringt schon auf Lv. 1 Spenden ×1,3
  assert.equal(einsammeln(z, bibel), REGELN.mitarbeiterStartErtrag);
  assert.equal(z.lauf.spenden, REGELN.mitarbeiterStartErtrag);
  assert.equal(bereit(z, bibel), false, 'nächster Durchlauf startet');
  assert.equal(einsammeln(z, bibel), 0);
});

test('MAX geht nur bis zum nächsten Bonus, Bonus gibt Segen', () => {
  const z = neu();
  z.lauf.spenden = 1e6;
  assert.equal(maxAnzahl(bibel, 1, 1e6), 9);
  const r = stufenKaufen(z, bibel, 'max');
  assert.equal(r.gekauft, 9);
  assert.equal(z.lauf.ministries.bibel.stufe, 10);
  assert.equal(r.boni, 1);
  assert.equal(z.dauerhaft.segen, REGELN.segenProBonus);
  assert.equal(stufenKaufen(z, bibel, 'max').gekauft, 15, 'dann bis 25');
  assert.equal(z.dauerhaft.segen, 2 * REGELN.segenProBonus);
});

test('MAX ohne genug Geld kauft so viel wie bezahlbar', () => {
  const n = bezahlbar(bibel, 1, 20);
  assert.ok(n > 0 && n < 9);
  assert.equal(maxAnzahl(bibel, 1, 20), n);
  assert.ok(preis(bibel, 1, n) <= 20);
});

test('Boni-Stufen', () => {
  assert.equal(boniBis(9), 0);
  assert.equal(boniBis(10), 1);
  assert.equal(boniBis(150), 5);
  assert.equal(naechsterBonus(25), 50);
  assert.equal(naechsterBonus(120), 150);
  assert.equal(vorherigerBonus(120), 100);
  assert.equal(ertragProDurchlauf(bibel, 10, { level: 1 }), 20);
});

test('Bauen gibt ab 0.16.0 keinen Mitarbeiter mehr (den muss man ziehen)', () => {
  const z = neu();
  z.lauf.spenden = orgel.freischaltKosten;
  assert.equal(bauen(z, orgel), true);
  assert.equal(mitarbeiterLevel(z, 'orgel'), 0);
  assert.equal(z.dauerhaft.karten.orgel.frei, true);
});

test('Automatisieren braucht Spenden (ab 0.16.0 keinen Mitarbeiter mehr)', () => {
  const z = neu();
  z.lauf.spenden = bibel.automatisierenKosten - 1;
  assert.equal(kannAutomatisieren(z, bibel), false);
  z.lauf.spenden = bibel.automatisierenKosten;
  assert.equal(kannAutomatisieren(z, orgel), false, 'Orgel nicht gebaut');
  assert.equal(automatisieren(z, bibel), true);
  assert.equal(z.lauf.spenden, 0);
  assert.equal(kannAutomatisieren(z, bibel), false, 'nur einmal');
  delete z.dauerhaft.mitarbeiter.hanna;
  z.lauf.ministries.bibel.automatisch = false;
  z.lauf.spenden = 1e9;
  assert.equal(kannAutomatisieren(z, bibel), true, 'ohne Mitarbeiter geht es ab 0.16.0 auch');
});

test('Automatisiert: sammelt selbst ein, auch nach dem Weglegen (max. 8 h)', () => {
  const z = neu();
  z.lauf.ministries.bibel.automatisch = true;
  zeitVergeht(z, A(z), 10);
  assert.equal(z.lauf.spenden, Math.floor(10 / A(z)[0].durchlaufSek) * REGELN.mitarbeiterStartErtrag); // ab 0.18.0: Start-Charakter ×1,3
  const jetzt = Date.now();
  const r = nachholen(z, A(z), jetzt - 24 * 3600e3, jetzt);
  assert.equal(r.sek, REGELN.offlineMaxStunden * 3600);
  // ab 0.24.0: 50 %; ab 0.35.0 × Gabe der Bibelstunde (steht auf Platz 1 und ist gebaut)
  const basis = Math.round(r.sek / A(z)[0].durchlaufSek) * REGELN.mitarbeiterStartErtrag * Math.min(1, REGELN.offlineAnteil * offlineWirkung(z));
  // ab 0.46.0: höchstens um schnapszahlMaxAufschlag aufgerundet (67 auf dem Kontostand)
  assert.ok(r.verdient >= basis && r.verdient <= basis * (1 + REGELN.schnapszahlMaxAufschlag) + 1e-9);
});

test('Offline-Anteil erst ab 10 s Lücke (ab 0.55.0, Wunsch Lukas), kürzer zählt voll', () => {
  assert.equal(REGELN.offlineAnteilAbSek, 10);
  const lauf = (sek, opt) => {
    const z = neu();
    z.lauf.ministries.bibel.automatisch = true;
    z.lauf.spenden = 0;
    const jetzt = 1_000_000_000_000;
    return nachholen(z, A(z), jetzt - sek * 1000, jetzt, opt).verdient;
  };
  for (const sek of [9, 60]) assert.ok(lauf(sek, { anteil: 1 }) > 0, `${sek} s bringt etwas`);
  assert.equal(lauf(9), lauf(9, { anteil: 1 }), '9 s: voll wie online');
  assert.ok(lauf(60) < lauf(60, { anteil: 1 }) * 0.9, '60 s: nur Offline-Anteil');
});

test('Nicht automatisiert: beim Weglegen nur bis zum Ende des Durchlaufs', () => {
  const z = neu();
  const jetzt = Date.now();
  const r = nachholen(z, A(z), jetzt - 3600e3, jetzt);
  assert.equal(r.verdient, 0);
  assert.equal(bereit(z, bibel), true);
});

test('Spielstand speichern und laden (zwei Teile, Mitarbeiter dauerhaft)', () => {
  const s = speicherAttrappe();
  const z = neu();
  z.lauf.spenden = 123;
  z.lauf.ministries.bibel.automatisch = true;
  z.dauerhaft.segen = 4;
  speichern(z, 1000, s);
  const g = laden(MINISTRIES, s);
  assert.equal(g.lauf.spenden, 123);
  assert.equal(g.lauf.ministries.bibel.automatisch, true);
  assert.equal(g.dauerhaft.segen, 4);
  assert.equal(g.dauerhaft.mitarbeiter.hanna.level, 1);
  assert.equal(g.zuletzt, 1000);
  assert.ok(!('mitarbeiter' in g.lauf) && !('spenden' in g.dauerhaft));
});

test('Spielstand Version 4 (0.6.0) wird zu Version 5: Level und Segen bleiben, 0 Karten gesammelt', () => {
  const s = speicherAttrappe();
  s.setItem('idlechurch_lauf', JSON.stringify({ version: 4, spenden: 10, plaetze: FEST, ministries: { bibel: { stufe: 30, fortschritt: 0, automatisch: true } } }));
  s.setItem('idlechurch_dauerhaft', JSON.stringify({ version: 4, segen: 42, prestige: 3,
    karten: { bibel: { level: 6, frei: true } }, mitarbeiter: { hanna: { level: 7 } }, zaehler: { boni: 12 }, erfolge: {} }));
  const g = laden(MINISTRIES, s);
  assert.equal(g.dauerhaft.version, 5);
  assert.equal(g.dauerhaft.segen, 42);
  assert.deepEqual(g.dauerhaft.karten.bibel, { level: 6, frei: true, anzahl: 0 });
  assert.deepEqual(g.dauerhaft.mitarbeiter.hanna, { level: 7, anzahl: 0 });
  g.dauerhaft.karten.bibel.anzahl = 7;
  speichern(g, 1, s);
  assert.equal(laden(MINISTRIES, s).dauerhaft.karten.bibel.anzahl, 7, 'gesammelte Karten werden gespeichert');
});

test('Alter Spielstand (Version 1) wird übernommen', () => {
  const s = speicherAttrappe();
  s.setItem('idlechurch_lauf', JSON.stringify({ version: 1, spenden: 50, ministries: { bibel: { stufe: 12, fortschritt: 1, laeuft: true } } }));
  s.setItem('idlechurch_dauerhaft', JSON.stringify({ version: 1, segen: 2, karten: { bibel: { mitarbeiter: true, ausstattung: 1, tempo: 0 } } }));
  const g = laden(MINISTRIES, s);
  assert.equal(g.lauf.ministries.bibel.stufe, 12);
  assert.equal(g.lauf.ministries.lobpreis.stufe, 0);
  assert.deepEqual(g.lauf.plaetze.slice(0, 5), ['bibel', 'orgel', 'jugendkreis', 'senioren', 'lobpreis'], 'alte 5 bleiben unten');
  assert.equal(g.lauf.plaetze.length, 7);
  assert.ok(g.lauf.plaetze.slice(5).every((id) => ['kinderkirche', 'kirchenchor', 'jugendgottesdienst'].includes(id)), 'oben zwei neue');
  assert.equal(g.dauerhaft.prestige, 0);
  assert.equal(g.dauerhaft.karten.bibel.level, 2, 'alte Ausstattung 1 wird Level 2');
  assert.equal(g.dauerhaft.mitarbeiter.hanna.level, 1);
});

test('Ministry-Karte: Nächstes Level braucht Karten und (ab 0.57.0) etwas Segen', () => {
  const z = neu();
  const k = z.dauerhaft.karten.bibel;
  assert.equal(k.level, 1);
  assert.equal(k.anzahl, 0);
  z.dauerhaft.segen = 1e9;
  assert.equal(karteAufsteigen(z, bibel), false, 'Segen allein reicht nicht mehr');
  k.anzahl = REGELN.kartenFuerLevel[0] - 1;
  assert.equal(karteAufsteigen(z, bibel), false, 'eine Karte zu wenig');
  k.anzahl = REGELN.kartenFuerLevel[0] + 3;
  const vorher = ertragProDurchlauf(bibel, 1, k);
  assert.equal(karteAufsteigen(z, bibel), true);
  assert.equal(k.level, 2);
  assert.equal(k.anzahl, 3, 'überzählige Karten bleiben fürs nächste Level');
  assert.equal(z.dauerhaft.segen, 1e9 - 1, 'ab 0.57.0: Ministry Lv. 1 → 2 kostet 1 Segen');
  assert.equal(ertragProDurchlauf(bibel, 1, k), vorher, 'ab 0.35.1: Karten-Level geben keine Spenden mehr (nur die Gabe)');
  k.level = REGELN.ministryMaxLevel;
  k.anzahl = 999;
  assert.equal(kartenStand(z, 'ministry', 'bibel').hoechstes, true);
  assert.equal(karteAufsteigen(z, bibel), false, 'höchstes Level');
});

test('Karten-Staffelung: 5, 8, 12, 16, 20, 25, 30, 40, 50 (Lukas)', () => {
  assert.deepEqual(REGELN.kartenFuerLevel.slice(0, 9), [5, 8, 12, 16, 20, 25, 30, 40, 50]); // ab 0.22.0 weiter bis Lv. 30
  assert.equal(kartenFuerLevel(1), 5);
  assert.equal(kartenFuerLevel(9), 50);
  const z = neu();
  z.dauerhaft.segen = 5;
  z.dauerhaft.karten.bibel.anzahl = 5;
  assert.deepEqual(kartenStand(z, 'ministry', 'bibel'),
    { level: 1, anzahl: 5, noetig: 5, hoechstes: false, voll: true, segen: 1, bezahlbar: true, bereit: true, anteil: 1 });
  z.dauerhaft.karten.bibel.anzahl = 9;
  assert.equal(kartenStand(z, 'ministry', 'bibel').voll, true, 'voll: weiter sammeln geht');
});

test('Charakter-Karte: Nächstes Level braucht Karten', () => {
  const z = neu();
  z.dauerhaft.segen = 100;
  assert.equal(mitarbeiterAufsteigen(z, 'hanna'), false);
  z.dauerhaft.mitarbeiter.hanna.anzahl = kartenFuerLevel(1);
  assert.equal(mitarbeiterAufsteigen(z, 'hanna'), true);
  assert.equal(mitarbeiterLevel(z, 'bibel'), 2);
  assert.equal(z.dauerhaft.mitarbeiter.hanna.anzahl, 0);
  assert.equal(mitarbeiterAufsteigen(z, 'johann'), false, 'nicht vorhandener Mitarbeiter');
  z.dauerhaft.mitarbeiter.hanna.level = REGELN.mitarbeiterMaxLevel;
  z.dauerhaft.mitarbeiter.hanna.anzahl = 999;
  assert.equal(mitarbeiterAufsteigen(z, 'hanna'), false, 'höchstes Level');
});

test('Karten-Übersicht: verbesserbar, sobald genug Karten da sind', () => {
  const z = neu();
  z.dauerhaft.segen = 100;
  assert.equal(etwasVerbesserbar(z, MINISTRIES, MITARBEITER), false, 'ohne Karten nichts');
  z.dauerhaft.karten.bibel.anzahl = kartenFuerLevel(1) - 1;
  assert.equal(karteVerbesserbar(z, bibel), false, 'eine Karte zu wenig');
  z.dauerhaft.karten.bibel.anzahl = kartenFuerLevel(1);
  assert.equal(karteVerbesserbar(z, bibel), true);
  assert.equal(etwasVerbesserbar(z, MINISTRIES, MITARBEITER), true);
  z.dauerhaft.karten.bibel.frei = false;
  assert.equal(karteVerbesserbar(z, bibel), false, 'nicht freigeschaltete Karte zählt nicht');
  z.dauerhaft.karten.bibel.frei = true;
  z.dauerhaft.karten.bibel.level = REGELN.ministryMaxLevel;
  assert.equal(karteVerbesserbar(z, bibel), false, 'höchstes Level zählt nicht');
  assert.equal(mitarbeiterVerbesserbar(z, 'johann'), false, 'nicht vorhandener Mitarbeiter');
  z.dauerhaft.mitarbeiter.hanna.anzahl = 5;
  assert.equal(mitarbeiterVerbesserbar(z, 'hanna'), true);
});

test('Zufallskarten: nur freigeschaltete Karten, höchstes Level nur, wenn alles oben ist', () => {
  const z = neu();
  assert.deepEqual(sammelbareKarten(z), [{ art: 'ministry', id: 'bibel' }, { art: 'charakter', id: 'hanna' }]);
  // ab 0.16.0 kommen auch Karten, die man noch nicht hat: gewöhnliche Ministries ohne Start-Platz und Mitarbeiter
  const erlaubt = new Set([...sammelbareKarten(z), ...nochZiehbareKarten(z)].map((k) => k.id));
  assert.ok(erlaubt.has('senioren') && erlaubt.has('krabbelgruppe') && erlaubt.has('johann'));
  assert.ok(!erlaubt.has('orgel'), 'nicht gebaute Start-Ministries nicht');
  assert.ok(!erlaubt.has('pfadfinder') && !erlaubt.has('maria'), 'seltene nur über selteneChance');
  const gezogen = zufallsKarten(z, 40);
  assert.equal(gezogen.length, 40);
  assert.ok(gezogen.every((k) => erlaubt.has(k.id)));
  z.dauerhaft.karten.bibel.level = REGELN.ministryMaxLevel;
  assert.ok(zufallsKarten(z, 40).every((k) => k.id !== 'bibel'), 'Karte auf höchstem Level kommt nicht mehr');
  const zusammen = kartenGeben(z, [{ art: 'charakter', id: 'hanna' }, { art: 'ministry', id: 'bibel' }, { art: 'charakter', id: 'hanna' }]);
  assert.deepEqual(zusammen, [{ art: 'charakter', id: 'hanna', anzahl: 2 }, { art: 'ministry', id: 'bibel', anzahl: 1 }]);
  assert.equal(kartenSumme(zusammen), 3);
  assert.equal(z.dauerhaft.mitarbeiter.hanna.anzahl, 2);
});

test('Holztruhe: 10 Segen, 5 Karten, mit 30 % Chance Spenden (~10 Minuten Ertrag)', () => {
  const holz = truheFuer('holz');
  assert.deepEqual(TRUHEN[0], { id: 'holz', preisSegen: 10, karten: 5, spendenChance: 0.3, spendenMinuten: 10, aufwertZu: 'eisen', aufwertChance: 0.05 });
  const z = neu();
  z.dauerhaft.segen = 9;
  z.dauerhaft.korbZuletzt = Date.now(); // Kollekten-Korb gerade abgeholt
  assert.equal(kannTruheKaufen(z, holz), false);
  assert.equal(etwasImShop(z), false);
  assert.equal(truheKaufen(z, holz), null);
  z.dauerhaft.segen = 25;
  assert.equal(etwasImShop(z), false, 'ab 0.21.0: bezahlbare Truhe allein gibt keinen Punkt');
  // zufall: erst 5 × Karte, dann Spenden-Wurf
  const wuerfe = [0, 0, 0.9, 0.9, 0.9, 0.1];
  const r = truheKaufen(z, holz, () => wuerfe.shift());
  assert.equal(z.dauerhaft.segen, 15);
  assert.equal(kartenSumme(r.karten), 5);
  const erwartet = ertragGesamtProSekunde(z, A(z)) * 600;
  assert.ok(erwartet > 0);
  assert.ok(r.spenden >= erwartet - 1e-9 && r.spenden <= erwartet * (1 + REGELN.schnapszahlMaxAufschlag) + 1e-9); // ab 0.46.0: 67-Aufrundung
  assert.equal(z.lauf.spenden, r.spenden);
  const ohne = truheKaufen(z, holz, () => 0.99);
  assert.equal(ohne.spenden, 0, 'Pech: keine Spenden');
  assert.equal(kartenSumme(r.karten) + kartenSumme(ohne.karten), 10);
});

test('Kollekten-Korb: einmal pro Stunde gratis, 5 Karten und 3–6 Segen (ab 0.57.0), sammelt sich nicht an', () => {
  assert.deepEqual(KOLLEKTEN_KORB, { id: 'korb', abstandMinuten: 60, karten: 5, segenMin: 3, segenMax: 6, selteneChance: 0.01 });
  const z = neu();
  const t0 = 1_800_000_000_000;
  assert.equal(korbWartezeit(z, t0), 0, 'noch nie abgeholt: sofort bereit');
  assert.equal(korbBereit(z, t0), true);
  assert.equal(etwasImShop(z, t0), true, 'Punkt am Shop, auch ohne Segen');
  const vorher = z.dauerhaft.segen;
  const r = korbAbholen(z, t0, () => 0); // Pech beim Segen: 3
  assert.equal(kartenSumme(r.karten), 5);
  assert.equal(r.segen, 3);
  assert.equal(z.dauerhaft.segen, vorher + 3);
  assert.equal(korbAbholen(z, t0 + 1000), null, 'gleich danach nicht nochmal');
  assert.equal(etwasImShop(z, t0 + 1000), false);
  assert.equal(Math.round(korbWartezeit(z, t0 + 15 * 60_000)), 45 * 60);
  assert.equal(korbWartezeit(z, t0 - 5 * 3600_000), 3600, 'Uhr zurückgestellt: höchstens eine Stunde warten');
  // nach 5 Stunden wartet trotzdem nur ein Korb
  const t5 = t0 + 5 * 3600_000;
  assert.equal(korbBereit(z, t5), true);
  const r2 = korbAbholen(z, t5, () => 0.999); // Glück beim Segen: 6
  assert.equal(r2.segen, 6);
  assert.equal(korbBereit(z, t5 + 1000), false);
  assert.equal(z.dauerhaft.korbZuletzt, t5);
  // bleibt über Prestige und Speichern erhalten (dauerhafter Teil)
  const d = JSON.parse(JSON.stringify(z.dauerhaft));
  ergaenzen(z.lauf, d, MINISTRIES);
  assert.equal(d.korbZuletzt, t5);
  const alt = neuDauerhaft(MINISTRIES); delete alt.korbZuletzt;
  ergaenzen(neuerLauf(MINISTRIES), alt, MINISTRIES);
  assert.equal(alt.korbZuletzt, 0, 'alter Spielstand: Korb sofort bereit');
});

test('Bonus: mit 25 % Chance eine Karte dieses Ministrys', () => {
  assert.equal(REGELN.bonusKarteChance, 0.25);
  const z = neu();
  z.lauf.spenden = 1e9;
  const r = stufenKaufen(z, bibel, 'max', () => 0.1);
  assert.equal(r.boni, 1);
  assert.equal(r.karten, 1);
  assert.equal(z.dauerhaft.karten.bibel.anzahl, 1);
  const r2 = stufenKaufen(z, bibel, 'max', () => 0.5);
  assert.equal(r2.karten, 0, 'Pech: keine Karte');
  assert.equal(z.dauerhaft.karten.bibel.anzahl, 1);
});

test('Mitarbeiter-Level: abwechselnd Ertrag und Geschwindigkeit', () => {
  // ab 0.18.0: Lv. 1 schon Spenden ×1,3, jedes gerade Level ×2 (Wunsch Lukas)
  assert.deepEqual(mitarbeiterBoni(0), { ertrag: 1, geschwindigkeit: 1 });
  assert.deepEqual(mitarbeiterBoni(1), { ertrag: 1.3, geschwindigkeit: 1 });
  assert.equal(REGELN.mitarbeiterErtragFaktor, 2);
  assert.equal(mitarbeiterBoni(2).ertrag, REGELN.mitarbeiterStartErtrag * REGELN.mitarbeiterErtragFaktor);
  assert.equal(mitarbeiterBoni(3).geschwindigkeit, REGELN.mitarbeiterGeschwindigkeitFaktor);
});

test('Geschwindigkeit: Karten-Level machen nicht schneller (ab 0.35.1), Charakter-Level schon', () => {
  assert.equal(REGELN.mitarbeiterGeschwindigkeitFaktor, 1.8);
  for (const m of MINISTRIES) assert.ok(!m.karte, `${m.id}: alter Eintrag karte.level`);
  // ab 0.35.1: Bibelstunde Karten-Level 3 bringt nichts mehr, Charakter Level 3 ×1,8
  assert.equal(geschwindigkeit(bibel, { level: 3 }, 3), REGELN.mitarbeiterGeschwindigkeitFaktor);
  assert.equal(geschwindigkeit(bibel, { level: 30 }, 0), 1);
  assert.equal(durchlaufDauer(bibel, { level: 3 }, 3), bibel.durchlaufSek / REGELN.mitarbeiterGeschwindigkeitFaktor);
  assert.equal(durchlaufDauer(bibel, { level: 1 }, 0), bibel.durchlaufSek);
});

test('Homebildschirm-App: version.json, Service Worker und Manifest vorhanden', async () => {
  const { readFileSync } = await import('node:fs');
  const wurzel = new URL('..', import.meta.url).pathname;
  const v = JSON.parse(readFileSync(wurzel + 'version.json', 'utf8'));
  assert.equal(typeof v.version, 'string');
  const mf = JSON.parse(readFileSync(wurzel + 'manifest.json', 'utf8'));
  assert.equal(mf.display, 'standalone');
  assert.ok(readFileSync(wurzel + 'sw.js', 'utf8').includes("addEventListener('fetch'"));
});

test('Ministry-Karte wird mit dem Bauen freigeschaltet und bleibt', async () => {
  const { ministryKarteFrei } = await import('../js/logik/spiel.js');
  const z = neu();
  assert.equal(ministryKarteFrei(z, 'bibel'), true);
  assert.equal(ministryKarteFrei(z, 'orgel'), false);
  z.lauf.spenden = orgel.freischaltKosten;
  bauen(z, orgel);
  assert.equal(ministryKarteFrei(z, 'orgel'), true);
  z.lauf = neuerLauf(MINISTRIES); // wie bei einem späteren Prestige
  ergaenzen(z.lauf, z.dauerhaft, MINISTRIES);
  assert.equal(ministryKarteFrei(z, 'orgel'), true);
});

test('Meldung "Willkommen zurück" übersteht das Neuladen beim Update', () => {
  const m = new Map();
  const s = { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, v), removeItem: (k) => m.delete(k) };
  meldungMerken(null, s);
  assert.equal(meldungHolen(s), null);
  meldungMerken({ verdient: 0, sek: 60 }, s);
  assert.equal(meldungHolen(s), null);
  meldungMerken({ verdient: 1234, sek: 3600 }, s);
  assert.deepEqual(meldungHolen(s), { verdient: 1234, sek: 3600 });
  assert.equal(meldungHolen(s), null, 'nur einmal anzeigen');
});

test('Meldung "Willkommen zurück" erst ab 60 Sekunden weg', () => {
  assert.equal(REGELN.offlineMeldungAbSekunden, 60);
  assert.equal(meldungZeigen(500, 5), false);
  assert.equal(meldungZeigen(500, 59.9), false);
  assert.equal(meldungZeigen(500, 60), true);
  assert.equal(meldungZeigen(0, 3600), false);
  // Kurz weg: Spenden kommen trotzdem dazu
  const z = neu();
  bauen(z, bibel); z.lauf.spenden = 1e9; automatisieren(z, bibel);
  const vorher = z.lauf.spenden;
  const jetzt = Date.now();
  const r = nachholen(z, A(z), jetzt - 30e3, jetzt);
  assert.ok(r.verdient > 0);
  assert.equal(z.lauf.spenden, vorher + r.verdient);
  assert.equal(meldungZeigen(r.verdient, r.sek), false);
});

test('Spenden-Übersicht: nur automatisierte Ministries, größter Ertrag zuerst, Summe wie im Kopf', () => {
  const z = neu();
  assert.deepEqual(spendenProSekunde(z, A(z)), { summe: 0, liste: [] }, 'ohne AUTO ist die Liste leer');
  z.lauf.spenden = 1e12;
  bauen(z, orgel);
  z.lauf.ministries.bibel.automatisch = true;
  let r = spendenProSekunde(z, A(z));
  assert.deepEqual(r.liste.map((e) => e.ministry.id), ['bibel'], 'Orgel ohne AUTO fehlt');
  z.lauf.ministries.orgel.automatisch = true;
  r = spendenProSekunde(z, A(z));
  assert.equal(r.liste.length, 2);
  assert.ok(r.liste[0].proSek >= r.liste[1].proSek, 'sortiert');
  // ab 0.9.0-5 mit Platz-Bonus
  const pf = (nr) => 1 + REGELN.platzBonusProPlatz * (nr - 1);
  const b = ertragProSekunde(bibel, 1, z.dauerhaft.karten.bibel, mitarbeiterLevel(z, 'bibel')) * pf(bibel.nr);
  const o = ertragProSekunde(orgel, 1, z.dauerhaft.karten.orgel, mitarbeiterLevel(z, 'orgel')) * pf(orgel.nr);
  assert.ok(Math.abs(r.summe - (b + o) * spendenWirkung(z)) < 1e-9); // ab 0.35.0: × Gabe des Orgelgottesdiensts (gebaut)
  assert.ok(Math.abs(r.liste.reduce((s, e) => s + e.anteil, 0) - 1) < 1e-9, 'Anteile ergeben 100 %');
});

test('Prestige (ab 0.11.0): erst, wenn das Ministry auf Platz 7 Stufe 10 hat', () => {
  const z = neu();
  const letzter = z.lauf.plaetze[z.lauf.plaetze.length - 1];
  assert.deepEqual(prestigeFortschritt(z), { platz: PLAETZE.length, stufe: 0, ziel: REGELN.prestigeAbStufe });
  z.lauf.spenden = 1e15; // Geld allein reicht nicht mehr
  assert.equal(kannPrestige(z), false, 'nur Kontostand reicht nicht');
  assert.equal(prestige(z, MINISTRIES), null);
  z.lauf.ministries[letzter].stufe = REGELN.prestigeAbStufe - 1;
  assert.equal(kannPrestige(z), false, 'Stufe 9 reicht nicht');
  z.lauf.ministries[letzter].stufe = REGELN.prestigeAbStufe;
  assert.equal(kannPrestige(z), true);
  z.lauf.spenden = 0;
  assert.equal(kannPrestige(z), true, 'Kontostand egal');
});

test('Prestige: Spenden, Stufen und AUTO weg; Segen, Karten, Mitarbeiter bleiben; Segen 6, 7, 8 …', () => {
  const z = neu();
  z.lauf.spenden = 1e12;
  bauen(z, orgel); stufenKaufen(z, bibel, 20); automatisieren(z, bibel);
  z.dauerhaft.segen = 3;
  z.dauerhaft.karten.bibel.level = 4;
  z.dauerhaft.mitarbeiter.hanna.level = 5;
  z.lauf.spenden = 1e12;
  prestigeBereit(z);
  assert.equal(prestigeSegen(z), 6);
  const r = prestige(z, MINISTRIES);
  assert.equal(r.segen, 6);
  assert.equal(r.nummer, 1);
  assert.equal(kartenSumme(r.karten), REGELN.prestigeKarten, '15 Karten pro Prestige');
  assert.equal(REGELN.prestigeKarten, 15);
  assert.equal(z.dauerhaft.prestige, 1);
  assert.equal(z.dauerhaft.segen, 9);
  assert.equal(z.lauf.spenden, 0);
  assert.equal(z.lauf.plaetze.length, 7);
  const gebaut = z.lauf.plaetze.filter((id) => z.lauf.ministries[id].stufe > 0);
  assert.deepEqual(gebaut, [z.lauf.plaetze[0]], 'nur Platz 1 gebaut, Stufe 1');
  assert.equal(z.lauf.ministries[z.lauf.plaetze[0]].stufe, 1);
  assert.ok(Object.values(z.lauf.ministries).every((l) => !l.automatisch), 'AUTO muss neu gekauft werden');
  assert.equal(z.dauerhaft.karten.bibel.level, 4);
  assert.equal(z.dauerhaft.karten.orgel.frei, true);
  assert.equal(z.dauerhaft.mitarbeiter.hanna.level, 5);
  assert.equal(prestigeSegen(z), 7);
  z.lauf.spenden = 1e12;
  prestigeBereit(z);
  assert.equal(prestige(z, MINISTRIES).segen, 7);
  assert.equal(prestigeSegen(z), 8);
});

test('0.38.0: Prestige-Bonus +0,2 % je Stufe über 10 auf Segen und Karten, höchstens +100 %', () => {
  const z = neu();
  const letzter = z.lauf.plaetze[z.lauf.plaetze.length - 1];
  z.dauerhaft.prestige = 44; // Grund-Segen 50
  z.lauf.ministries[letzter].stufe = REGELN.prestigeAbStufe;
  assert.equal(prestigeBonus(z), 0);
  assert.equal(prestigeSegen(z), 50);
  z.lauf.ministries[letzter].stufe = 60; // 50 Stufen drüber = +10 %
  assert.equal(prestigeBonus(z), 0.1);
  assert.equal(prestigeSegen(z), 55);
  assert.equal(prestigeKartenAnzahl(z, () => 0), Math.round(REGELN.prestigeKarten * 1.1));
  const r = prestige(z, MINISTRIES, () => 0.5);
  assert.equal(r.segen, 55);
  assert.equal(kartenSumme(r.karten), Math.round(REGELN.prestigeKarten * 1.1));
  const z2 = neu();
  z2.lauf.ministries[z2.lauf.plaetze[z2.lauf.plaetze.length - 1]].stufe = 5000;
  assert.equal(prestigeBonus(z2), REGELN.prestigeBonusMax, 'Deckel');
  z2.lauf.ministries[z2.lauf.plaetze[z2.lauf.plaetze.length - 1]].stufe = 5;
  assert.equal(prestigeBonus(z2), 0, 'unter Stufe 10 kein Abzug');
});

test('Prestige-Zähler und Plätze werden gespeichert', () => {
  const s = speicherAttrappe();
  const z = neu();
  z.lauf.spenden = 1e12;
  prestigeBereit(z);
  assert.ok(prestige(z, MINISTRIES));
  speichern(z, 1000, s);
  const g = laden(MINISTRIES, s);
  assert.equal(g.dauerhaft.prestige, 1);
  assert.deepEqual(g.lauf.plaetze, z.lauf.plaetze);
});

// ---------- Erfolge (0.5.0) ----------
import { ERFOLGE } from '../js/inhalte/erfolge.js';
import { erreichteStufen, belohnung, erfolgStand, erfolgEinsammeln, etwasEinsammelbar, ALLE_ERFOLGE, erfolgStufen } from '../js/logik/erfolge.js';
import { saeen } from './hilfen.mjs';
saeen(); // fester Seed: Tests hängen nicht vom echten Zufall ab

const erfolg = (id) => ALLE_ERFOLGE.find((e) => e.id === id);

test('Erfolge: Stufen sind aufsteigend und der Sammler-Rang passt zur Summe aller Stufen', () => {
  for (const e of ALLE_ERFOLGE) for (let i = 1; i < e.stufen.length; i++) assert.ok(e.stufen[i] > e.stufen[i - 1], e.id);
  const summe = ERFOLGE.liste.reduce((s, e) => s + e.stufen.length, 0);
  assert.equal(ERFOLGE.gesamt.stufen.at(-1), summe);
  assert.equal(erreichteStufen([10, 25], 9), 0);
  assert.equal(erreichteStufen([10, 25], 25), 2);
  assert.equal(belohnung(1), ERFOLGE.belohnungen[0]);
  assert.equal(belohnung(99), ERFOLGE.belohnungen.at(-1));
});

test('Erfolge: Balken zeigt den Gesamtstand passend zur Zahl (0.9.0)', () => {
  const z = neu();
  z.dauerhaft.zaehler = { ...(z.dauerhaft.zaehler || {}), boni: 21 };
  const s = erfolgStand(z, erfolg('boni'));
  assert.equal(s.wert, 21);
  assert.equal(s.ziel, 25);
  assert.equal(s.anteil, 21 / 25);
  z.dauerhaft.zaehler.boni = 0;
  assert.equal(erfolgStand(z, erfolg('boni')).anteil, 0);
  z.dauerhaft.zaehler.boni = 1e6;
  assert.equal(erfolgStand(z, erfolg('boni')).anteil, 1);
});

test('Erfolge: Detail-Fenster kennt jede Stufe mit Status und Belohnung (0.9.0-4)', () => {
  const z = neu();
  z.dauerhaft.zaehler = { ...(z.dauerhaft.zaehler || {}), boni: 30 };
  z.dauerhaft.erfolge = { ...(z.dauerhaft.erfolge || {}), boni: 1 };
  const st = erfolgStufen(z, erfolg('boni'));
  assert.equal(st.length, erfolg('boni').stufen.length);
  assert.deepEqual(st.slice(0, 4).map((s) => s.status), ['eingesammelt', 'bereit', 'aktuell', 'gesperrt']);
  assert.ok(st[1].naechsteBereit);
  assert.equal(st[2].anteil, 30 / 50);
  assert.equal(st[3].anteil, 0);
  st.forEach((s) => assert.equal(s.segen, belohnung(s.nr)));
});

test('Erfolge: Boni beim Stufenkauf zählen dauerhaft, Einsammeln gibt Segen genau einmal', () => {
  const z = neu();
  z.lauf.spenden = 1e12;
  stufenKaufen(z, bibel, 9); // Stufe 10 → 1. Bonus
  assert.equal(z.dauerhaft.zaehler.boni, 1);
  stufenKaufen(z, bibel, 40); // Stufe 50 → 3 Boni
  z.dauerhaft.zaehler.boni = 10;
  const s = erfolgStand(z, erfolg('boni'));
  assert.equal(s.erreicht, 1);
  assert.equal(s.offen, 1);
  assert.ok(etwasEinsammelbar(z));
  const vorher = z.dauerhaft.segen;
  assert.equal(erfolgEinsammeln(z, 'boni'), belohnung(1));
  assert.equal(z.dauerhaft.segen, vorher + belohnung(1));
  assert.equal(erfolgEinsammeln(z, 'boni'), 0);
  assert.ok(!etwasEinsammelbar(z));
  assert.equal(z.dauerhaft.zaehler.boni, 10);
});

test('Erfolge: Charakter- und Ministry-Level zählen rückwirkend, Sammler-Rang zählt die Stufen', () => {
  const z = neu();
  z.dauerhaft.mitarbeiter.hanna = { level: 4 };   // 3 Level-Ups
  z.dauerhaft.karten.bibel.level = 3;             // 2 Level-Ups
  assert.equal(erfolgStand(z, erfolg('charakter')).wert, 3);
  assert.equal(erfolgStand(z, erfolg('ministry')).wert, 2);
  const rang = erfolgStand(z, erfolg('rang'));
  assert.equal(rang.wert, erreichteStufen(erfolg('charakter').stufen, 3) + erreichteStufen(erfolg('ministry').stufen, 2));
});

test('Erfolge: alter Spielstand ohne Zähler bekommt die Boni des laufenden Durchlaufs', () => {
  const lauf = neuerLauf(MINISTRIES, FEST);
  lauf.ministries[FEST[0]].stufe = 60; // Boni bei 10, 25, 50
  const dauerhaft = neuDauerhaft(MINISTRIES);
  delete dauerhaft.zaehler; delete dauerhaft.erfolge;
  ergaenzen(lauf, dauerhaft, MINISTRIES);
  assert.equal(dauerhaft.zaehler.boni, 3);
  assert.equal(dauerhaft.erfolge.boni, 0);
});

test('Level-Rahmen: Stufe passt zum Karten-Level', async () => {
  const { levelRahmen } = await import('../js/logik/formeln.js');
  assert.equal(levelRahmen(1), 'bronze');
  assert.equal(levelRahmen(9), 'bronze');
  assert.equal(levelRahmen(10), 'silber');
  assert.equal(levelRahmen(29), 'gold');
  assert.equal(levelRahmen(30), 'smaragd');
  assert.equal(levelRahmen(49), 'amethyst');
  assert.equal(levelRahmen(50), 'regenbogen');
  assert.equal(levelRahmen(120), 'regenbogen');
});

// ---------- 0.7.0: Stabilität ----------
const speicherMitLoeschen = () => {
  const m = new Map();
  return { m, getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, v), removeItem: (k) => m.delete(k) };
};

test('Spielstand kaputt: Sicherungskopie wird genommen statt Neustart', () => {
  const s = speicherMitLoeschen();
  const z = neu();
  z.dauerhaft.segen = 42;
  z.lauf.spenden = 1234;
  speichern(z, 1000, s);
  assert.ok(s.m.has('idlechurch_sicherung'), 'Sicherung beim ersten Speichern');
  s.setItem('idlechurch_dauerhaft', '{kaputt');
  const g = laden(MINISTRIES, s);
  assert.equal(g.wiederhergestellt, true);
  assert.equal(g.dauerhaft.segen, 42);
  assert.equal(g.lauf.spenden, 1234, 'lesbarer Lauf bleibt');
  s.setItem('idlechurch_lauf', '"nur Text"');
  const h = laden(MINISTRIES, s);
  assert.equal(h.lauf.spenden, 1234, 'Lauf aus der Sicherung');
  // ohne Sicherung: wie bisher neu, aber kein Absturz
  const leer = speicherMitLoeschen();
  leer.setItem('idlechurch_dauerhaft', 'kaputt');
  const n = laden(MINISTRIES, leer);
  assert.equal(n.wiederhergestellt, false);
  assert.equal(n.dauerhaft.segen, 0);
});

test('Sicherungskopie höchstens alle sicherungAlleSek', () => {
  const s = speicherMitLoeschen();
  const z = neu();
  speichern(z, 10_000_000, s);
  z.dauerhaft.segen = 7;
  speichern(z, 10_000_000 + 5000, s);
  assert.equal(JSON.parse(s.getItem('idlechurch_sicherung')).dauerhaft.segen, 0, 'nach 5 s noch die alte Sicherung');
  speichern(z, 10_000_000 + REGELN.sicherungAlleSek * 1000, s);
  assert.equal(JSON.parse(s.getItem('idlechurch_sicherung')).dauerhaft.segen, 7);
});

test('Voller Speicher: speichern meldet false, das Spiel läuft weiter', () => {
  const voll = { getItem: () => null, setItem: () => { throw new Error('QuotaExceededError'); } };
  assert.equal(speichern(neu(), 1, voll), false);
});

test('Unendlich viele Spenden werden nicht zu 0 (größte Zahl statt Infinity)', () => {
  const z = neu();
  z.lauf.spenden = Number.MAX_VALUE;
  z.lauf.ministries.bibel.automatisch = true;
  zeitVergeht(z, A(z), 100);
  assert.ok(Number.isFinite(z.lauf.spenden));
  const lauf = JSON.parse(JSON.stringify({ ...z.lauf, spenden: Infinity }));
  assert.equal(lauf.spenden, null, 'JSON kennt kein Infinity');
  const d = { ...z.dauerhaft, segen: Infinity };
  const l2 = { ...z.lauf, spenden: Infinity };
  ergaenzen(l2, d, MINISTRIES);
  assert.equal(l2.spenden, Number.MAX_VALUE);
  assert.equal(d.segen, Number.MAX_VALUE);
});

test('Offline: zurückgestellte Uhr gibt nichts und nimmt nichts, Grenze 8 h', () => {
  const z = neu();
  z.lauf.ministries.bibel.automatisch = true;
  const vorher = z.lauf.spenden;
  assert.deepEqual(nachholen(z, A(z), 10_000, 5_000), { verdient: 0, sek: 0 });
  assert.equal(z.lauf.spenden, vorher);
  const r = nachholen(z, A(z), 0 + 1, 1 + 48 * 3600 * 1000);
  assert.equal(r.sek, REGELN.offlineMaxStunden * 3600);
});

test('MAX bei riesigem Kontostand: genau bis zum nächsten Bonus', () => {
  assert.equal(maxAnzahl(bibel, 10, 1e300), naechsterBonus(10) - 10);
  assert.equal(maxAnzahl(bibel, 10, 0), 0);
});

test('Erfolge: dieselbe Stufe lässt sich nicht doppelt einsammeln', async () => {
  const { erfolgEinsammeln } = await import('../js/logik/erfolge.js');
  const z = neu();
  z.dauerhaft.zaehler.boni = 10;
  const erst = erfolgEinsammeln(z, 'boni');
  assert.ok(erst > 0);
  assert.equal(erfolgEinsammeln(z, 'boni'), 0);
});

test('Ring leuchtet unter einer festen Durchlaufdauer (Regel vorhanden)', () => {
  assert.equal(typeof REGELN.ringLeuchtenUnterSek, 'number');
  assert.ok(REGELN.ringLeuchtenUnterSek > 0 && REGELN.ringLeuchtenUnterSek < 2);
});

// ---------- 0.7.0: Zwischenspeicher pro Version ----------
test('dateien.json ist aktuell und jede Datei darin gibt es', async () => {
  const { readFileSync, existsSync } = await import('node:fs');
  const { dateiliste } = await import('../werkzeuge/dateiliste.mjs');
  const wurzel = new URL('..', import.meta.url).pathname;
  assert.equal(readFileSync(wurzel + 'dateien.json', 'utf8'), dateiliste(), 'npm run dateien ausführen');
  const { dateien } = JSON.parse(readFileSync(wurzel + 'dateien.json', 'utf8'));
  for (const d of dateien) assert.ok(existsSync(wurzel + d), d);
  assert.ok(dateien.includes('index.html') && dateien.includes('js/main.js'));
});

test('Service Worker: Speicher pro Version, version.json immer aus dem Netz', async () => {
  const { readFileSync } = await import('node:fs');
  const sw = readFileSync(new URL('../sw.js', import.meta.url), 'utf8');
  assert.ok(sw.includes("'idlechurch-'"), 'Speichername pro Version');
  assert.ok(sw.includes('dateien.json'));
  assert.ok(/version\|dateien\)\\\.json/.test(sw), 'version.json/dateien.json gehen am Speicher vorbei');
  assert.ok(!sw.includes("cache: 'no-cache' }"), 'nicht mehr jede Datei zuerst im Netz');
});

test('Bilder in design/assets.js: vorhandene Pfade gibt es wirklich', async () => {
  const { existsSync } = await import('node:fs');
  const { ASSETS } = await import('../design/assets.js');
  const wurzel = new URL('..', import.meta.url).pathname;
  for (const p of Object.values(ASSETS.leiste)) assert.ok(existsSync(wurzel + p), p);
  // ab 0.60.0: jeder feste Bildpfad muss es geben (fehlendes Bild = null, sonst 404 bei jedem Start)
  const geh = (o, weg) => { for (const [k, v] of Object.entries(o)) { if (typeof v === 'string' && /\.(webp|png|jpg|svg)$/.test(v)) assert.ok(existsSync(wurzel + v), weg + k + ' → ' + v); else if (v && typeof v === 'object') geh(v, weg + k + '.'); } };
  geh(ASSETS, '');
  for (const art of ['charakter', 'ministry']) assert.ok(existsSync(wurzel + ASSETS.karte(art, 'gewoehnlich')), art);
  for (const m of MINISTRIES) {
    assert.ok(existsSync(wurzel + ASSETS.ministry(m.id).gebaeude), m.id);
    assert.ok(existsSync(wurzel + ASSETS.ministry(m.id).hintergrund), m.id);
  }
  for (const ma of MITARBEITER) assert.ok(existsSync(wurzel + ASSETS.mitarbeiter(ma.id)), ma.id);
});

test('Platz-Bonus (0.9.0-5): je weiter hinten, desto mehr Spenden; Gesamtbonus auf der Karte ohne Platz', async () => {
  const { platzFaktor } = await import('../js/logik/formeln.js');
  const { ertrag, gesamtFaktor } = await import('../js/logik/spiel.js');
  assert.equal(platzFaktor(1), 1);
  assert.equal(platzFaktor(4), 1.75);
  assert.equal(platzFaktor(7), 2.5);
  assert.equal(platzFaktor(undefined), 1);
  const m = MINISTRIES[0];
  const zustand = { lauf: { ministries: { [m.id]: { stufe: 5 } } }, dauerhaft: { karten: { [m.id]: { level: 1 } }, mitarbeiter: {} } };
  const vorne = aufPlatz(m, 1), hinten = aufPlatz(m, 7);
  const ohne = ertragProDurchlauf(hinten, 5, { level: 1 }, 0);
  assert.equal(ertrag(zustand, hinten), ohne * 2.5);
  assert.equal(ertrag(zustand, vorne), ertragProDurchlauf(vorne, 5, { level: 1 }, 0));
  assert.equal(gesamtFaktor(zustand, hinten), gesamtFaktor(zustand, vorne));
});

test('Karten leveln kostet Segen (ab 0.57.0): steigt mit dem Level, Charaktere je nach Seltenheit', () => {
  assert.equal(levelSegenKosten('charakter', 1), 1);
  assert.equal(levelSegenKosten('charakter', 9), 9);
  assert.equal(levelSegenKosten('charakter', 3, 'selten'), 5, '3 × 1,5 aufgerundet');
  assert.equal(levelSegenKosten('charakter', 9, 'episch'), 18);
  assert.equal(levelSegenKosten('charakter', 9, 'legendaer'), 27);
  assert.equal(levelSegenKosten('ministry', 1), 1);
  assert.equal(levelSegenKosten('ministry', 29), 15);
  const z = neu();
  z.dauerhaft.segen = 0;
  z.dauerhaft.mitarbeiter.hanna.anzahl = kartenFuerLevel(1);
  const s = kartenStand(z, 'charakter', 'hanna');
  assert.ok(s.voll && !s.bezahlbar && !s.bereit, 'genug Karten, aber kein Segen');
  assert.equal(mitarbeiterAufsteigen(z, 'hanna'), false);
  assert.equal(mitarbeiterVerbesserbar(z, 'hanna'), false, 'kein Hinweis-Punkt ohne Segen');
  assert.equal(z.dauerhaft.mitarbeiter.hanna.anzahl, kartenFuerLevel(1), 'Karten bleiben liegen');
  z.dauerhaft.segen = 1;
  assert.equal(mitarbeiterAufsteigen(z, 'hanna'), true);
  assert.equal(z.dauerhaft.segen, 0);
  assert.equal(kartenStand(z, 'charakter', 'hanna').segen, 2, 'Lv. 2 → 3 kostet 2');
});

test('Kosten steigen ab Prestige 30 (ab 1.24.2): Bauen, Stufen und AUTO, höchstens × max', () => {
  const k = REGELN.kostenPrestige;
  const bei = (prestige) => { const z = neu(); z.dauerhaft.prestige = prestige; return aktiveMinistries(z).map((m) => [m.freischaltKosten, m.basisKosten, m.automatisierenKosten, m.basisErtrag]); };
  const grund = bei(k.ab);
  assert.deepEqual(bei(1), grund, 'bis einschließlich 30 unverändert');
  for (const [p, f] of [[k.ab + 1, 1 + k.proPrestige], [k.ab + 10, 1 + 10 * k.proPrestige], [500, k.max]]) {
    bei(p).forEach((m, i) => {
      for (const j of [0, 1, 2]) assert.ok(Math.abs(m[j] - grund[i][j] * f) <= grund[i][j] * 1e-9, `Prestige ${p}`);
      assert.equal(m[3], grund[i][3], 'Ertrag bleibt');
    });
  }
});
