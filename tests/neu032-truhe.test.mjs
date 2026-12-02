// Tests für 0.32.0 (Paket „truhe“): erwartete Verteilung der Karten einer Kauf-Truhe nach Seltenheit
// (Bestätigungsfenster im Shop). Ausführen: npm test
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { REGELN } from '../js/inhalte/regeln.js';
import { TEXTE } from '../js/inhalte/texte.js';
import { MINISTRIES } from '../js/inhalte/ministries/index.js';
import { PLAETZE } from '../js/inhalte/plaetze.js';
import { TRUHEN } from '../js/inhalte/truhen.js';
import { charakterFuer } from '../js/inhalte/mitarbeiter/index.js';
import { neuerLauf, neuDauerhaft, ergaenzen, startMitarbeiter } from '../js/logik/speicher.js';
import { truhenKarten, karteDerStufe, hoechstesLevel } from '../js/logik/karten.js';
import { truheFuer, truhenVerteilung, eventTruhenKarten, TRUHEN_STUFEN } from '../js/logik/truhen.js';
import { EVENTS } from '../js/inhalte/events/index.js';

const FEST = MINISTRIES.slice(0, PLAETZE.length).map((m) => m.id);
const neu = () => {
  const z = { lauf: neuerLauf(MINISTRIES, FEST), dauerhaft: neuDauerhaft(MINISTRIES) };
  ergaenzen(z.lauf, z.dauerhaft, MINISTRIES);
  startMitarbeiter(z.lauf, z.dauerhaft);
  return z;
};
const stufeVon = (k) => (k.art === 'ministry' ? MINISTRIES.find((m) => m.id === k.id)?.seltenheit : charakterFuer(k.id)?.seltenheit) || 'gewoehnlich';
// fester Zufall (mulberry32), damit der Test immer gleich läuft
function zufallAus(saat) {
  let a = saat >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const alsObjekt = (v) => Object.fromEntries(v.map((e) => [e.stufe, e.anteil]));
function auszaehlen(karten) {
  const z = {};
  for (const k of karten) z[stufeVon(k)] = (z[stufeVon(k)] || 0) + 1 / karten.length;
  return z;
}
function vergleichen(erwartet, gezogen, toleranz) {
  for (const st of new Set([...Object.keys(erwartet), ...Object.keys(gezogen)])) {
    assert.ok(Math.abs((erwartet[st] || 0) - (gezogen[st] || 0)) < toleranz, `${st}: erwartet ${erwartet[st]}, gezogen ${gezogen[st]}`);
  }
}
// echte Zieh-Funktion mit allen Chancen der Truhe (in der Reihenfolge der Parameter von truhenKarten)
const ziehen = (z, t, n, zufall) => truhenKarten(z, n, t.selteneChance || 0, zufall, t.sehrSelteneChance || 0, t.ultraSelteneChance || 0, t.epischeChance || 0);

test('Verteilung: jede Kauf-Truhe summiert auf 1, nur Stufen > 0, Reihenfolge der Seltenheiten, Namen vorhanden', () => {
  const z = neu();
  for (const t of TRUHEN) {
    const v = truhenVerteilung(z, t);
    assert.ok(v.length >= 1, t.id);
    assert.ok(Math.abs(v.reduce((s, e) => s + e.anteil, 0) - 1) < 1e-12, t.id);
    assert.ok(v.every((e) => e.anteil > 0), t.id);
    const rang = v.map((e) => REGELN.seltenheiten.indexOf(e.stufe));
    assert.deepEqual(rang, [...rang].sort((a, b) => a - b), t.id);
    for (const e of v) assert.ok(TEXTE.seltenheit[e.stufe], `Name für ${e.stufe}`);
  }
  // Holztruhe ohne Selten-Chancen: nur Gewöhnlich (seltene Ministries sind am Anfang nicht freigeschaltet)
  assert.deepEqual(truhenVerteilung(z, truheFuer('holz')), [{ stufe: 'gewoehnlich', anteil: 1 }]);
  // Eisentruhe: genau 5 % Selten
  const eisen = alsObjekt(truhenVerteilung(z, truheFuer('eisen')));
  assert.deepEqual(Object.keys(eisen), ['gewoehnlich', 'selten']);
  assert.ok(Math.abs(eisen.selten - 0.05) < 1e-12);
});

test('Silbertruhe: Anteile genau aus den Werten in js/inhalte/truhen.js und passend zur echten Ziehung (Monte Carlo)', () => {
  const z = neu();
  const silber = truheFuer('silber');
  const v = alsObjekt(truhenVerteilung(z, silber));
  // ohne Garantie in dieser Truhe: je Stufe genau die Chance je Karte (alle Stufen haben am Anfang ziehbare Karten)
  if (silber.epischGarantieJede) z.dauerhaft.epischZaehler = 0;
  const ohne = alsObjekt(truhenVerteilung(z, silber));
  for (const { feld, stufe } of TRUHEN_STUFEN) {
    if (!silber[feld]) { assert.equal(ohne[stufe], undefined, stufe); continue; }
    if (!karteDerStufe(stufe).length) continue;
    if (silber.epischGarantieJede && silber.epischGarantieJede > 1) assert.ok(Math.abs(ohne[stufe] - silber[feld]) < 1e-12, stufe);
  }
  assert.ok(v.ultraSelten > 0 && v.sehrSelten > 0 && v.selten > 0 && v.gewoehnlich > 0);
  const gezogen = auszaehlen(ziehen(z, silber, 200000, zufallAus(32)));
  vergleichen(ohne, gezogen, 0.005);
});

test('Stufe ohne ziehbare Karten fehlt; ihre Chance geht an die normale Zufallskarte', () => {
  const z = neu();
  for (const k of karteDerStufe('selten')) {
    if (k.art === 'ministry') z.dauerhaft.karten[k.id] = { ...(z.dauerhaft.karten[k.id] || {}), frei: true, level: hoechstesLevel('ministry', k.id), anzahl: 0 };
    else z.dauerhaft.mitarbeiter[k.id] = { level: REGELN.mitarbeiterMaxLevel, anzahl: 0 };
  }
  const eisen = truhenVerteilung(z, truheFuer('eisen'));
  assert.deepEqual(eisen, [{ stufe: 'gewoehnlich', anteil: 1 }]);
  const silber = truheFuer('silber');
  const v = alsObjekt(truhenVerteilung(z, silber));
  assert.equal(v.selten, undefined);
  vergleichen(v, auszaehlen(ziehen(z, silber, 100000, zufallAus(7))), 0.006);
});

test('Freigeschaltete seltene Ministries zählen bei der normalen Zufallskarte mit', () => {
  const z = neu();
  const pf = MINISTRIES.find((m) => m.seltenheit === 'selten');
  z.dauerhaft.karten[pf.id] = { ...(z.dauerhaft.karten[pf.id] || {}), frei: true, level: 1, anzahl: 0 };
  const holz = alsObjekt(truhenVerteilung(z, truheFuer('holz')));
  assert.ok(holz.selten > 0 && holz.selten < 1);
  vergleichen(holz, auszaehlen(ziehen(z, truheFuer('holz'), 50000, zufallAus(3))), 0.008);
});

test('Event-Truhe: Verteilung passt zur echten Ziehung (eventTruhenKarten)', () => {
  const ev = EVENTS.find((e) => e.truhe?.eventChance);
  if (!ev) return;
  const z = neu();
  const t = ev.truhe;
  const v = alsObjekt(truhenVerteilung(z, t));
  assert.ok(Math.abs(Object.values(v).reduce((s, x) => s + x, 0) - 1) < 1e-12);
  const zufall = zufallAus(11);
  const karten = [];
  for (let i = 0; i < 10000; i++) karten.push(...eventTruhenKarten(z, t, zufall));
  vergleichen(v, auszaehlen(karten), 0.006);
});

test('Episch-Garantie (falls vorhanden): in der Garantie-Truhe ist mindestens 1 von n Karten episch', () => {
  const silber = TRUHEN.find((t) => t.epischGarantieJede);
  if (!silber || !karteDerStufe('episch').length) return;
  const z = neu();
  z.dauerhaft.epischZaehler = silber.epischGarantieJede - 1;
  const v = alsObjekt(truhenVerteilung(z, silber));
  assert.ok(v.episch >= 1 / silber.karten - 1e-12);
});
