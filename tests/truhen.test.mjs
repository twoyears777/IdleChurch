// Tests zu truhen (zusammengelegt aus tests/neu015, neu020, neu032-truhe, neu032-episch). Ausführen: npm test
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { REGELN } from '../js/inhalte/regeln.js';
import { MINISTRIES } from '../js/inhalte/ministries/index.js';
import { ALLE_CHARAKTERE, BESONDERE, charakterFuer } from '../js/inhalte/mitarbeiter/index.js';
import { PLAETZE } from '../js/inhalte/plaetze.js';
import { KOLLEKTEN_KORB, TRUHEN } from '../js/inhalte/truhen.js';
import { ergaenzen, laden, neuDauerhaft, neuerLauf, startMitarbeiter } from '../js/logik/speicher.js';
import { epischeKarte, hoechstesLevel, karteDerStufe, kartenFuerLevel, kartenGeben, kartenStand, mitKartenAufsteigen, sammelbareKarten, selteneKarte, selteneKartenAusAllen, truhenKarten } from '../js/logik/karten.js';
import { zeitKartenAbholen, zeitSegenWert } from '../js/logik/zeitsegen.js';
import { karrenDa, karrenEinsammeln, karrenRest } from '../js/logik/karren.js';
import { dauer, ertragSek, gesamtFaktor, geschwindigkeitBonusFaktor, geschwindigkeitGesamt, kartenStaerke, ministryBonusFaktor, prestige } from '../js/logik/spiel.js';
import { TEXTE } from '../js/inhalte/texte.js';
import { QUEST_TRUHE } from '../js/inhalte/quests.js';
import { TRUHEN_STUFEN, epischGarantieIn, eventTruhenKarten, truheFuer, truheKaufen, truhenVerteilung } from '../js/logik/truhen.js';
import { aktiveMinistries, aufPlatz } from '../js/logik/plaetze.js';
import { charakterAufFeld, kartenSortieren } from '../js/logik/sammlung.js';
import { EVENTS } from '../js/inhalte/events/index.js';
import { KARTENSHOP } from '../js/inhalte/kartenshop.js';
import { kartenshopWuerfeln } from '../js/logik/kartenshop.js';
import { KARTEN_RAHMEN, SELTENHEIT_AUSSEHEN } from '../design/aussehen.js';
import { saeen } from './hilfen.mjs';
const zufall = saeen(); // fester Seed: Tests hängen nicht vom echten Zufall ab

// ===== aus neu015.test.mjs =====
{
  // Tests für 0.15.0: Bibel-Karren, Abraham (Sehr Selten), Silbertruhe, Lazarus. Ausführen: npm test

  const FEST = MINISTRIES.slice(0, PLAETZE.length).map((m) => m.id);
  const neu = () => {
    const z = { lauf: neuerLauf(MINISTRIES, FEST), dauerhaft: neuDauerhaft(MINISTRIES) };
    ergaenzen(z.lauf, z.dauerhaft, MINISTRIES);
    startMitarbeiter(z.lauf, z.dauerhaft); // ab 0.16.0: neuer Spielstand = Mitarbeiter von Platz 1
    return z;
  };
  const STUNDE = 3600 * 1000;
  const t0 = 1_000_000_000_000;
  const abraham = charakterFuer('abraham');
  const lazarus = charakterFuer('lazarus');

  test('Bibel-Karren: beim ersten Mal sofort da, 5 Segen, dann 1 h unsichtbarer Countdown', () => {
    const z = neu();
    assert.equal(REGELN.karrenAbstandSek, 3600);
    assert.equal(REGELN.karrenSegen, 5);
    assert.ok(karrenDa(z, t0));
    const segen = z.dauerhaft.segen;
    assert.equal(karrenEinsammeln(z, t0, () => 0.25), 5);
    assert.equal(z.dauerhaft.segen, segen + 5);
    assert.equal(z.dauerhaft.karrenOrt, 0.25);
    assert.ok(!karrenDa(z, t0 + STUNDE - 1000));
    assert.equal(karrenEinsammeln(z, t0 + 1000), 0);
    assert.ok(karrenDa(z, t0 + STUNDE));
    // wartet, bis er eingesammelt wird (stapelt sich nicht)
    assert.equal(karrenEinsammeln(z, t0 + 5 * STUNDE), 5);
    // Uhr zurückgestellt: höchstens ein Abstand
    assert.ok(karrenRest(z, t0) <= REGELN.karrenAbstandSek);
  });

  test('Bibel-Karren: alte Spielstände bekommen Werte, Ort bleibt im Bereich 0–1', () => {
    const z = neu();
    delete z.dauerhaft.karrenZuletzt; z.dauerhaft.karrenOrt = 7;
    ergaenzen(z.lauf, z.dauerhaft, MINISTRIES);
    assert.equal(z.dauerhaft.karrenZuletzt, 0);
    assert.equal(z.dauerhaft.karrenOrt, 0.5);
  });

  test('Abraham: Sehr Selten, bringt seltene Karten nach Zeit (Lv. 1: 1 alle 12 h)', () => {
    assert.ok(REGELN.seltenheiten.includes('sehrSelten'));
    assert.equal(abraham.seltenheit, 'sehrSelten');
    assert.ok(BESONDERE.includes(abraham));
    assert.ok(abraham.zeitKarten);
    assert.deepEqual(zeitSegenWert(abraham, 1), { karten: 1, sek: 12 * 3600 });
    assert.deepEqual(zeitSegenWert(abraham, 10), { karten: 2, sek: 8 * 3600 });
    for (let lv = 2; lv <= 10; lv++) {
      const a = zeitSegenWert(abraham, lv - 1), b = zeitSegenWert(abraham, lv);
      assert.ok(b.karten / b.sek > a.karten / a.sek, `Lv. ${lv} bringt mehr`);
    }
    const z = neu();
    z.dauerhaft.mitarbeiter.abraham = { level: 1, anzahl: 0 };
    z.dauerhaft.zeitSegen.abraham = t0;
    assert.deepEqual(zeitKartenAbholen(z, abraham, t0 + 11 * STUNDE), []);
    const k = zeitKartenAbholen(z, abraham, t0 + 12 * STUNDE, () => 0);
    assert.equal(k.length, 1);
    const c = charakterFuer(k[0].id);
    assert.equal(c.seltenheit, 'selten');
    assert.ok(z.dauerhaft.mitarbeiter[c.id], 'neue seltene Karte wird freigeschaltet');
    // nie Abraham selbst
    for (let i = 0; i < 20; i++) assert.ok(selteneKartenAusAllen(z, 1, () => i / 20)[0].id !== 'abraham');
  });

  test('Seltene Ziehungen trennen Selten und Sehr Selten; Abraham nicht aus Eisentruhe', () => {
    const z = neu();
    for (let i = 0; i < 20; i++) assert.notEqual(selteneKarte(z, () => i / 20)?.id, 'abraham');
    assert.equal(selteneKarte(z, () => 0, 'sehrSelten').id, 'abraham');
    assert.ok(!sammelbareKarten(z).some((k) => k.id === 'abraham' || k.id === 'lazarus'));
    const eisen = TRUHEN.find((t) => t.id === 'eisen');
    const karten = truhenKarten(z, 200, eisen.selteneChance, zufall, eisen.sehrSelteneChance || 0);
    assert.ok(!karten.some((k) => k.id === 'abraham'));
  });

  // ab 0.20.0 heißt die Truhe mit diesem Inhalt Bronzetruhe (Entscheidung Lukas), die neue Silbertruhe testet neu020.test.mjs
  test('Bronzetruhe (bisherige Silbertruhe): teurer als Eisentruhe, Selten-Chance höher, Chance auf Sehr Selten', () => {
    const eisen = TRUHEN.find((t) => t.id === 'eisen');
    const silber = TRUHEN.find((t) => t.id === 'bronze');
    assert.ok(silber);
    assert.equal(silber.preisSegen, 80);
    assert.equal(silber.karten, 12);
    assert.ok(silber.selteneChance > eisen.selteneChance);
    assert.equal(silber.sehrSelteneChance, 0.03);
    const z = neu();
    // Würfel 0,01 → sehr selten, 0,10 → selten
    assert.equal(truhenKarten(z, 1, silber.selteneChance, () => 0.01, silber.sehrSelteneChance)[0].id, 'abraham');
    const s = truhenKarten(z, 1, silber.selteneChance, (() => { let n = 0; return () => (n++ === 0 ? 0.1 : 0); })(), silber.sehrSelteneChance)[0];
    assert.equal(charakterFuer(s.id).seltenheit, 'selten');
  });

  test('Lazarus: selten, steht beim Lobpreisgottesdienst, ×1,3 nur auf dieses Ministry', () => {
    assert.equal(lazarus.seltenheit, 'selten');
    assert.equal(lazarus.stehtBei, 'lobpreis');
    const z = neu();
    const lobpreis = MINISTRIES.find((m) => m.id === 'lobpreis');
    const anderes = MINISTRIES.find((m) => m.id !== 'lobpreis');
    const vorherL = gesamtFaktor(z, lobpreis, 10), vorherA = gesamtFaktor(z, anderes, 10);
    z.dauerhaft.mitarbeiter.lazarus = { level: 1, anzahl: 0 };
    assert.equal(ministryBonusFaktor(z, 'lobpreis'), 1.3);
    assert.equal(ministryBonusFaktor(z, anderes.id), 1);
    assert.ok(Math.abs(gesamtFaktor(z, lobpreis, 10) / vorherL - 1.3) < 1e-9);
    assert.equal(gesamtFaktor(z, anderes, 10), vorherA);
    z.dauerhaft.mitarbeiter.lazarus.level = 3;
    assert.equal(ministryBonusFaktor(z, 'lobpreis'), 1.5);
  });
}

// ===== aus neu020.test.mjs =====
{
  // Tests für 0.20.0 (Paket B): Seltenheit „Ultra Selten“, Bronze- und neue Silbertruhe, Ultra Selten beim Prestige,
  // fünf neue Charaktere mit Geschwindigkeits-Bonus (Adam, Jona, Gideon, Ester, Elia). Ausführen: npm test

  const FEST = MINISTRIES.slice(0, PLAETZE.length).map((m) => m.id);
  const neu = () => {
    const z = { lauf: neuerLauf(MINISTRIES, FEST), dauerhaft: neuDauerhaft(MINISTRIES) };
    ergaenzen(z.lauf, z.dauerhaft, MINISTRIES);
    startMitarbeiter(z.lauf, z.dauerhaft);
    return z;
  };
  const seltenheit = (k) => (k.art === 'ministry' ? MINISTRIES.find((m) => m.id === k.id)?.seltenheit : charakterFuer(k.id)?.seltenheit) || 'gewoehnlich';
  const naehe = (a, b) => assert.ok(Math.abs(a - b) < 1e-9, `${a} ≠ ${b}`);

  test('Ultra Selten: neue Stufe über Sehr Selten, mit Text, Elia als erste Karte, sortiert ganz oben', () => {
    assert.deepEqual(REGELN.seltenheiten.slice(0, 4), ['gewoehnlich', 'selten', 'sehrSelten', 'ultraSelten']); // ab 0.32.0 folgt „episch“
    assert.equal(TEXTE.seltenheit.ultraSelten, 'Ultra Selten');
    assert.equal(charakterFuer('elia').seltenheit, 'ultraSelten');
    const sortiert = kartenSortieren([
      { nr: 1, seltenheit: 'ultraSelten' }, { nr: 2, seltenheit: 'sehrSelten' }, { nr: 3 }, { nr: 4, seltenheit: 'selten' },
    ], 'seltenheit', 'ab');
    assert.deepEqual(sortiert.map((e) => e.nr), [1, 2, 4, 3]);
  });

  test('Truhen: Reihenfolge Holz, Eisen, Bronze, Silber; Bronze = bisherige Silbertruhe', () => {
    assert.deepEqual(TRUHEN.map((t) => t.id), ['holz', 'eisen', 'bronze', 'silber', 'gold']); // gold ab 0.53.0
    const bronze = truheFuer('bronze');
    assert.deepEqual(bronze, { id: 'bronze', preisSegen: 80, karten: 12, spendenChance: 0.5, spendenMinuten: 30, selteneChance: 0.12, sehrSelteneChance: 0.03, aufwertZu: 'silber', aufwertChance: 0.05 });
    const silber = truheFuer('silber');
    assert.equal(silber.preisSegen, 100);
    assert.equal(silber.karten, 15);
    assert.equal(silber.selteneChance, 0.2);
    assert.equal(silber.sehrSelteneChance, 0.07);
    assert.equal(silber.ultraSelteneChance, 0.02);
    assert.ok(silber.spendenMinuten >= bronze.spendenMinuten && silber.spendenChance >= bronze.spendenChance);
    assert.equal(TEXTE.shop.truhen.bronze.name, 'Bronzetruhe');
    assert.equal(TEXTE.shop.truhen.silber.name, 'Silbertruhe');
  });

  test('Silbertruhe: ein Wurf je Karte – unter 2 % Ultra, bis 9 % Sehr Selten, bis 29 % Selten, sonst gewöhnlich', () => {
    const z = neu();
    const s = truheFuer('silber');
    const ziehen = (w) => seltenheit(truhenKarten(z, 1, s.selteneChance, () => w, s.sehrSelteneChance, s.ultraSelteneChance)[0]);
    assert.equal(ziehen(0.01), 'ultraSelten');
    assert.equal(truhenKarten(z, 1, s.selteneChance, () => 0.01, s.sehrSelteneChance, s.ultraSelteneChance)[0].id, 'elia');
    assert.equal(ziehen(0.05), 'sehrSelten');
    assert.equal(ziehen(0.2), 'selten');
    assert.equal(ziehen(0.5), 'gewoehnlich');
    // Kauf: 100 Segen, 15 Karten
    z.dauerhaft.segen = 150;
    const r = truheKaufen(z, s, () => 0.5);
    assert.equal(z.dauerhaft.segen, 50);
    assert.equal(r.karten.reduce((n, k) => n + k.anzahl, 0), 15);
  });

  test('Ultra seltene Karten gibt es nur aus Silbertruhe und Prestige (nicht Eisen, Bronze, Korb, Quest-Truhe, Abraham)', () => {
    for (const t of [truheFuer('eisen'), truheFuer('bronze'), KOLLEKTEN_KORB, QUEST_TRUHE]) assert.ok(!t.ultraSelteneChance, t.id || 'quest');
    const z = neu();
    const b = truheFuer('bronze');
    const karten = truhenKarten(z, 3000, b.selteneChance, zufall, b.sehrSelteneChance, b.ultraSelteneChance || 0);
    assert.ok(!karten.some((k) => seltenheit(k) === 'ultraSelten'));
    assert.ok(karten.some((k) => k.id === 'ester'), 'Ester kommt aus der Bronzetruhe');
    // Abraham bringt nur seltene Karten, nie Ester oder Elia
    assert.equal(charakterFuer('abraham').kartenSeltenheit, 'selten');
    const abraham = selteneKartenAusAllen(z, 500, zufall, 'selten').map((k) => k.id);
    assert.ok(!abraham.includes('ester') && !abraham.includes('elia'));
    for (const id of ['adam', 'jona', 'gideon']) assert.ok(abraham.includes(id), id);
    assert.equal(selteneKarte(z, () => 0, 'ultraSelten').id, 'elia');
  });

  test('Prestige: 0,1 % je Karte auf Ultra Selten (Vorschlag Claude)', () => {
    assert.equal(REGELN.prestigeUltraSelteneChance, 0.001);
    const z = neu();
    for (const m of aktiveMinistries(z)) z.lauf.ministries[m.id].stufe = 10;
    const karten = prestige(z, MINISTRIES, () => 0.0005).karten;
    assert.ok(karten.length && karten.every((k) => k.id === 'elia'));
    assert.ok(z.dauerhaft.mitarbeiter.elia, 'Elia freigeschaltet');
  });

  test('Neue Charaktere: Seltenheit, Platz, Kartennummern 016–020', () => {
    const erwartet = { adam: ['selten', 'kirchencafe'], jona: ['selten', 'pfadfinder'], gideon: ['selten', 'blasorchester'], ester: ['sehrSelten', undefined], elia: ['ultraSelten', 'pfadfinder'] };
    Object.entries(erwartet).forEach(([id, [stufe, bei]], i) => {
      const c = charakterFuer(id);
      assert.equal(c.seltenheit, stufe, id);
      assert.equal(c.stehtBei, bei, id);
      assert.ok(BESONDERE.includes(c), id);
      assert.equal(ALLE_CHARAKTERE.indexOf(c) + 1, 16 + i, id);
      assert.ok(TEXTE.charakter && c.name, id);
    });
    assert.ok(ALLE_CHARAKTERE.length >= 25); // ab 0.32.0 kommen weitere dazu; ab 0.21.0 mit Eva und Stephanus (021–022), ab 0.24.0 Josef/Hirte/Gabriel (023–025)
    // nur sichtbar, wenn ihr Ministry im Durchlauf ist (Ester steht immer im Charakter-Bereich)
    assert.equal(charakterAufFeld(charakterFuer('elia'), ['pfadfinder']), true);
    assert.equal(charakterAufFeld(charakterFuer('elia'), ['bibel']), false);
    assert.equal(charakterAufFeld(charakterFuer('ester'), []), true);
  });

  test('Geschwindigkeit: Jona ×2 (+0,1/Lv.), Elia ×4 (+0,2/Lv.), zusammen multipliziert; nur ihr Ministry', () => {
    const z = neu();
    assert.equal(geschwindigkeitBonusFaktor(z, 'pfadfinder'), 1);
    z.dauerhaft.mitarbeiter.jona = { level: 1, anzahl: 0 };
    assert.equal(geschwindigkeitBonusFaktor(z, 'pfadfinder'), 2);
    z.dauerhaft.mitarbeiter.elia = { level: 1, anzahl: 0 };
    assert.equal(geschwindigkeitBonusFaktor(z, 'pfadfinder'), 8);
    z.dauerhaft.mitarbeiter.jona.level = 3;
    z.dauerhaft.mitarbeiter.elia.level = 2;
    naehe(geschwindigkeitBonusFaktor(z, 'pfadfinder'), 2.2 * 4.2);
    assert.equal(geschwindigkeitBonusFaktor(z, 'bibel'), 1);
    z.dauerhaft.mitarbeiter.adam = { level: 1, anzahl: 0 };
    z.dauerhaft.mitarbeiter.gideon = { level: 10, anzahl: 0 };
    assert.equal(geschwindigkeitBonusFaktor(z, 'kirchencafe'), 2);
    assert.equal(geschwindigkeitBonusFaktor(z, 'blasorchester'), 2.9);
    // Dauer ÷ Faktor, Spenden pro Sekunde × Faktor
    const pf = aufPlatz(MINISTRIES.find((m) => m.id === 'pfadfinder'), 3);
    const ohne = neu();
    z.dauerhaft.karten.pfadfinder = { ...ohne.dauerhaft.karten.pfadfinder };
    naehe(dauer(z, pf), dauer(ohne, pf) / (2.2 * 4.2));
    naehe(geschwindigkeitGesamt(z, pf), geschwindigkeitGesamt(ohne, pf) * 2.2 * 4.2);
    naehe(ertragSek(z, pf, 5), ertragSek(ohne, pf, 5) * 2.2 * 4.2);
  });

  test('Ester: Geschwindigkeit ×2 auf alle Ministries (+0,1/Lv.), zählt in die Kartenstärke', () => {
    const z = neu();
    const bibel = aktiveMinistries(z).find((m) => m.id === 'bibel') || aufPlatz(MINISTRIES[0], 1);
    const d = dauer(z, bibel);
    const staerke = kartenStaerke(z, bibel);
    z.dauerhaft.mitarbeiter.ester = { level: 1, anzahl: 0 };
    assert.equal(geschwindigkeitBonusFaktor(z, 'bibel'), 2);
    assert.equal(geschwindigkeitBonusFaktor(z, 'orgel'), 2);
    naehe(dauer(z, bibel), d / 2);
    naehe(kartenStaerke(z, bibel), staerke * 2);
    z.dauerhaft.mitarbeiter.ester.level = 4;
    assert.equal(geschwindigkeitBonusFaktor(z, 'bibel'), 2.3);
  });

  test('Alter Spielstand (0.19.x, Silbertruhe schon gekauft) lädt; Bronze/Silber kaufbar', () => {
    // Truhen-ids stehen nicht im Spielstand; ein alter Stand mit Abraham (aus der alten Silbertruhe) bleibt gültig.
    const alt = neu();
    alt.dauerhaft.mitarbeiter.abraham = { level: 2, anzahl: 3 };
    alt.dauerhaft.segen = 200;
    const daten = new Map([
      ['idlechurch_lauf', JSON.stringify(alt.lauf)],
      ['idlechurch_dauerhaft', JSON.stringify(alt.dauerhaft)],
      ['idlechurch_zuletzt', JSON.stringify(Date.now())],
    ]);
    const speicher = { getItem: (k) => daten.get(k) ?? null, setItem: (k, v) => daten.set(k, String(v)), removeItem: (k) => daten.delete(k) };
    const z = laden(MINISTRIES, speicher);
    assert.deepEqual(z.dauerhaft.mitarbeiter.abraham, { level: 2, anzahl: 3 });
    assert.equal(z.dauerhaft.segen, 200);
    assert.ok(truheKaufen(z, truheFuer('bronze'), () => 0.5));
    assert.equal(z.dauerhaft.segen, 120);
    assert.ok(truheKaufen(z, truheFuer('silber'), () => 0.5));
    assert.equal(z.dauerhaft.segen, 20);
  });
}

// ===== aus neu032-truhe.test.mjs =====
{
  // Tests für 0.32.0 (Paket „truhe“): erwartete Verteilung der Karten einer Kauf-Truhe nach Seltenheit
  // (Bestätigungsfenster im Shop). Ausführen: npm test

  const FEST = MINISTRIES.slice(0, PLAETZE.length).map((m) => m.id);
  const neu = () => {
    const z = { lauf: neuerLauf(MINISTRIES, FEST), dauerhaft: neuDauerhaft(MINISTRIES) };
    ergaenzen(z.lauf, z.dauerhaft, MINISTRIES);
    startMitarbeiter(z.lauf, z.dauerhaft);
    return z;
  };
  const stufeVon = (k) => (k.art === 'ministry' ? MINISTRIES.find((m) => m.id === k.id)?.seltenheit : charakterFuer(k.id)?.seltenheit) || 'gewoehnlich';
  // fester Zufall (mulberry32), damit der Test immer gleich läuft
  function zufallAus(saat) {
    let a = saat >>> 0;
    return () => {
      a = (a + 0x6d2b79f5) >>> 0;
      let t = a;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  const alsObjekt = (v) => Object.fromEntries(v.map((e) => [e.stufe, e.anteil]));
  function auszaehlen(karten) {
    const z = {};
    for (const k of karten) z[stufeVon(k)] = (z[stufeVon(k)] || 0) + 1 / karten.length;
    return z;
  }
  function vergleichen(erwartet, gezogen, toleranz) {
    for (const st of new Set([...Object.keys(erwartet), ...Object.keys(gezogen)])) {
      assert.ok(Math.abs((erwartet[st] || 0) - (gezogen[st] || 0)) < toleranz, `${st}: erwartet ${erwartet[st]}, gezogen ${gezogen[st]}`);
    }
  }
  // echte Zieh-Funktion mit allen Chancen der Truhe (in der Reihenfolge der Parameter von truhenKarten)
  const ziehen = (z, t, n, zufall) => truhenKarten(z, n, t.selteneChance || 0, zufall, t.sehrSelteneChance || 0, t.ultraSelteneChance || 0, t.epischeChance || 0);

  test('Verteilung: jede Kauf-Truhe summiert auf 1, nur Stufen > 0, Reihenfolge der Seltenheiten, Namen vorhanden', () => {
    const z = neu();
    for (const t of TRUHEN) {
      const v = truhenVerteilung(z, t);
      assert.ok(v.length >= 1, t.id);
      assert.ok(Math.abs(v.reduce((s, e) => s + e.anteil, 0) - 1) < 1e-12, t.id);
      assert.ok(v.every((e) => e.anteil > 0), t.id);
      const rang = v.map((e) => REGELN.seltenheiten.indexOf(e.stufe));
      assert.deepEqual(rang, [...rang].sort((a, b) => a - b), t.id);
      for (const e of v) assert.ok(TEXTE.seltenheit[e.stufe], `Name für ${e.stufe}`);
    }
    // Holztruhe ohne Selten-Chancen: nur Gewöhnlich (seltene Ministries sind am Anfang nicht freigeschaltet)
    assert.deepEqual(truhenVerteilung(z, truheFuer('holz')), [{ stufe: 'gewoehnlich', anteil: 1 }]);
    // Eisentruhe: genau 5 % Selten
    const eisen = alsObjekt(truhenVerteilung(z, truheFuer('eisen')));
    assert.deepEqual(Object.keys(eisen), ['gewoehnlich', 'selten']);
    assert.ok(Math.abs(eisen.selten - 0.05) < 1e-12);
  });

  test('Silbertruhe: Anteile genau aus den Werten in js/inhalte/truhen.js und passend zur echten Ziehung (Monte Carlo)', () => {
    const z = neu();
    const silber = truheFuer('silber');
    const v = alsObjekt(truhenVerteilung(z, silber));
    // ohne Garantie in dieser Truhe: je Stufe genau die Chance je Karte (alle Stufen haben am Anfang ziehbare Karten)
    if (silber.epischGarantieJede) z.dauerhaft.epischZaehler = 0;
    const ohne = alsObjekt(truhenVerteilung(z, silber));
    for (const { feld, stufe } of TRUHEN_STUFEN) {
      if (!silber[feld]) { assert.equal(ohne[stufe], undefined, stufe); continue; }
      if (!karteDerStufe(stufe).length) continue;
      if (silber.epischGarantieJede && silber.epischGarantieJede > 1) assert.ok(Math.abs(ohne[stufe] - silber[feld]) < 1e-12, stufe);
    }
    assert.ok(v.ultraSelten > 0 && v.sehrSelten > 0 && v.selten > 0 && v.gewoehnlich > 0);
    const gezogen = auszaehlen(ziehen(z, silber, 200000, zufallAus(32)));
    vergleichen(ohne, gezogen, 0.005);
  });

  test('Stufe ohne ziehbare Karten fehlt; ihre Chance geht an die normale Zufallskarte', () => {
    const z = neu();
    for (const k of karteDerStufe('selten')) {
      if (k.art === 'ministry') z.dauerhaft.karten[k.id] = { ...(z.dauerhaft.karten[k.id] || {}), frei: true, level: hoechstesLevel('ministry', k.id), anzahl: 0 };
      else z.dauerhaft.mitarbeiter[k.id] = { level: REGELN.mitarbeiterMaxLevel, anzahl: 0 };
    }
    const eisen = truhenVerteilung(z, truheFuer('eisen'));
    assert.deepEqual(eisen, [{ stufe: 'gewoehnlich', anteil: 1 }]);
    const silber = truheFuer('silber');
    const v = alsObjekt(truhenVerteilung(z, silber));
    assert.equal(v.selten, undefined);
    vergleichen(v, auszaehlen(ziehen(z, silber, 100000, zufallAus(7))), 0.006);
  });

  test('Freigeschaltete seltene Ministries zählen bei der normalen Zufallskarte mit', () => {
    const z = neu();
    const pf = MINISTRIES.find((m) => m.seltenheit === 'selten');
    z.dauerhaft.karten[pf.id] = { ...(z.dauerhaft.karten[pf.id] || {}), frei: true, level: 1, anzahl: 0 };
    const holz = alsObjekt(truhenVerteilung(z, truheFuer('holz')));
    assert.ok(holz.selten > 0 && holz.selten < 1);
    vergleichen(holz, auszaehlen(ziehen(z, truheFuer('holz'), 50000, zufallAus(3))), 0.008);
  });

  test('Event-Truhe: Verteilung passt zur echten Ziehung (eventTruhenKarten)', () => {
    const ev = EVENTS.find((e) => e.truhe?.eventChance);
    if (!ev) return;
    const z = neu();
    const t = ev.truhe;
    const v = alsObjekt(truhenVerteilung(z, t));
    assert.ok(Math.abs(Object.values(v).reduce((s, x) => s + x, 0) - 1) < 1e-12);
    const zufall = zufallAus(11);
    const karten = [];
    for (let i = 0; i < 10000; i++) karten.push(...eventTruhenKarten(z, t, zufall));
    vergleichen(v, auszaehlen(karten), 0.006);
  });

  test('Episch-Garantie (falls vorhanden): in der Garantie-Truhe ist mindestens 1 von n Karten episch', () => {
    const silber = TRUHEN.find((t) => t.epischGarantieJede);
    if (!silber || !karteDerStufe('episch').length) return;
    const z = neu();
    z.dauerhaft.epischZaehler = silber.epischGarantieJede - 1;
    const v = alsObjekt(truhenVerteilung(z, silber));
    assert.ok(v.episch >= 1 / silber.karten - 1e-12);
  });
}

// ===== aus neu032-episch.test.mjs =====
{
  // Tests für 0.32.0: Seltenheit „Episch“ – Silbertruhe (Chance + Garantie jede 10.), Karten-Shop, Kartenzahlen je Level,
  // Hilfsfunktion epischeKarte, alte Spielstände. Ausführen: npm test

  const FEST = MINISTRIES.slice(0, PLAETZE.length).map((m) => m.id);
  const neu = () => {
    const z = { lauf: neuerLauf(MINISTRIES, FEST), dauerhaft: neuDauerhaft(MINISTRIES) };
    ergaenzen(z.lauf, z.dauerhaft, MINISTRIES);
    startMitarbeiter(z.lauf, z.dauerhaft);
    return z;
  };
  const folge = (...werte) => { let i = 0; return () => werte[Math.min(i++, werte.length - 1)]; };
  const EPISCHE = BESONDERE.filter((c) => c.seltenheit === 'episch').map((c) => c.id);
  const silber = TRUHEN.find((t) => t.id === 'silber');
  const um = (h, m = 0) => new Date(2027, 1, 10, h, m, 0, 0).getTime(); // außerhalb des Weihnachts-Events

  test('Seltenheit episch: nach ultraSelten, Name, Aussehen, Rahmen, Ministry-Faktor', () => {
    assert.deepEqual(REGELN.seltenheiten.slice(-3, -1), ['ultraSelten', 'episch']); // ab 0.53.0 folgt legendaer
    assert.equal(TEXTE.seltenheit.episch, 'Episch');
    assert.ok(SELTENHEIT_AUSSEHEN.episch);
    assert.ok(KARTEN_RAHMEN.charakter.includes('episch'));
    assert.equal(REGELN.ministrySeltenFaktor.episch, 1.3); // ab 1.12.0 (Jüngerschaftsschule)
    assert.ok(EPISCHE.includes('mose'));
  });

  test('epischeKarte: zufällig unter allen epischen, ohne Karten auf dem höchsten Level, sonst null', () => {
    const z = neu();
    const gesehen = new Set(Array.from({ length: 40 }, (_, i) => epischeKarte(z, () => i / 40)));
    for (const id of EPISCHE) assert.ok(gesehen.has(id), id);
    for (const id of EPISCHE) z.dauerhaft.mitarbeiter[id] = { level: REGELN.mitarbeiterMaxLevel, anzahl: 0 };
    assert.equal(epischeKarte(z, () => 0), null);
    z.dauerhaft.mitarbeiter.mose.level = 3;
    assert.equal(epischeKarte(z, () => 0.99), 'mose');
  });

  test('Silbertruhe: 0,05 % je Karte auf Episch, Garantie jede 10. (Wunsch Lukas); andere Truhen ohne', () => {
    assert.equal(silber.epischeChance, 0.0005);
    assert.equal(silber.epischGarantieJede, 10);
    for (const t of [...TRUHEN.filter((x) => x !== silber && x.id !== 'gold'), KOLLEKTEN_KORB]) { // Gold (ab 0.53.0) = Inhalt wie Silber
      assert.ok(!t.epischeChance && !t.epischGarantieJede, t.id);
    }
    // Wurf unter der Chance → epische Karte, knapp darüber → ultra selten
    const z = neu();
    const k = truhenKarten(z, 1, silber.selteneChance, folge(0.0004, 0), silber.sehrSelteneChance, silber.ultraSelteneChance, silber.epischeChance)[0];
    assert.equal(charakterFuer(k.id).seltenheit, 'episch');
    const u = truhenKarten(z, 1, silber.selteneChance, folge(0.0006, 0), silber.sehrSelteneChance, silber.ultraSelteneChance, silber.epischeChance)[0];
    assert.equal(charakterFuer(u.id).seltenheit, 'ultraSelten');
    // ohne epischeChance bleibt alles wie vor 0.32.0 (0,0004 → ultra selten)
    const alt = truhenKarten(z, 1, silber.selteneChance, folge(0.0004, 0), silber.sehrSelteneChance, silber.ultraSelteneChance)[0];
    assert.equal(charakterFuer(alt.id).seltenheit, 'ultraSelten');
  });

  test('Garantie: Zähler zählt gekaufte Silbertruhen, die 10. enthält sicher 1 epische Karte (statt einer der 15)', () => {
    const z = neu();
    z.dauerhaft.segen = 100000;
    const zufall = () => 0.5; // nie Episch über die Chance
    const episch = (r) => r.karten.filter((k) => charakterFuer(k.id)?.seltenheit === 'episch').reduce((s, k) => s + k.anzahl, 0);
    assert.equal(epischGarantieIn(z, silber), 10);
    for (let i = 1; i <= 9; i++) {
      const r = truheKaufen(z, silber, zufall);
      assert.equal(episch(r), 0, `Truhe ${i}`);
      assert.equal(z.dauerhaft.epischZaehler, i);
      assert.equal(epischGarantieIn(z, silber), 10 - i);
    }
    const vorher = Object.values(z.dauerhaft.mitarbeiter).reduce((s, e) => s + e.anzahl, 0);
    const r = truheKaufen(z, silber, zufall);
    assert.equal(episch(r), 1);
    assert.equal(r.karten.reduce((s, k) => s + k.anzahl, 0), silber.karten, 'weiter 15 Karten');
    assert.equal(z.dauerhaft.epischZaehler, 0);
    assert.equal(epischGarantieIn(z, silber), 10);
    assert.ok(Object.values(z.dauerhaft.mitarbeiter).reduce((s, e) => s + e.anzahl, 0) >= vorher);
    // andere Truhen zählen nicht
    truheKaufen(z, TRUHEN.find((t) => t.id === 'bronze'), zufall);
    assert.equal(z.dauerhaft.epischZaehler, 0);
    assert.equal(epischGarantieIn(z, TRUHEN.find((t) => t.id === 'bronze')), null);
  });

  test('Karten-Shop: Episch 5000 Segen, 1 Stück, 1 % je Feld, Chancen ergeben 1, nie als Ersatz', () => {
    const e = KARTENSHOP.stufen.episch;
    assert.equal(e.preisSegen, 5000);
    assert.equal(e.chance, 0.01);
    assert.equal(e.min, 1);
    assert.equal(e.max, 1);
    const summe = Object.values(KARTENSHOP.stufen).reduce((s, x) => s + x.chance, 0);
    assert.ok(Math.abs(summe - 1) < 1e-9);
    const z = neu();
    const a = kartenshopWuerfeln(z, um(10), folge(0.005, 0, 0, 0.5, 0, 0, 0.5, 0, 0));
    assert.equal(a.felder[0].stufe, 'episch');
    assert.equal(charakterFuer(a.felder[0].id).seltenheit, 'episch');
    assert.equal(a.felder[0].rest, 1);
    // Alle Ultra-Seltenen auf dem höchsten Level: Ersatz ist nie Episch
    for (const c of BESONDERE.filter((x) => x.seltenheit === 'ultraSelten')) z.dauerhaft.mitarbeiter[c.id] = { level: REGELN.mitarbeiterMaxLevel, anzahl: 0 };
    for (let n = 0; n < 50; n++) {
      const b = kartenshopWuerfeln(z, um(10), folge(0.97, zufall(), zufall(), 0.97, zufall(), zufall(), 0.97, zufall(), zufall()));
      assert.ok(b.felder.every((f) => !f || f.stufe !== 'episch'));
    }
  });

  test('Level epischer Karten: eigene kleine Kartenzahlen (1 Karte je Level), andere unverändert', () => {
    assert.deepEqual(REGELN.kartenFuerLevelJeSeltenheit.episch, [...Array(9).fill(1), ...Array(10).fill(2), ...Array(10).fill(3)]); // ab 0.86.0
    assert.equal(kartenFuerLevel(1), 5);
    assert.equal(kartenFuerLevel(1, 'episch'), 1);
    assert.equal(kartenFuerLevel(1, 'ultraSelten'), 5);
    const z = neu();
    z.dauerhaft.segen = 100;
    kartenGeben(z, [{ art: 'charakter', id: 'mose' }]); // erste Karte schaltet frei
    assert.equal(z.dauerhaft.mitarbeiter.mose.level, 1);
    assert.equal(kartenStand(z, 'charakter', 'mose').noetig, 1);
    kartenGeben(z, [{ art: 'charakter', id: 'mose' }]);
    assert.ok(mitKartenAufsteigen(z, 'charakter', 'mose'));
    assert.equal(z.dauerhaft.mitarbeiter.mose.level, 2); // Lv. 2 = 2 Karten insgesamt
    z.dauerhaft.mitarbeiter.mose.level = REGELN.mitarbeiterMaxLevel;
    assert.equal(kartenStand(z, 'charakter', 'mose').hoechstes, true);
    // Ultra Selten (Elia) weiter mit den normalen Zahlen
    kartenGeben(z, [{ art: 'charakter', id: 'elia' }]);
    assert.equal(kartenStand(z, 'charakter', 'elia').noetig, 5);
  });

  test('Alte Spielstände: epischZaehler fehlt/kaputt → 0, gültiger Wert bleibt, höchstens 9', () => {
    for (const [roh, soll] of [[undefined, 0], ['x', 0], [-3, 0], [NaN, 0], [4, 4], [4.7, 4], [25, 9]]) {
      const z = neu();
      if (roh === undefined) delete z.dauerhaft.epischZaehler; else z.dauerhaft.epischZaehler = roh;
      ergaenzen(z.lauf, z.dauerhaft, MINISTRIES);
      assert.equal(z.dauerhaft.epischZaehler, soll, String(roh));
    }
  });
}

// ===== ab 0.41.0: Truhen-Aufwertung (Wunsch Lukas) =====
{
  const neu = () => {
    const z = { lauf: neuerLauf(MINISTRIES), dauerhaft: neuDauerhaft(MINISTRIES) };
    ergaenzen(z.lauf, z.dauerhaft, MINISTRIES);
    startMitarbeiter(z.lauf, z.dauerhaft);
    return z;
  };
  test('Aufwertung: Holz → Eisen → Bronze → Silber, Silber ohne Aufwertung, Chance je 5 %', () => {
    assert.equal(truheFuer('holz').aufwertZu, 'eisen');
    assert.equal(truheFuer('eisen').aufwertZu, 'bronze');
    assert.equal(truheFuer('bronze').aufwertZu, 'silber');
    assert.equal(truheFuer('silber').aufwertZu, undefined);
    for (const id of ['holz', 'eisen', 'bronze']) assert.equal(truheFuer(id).aufwertChance, 0.05);
  });

  test('Aufwertung: alter Preis, Inhalt der besseren Truhe; ohne Wurf oder mit hohem Wurf keine Aufwertung', () => {
    const z = neu();
    z.dauerhaft.segen = 1000;
    const r = truheKaufen(z, truheFuer('holz'), () => 0.5, 0.01);
    assert.equal(r.aufgewertet, 'eisen');
    assert.equal(z.dauerhaft.segen, 990, 'Preis der Holztruhe');
    assert.equal(r.karten.reduce((s, k) => s + k.anzahl, 0), 10, 'Kartenzahl der Eisentruhe');
    const n = truheKaufen(z, truheFuer('holz'), () => 0.5, 0.06);
    assert.equal(n.aufgewertet, null);
    assert.equal(n.karten.reduce((s, k) => s + k.anzahl, 0), 5);
    assert.equal(truheKaufen(z, truheFuer('holz'), () => 0.5).aufgewertet, null, 'Tests/Simulation ohne Wurf');
    assert.equal(truheKaufen(z, truheFuer('silber'), () => 0.5, 0).aufgewertet, null, 'Silber hat keine bessere');
  });

  test('Aufwertung Bronze → Silber zählt für die Episch-Garantie der Silbertruhe', () => {
    const z = neu();
    z.dauerhaft.segen = 1000;
    const silber = truheFuer('silber');
    const vorher = epischGarantieIn(z, silber);
    truheKaufen(z, truheFuer('bronze'), () => 0.5, 0);
    assert.equal(epischGarantieIn(z, silber), vorher - 1);
  });
}

test('1.26.1: „Grrr“ steht nur nach dem Truhenkauf im Shop neben „Super!“ und schließt genauso (Feedback #29)', async () => {
  const { readFile } = await import('node:fs/promises');
  const lesen = (p) => readFile(new URL(`../${p}`, import.meta.url), 'utf8');
  const [main, ansicht] = await Promise.all([lesen('js/main.js'), lesen('js/ansicht/karten/belohnung.js')]);
  assert.equal(main.match(/ausShop: true/g).length, 1, 'nur der Truhenkauf im Shop');
  assert.match(ansicht, /data-belohnung-ok>\$\{esc\(T\.knopfGrrr\)\}/, 'gleiche Aktion wie „Super!“');
});
