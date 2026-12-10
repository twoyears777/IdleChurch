// Koop-Multiplayer (ab 0.87.0, Wunsch Lukas)
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { MINISTRIES } from '../js/inhalte/ministries/index.js';
import { PLAETZE } from '../js/inhalte/plaetze.js';
import { REGELN } from '../js/inhalte/regeln.js';
import { KOOP } from '../js/inhalte/koop.js';
import { BOOSTER } from '../js/inhalte/booster.js';
import { ALLE_CHARAKTERE } from '../js/inhalte/mitarbeiter/index.js';
import { neuerLauf, neuDauerhaft, ergaenzen } from '../js/logik/speicher.js';
import { ertragSek } from '../js/logik/spiel.js';
import { preis } from '../js/logik/formeln.js';
import {
  koopPlaetzeZiehen, koopCharakterWahl, koopCharaktereSenden, koopCharakterUmschalten, partiePruefen, koopMinistries,
  koopZustand, koopStandSetzen, koopFaktoren, koopRate, koopSpenden, koopKaufAnzahl, koopBauStand, koopGewonnen, koopZielAnteil,
  koopWartenRest, KOOP_PLAETZE,
} from '../js/logik/koop.js';
import { koopBelohnen, koopBelohnt } from '../js/logik/koopbelohnung.js';

const SQL = readFileSync(new URL('../werkzeuge/sql/supabase-0.87.0-koop.sql', import.meta.url), 'utf8');
const PL = MINISTRIES.filter((m) => m.start !== false).slice(0, 7).map((m) => m.id);
const ZWEI = ALLE_CHARAKTERE.slice(0, 4);

function roh(mehr = {}) {
  return {
    id: 5, status: 'laufend', ich: 'a', partner: 'Ben', plaetze: PL, stufen: [3, 1, 0, 0, 0, 0, 0],
    faktoren: [0.5, 3, 20, 100, 1000, 10000, 100000],
    charaktereIch: [{ id: ZWEI[0].id, level: 3 }, { id: ZWEI[1].id, level: 2 }],
    charakterePartner: [{ id: ZWEI[2].id, level: 1 }, { id: ZWEI[0].id, level: 5 }],
    bauIch: [false, false, true, false, false, false, false], bauPartner: [false, false, false, true, false, false, false],
    spenden: 100, rate: 2, stand: 4, ende: null, aufgegebenIch: false, belohnt: false, ...mehr,
  };
}

test('Koop: Werte in der SQL-Datei = Spiel-Werte (Plätze, Kostenfaktor, Ziel, Wartezeit, Boni)', () => {
  const block = SQL.split('KOOP_WERTE_START')[1].split('KOOP_WERTE_ENDE')[0];
  const zeilen = [...block.matchAll(/\((\d+),\s*([\d.]+)(?:::double precision)?,\s*([\d.]+)(?:::double precision)?,\s*([\d.]+)(?:::double precision)?,\s*([\d.]+)(?:::double precision)?,\s*([\d.]+)/g)];
  assert.equal(zeilen.length, PLAETZE.length);
  zeilen.forEach((z, i) => {
    const p = PLAETZE[i];
    assert.equal(Number(z[1]), i + 1);
    assert.deepEqual(z.slice(2, 7).map(Number), [p.freischaltKosten, p.basisKosten, p.kostenFaktor, p.basisErtrag, p.durchlaufSek], 'Platz ' + (i + 1));
  });
  assert.match(SQL, new RegExp(`w\\.freischalt \\* ${KOOP.kostenFaktor}, w\\.basis \\* ${KOOP.kostenFaktor}`));
  assert.match(SQL, new RegExp(`v_stufen\\[${KOOP.zielPlatz}\\] >= ${KOOP.zielStufe}`));
  assert.match(SQL, new RegExp(`max\\(k\\.ende\\) \\+ interval '${KOOP.wartezeitStunden} hour'`));
  // Boni-Formel steht fest in der SQL (10, 25, 50, 100, danach alle 50)
  assert.deepEqual(REGELN.bonusStufen, [10, 25, 50, 100]);
  assert.equal(REGELN.bonusAbstandDanach, 50);
  assert.equal(REGELN.bonusFaktor, 2);
  assert.equal(KOOP_PLAETZE, 7);
  assert.ok(BOOSTER.some((b) => b.id === KOOP.belohnung.booster), 'Belohnungs-Pack gibt es');
});

test('Koop: 7 verschiedene Start-Ministries ziehen', () => {
  const ids = koopPlaetzeZiehen(() => 0.3);
  assert.equal(ids.length, 7);
  assert.equal(new Set(ids).size, 7);
  for (const id of ids) assert.notEqual(MINISTRIES.find((m) => m.id === id).start, false);
});

test('Koop: Charaktere mitbringen – nur eigene, höchstens 2', () => {
  const d = neuDauerhaft(MINISTRIES);
  d.mitarbeiter = { [ZWEI[0].id]: { level: 4, anzahl: 1 }, [ZWEI[1].id]: { level: 1, anzahl: 0 }, [ZWEI[2].id]: { level: 2.7, anzahl: 0 } };
  assert.deepEqual(koopCharakterWahl(d).sort(), ZWEI.slice(0, 3).map((c) => c.id).sort());
  assert.deepEqual(koopCharaktereSenden(d, [ZWEI[3].id, ZWEI[2].id, ZWEI[2].id, ZWEI[0].id, ZWEI[1].id]),
    [{ id: ZWEI[2].id, level: 2 }, { id: ZWEI[0].id, level: 4 }]);
  let a = koopCharakterUmschalten([], 'x');
  a = koopCharakterUmschalten(a, 'y');
  assert.deepEqual(koopCharakterUmschalten(a, 'z'), ['x', 'y']);
  assert.deepEqual(koopCharakterUmschalten(a, 'x'), ['y']);
});

test('Koop: Server-Antwort prüfen', () => {
  const p = partiePruefen(roh());
  assert.equal(p.id, 5);
  assert.equal(p.partner, 'Ben');
  assert.deepEqual(p.stufen, [3, 1, 0, 0, 0, 0, 0]);
  assert.equal(partiePruefen(roh({ status: 'kaputt' })), null);
  assert.equal(partiePruefen(roh({ plaetze: [...PL.slice(0, 6), 'gibtsnicht'] })), null);
  assert.equal(partiePruefen(roh({ plaetze: [...PL.slice(0, 6), PL[0]] })), null);
  assert.equal(partiePruefen(roh({ faktoren: null })).faktoren, null); // eingeladen: noch keine Faktoren
  assert.equal(partiePruefen(roh({ spenden: -5 })).spenden, 0);
  assert.deepEqual(partiePruefen(roh({ charaktereIch: [{ id: 'gibtsnicht', level: 3 }] })).charaktereIch, []);
});

test('Koop: Zustand mit 4 Charakteren, Ertrag = Server-Formel', () => {
  const p = partiePruefen(roh());
  const z = koopZustand(p);
  const ms = koopMinistries(p);
  assert.equal(z.lauf.spenden, 100);
  assert.equal(z.lauf.ministries[PL[0]].stufe, 3);
  assert.ok(z.lauf.ministries[PL[0]].automatisch);
  assert.equal(z.lauf.charaktere.length, 3); // ZWEI[0] von beiden mitgebracht
  assert.equal(z.dauerhaft.mitarbeiter[ZWEI[0].id].level, 5); // höheres Level zählt
  const f = koopFaktoren(z, ms);
  assert.equal(f.length, 7);
  for (const x of f) assert.ok(Number.isFinite(x) && x > 0);
  // gleiche Rechnung wie das Spiel: Σ ertragSek je gebautem Ministry
  const stufen = [12, 30, 1, 0, 0, 0, 0];
  const spiel = stufen.reduce((s, st, i) => s + (st > 0 ? ertragSek(z, ms[i], st) : 0), 0);
  assert.ok(Math.abs(koopRate(stufen, f) - spiel) / spiel < 1e-9);
  // Preise × kostenFaktor (wie idlechurch_koop_preis)
  assert.equal(ms[1].freischaltKosten, PLAETZE[1].freischaltKosten * KOOP.kostenFaktor);
  const pr = PLAETZE[2];
  assert.ok(Math.abs(preis(ms[2], 4, 3) - pr.basisKosten * KOOP.kostenFaktor * pr.kostenFaktor ** 4 * (pr.kostenFaktor ** 3 - 1) / (pr.kostenFaktor - 1)) < 1e-6);
  // Stand übernehmen
  koopStandSetzen(z, { ...p, stufen: [4, 0, 0, 0, 0, 0, 0] }, 7);
  assert.equal(z.lauf.spenden, 7);
  assert.equal(z.lauf.ministries[PL[1]].stufe, 0);
});

test('Koop: Kontostand, Kaufen, Bauen, Ziel, Wartezeit', () => {
  const p = partiePruefen(roh());
  assert.equal(koopSpenden(p, 1000, 6000), 110);
  assert.equal(koopSpenden({ ...p, status: 'gewonnen' }, 1000, 6000), 100);
  const m = koopMinistries(p)[0];
  assert.equal(koopKaufAnzahl(m, 3, 1e9, 1), 1);
  assert.equal(koopKaufAnzahl(m, 3, 0, 1), 0);
  assert.equal(koopKaufAnzahl(m, 0, 1e9, 1), 0);
  assert.equal(koopKaufAnzahl(m, 3, 1e9, 'max'), 7); // bis Bonus 10
  assert.equal(koopKaufAnzahl(m, 3, 1e9, KOOP.maxKaufAnzahl + 1), 0);
  assert.deepEqual([0, 1, 2, 3, 4].map((i) => koopBauStand(p, i)), ['gebaut', 'gebaut', 'ich', 'partner', 'offen']);
  assert.equal(koopBauStand({ ...p, bauPartner: p.bauIch }, 2), 'beide');
  assert.equal(koopGewonnen([1, 1, 1, 1, 1, 1, 9]), false);
  assert.equal(koopGewonnen([1, 1, 1, 1, 1, 1, KOOP.zielStufe]), true);
  assert.equal(koopZielAnteil({ stufen: [0, 0, 0, 0, 0, 0, 5] }), 5 / KOOP.zielStufe);
  assert.equal(koopWartenRest(5000, 2000), 3000);
  assert.equal(koopWartenRest(null, 2000), 0);
});

test('Koop: Sieg-Belohnung nur einmal je Partie, bleibt im Spielstand', () => {
  const z = { lauf: neuerLauf(MINISTRIES, MINISTRIES.slice(0, 7).map((m) => m.id)), dauerhaft: neuDauerhaft(MINISTRIES) };
  ergaenzen(z.lauf, z.dauerhaft, MINISTRIES);
  let n = 0;
  const zufall = () => ((n = (n * 9301 + 49297) % 233280) / 233280);
  const r = koopBelohnen(z, 7, zufall);
  assert.equal(r.segen, KOOP.belohnung.segen);
  assert.equal(z.dauerhaft.segen, KOOP.belohnung.segen);
  assert.equal(r.gezogen.length, BOOSTER.find((b) => b.id === KOOP.belohnung.booster).karten);
  assert.ok(koopBelohnt(z, 7));
  assert.equal(koopBelohnen(z, 7, zufall), null);
  assert.equal(z.dauerhaft.segen, KOOP.belohnung.segen);
  assert.equal(koopBelohnen(z, 'x', zufall), null);
  ergaenzen(z.lauf, z.dauerhaft, MINISTRIES);
  assert.deepEqual(z.dauerhaft.koopBelohnt, [7]);
  const alt = { lauf: neuerLauf(MINISTRIES, MINISTRIES.slice(0, 7).map((m) => m.id)), dauerhaft: neuDauerhaft(MINISTRIES) };
  delete alt.dauerhaft.koopBelohnt;
  ergaenzen(alt.lauf, alt.dauerhaft, MINISTRIES);
  assert.deepEqual(alt.dauerhaft.koopBelohnt, []);
});
