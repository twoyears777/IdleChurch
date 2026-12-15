// Tests: Fenster „Neuer Charakter – zeitlich begrenzt“ (ab 1.4.2, Wunsch Lukas) – nur solange das Event des Charakters läuft
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { TEXTE } from '../js/inhalte/texte.js';
import { ALLE_CHARAKTERE } from '../js/inhalte/mitarbeiter/index.js';
import { eventFuer } from '../js/inhalte/events/index.js';
import { schalterSetzen } from '../js/logik/schalter.js';
import { charakterMeldungFaellig } from '../js/logik/charaktermeldung.js';

const M = TEXTE.charakterMeldung;
const kalle = ALLE_CHARAKTERE.find((c) => c.id === 'kalle');
const ev = eventFuer(kalle.event);
const start = Date.parse(ev.start), ende = Date.parse(ev.ende);

test('1.4.2: Meldung nur während des Events, mit Charakter und Ende', () => {
  schalterSetzen({ 'event:kritzel-2026': true });
  assert.equal(charakterMeldungFaellig(M, start - 1), null);
  const f = charakterMeldungFaellig(M, start + 1000);
  assert.equal(f.charakter.id, 'kalle');
  assert.equal(f.endeMs, ende);
  assert.equal(charakterMeldungFaellig(M, ende), null);
});

test('1.4.2: Schalter aus, keine id oder Charakter ohne Event → keine Meldung', () => {
  schalterSetzen({ 'event:kritzel-2026': false });
  assert.equal(charakterMeldungFaellig(M, start + 1000), null);
  schalterSetzen({ 'event:kritzel-2026': true });
  assert.equal(charakterMeldungFaellig({ ...M, id: null }, start + 1000), null);
  assert.equal(charakterMeldungFaellig({ ...M, charakter: 'maria' }, start + 1000), null);
  assert.equal(charakterMeldungFaellig({ ...M, charakter: 'gibtsnicht' }, start + 1000), null);
  assert.equal(charakterMeldungFaellig(null), null);
});

test('1.4.2: Texte passen zum Charakter (Fähigkeit mit Faktor, Countdown)', () => {
  assert.equal(M.faehigkeit('2'), 'Alle Ministries ×2 schneller');
  assert.equal(kalle.alleGeschwindigkeit.start, 2);
  assert.equal(M.nochTage(1, 19), 'Noch 1 T 19 Std');
  assert.equal(M.punkte.length, 2);
});
