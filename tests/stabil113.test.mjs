// Tests zum Stabilitäts-Check 1.13.0. Ausführen: npm test
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { belohnungVersuchMerken, belohnungAntwort } from '../js/logik/eventlauf.js';
import { wocheVersuchMerken, wocheAntwort } from '../js/logik/koopwoche.js';
import { koopVersuchMerken, koopBelohnungAntwort, koopVersuchOffen, koopVersuchLoeschen, koopBelohntErgaenzen } from '../js/logik/koopbelohnung.js';
import { syncFaellig, SYNC_ALLE_MS } from '../js/logik/konto.js';
import { nacheinander, bildSchleife } from '../js/system/schleife.js';

const haupt = () => ({ lauf: {}, dauerhaft: {} });
const event = { id: 'test-2026' };

test('1.13.0: Event-Belohnung – „abgeholt“ beim ersten Versuch wird nur markiert (zweites Gerät bekommt nichts doppelt)', () => {
  const z = haupt();
  const versucht = belohnungVersuchMerken(z, event);
  assert.equal(versucht, false);
  assert.equal(belohnungAntwort(z, event, { fehler: 'abgeholt' }, versucht), 'markieren');
  assert.equal(belohnungAntwort(z, event, { ok: true }, versucht), 'geben');
});

test('1.13.0: Event-Belohnung – Versuch von früher (Antwort verloren) + „abgeholt“ → gutschreiben', () => {
  const z = haupt();
  belohnungVersuchMerken(z, event);
  const versucht = belohnungVersuchMerken(z, event);
  assert.equal(versucht, true);
  assert.equal(belohnungAntwort(z, event, { fehler: 'abgeholt' }, versucht), 'geben');
  assert.equal(belohnungAntwort(z, event, null, versucht), 'fehler');
});

test('1.13.0: Koop-Woche – gleicher Schutz', () => {
  const z = haupt();
  const erst = wocheVersuchMerken(z, '2026-51');
  assert.equal(wocheAntwort(z, '2026-51', { fehler: 'abgeholt' }, erst), 'markieren');
  const dann = wocheVersuchMerken(z, '2026-51');
  assert.equal(wocheAntwort(z, '2026-51', { fehler: 'abgeholt' }, dann), 'geben');
});

test('1.13.0: Koop-Sieg – verlorene Antwort wird nachgeholt, fremdes „schon“ gibt nichts', () => {
  const z = haupt();
  assert.equal(koopBelohnungAntwort({ schon: true }, koopVersuchMerken(z, 7)), 'nichts');
  assert.deepEqual(koopVersuchOffen(z), [7]);
  assert.equal(koopBelohnungAntwort({ schon: true }, koopVersuchMerken(z, 7)), 'geben');
  assert.equal(koopBelohnungAntwort({ ok: true }, false), 'geben');
  assert.equal(koopBelohnungAntwort({ fehler: 'status' }, true), 'fehler');
  z.dauerhaft.koopBelohnt = [7];
  assert.deepEqual(koopVersuchOffen(z), []);
  koopVersuchLoeschen(z, 7);
  assert.deepEqual(z.dauerhaft.koopBelohntVersuch, []);
  const d = { koopBelohntVersuch: ['3', 'x', -1] };
  koopBelohntErgaenzen(d);
  assert.deepEqual(d.koopBelohntVersuch, [3]);
  assert.deepEqual(d.koopBelohnt, []);
});

test('1.13.0: Hochladen ist fällig, wenn die letzte Zeit in der Zukunft liegt (Uhr zurückgestellt)', () => {
  assert.equal(syncFaellig({ geaendert: true, jetzt: 1000, zuletzt: 1000 + 10 * SYNC_ALLE_MS }), true);
  assert.equal(syncFaellig({ geaendert: true, jetzt: 1000, zuletzt: 999 }), false);
  assert.equal(syncFaellig({ geaendert: false, jetzt: 1000, zuletzt: 99999999 }), false);
});

test('1.13.0: nacheinander – ein Fehler hält die übrigen Schritte nicht auf, wird aber weitergereicht', () => {
  const lief = [];
  assert.throws(() => nacheinander([() => lief.push(1), () => { throw new Error('kaputt'); }, () => lief.push(3)]), /kaputt/);
  assert.deepEqual(lief, [1, 3]);
  nacheinander([() => lief.push(4)]);
});

test('1.13.0: Spielschleife meldet auch Fehler, die nur jedes n-te Bild auftreten', () => {
  const alt = { raf: globalThis.requestAnimationFrame, err: console.error };
  let naechstes = null;
  globalThis.requestAnimationFrame = (fn) => { naechstes = fn; };
  console.error = () => {};
  try {
    let bild = 0;
    let hinweise = 0;
    bildSchleife(() => { if (++bild % 10 === 0) throw new Error('alle 10 Bilder'); }, { hinweisAb: 5, beiHaenger: () => { hinweise++; } });
    for (let i = 1; i <= 200; i++) naechstes(i * 16);
    assert.equal(hinweise, 1, 'genau ein Hinweis');
  } finally { globalThis.requestAnimationFrame = alt.raf; console.error = alt.err; }
});
