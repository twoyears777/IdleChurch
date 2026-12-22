// Tests für 0.32.0: Trades (Opa auf der Bank / Kind mit Drachen). Ausführen: npm test
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { MINISTRIES } from '../js/inhalte/ministries/index.js';
import { PLAETZE } from '../js/inhalte/plaetze.js';
import { TRADES } from '../js/inhalte/trades.js';
import { KARTENSHOP } from '../js/inhalte/kartenshop.js';
import { TEXTE } from '../js/inhalte/texte.js';
import { ALLE_CHARAKTERE } from '../js/inhalte/mitarbeiter/index.js';
import { neuerLauf, neuDauerhaft, ergaenzen } from '../js/logik/speicher.js';
import { kartenStand } from '../js/logik/karten.js';
import {
  tradePruefen, tradeVerschieben, tradeAngebot, tradeStand, tradeAnnehmen, tradeAblehnen, tradeErzeugen,
  uebrigeKarten, kartenwert, einkommenProSek, tradeErgaenzen, abgebbareKarten,
} from '../js/logik/trades.js';
import { saeen } from './hilfen.mjs';
saeen(); // fester Seed: Tests hängen nicht vom echten Zufall ab

const FEST = MINISTRIES.slice(0, PLAETZE.length).map((m) => m.id);
const t0 = 1_000_000_000_000;
const S = 1000;

// Spielstand mit etwas Einkommen und Karten: alle Start-Ministries gebaut, einige Karten übrig
function neu({ karten = 3, segen = 500 } = {}) {
  const z = { lauf: neuerLauf(MINISTRIES, FEST), dauerhaft: neuDauerhaft(MINISTRIES) };
  ergaenzen(z.lauf, z.dauerhaft, MINISTRIES);
  for (const id of FEST) { z.lauf.ministries[id].stufe = 10; z.dauerhaft.karten[id].frei = true; z.dauerhaft.karten[id].anzahl = karten; }
  for (const c of ALLE_CHARAKTERE.filter((x) => !x.event).slice(0, 8)) z.dauerhaft.mitarbeiter[c.id] = { level: 1, anzahl: karten };
  z.dauerhaft.segen = segen;
  return z;
}
// einfacher Zufall mit Startwert (wiederholbar)
function zufallMit(start) {
  let s = (start * 2654435761) >>> 0; // mulberry32
  return () => {
    s = (s + 0x6D2B79F5) >>> 0;
    let x = Math.imul(s ^ (s >>> 15), 1 | s);
    x = (x + Math.imul(x ^ (x >>> 7), 61 | x)) ^ x;
    return ((x ^ (x >>> 14)) >>> 0) / 2 ** 32;
  };
}

// Wert einer Seite in Segen (zum Prüfen der Fairness): Karten nach kartenwert, Spenden-Sekunden über spendenSekProSegen
function seitenWert(seite) {
  if (seite.karte) return (kartenwert(seite.karte) || 0) * seite.karte.anzahl;
  if (seite.segen) return seite.segen;
  return seite.spendenSek ? seite.spendenSek / TRADES.spendenSekProSegen : 0;
}

test('Trades: Werte (Wunsch Lukas / Vorschlag Claude)', () => {
  assert.equal(TRADES.stehSek, 120, '2 min Stehzeit (geklärt mit Lukas)');
  assert.ok(TRADES.abstandMinSek >= 6 * 60 && TRADES.abstandMaxSek <= 14 * 60, 'ca. alle 10 min');
  assert.equal(TRADES.maxKarten, 5);
  assert.deepEqual(Object.keys(TRADES.kartenwert).sort(), ['gewoehnlich', 'selten']);
  assert.equal(TEXTE.trades.blase, 'joo sollen wir traden, bro?', 'Text wörtlich von Lukas');
  // ab 0.89.0 günstiger als der Shop (Plan Claude, Go Lukas), aber nicht verschenkt
  assert.ok(TRADES.kartenwert.selten * TRADES.kaufAnteil < KARTENSHOP.stufen.selten.preisSegen);
  assert.ok(TRADES.kaufAnteil >= 0.5);
  assert.ok(TRADES.abgabeAnteil <= TRADES.kaufAnteil, 'Abgeben bringt höchstens so viel, wie Kaufen kostet');
  assert.equal(TRADES.tauschWenigerChance, 0, 'Karte gegen Karte ohne Abzug');
});

test('Trades: erstes Angebot nicht sofort, dann nach 8–12 min; nur wenn ein Anbieter steht', () => {
  const z = neu();
  assert.equal(tradePruefen(z, t0, ['opa'], () => 0.5), 'geplant');
  assert.equal(tradeAngebot(z, t0), null);
  const n = z.dauerhaft.trade.naechster;
  assert.ok(n - t0 >= TRADES.abstandMinSek * S && n - t0 <= TRADES.abstandMaxSek * S);
  assert.equal(tradePruefen(z, n - 1, ['opa']), null);
  // niemand in der Welt: kein Angebot, neu geplant
  assert.equal(tradePruefen(z, n, []), 'geplant');
  assert.equal(tradeAngebot(z, n), null);
  const n2 = z.dauerhaft.trade.naechster;
  assert.equal(tradePruefen(z, n2, ['kind'], zufallMit(1)), 'neu');
  const a = tradeAngebot(z, n2);
  assert.ok(a);
  assert.equal(a.von, 'kind');
  assert.equal(a.bis, n2 + TRADES.stehSek * S);
});

test('Trades: Angebot verfällt nach 2 min; Ablehnen beendet es', () => {
  const z = neu();
  z.dauerhaft.trade.naechster = t0;
  assert.equal(tradePruefen(z, t0, ['opa'], zufallMit(2)), 'neu');
  assert.equal(tradePruefen(z, t0 + 119 * S, ['opa']), null);
  assert.equal(tradePruefen(z, t0 + 120 * S, ['opa']), 'verfallen');
  assert.equal(tradeAngebot(z, t0 + 120 * S), null);
  assert.ok(z.dauerhaft.trade.naechster > t0 + 120 * S, 'nächstes Angebot geplant');
  z.dauerhaft.trade.naechster = t0 + 200 * S;
  tradePruefen(z, t0 + 200 * S, ['opa'], zufallMit(3));
  assert.ok(tradeAngebot(z, t0 + 200 * S));
  assert.equal(tradeAblehnen(z, t0 + 210 * S), true);
  assert.equal(tradeAngebot(z, t0 + 210 * S), null);
  assert.equal(tradeAblehnen(z, t0 + 211 * S), false);
});

test('Trades: Zeit läuft nur bei laufender App (Verschieben)', () => {
  const z = neu();
  z.dauerhaft.trade.naechster = t0 + 60 * S;
  tradeVerschieben(z, 3600 * S);
  assert.equal(z.dauerhaft.trade.naechster, t0 + 3660 * S);
  z.dauerhaft.trade.naechster = t0;
  tradePruefen(z, t0, ['opa'], zufallMit(4));
  const bis = tradeAngebot(z, t0).bis;
  tradeVerschieben(z, 500 * S);
  assert.equal(tradeAngebot(z, t0 + 600 * S)?.bis, bis + 500 * S);
});

test('Trades: viele Angebote – Regeln eingehalten, leistbar-oder-ausgegraut korrekt, Annehmen bucht richtig', () => {
  const arten = new Set();
  for (let i = 0; i < 400; i++) {
    const z = neu({ karten: 1 + (i % 4), segen: i % 3 === 0 ? 2 : 500 });
    const zufall = zufallMit(100 + i);
    const a = tradeErzeugen(z, t0, i % 2 ? 'opa' : 'kind', zufall);
    assert.ok(a, 'es gibt immer ein Angebot');
    arten.add(a.art);
    for (const seite of [a.geben, a.bekommen]) {
      if (seite.karte) {
        assert.ok(seite.karte.anzahl >= 1 && seite.karte.anzahl <= TRADES.maxKarten, 'max. 5 Karten');
        assert.ok(kartenwert(seite.karte) !== null, 'nur gewöhnlich/selten');
      }
    }
    if (a.bekommen.karte) assert.ok(!kartenStand(z, a.bekommen.karte.art, a.bekommen.karte.id).hoechstes, 'keine Karte auf Max-Level');
    if (a.geben.karte) assert.ok(uebrigeKarten(z, a.geben.karte) >= a.geben.karte.anzahl, 'nur übrige Karten');
    // Fairness: Karten- und Segen-Tausch nie mehr Wert; Segen gegen Karte = 80 % (ab 0.89.0), Spenden eigene Kurse
    const einsatz = seitenWert(a.geben), gegen = seitenWert(a.bekommen);
    if (!a.bekommen.spendenSek && a.art !== 'segenGegenKarte') assert.ok(gegen <= einsatz + 1e-9, `${a.art}: ${gegen} > ${einsatz}`);
    if (a.art === 'segenGegenKarte') assert.equal(a.geben.segen, Math.ceil(gegen * TRADES.kaufAnteil - 1e-9), 'Preis = 80 % des Kartenwerts');
    if (a.art === 'karteGegenSegen') assert.ok(gegen <= einsatz * TRADES.abgabeAnteil + 1e-9 || gegen === 1);
    if (a.art === 'karteGegenSpenden') assert.ok(Math.abs(a.bekommen.spendenSek - einsatz * TRADES.spendenAnteil * TRADES.spendenSekProSegen) < 1e-6);
    if (a.art === 'karteGegenKarte') assert.ok(!(a.geben.karte.art === a.bekommen.karte.art && a.geben.karte.id === a.bekommen.karte.id));

    z.dauerhaft.trade.angebot = a;
    const s = tradeStand(z, t0);
    const sollLeistbar = a.geben.segen ? z.dauerhaft.segen >= a.geben.segen : true;
    assert.equal(s.leistbar, sollLeistbar, `${a.art} leistbar`);
    const segenVor = z.dauerhaft.segen, spendenVor = z.lauf.spenden;
    const level = Object.fromEntries([...Object.entries(z.dauerhaft.karten).map(([id, e]) => ['m:' + id, e.level]), ...Object.entries(z.dauerhaft.mitarbeiter).map(([id, e]) => ['c:' + id, e.level])]);
    const vorGeben = a.geben.karte ? uebrigeKarten(z, a.geben.karte) : 0;
    const vorBekommen = a.bekommen.karte ? uebrigeKarten(z, a.bekommen.karte) : 0;
    const r = tradeAnnehmen(z, t0 + S, zufall);
    if (!sollLeistbar) { assert.equal(r, null); assert.equal(z.dauerhaft.segen, segenVor); continue; }
    assert.ok(r);
    assert.equal(tradeAngebot(z, t0 + S), null, 'Annehmen beendet das Angebot');
    if (a.geben.segen) assert.equal(z.dauerhaft.segen, segenVor - a.geben.segen + (r.segen || 0));
    if (a.geben.karte) assert.equal(uebrigeKarten(z, a.geben.karte), vorGeben - a.geben.karte.anzahl);
    if (a.bekommen.karte) assert.equal(uebrigeKarten(z, a.bekommen.karte), vorBekommen + a.bekommen.karte.anzahl);
    if (a.bekommen.segen) assert.equal(z.dauerhaft.segen, segenVor + a.bekommen.segen);
    if (a.bekommen.spendenSek) assert.ok(z.lauf.spenden > spendenVor);
    // kein Level sinkt, kein Charakter/Ministry geht verloren
    for (const [k, l] of Object.entries(level)) {
      const [art, id] = k.split(':');
      const e = art === 'm' ? z.dauerhaft.karten[id] : z.dauerhaft.mitarbeiter[id];
      assert.ok(e && e.level >= l, `${k} Level gesunken oder weg`);
      if (art === 'm') assert.ok(e.anzahl >= 0);
    }
  }
  assert.deepEqual([...arten].sort(), Object.keys(TRADES.arten).sort(), 'alle Arten kommen vor');
});

test('Trades: Karte nicht mehr übrig → ausgegraut, Annehmen bucht nichts', () => {
  const z = neu({ karten: 3 });
  const k = { art: 'ministry', id: FEST[0], anzahl: 3 };
  z.dauerhaft.trade.angebot = { art: 'karteGegenSegen', von: 'opa', bis: t0 + 60 * S, geben: { karte: k }, bekommen: { segen: 4 } };
  z.dauerhaft.karten[FEST[0]].anzahl = 2;
  assert.equal(tradeStand(z, t0).leistbar, false);
  assert.equal(tradeAnnehmen(z, t0), null);
  assert.equal(z.dauerhaft.karten[FEST[0]].anzahl, 2);
});

test('Trades: ohne übrige Karten und ohne Einkommen nur Segen gegen Karte', () => {
  const z = neu({ karten: 0 });
  for (const id of FEST) z.lauf.ministries[id].stufe = 0;
  assert.equal(einkommenProSek(z), 0);
  assert.equal(abgebbareKarten(z, t0).length, 0);
  for (let i = 0; i < 50; i++) assert.equal(tradeErzeugen(z, t0, 'opa', zufallMit(i))?.art, 'segenGegenKarte');
});

test('Trades: kein Gewinn-Kreislauf (Segen → Karte → Segen/Spenden, Karte → Karte)', () => {
  const T = TRADES;
  for (const stufe of Object.keys(T.kartenwert)) {
    for (let n = 1; n <= T.maxKarten; n++) {
      const kauf = Math.ceil(T.kartenwert[stufe] * n * T.kaufAnteil);
      const verkauf = Math.max(1, Math.floor(T.kartenwert[stufe] * n * T.abgabeAnteil));
      assert.ok(verkauf <= kauf, `${stufe} ×${n}: ${verkauf} Segen zurück für ${kauf} Segen`);
    }
  }
  assert.ok(T.tauschAnteil <= 1, 'Karte gegen Karte nie mehr Wert');
  assert.ok(!Object.keys(T.arten).some((a) => a.startsWith('spenden')), 'keine Spenden → Segen/Karte (sonst Kreislauf)');
});

test('Trades: alte und kaputte Spielstände', () => {
  const d = {};
  tradeErgaenzen(d);
  assert.deepEqual(d.trade, { naechster: 0, angebot: null });
  const kaputt = { trade: { naechster: 'x', angebot: { art: 'quatsch', bis: 5, geben: {}, bekommen: {} } } };
  tradeErgaenzen(kaputt);
  assert.deepEqual(kaputt.trade, { naechster: 0, angebot: null });
  const gut = { trade: { naechster: 5, angebot: { art: 'karteGegenSegen', von: 'kind', bis: 9, geben: { karte: { art: 'ministry', id: 'bibel', anzahl: 2 } }, bekommen: { segen: 3 } } } };
  tradeErgaenzen(gut);
  assert.equal(gut.trade.angebot.geben.karte.anzahl, 2);
  const zuViel = { trade: { angebot: { art: 'karteGegenSegen', von: 'kind', bis: 9, geben: { karte: { art: 'ministry', id: 'bibel', anzahl: 9 } }, bekommen: { segen: 3 } } } };
  tradeErgaenzen(zuViel);
  assert.equal(zuViel.trade.angebot, null);
  // alter Spielstand über ergaenzen
  const z = { lauf: neuerLauf(MINISTRIES, FEST), dauerhaft: neuDauerhaft(MINISTRIES) };
  delete z.dauerhaft.trade;
  ergaenzen(z.lauf, z.dauerhaft, MINISTRIES);
  assert.deepEqual(z.dauerhaft.trade, { naechster: 0, angebot: null });
});

test('Trades (0.89.0): bekommene Karte bevorzugt Karten kurz vor dem nächsten Level', () => {
  const z = neu({ karten: 0 });
  const nah = ALLE_CHARAKTERE.filter((x) => !x.event)[0];
  z.dauerhaft.mitarbeiter[nah.id].anzahl = kartenStand(z, 'charakter', nah.id).noetig - 1;
  const T = { ...TRADES, arten: { segenGegenKarte: 1 } };
  const zufall = zufallMit(7);
  let treffer = 0, gesamt = 0, kandidaten = 0;
  for (let i = 0; i < 600; i++) {
    const a = tradeErzeugen(z, t0, 'opa', zufall, T);
    gesamt++;
    if (a.bekommen.karte.id === nah.id) treffer++;
  }
  kandidaten = FEST.length + 8;
  assert.ok(treffer / gesamt > 2.5 / kandidaten, `nah gewählt ${treffer}/${gesamt}`);
});
