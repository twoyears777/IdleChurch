// Tests für 0.32.0: Seltenheit „Episch“ – Silbertruhe (Chance + Garantie jede 10.), Karten-Shop, Kartenzahlen je Level,
// Hilfsfunktion epischeKarte, alte Spielstände. Ausführen: npm test
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { MINISTRIES } from '../js/inhalte/ministries/index.js';
import { PLAETZE } from '../js/inhalte/plaetze.js';
import { BESONDERE, charakterFuer } from '../js/inhalte/mitarbeiter/index.js';
import { REGELN } from '../js/inhalte/regeln.js';
import { TEXTE } from '../js/inhalte/texte.js';
import { TRUHEN, KOLLEKTEN_KORB } from '../js/inhalte/truhen.js';
import { KARTENSHOP } from '../js/inhalte/kartenshop.js';
import { neuerLauf, neuDauerhaft, ergaenzen, startMitarbeiter } from '../js/logik/speicher.js';
import { epischeKarte, truhenKarten, kartenFuerLevel, kartenStand, kartenGeben, mitKartenAufsteigen } from '../js/logik/karten.js';
import { truheKaufen, epischGarantieIn } from '../js/logik/truhen.js';
import { kartenshopWuerfeln } from '../js/logik/kartenshop.js';
import { SELTENHEIT_AUSSEHEN, KARTEN_RAHMEN } from '../design/aussehen.js';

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
  assert.deepEqual(REGELN.seltenheiten.slice(-2), ['ultraSelten', 'episch']);
  assert.equal(TEXTE.seltenheit.episch, 'Episch');
  assert.ok(SELTENHEIT_AUSSEHEN.episch);
  assert.ok(KARTEN_RAHMEN.charakter.includes('episch'));
  assert.equal(REGELN.ministrySeltenFaktor.episch, 1.1);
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
  for (const t of [...TRUHEN.filter((x) => x !== silber), KOLLEKTEN_KORB]) {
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
    const b = kartenshopWuerfeln(z, um(10), folge(0.97, Math.random(), Math.random(), 0.97, Math.random(), Math.random(), 0.97, Math.random(), Math.random()));
    assert.ok(b.felder.every((f) => !f || f.stufe !== 'episch'));
  }
});

test('Level epischer Karten: eigene kleine Kartenzahlen (1 Karte je Level), andere unverändert', () => {
  assert.deepEqual(REGELN.kartenFuerLevelJeSeltenheit.episch, [1, 1, 1, 1, 1, 1, 1, 1, 1]);
  assert.equal(kartenFuerLevel(1), 5);
  assert.equal(kartenFuerLevel(1, 'episch'), 1);
  assert.equal(kartenFuerLevel(1, 'ultraSelten'), 5);
  const z = neu();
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
