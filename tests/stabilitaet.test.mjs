// Stabilität (ab 0.7.0): Spielstand-Sicherung, kaputte Werte, Uhr-Sprünge und ein Dauertest mit
// zufälligen Zügen. Ausführen: npm test
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { REGELN } from '../js/inhalte/regeln.js';
import { MINISTRIES } from '../js/inhalte/ministries/index.js';
import { MITARBEITER } from '../js/inhalte/mitarbeiter/index.js';
import { aktiveMinistries } from '../js/logik/plaetze.js';
import { neuerLauf, neuDauerhaft, ergaenzen, laden, speichern, startMitarbeiter } from '../js/logik/speicher.js';
import {
  zeitVergeht, nachholen, einsammeln, bauen, stufenKaufen, automatisieren, karteAufsteigen, mitarbeiterAufsteigen, prestige,
} from '../js/logik/spiel.js';
import { erfolgEinsammeln, ALLE_ERFOLGE, erfolgStand } from '../js/logik/erfolge.js';
import { saeen } from './hilfen.mjs';
saeen(); // fester Seed: Tests hängen nicht vom echten Zufall ab

const speicherAttrappe = () => {
  const m = new Map();
  return { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, String(v)), roh: m };
};
const neu = () => {
  const z = { lauf: neuerLauf(MINISTRIES), dauerhaft: neuDauerhaft(MINISTRIES) };
  ergaenzen(z.lauf, z.dauerhaft, MINISTRIES);
  startMitarbeiter(z.lauf, z.dauerhaft); // ab 0.16.0: neuer Spielstand = Mitarbeiter von Platz 1
  return z;
};
// gleichbleibender Zufall für reproduzierbare Tests
function zufallMit(saat) {
  let x = saat;
  return () => { x = (x * 1103515245 + 12345) % 2147483648; return x / 2147483648; };
}

function allesGueltig(z, wo) {
  const zahlOk = (w, name) => assert.ok(typeof w === 'number' && Number.isFinite(w) && w >= 0, `${wo}: ${name} = ${w}`);
  zahlOk(z.lauf.spenden, 'Spenden');
  zahlOk(z.dauerhaft.segen, 'Segen');
  zahlOk(z.dauerhaft.prestige, 'Prestige');
  assert.equal(z.lauf.plaetze.length, 7, `${wo}: 7 Plätze`);
  assert.equal(new Set(z.lauf.plaetze).size, 7, `${wo}: keine doppelten Ministries`);
  for (const id of z.lauf.plaetze) {
    const l = z.lauf.ministries[id];
    zahlOk(l.stufe, `Stufe ${id}`);
    zahlOk(l.fortschritt, `Fortschritt ${id}`);
  }
  for (const m of MINISTRIES) {
    const k = z.dauerhaft.karten[m.id];
    assert.ok(k.level >= 1 && k.level <= REGELN.ministryMaxLevel, `${wo}: Karten-Level ${m.id} = ${k.level}`);
  }
  for (const [id, e] of Object.entries(z.dauerhaft.mitarbeiter)) {
    assert.ok(e.level >= 1 && e.level <= REGELN.mitarbeiterMaxLevel, `${wo}: Mitarbeiter-Level ${id} = ${e.level}`);
  }
  for (const e of ALLE_ERFOLGE) {
    const s = erfolgStand(z, e);
    assert.ok(s.eingesammelt <= s.erreicht && s.offen >= 0, `${wo}: Erfolg ${e.id}`);
  }
}

test('Beschädigter Spielstand: es wird die Sicherung vom letzten Start genommen, nicht neu angefangen', () => {
  const s = speicherAttrappe();
  const z = neu();
  z.lauf.spenden = 4242;
  z.dauerhaft.segen = 17;
  speichern(z, 1000, s); // erstes Speichern legt die Sicherung an
  s.setItem('idlechurch_dauerhaft', '{"segen": 1'); // halb geschrieben
  const g = laden(MINISTRIES, s);
  assert.equal(g.wiederhergestellt, true);
  assert.equal(g.dauerhaft.segen, 17);
  assert.equal(g.lauf.spenden, 4242);
});

test('Nur ein Teil des Spielstands fehlt: Sicherung statt halb neuem Spiel', () => {
  const s = speicherAttrappe();
  const z = neu();
  z.dauerhaft.segen = 9;
  speichern(z, 1000, s);
  s.roh.delete('idlechurch_lauf');
  const g = laden(MINISTRIES, s);
  assert.equal(g.wiederhergestellt, true);
  assert.equal(g.dauerhaft.segen, 9);
});

test('Ganz neuer Spieler: kein Spielstand, keine Sicherung – normaler Start', () => {
  const s = speicherAttrappe();
  const g = laden(MINISTRIES, s);
  assert.equal(g.wiederhergestellt, false);
  assert.equal(g.lauf.ministries[g.lauf.plaetze[0]].stufe, 1);
  assert.equal(s.roh.has('idlechurch_sicherung'), false);
});

test('Kaputte Zahlen werden repariert, riesige Zahlen bleiben riesig (nicht 0)', () => {
  const z = neu();
  z.lauf.spenden = Infinity;
  z.dauerhaft.segen = NaN;
  z.lauf.ministries[z.lauf.plaetze[0]].fortschritt = -5;
  ergaenzen(z.lauf, z.dauerhaft, MINISTRIES);
  assert.equal(z.lauf.spenden, Number.MAX_VALUE);
  assert.equal(z.dauerhaft.segen, 0);
  assert.equal(z.lauf.ministries[z.lauf.plaetze[0]].fortschritt, 0);
});

test('Uhr zurückgestellt: keine negativen Zeiten, nichts geht verloren', () => {
  const z = neu();
  const vorher = JSON.stringify(z);
  const r = nachholen(z, aktiveMinistries(z), Date.now() + 3600e3, Date.now());
  assert.equal(r.verdient, 0);
  assert.equal(JSON.stringify(z), vorher);
  assert.equal(zeitVergeht(z, aktiveMinistries(z), -10).verdient, 0);
  assert.equal(zeitVergeht(z, aktiveMinistries(z), NaN).verdient, 0);
  allesGueltig(z, 'Uhr');
});

test('Erfolg lässt sich nicht doppelt einsammeln', () => {
  const z = neu();
  z.dauerhaft.zaehler.boni = ALLE_ERFOLGE[0].stufen[0]; // genau Stufe 1
  const id = ALLE_ERFOLGE.find((e) => e.zaehlt === 'boni').id;
  assert.ok(erfolgEinsammeln(z, id) > 0);
  assert.equal(erfolgEinsammeln(z, id), 0);
});

test('Dauertest: 20.000 zufällige Züge über mehrere Prestiges – alle Werte bleiben gültig, Speichern/Laden ändert nichts', () => {
  const zufall = zufallMit(7);
  const s = speicherAttrappe();
  const z = neu();
  let prestiges = 0;
  for (let i = 0; i < 20000; i++) {
    const aktive = aktiveMinistries(z);
    const m = aktive[Math.floor(zufall() * aktive.length)];
    const wurf = zufall();
    if (wurf < 0.3) zeitVergeht(z, aktive, zufall() * 30);
    else if (wurf < 0.4) einsammeln(z, m);
    else if (wurf < 0.55) stufenKaufen(z, m, zufall() < 0.5 ? 'max' : 1 + Math.floor(zufall() * 5));
    else if (wurf < 0.62) bauen(z, m);
    else if (wurf < 0.68) automatisieren(z, m);
    else if (wurf < 0.72) karteAufsteigen(z, MINISTRIES[Math.floor(zufall() * MINISTRIES.length)]);
    else if (wurf < 0.76) mitarbeiterAufsteigen(z, MITARBEITER[Math.floor(zufall() * MITARBEITER.length)].id);
    else if (wurf < 0.78) erfolgEinsammeln(z, ALLE_ERFOLGE[Math.floor(zufall() * ALLE_ERFOLGE.length)].id);
    else if (wurf < 0.79) nachholen(z, aktive, Date.now() - zufall() * 20 * 3600e3, Date.now());
    else if (wurf < 0.8) z.lauf.spenden *= 50; // schneller in die Nähe von Prestige
    else if (wurf < 0.81 && prestige(z, MINISTRIES, zufall)) prestiges++;
    if (i % 500 === 0) {
      allesGueltig(z, `Zug ${i}`);
      speichern(z, 1000 + i, s);
      const g = laden(MINISTRIES, s);
      assert.deepEqual(g.lauf, z.lauf, `Zug ${i}: Lauf nach Laden gleich`);
      assert.deepEqual(g.dauerhaft, z.dauerhaft, `Zug ${i}: Dauerhaftes nach Laden gleich`);
    }
  }
  allesGueltig(z, 'Ende');
  assert.ok(prestiges >= 2, `mehrere Prestiges gespielt (${prestiges})`);
});

// ab 0.40.3 (Stabilitäts-Check): Lauf und Dauerhaft nur paarweise – nie neuer Lauf neben altem Daueranteil
test('Speichern: scheitert Dauerhaft (Speicher voll), bleibt kein halbes Paar – laden nimmt die Sicherung', () => {
  const m = new Map();
  let voll = false;
  const sp = {
    getItem: (k) => m.get(k) ?? null,
    setItem: (k, v) => { if (voll && k === 'idlechurch_dauerhaft') throw new Error('QuotaExceededError'); m.set(k, String(v)); },
    removeItem: (k) => m.delete(k),
  };
  const z = laden(MINISTRIES, sp);
  z.dauerhaft.prestige = 1;
  assert.equal(speichern(z, 1_000_000, sp), true); // erstes Speichern legt auch die Sicherung an
  voll = true;
  z.lauf.spenden = 999;
  z.dauerhaft.prestige = 2;
  assert.equal(speichern(z, 2_000_000, sp), false);
  assert.equal(m.has('idlechurch_lauf'), false, 'neuer Lauf wieder entfernt');
  const neu = laden(MINISTRIES, sp);
  assert.equal(neu.wiederhergestellt, true);
  assert.equal(neu.dauerhaft.prestige, 1);
});

test('Speichern: voller Speicher – aufgehobener kaputter Stand wird gelöscht und erneut versucht', () => {
  const m = new Map([['idlechurch_kaputt', 'x'.repeat(10)]]);
  const sp = {
    getItem: (k) => m.get(k) ?? null,
    setItem: (k, v) => { if (m.has('idlechurch_kaputt') && k === 'idlechurch_lauf') throw new Error('QuotaExceededError'); m.set(k, String(v)); },
    removeItem: (k) => m.delete(k),
  };
  const z = laden(MINISTRIES, sp);
  assert.equal(speichern(z, 1_000_000, sp), true);
  assert.equal(m.has('idlechurch_kaputt'), false);
});

test('Speichern/Laden: gesperrter Speicher (null) – Spiel startet trotzdem', () => {
  const z = laden(MINISTRIES, null);
  assert.ok(z.lauf && z.dauerhaft);
  assert.equal(speichern(z, Date.now(), null), false);
});
