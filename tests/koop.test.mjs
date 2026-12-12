// Koop-Multiplayer (ab 0.88.0, Wunsch Lukas)
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { MINISTRIES } from '../js/inhalte/ministries/index.js';
import { PLAETZE } from '../js/inhalte/plaetze.js';
import { REGELN } from '../js/inhalte/regeln.js';
import { KOOP, KOOP_KARTE2 } from '../js/inhalte/koop.js';
import { BOOSTER } from '../js/inhalte/booster.js';
import { ALLE_CHARAKTERE } from '../js/inhalte/mitarbeiter/index.js';
import { neuerLauf, neuDauerhaft, ergaenzen } from '../js/logik/speicher.js';
import { ertragSek } from '../js/logik/spiel.js';
import { preis } from '../js/logik/formeln.js';
import {
  koopPlaetzeZiehen, koopCharakterWahl, koopCharaktereSenden, koopCharakterUmschalten, partiePruefen, koopMinistries,
  koopZustand, koopStandSetzen, koopFaktoren, koopRate, koopSpenden, koopKaufAnzahl, koopBauStand, koopGewonnen, koopZielAnteil,
  koopWartenRest, KOOP_PLAETZE, koopVorab, koopChatText, koopChatPruefen,
  koopBauenErlaubt, koopLaufzeit, koopBestzeitenPruefen,
} from '../js/logik/koop.js';
import { koopBelohnen, koopBelohnt } from '../js/logik/koopbelohnung.js';

const SQL = readFileSync(new URL('../werkzeuge/sql/supabase-0.88.0-koop.sql', import.meta.url), 'utf8');
const PL = MINISTRIES.filter((m) => m.start !== false).slice(0, 7).map((m) => m.id);
const ZWEI = ALLE_CHARAKTERE.filter((c) => !c.ministry).slice(0, 4); // ab 0.96.0 ohne Ministry-Charaktere (Karte 2)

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
  // ab 0.91.0: Gesamtfortschritt = gebaute Plätze vor dem Ziel + Stufen des Ziel-Platzes (6 + 10 = 16 Schritte)
  assert.equal(koopZielAnteil({ stufen: [0, 0, 0, 0, 0, 0, 0] }), 0);
  assert.equal(koopZielAnteil({ stufen: [40, 3, 0, 0, 0, 0, 0] }), 2 / 16);
  assert.equal(koopZielAnteil({ stufen: [1, 1, 1, 1, 1, 1, 5] }), 11 / 16);
  assert.equal(koopZielAnteil({ stufen: [1, 1, 1, 1, 1, 1, 25] }), 1);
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

// ---------- ab 0.91.0: Koop live (sofort anzeigen, Chat) ----------
const LIVE_SQL = readFileSync(new URL('../werkzeuge/sql/supabase-0.91.0-koop-live.sql', import.meta.url), 'utf8');

test('Koop live: Chat-Werte in der SQL-Datei = Spiel-Werte', () => {
  assert.match(LIVE_SQL, new RegExp(`char_length\\(v_text\\) not between 1 and ${KOOP.chatMaxZeichen}`));
  assert.equal(LIVE_SQL.match(new RegExp(`limit ${KOOP.chatAnzahl}\\b`, 'g'))?.length, 2);
  assert.ok(KOOP.abgleichSek < KOOP.abgleichLiveSek);
});

test('Koop live: Server-Antwort mit Kanal und Chat-Zählern', () => {
  const p = partiePruefen(roh({ kanal: 'a1b2c3d4e5f60718293a4b5c6d7e8f90', chatId: 7, chatPartner: 6 }));
  assert.equal(p.kanal, 'a1b2c3d4e5f60718293a4b5c6d7e8f90');
  assert.equal(p.chatId, 7); assert.equal(p.chatPartner, 6);
  const alt = partiePruefen(roh()); // alter Server (bis 0.90.x)
  assert.equal(alt.kanal, null); assert.equal(alt.chatId, 0);
  assert.equal(partiePruefen(roh({ kanal: 'x"><b>' })).kanal, null);
});

test('Koop live: Käufe und Bau sofort anzeigen (wie der Server rechnet)', () => {
  const server = partiePruefen(roh({ spenden: 1e9 }));
  const ms = koopMinistries(server);
  const kosten = preis(ms[0], 3, 2);
  const r = koopVorab(server, 1e9, [{ art: 'kauf', i: 0, n: 2 }, { art: 'kauf', i: 0, n: 1 }], ms);
  assert.equal(r.partie.stufen[0], 6);
  assert.ok(Math.abs(r.partie.spenden - (1e9 - kosten - preis(ms[0], 5, 1))) < 1e-3);
  assert.equal(r.partie.rate, koopRate(r.partie.stufen, server.faktoren));
  assert.equal(server.stufen[0], 3, 'Server-Stand bleibt unverändert');
  // Konto reicht nicht → fällt weg
  const arm = koopVorab(server, kosten - 1, [{ art: 'kauf', i: 0, n: 2 }], ms);
  assert.equal(arm.weg.length, 1); assert.equal(arm.partie.stufen[0], 3);
  // Bau: Partner hat getippt (Platz 4) und Konto reicht → gleich gebaut; nur ich getippt → Haken
  const bau = koopVorab(server, 1e12, [{ art: 'bau', i: 3 }, { art: 'bau', i: 4 }], ms);
  assert.equal(bau.partie.stufen[3], 1); assert.equal(bau.partie.bauPartner[3], false);
  assert.equal(bau.partie.stufen[4], 0); assert.equal(bau.partie.bauIch[4], true);
  // schon gebaut → weg
  assert.equal(koopVorab(server, 1e12, [{ art: 'bau', i: 0 }], ms).weg.length, 1);
});

test('Koop: Bauen bleibt möglich, wenn beide getippt haben, das Konto aber erst später reicht (Hotfix 0.95.1)', () => {
  const p = (ich, partner, stufe = 0) => ({ stufen: [stufe], bauIch: [ich], bauPartner: [partner] });
  assert.equal(koopBauenErlaubt(p(false, false), 0), true); // offen
  assert.equal(koopBauenErlaubt(p(false, true), 0), true); // Partner wartet
  assert.equal(koopBauenErlaubt(p(true, false), 0), false); // ich warte auf Partner
  assert.equal(koopBauenErlaubt(p(true, true), 0), true); // beide getippt, Konto reichte nicht → nochmal tippen
  assert.equal(koopBauenErlaubt(p(false, false, 1), 0), false); // schon gebaut
  // Nochmal-Tipp im Zustand 'beide' baut, sobald das Konto reicht
  const basis = partiePruefen(roh());
  const zwei = basis.stufen.map((_, k) => k === 2);
  const server = { ...basis, stufen: basis.stufen.map((x, k) => (k === 2 ? 0 : x)), bauIch: zwei, bauPartner: [...zwei] };
  const ms = koopMinistries(server);
  const zuWenig = koopVorab(server, ms[2].freischaltKosten - 1, [{ art: 'bau', i: 2 }], ms);
  assert.equal(zuWenig.partie.stufen[2], 0);
  const reicht = koopVorab(server, ms[2].freischaltKosten, [{ art: 'bau', i: 2 }], ms);
  assert.equal(reicht.partie.stufen[2], 1);
});

test('Koop live: Chat-Text und Chat-Antwort prüfen', () => {
  assert.equal(koopChatText('  Hallo\ndu\u0007 '), 'Hallo du');
  assert.equal(koopChatText('   '), '');
  assert.equal([...koopChatText('😀'.repeat(200))].length, KOOP.chatMaxZeichen);
  const liste = koopChatPruefen([{ id: 3, ich: false, text: 'b', zeit: 2 }, { id: 2, ich: true, text: 'a', zeit: 1 }, { id: 0, text: 'x' }, null, { id: 4, text: '' }]);
  assert.deepEqual(liste.map((n) => n.id), [2, 3]);
  assert.equal(liste[0].ich, true);
  assert.deepEqual(koopChatPruefen(null), []);
});

test('Koop live: Timotheus-Spenden – Server-Grenzen passen zu Timotheus', async () => {
  const { BESONDERE } = await import('../js/inhalte/mitarbeiter/index.js');
  const t = BESONDERE.find((c) => c.id === 'timotheus');
  const liste = t.zeitSpenden;
  const maxHoch = Math.max(...liste.map((e) => e.hochrechnung));
  const minMin = Math.min(...liste.map((e) => e.minuten));
  assert.match(LIVE_SQL, /p_minuten not between 1 and (\d+)/);
  assert.ok(maxHoch <= Number(LIVE_SQL.match(/p_minuten not between 1 and (\d+)/)[1]), 'Hochrechnung über der Server-Grenze');
  const stunden = Number(LIVE_SQL.match(/interval '(\d+) hours'/)[1]);
  assert.ok(stunden * 60 <= minMin, 'Server-Sperre länger als die kürzeste Wartezeit');
});

// ---------- ab 0.96.0: Koop-Karte 2, Zeitmessung, Bestzeiten ----------
const SQL2 = readFileSync(new URL('../werkzeuge/sql/supabase-0.96.0-koop-karte2.sql', import.meta.url), 'utf8');
const STAB = ALLE_CHARAKTERE.find((c) => c.ministry);

test('Karte 2: Server-Werte (KOOP2_WERTE) = KOOP_KARTE2.plaetze', () => {
  const block = SQL2.split('-- KOOP2_WERTE_START')[1].split('-- KOOP2_WERTE_ENDE')[0];
  const zeilen = [...block.matchAll(/\((\d+),\s*([^)]*)\)/g)].map((m) => m[2].split(',').map((x) => Number(x.replace(/::double precision/, '').trim())));
  assert.equal(zeilen.length, 7);
  KOOP_KARTE2.plaetze.forEach((p, i) => {
    assert.deepEqual(zeilen[i], [p.freischaltKosten, p.basisKosten, p.kostenFaktor, p.basisErtrag, p.durchlaufSek]);
  });
  assert.equal(KOOP.karteNeu, 2);
  assert.match(SQL2, /alter column karte set default 2/);
});

test('Karte 2: feste Gebäude, neutrale Preise, alte Partien bleiben auf Karte 1', () => {
  assert.deepEqual(koopPlaetzeZiehen(() => 0.3), KOOP_KARTE2.ministries);
  assert.equal(new Set(KOOP_KARTE2.ministries).size, 7);
  const alt = partiePruefen(roh());
  assert.equal(alt.karte, 1);
  assert.equal(koopMinistries(alt)[1].freischaltKosten, PLAETZE[1].freischaltKosten * KOOP.kostenFaktor);
  const neu = partiePruefen(roh({ karte: 2, plaetze: KOOP_KARTE2.ministries }));
  assert.equal(neu.karte, 2);
  const ms = koopMinistries(neu);
  ms.forEach((m, i) => {
    const w = KOOP_KARTE2.plaetze[i];
    assert.equal(m.freischaltKosten, w.freischaltKosten);
    assert.equal(m.durchlaufSek, w.durchlaufSek); // ohne ×1,1 und ohne Sonder-Faktoren des Ministrys
    assert.equal(m.basisErtrag, w.basisErtrag);
    assert.equal(preis(m, 3, 2), w.basisKosten * Math.pow(w.kostenFaktor, 3) * (Math.pow(w.kostenFaktor, 2) - 1) / (w.kostenFaktor - 1));
  });
});

test('Karte 2: Ministry-Charaktere wirken nicht und stehen nicht zur Wahl, andere wirken gedämpft', () => {
  const basis = { karte: 2, plaetze: KOOP_KARTE2.ministries, charakterePartner: [] };
  const f = (ich) => { const p = partiePruefen(roh({ ...basis, charaktereIch: ich })); return koopFaktoren(koopZustand(p), koopMinistries(p)); };
  const ohne = f([]);
  assert.deepEqual(f([{ id: STAB.id, level: 20 }]), ohne);
  const p = partiePruefen(roh({ ...basis, charaktereIch: [{ id: STAB.id, level: 20 }] }));
  assert.equal(koopZustand(p).lauf.charaktere.length, 0);
  // gedämpft: Bonus hoch KOOP_KARTE2.charakterWirkung (Karte 1 ungedämpft)
  const id = 'ester';
  const mit2 = f([{ id, level: 10 }]);
  const alt = (ich) => { const q = partiePruefen(roh({ charaktereIch: ich, charakterePartner: [] })); return koopFaktoren(koopZustand(q), koopMinistries(q)); };
  const voll = alt([{ id, level: 10 }])[0] / alt([])[0];
  assert.ok(voll > 1.5);
  assert.ok(Math.abs(mit2[0] / ohne[0] - Math.pow(voll, KOOP_KARTE2.charakterWirkung)) < 1e-9);
  const d = neuDauerhaft(MINISTRIES);
  d.mitarbeiter = { [STAB.id]: { level: 5, anzahl: 1 }, [ZWEI[0].id]: { level: 1, anzahl: 0 } };
  assert.deepEqual(koopCharakterWahl(d), [ZWEI[0].id]);
  assert.deepEqual(koopCharakterWahl(d, 1).sort(), [STAB.id, ZWEI[0].id].sort());
});

test('Karte 2: Laufzeit und Bestzeiten', () => {
  const start = 1_000_000;
  const laufend = partiePruefen(roh({ karte: 2, gestartet: start }));
  assert.equal(koopLaufzeit(laufend, start + 90_000), 90_000);
  const fertig = partiePruefen(roh({ status: 'gewonnen', gestartet: start, ende: start + 4 * 3600_000 }));
  assert.equal(koopLaufzeit(fertig, start + 9 * 3600_000), 4 * 3600_000);
  assert.equal(koopLaufzeit(partiePruefen(roh({ status: 'eingeladen' })), start), 0);
  assert.deepEqual(koopBestzeitenPruefen([
    { platz: 1, spieler_a: 'Ann', spieler_b: 'Ben', ms: 5000, ich: true },
    { platz: 2, spieler_a: 'X', spieler_b: null, ms: 9000 }, null, { platz: 3, spieler_a: 'C', spieler_b: 'D', ms: 0 },
  ]), [{ platz: 1, team: ['Ann', 'Ben'], ms: 5000, ich: true }]);
  assert.deepEqual(koopBestzeitenPruefen(null), []);
});
