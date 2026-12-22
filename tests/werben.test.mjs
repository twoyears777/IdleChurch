// Tests: Freunde einladen (ab 1.19.0) – Logik js/logik/werben.js
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { WERBEN } from '../js/inhalte/werben.js';
import {
  werberAusSuche, ohneWerber, werbenLink, standPruefen, offenePrestiges, segenFuer, segenJeFreund,
  abholenGutschreiben, eingetragen, karteFaellig, karteGeben, karteGemerkt, werbenErgaenzen, karteVersuchMerken, karteAntwort,
  eintragVersuchMerken, eintragAbgelehnt, eintragNachholen, abholVersuchMerken, abholNachholen, werbenVersuchOffen,
} from '../js/logik/werben.js';
import { werbenEinrichten } from '../js/system/werben.js';
import { istTeilenLink } from '../js/logik/teilen.js';
import { neuerLauf, neuDauerhaft } from '../js/logik/speicher.js';
import { MINISTRIES } from '../js/inhalte/ministries/index.js';

const neuerZustand = () => ({ lauf: neuerLauf(MINISTRIES), dauerhaft: neuDauerhaft(MINISTRIES) });
import { TEXTE } from '../js/inhalte/texte.js';
import { SCHALTER } from '../js/inhalte/schalter.js';

test('Zahlen von Lukas: 30 Segen × 10 Prestiges = 300 je Freund, 100 Segen Startbonus', () => {
  assert.equal(WERBEN.segenJePrestige, 30);
  assert.equal(WERBEN.prestiges, 10);
  assert.equal(WERBEN.startbonus, 100);
  assert.equal(segenJeFreund(), 300);
  assert.equal(segenFuer(4), 120);
  assert.equal(segenFuer(-3), 0);
  assert.equal(segenFuer('x'), 0);
});

test('Server-Datei nennt dieselben Zahlen', () => {
  const sql = readFileSync(new URL('../werkzeuge/sql/supabase-1.19.0-werben.sql', import.meta.url), 'utf8');
  assert.ok(sql.includes('least(10, greatest(0'));
  assert.ok(sql.includes('abgeholt between 0 and 10'));
  assert.ok(sql.includes("interval '3 days'"));
});

test('Link: trägt den Namen und das anonyme Teilen-Kennzeichen, Name kommt wieder heraus', () => {
  const link = werbenLink('Lu kas_1');
  const suche = link.slice(link.indexOf('?'));
  assert.equal(werberAusSuche(suche), 'Lu kas_1');
  assert.equal(istTeilenLink(suche), true);
  assert.equal(werberAusSuche(''), '');
  assert.equal(werberAusSuche('?freund=' + 'x'.repeat(50)).length, 16);
  assert.equal(ohneWerber('?a=1&freund=bob'), '?a=1');
  assert.equal(ohneWerber('?freund=bob'), '');
  assert.equal(werbenLink(''), werbenLink(null)); // ohne Namen: normaler Teilen-Link
  assert.ok(!werbenLink('').includes('freund='));
});

test('Server-Antwort wird geprüft: kaputte Werte schaden nicht', () => {
  const s = standPruefen({
    freunde: [{ name: 'anna', prestige: 4, abgeholt: 1 }, { name: 'ben', prestige: 99, abgeholt: 50 }, { name: '', prestige: 3 },
      null, { name: 'cem', prestige: 2, abgeholt: 7 }, { name: 'dora', prestige: 'x', abgeholt: -4 }],
    von: { name: 'lukas', prestige: 12, karte: 'ja' }, eintragen: true,
  });
  assert.deepEqual(s.freunde, [
    { name: 'anna', prestige: 4, abgeholt: 1 }, { name: 'ben', prestige: 10, abgeholt: 10 },
    { name: 'cem', prestige: 2, abgeholt: 2 }, { name: 'dora', prestige: 0, abgeholt: 0 },
  ]);
  assert.deepEqual(s.von, { name: 'lukas', prestige: 10, karte: false });
  assert.equal(s.eintragen, false); // schon eingeladen → kein Eintragen mehr
  assert.equal(offenePrestiges(s), 3);
  for (const roh of [null, 5, 'x', [], { freunde: 'nix', von: 3 }]) {
    const leer = standPruefen(roh);
    assert.deepEqual(leer, { freunde: [], von: null, eintragen: false });
    assert.equal(offenePrestiges(leer), 0);
  }
  assert.equal(standPruefen({ eintragen: true }).eintragen, true);
});

test('Werber: abgeholte Prestiges geben 30 Segen je Stück', () => {
  const z = neuerZustand();
  const vorher = z.dauerhaft.segen;
  assert.equal(abholenGutschreiben(z, 3), 90);
  assert.equal(z.dauerhaft.segen, vorher + 90);
  assert.equal(abholenGutschreiben(z, NaN), 0);
  assert.equal(z.dauerhaft.segen, vorher + 90);
});

test('Freund: Startbonus nur einmal, Karte erst nach 10 Prestiges seit dem Eintragen und nur einmal', () => {
  const z = neuerZustand();
  z.dauerhaft.prestige = 3; // hat schon gespielt: zählt ab hier
  const vorher = z.dauerhaft.segen;
  assert.equal(eingetragen(z, ' lukas '), 100);
  assert.deepEqual(z.dauerhaft.werben, { von: 'lukas', basis: 3, karte: false });
  assert.equal(eingetragen(z, 'jemand'), 0);
  assert.equal(z.dauerhaft.segen, vorher + 100);
  z.dauerhaft.prestige = 12;
  assert.equal(karteFaellig(z), false);
  z.dauerhaft.prestige = 13;
  assert.equal(karteFaellig(z), true);
  const karten = karteGeben(z, () => 0);
  assert.equal(karten.length, 1);
  assert.equal(karten[0].art, 'charakter');
  assert.equal(z.dauerhaft.werben.karte, true);
  assert.equal(karteFaellig(z), false);
});

test('Freund: ohne Einladung ist nie eine Karte fällig; „schon“ vom Server merkt nur', () => {
  const z = neuerZustand();
  z.dauerhaft.prestige = 50;
  assert.equal(karteFaellig(z), false);
  karteGemerkt(z); // darf nichts kaputt machen
  assert.equal(z.dauerhaft.werben, undefined);
});

test('Spielstand: alte und kaputte Stände bleiben lesbar', () => {
  for (const kaputt of [undefined, null, 5, 'x', [], {}, { von: '' }, { von: 7 }]) {
    const d = { werben: kaputt };
    werbenErgaenzen(d);
    assert.equal('werben' in d, false);
  }
  const d = { werben: { von: 'lukas', basis: -5, karte: 1, mehr: 'x' } };
  werbenErgaenzen(d);
  assert.deepEqual(d.werben, { von: 'lukas', basis: 0, karte: false });
});

test('Schalter werben ist ohne Server aus; Texte sind da', () => {
  assert.equal(SCHALTER.voreinstellung.werben, false);
  const T = TEXTE.werben;
  for (const k of ['unbekannt', 'selbst', 'schon', 'zu_alt', 'offline', 'sitzung', 'fehler']) assert.ok(T.meldungen[k]);
  assert.ok(T.abholen('90').includes('90'));
  assert.ok(T.duGesamt('300').includes('300'));
});

// ---------- Server-Antwort geht verloren: Belohnung wird nachgeholt, aber nie doppelt ----------
const OFFLINE = { fehler: 'offline' };
const serverStand = (roh) => standPruefen(roh);

test('Karte: „schon“ gibt sie nur nach einem eigenen offenen Versuch, auch nach Speichern/Laden', () => {
  const z = neuerZustand();
  eingetragen(z, 'lukas');
  z.dauerhaft.prestige = 10;
  let versucht = karteVersuchMerken(z);
  assert.equal(versucht, false);
  assert.equal(karteAntwort(z, { schon: true }, versucht), 'markieren', 'anderes Gerät hat sie bekommen');
  assert.equal(karteAntwort(z, OFFLINE, versucht), 'nichts');
  z.dauerhaft = JSON.parse(JSON.stringify(z.dauerhaft));
  werbenErgaenzen(z.dauerhaft);
  versucht = karteVersuchMerken(z);
  assert.equal(versucht, true);
  assert.equal(karteAntwort(z, { schon: true }, versucht), 'geben');
  assert.equal(karteGeben(z, () => 0).length, 1);
  assert.equal(karteFaellig(z), false);
  assert.equal('versuch' in z.dauerhaft.werben, false);
});

test('Karte: klare Absage (zu früh) schließt den Versuch, abgelaufene Sitzung nur ohne früheren Versuch', () => {
  const z = neuerZustand();
  eingetragen(z, 'lukas');
  assert.equal(karteAntwort(z, { fehler: 'zu_frueh' }, karteVersuchMerken(z)), 'nichts');
  assert.equal(karteVersuchMerken(z), false);
  karteAntwort(z, { fehler: 'sitzung' }, true);
  assert.equal(karteVersuchMerken(z), true);
});

test('Eintragen: Antwort verloren → 100 Segen und Werber kommen über den Server-Stand nach, genau einmal', () => {
  const z = neuerZustand();
  const vorher = z.dauerhaft.segen;
  const da = serverStand({ freunde: [], von: { name: 'lukas', prestige: 0 } });
  assert.equal(eintragNachholen(z, da, 'neu'), '', 'ohne eigenen Versuch gibt es nichts');
  const versucht = eintragVersuchMerken(z, 'neu');
  eintragAbgelehnt(z, OFFLINE, versucht);
  z.dauerhaft.prestige = 2;
  werbenErgaenzen(z.dauerhaft);
  assert.equal(werbenVersuchOffen(z), true);
  assert.equal(eintragNachholen(z, da, 'Neu'), 'lukas');
  assert.equal(eingetragen(z, 'lukas'), 100);
  assert.equal(z.dauerhaft.werben.basis, 0, 'zählt ab dem ersten Versuch');
  assert.equal(eintragNachholen(z, da, 'neu'), '');
  assert.equal(z.dauerhaft.segen, vorher + 100);
  assert.equal(werbenVersuchOffen(z), false);
});

test('Eintragen: falscher Name oder anderes Konto lässt keinen Versuch offen', () => {
  const z = neuerZustand();
  eintragAbgelehnt(z, { fehler: 'unbekannt' }, eintragVersuchMerken(z, 'neu'));
  assert.equal(werbenVersuchOffen(z), false);
  eintragAbgelehnt(z, { fehler: 'schon' }, eintragVersuchMerken(z, 'neu'));
  assert.equal(werbenVersuchOffen(z), false);
  eintragVersuchMerken(z, 'neu');
  assert.equal(eintragNachholen(z, serverStand({ von: { name: 'lukas' } }), 'anders'), '');
  assert.equal(werbenVersuchOffen(z), false);
});

test('Abholen: Antwort verloren → der Server-Stand zeigt, was fehlt (ohne Server-Änderung, nie doppelt)', () => {
  const z = neuerZustand();
  const vorher = z.dauerhaft.segen;
  const stand = (a, b) => serverStand({ freunde: [{ name: 'anna', prestige: 5, abgeholt: a }, { name: 'ben', prestige: 3, abgeholt: b }] });
  abholVersuchMerken(z, stand(2, 0), 'lukas');
  werbenErgaenzen(z.dauerhaft);
  assert.equal(abholNachholen(z, stand(2, 0), 'lukas'), 0, 'kam nie an: Versuch bleibt offen');
  assert.equal(werbenVersuchOffen(z), true);
  assert.equal(abholNachholen(z, stand(5, 3), 'lukas'), 180);
  assert.equal(abholNachholen(z, stand(5, 3), 'lukas'), 0);
  assert.equal(z.dauerhaft.segen, vorher + 180);
  abholVersuchMerken(z, stand(0, 0), 'lukas');
  assert.equal(abholenGutschreiben(z, 8), 240, 'normale Antwort schließt den Versuch');
  assert.equal(abholNachholen(z, stand(5, 3), 'lukas'), 0);
  abholVersuchMerken(z, stand(0, 0), 'lukas');
  assert.equal(abholNachholen(z, stand(5, 3), 'anders'), 0, 'anderes Konto');
  assert.equal(werbenVersuchOffen(z), false);
});

test('Server-Stand: laden() gibt bei Netzfehler null zurück, nicht den alten Stand', async () => {
  const alt = globalThis.fetch;
  let online = true;
  globalThis.fetch = async () => { if (!online) throw new TypeError('offline'); return { ok: true, text: async () => '{"freunde":[]}' }; };
  try {
    const w = werbenEinrichten({ an: () => true, token: () => 't' });
    assert.deepEqual((await w.laden()).freunde, []);
    online = false;
    assert.equal(await w.laden(), null);
    assert.ok(w.ansicht.stand, 'das Fenster behält den alten Stand');
  } finally { globalThis.fetch = alt; }
});
