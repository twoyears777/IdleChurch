// Test: 0.91.0 – Event-Kalender (Server-Events, Belohnungen aus dem Panel) und Update-Meldung (Text in Absätze/Liste)
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { serverEventsSetzen } from '../js/logik/serverevents.js';
import { eventZeitenSetzen } from '../js/logik/eventzeiten.js';
import { belohnungenFehler, belohnungenSauber } from '../js/logik/eventbelohnungen.js';
import { updateTextTeilen } from '../js/logik/updatemeldung.js';
import { EVENTS, aufloesen } from '../js/inhalte/events/index.js';
import { staffelFuer } from '../js/logik/events.js';
import { eventAusVorlage, neueEventId, startAmTag, eventVerschieben, eventDauerAendern, zeitenDaten, ziehbar, spurenVerteilen, kalenderBereich,
  updateMeldungPruefen, vorlagenVon, familie, TAG } from '../admin/js/logik.js';

const B = [{ bis: 1, segen: 500, karten: { mose: 2 } }, { bis: 10, segen: 200, ultra: 1 }, { bis: null, segen: 50 }];
const neu = { id: 'rave-2027-03-05', vorlage: 'rave-2026', start: '2027-03-05T18:00:00+01:00', ende: '2027-03-07T18:00:00+01:00',
  ranglisteEnde: '2027-03-07T18:00:00+01:00', belohnungBis: '2027-03-14T18:00:00+01:00', testStart: null, ankuendigungAb: null, belohnungen: B };

test('Belohnungen prüfen: gültige Staffeln, Fehler bei Reihenfolge, Grenzen, unbekannten Karten', () => {
  assert.equal(belohnungenFehler(B), '');
  assert.match(belohnungenFehler([]), /Staffeln/);
  assert.match(belohnungenFehler([{ bis: null, segen: 1 }, { bis: 3, segen: 1 }]), /letzte/);
  assert.match(belohnungenFehler([{ bis: 5, segen: 1 }, { bis: 3, segen: 1 }]), /größer/);
  assert.match(belohnungenFehler([{ bis: null, segen: -1 }]), /Segen/);
  assert.match(belohnungenFehler([{ bis: null, segen: 1, gold: 3 }]), /unbekannt/);
  assert.match(belohnungenFehler([{ bis: null, karten: { gibtsnicht: 1 } }], (id) => id === 'mose'), /gibt es nicht/);
  assert.deepEqual(belohnungenSauber([{ bis: null, segen: 5, karten: { mose: 0 } }]), [{ bis: null, segen: 5, ultra: 0, episch: 0, je: 0 }]);
});

test('Server-Events: neues Event aus Vorlage wird angehängt, Aus/leer entfernt es wieder', () => {
  const liste = EVENTS.map((e) => ({ ...e }));
  const anzahl = liste.length;
  assert.deepEqual(serverEventsSetzen([neu], true, liste), ['rave-2027-03-05']);
  assert.equal(liste.length, anzahl + 1);
  const e = liste.find((x) => x.id === 'rave-2027-03-05');
  const vorlage = aufloesen({ id: 'x', vorlage: 'rave-2026', start: neu.start, ende: neu.ende, ranglisteEnde: neu.ranglisteEnde, belohnungBis: neu.belohnungBis });
  assert.equal(e.texteVon, vorlage.texteVon);
  assert.equal(e.start, neu.start);
  assert.equal(e.kalender, true);
  assert.equal(staffelFuer(e, 1).segen, 500);
  assert.equal(staffelFuer(e, 99).segen, 50);
  assert.equal('testStart' in e, false);
  serverEventsSetzen([neu], false, liste);
  assert.equal(liste.length, anzahl);
  serverEventsSetzen([neu], true, liste);
  serverEventsSetzen(null, true, liste);
  assert.equal(liste.length, anzahl);
});

test('Server-Events: Belohnungen für Code-Events, ungültige Einträge und fehlende Vorlagen werden ignoriert', () => {
  const liste = EVENTS.map((e) => ({ ...e }));
  const rave = liste.find((x) => x.id === 'rave-2026');
  const alt = rave.belohnungen;
  assert.deepEqual(serverEventsSetzen([{ id: 'rave-2026', vorlage: null, belohnungen: B }], true, liste), ['rave-2026']);
  assert.equal(rave.belohnungen, B);
  serverEventsSetzen([], true, liste);
  assert.equal(rave.belohnungen, alt);
  assert.deepEqual(serverEventsSetzen([
    { ...neu, id: 'Böse id' }, { ...neu, id: 'a-1', vorlage: 'gibtsnicht-2026' }, { ...neu, id: 'a-2', start: 'quatsch' },
    { ...neu, id: 'a-3', belohnungen: [{ bis: null, segen: -5 }] },
  ], true, liste), ['a-3']);
  assert.deepEqual(liste.find((x) => x.id === 'a-3').belohnungen, alt); // ungültig → Vorlage
  serverEventsSetzen([], false, liste);
});

test('Server-Events: Event-Zeiten aus dem Panel lassen Kalender-Events in Ruhe', () => {
  const liste = EVENTS.map((e) => ({ ...e }));
  serverEventsSetzen([neu], true, liste);
  eventZeitenSetzen({ 'rave-2027-03-05': { start: '2030-01-01T00:00:00Z', ende: '2030-01-02T00:00:00Z', ranglisteEnde: '2030-01-02T00:00:00Z', belohnungBis: '2030-01-03T00:00:00Z' } }, true, liste);
  assert.equal(liste.find((x) => x.id === 'rave-2027-03-05').start, neu.start);
  eventZeitenSetzen(null, false, liste);
  serverEventsSetzen([], false, liste);
});

test('Update-Meldung: Zeilen mit „-“ werden Liste, Rest Absätze', () => {
  assert.deepEqual(updateTextTeilen('Neu im Spiel:\n- Kalender\n• Schöne Meldung\n\nViel Spaß\nbeim Spielen'), [
    { art: 'absatz', text: 'Neu im Spiel:' }, { art: 'liste', punkte: ['Kalender', 'Schöne Meldung'] }, { art: 'absatz', text: 'Viel Spaß beim Spielen' }]);
  assert.deepEqual(updateTextTeilen('A\n\nB'), [{ art: 'absatz', text: 'A' }, { art: 'absatz', text: 'B' }]);
  assert.deepEqual(updateTextTeilen(null), []);
  assert.equal(updateMeldungPruefen({ titel: 'Hallo', text: 'x' }), '');
  assert.match(updateMeldungPruefen({ titel: '', text: 'x' }), /Titel/);
  assert.match(updateMeldungPruefen({ titel: 'x', text: 'y'.repeat(601) }), /Text/);
});

test('Kalender-Logik: neues Event aus Vorlage (Dauer, Rangliste, Belohnung +7 Tage, id)', () => {
  const v = EVENTS.find((e) => e.id === 'rave-2026');
  const start = startAmTag('2027-03-05', v.start);
  assert.equal(start, '2027-03-05T18:00:00+01:00');
  const d = eventAusVorlage(v, start, ['rave-2027-03-05']);
  assert.equal(d.event, 'rave-2027-03-05-2');
  assert.equal(d.vorlage, 'rave-2026');
  assert.equal(Date.parse(d.ende) - Date.parse(d.start), Date.parse(v.ende) - Date.parse(v.start));
  assert.equal(Date.parse(d.belohnung_bis) - Date.parse(d.ende), 7 * TAG);
  assert.deepEqual(d.belohnungen, v.belohnungen);
  assert.notEqual(d.belohnungen, v.belohnungen); // Kopie
  assert.equal(neueEventId('weihnachten-2026', '2027-12-01T00:00:00+01:00'), 'weihnachten-2027-12-01');
  assert.ok(vorlagenVon(EVENTS).every((e) => !e.vorlage));
  assert.equal(familie({ id: 'x-1', vorlage: 'kritzel-2026' }), 'kritzel');
});

test('Kalender-Logik: verschieben, Ende ändern, ziehbar, Spuren, Bereich', () => {
  const e = { id: 'a', start: '2027-03-05T17:00:00.000Z', ende: '2027-03-07T17:00:00.000Z', rangliste_ende: '2027-03-07T17:00:00.000Z',
    belohnung_bis: '2027-03-14T17:00:00.000Z', test_start: null, ankuendigung_ab: '2027-03-04T17:00:00.000Z' };
  const v = eventVerschieben(e, TAG);
  assert.equal(v.start, '2027-03-06T17:00:00.000Z');
  assert.equal(v.ankuendigung_ab, '2027-03-05T17:00:00.000Z');
  assert.equal(v.test_start, null);
  const d = zeitenDaten(v);
  assert.equal(d.event, 'a');
  assert.equal(d.start, '2027-03-06T18:00:00+01:00');
  assert.equal(d.test_start, '');
  const k = eventDauerAendern(e, Date.parse(e.ende) - TAG);
  assert.equal(k.ende, '2027-03-06T17:00:00.000Z');
  assert.equal(k.rangliste_ende, k.ende);
  assert.equal(Date.parse(eventDauerAendern(e, 0).ende), Date.parse(e.start) + 3600000); // mindestens 1 Stunde
  assert.equal(ziehbar(e, Date.parse('2027-03-01T00:00:00Z')), 'ganz');
  assert.equal(ziehbar(e, Date.parse('2027-03-06T00:00:00Z')), 'ende');
  assert.equal(ziehbar(e, Date.parse('2027-03-09T00:00:00Z')), '');
  const s = spurenVerteilen([e, { ...e, id: 'b' }, { ...e, id: 'c', start: '2027-04-01T00:00:00Z', ende: '2027-04-02T00:00:00Z', belohnung_bis: '2027-04-03T00:00:00Z' }]);
  assert.deepEqual([s.get('a'), s.get('b'), s.get('c')], [0, 1, 0]);
  const jetzt = Date.parse('2027-03-01T12:00:00Z');
  const r = kalenderBereich([e], jetzt);
  assert.ok(r.von < jetzt && r.bis >= jetzt + 56 * TAG - TAG);
});
