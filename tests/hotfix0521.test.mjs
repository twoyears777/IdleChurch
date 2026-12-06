// Tests für Hotfix 0.52.1 (Meldung Till67: Login auf fremdem Handy hat den eigenen Spielstand überschrieben).
// - fremder Gerätestand wird beim Login nie angeboten/hochgeladen, sondern der Konto-Stand genommen
// - Konto-Stand mit weniger Prestige wird beim Abgleich nicht still übernommen (Frage)
// - eigener Stand aus idlechurch_vor_wolke wird zurückgeholt, wenn er mehr Prestige hat
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { wolkeEinrichten } from '../js/system/wolke.js';
import { kontoLaden, kontoSpeichern, beimLogin, besitzerLaden, besitzerSpeichern, standFremd } from '../js/logik/konto.js';
import { standUebernehmen, vorWolkeZurueckholen } from '../js/logik/speicher.js';

const TOKEN = 'c'.repeat(64);
const stand = (prestige, segen, zuletzt) => ({ lauf: { ministries: {} }, dauerhaft: { prestige, segen, karten: {}, mitarbeiter: {} }, zuletzt });
const EIGEN = stand(4, 300, 500);   // Tills Stand
const FREMD = stand(0, 45, 600);    // Stand der anderen Person

function speicher() {
  const daten = {};
  return { getItem: (k) => (k in daten ? daten[k] : null), setItem: (k, v) => { daten[k] = String(v); }, removeItem: (k) => { delete daten[k]; }, daten };
}
async function mitUmgebung(antworten, fn) {
  const alt = { fetch: globalThis.fetch, setInterval: globalThis.setInterval };
  const aufrufe = [];
  Object.defineProperty(globalThis, 'localStorage', { value: speicher(), configurable: true, writable: true });
  Object.defineProperty(globalThis, 'sessionStorage', { value: speicher(), configurable: true, writable: true });
  globalThis.setInterval = () => 0;
  globalThis.fetch = async (adresse, opt) => {
    const name = String(adresse).split('/').pop();
    aufrufe.push({ name, body: JSON.parse(opt.body) });
    const r = antworten[name];
    return { ok: true, status: 200, text: async () => (r == null ? '' : JSON.stringify(r)) };
  };
  try { await fn(aufrufe); } finally {
    globalThis.fetch = alt.fetch; globalThis.setInterval = alt.setInterval;
    delete globalThis.localStorage; delete globalThis.sessionStorage;
  }
}
function einrichten(lokal, konto = null) {
  if (konto) kontoSpeichern(konto);
  const protokoll = { uebernommen: [] };
  const w = wolkeEinrichten({ stand: () => lokal, uebernehmen: (s, gewaehlt) => protokoll.uebernommen.push({ s, gewaehlt }), neuZeichnen: () => {} });
  return { w, protokoll };
}
const warten = () => new Promise((r) => setImmediate(r));
const speichern = (a) => a.filter((x) => x.name === 'idlechurch_spielstand_speichern');

test('0.52.1: beimLogin – fremder Gerätestand → immer Konto-Stand übernehmen', () => {
  assert.equal(beimLogin(FREMD, EIGEN, true), 'uebernehmen');
  assert.equal(beimLogin(EIGEN, stand(9, 9, 1), true), 'uebernehmen');
  assert.equal(beimLogin(FREMD, null, true), 'hochladen', 'Konto ohne Stand: wie bisher');
  assert.equal(beimLogin(EIGEN, FREMD, false), 'fragen', 'eigener Stand: wie bisher');
});

test('0.52.1: Besitzer merken, Groß/Klein egal, unbekannt = nicht fremd', () => {
  const sp = speicher();
  assert.equal(standFremd('Till67', sp), false);
  besitzerSpeichern('Anna', sp);
  assert.equal(besitzerLaden(sp), 'anna');
  assert.equal(standFremd('ANNA', sp), false);
  assert.equal(standFremd('Till67', sp), true);
});

test('0.52.1: Login auf fremdem Handy → Konto-Stand übernommen, nichts hochgeladen, Besitzer = neues Konto', async () => {
  await mitUmgebung({
    idlechurch_anmelden: { token: TOKEN, benutzername: 'Till67' },
    idlechurch_spielstand_laden: { spielstand: EIGEN, stand_zeit: 500, benutzername: 'Till67' },
  }, async (aufrufe) => {
    besitzerSpeichern('Anna');
    const { w, protokoll } = einrichten(FREMD);
    await w.aktion('anmelden', { name: 'Till67', passwort: 'geheim123' });
    await warten();
    assert.equal(protokoll.uebernommen.length, 1);
    assert.deepEqual(protokoll.uebernommen[0].s, EIGEN);
    assert.equal(speichern(aufrufe).length, 0, 'fremder Stand darf nie ins Konto');
    assert.equal(w.ansicht.frage, null, 'keine Frage');
    assert.equal(besitzerLaden(), 'till67');
  });
});

test('0.52.1: Login mit gleichem Besitzer → Frage wie bisher; Antwort merkt den Besitzer', async () => {
  await mitUmgebung({
    idlechurch_anmelden: { token: TOKEN, benutzername: 'Till67' },
    idlechurch_spielstand_laden: { spielstand: FREMD, stand_zeit: 600, benutzername: 'Till67' },
    idlechurch_spielstand_speichern: { ok: true, stand_zeit: 700 },
  }, async (aufrufe) => {
    besitzerSpeichern('till67');
    const { w } = einrichten(EIGEN);
    await w.aktion('anmelden', { name: 'Till67', passwort: 'geheim123' });
    await warten();
    assert.ok(w.ansicht.frage, 'Frage offen');
    await w.aktion('behalten-lokal');
    assert.equal(speichern(aufrufe).length, 1);
    assert.deepEqual(speichern(aufrufe)[0].body.p_spielstand, EIGEN);
  });
});

test('0.52.1: Abgleich – Konto neuer, aber weniger Prestige → keine stille Übernahme, Frage, kein Hochladen', async () => {
  await mitUmgebung({
    idlechurch_spielstand_laden: { spielstand: FREMD, stand_zeit: 600, benutzername: 'Till67' },
  }, async (aufrufe) => {
    const { w, protokoll } = einrichten(EIGEN, { token: TOKEN, benutzername: 'Till67', wolkeZeit: 100, gesichert: 0, frage: false });
    await w.start(200);
    assert.equal(protokoll.uebernommen.length, 0);
    assert.equal(speichern(aufrufe).length, 0);
    assert.ok(w.ansicht.frage);
    assert.equal(w.ansicht.frage.lokal.prestige, 4);
    assert.equal(w.ansicht.frage.wolke.prestige, 0);
    assert.equal(kontoLaden().frage, true);
    await w.aktion('behalten-wolke');
    assert.equal(protokoll.uebernommen.length, 1);
    assert.equal(protokoll.uebernommen[0].gewaehlt, true, 'selbst gewählt → Sicherung nicht zurückholen');
  });
});

test('0.52.1: Abgleich – Konto neuer mit gleichem/mehr Prestige → wie bisher übernehmen', async () => {
  await mitUmgebung({
    idlechurch_spielstand_laden: { spielstand: stand(4, 999, 600), stand_zeit: 600, benutzername: 'Till67' },
  }, async () => {
    const { w, protokoll } = einrichten(EIGEN, { token: TOKEN, benutzername: 'Till67', wolkeZeit: 100, gesichert: 0, frage: false });
    await w.start(200);
    assert.equal(protokoll.uebernommen.length, 1);
    assert.equal(protokoll.uebernommen[0].gewaehlt, false);
  });
});

test('0.52.1: vor_wolke mit mehr Prestige wird einmalig zurückgeholt, aktueller Stand wird geprüfte Kopie', () => {
  const sp = speicher();
  sp.setItem('idlechurch_lauf', JSON.stringify(FREMD.lauf));
  sp.setItem('idlechurch_dauerhaft', JSON.stringify(FREMD.dauerhaft));
  sp.setItem('idlechurch_zuletzt', '900');
  sp.setItem('idlechurch_vor_wolke', JSON.stringify({ lauf: EIGEN.lauf, dauerhaft: EIGEN.dauerhaft, zuletzt: 500 }));
  assert.equal(vorWolkeZurueckholen(sp), true);
  assert.equal(JSON.parse(sp.getItem('idlechurch_dauerhaft')).prestige, 4);
  assert.equal(Number(sp.getItem('idlechurch_zuletzt')), 900, 'Zeit läuft nie rückwärts');
  const kopie = JSON.parse(sp.getItem('idlechurch_vor_wolke'));
  assert.equal(kopie.dauerhaft.prestige, 0);
  assert.equal(kopie.geprueft, true);
  assert.equal(vorWolkeZurueckholen(sp), false, 'kein Hin und Her');
  assert.equal(JSON.parse(sp.getItem('idlechurch_dauerhaft')).prestige, 4);
});

test('0.52.1: vor_wolke mit weniger/gleich Prestige oder geprüft → nichts', () => {
  const sp = speicher();
  sp.setItem('idlechurch_dauerhaft', JSON.stringify(EIGEN.dauerhaft));
  sp.setItem('idlechurch_lauf', JSON.stringify(EIGEN.lauf));
  sp.setItem('idlechurch_vor_wolke', JSON.stringify({ lauf: FREMD.lauf, dauerhaft: FREMD.dauerhaft, zuletzt: 1 }));
  assert.equal(vorWolkeZurueckholen(sp), false);
  sp.setItem('idlechurch_vor_wolke', JSON.stringify({ lauf: FREMD.lauf, dauerhaft: stand(9, 1, 1).dauerhaft, zuletzt: 1, geprueft: true }));
  assert.equal(vorWolkeZurueckholen(sp), false);
  assert.equal(JSON.parse(sp.getItem('idlechurch_dauerhaft')).prestige, 4);
  assert.equal(vorWolkeZurueckholen(null), false);
});

test('0.52.1: Übernahme ersetzt eine ungeprüfte bessere Kopie nicht; selbst gewählt → Kopie geprüft', () => {
  const sp = speicher();
  sp.setItem('idlechurch_vor_wolke', JSON.stringify({ lauf: EIGEN.lauf, dauerhaft: EIGEN.dauerhaft, zuletzt: 500 }));
  assert.equal(standUebernehmen(FREMD, FREMD, sp), true);
  assert.equal(JSON.parse(sp.getItem('idlechurch_vor_wolke')).dauerhaft.prestige, 4, 'bessere Kopie bleibt');
  const sp2 = speicher();
  assert.equal(standUebernehmen(FREMD, EIGEN, sp2, true), true);
  const k = JSON.parse(sp2.getItem('idlechurch_vor_wolke'));
  assert.equal(k.dauerhaft.prestige, 4);
  assert.equal(k.geprueft, true);
});
