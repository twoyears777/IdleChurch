// Tests für 0.32.0: Paulus „Mission“ (Baukosten-Rabatt, Missionsreise mit Segen oder epischer Karte). Ausführen: npm test
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { MINISTRIES } from '../js/inhalte/ministries/index.js';
import { PLAETZE } from '../js/inhalte/plaetze.js';
import { charakterFuer, BESONDERE, GEWOEHNLICHE_CHARAKTERE } from '../js/inhalte/mitarbeiter/index.js';
import { neuerLauf, neuDauerhaft, ergaenzen, startMitarbeiter } from '../js/logik/speicher.js';
import { PAULUS, paulusWerte, paulusStatus, paulusBauFaktor, paulusLosschicken, paulusAbholen } from '../js/logik/paulus.js';
import { aktiveMinistries, aufPlatz } from '../js/logik/plaetze.js';
import { bauen, stufenKaufen } from '../js/logik/spiel.js';
import { REGELN } from '../js/inhalte/regeln.js';
import { TEXTE } from '../js/inhalte/texte.js';

const H = 3600 * 1000;
const neu = (plaetze = MINISTRIES.slice(0, PLAETZE.length).map((m) => m.id)) => {
  const z = { lauf: neuerLauf(MINISTRIES, plaetze), dauerhaft: neuDauerhaft(MINISTRIES) };
  ergaenzen(z.lauf, z.dauerhaft, MINISTRIES);
  startMitarbeiter(z.lauf, z.dauerhaft);
  return z;
};
const mitPaulus = (level = 1) => { const z = neu(); z.dauerhaft.mitarbeiter.paulus = { level, anzahl: 0 }; return z; };

test('Paulus: episch, kein Ministry, Marktplatz, Werte, Titel', () => {
  const p = charakterFuer('paulus');
  assert.equal(p, PAULUS);
  assert.equal(p.seltenheit, 'episch');
  assert.equal(p.ministry, null);
  assert.equal(p.stehtBei, undefined);
  assert.ok(BESONDERE.includes(p) && !GEWOEHNLICHE_CHARAKTERE.includes(p));
  assert.equal(p.paulusMission.reiseStunden, 3);
  assert.equal(p.paulusMission.epischChance, 0.005);
  assert.equal(TEXTE.faehigkeiten.paulus, 'Mission');
  assert.match(TEXTE.welt.paulusBlase, /^Denn den Salat zum Abendessen.*die bestelle ich\.$/);
});

test('Paulus: Rabatt steigt je Level, Deckel 40 %, Reise kürzer, nie unter 2 h', () => {
  assert.deepEqual(paulusWerte(1), { rabatt: 0.1, reiseSek: 3 * 3600 });
  assert.equal(paulusWerte(2).rabatt, 0.13);
  assert.ok(paulusWerte(2).reiseSek < paulusWerte(1).reiseSek);
  let vorher = 0;
  for (let lv = 1; lv <= REGELN.mitarbeiterMaxLevel; lv++) {
    const w = paulusWerte(lv);
    assert.ok(w.rabatt >= vorher && w.rabatt <= 0.4, `Lv. ${lv}`);
    assert.ok(w.reiseSek >= 2 * 3600 && w.reiseSek <= 3 * 3600);
    vorher = w.rabatt;
  }
  assert.equal(paulusWerte(50).rabatt, 0.4);
  assert.equal(paulusWerte(50).reiseSek, 2 * 3600);
});

test('Paulus: Rabatt nur aufs Bauen (nicht Stufen/AUTO) und nur wenn da', () => {
  const ohne = neu();
  const mit = mitPaulus(1);
  const a = aktiveMinistries(ohne)[1], b = aktiveMinistries(mit)[1];
  assert.equal(paulusBauFaktor(ohne), 1);
  assert.ok(Math.abs(b.freischaltKosten - a.freischaltKosten * 0.9) < 1e-6);
  assert.equal(b.basisKosten, a.basisKosten);
  assert.equal(b.automatisierenKosten, a.automatisierenKosten);
  // Bauen zieht den rabattierten Preis ab
  mit.lauf.spenden = b.freischaltKosten;
  assert.ok(bauen(mit, b));
  assert.equal(mit.lauf.spenden, 0);
  // Stufen kosten gleich viel wie ohne Paulus
  mit.lauf.spenden = 1e12; ohne.lauf.spenden = 1e12;
  ohne.lauf.ministries[a.id].stufe = 1;
  stufenKaufen(mit, b, 5); stufenKaufen(ohne, a, 5);
  assert.equal(mit.lauf.spenden, ohne.lauf.spenden);
  // auf Reise: kein Rabatt (auch während er mit der Belohnung wartet)
  assert.ok(paulusLosschicken(mit, 1000));
  assert.equal(paulusBauFaktor(mit), 1);
  assert.equal(aktiveMinistries(mit)[2].freischaltKosten, aktiveMinistries(ohne)[2].freischaltKosten);
  // Event-Lauf: nie Rabatt
  const ev = mitPaulus(1); ev.event = { id: 'x' };
  assert.equal(paulusBauFaktor(ev), 1);
  // aufPlatz ohne Faktor unverändert, ungültiger Faktor = 1
  assert.equal(aufPlatz(MINISTRIES[0], 2).freischaltKosten, PLAETZE[1].freischaltKosten);
  assert.equal(aufPlatz(MINISTRIES[0], 2, 1, 5).freischaltKosten, PLAETZE[1].freischaltKosten);
});

test('Paulus: Reiseablauf in echter Zeit (auch offline), Belohnung wartet', () => {
  const z = mitPaulus(1);
  assert.equal(paulusStatus(neu(), 0).phase, 'fehlt');
  assert.equal(paulusStatus(z, 0).phase, 'da');
  assert.equal(paulusAbholen(z, 0, () => 0), null); // nichts abzuholen
  const t0 = 10 * H;
  assert.ok(paulusLosschicken(z, t0));
  assert.equal(paulusLosschicken(z, t0 + 1), false); // schon unterwegs
  let st = paulusStatus(z, t0 + 1 * H);
  assert.equal(st.phase, 'unterwegs');
  assert.ok(Math.abs(st.rest - 2 * 3600) < 1e-6);
  assert.equal(paulusAbholen(z, t0 + 1 * H, () => 0), null);
  // Uhr zurückgestellt: höchstens eine volle Reise Rest
  assert.ok(paulusStatus(z, t0 - H).rest <= 3 * 3600);
  // Spielstand speichern/laden während der Reise (offline): Start bleibt, nach 3 h zurück
  const roh = JSON.parse(JSON.stringify(z));
  ergaenzen(roh.lauf, roh.dauerhaft, MINISTRIES);
  assert.deepEqual(roh.dauerhaft.paulusReise, { start: t0 });
  assert.equal(paulusStatus(roh, t0 + 3 * H).phase, 'zurueck');
  // Belohnung verfällt nicht: auch nach Tagen noch da
  assert.equal(paulusStatus(roh, t0 + 100 * H).phase, 'zurueck');
  const segenVorher = roh.dauerhaft.segen;
  const r = paulusAbholen(roh, t0 + 100 * H, () => 0.5);
  assert.equal(r.karten.length, 0);
  assert.ok(r.segen >= 15 && r.segen <= 25); // ab 0.33.0 (Balancing, Go Lukas): 15–25 statt 40–60
  assert.equal(roh.dauerhaft.segen, segenVorher + r.segen);
  assert.equal(roh.dauerhaft.paulusReise, null);
  assert.equal(paulusStatus(roh, t0 + 100 * H).phase, 'da');
  assert.equal(paulusBauFaktor(roh), 0.9); // Rabatt wieder an
  // Segen-Grenzen mit festem Zufall
  for (const [w, s] of [[0.999, 25], [0.0051, 15]]) {
    const y = mitPaulus(1); paulusLosschicken(y, 0);
    assert.equal(paulusAbholen(y, 3 * H, () => w).segen, s);
  }
  // höheres Level: kürzere Reise
  const k = mitPaulus(10); paulusLosschicken(k, 0);
  assert.equal(paulusStatus(k, 2.2 * H).phase, 'zurueck');
});

test('Paulus: 0,5 % epische Karte über epischeKarte + kartenGeben', () => {
  const z = mitPaulus(1);
  paulusLosschicken(z, 0);
  const folge = [0.004, 0]; // erster Wurf < 0,5 % → epische Karte, zweiter wählt die Karte
  const segenVorher = z.dauerhaft.segen;
  const r = paulusAbholen(z, 3 * H, () => folge.shift() ?? 0);
  assert.equal(r.segen, 0);
  assert.equal(r.karten.length, 1);
  const k = r.karten[0];
  assert.equal(k.art, 'charakter');
  assert.equal(charakterFuer(k.id).seltenheit, 'episch');
  assert.ok(z.dauerhaft.mitarbeiter[k.id]);
  assert.equal(z.dauerhaft.segen, segenVorher);
  // knapp drüber: Segen
  const y = mitPaulus(1); paulusLosschicken(y, 0);
  assert.ok(paulusAbholen(y, 3 * H, () => 0.005).segen > 0);
  // alle epischen Karten auf dem höchsten Level → Segen statt Karte
  const v = mitPaulus(REGELN.mitarbeiterMaxLevel);
  for (const c of BESONDERE.filter((c) => c.seltenheit === 'episch')) v.dauerhaft.mitarbeiter[c.id] = { level: REGELN.mitarbeiterMaxLevel, anzahl: 0 };
  paulusLosschicken(v, 0);
  const rv = paulusAbholen(v, 3 * H, () => 0);
  assert.equal(rv.karten.length, 0);
  assert.equal(rv.segen, 15);
});

test('Paulus: alte und kaputte Spielstände', () => {
  for (const alt of [undefined, null, 5, 'x', [], {}, { start: -3 }, { start: 'a' }]) {
    const z = neu();
    if (alt === undefined) delete z.dauerhaft.paulusReise; else z.dauerhaft.paulusReise = alt;
    ergaenzen(z.lauf, z.dauerhaft, MINISTRIES);
    assert.equal(z.dauerhaft.paulusReise, null);
  }
});
