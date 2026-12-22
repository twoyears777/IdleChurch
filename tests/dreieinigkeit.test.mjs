// Tests für 1.0.0 (Wunsch Lukas 14.12.2026): Jahwe („Es werde …“), Heiliger Geist („Pfingstfeuer“), Mini-Event
// „Die Dreieinigkeit“, Nacht-/Dämmerungsvögel auf Event-Maps, alles hinter Schalter 'dreieinigkeit'. Ausführen: npm test
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { MINISTRIES } from '../js/inhalte/ministries/index.js';
import { PLAETZE } from '../js/inhalte/plaetze.js';
import { BESONDERE, ALLE_CHARAKTERE, charakterFuer } from '../js/inhalte/mitarbeiter/index.js';
import { TEXTE } from '../js/inhalte/texte.js';
import { SCHALTER } from '../js/inhalte/schalter.js';
import { VOEGEL } from '../js/inhalte/voegel.js';
import { ergaenzen, neuDauerhaft, neuerLauf, startMitarbeiter } from '../js/logik/speicher.js';
import { schalterSetzen } from '../js/logik/schalter.js';
import { imTopf } from '../js/logik/events.js';
import { aktiveMinistries, verfuegbareMinistries } from '../js/logik/plaetze.js';
import { prestigeFortschritt, dauer, ertrag } from '../js/logik/spiel.js';
import { legendaereKarte } from '../js/logik/karten.js';
import { schoepfungPruefen, schoepfungAktiv, schoepfungFaktor, jahweLevel } from '../js/logik/jahwe.js';
import { geistStatus, geistWerte, pfingstfeuerStarten, flammeAntippen, flammeMs, feuerZuruecksetzen } from '../js/logik/geist.js';
import {
  schalterCharaktereAnwenden, dreieinigkeitPruefen, dreieinigkeitStand, fehlendeLegendaere, alleDreiDa, dreieinigkeitGeschafft,
} from '../js/logik/dreieinigkeit.js';
import { verfuegbareArten } from '../js/logik/voegel.js';

const FEST = MINISTRIES.slice(0, PLAETZE.length).map((m) => m.id);
const neu = () => {
  const z = { lauf: neuerLauf(MINISTRIES, FEST), dauerhaft: neuDauerhaft(MINISTRIES) };
  ergaenzen(z.lauf, z.dauerhaft, MINISTRIES);
  startMitarbeiter(z.lauf, z.dauerhaft);
  return z;
};
const an = () => { schalterSetzen({ dreieinigkeit: true }); schalterCharaktereAnwenden(); };
const aus = () => { schalterSetzen(null); schalterCharaktereAnwenden(); };
const VOR_ENDE = Date.parse('2026-12-20T12:00:00+01:00');

test('Inhalte: beide legendär, hinter Schalter (Voreinstellung aus), Texte da', () => {
  for (const id of ['jahwe', 'geist']) {
    const c = charakterFuer(id);
    assert.equal(c.seltenheit, 'legendaer');
    assert.equal(c.schalter, 'dreieinigkeit');
    assert.ok(TEXTE.faehigkeiten[id]);
  }
  assert.equal(SCHALTER.voreinstellung.dreieinigkeit, false);
  assert.equal(TEXTE.neuigkeitenMeldung.schalter, 'dreieinigkeit');
  assert.equal(TEXTE.neuigkeitenMeldung.titel, 'Version 1.0 - Es werde Licht.'); // Lukas, wörtlich
});

test('Schalter aus: Jahwe/Geist weder in den Listen noch im Topf; an: wieder da', () => {
  aus();
  assert.ok(!BESONDERE.some((c) => c.id === 'jahwe') && !ALLE_CHARAKTERE.some((c) => c.id === 'geist'));
  assert.equal(imTopf(charakterFuer('jesus')), true);
  an();
  assert.ok(BESONDERE.some((c) => c.id === 'jahwe') && ALLE_CHARAKTERE.some((c) => c.id === 'geist'));
  assert.equal(imTopf(charakterFuer('geist')), true);
  assert.equal(schalterCharaktereAnwenden(), false, 'zweites Anwenden ändert nichts');
  schalterSetzen(null);
  assert.equal(imTopf(BESONDERE.find((c) => c.id === 'geist')), false);
  aus();
});

test('Jahwe: erschafft ein 8. Ministry außerhalb der Plätze, zählt nicht fürs Prestige, bleibt beim Laden erhalten', () => {
  an();
  const z = neu();
  assert.equal(schoepfungPruefen(z, verfuegbareMinistries(MINISTRIES, z.dauerhaft), () => 0), null, 'ohne Jahwe nichts');
  z.dauerhaft.mitarbeiter.jahwe = { level: 1, anzahl: 0 };
  assert.equal(jahweLevel(z), 1);
  const id = schoepfungPruefen(z, verfuegbareMinistries(MINISTRIES, z.dauerhaft), () => 0);
  assert.ok(id && !z.lauf.plaetze.includes(id));
  assert.equal(schoepfungPruefen(z, verfuegbareMinistries(MINISTRIES, z.dauerhaft), () => 0), null, 'nur eins je Lauf');
  assert.ok(schoepfungAktiv(z));
  const liste = aktiveMinistries(z);
  assert.equal(liste.length, PLAETZE.length + 1);
  const s = liste.at(-1);
  assert.equal(s.id, id);
  assert.ok(s.schoepfung);
  assert.ok(schoepfungFaktor(30) > schoepfungFaktor(1));
  assert.deepEqual(prestigeFortschritt(z, liste), prestigeFortschritt(z, liste.slice(0, -1)));
  ergaenzen(z.lauf, z.dauerhaft, MINISTRIES);
  assert.equal(z.lauf.schoepfung, id);
  z.lauf.charaktere = ['jesus']; // Jahwe nicht im Durchlauf → kein 8. Ministry
  assert.equal(aktiveMinistries(z).length, PLAETZE.length);
  aus();
});

test('Heiliger Geist: Kette mit immer kürzeren Flammen, Treffer bringen Ertrag, dann Abklingzeit', () => {
  an(); feuerZuruecksetzen();
  const z = neu();
  const ms = aktiveMinistries(z);
  for (const m of ms.slice(0, 3)) z.lauf.ministries[m.id].stufe = 1;
  assert.equal(geistStatus(z, 0).phase, 'fehlt');
  z.dauerhaft.mitarbeiter.geist = { level: 1, anzahl: 0 };
  const w = geistWerte(1);
  let t = 1e6;
  let f = pfingstfeuerStarten(z, ms, t, () => 0);
  assert.ok(f && f.nr === 1 && f.max === w.treffer);
  assert.equal(geistStatus(z, t).phase, 'brennt');
  assert.equal(flammeAntippen(z, ms, 'falsch', t, () => 0), null);
  for (let i = 2; i <= w.treffer; i++) {
    const vorher = f, spenden = z.lauf.spenden, dauerVorher = f.bis - t;
    t += 10;
    const r = flammeAntippen(z, ms, f.id, t, () => 0);
    f = r.flamme;
    assert.equal(f.nr, i);
    assert.notEqual(f.id, vorher.id);
    assert.ok(f.bis - t < dauerVorher, 'jede Flamme brennt kürzer');
    assert.ok(r.betrag > 0 && z.lauf.spenden > spenden);
  }
  const letzte = flammeAntippen(z, ms, f.id, t + 10, () => 0);
  assert.ok(letzte.betrag > 0 && letzte.flamme === null, 'auch der letzte Treffer zahlt, dann Schluss');
  assert.equal(geistStatus(z, t + 3000).phase, 'abklingen');
  assert.equal(pfingstfeuerStarten(z, ms, t + 3000, () => 0), null);
  // erloschen ohne Antippen: Kette vorbei, kein Ertrag
  t += w.abklingSek * 1000 + 1;
  assert.equal(geistStatus(z, t).phase, 'bereit');
  f = pfingstfeuerStarten(z, ms, t, () => 0);
  const spenden = z.lauf.spenden;
  assert.equal(flammeAntippen(z, ms, f.id, f.bis + 1, () => 0), null);
  assert.equal(z.lauf.spenden, spenden);
  aus();
});

test('Heiliger Geist: Werte je Level (Lv. 1/10/30) steigen gleichmäßig', () => {
  assert.deepEqual([1, 10, 30].map((l) => geistWerte(l).treffer), [25, 40, 60]);
  assert.deepEqual([1, 10, 30].map((l) => geistWerte(l).ertragSek), [60, 78, 118]);
  assert.deepEqual([1, 10, 30].map((l) => geistWerte(l).abklingSek / 3600), [8, 5.75, 4.75]);
  for (let l = 2; l <= 30; l++) {
    const a = geistWerte(l - 1), b = geistWerte(l);
    assert.ok(b.treffer >= a.treffer && b.kuerzer < a.kuerzer && b.ertragSek > a.ertragSek && b.abklingSek < a.abklingSek);
    assert.ok(flammeMs(b, 10) > flammeMs(a, 10));
  }
});

test('Heiliger Geist: nicht automatisierte Ministries zählen bei jedem Treffer voll, ihr Fortschritt bleibt', () => {
  an(); feuerZuruecksetzen();
  const z = neu();
  const ms = aktiveMinistries(z);
  const m = ms[0];
  z.lauf.ministries[m.id].stufe = 1;
  z.lauf.ministries[m.id].automatisch = false;
  z.dauerhaft.mitarbeiter.geist = { level: 1, anzahl: 0 };
  const soll = (ertrag(z, m) / dauer(z, m)) * geistWerte(1).ertragSek;
  const fortschritt = z.lauf.ministries[m.id].fortschritt;
  let f = pfingstfeuerStarten(z, ms, 1e6, () => 0);
  for (let i = 0; i < 3; i++) {
    const r = flammeAntippen(z, ms, f.id, 1e6 + i, () => 0);
    assert.ok(r.betrag >= soll && r.betrag <= soll * 1.5, `${r.betrag} statt ${soll}`); // ≥ wegen 67-Aufrundung
    assert.equal(r.flamme.id, m.id, 'nur ein Ministry gebaut: Flamme bleibt dort');
    f = r.flamme;
  }
  assert.equal(z.lauf.ministries[m.id].fortschritt, fortschritt);
  aus();
});

test('Mini-Event: alle drei → Belohnung (Profil-Hintergrund), sichere Legendäre = eine fehlende', () => {
  an();
  const z = neu();
  z.dauerhaft.mitarbeiter.jesus = { level: 1, anzahl: 0 };
  assert.deepEqual(dreieinigkeitStand(z).filter((s) => s.hat).map((s) => s.id), ['jesus']);
  assert.deepEqual(fehlendeLegendaere(z, VOR_ENDE), ['jahwe', 'geist']);
  for (let i = 0; i < 20; i++) assert.ok(['jahwe', 'geist'].includes(legendaereKarte(z, Math.random, fehlendeLegendaere(z, VOR_ENDE))));
  assert.equal(dreieinigkeitPruefen(z, VOR_ENDE), false);
  z.dauerhaft.mitarbeiter.jahwe = { level: 1, anzahl: 0 };
  z.dauerhaft.mitarbeiter.geist = { level: 1, anzahl: 0 };
  assert.ok(alleDreiDa(z));
  assert.equal(dreieinigkeitPruefen(z, Date.parse('2027-01-01T00:00:00+01:00')), false, 'nach dem Ende nicht mehr');
  assert.equal(dreieinigkeitPruefen(z, VOR_ENDE), true);
  assert.ok(dreieinigkeitGeschafft(z));
  assert.equal(dreieinigkeitPruefen(z, VOR_ENDE), false, 'nur einmal');
  assert.equal(fehlendeLegendaere(z, VOR_ENDE), null);
  aus();
  assert.equal(fehlendeLegendaere(z, VOR_ENDE), null, 'Schalter aus → keine Vorgabe');
});

test('Vögel: Nacht-/Dämmerungsvögel auf Event-Maps nur mit Schalter, Gewicht ×eventZeitFaktor', () => {
  const nacht = Date.parse('2026-12-14T23:30:00+01:00');
  const event = { id: 'x', start: '2026-12-01T00:00:00+01:00', ende: '2026-12-31T00:00:00+01:00' };
  schalterSetzen({ nachtvoegel: true, daemmerungsvoegel: true });
  assert.deepEqual(verfuegbareArten(nacht, VOEGEL.arten, event, nacht), []);
  schalterSetzen({ nachtvoegel: true, daemmerungsvoegel: true, dreieinigkeit: true });
  const arten = verfuegbareArten(nacht, VOEGEL.arten, event, nacht);
  assert.ok(arten.length > 0 && arten.every((a) => a.zeit === 'nacht'));
  const kauz = VOEGEL.arten.find((a) => a.id === 'waldkauz');
  assert.equal(arten.find((a) => a.id === 'waldkauz').gewicht, kauz.gewicht * VOEGEL.eventZeitFaktor);
  assert.equal(kauz.gewicht, 1.5, 'Original unverändert');
  schalterSetzen(null);
});
