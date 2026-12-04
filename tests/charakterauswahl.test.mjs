// Tests: Charaktere für den Durchlauf wählen (ab 0.38.0, Wunsch Lukas)
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { REGELN } from '../js/inhalte/regeln.js';
import { MINISTRIES } from '../js/inhalte/ministries/index.js';
import { ALLE_CHARAKTERE, BESONDERE } from '../js/inhalte/mitarbeiter/index.js';
import { neuerLauf, neuDauerhaft, ergaenzen, startMitarbeiter, laden, speichern } from '../js/logik/speicher.js';
import { prestige, auswahlBestaetigen, alleFaktor, mitarbeiterLevel } from '../js/logik/spiel.js';
import { kartenGeben } from '../js/logik/karten.js';
import { charakterImLauf, aktiverCharakter, charakterEmpfehlung, charakterAuswahlPruefen, charakterUmschalten,
  besitzCharaktere, charaktereLesen } from '../js/logik/charakterauswahl.js';

const neuerZustand = (ministries) => {
  const z = { lauf: neuerLauf(ministries), dauerhaft: neuDauerhaft(ministries) };
  ergaenzen(z.lauf, z.dauerhaft, ministries);
  startMitarbeiter(z.lauf, z.dauerhaft);
  return z;
};
const speicherAttrappe = () => { const m = new Map(); return { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, v), removeItem: (k) => m.delete(k) }; };
const MARIA = BESONDERE.find((c) => c.alleMinistries && !c.event);
const alleHaben = (z) => { for (const c of ALLE_CHARAKTERE) z.dauerhaft.mitarbeiter[c.id] = { level: 3, anzahl: 0 }; };
const bereit = (z) => { const l = z.lauf.plaetze[z.lauf.plaetze.length - 1]; z.lauf.ministries[l].stufe = REGELN.prestigeAbStufe; };

test('0.38.0: ohne Auswahl (erster Durchlauf, alter Spielstand) spielen alle Charaktere mit', () => {
  const z = neuerZustand(MINISTRIES);
  alleHaben(z);
  assert.equal(z.lauf.charaktere ?? null, null);
  for (const c of ALLE_CHARAKTERE) assert.equal(charakterImLauf(z, c.id), true);
  assert.ok(alleFaktor(z) > 1);
});

test('0.38.0: nach dem Prestige 5 vorgeschlagen; nur gewählte wirken', () => {
  const z = neuerZustand(MINISTRIES);
  alleHaben(z);
  bereit(z);
  prestige(z, MINISTRIES, () => 0.5);
  assert.equal(z.lauf.charaktere.length, REGELN.charakterAuswahlAnzahl);
  assert.equal(REGELN.charakterAuswahlAnzahl, 5);
  // Auswahl ohne Maria → Maria wirkt nicht
  const ohne = besitzCharaktere(z).filter((id) => id !== MARIA.id).slice(0, 5);
  assert.equal(auswahlBestaetigen(z, MINISTRIES, [...z.lauf.plaetze], ohne), true);
  assert.deepEqual(z.lauf.charaktere, ohne);
  assert.equal(aktiverCharakter(z, MARIA.id), undefined);
  assert.equal(charakterImLauf(z, MARIA.id), false);
});

test('0.38.0: Mitarbeiter eines Ministrys nicht gewählt → Level 0 für die Wirkung', () => {
  const z = neuerZustand(MINISTRIES);
  alleHaben(z);
  bereit(z);
  prestige(z, MINISTRIES, () => 0.5);
  const m = MINISTRIES.find((x) => ALLE_CHARAKTERE.some((c) => c.ministry === x.id));
  const ma = ALLE_CHARAKTERE.find((c) => c.ministry === m.id);
  const ohne = besitzCharaktere(z).filter((id) => id !== ma.id).slice(0, 5);
  auswahlBestaetigen(z, MINISTRIES, [...z.lauf.plaetze], ohne);
  assert.equal(mitarbeiterLevel(z, m.id), 0);
  assert.equal(z.dauerhaft.mitarbeiter[ma.id].level, 3, 'Level in der Sammlung bleibt');
});

test('0.38.0: Auswahl prüfen, umschalten, Empfehlung', () => {
  const z = neuerZustand(MINISTRIES);
  alleHaben(z);
  const besitz = besitzCharaktere(z);
  const fuenf = besitz.slice(0, 5);
  assert.deepEqual(charakterAuswahlPruefen(z, fuenf), fuenf);
  assert.equal(charakterAuswahlPruefen(z, besitz.slice(0, 4)), null, 'zu wenige');
  assert.equal(charakterAuswahlPruefen(z, besitz.slice(0, 6)), null, 'zu viele');
  assert.equal(charakterAuswahlPruefen(z, [fuenf[0], ...fuenf.slice(0, 4)]), null, 'doppelt');
  assert.equal(charakterAuswahlPruefen(z, [...fuenf.slice(0, 4), 'quatsch']), null);
  assert.deepEqual(charakterUmschalten(fuenf, besitz[5], besitz), fuenf, 'voll: nichts dazu');
  assert.deepEqual(charakterUmschalten(fuenf, fuenf[0], besitz), fuenf.slice(1));
  assert.deepEqual(charakterUmschalten(fuenf.slice(1), besitz[5], besitz), [...fuenf.slice(1), besitz[5]]);
  const empf = charakterEmpfehlung(z, z.lauf.plaetze);
  assert.equal(empf.length, 5);
  assert.ok(empf.every((id) => besitz.includes(id)));
  // weniger als 5 im Besitz: alle
  const z2 = neuerZustand(MINISTRIES);
  const zwei = besitzCharaktere(z2);
  assert.deepEqual(charakterAuswahlPruefen(z2, zwei), zwei);
});

test('0.38.0: neuer Charakter im Durchlauf spielt mit, solange Platz frei ist', () => {
  const z = neuerZustand(MINISTRIES);
  const vorher = besitzCharaktere(z);
  z.lauf.charaktere = [...vorher];
  const neu = ALLE_CHARAKTERE.find((c) => !z.dauerhaft.mitarbeiter[c.id] && !c.event);
  kartenGeben(z, [{ art: 'charakter', id: neu.id }]);
  assert.ok(z.lauf.charaktere.includes(neu.id));
  z.lauf.charaktere = ALLE_CHARAKTERE.slice(0, 5).map((c) => c.id);
  const noch = ALLE_CHARAKTERE.find((c) => !z.dauerhaft.mitarbeiter[c.id] && !z.lauf.charaktere.includes(c.id) && !c.event);
  kartenGeben(z, [{ art: 'charakter', id: noch.id }]);
  assert.equal(z.lauf.charaktere.includes(noch.id), false, 'voll: nicht dabei');
});

test('0.38.0: Speicher – alte Stände null, kaputte Werte bereinigt', () => {
  assert.equal(charaktereLesen(undefined), null);
  assert.deepEqual(charaktereLesen(['maria', 'maria', 'quatsch', 3]), ['maria']);
  const z = neuerZustand(MINISTRIES);
  z.lauf.charaktere = ['maria', 'x'];
  ergaenzen(z.lauf, z.dauerhaft, MINISTRIES);
  assert.deepEqual(z.lauf.charaktere, ['maria']);
});

test('0.38.0: laufender Durchlauf aus 0.37 (Spielstand ohne „charaktere“) behält nach dem Update alle Charaktere', () => {
  const z = neuerZustand(MINISTRIES);
  alleHaben(z);
  delete z.lauf.charaktere; // so speichert 0.37.0
  const s = speicherAttrappe();
  speichern(z, Date.now(), s);
  const roh = JSON.parse(s.getItem('idlechurch_lauf'));
  delete roh.charaktere;
  s.setItem('idlechurch_lauf', JSON.stringify(roh));
  const g = laden(MINISTRIES, s);
  assert.equal(g.lauf.charaktere, null);
  for (const c of ALLE_CHARAKTERE) assert.ok(aktiverCharakter(g, c.id), `${c.id} spielt weiter mit`);
  const mitAllen = alleFaktor(g);
  g.lauf.charaktere = [];
  assert.ok(mitAllen > alleFaktor(g), 'Maria & Co. wirken im alten Durchlauf');
});
