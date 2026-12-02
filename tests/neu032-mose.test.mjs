// Tests für 0.32.0: Mose (Episch) – „Versorgung in der Wüste“: Manna 4–12 Uhr, einmal pro Tag. Ausführen: npm test
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { MINISTRIES } from '../js/inhalte/ministries/index.js';
import { PLAETZE } from '../js/inhalte/plaetze.js';
import { BESONDERE, GEWOEHNLICHE_CHARAKTERE, charakterFuer } from '../js/inhalte/mitarbeiter/index.js';
import { TEXTE } from '../js/inhalte/texte.js';
import { REGELN } from '../js/inhalte/regeln.js';
import { neuerLauf, neuDauerhaft, ergaenzen, startMitarbeiter } from '../js/logik/speicher.js';
import { MOSE, mannaTagVon, mannaWerte, mannaStatus, mannaBereit, mannaPakete, mannaEinsammeln } from '../js/logik/mose.js';
import { quelleFuer } from '../js/logik/nutzung.js';
import { DORFRAND, MOSE_DORF } from '../design/dorfrand.js';

const FEST = MINISTRIES.slice(0, PLAETZE.length).map((m) => m.id);
const neu = (mitMose = true) => {
  const z = { lauf: neuerLauf(MINISTRIES, FEST), dauerhaft: neuDauerhaft(MINISTRIES) };
  ergaenzen(z.lauf, z.dauerhaft, MINISTRIES);
  startMitarbeiter(z.lauf, z.dauerhaft);
  if (mitMose) z.dauerhaft.mitarbeiter.mose = { level: 1, anzahl: 0 };
  return z;
};
const um = (h, m = 0, tag = 10) => new Date(2027, 1, tag, h, m, 0, 0).getTime(); // Gerätezeit, Februar 2027
const folge = (...werte) => { let i = 0; return () => werte[Math.min(i++, werte.length - 1)]; };

test('Mose: episch, kein Ministry, Titel und Vers (Wunsch Lukas, wörtlich), im Dorfrand', () => {
  const c = charakterFuer('mose');
  assert.equal(c, MOSE);
  assert.equal(c.seltenheit, 'episch');
  assert.equal(c.ministry, null);
  assert.ok(BESONDERE.includes(c) && !GEWOEHNLICHE_CHARAKTERE.includes(c));
  assert.ok(BESONDERE.indexOf(c) < BESONDERE.findIndex((x) => x.id === 'paulus') || !BESONDERE.some((x) => x.id === 'paulus'));
  assert.equal(TEXTE.faehigkeiten.mose, 'Versorgung in der Wüste');
  assert.equal(TEXTE.welt.moseBlase, 'Der Mensch lebt nicht vom Brot allein, sondern von allem, was aus dem Mund des Herrn hervorgeht.');
  assert.ok(DORFRAND.figuren.some((f) => f.id === 'mose'));
  assert.equal(MOSE_DORF.busch.anim.art, 'feuer');
  assert.equal(quelleFuer('mannaEinsammeln'), 'mose');
});

test('Zeitfenster: 03:59 nein, 04:00 ja, 11:59 ja, 12:00 nein (Gerätezeit)', () => {
  const z = neu();
  assert.equal(mannaStatus(z, um(3, 59)).phase, 'frueh');
  assert.equal(mannaStatus(z, um(4, 0)).phase, 'bereit');
  assert.equal(mannaStatus(z, um(11, 59)).phase, 'bereit');
  assert.equal(mannaStatus(z, um(12, 0)).phase, 'vorbei');
  assert.equal(mannaEinsammeln(z, um(3, 59)), null);
  assert.equal(mannaEinsammeln(z, um(12, 0)), null);
  assert.ok(mannaEinsammeln(z, um(4, 0)));
});

test('Nur mit Mose', () => {
  const z = neu(false);
  assert.equal(mannaStatus(z, um(8)).phase, 'fehlt');
  assert.equal(mannaBereit(z, um(8)), false);
  assert.equal(mannaEinsammeln(z, um(8)), null);
});

test('Einmal pro Kalendertag, am nächsten Morgen wieder; Uhr zurückstellen bringt nichts', () => {
  const z = neu();
  assert.ok(mannaEinsammeln(z, um(9)));
  assert.equal(z.dauerhaft.mannaTag, '2027-02-10');
  assert.equal(mannaStatus(z, um(10)).phase, 'abgeholt');
  assert.equal(mannaEinsammeln(z, um(11, 30)), null);
  assert.equal(mannaStatus(z, um(3, 0, 11)).phase, 'frueh');
  assert.ok(mannaEinsammeln(z, um(4, 0, 11)));
  assert.equal(mannaEinsammeln(z, um(8, 0, 9)), null, 'gestern (Uhr zurück)');
  assert.equal(mannaTagVon(um(23, 59, 1)), '2027-02-01');
});

test('Inhalt: Pakete Segen / Spenden / Karten, auch kombiniert, Mengen je Level', () => {
  const w1 = mannaWerte(1);
  assert.deepEqual(w1, { segen: [15, 25], spendenMinuten: [30, 60], karten: [3, 5] });
  const w10 = mannaWerte(10);
  assert.ok(w10.segen[1] > w1.segen[1] && w10.karten[1] >= w1.karten[1]);
  for (let lv = 2; lv <= REGELN.mitarbeiterMaxLevel; lv++) assert.ok(mannaWerte(lv).segen[0] >= mannaWerte(lv - 1).segen[0]);
  // Segen allein: erster Wurf wählt Segen (0), kein zweites Paket (0,9), Menge 15 + …
  const z = neu();
  const vorher = z.dauerhaft.segen;
  const r = mannaEinsammeln(z, um(8), folge(0, 0.9, 0));
  assert.deepEqual(r.pakete, ['segen']);
  assert.equal(r.segen, 15);
  assert.equal(z.dauerhaft.segen, vorher + 15);
  // Karten: dritte Art
  const z2 = neu();
  const r2 = mannaEinsammeln(z2, um(8), folge(0.99, 0.9, 0.5, 0.5));
  assert.deepEqual(r2.pakete, ['karten']);
  assert.ok(r2.karten.reduce((s, k) => s + k.anzahl, 0) >= 3);
  // kombiniert: Spenden + zweites Paket
  assert.equal(mannaPakete(folge(0.5, 0.1, 0)).length, 2);
  const arten = new Set(Array.from({ length: 200 }, () => mannaPakete().join('+')));
  assert.ok(arten.has('segen') && arten.has('spenden') && arten.has('karten'));
  // Spenden = Minuten des aktuellen Einkommens (ohne gebaute Ministries 0, aber kein Fehler)
  const z3 = neu();
  const r3 = mannaEinsammeln(z3, um(8), folge(0.5, 0.9, 0));
  assert.deepEqual(r3.pakete, ['spenden']);
  assert.ok(Number.isFinite(r3.spenden) && r3.spenden >= 0);
});

test('Alte Spielstände: mannaTag fehlt/kaputt → leer, gültiger Tag bleibt', () => {
  for (const [roh, soll] of [[undefined, ''], [5, ''], ['gestern', ''], ['2027-02-10', '2027-02-10']]) {
    const z = neu();
    if (roh === undefined) delete z.dauerhaft.mannaTag; else z.dauerhaft.mannaTag = roh;
    ergaenzen(z.lauf, z.dauerhaft, MINISTRIES);
    assert.equal(z.dauerhaft.mannaTag, soll, String(roh));
  }
});
