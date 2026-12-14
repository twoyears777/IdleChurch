// Tests 0.53.0: Seltenheit Legendär, Goldtruhe, Jesus' Wunder (Wunsch Lukas)
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { REGELN } from '../js/inhalte/regeln.js';
import { MINISTRIES } from '../js/inhalte/ministries/index.js';
import { PLAETZE } from '../js/inhalte/plaetze.js';
import { TRUHEN } from '../js/inhalte/truhen.js';
import { TEXTE } from '../js/inhalte/texte.js';
import { charakterFuer } from '../js/inhalte/mitarbeiter/index.js';
import { ergaenzen, neuDauerhaft, neuerLauf, startMitarbeiter } from '../js/logik/speicher.js';
import { epischeAbgebbar, legendaereKarte } from '../js/logik/karten.js';
import { kannTruheKaufen, legendaerGarantieIn, truheGesperrt, truheKaufen, truhenVerteilung } from '../js/logik/truhen.js';
import { aktiveMinistries } from '../js/logik/plaetze.js';
import { nachholen, offlineAnteil } from '../js/logik/spiel.js';
import { jesusStatus, jesusWerte, jesusWunder } from '../js/logik/jesus.js';

const FEST = MINISTRIES.slice(0, PLAETZE.length).map((m) => m.id);
const neu = () => {
  const z = { lauf: neuerLauf(MINISTRIES, FEST), dauerhaft: neuDauerhaft(MINISTRIES) };
  ergaenzen(z.lauf, z.dauerhaft, MINISTRIES);
  startMitarbeiter(z.lauf, z.dauerhaft);
  return z;
};
const gold = TRUHEN.find((t) => t.id === 'gold');

test('Legendär: letzte Seltenheit, Name, 1 Karte je Level, Jesus ist legendär', () => {
  assert.equal(REGELN.seltenheiten.at(-1), 'legendaer');
  assert.equal(TEXTE.seltenheit.legendaer, 'Legendär');
  // ab 0.86.0: Lv. 2–10 je 1, Lv. 11–20 je 2, Lv. 21–30 je 3 Karten
  assert.deepEqual(REGELN.kartenFuerLevelJeSeltenheit.legendaer, [...Array(9).fill(1), ...Array(10).fill(2), ...Array(10).fill(3)]);
  assert.equal(charakterFuer('jesus').seltenheit, 'legendaer');
  assert.equal(TEXTE.faehigkeiten.jesus, 'Wunder');
});

test('Goldtruhe: Werte (Wunsch Lukas), nicht im Kartenshop, keine Aufwertung von Silber', () => {
  assert.equal(gold.preisSegen, 100);
  assert.equal(gold.preisEpisch, 1);
  assert.equal(gold.legendaerChance, 0.05);
  assert.equal(gold.legendaerGarantieJede, 10);
  assert.ok(!TRUHEN.find((t) => t.id === 'silber').aufwertZu);
  assert.ok(!Object.keys(REGELN).some((k) => k === 'legendaer'));
});

test('Goldtruhe: ohne übrige epische Karte gesperrt, mit Karte kaufbar und die Karte wird abgegeben', () => {
  const z = neu();
  z.dauerhaft.segen = 1000;
  assert.ok(truheGesperrt(z, gold));
  assert.equal(kannTruheKaufen(z, gold), false);
  z.dauerhaft.mitarbeiter.mose = { level: 1, anzahl: 0 }; // nur fürs Level verbraucht → nicht abgebbar
  assert.ok(truheGesperrt(z, gold));
  z.dauerhaft.mitarbeiter.mose.anzahl = 2;
  assert.deepEqual(epischeAbgebbar(z), [{ id: 'mose', anzahl: 2 }]);
  assert.ok(kannTruheKaufen(z, gold));
  assert.equal(truheKaufen(z, gold, Math.random, null, 'paulus'), null, 'falsche Karte');
  assert.equal(z.dauerhaft.segen, 1000);
  const r = truheKaufen(z, gold, () => 0.5, null, 'mose');
  assert.ok(r);
  assert.equal(z.dauerhaft.segen, 900);
  assert.equal(z.dauerhaft.mitarbeiter.mose.anzahl, 1);
  assert.equal(r.karten.reduce((s, k) => s + k.anzahl, 0), gold.karten);
});

test('Goldtruhe: 5 % je Truhe Legendär, jede 10. garantiert (eigener Zähler)', () => {
  const z = neu();
  z.dauerhaft.segen = 1e6;
  z.dauerhaft.mitarbeiter.mose = { level: 1, anzahl: 100 };
  // Wurf knapp über 5 % → keine legendäre Karte, Zähler zählt
  let r = truheKaufen(z, gold, () => 0.06, null, 'mose');
  assert.ok(!r.karten.some((k) => k.id === 'jesus'));
  assert.equal(z.dauerhaft.legendaerZaehler, 1);
  // Wurf unter 5 % → Jesus
  const vorher = z.dauerhaft.legendaerZaehler;
  r = truheKaufen(z, gold, () => 0.01, null, 'mose');
  assert.ok(r.karten.some((k) => k.id === 'jesus'));
  assert.equal(z.dauerhaft.legendaerZaehler, vorher + 1);
  // Garantie
  z.dauerhaft.legendaerZaehler = 9;
  assert.equal(legendaerGarantieIn(z, gold), 1);
  r = truheKaufen(z, gold, () => 0.9, null, 'mose');
  assert.ok(r.karten.some((k) => k.id === 'jesus'));
  assert.equal(z.dauerhaft.legendaerZaehler, 0);
  assert.equal(r.karten.reduce((s, k) => s + k.anzahl, 0), gold.karten);
});

test('Goldtruhe: Verteilung zeigt Legendär (5 % bzw. 1 Karte bei Garantie), Summe 1', () => {
  const z = neu();
  const v = truhenVerteilung(z, gold);
  const anteil = (st) => v.find((x) => x.stufe === st)?.anteil || 0;
  assert.ok(Math.abs(anteil('legendaer') - 0.05 / gold.karten) < 1e-9);
  assert.ok(Math.abs(v.reduce((s, x) => s + x.anteil, 0) - 1) < 1e-9);
  z.dauerhaft.legendaerZaehler = 9;
  const g = truhenVerteilung(z, gold).find((x) => x.stufe === 'legendaer').anteil;
  assert.ok(Math.abs(g - 1 / gold.karten) < 1e-9);
  // Jesus auf höchstem Level → keine legendäre Karte mehr
  z.dauerhaft.mitarbeiter.jesus = { level: REGELN.mitarbeiterMaxLevel, anzahl: 0 };
  assert.equal(legendaereKarte(z, () => 0), null);
  assert.ok(!truhenVerteilung(z, gold).some((x) => x.stufe === 'legendaer'));
});

test('Jesus: Werte je Level (1.1.0: Lv. 1 60 min / 18 h, je Level +10 min / −0,5 h)', () => {
  assert.deepEqual(jesusWerte(1), { wunderSek: 3600, abklingSek: 18 * 3600 });
  assert.deepEqual(jesusWerte(2), { wunderSek: 4200, abklingSek: 17.5 * 3600 });
  assert.deepEqual(jesusWerte(10), { wunderSek: 9000, abklingSek: 13.5 * 3600 });
});

test('Jesus: Wunder spult Ministries mit vollem Ertrag und alle Uhren vor, danach Abklingzeit', () => {
  const z = neu();
  const t0 = 1_000_000_000_000;
  assert.equal(jesusStatus(z, t0).phase, 'fehlt');
  assert.equal(jesusWunder(z, aktiveMinistries(z), t0), null);
  z.dauerhaft.mitarbeiter.jesus = { level: 1, anzahl: 0 };
  assert.equal(jesusStatus(z, t0).phase, 'bereit');
  const m = aktiveMinistries(z)[0];
  z.lauf.ministries[m.id].automatisch = true;
  z.dauerhaft.korbZuletzt = t0 - 1000;
  z.dauerhaft.karrenZuletzt = t0 - 1000;
  z.dauerhaft.pfarrerNaechster = t0 + 60_000;
  z.dauerhaft.zeitSegen = { david: t0 - 5000 };
  z.dauerhaft.paulusReise = { start: t0 - 1000 };
  const spenden = z.lauf.spenden;
  const r = jesusWunder(z, aktiveMinistries(z), t0);
  assert.ok(r);
  assert.equal(r.sek, 3600);
  assert.ok(r.verdient > 0 && z.lauf.spenden > spenden);
  const ms = 3600 * 1000;
  assert.equal(z.dauerhaft.korbZuletzt, t0 - 1000 - ms);
  assert.equal(z.dauerhaft.karrenZuletzt, t0 - 1000 - ms);
  assert.equal(z.dauerhaft.pfarrerNaechster, t0 + 60_000 - ms);
  assert.equal(z.dauerhaft.zeitSegen.david, t0 - 5000 - ms);
  assert.equal(z.dauerhaft.paulusReise.start, t0 - 1000 - ms);
  assert.equal(z.dauerhaft.tempoStart, 0, 'nie benutzt bleibt 0');
  assert.equal(jesusStatus(z, t0 + 1000).phase, 'abklingen');
  assert.equal(jesusWunder(z, aktiveMinistries(z), t0 + 1000), null);
  assert.equal(jesusStatus(z, t0 + 18 * 3600 * 1000).phase, 'bereit');
  // Uhr zurückgestellt → volle Abklingzeit
  assert.equal(jesusStatus(z, t0 - 1000).phase, 'abklingen');
});

test('Jesus: voller Ertrag = doppelter Offline-Anteil (50 %)', () => {
  const a = neu(); const b = neu();
  const t0 = 1_000_000_000_000;
  for (const z of [a, b]) for (const m of aktiveMinistries(z)) z.lauf.ministries[m.id].automatisch = z.lauf.ministries[m.id].stufe > 0;
  a.dauerhaft.mitarbeiter.jesus = { level: 1, anzahl: 0 };
  const ra = jesusWunder(a, aktiveMinistries(a), t0);
  const rb = nachholen(b, aktiveMinistries(b), t0 - 3600 * 1000, t0);
  assert.ok(ra.verdient > 0 && rb.verdient > 0);
  assert.ok(Math.abs(ra.verdient / rb.verdient - 1 / offlineAnteil(b)) < 0.2, `${ra.verdient} / ${rb.verdient}`);
});

test('Spielstand: alte Stände ohne jesusZuletzt/legendaerZaehler → 0, Zähler begrenzt', () => {
  const z = neu();
  delete z.dauerhaft.jesusZuletzt; z.dauerhaft.legendaerZaehler = 99;
  ergaenzen(z.lauf, z.dauerhaft, MINISTRIES);
  assert.equal(z.dauerhaft.jesusZuletzt, 0);
  assert.equal(z.dauerhaft.legendaerZaehler, 9);
});

test('Goldtruhe (0.53.1): höhere Chancen als Silber außer Episch, keine Episch-Garantie, Legendär pro Truhe', () => {
  const silber = TRUHEN.find((t) => t.id === 'silber');
  for (const k of ['selteneChance', 'sehrSelteneChance', 'ultraSelteneChance']) assert.ok(gold[k] > silber[k], k);
  assert.equal(gold.epischeChance, silber.epischeChance);
  assert.ok(!gold.epischGarantieJede);
  const z = neu();
  assert.equal(truhenVerteilung(z, gold).find((x) => x.stufe === 'legendaer').proTruhe, gold.legendaerChance);
  z.dauerhaft.legendaerZaehler = 9;
  assert.equal(truhenVerteilung(z, gold).find((x) => x.stufe === 'legendaer').proTruhe, 1);
});
