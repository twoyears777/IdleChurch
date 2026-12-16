// Tests für 1.5.2 (Prüfung 16.12.2026): Fehler aus der Vollprüfung. Ausführen: npm test
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { MINISTRIES } from '../js/inhalte/ministries/index.js';
import { PLAETZE } from '../js/inhalte/plaetze.js';
import { mitarbeiterFuer } from '../js/inhalte/mitarbeiter/index.js';
import { REGELN } from '../js/inhalte/regeln.js';
import { PAESSE, AKTUELLER_PASS } from '../js/inhalte/pass.js';
import { ergaenzen, neuDauerhaft, neuerLauf, startMitarbeiter, speichern } from '../js/logik/speicher.js';
import { schalterSetzen } from '../js/logik/schalter.js';
import { schalterCharaktereAnwenden } from '../js/logik/dreieinigkeit.js';
import { aktiveMinistries, verfuegbareMinistries } from '../js/logik/plaetze.js';
import { nachholen, schoepfungKostenSetzen } from '../js/logik/spiel.js';
import { schoepfungPruefen } from '../js/logik/jahwe.js';
import { charaktereLesen } from '../js/logik/charakterauswahl.js';
import { passSichern, aktiverPass } from '../js/logik/pass.js';
import { spielZufall } from '../js/logik/zufall.js';

const FEST = MINISTRIES.slice(0, PLAETZE.length).map((m) => m.id);
const neu = () => {
  const z = { lauf: neuerLauf(MINISTRIES, FEST), dauerhaft: neuDauerhaft(MINISTRIES) };
  ergaenzen(z.lauf, z.dauerhaft, MINISTRIES);
  startMitarbeiter(z.lauf, z.dauerhaft);
  return z;
};
const an = () => { schalterSetzen({ dreieinigkeit: true }); schalterCharaktereAnwenden(); };
const aus = () => { schalterSetzen(null); schalterCharaktereAnwenden(); };

test('Offline: 11 s bringen nicht weniger als 9 s (kein Sprung mehr an der 10-s-Grenze)', () => {
  const lauf = (sek) => {
    const z = neu();
    z.lauf.ministries[FEST[0]].automatisch = true;
    z.lauf.spenden = 0;
    return nachholen(z, aktiveMinistries(z), 1, 1 + sek * 1000).verdient;
  };
  const ab = REGELN.offlineAnteilAbSek;
  assert.ok(lauf(ab + 20) >= lauf(ab - 1), 'mehr Zeit = nie weniger Ertrag');
  assert.ok(lauf(3600) < lauf(ab) * 3600 / ab, 'lange Pause weiter mit Offline-Anteil');
});

test('Josuas gefallene Mauern bleiben beim Laden; ohne Wert kein Feld', () => {
  const z = neu();
  z.lauf.auswahl = { offen: true, gewuerfelt: 1, gestrichen: 0, gefallen: 2 };
  ergaenzen(z.lauf, z.dauerhaft, MINISTRIES);
  assert.equal(z.lauf.auswahl.gefallen, 2);
  const y = neu();
  assert.ok(!('gefallen' in y.lauf.auswahl));
});

test('Pass: abgeschlossener Pass lebt nicht wieder auf, wenn die Uhr zurücksteht', () => {
  const z = neu();
  const start = Date.parse('2026-01-01T12:00:00+01:00');
  passSichern(z, start, () => 0.5);
  const erster = PAESSE.find((p) => p.id === AKTUELLER_PASS);
  assert.equal(aktiverPass(z, start + 1000)?.pass.id, erster.id);
  passSichern(z, start + 400 * 86400e3, () => 0.5); // weit nach dem Ende: fertig
  assert.equal(z.dauerhaft.paesse[erster.id].fertig, true);
  assert.notEqual(aktiverPass(z, start + 1000)?.pass.id, erster.id, 'Uhr zurück: der alte Pass bleibt zu');
});

test('Charaktere des Durchlaufs: Jahwe/Geist bleiben beim Lesen, auch wenn der Schalter (noch) aus ist', () => {
  aus();
  assert.deepEqual(charaktereLesen(['jahwe', 'geist', 'gibtsnicht', 'jahwe']), ['jahwe', 'geist']);
  assert.equal(charaktereLesen(null), null);
});

test('Jahwes Ministry: Kostenfaktor wie ein Platz; ohne gespeicherten Wert Faktor 1; bleibt beim Laden', () => {
  an();
  const z = neu();
  z.dauerhaft.prestige = 5;
  z.dauerhaft.mitarbeiter.jahwe = { level: 1, anzahl: 0 };
  const id = schoepfungPruefen(z, verfuegbareMinistries(MINISTRIES, z.dauerhaft), () => 0, MINISTRIES);
  assert.ok(id);
  const ohne = aktiveMinistries(z).at(-1).basisKosten;
  z.dauerhaft.mitarbeiter[mitarbeiterFuer(id).id] = { level: 8, anzahl: 0 }; // starker Mitarbeiter des Ministrys
  const f = schoepfungKostenSetzen(z, MINISTRIES);
  assert.ok(f > 1, 'starker Mitarbeiter → teurer');
  const mit = aktiveMinistries(z).at(-1);
  assert.ok(mit.schoepfung);
  assert.ok(Math.abs(mit.basisKosten / ohne - f) < 1e-9);
  ergaenzen(z.lauf, z.dauerhaft, MINISTRIES);
  assert.equal(z.lauf.schoepfungKosten, f);
  z.dauerhaft.prestige = 0;
  assert.equal(schoepfungKostenSetzen(z, MINISTRIES), 1, 'erster Durchlauf: Kosten 1');
  aus();
});

test('Zufall: neuer Spielstand bekommt eine eigene Saat, alter Stand ohne Saat weiter aus dem Stand', () => {
  const saat = () => { const z = { dauerhaft: { prestige: 0, mitarbeiter: {} } }; spielZufall(z); return z.dauerhaft.zufallSaat; };
  const saaten = new Set(Array.from({ length: 20 }, saat));
  assert.ok(saaten.size > 15);
  const alt = () => { const z = { dauerhaft: { prestige: 3, mitarbeiter: { mose: { level: 2, anzahl: 1 } } } }; spielZufall(z); return z.dauerhaft.zufallSaat; };
  assert.equal(alt(), alt());
});

test('Sicherungskopie auch, wenn der Zeitstempel in der Zukunft steht (Uhr war vorgestellt)', () => {
  const daten = new Map();
  const s = { getItem: (k) => (daten.has(k) ? daten.get(k) : null), setItem: (k, v) => daten.set(k, String(v)), removeItem: (k) => daten.delete(k) };
  const z = neu();
  z.zuletzt = 50_000_000; // Stempel aus der Zukunft
  speichern(z, 10_000_000, s);
  z.dauerhaft.segen = 7;
  speichern(z, 10_000_000 + REGELN.sicherungAlleSek * 1000, s);
  assert.equal(JSON.parse(s.getItem('idlechurch_sicherung')).dauerhaft.segen, 7);
});
