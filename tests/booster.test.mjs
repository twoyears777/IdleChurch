// Booster-Pack per Meldung (ab 0.75.0, Wunsch Lukas)
import test from 'node:test';
import assert from 'node:assert/strict';
import { MINISTRIES } from '../js/inhalte/ministries/index.js';
import { PLAETZE } from '../js/inhalte/plaetze.js';
import { BOOSTER } from '../js/inhalte/booster.js';
import { charakterFuer } from '../js/inhalte/mitarbeiter/index.js';
import { neuerLauf, neuDauerhaft, ergaenzen, startMitarbeiter } from '../js/logik/speicher.js';
import { hatBooster, boosterOeffnen, boosterFuer, boosterVersuchMerken, boosterVersuchOffen, boosterAntwort } from '../js/logik/booster.js';
import { geschenkErhalten } from '../js/logik/geschenk.js';

const FEST = MINISTRIES.slice(0, PLAETZE.length).map((m) => m.id);
const neu = () => {
  const z = { lauf: neuerLauf(MINISTRIES, FEST), dauerhaft: neuDauerhaft(MINISTRIES) };
  ergaenzen(z.lauf, z.dauerhaft, MINISTRIES);
  startMitarbeiter(z.lauf, z.dauerhaft);
  return z;
};
const M = { id: 42, titel: 'Danke', text: 'x', booster: 'danke' };
// einfacher fester Zufall
const zufallVon = (saat) => { let s = saat; return () => { s = (s * 1103515245 + 12345) % 2147483648; return s / 2147483648; }; };

test('Danke-Pack: 5 Karten, Wunsch Lukas; Chancen wie besprochen (Episch 1 % je Karte)', () => {
  const b = boosterFuer('danke');
  assert.equal(b.karten, 5);
  assert.equal(b.epischeChance, 0.01);
  assert.ok(BOOSTER.every((x) => /^[a-z0-9-]+$/.test(x.id)), 'id passt zur Server-Prüfung');
});

test('Meldung ohne/mit unbekanntem Pack ist kein Booster', () => {
  assert.equal(hatBooster({ id: 1 }), false);
  assert.equal(hatBooster({ id: 1, booster: '' }), false);
  assert.equal(hatBooster({ id: 1, booster: 'gibtsnicht' }), false);
  assert.equal(hatBooster(M), true);
  assert.equal(boosterOeffnen(neu(), { id: 1, booster: 'gibtsnicht' }), null);
});

test('Aufreißen: genau 5 einzelne Karten, gutgeschrieben, nur einmal', () => {
  const z = neu();
  const r = boosterOeffnen(z, M, zufallVon(7));
  assert.equal(r.booster, 'danke');
  assert.equal(r.gezogen.length, 5);
  assert.equal(r.karten.reduce((s, k) => s + k.anzahl, 0) <= 5, true);
  assert.equal(geschenkErhalten(z, 42), true);
  assert.equal(boosterOeffnen(z, M, zufallVon(8)), null);
  assert.equal(boosterOeffnen(z, { ...M, id: '42' }), null);
});

test('Episch kommt vor (Zufall 0 = erster Wurf trifft Episch)', () => {
  const z = neu();
  const r = boosterOeffnen(z, M, () => 0);
  assert.ok(r.gezogen.some((k) => k.art === 'charakter' && charakterFuer(k.id)?.seltenheit === 'episch'));
});

test('Simulation: etwa 5 % der Packs haben eine epische Karte', () => {
  const zufall = zufallVon(12345);
  let mit = 0;
  const N = 4000;
  for (let i = 0; i < N; i++) {
    const r = boosterOeffnen(neu(), { ...M, id: i + 1 }, zufall);
    if (r.gezogen.some((k) => k.art === 'charakter' && charakterFuer(k.id)?.seltenheit === 'episch')) mit++;
  }
  const anteil = mit / N;
  assert.ok(anteil > 0.03 && anteil < 0.07, `Anteil ${anteil}`);
});

test('Einlösen: Antwort verloren → Pack kommt beim nächsten Mal genau einmal; „schon“ ohne eigenen Versuch gibt nichts', () => {
  const z = neu();
  assert.equal(boosterAntwort(z, { schon: true }, boosterVersuchMerken(z, M)), false);
  assert.equal(boosterVersuchOffen(z), null, 'anderes Gerät hatte es');
  assert.equal(boosterVersuchMerken(z, M), false); // Antwort bleibt aus
  z.dauerhaft = JSON.parse(JSON.stringify(z.dauerhaft));
  ergaenzen(z.lauf, z.dauerhaft, MINISTRIES);
  const offen = boosterVersuchOffen(z);
  assert.deepEqual(offen, { id: 42, booster: 'danke' });
  const versucht = boosterVersuchMerken(z, offen);
  assert.equal(boosterAntwort(z, { fehler: 'sitzung' }, versucht), false);
  assert.ok(boosterVersuchOffen(z), 'abgelaufene Sitzung: Versuch bleibt offen');
  assert.equal(boosterAntwort(z, { schon: true }, versucht), true);
  assert.equal(boosterOeffnen(z, offen, zufallVon(7)).gezogen.length, 5);
  assert.equal(boosterVersuchOffen(z), null);
  assert.equal(boosterOeffnen(z, offen, zufallVon(7)), null);
});

test('Einlösen: kaputter Merker im Spielstand fällt weg', () => {
  for (const kaputt of [5, 'x', {}, { id: 1, booster: 'gibtsnicht' }, { id: 'x', booster: 'danke' }]) {
    const z = neu();
    z.dauerhaft.boosterVersuch = kaputt;
    ergaenzen(z.lauf, z.dauerhaft, MINISTRIES);
    assert.equal('boosterVersuch' in z.dauerhaft, false);
  }
});
