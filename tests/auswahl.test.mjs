// Tests für 0.35.0: Ministries nach dem Prestige selbst wählen, Prüfungen (Mali) und Gaben (Boni der Ministries),
// Josua neu (Prüfungen würfeln/streichen), alte Spielstände. Ausführen: npm test
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { MINISTRIES } from '../js/inhalte/ministries/index.js';
const START_MINISTRIES = MINISTRIES.filter((m) => m.start !== false);
import { PLAETZE } from '../js/inhalte/plaetze.js';
import { REGELN } from '../js/inhalte/regeln.js';
import { PRUEFUNGEN, PRUEFUNGEN_ANZAHL, GABEN } from '../js/inhalte/pruefungen.js';
import { QUESTS_GLEICHZEITIG, QUEST_TRUHE } from '../js/inhalte/quests.js';
import { charakterFuer } from '../js/inhalte/mitarbeiter/index.js';
import { TEXTE } from '../js/inhalte/texte.js';
import { neuerLauf, neuDauerhaft, ergaenzen, startMitarbeiter } from '../js/logik/speicher.js';
import { aktiveMinistries, verfuegbareMinistries, anzahlPlaetze } from '../js/logik/plaetze.js';
import * as S from '../js/logik/spiel.js';
import * as P from '../js/logik/pruefungen.js';
import * as C from '../js/logik/charakterauswahl.js';
import { questSichern, questAnzahl, questTruheOeffnen } from '../js/logik/quests.js';
import { karrenRest, karrenEinsammeln } from '../js/logik/karren.js';
import { pfarrerLosgehen, pfarrerAntippen } from '../js/logik/pfarrer.js';
import { tempoStatus, tempoStarten } from '../js/logik/tempo.js';
import { zeitSegenRest, zeitSegenPruefen } from '../js/logik/zeitsegen.js';
import { josuaRest } from '../js/logik/josua.js';
import { saeen } from './hilfen.mjs';
saeen(); // fester Seed: Tests hängen nicht vom echten Zufall ab

const START_IDS = START_MINISTRIES.map((m) => m.id);
const neu = (plaetze = START_IDS.slice(0, PLAETZE.length)) => {
  const z = { lauf: neuerLauf(MINISTRIES, plaetze), dauerhaft: neuDauerhaft(MINISTRIES) };
  ergaenzen(z.lauf, z.dauerhaft, MINISTRIES);
  startMitarbeiter(z.lauf, z.dauerhaft);
  return z;
};
// Zufall, der immer dieselbe Folge liefert
const folge = (start = 1) => { let x = start; return () => { x = (x * 9301 + 49297) % 233280; return x / 233280; }; };
const bauenAlle = (z) => { for (const id of z.lauf.plaetze) z.lauf.ministries[id].stufe = Math.max(1, z.lauf.ministries[id].stufe); };
const prestigeBereit = (z) => { z.lauf.ministries[z.lauf.plaetze.at(-1)].stufe = REGELN.prestigeAbStufe; };
const ohne = (id) => [START_IDS.find((x) => x !== id && GABEN[x]?.art !== GABEN[id]?.art), ...START_IDS.filter((x) => x !== id)].filter((x, i, a) => a.indexOf(x) === i).slice(0, PLAETZE.length);

test('Inhalte: jedes Ministry hat eine Gabe, jede Prüfung ein Gegen-Ministry mit passender Gabe', () => {
  for (const m of MINISTRIES) assert.ok(GABEN[m.id], `Gabe für ${m.id}`);
  for (const id of Object.keys(GABEN)) assert.ok(MINISTRIES.some((m) => m.id === id), `Gabe ohne Ministry: ${id}`);
  const arten = new Set();
  for (const p of PRUEFUNGEN) {
    assert.ok(!arten.has(p.art), `Art doppelt: ${p.art}`); arten.add(p.art);
    const g = GABEN[p.gegen];
    assert.ok(g, `Gegen-Ministry ${p.gegen}`);
    const passend = { spenden: 'spenden', dauer: 'geschwindigkeit', offline: 'offline', quests: 'quests', abklingen: 'abklingen',
      kosten: 'kosten', auto: 'auto', karren: 'karren', bonusKarten: 'bonusKarten', pfarrer: 'pfarrer', tempo: 'tempo' }[p.art];
    assert.equal(g.art, passend, `${p.id} wird von ${p.gegen} ausgeglichen`);
    // Texte da
    assert.ok(TEXTE.pruefungen.namen[p.id], `Name ${p.id}`);
  }
  for (const id of Object.keys(GABEN)) assert.ok(TEXTE.pruefungen.gabe(GABEN[id], P.gabeStaerke(GABEN[id], 1)).length > 5, `Text Gabe ${id}`);
  for (const p of PRUEFUNGEN) assert.ok(TEXTE.pruefungen.wirkung(p).length > 5, `Text Wirkung ${p.id}`);
  // Gegen-Ministries der Prüfungen sind verschieden
  assert.equal(new Set(PRUEFUNGEN.map((p) => p.gegen)).size, PRUEFUNGEN.length);
  // Anzahl steigt nie und beginnt bei Prestige 1
  assert.equal(PRUEFUNGEN_ANZAHL[0].abPrestige, 1);
  for (let i = 1; i < PRUEFUNGEN_ANZAHL.length; i++) assert.ok(PRUEFUNGEN_ANZAHL[i].abPrestige > PRUEFUNGEN_ANZAHL[i - 1].abPrestige);
});

test('Gaben-Stärke (ab 0.35.1): Schritt je Level, Sprung bei Lv. 10/20/30, offen nach oben; fallende nicht unter die Grenze', () => {
  const g = GABEN.orgel, r = (x) => Math.round(x * 1000) / 1000;
  assert.equal(P.gabeStaerke(g, 1), g.start);
  assert.equal(P.gabeStaerke(g, 9), r(g.start + 8 * g.proLevel));
  assert.equal(P.gabeStaerke(g, 10), r(g.start + 9 * g.proLevel + g.sprung), 'Sprung bei Lv. 10');
  assert.equal(P.gabeStaerke(g, 30), r(g.start + 29 * g.proLevel + 3 * g.sprung));
  assert.ok(P.gabeStaerke(g, 40) > P.gabeStaerke(g, 30), 'wächst über Lv. 30 hinaus (spätere höhere Level)');
  for (const [id, gabe] of Object.entries(GABEN)) {
    for (let lv = 2; lv <= 60; lv++) {
      const a = P.gabeStaerke(gabe, lv - 1), b = P.gabeStaerke(gabe, lv);
      assert.ok(gabe.proLevel < 0 ? b <= a : b >= a, `${id}: Lv. ${lv} wird nicht besser`);
    }
    assert.ok(P.gabeStaerke(gabe, 2) !== P.gabeStaerke(gabe, 1), `${id}: Level-Up bringt nichts`);
  }
  assert.equal(P.gabeStaerke(GABEN.kirchenchor, 999), GABEN.kirchenchor.grenze);
  assert.equal(P.gabeStaerke(GABEN.krabbelgruppe, 999), GABEN.krabbelgruppe.grenze);
  assert.equal(P.gabeStaerke(g, 'kaputt'), g.start);
  assert.equal(P.gabeStaerke(null, 3), 0);
});

test('Anzahl der Prüfungen nach Prestige-Nummer', () => {
  assert.equal(P.pruefungenAnzahl(0), 0);
  assert.equal(P.pruefungenAnzahl(1), 0);
  assert.equal(P.pruefungenAnzahl(2), 0);
  assert.equal(P.pruefungenAnzahl(3), 1);
  assert.equal(P.pruefungenAnzahl(10), 2);
  assert.equal(P.pruefungenAnzahl(24), 2);
  assert.equal(P.pruefungenAnzahl(25), 2); // ab 0.55.0: keine 3. Prüfung mehr
  assert.equal(P.pruefungenAnzahl(100), 2);
});

test('Prüfungen ziehen: nur mit wählbarem Gegen-Ministry, keine doppelten', () => {
  for (let s = 1; s < 50; s++) {
    const ids = P.pruefungenZiehen(START_IDS, 3, folge(s));
    assert.equal(ids.length, 3);
    assert.equal(new Set(ids).size, 3);
    for (const id of ids) assert.ok(START_IDS.includes(P.pruefungFuer(id).gegen), `${id} nur mit Gegen-Ministry im Topf`);
  }
  // ohne Senioren im Topf nie „Karren seltener“
  assert.ok(!P.moeglichePruefungen(START_IDS).some((p) => p.gegen === 'senioren'));
  assert.ok(P.moeglichePruefungen([...START_IDS, 'senioren']).some((p) => p.gegen === 'senioren'));
  // mehr gewünscht als möglich → eben weniger
  assert.equal(P.pruefungenZiehen(['orgel'], 3, folge(2)).length, 1);
  assert.deepEqual(P.pruefungenZiehen([], 3), []);
});

test('Prestige öffnet die Auswahl: Empfehlung gültig, Prüfungen je Prestige-Nummer, Gegen-Ministries vorn', () => {
  for (let s = 1; s < 12; s++) {
    const z = neu();
    z.dauerhaft.prestige = 4; // nächstes = Prestige 5 → 1 Prüfung
    prestigeBereit(z);
    const r = S.prestige(z, MINISTRIES, folge(s));
    assert.ok(r);
    assert.equal(r.pruefungen.length, 1);
    assert.deepEqual(z.lauf.pruefungen, r.pruefungen);
    assert.equal(S.auswahlOffen(z), true);
    const topf = verfuegbareMinistries(MINISTRIES, z.dauerhaft).map((m) => m.id);
    assert.ok(P.auswahlPruefen(z.lauf.plaetze, topf, anzahlPlaetze(verfuegbareMinistries(MINISTRIES, z.dauerhaft))));
    assert.equal(z.lauf.plaetze[0], P.pruefungFuer(r.pruefungen[0]).gegen, 'Gegen-Ministry auf Platz 1');
    assert.equal(z.lauf.kosten.length, z.lauf.plaetze.length);
    assert.equal(z.lauf.autoSchwierigkeit.length, z.lauf.plaetze.length);
  }
  // die ersten beiden Prestiges ohne Prüfung
  const z = neu(); prestigeBereit(z);
  assert.deepEqual(S.prestige(z, MINISTRIES, folge(1)).pruefungen, []);
});

test('Empfehlung: Gegen-Ministries zuerst, dann die stärksten, stärkstes ganz oben', () => {
  const staerke = { a: 1, b: 5, c: 3, d: 9, e: 2 };
  assert.deepEqual(P.empfohleneAuswahl(['a', 'b', 'c', 'd', 'e'], 3, [], (id) => staerke[id]), ['c', 'b', 'd']);
  // mit Prüfung, deren Gegen-Ministry im Topf ist
  const p = PRUEFUNGEN[0];
  const topf = [p.gegen, 'x1', 'x2', 'x3'];
  const e = P.empfohleneAuswahl(topf, 3, [p.id], (id) => ({ x1: 1, x2: 2, x3: 3 })[id] || 0);
  assert.deepEqual(e, [p.gegen, 'x2', 'x3']);
});

test('Auswahl bestätigen: ungültig wird abgelehnt, gültig übernommen, Seite danach zu', () => {
  const z = neu();
  z.dauerhaft.karten.senioren.frei = true; // 8 wählbar → echte Auswahl
  prestigeBereit(z);
  S.prestige(z, MINISTRIES, folge(5));
  z.lauf.spenden = 42;
  const topf = verfuegbareMinistries(MINISTRIES, z.dauerhaft).map((m) => m.id);
  assert.ok(topf.length >= 8); // Prestige-Karten können weitere Ministries freischalten
  const gesperrt = MINISTRIES.find((m) => !topf.includes(m.id)).id;
  const n = PLAETZE.length;
  assert.equal(S.auswahlBestaetigen(z, MINISTRIES, topf.slice(0, n - 1)), false, 'zu wenige');
  assert.equal(S.auswahlBestaetigen(z, MINISTRIES, [topf[0], ...topf.slice(0, n - 1)]), false, 'doppelt');
  assert.equal(S.auswahlBestaetigen(z, MINISTRIES, [...topf.slice(0, n - 1), gesperrt]), false, 'nicht freigeschaltet');
  assert.equal(S.auswahlBestaetigen(z, MINISTRIES, 'kaputt'), false);
  assert.equal(S.auswahlOffen(z), true);
  const wahl = [...topf.slice(1, n + 1)].reverse();
  assert.equal(S.auswahlBestaetigen(z, MINISTRIES, wahl), true);
  assert.deepEqual(z.lauf.plaetze, wahl);
  assert.equal(S.auswahlOffen(z), false);
  assert.equal(z.lauf.spenden, 42, 'Spenden bleiben');
  assert.equal(z.lauf.ministries[wahl[0]].stufe, 1, 'Platz 1 gebaut');
  for (const id of wahl.slice(1)) assert.equal(z.lauf.ministries[id].stufe, 0);
  assert.equal(z.lauf.kosten.length, n);
  assert.deepEqual(z.lauf.kosten, S.kostenFaktoren(z, MINISTRIES));
  // zweites Mal geht nicht (Seite zu)
  assert.equal(S.auswahlBestaetigen(z, MINISTRIES, wahl.slice().reverse()), false);
  assert.deepEqual(z.lauf.plaetze, wahl);
});

test('Auswahl bestätigen: gleiches Ministry auf gleichem Platz behält seinen Fortschritt', () => {
  const z = neu(); prestigeBereit(z);
  S.prestige(z, MINISTRIES, folge(9));
  const plaetze = z.lauf.plaetze.slice();
  z.lauf.ministries[plaetze[0]].stufe = 7;
  assert.equal(S.auswahlBestaetigen(z, MINISTRIES, plaetze), true);
  assert.equal(z.lauf.ministries[plaetze[0]].stufe, 7);
});

test('Prüfungen und Gaben zählen nicht in die Kartenstärke (sonst glichen die Kosten sie aus)', () => {
  const z = neu(); bauenAlle(z);
  const vorher = S.kostenFaktoren(z, MINISTRIES);
  z.lauf.pruefungen = PRUEFUNGEN.map((p) => p.id);
  assert.deepEqual(S.kostenFaktoren(z, MINISTRIES), vorher);
});

test('Prüfung „Spenden halbiert“ und Gabe des Orgelgottesdiensts (nur gebaut)', () => {
  const plaetze = ohne('orgel');
  const z = neu(plaetze);
  const m = aktiveMinistries(z)[0];
  const basis = S.ertrag(z, m);
  z.lauf.pruefungen = ['spendenHalb'];
  assert.ok(Math.abs(S.ertrag(z, m) - basis * 0.5) < 1e-9);
  assert.ok(Math.abs(S.ertragSek(z, m, 1) * 2 - S.ertragSek({ ...z, lauf: { ...z.lauf, pruefungen: [] } }, m, 1)) < 1e-9);
  // Orgel steht auf Platz 2, ist aber nicht gebaut → keine Gabe
  assert.ok(z.lauf.plaetze.includes('orgel'));
  assert.equal(P.gabeAktiv(z, 'orgel'), false);
  z.lauf.ministries.orgel.stufe = 1;
  assert.equal(P.gabeAktiv(z, 'orgel'), true);
  assert.ok(Math.abs(S.ertrag(z, m) - basis * 0.5 * GABEN.orgel.start) < 1e-9);
});

test('Prüfung „Langsam“: Durchläufe dauern ×Faktor; Gabe des Lobpreisgottesdiensts macht schneller', () => {
  const LF = PRUEFUNGEN.find((p) => p.id === 'langsam').faktor; // ab 0.56.0 aus den Inhalten (1,5 → 1,25)
  const z = neu(ohne('lobpreis'));
  const m = aktiveMinistries(z)[0];
  const d = S.dauer(z, m);
  z.lauf.pruefungen = ['langsam'];
  assert.ok(Math.abs(S.dauer(z, m) - d * LF) < 1e-9);
  z.lauf.ministries.lobpreis.stufe = 1;
  assert.ok(Math.abs(S.dauer(z, m) - d * LF / GABEN.lobpreis.start) < 1e-9);
});

test('Prüfung „Offline halbiert“ und Gabe der Bibelstunde (höchstens 100 %)', () => {
  const z = neu(ohne('bibel'));
  assert.equal(S.offlineAnteil(z), REGELN.offlineAnteil);
  z.lauf.pruefungen = ['offlineWenig'];
  assert.equal(S.offlineAnteil(z), REGELN.offlineAnteil * 0.5);
  z.lauf.ministries.bibel.stufe = 1;
  assert.equal(S.offlineAnteil(z), REGELN.offlineAnteil * 0.5 * GABEN.bibel.start);
  z.lauf.pruefungen = [];
  z.dauerhaft.karten.bibel.level = 30;
  assert.equal(S.offlineAnteil(z), Math.min(1, REGELN.offlineAnteil * P.gabeStaerke(GABEN.bibel, 30)));
});

test('Prüfung „Nur 1 Quest“ und Gabe der Kinderkirche (+1 Quest, mehr Karten je Quest-Truhe)', () => {
  const z = neu(ohne('kinderkirche'));
  questSichern(z, folge(1));
  assert.equal(z.lauf.quests.length, QUESTS_GLEICHZEITIG);
  z.lauf.pruefungen = ['eineQuest'];
  assert.equal(questAnzahl(z), 1);
  questSichern(z, folge(1));
  assert.equal(z.lauf.quests.length, 1);
  z.lauf.ministries.kinderkirche.stufe = 1;
  assert.equal(questAnzahl(z), 2);
  questSichern(z, folge(1));
  assert.equal(z.lauf.quests.length, 2);
  // ohne Prüfung: nie mehr als normal
  z.lauf.pruefungen = [];
  assert.equal(questAnzahl(z), QUESTS_GLEICHZEITIG);
  // Quest-Truhe: + Karten
  z.lauf.quests[0].stand = z.lauf.quests[0].ziel;
  const r = questTruheOeffnen(z, 0, folge(3));
  const anzahl = r.karten.reduce((s, k) => s + (k.anzahl || 1), 0);
  assert.equal(anzahl, QUEST_TRUHE.karten + Math.floor(P.gabeStaerke(GABEN.kinderkirche, 1)));
  // Event-Lauf (keine Prüfungen, andere Ministries): immer normal
  assert.equal(questAnzahl({ lauf: { plaetze: ['krippenspiel'], ministries: {} }, dauerhaft: {} }), QUESTS_GLEICHZEITIG);
});

test('Prüfung „Abklingzeiten verdoppelt“ (Tempo-Knopf, Charaktere nach Zeit) und Gabe des Jugendkreises', () => {
  const z = neu(ohne('jugendkreis'));
  const jetzt = 1e12;
  tempoStarten(z, jetzt);
  const t = jetzt + REGELN.tempoDauerSek * 1000 + 1000;
  const rest = tempoStatus(z, t).rest;
  z.lauf.pruefungen = ['abklingDoppelt'];
  assert.ok(Math.abs(tempoStatus(z, t).rest - (REGELN.tempoAbklingSek * 2 - 1)) < 1e-6);
  assert.ok(tempoStatus(z, t).rest > rest);
  const david = charakterFuer('david');
  z.dauerhaft.mitarbeiter.david = { level: 1, anzahl: 0 };
  zeitSegenPruefen(z, jetzt);
  const sek = david.zeitSegen[0].minuten * 60;
  assert.equal(zeitSegenRest(z, david, jetzt), sek * 2);
  z.lauf.ministries.jugendkreis.stufe = 1;
  assert.equal(zeitSegenRest(z, david, jetzt), sek * 2 * GABEN.jugendkreis.start);
});

test('Prüfung „Teurer bauen“ (Bauen/Stufen) und Gabe des Kirchenchors', () => {
  const TF = PRUEFUNGEN.find((p) => p.id === 'teuer').faktor; // ab 0.56.0 aus den Inhalten (2 → 1,3)
  const z = neu(ohne('kirchenchor'));
  const vorher = aktiveMinistries(z).map((m) => [m.freischaltKosten, m.basisKosten]);
  z.lauf.pruefungen = ['teuer'];
  const nachher = aktiveMinistries(z).map((m) => [m.freischaltKosten, m.basisKosten]);
  nachher.forEach(([f, b], i) => { assert.ok(Math.abs(f - vorher[i][0] * TF) < 1e-6); assert.ok(Math.abs(b - vorher[i][1] * TF) < 1e-6); });
  z.lauf.ministries.kirchenchor.stufe = 1;
  const mit = aktiveMinistries(z).map((m) => m.basisKosten);
  mit.forEach((b, i) => assert.ok(Math.abs(b - vorher[i][1] * TF * GABEN.kirchenchor.start) < 1e-6));
});

test('Prüfung „AUTO teurer“ und Gabe des Jugendgottesdiensts', () => {
  const z = neu(ohne('jugendgottesdienst'));
  const m = aktiveMinistries(z)[0];
  const p = S.autoPreis(z, m);
  z.lauf.pruefungen = ['autoTeuer'];
  assert.ok(Math.abs(S.autoPreis(z, m) - p * 4) < 1e-6);
  z.lauf.ministries.jugendgottesdienst.stufe = 1;
  assert.ok(Math.abs(S.autoPreis(z, m) - p * 4 * GABEN.jugendgottesdienst.start) < 1e-6);
});

test('Prüfung „Karren seltener“ und Gabe des Seniorennachmittags (+2 Segen)', () => {
  const z = neu(ohne('senioren').slice(0, PLAETZE.length - 1).concat('senioren'));
  const jetzt = 1e12;
  z.dauerhaft.karrenZuletzt = jetzt;
  assert.equal(karrenRest(z, jetzt), REGELN.karrenAbstandSek);
  z.lauf.pruefungen = ['karrenSelten'];
  assert.equal(karrenRest(z, jetzt), REGELN.karrenAbstandSek * 2);
  z.lauf.ministries.senioren.stufe = 1;
  assert.ok(Math.abs(karrenRest(z, jetzt) - REGELN.karrenAbstandSek * 2 * GABEN.senioren.start) < 1e-6);
  const spaeter = jetzt + REGELN.karrenAbstandSek * 2 * 1000;
  assert.equal(karrenEinsammeln(z, spaeter), REGELN.karrenSegen + GABEN.senioren.karrenSegen);
});

test('Prüfung „Weniger Karten“ und Gabe der Krabbelgruppe (Chance je Bonus)', () => {
  const z = neu();
  assert.equal(P.bonusKartenChance(z, REGELN.bonusKarteChance), REGELN.bonusKarteChance);
  z.lauf.pruefungen = ['wenigerKarten'];
  assert.equal(P.bonusKartenChance(z, REGELN.bonusKarteChance), REGELN.bonusKarteChance * 0.5);
  z.lauf.plaetze[PLAETZE.length - 1] = 'krabbelgruppe';
  z.lauf.ministries.krabbelgruppe = { stufe: 1, fortschritt: 0, automatisch: false };
  assert.ok(Math.abs(P.bonusKartenChance(z, REGELN.bonusKarteChance) - (REGELN.bonusKarteChance * 0.5 + 0.1)) < 1e-9);
  // stufenKaufen benutzt die Chance: mit Zufall knapp über der halben Grundchance gibt es ohne Gabe keine Karte
  const y = neu(); y.lauf.pruefungen = ['wenigerKarten']; y.lauf.spenden = 1e9;
  const m = aktiveMinistries(y)[0];
  const r = S.stufenKaufen(y, m, 9, () => REGELN.bonusKarteChance * 0.5 + 0.01);
  assert.equal(r.boni, 1);
  assert.equal(r.karten, 0);
});

test('Prüfung „Pfarrer gibt weniger“ und Gabe der Pfadfinder', () => {
  const z = neu();
  const jetzt = 1e12;
  z.lauf.pruefungen = ['pfarrerWenig'];
  pfarrerLosgehen(z, jetzt);
  assert.equal(pfarrerAntippen(z, jetzt + 1000), Math.round(REGELN.pfarrerSegen * 0.5));
  z.lauf.plaetze[PLAETZE.length - 1] = 'pfadfinder';
  z.lauf.ministries.pfadfinder = { stufe: 1, fortschritt: 0, automatisch: false };
  pfarrerLosgehen(z, jetzt + 1e7);
  assert.equal(pfarrerAntippen(z, jetzt + 1e7 + 1000), Math.round(REGELN.pfarrerSegen * 0.5 * GABEN.pfadfinder.start));
});

test('Gaben ohne Prüfung: Blasorchester (Tempo länger), Jungschar (Prestige-Karten), Kirchencafé (Segen je Bonus)', () => {
  const z = neu();
  const jetzt = 1e12;
  z.lauf.plaetze[PLAETZE.length - 1] = 'blasorchester';
  z.lauf.ministries.blasorchester = { stufe: 1, fortschritt: 0, automatisch: false };
  tempoStarten(z, jetzt);
  assert.ok(Math.abs(tempoStatus(z, jetzt).rest - REGELN.tempoDauerSek * GABEN.blasorchester.start) < 1e-6);
  // Kirchencafé: Segen je Bonus
  const y = neu(); y.lauf.spenden = 1e9;
  y.lauf.plaetze[PLAETZE.length - 1] = 'kirchencafe';
  y.lauf.ministries.kirchencafe = { stufe: 1, fortschritt: 0, automatisch: false };
  const r = S.stufenKaufen(y, aktiveMinistries(y)[0], 9, () => 0.99);
  assert.equal(r.segen, REGELN.segenProBonus + 1);
  // Jungschar: beim Prestige mehr Karten (Gabe des zu Ende gehenden Durchlaufs)
  const zaehlen = (karten) => karten.reduce((s, k) => s + (k.anzahl || 1), 0);
  const a = neu(); prestigeBereit(a);
  const ra = S.prestige(a, MINISTRIES, folge(4));
  const b = neu(); b.dauerhaft.karten.jungschar.frei = true;
  b.lauf.plaetze[PLAETZE.length - 2] = 'jungschar';
  b.lauf.ministries.jungschar = { stufe: 1, fortschritt: 0, automatisch: false };
  ergaenzen(b.lauf, b.dauerhaft, MINISTRIES);
  prestigeBereit(b);
  const rb = S.prestige(b, MINISTRIES, folge(4));
  assert.equal(zaehlen(rb.karten) - zaehlen(ra.karten), GABEN.jungschar.start);
});

test('Josua: Prüfung neu würfeln (begrenzt), ab Lv. 5 streichen, nur bei offener Seite', () => {
  const z = neu();
  z.dauerhaft.prestige = 20; // nächstes = 21 → 2 Prüfungen
  prestigeBereit(z);
  S.prestige(z, MINISTRIES, folge(2));
  assert.equal(z.lauf.pruefungen.length, 2);
  // ohne Josua nichts
  assert.equal(S.pruefungNeuWuerfeln(z, MINISTRIES, 0, folge(3)), null);
  assert.equal(S.pruefungStreichen(z, 0), false);
  z.dauerhaft.mitarbeiter.josua = { level: 1, anzahl: 0 };
  assert.deepEqual(josuaRest(z), { neuWuerfeln: 1, streichen: 0 });
  const alt = z.lauf.pruefungen.slice();
  const neuId = S.pruefungNeuWuerfeln(z, MINISTRIES, 0, folge(3));
  assert.ok(neuId && !alt.includes(neuId), 'eine andere Prüfung');
  assert.equal(z.lauf.pruefungen[1], alt[1]);
  assert.equal(new Set(z.lauf.pruefungen).size, 2);
  assert.equal(S.pruefungNeuWuerfeln(z, MINISTRIES, 0, folge(4)), null, 'nur einmal');
  assert.equal(S.pruefungNeuWuerfeln(z, MINISTRIES, 5, folge(4)), null);
  z.dauerhaft.mitarbeiter.josua.level = 5;
  assert.deepEqual(josuaRest(z), { neuWuerfeln: 1, streichen: 1 });
  assert.equal(S.pruefungStreichen(z, 1), true);
  assert.equal(z.lauf.pruefungen.length, 1);
  assert.equal(S.pruefungStreichen(z, 0), false, 'nur eine');
  // nach dem Bestätigen geht nichts mehr
  S.auswahlBestaetigen(z, MINISTRIES, z.lauf.plaetze.slice());
  assert.equal(S.pruefungNeuWuerfeln(z, MINISTRIES, 0, folge(5)), null);
});

test('Alte und kaputte Spielstände: keine Prüfungen, Seite zu; gültige Werte bleiben', () => {
  const z = neu();
  delete z.lauf.pruefungen; delete z.lauf.auswahl;
  ergaenzen(z.lauf, z.dauerhaft, MINISTRIES);
  assert.deepEqual(z.lauf.pruefungen, []);
  assert.deepEqual(z.lauf.auswahl, { offen: false, gewuerfelt: 0, gestrichen: 0 });
  z.lauf.pruefungen = ['spendenHalb', 'gibtsnicht', 'spendenHalb', 7];
  z.lauf.auswahl = { offen: 'ja', gewuerfelt: -3, gestrichen: 'x' };
  ergaenzen(z.lauf, z.dauerhaft, MINISTRIES);
  assert.deepEqual(z.lauf.pruefungen, ['spendenHalb']);
  assert.deepEqual(z.lauf.auswahl, { offen: false, gewuerfelt: 0, gestrichen: 0 });
  z.lauf.auswahl = { offen: true, gewuerfelt: 1, gestrichen: 0 };
  ergaenzen(z.lauf, z.dauerhaft, MINISTRIES);
  assert.deepEqual(z.lauf.auswahl, { offen: true, gewuerfelt: 1, gestrichen: 0 });
  z.lauf.pruefungen = 'kaputt';
  ergaenzen(z.lauf, z.dauerhaft, MINISTRIES);
  assert.deepEqual(z.lauf.pruefungen, []);
});

test('Neues Spiel: zufällige Reihenfolge, keine Seite, keine Prüfungen', () => {
  const z = neu();
  assert.equal(S.auswahlOffen(z), false);
  assert.deepEqual(z.lauf.pruefungen, []);
});

test('0.48.0: Ministries per Haken an/aus, höchstens so viele wie Plätze', () => {
  const topf = ['a', 'b', 'c', 'd'];
  assert.deepEqual(P.auswahlUmschalten(['a', 'b'], topf, 'c', 3), ['a', 'b', 'c']);
  assert.deepEqual(P.auswahlUmschalten(['a', 'b', 'c'], topf, 'd', 3), ['a', 'b', 'c'], 'voll');
  assert.deepEqual(P.auswahlUmschalten(['a', 'b', 'c'], topf, 'b', 3), ['a', 'c'], 'Haken raus');
  assert.deepEqual(P.auswahlUmschalten(['a'], topf, 'x', 3), ['a'], 'nicht wählbar');
  const liste = ['a'];
  P.auswahlUmschalten(liste, topf, 'b', 3);
  assert.deepEqual(liste, ['a'], 'Original bleibt');
});

test('0.48.0: gewählte Ministries werden wie „Empfohlen“ auf die Plätze verteilt', () => {
  const z = neu();
  const topf = S.waehlbareMinistries(z, MINISTRIES).map((m) => m.id);
  const ids = topf.slice(0, S.waehlbareMinistries(z, MINISTRIES).length >= 3 ? 3 : 1);
  const geordnet = S.auswahlOrdnen(z, MINISTRIES, [...ids].reverse());
  assert.deepEqual([...geordnet].sort(), [...ids].sort());
  assert.deepEqual(geordnet, P.empfohleneAuswahl(ids, ids.length, P.pruefungenPruefen(z.lauf.pruefungen),
    (id) => S.kartenStaerke(z, MINISTRIES.find((m) => m.id === id))));
});

test('0.48.0: Auswahl sortieren nach Level oder Seltenheit', () => {
  const lv = { a: 3, b: 9, c: 3, d: 1 };
  const se = { a: 'selten', b: 'gewoehnlich', c: 'episch', d: 'selten' };
  const sortiere = (art) => C.auswahlSortieren(['a', 'b', 'c', 'd'], art, (id) => lv[id], (id) => se[id]);
  assert.deepEqual(sortiere('level'), ['b', 'c', 'a', 'd']);
  assert.deepEqual(sortiere('seltenheit'), ['c', 'a', 'd', 'b']);
  assert.deepEqual(sortiere('standard'), ['a', 'b', 'c', 'd']);
});

test('Review 0.35.0: Prüfung „Nur 1 Quest“ kommt dazu → fertige Quest bleibt, offene fallen weg', () => {
  const z = neu(ohne('kinderkirche'));
  questSichern(z, folge(5));
  assert.ok(z.lauf.quests.length >= 2);
  const fertigeArt = z.lauf.quests[1].art;
  z.lauf.quests[1].stand = z.lauf.quests[1].ziel;
  z.lauf.pruefungen = ['eineQuest'];
  questSichern(z, folge(5));
  assert.equal(z.lauf.quests.length, 1);
  assert.equal(z.lauf.quests[0].art, fertigeArt);
});

test('0.35.1: Kosten des laufenden Durchlaufs werden einmal neu gerechnet (Karten-Level ohne Boni)', () => {
  const z = neu();
  z.dauerhaft.prestige = 5;
  z.lauf.kosten = z.lauf.plaetze.map(() => 9999); // alter, zu hoher Stand
  delete z.dauerhaft.kostenStand;
  assert.equal(S.kostenNachrechnen(z, MINISTRIES), true);
  assert.deepEqual(z.lauf.kosten, S.kostenFaktoren(z, MINISTRIES));
  assert.ok(z.lauf.kosten.every((k) => k < 9999));
  z.lauf.kosten = z.lauf.plaetze.map(() => 7);
  assert.equal(S.kostenNachrechnen(z, MINISTRIES), false, 'nur einmal');
  assert.ok(z.lauf.kosten.every((k) => k === 7));
  const frisch = neu(); // neuer Spielstand: nichts zu tun
  assert.equal(S.kostenNachrechnen(frisch, MINISTRIES), false);
  const alt = neu(); alt.dauerhaft.kostenStand = 'kaputt'; ergaenzen(alt.lauf, alt.dauerhaft, MINISTRIES);
  assert.equal(alt.dauerhaft.kostenStand, 0);
});

test('0.35.1: Zähl-Gaben mit Rest-Chance (1,45 = 1 sicher + 45 % auf 1 mehr), Anzeige nur der sichere Teil', () => {
  assert.equal(P.zufallsGanz(1.45), 1);
  assert.equal(P.zufallsGanz(1.45, () => 0.44), 2);
  assert.equal(P.zufallsGanz(1.45, () => 0.46), 1);
  let gewuerfelt = 0;
  assert.equal(P.zufallsGanz(3, () => { gewuerfelt++; return 0; }), 3);
  assert.equal(gewuerfelt, 0, 'ganze Zahl: kein Würfeln');
  assert.equal(P.zufallsGanz(-2, () => 0), 0);
  const z = neu(); z.lauf.spenden = 1e9;
  z.lauf.plaetze[PLAETZE.length - 1] = 'kirchencafe';
  z.lauf.ministries.kirchencafe = { stufe: 1, fortschritt: 0, automatisch: false };
  z.dauerhaft.karten.kirchencafe.level = 5; // 1 + 4 × 0,05 = 1,2
  const r = S.stufenKaufen(z, aktiveMinistries(z)[0], 9, () => 0.1);
  assert.equal(r.segen, REGELN.segenProBonus + 2);
});

test('0.40.0: Prüfung „Tempo hält kürzer“ halbiert die Tempo-Dauer, Gabe des Blasorchesters gleicht aus', () => {
  const z = neu();
  assert.equal(P.tempoDauerWirkung(z), 1);
  z.lauf.pruefungen = ['tempoKurz'];
  assert.equal(P.tempoDauerWirkung(z), 0.5);
  assert.match(TEXTE.pruefungen.wirkung(P.pruefungFuer('tempoKurz')), /30 Sekunden/);
  z.lauf.plaetze = [...z.lauf.plaetze.slice(0, -1), 'blasorchester'];
  z.lauf.ministries.blasorchester = { ...(z.lauf.ministries.blasorchester || {}), stufe: 1 };
  assert.ok(Math.abs(P.tempoDauerWirkung(z) - 0.5 * GABEN.blasorchester.start) < 1e-9);
});

test('0.40.1: Bonus/Malus insgesamt – Gaben je Art zusammengerechnet, Prüfungen mit Kurztext', async () => {
  const B = await import('../js/logik/bonusmalus.js');
  const z = neu();
  z.lauf.charaktere = [];
  z.lauf.pruefungen = ['spendenHalb', 'teuer'];
  for (const id of z.lauf.plaetze) z.lauf.ministries[id] = { ...(z.lauf.ministries[id] || {}), stufe: 1 };
  const { liste, prestige } = B.bonusGesamt(z);
  assert.equal(prestige, 0);
  for (const g of P.aktiveGaben(z)) assert.ok(liste.some((w) => w.art === g.gabe.art), g.id);
  assert.equal(new Set(liste.map((w) => w.art)).size, liste.length);
  assert.deepEqual(B.malusGesamt(z).map((p) => TEXTE.pruefungen.wirkungKurz(p)), ['spendenHalb', 'teuer'].map((id) => TEXTE.pruefungen.wirkungKurz(PRUEFUNGEN.find((p) => p.id === id))));
});

test('0.49.0: Sortierung auf „Neuer Durchlauf“ bleibt im Spielstand', () => {
  const z = neu();
  ergaenzen(z.lauf, z.dauerhaft, MINISTRIES);
  assert.deepEqual(z.dauerhaft.auswahlSortierung, { ministries: 'standard', charaktere: 'standard' }, 'alte Stände = Standard');
  assert.equal(C.sortierungSetzen(z, 'charaktere', 'seltenheit'), true);
  assert.equal(C.sortierungSetzen(z, 'charaktere', 'seltenheit'), false, 'schon gesetzt');
  assert.equal(C.sortierungSetzen(z, 'ministries', 'quatsch'), false);
  const kopie = JSON.parse(JSON.stringify(z));
  ergaenzen(kopie.lauf, kopie.dauerhaft, MINISTRIES);
  assert.deepEqual(kopie.dauerhaft.auswahlSortierung, { ministries: 'standard', charaktere: 'seltenheit' });
  kopie.dauerhaft.auswahlSortierung = { ministries: 'level', charaktere: 7 };
  ergaenzen(kopie.lauf, kopie.dauerhaft, MINISTRIES);
  assert.deepEqual(kopie.dauerhaft.auswahlSortierung, { ministries: 'level', charaktere: 'standard' });
});

test('1.25.2: Kosten nach der Stärke der ganzen Aufstellung (Bauen, Stufen, AUTO; Deckel; fest; alte Durchläufe)', () => {
  const k = REGELN.kostenAufstellung;
  const nah = (a, b) => Math.abs(a - b) <= Math.abs(b) * 1e-9;
  const mit = (prestige, level, charaktere) => {
    const z = neu(); z.dauerhaft.prestige = prestige;
    for (const id of charaktere) z.dauerhaft.mitarbeiter[id] = { level, anzahl: 0 };
    z.lauf.charaktere = charaktere;
    return z;
  };
  assert.equal(S.aufstellungKosten(mit(0, 10, ['ester', 'kalle', 'maria']), MINISTRIES), 1, 'erster Durchlauf');
  assert.equal(S.aufstellungKosten(mit(5, 1, ['ester']), MINISTRIES), 1, 'schwache Aufstellung zahlt nichts extra');
  const z = mit(5, 3, ['ester', 'kalle', 'maria']);
  const staerke = S.aufstellungStaerke(z, MINISTRIES), f = S.aufstellungKosten(z, MINISTRIES);
  assert.ok(staerke > k.frei && nah(f, Math.min(k.max, (staerke / k.frei) ** k.hochzahl)));
  assert.equal(S.aufstellungKosten(mit(5, 30, ['ester', 'kalle', 'maria']), MINISTRIES), k.max, 'Deckel');
  const vorher = aktiveMinistries(z).map((m) => [m.freischaltKosten, m.basisKosten, m.automatisierenKosten, m.basisErtrag]);
  z.lauf.kostenAufstellung = f;
  aktiveMinistries(z).forEach((m, i) => {
    assert.ok(nah(m.freischaltKosten, vorher[i][0] * f) || vorher[i][0] === 0);
    assert.ok(nah(m.basisKosten, vorher[i][1] * f) && nah(m.automatisierenKosten, vorher[i][2] * f));
    assert.equal(m.basisErtrag, vorher[i][3], 'Ertrag bleibt');
  });
  for (const kaputt of ['x', -3, 0, null, undefined, Infinity]) { z.lauf.kostenAufstellung = kaputt; ergaenzen(z.lauf, z.dauerhaft, MINISTRIES); assert.equal(z.lauf.kostenAufstellung, 1); }
  // laufende Durchläufe aus 1.25.1: über Prestige 30 sofort, darunter erst ab dem nächsten Prestige; Platzkosten bleiben
  for (const [p, soll] of [[31, f], [30, 1]]) {
    const a = mit(p, 3, ['ester', 'kalle', 'maria']); a.lauf.plaetze = [...z.lauf.plaetze]; a.lauf.kosten = a.lauf.plaetze.map(() => 7); a.dauerhaft.kostenStand = 4; a.lauf.kostenAufstellung = 1;
    S.kostenNachrechnen(a, MINISTRIES);
    assert.ok(nah(a.lauf.kostenAufstellung, p > 30 ? S.aufstellungKosten(a, MINISTRIES) : soll));
    if (p > 30) assert.ok(a.lauf.kostenAufstellung > 1);
    assert.ok(a.lauf.kosten.every((x) => x === 7));
    assert.equal(S.kostenNachrechnen(a, MINISTRIES), false, 'nur einmal');
  }
});

test('1.25.3: „Empfohlen“ stellt kein Ministry mit starkem eigenem Charakter auf den höchsten Platz', () => {
  const staerke = { a: 3, b: 3.1, c: 3.3, d: 12 }, anteil = { a: 3, b: 3, c: 3, d: 12 };
  const e = (an) => P.empfohleneAuswahl(['a', 'b', 'c', 'd'], 4, [], (id) => staerke[id], an);
  assert.deepEqual(e((id) => anteil[id]), ['a', 'b', 'd', 'c'], 'stärkstes ohne Ausreißer nach oben, Ausreißer bleibt dabei');
  assert.deepEqual(e(() => 5), ['a', 'b', 'c', 'd'], 'alle gleich: wie bisher');
  assert.deepEqual(e((id) => ({ a: 3, b: 3, c: 3, d: 4 })[id]), ['a', 'b', 'c', 'd'], 'kleiner Unterschied: wie bisher');
  // echter Spielstand: Elia bei den Pfadfindern, Empfohlen und Haken-Auswahl
  const z = neu(); z.dauerhaft.prestige = 5; z.lauf.pruefungen = [];
  for (const m of MINISTRIES) z.dauerhaft.karten[m.id].frei = true;
  z.dauerhaft.mitarbeiter = { elia: { level: 2, anzahl: 0 } }; z.lauf.charaktere = ['elia'];
  for (const ids of [S.auswahlEmpfehlung(z, MINISTRIES), S.auswahlOrdnen(z, MINISTRIES, ['pfadfinder', 'bibel', 'orgel', 'senioren', 'lobpreis', 'jungschar', 'kirchenchor'])]) {
    assert.ok(ids.includes('pfadfinder'));
    assert.notEqual(ids[ids.length - 1], 'pfadfinder');
  }
});
