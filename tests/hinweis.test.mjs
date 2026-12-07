// Tests für 0.33.0: Hinweis-Pfeil – welche Charaktere haben etwas zum Abholen, und wo liegt ein Ziel zur Mitte. Ausführen: npm test
import { gabeGesperrt } from '../js/logik/kain.js'; // ab 0.57.0
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { MINISTRIES } from '../js/inhalte/ministries/index.js';
import { PLAETZE } from '../js/inhalte/plaetze.js';
import { TEXTE } from '../js/inhalte/texte.js';
import { neuerLauf, neuDauerhaft, ergaenzen, startMitarbeiter } from '../js/logik/speicher.js';
import { abholbareCharaktere, hinweisLage } from '../js/logik/hinweise.js';
import { ZEIT_SEGEN_CHARAKTERE, zeitSegenWert, zeitSegenAbholen } from '../js/logik/zeitsegen.js';
import { PAULUS, paulusWerte, paulusLosschicken, paulusAbholen } from '../js/logik/paulus.js';
import { RUTH, ruthSammeln, ruthAbholen } from '../js/logik/ruth.js';
import { MOSE, mannaEinsammeln } from '../js/logik/mose.js';
import { HINWEIS_PFEIL } from '../design/aussehen.js';
import { ASSETS } from '../design/assets.js';
import { saeen, elementeCss } from './hilfen.mjs';
saeen(); // fester Seed: Tests hängen nicht vom echten Zufall ab

const neu = () => {
  const z = { lauf: neuerLauf(MINISTRIES, MINISTRIES.slice(0, PLAETZE.length).map((m) => m.id)), dauerhaft: neuDauerhaft(MINISTRIES) };
  ergaenzen(z.lauf, z.dauerhaft, MINISTRIES);
  startMitarbeiter(z.lauf, z.dauerhaft);
  return z;
};
const geben = (z, id, level = 1) => { z.dauerhaft.mitarbeiter[id] = { level, anzahl: 0 }; };
const um = (h, tag = 10) => new Date(2027, 1, tag, h, 0, 0, 0).getTime(); // Gerätezeit
const sicht = { scroll: 1000, hoehe: 600, oben: 100, max: 3000, mitteAnteil: 0.5, hysterese: 20 };
// Mitte der freien Höhe: scroll + oben + (hoehe - oben) / 2 = 1350, „Mitte“ ±125 px

test('ohne besondere Charaktere: nichts abzuholen; kaputter Zustand stürzt nicht ab', () => {
  assert.deepEqual(abholbareCharaktere(neu(), um(9)), []);
  assert.deepEqual(abholbareCharaktere(null, um(9)), []);
  assert.deepEqual(abholbareCharaktere({ lauf: {} }, um(9)), []);
});

test('Belohnung nach Zeit (David, Daniel, Timotheus, Abraham …): erst wenn die Uhr abgelaufen ist, nach dem Abholen nicht mehr', () => {
  const z = neu();
  const david = ZEIT_SEGEN_CHARAKTERE.find((c) => c.zeitSegen && c.id === 'david') || ZEIT_SEGEN_CHARAKTERE.find((c) => c.zeitSegen);
  geben(z, david.id);
  const start = um(9);
  z.dauerhaft.zeitSegen = { [david.id]: start };
  assert.ok(!abholbareCharaktere(z, start + 1000).includes(david.id));
  const fertig = start + zeitSegenWert(david, 1).sek * 1000;
  assert.ok(abholbareCharaktere(z, fertig).includes(david.id));
  assert.ok(zeitSegenAbholen(z, david, fertig) > 0);
  assert.ok(!abholbareCharaktere(z, fertig).includes(david.id));
  // alle Zeit-Charaktere werden erfasst (auch Karten und Spenden)
  for (const c of ZEIT_SEGEN_CHARAKTERE) { geben(z, c.id); z.dauerhaft.zeitSegen[c.id] = 1; }
  const ids = abholbareCharaktere(z, um(9, 20));
  // ab 0.57.0: Abel ruht neben Kain (gesperrte Gabe = nichts abzuholen)
  for (const c of ZEIT_SEGEN_CHARAKTERE) assert.equal(ids.includes(c.id), !gabeGesperrt(z, c), c.id);
  assert.equal(new Set(ids).size, ids.length, 'keine doppelten Ids');
});

test('Paulus nur, wenn er zurück ist (nicht da, nicht unterwegs)', { skip: !PAULUS }, () => {
  const z = neu();
  geben(z, PAULUS.id);
  const t = um(9);
  assert.ok(!abholbareCharaktere(z, t).includes(PAULUS.id)); // da
  assert.ok(paulusLosschicken(z, t));
  assert.ok(!abholbareCharaktere(z, t + 1000).includes(PAULUS.id)); // unterwegs
  const zurueck = t + paulusWerte(1).reiseSek * 1000;
  assert.ok(abholbareCharaktere(z, zurueck).includes(PAULUS.id));
  assert.ok(paulusAbholen(z, zurueck, () => 0.99));
  assert.ok(!abholbareCharaktere(z, zurueck).includes(PAULUS.id));
});

test('Ruth nur mit Vorrat und nicht in der Abklingzeit', { skip: !RUTH }, () => {
  const z = neu();
  geben(z, RUTH.id);
  const t = um(9);
  assert.ok(!abholbareCharaktere(z, t).includes(RUTH.id)); // Vorrat leer
  ruthSammeln(z, 100, t);
  assert.ok(abholbareCharaktere(z, t).includes(RUTH.id));
  assert.ok(ruthAbholen(z, t) > 0);
  assert.ok(!abholbareCharaktere(z, t + 1000).includes(RUTH.id)); // Abklingzeit
});

test('Mose: Manna von 4 bis 12 Uhr, nach dem Einsammeln nicht mehr', { skip: !MOSE }, () => {
  const z = neu();
  geben(z, MOSE.id);
  assert.ok(!abholbareCharaktere(z, um(3)).includes(MOSE.id));
  assert.ok(abholbareCharaktere(z, um(9)).includes(MOSE.id));
  assert.ok(!abholbareCharaktere(z, um(12)).includes(MOSE.id));
  assert.ok(mannaEinsammeln(z, um(9), () => 0.5));
  assert.ok(!abholbareCharaktere(z, um(10)).includes(MOSE.id));
});

test('Eva (Tempo starten) zählt nicht als Abholen (Annahme Claude)', () => {
  const z = neu();
  geben(z, 'eva');
  assert.ok(!abholbareCharaktere(z, um(9)).includes('eva'));
});

test('hinweisLage: Ziel in der Mitte → kein Pfeil, darüber/darunter → Pfeil in die Richtung', () => {
  assert.deepEqual(hinweisLage([{ id: 'a', y: 1350 }], sicht), { mitte: ['a'], oben: null, unten: null });
  assert.deepEqual(hinweisLage([{ id: 'a', y: 1470 }], sicht).mitte, ['a']); // noch innerhalb ±125
  const oben = hinweisLage([{ id: 'a', y: 900 }], sicht);
  assert.deepEqual(oben.mitte, []);
  assert.equal(oben.oben.id, 'a');
  assert.equal(oben.oben.scroll, 900 - 350); // danach liegt das Ziel genau in der Mitte
  assert.equal(oben.unten, null);
  const unten = hinweisLage([{ id: 'k', y: 2400 }], sicht);
  assert.equal(unten.unten.id, 'k');
  assert.equal(unten.oben, null);
});

test('hinweisLage: je Richtung das nächste Ziel, mehrere in der Mitte', () => {
  const ziele = [{ id: 'weit', y: 200 }, { id: 'nah', y: 800 }, { id: 'm1', y: 1300 }, { id: 'm2', y: 1400 }, { id: 'u2', y: 2600 }, { id: 'u1', y: 1900 }];
  const l = hinweisLage(ziele, sicht);
  assert.deepEqual(l.mitte, ['m1', 'm2']);
  assert.equal(l.oben.id, 'nah');
  assert.equal(l.unten.id, 'u1');
});

test('hinweisLage: Hysterese gegen Flackern am Rand der Mitte', () => {
  const z = [{ id: 'a', y: 1350 + 135 }]; // 10 px außerhalb
  assert.deepEqual(hinweisLage(z, sicht).mitte, []);
  assert.deepEqual(hinweisLage(z, { ...sicht, vorher: ['a'] }).mitte, ['a']);
});

test('hinweisLage: Ziel ganz oben/unten in der Welt zählt als Mitte, wenn man nicht weiter scrollen kann', () => {
  // Dorfrand oben: y = 120 kann nie in die Mitte, ist aber bei scroll 0 so nah wie möglich
  assert.deepEqual(hinweisLage([{ id: 'ruth', y: 120 }], { ...sicht, scroll: 0 }).mitte, ['ruth']);
  const l = hinweisLage([{ id: 'ruth', y: 120 }], { ...sicht, scroll: 400 });
  assert.equal(l.oben.id, 'ruth');
  assert.equal(l.oben.scroll, 0);
  // unten am Ende der Welt (max = 3000)
  assert.deepEqual(hinweisLage([{ id: 'karren', y: 3550 }], { ...sicht, scroll: 3000 }).mitte, ['karren']);
  // ungültige Ziele werden übersprungen
  assert.deepEqual(hinweisLage([{ id: 'x', y: NaN }, null], sicht), { mitte: [], oben: null, unten: null });
});

test('Werte, Texte und Bild sind eingetragen (Pfeil-Bild aus Canva, kein Platzhalter)', () => {
  assert.ok(HINWEIS_PFEIL.mitteAnteil > 0 && HINWEIS_PFEIL.mitteAnteil < 1);
  assert.ok(HINWEIS_PFEIL.groesse > 0 && HINWEIS_PFEIL.pulsMs > 0 && HINWEIS_PFEIL.wippenMs > 0);
  assert.equal(ASSETS.symbole.hinweisPfeil, 'assets/ui/pfeil.webp');
  assert.ok(TEXTE.welt.hinweisPfeilOben && TEXTE.welt.hinweisPfeilUnten);
  const css = elementeCss();
  assert.ok(css.includes('0.33.0 Hinweis-Pfeil') && /prefers-reduced-motion[^}]*hinweis-pfeil/.test(css));
});
