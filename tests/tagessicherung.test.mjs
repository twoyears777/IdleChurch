// Tests für die Tagessicherungen (ab 0.54.0, Stabilitäts-Update): js/logik/speicher.js → speichern, js/logik/rettung.js.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { speichern, laden, tagVon } from '../js/logik/speicher.js';
import { standKopien, bessereKopien, kopieWiederherstellen } from '../js/logik/rettung.js';
import { MINISTRIES } from '../js/inhalte/ministries/index.js';
import { REGELN } from '../js/inhalte/regeln.js';

function speicher(grenze = Infinity) {
  const daten = {};
  return { getItem: (k) => (k in daten ? daten[k] : null), removeItem: (k) => { delete daten[k]; }, daten,
    setItem: (k, v) => { if (k === 'idlechurch_tage' && String(v).length > grenze) throw new Error('voll'); daten[k] = String(v); } };
}
const TAG = 86400000;
const START = new Date(2026, 11, 6, 12).getTime();
const tage = (sp) => JSON.parse(sp.daten.idlechurch_tage || '[]');

test('Tagessicherung: eine je Kalendertag, nicht bei jedem Speichern', () => {
  const sp = speicher();
  const z = laden(MINISTRIES, sp);
  speichern(z, START, sp); speichern(z, START + 5000, sp); speichern(z, START + 3600000, sp);
  assert.deepEqual(tage(sp).map((t) => t.tag), [tagVon(START)]);
  z.dauerhaft.segen = 7;
  speichern(z, START + TAG, sp);
  assert.deepEqual(tage(sp).map((t) => t.tag), [tagVon(START), tagVon(START + TAG)]);
  assert.equal(tage(sp)[0].dauerhaft.segen, 0); // Stand von gestern bleibt, wie er war
  assert.equal(tage(sp)[1].dauerhaft.segen, 7);
});

test('Tagessicherung: nach Neustart am selben Tag keine zweite; höchstens REGELN.tagesSicherungen', () => {
  const sp = speicher();
  const z = laden(MINISTRIES, sp);
  speichern(z, START, sp);
  const sp2 = speicher(); Object.assign(sp2.daten, sp.daten); // „Neustart“: gleicher Inhalt, neuer Speicher
  const z2 = laden(MINISTRIES, sp2);
  speichern(z2, START + 60000, sp2);
  assert.equal(tage(sp2).length, 1);
  for (let i = 1; i <= REGELN.tagesSicherungen + 3; i++) speichern(z2, START + i * TAG, sp2);
  assert.equal(tage(sp2).length, REGELN.tagesSicherungen);
  assert.equal(tage(sp2).at(-1).tag, tagVon(START + (REGELN.tagesSicherungen + 3) * TAG));
});

test('Tagessicherung: Kopie mit mehr Prestige wird nicht verdrängt und lässt sich zurückholen', () => {
  const sp = speicher();
  const z = laden(MINISTRIES, sp);
  z.dauerhaft.prestige = 12;
  speichern(z, START, sp);
  z.dauerhaft.prestige = 0; // Stand ging verloren (z. B. falsch übernommen)
  for (let i = 1; i <= REGELN.tagesSicherungen + 4; i++) speichern(z, START + i * TAG, sp);
  assert.equal(tage(sp).length, REGELN.tagesSicherungen);
  assert.equal(tage(sp)[0].dauerhaft.prestige, 12);
  const besser = bessereKopien(sp);
  assert.deepEqual(besser.map((k) => k.key), [`idlechurch_tage#${tagVon(START)}`]);
  assert.equal(kopieWiederherstellen(besser[0], sp), true);
  assert.equal(laden(MINISTRIES, sp).dauerhaft.prestige, 12);
});

test('Tagessicherung: Speicher voll → ältere Tage weichen, Spielstand wird trotzdem gespeichert; kaputte Liste stört nicht', () => {
  const sp = speicher();
  const z = laden(MINISTRIES, sp);
  speichern(z, START, sp);
  const eine = sp.daten.idlechurch_tage.length;
  const eng = speicher(eine * 2 + 10); Object.assign(eng.daten, sp.daten);
  const z2 = laden(MINISTRIES, eng);
  for (let i = 1; i <= 4; i++) assert.equal(speichern(z2, START + i * TAG, eng), true);
  assert.equal(tage(eng).length, 2);
  assert.equal(tage(eng).at(-1).tag, tagVon(START + 4 * TAG));
  const kaputt = speicher(); kaputt.daten.idlechurch_tage = '{"x":1';
  const z3 = laden(MINISTRIES, kaputt);
  assert.equal(speichern(z3, START, kaputt), true);
  assert.equal(tage(kaputt).length, 1);
  assert.equal(standKopien(kaputt).filter((k) => k.key.startsWith('idlechurch_tage#')).length, 1);
});

test('Dauerspeicher: fragt nur, wenn nötig, und wirft nie', async () => {
  const { dauerspeicherAnfragen } = await import('../js/system/dauerspeicher.js');
  assert.equal(await dauerspeicherAnfragen(undefined), false);
  assert.equal(await dauerspeicherAnfragen({}), false);
  let gefragt = 0;
  assert.equal(await dauerspeicherAnfragen({ storage: { persisted: async () => true, persist: async () => { gefragt++; return true; } } }), true);
  assert.equal(gefragt, 0);
  assert.equal(await dauerspeicherAnfragen({ storage: { persisted: async () => false, persist: async () => { gefragt++; return true; } } }), true);
  assert.equal(gefragt, 1);
  assert.equal(await dauerspeicherAnfragen({ storage: { persist: () => Promise.reject(new Error('nein')) } }), false);
  assert.equal(await dauerspeicherAnfragen({ get storage() { throw new Error('gesperrt'); } }), false);
});

test('Event-Stand: kaputter Eintrag → Sicherungskopie; gelöschtes Event bleibt gelöscht', async () => {
  const { eventLaden, eventSpeichern, eventLoeschen, eventMinistries, neuerEventStand, KOPIE_PRAEFIX, SPEICHER_PRAEFIX } = await import('../js/logik/eventlauf.js');
  const { EVENTS } = await import('../js/inhalte/events/index.js');
  const E = EVENTS[0]; const EM = eventMinistries(E);
  const jetzt = Date.parse(E.start) + 3600000;
  const sp = speicher();
  const s = neuerEventStand(E, EM, jetzt);
  s.event.gesammelt = 4321;
  assert.equal(eventSpeichern(E, s, sp, jetzt), true);
  assert.ok(sp.daten[KOPIE_PRAEFIX + E.id]);
  s.event.gesammelt = 5000;
  eventSpeichern(E, s, sp, jetzt + 5000); // Kopie höchstens alle 60 s
  assert.equal(JSON.parse(sp.daten[KOPIE_PRAEFIX + E.id]).event.gesammelt, 4321);
  eventSpeichern(E, s, sp, jetzt + 61000);
  assert.equal(JSON.parse(sp.daten[KOPIE_PRAEFIX + E.id]).event.gesammelt, 5000);
  sp.daten[SPEICHER_PRAEFIX + E.id] = '{"event":{"gesam'; // beim Schreiben abgebrochen
  assert.equal(eventLaden(E, EM, sp, jetzt + 62000).event.gesammelt, 5000);
  eventLoeschen(E.id, sp);
  assert.equal(sp.daten[KOPIE_PRAEFIX + E.id], undefined);
  assert.equal(eventLaden(E, EM, sp, jetzt + 63000).event.gesammelt, 0);
});
