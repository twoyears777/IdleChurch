// Konto und Spielstand in der Wolke (ab 0.21.0). Ausführen: npm test
import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  benutzernamePruefen, passwortPruefen, benutzernameVorschlag,
  standZusammenfassung, nennenswert, beimLogin, abgleich, syncFaellig, minutenSeit,
  kontoPruefen, kontoLaden, kontoSpeichern, SYNC_ALLE_MS,
} from '../js/logik/konto.js';
import { standUebernehmen, laden } from '../js/logik/speicher.js';
import { MINISTRIES } from '../js/inhalte/ministries/index.js';
import { saeen } from './hilfen.mjs';
saeen(); // fester Seed: Tests hängen nicht vom echten Zufall ab

function speicherAttrappe() {
  const daten = {};
  return {
    getItem: (k) => (k in daten ? daten[k] : null), setItem: (k, v) => { daten[k] = String(v); },
    removeItem: (k) => { delete daten[k]; }, daten,
  };
}
const TOKEN = 'a'.repeat(64);

test('Benutzername: 3–16 Zeichen, nur Buchstaben/Ziffern/_ . -', () => {
  assert.deepEqual(benutzernamePruefen('  Lukas_1 '), { ok: true, name: 'Lukas_1', fehler: null });
  assert.equal(benutzernamePruefen('Jörg').ok, true);
  assert.equal(benutzernamePruefen('ab').fehler, 'kurz');
  assert.equal(benutzernamePruefen('x'.repeat(17)).fehler, 'lang');
  assert.equal(benutzernamePruefen('Lu kas').fehler, 'zeichen');
  assert.equal(benutzernamePruefen('😀😀😀').fehler, 'zeichen');
});

test('Passwort', () => {
  assert.equal(passwortPruefen('1234567').ok, false);
  assert.equal(passwortPruefen('12345678').ok, true);
});

test('Vorschlag aus dem Spitznamen', () => {
  assert.equal(benutzernameVorschlag('Lukas der Große!'), 'Lukas_der_Große');
  assert.equal(benutzernameVorschlag(''), '');
  assert.equal([...benutzernameVorschlag('x'.repeat(30))].length, 16);
});

const leer = { lauf: { ministries: { a: { stufe: 1 } } }, dauerhaft: { prestige: 0, segen: 0, karten: {}, mitarbeiter: { m: {} } } };
const weit = { lauf: { ministries: { a: { stufe: 40 } } }, dauerhaft: { prestige: 3, segen: 120, karten: { a: { frei: true }, b: { frei: false } }, mitarbeiter: { m: {} } }, zuletzt: 5 };

test('Zusammenfassung und „nennenswert“', () => {
  assert.deepEqual(standZusammenfassung(weit), { prestige: 3, segen: 120, karten: 2, stufen: 40, zuletzt: 5 });
  assert.equal(nennenswert(leer), false);
  assert.equal(nennenswert(weit), true);
  assert.equal(standZusammenfassung(null).prestige, 0);
});

test('Erster Login: hochladen, übernehmen oder fragen', () => {
  assert.equal(beimLogin(weit, null), 'hochladen');
  assert.equal(beimLogin(leer, weit), 'uebernehmen');
  assert.equal(beimLogin(weit, leer), 'hochladen');
  assert.equal(beimLogin(weit, weit), 'fragen');
});

test('Abgleich: zuletzt gespieltes Gerät gewinnt', () => {
  assert.equal(abgleich({ wolkeZeit: 0, bekanntZeit: 0, lokalZeit: 5 }), 'hochladen');
  assert.equal(abgleich({ wolkeZeit: 100, bekanntZeit: 100, lokalZeit: 90 }), 'nichts');
  assert.equal(abgleich({ wolkeZeit: 100, bekanntZeit: 100, lokalZeit: 150 }), 'hochladen');
  assert.equal(abgleich({ wolkeZeit: 200, bekanntZeit: 100, lokalZeit: 150 }), 'uebernehmen'); // anderes Gerät später
  assert.equal(abgleich({ wolkeZeit: 200, bekanntZeit: 100, lokalZeit: 250 }), 'hochladen');
});

test('Hochladen höchstens alle 60 s, sofort im Hintergrund', () => {
  assert.equal(syncFaellig({ geaendert: false, jetzt: 1e9, zuletzt: 0 }), false);
  assert.equal(syncFaellig({ geaendert: true, jetzt: 1e9, zuletzt: 1e9 - 1000 }), false);
  assert.equal(syncFaellig({ geaendert: true, jetzt: 1e9, zuletzt: 1e9 - SYNC_ALLE_MS }), true);
  assert.equal(syncFaellig({ geaendert: true, jetzt: 1e9, zuletzt: 1e9 - 1000, sofort: true }), true);
  assert.equal(minutenSeit(10 * 60000, 7 * 60000 + 1), 2);
});

test('Konto wird auf dem Gerät gemerkt, kaputtes verworfen', () => {
  const s = speicherAttrappe();
  assert.equal(kontoLaden(s), null);
  kontoSpeichern({ token: TOKEN, benutzername: 'Lukas', wolkeZeit: 5, gesichert: 6, frage: false }, s);
  assert.deepEqual(kontoLaden(s), { token: TOKEN, benutzername: 'Lukas', wolkeZeit: 5, gesichert: 6, gesendet: [], frage: false, adminFertig: 0 });
  kontoSpeichern(null, s);
  assert.equal(kontoLaden(s), null);
  assert.equal(kontoPruefen({ token: 'kurz' }), null);
});

test('Stand aus dem Konto übernehmen: alter Stand wird gesichert, laden liest den neuen', () => {
  const s = speicherAttrappe();
  const alt = laden(MINISTRIES, s);
  const neu = laden(MINISTRIES, speicherAttrappe());
  neu.dauerhaft.prestige = 7;
  assert.equal(standUebernehmen({ lauf: neu.lauf, dauerhaft: neu.dauerhaft, zuletzt: 1234 }, alt, s), true);
  assert.equal(JSON.parse(s.daten.idlechurch_vor_wolke).dauerhaft.prestige, alt.dauerhaft.prestige);
  const geladen = laden(MINISTRIES, s);
  assert.equal(geladen.dauerhaft.prestige, 7);
  assert.equal(geladen.zuletzt, 1234);
  assert.equal(standUebernehmen({ lauf: null, dauerhaft: {} }, alt, s), false);
});

test('0.69.0: abgleich erkennt eigenen Stand ohne Antwort (gesendet) und übernimmt ihn nicht', async () => {
  const { abgleich, eigenerStand, gesendetMerken, GESENDET_MAX } = await import('../js/logik/konto.js');
  assert.equal(abgleich({ wolkeZeit: 200, bekanntZeit: 100, lokalZeit: 50 }), 'uebernehmen', 'fremdes Gerät: wie bisher');
  assert.equal(abgleich({ wolkeZeit: 200, bekanntZeit: 100, lokalZeit: 50, gesendet: [200, 260] }), 'nichts', 'eigener Stand');
  assert.equal(abgleich({ wolkeZeit: 200, bekanntZeit: 100, lokalZeit: 300, gesendet: [200] }), 'hochladen');
  assert.equal(eigenerStand(0, [0]), false);
  let g = [];
  for (let i = 1; i <= 9; i++) g = gesendetMerken(g, i);
  assert.equal(g.length, GESENDET_MAX);
  assert.equal(g.at(-1), 9);
});
