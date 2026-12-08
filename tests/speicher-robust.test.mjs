// Robustheit von Speichern/Laden (js/logik/speicher.js): kaputte Einträge, voller oder gesperrter Speicher,
// uralte/falsche Spielstände, Hin-und-zurück. Doppelt nichts, was stabilitaet/sicherheit0221 schon prüfen.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { MINISTRIES } from '../js/inhalte/ministries/index.js';
import { neuerLauf, neuDauerhaft, ergaenzen, laden, speichern, startMitarbeiter } from '../js/logik/speicher.js';
import { verfuegbareMinistries } from '../js/logik/plaetze.js';
import { saeen } from './hilfen.mjs';
saeen(); // fester Seed

const LAUF = 'idlechurch_lauf';
const DAUER = 'idlechurch_dauerhaft';
const SICH = 'idlechurch_sicherung';

function attrappe(optionen = {}) {
  const m = new Map();
  return {
    roh: m,
    getItem: (k) => { if (optionen.lesenWirft) throw new Error('SecurityError'); return m.has(k) ? m.get(k) : null; },
    setItem: (k, v) => { if (optionen.schreibenWirft) throw new DOMException('voll', 'QuotaExceededError'); m.set(k, String(v)); },
    removeItem: (k) => { if (optionen.schreibenWirft) throw new Error('gesperrt'); m.delete(k); },
  };
}
function neu() {
  const dauerhaft = neuDauerhaft(MINISTRIES);
  const lauf = neuerLauf(verfuegbareMinistries(MINISTRIES, dauerhaft));
  ergaenzen(lauf, dauerhaft, MINISTRIES);
  startMitarbeiter(lauf, dauerhaft);
  return { lauf, dauerhaft };
}
function mitSicherung() {
  const s = attrappe();
  const z = neu();
  z.lauf.spenden = 777;
  z.dauerhaft.segen = 33;
  z.dauerhaft.prestige = 2;
  assert.equal(speichern(z, 1000, s), true);
  return { s, z };
}
const MUELL = {
  'abgeschnitten': '{"spenden": 12, "plaetze": ["bib',
  '"null"': 'null',
  'leeres Array': '[]',
  'Zahl': '42',
  'Text': '"hallo"',
  'Zufallsmüll': '\u0000{{{]]]%%§$ not json ☃',
};
const alleZahlenEndlich = (wert, pfad = '') => {
  if (typeof wert === 'number') assert.ok(Number.isFinite(wert), `${pfad} = ${wert}`);
  else if (wert && typeof wert === 'object') for (const [k, v] of Object.entries(wert)) alleZahlenEndlich(v, `${pfad}.${k}`);
};

for (const [name, text] of Object.entries(MUELL)) {
  for (const schluessel of [LAUF, DAUER]) {
    test(`Kaputter Eintrag (${name}) in ${schluessel}: Sicherung greift, wirft nicht, Sicherung bleibt unverändert`, () => {
      const { s } = mitSicherung();
      const sicherungVorher = s.roh.get(SICH);
      s.roh.set(schluessel, text);
      let g;
      assert.doesNotThrow(() => { g = laden(MINISTRIES, s); });
      assert.equal(g.wiederhergestellt, true);
      assert.equal(g.dauerhaft.segen, 33);
      assert.equal(g.lauf.spenden, 777);
      assert.equal(s.roh.get(SICH), sicherungVorher, 'Laden darf die Sicherung nicht anfassen');
    });
  }

  test(`Kaputter Eintrag (${name}) in beiden Schlüsseln, ohne Sicherung: frischer Start, wirft nicht`, () => {
    const s = attrappe();
    s.roh.set(LAUF, text);
    s.roh.set(DAUER, text);
    const g = laden(MINISTRIES, s);
    assert.equal(g.wiederhergestellt, false);
    assert.equal(g.dauerhaft.segen, 0);
    assert.equal(g.lauf.spenden, 0);
    assert.equal(g.lauf.plaetze.length, new Set(g.lauf.plaetze).size);
    alleZahlenEndlich(g.lauf); alleZahlenEndlich(g.dauerhaft);
  });
}

test('Kaputte Sicherung (Müll) zusammen mit kaputtem Spielstand: frischer Start, wirft nicht', () => {
  const s = attrappe();
  s.roh.set(LAUF, '{"abge'); s.roh.set(DAUER, '[]'); s.roh.set(SICH, '{"lauf":');
  const g = laden(MINISTRIES, s);
  assert.equal(g.wiederhergestellt, false);
  assert.equal(g.dauerhaft.prestige, 0);
});

test('Sicherung ist gültiges JSON, aber ohne Dauerhaft-Teil: wird nicht benutzt', () => {
  const s = attrappe();
  s.roh.set(LAUF, 'kaputt'); s.roh.set(SICH, JSON.stringify({ lauf: {}, dauerhaft: [] }));
  const g = laden(MINISTRIES, s);
  assert.equal(g.wiederhergestellt, false);
});

test('Kaputter Stand wird nach Wiederherstellung durch gültigen ersetzt: Sicherung danach nie Müll', () => {
  const { s } = mitSicherung();
  s.roh.set(DAUER, 'Zufallsmüll{');
  const g = laden(MINISTRIES, s);
  speichern(g, 2_000_000, s);
  const sich = JSON.parse(s.roh.get(SICH));
  assert.equal(sich.dauerhaft.segen, 33);
  assert.doesNotThrow(() => JSON.parse(s.roh.get(DAUER)));
});

test('Speicher voll (QuotaExceededError bei jedem Schreiben): speichern wirft nicht und meldet false', () => {
  const s = attrappe({ schreibenWirft: true });
  const z = neu();
  let ergebnis;
  assert.doesNotThrow(() => { ergebnis = speichern(z, 5000, s); });
  assert.equal(ergebnis, false);
  assert.equal(s.roh.size, 0);
});

test('Speicher wird erst nach dem Start voll: bisheriger Stand bleibt ladbar und unverändert', () => {
  const { s, z } = mitSicherung();
  const vorher = s.roh.get(DAUER);
  const voll = { getItem: s.getItem, removeItem: s.removeItem, setItem: () => { throw new DOMException('voll', 'QuotaExceededError'); } };
  z.dauerhaft.segen = 999;
  assert.doesNotThrow(() => speichern(z, 2_000_000, voll));
  assert.equal(s.roh.get(DAUER), vorher);
  assert.equal(laden(MINISTRIES, s).dauerhaft.segen, 33);
});

test('Zugriff auf localStorage wirft (SecurityError, privater Modus): laden und speichern stürzen nicht ab', () => {
  const s = attrappe({ lesenWirft: true, schreibenWirft: true });
  let g;
  assert.doesNotThrow(() => { g = laden(MINISTRIES, s); });
  assert.ok(g.lauf && g.dauerhaft);
  assert.equal(g.lauf.plaetze.length, new Set(g.lauf.plaetze).size);
  assert.doesNotThrow(() => speichern(g, 1000, s));
  assert.equal(speichern(g, 1000, s), false);
});

test('globalThis.localStorage ist ein Getter, der wirft: Standardparameter fangen das ab', () => {
  const vorher = Object.getOwnPropertyDescriptor(globalThis, 'localStorage');
  Object.defineProperty(globalThis, 'localStorage', { configurable: true, get() { throw new DOMException('gesperrt', 'SecurityError'); } });
  try {
    let g;
    assert.doesNotThrow(() => { g = laden(MINISTRIES); });
    assert.ok(g.lauf && g.dauerhaft);
    assert.doesNotThrow(() => speichern(g, 1000));
  } finally {
    if (vorher) Object.defineProperty(globalThis, 'localStorage', vorher); else delete globalThis.localStorage;
  }
});

test('Uraltes, minimales Objekt ({}): ergaenzen macht daraus einen gültigen Stand mit endlichen Zahlen', () => {
  const lauf = {}; const dauerhaft = {};
  assert.doesNotThrow(() => ergaenzen(lauf, dauerhaft, MINISTRIES));
  alleZahlenEndlich(lauf); alleZahlenEndlich(dauerhaft);
  assert.equal(lauf.plaetze.length, new Set(lauf.plaetze).size);
  assert.ok(lauf.plaetze.length > 0);
  assert.ok(lauf.ministries[lauf.plaetze[0]].stufe >= 1);
});

test('Falsche Zahlentypen (Text, NaN, Infinity, negativ, null, Objekt): alles endlich und ≥ 0', () => {
  const z = neu();
  const p0 = z.lauf.plaetze[0];
  z.lauf.spenden = '123';
  z.lauf.ministries[p0].stufe = -7;
  z.lauf.ministries[p0].fortschritt = NaN;
  z.lauf.ruthVorrat = {}; z.lauf.brunnen = -Infinity;
  z.dauerhaft.segen = -50;
  z.dauerhaft.prestige = Infinity;
  z.dauerhaft.korbZuletzt = 'gestern';
  z.dauerhaft.tempoStart = null;
  z.dauerhaft.questNr = [];
  z.dauerhaft.zaehler = { boni: NaN, quests: '5', eventTop10: -1 };
  z.dauerhaft.karten[MINISTRIES[0].id] = { level: 'hoch', frei: 'ja', anzahl: -3 };
  z.dauerhaft.zeitSegen = { a: NaN, b: -1, c: 5 };
  // über JSON, wie echte Spielstände (NaN/Infinity werden dabei zu null)
  const l = JSON.parse(JSON.stringify(z.lauf)); const d = JSON.parse(JSON.stringify(z.dauerhaft));
  ergaenzen(l, d, MINISTRIES);
  alleZahlenEndlich(l); alleZahlenEndlich(d);
  assert.ok(l.spenden >= 0 && d.segen >= 0 && d.prestige >= 0);
  assert.ok(l.ministries[p0].stufe >= 1, 'Platz 1 bleibt gebaut');
  assert.equal(typeof d.karten[MINISTRIES[0].id].frei, 'boolean');
  assert.deepEqual(d.zeitSegen, { c: 5 });
  // direkt (ohne JSON): Infinity wird zur größten Zahl, nicht zu 0 und nicht unendlich
  const z2 = neu(); z2.dauerhaft.prestige = Infinity; z2.lauf.spenden = -Infinity;
  ergaenzen(z2.lauf, z2.dauerhaft, MINISTRIES);
  alleZahlenEndlich(z2.lauf); alleZahlenEndlich(z2.dauerhaft);
});

test('ergaenzen ist idempotent: zweimal angewendet ändert nichts mehr', () => {
  const lauf = { spenden: '5', plaetze: ['unbekannt', 'unbekannt'] }; const dauerhaft = { segen: NaN, karten: 3 };
  ergaenzen(lauf, dauerhaft, MINISTRIES);
  const a = JSON.stringify([lauf, dauerhaft]);
  ergaenzen(lauf, dauerhaft, MINISTRIES);
  assert.equal(JSON.stringify([lauf, dauerhaft]), a);
});

test('Hin und zurück: speichern → laden gibt denselben Stand, auch ein zweites Mal', () => {
  const s = attrappe();
  const z = neu();
  z.lauf.spenden = 123456.5;
  z.dauerhaft.segen = 42; z.dauerhaft.prestige = 3;
  z.dauerhaft.karten[MINISTRIES[1].id].level = 4;
  assert.equal(speichern(z, 9000, s), true);
  const g = laden(MINISTRIES, s);
  assert.equal(g.wiederhergestellt, false);
  assert.deepEqual(g.lauf, z.lauf);
  assert.deepEqual(g.dauerhaft, z.dauerhaft);
  assert.equal(g.zuletzt, 9000);
  speichern(g, 9500, s);
  const g2 = laden(MINISTRIES, s);
  assert.deepEqual(g2.lauf, g.lauf);
  assert.deepEqual(g2.dauerhaft, g.dauerhaft);
});
