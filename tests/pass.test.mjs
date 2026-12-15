// Pass „Die gute Rase“ (ab 0.23.0)
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { MINISTRIES } from '../js/inhalte/ministries/index.js';
import { PAESSE, AKTUELLER_PASS } from '../js/inhalte/pass.js';
import { charakterFuer } from '../js/inhalte/mitarbeiter/index.js';
import { TRUHEN } from '../js/inhalte/truhen.js';
import { neuerLauf, neuDauerhaft, ergaenzen } from '../js/logik/speicher.js';
import { passSichern, aktiverPass, passXp, passFortschritt, passAbholbar, passAbholen, passTempoFaktor, xpFuerStufe, passRest } from '../js/logik/pass.js';
import { prestige } from '../js/logik/spiel.js';
import { saeen } from './hilfen.mjs';
saeen(); // fester Seed: Tests hängen nicht vom echten Zufall ab

const TAG = 24 * 3600 * 1000;
const T0 = 1_800_000_000_000;
function neu() {
  const lauf = neuerLauf(MINISTRIES);
  const dauerhaft = neuDauerhaft(MINISTRIES);
  ergaenzen(lauf, dauerhaft, MINISTRIES);
  return { lauf, dauerhaft };
}
const pass = PAESSE.find((p) => p.id === AKTUELLER_PASS);
const ENDE_FEST = pass.endeFest;
delete pass.endeFest; // ab 1.3.1: übrige Tests prüfen die 14-Tage-Logik ohne festes Ende

test('Hotfix 1.3.1: Pass 1 endet für alle zum festen Termin, neue Spieler starten direkt in Pass 2', () => {
  assert.ok(Number.isFinite(ENDE_FEST));
  pass.endeFest = ENDE_FEST;
  try {
    // Spieler mit spätem Start (3 Tage vor dem festen Ende): wechselt zum festen Ende, Erreichtes wird gutgeschrieben
    const z = neu();
    passSichern(z, ENDE_FEST - 3 * TAG);
    assert.equal(aktiverPass(z, ENDE_FEST - 3 * TAG).pass.id, 'rase1');
    assert.ok(Math.abs(passRest(z, ENDE_FEST - 3 * TAG) - 3 * 86400) < 1);
    z.dauerhaft.paesse.rase1.xp = xpFuerStufe(pass, 1) + xpFuerStufe(pass, 2);
    passSichern(z, ENDE_FEST + 1000);
    assert.equal(z.dauerhaft.paesse.rase1.fertig, true);
    assert.deepEqual([...z.dauerhaft.paesse.rase1.abgeholt].sort(), [0, 1]);
    assert.equal(z.dauerhaft.paesse.rase2.start, ENDE_FEST);
    assert.equal(aktiverPass(z, ENDE_FEST + 1000).pass.id, 'rase2');
    // neuer Spieler nach dem festen Ende: sofort Pass 2 mit vollen 14 Tagen
    const n = neu();
    const spaeter = ENDE_FEST + 5 * TAG;
    passSichern(n, spaeter);
    assert.equal(aktiverPass(n, spaeter).pass.id, 'rase2');
    assert.equal(n.dauerhaft.paesse.rase2.start, spaeter);
    assert.ok(Math.abs(passRest(n, spaeter) - 14 * 86400) < 1);
  } finally { delete pass.endeFest; }
});

test('Pass: 25 Stufen, 14 Tage, gültige Belohnungen, XP steigen', () => {
  assert.equal(pass.stufen.length, 25);
  assert.equal(pass.dauerTage, 14);
  for (const b of PAESSE.flatMap((p) => p.stufen)) { // ab 1.2.0: alle Pässe
    if (b.art === 'karte') assert.ok(charakterFuer(b.charakter), b.charakter);
    if (b.art === 'truhe') assert.ok(TRUHEN.some((t) => t.id === b.truhe), b.truhe);
    assert.ok(['segen', 'spenden', 'tempo', 'truhe', 'karte'].includes(b.art));
  }
  assert.equal(pass.stufen[0].art, 'karte'); // besondere Karte ganz am Anfang (Wunsch Lukas)
  for (let n = 2; n <= 25; n++) assert.ok(xpFuerStufe(pass, n) >= xpFuerStufe(pass, n - 1));
});

test('Pass startet beim ersten Start, endet nach 14 Tagen und verschwindet', () => {
  const z = neu();
  assert.equal(aktiverPass(z, T0), null);
  assert.equal(passSichern(z, T0), true);
  assert.ok(aktiverPass(z, T0));
  assert.ok(Math.abs(passRest(z, T0) - 14 * 86400) < 1);
  assert.equal(passSichern(z, T0 + TAG), false);
  assert.equal(aktiverPass(z, T0 + 14 * TAG), null); // Nachfolger erst nach passSichern angelegt
  passSichern(z, T0 + 14 * TAG);
  assert.equal(z.dauerhaft.paesse[AKTUELLER_PASS].fertig, true);
  // ab 1.2.0 (Wunsch Lukas): danach startet sofort der nächste Pass, XP zählen dort
  assert.equal(aktiverPass(z, T0 + 14 * TAG).pass.id, pass.folgt);
  assert.equal(z.dauerhaft.paesse[pass.folgt].start, T0 + 14 * TAG);
  const vorher = z.dauerhaft.paesse[AKTUELLER_PASS].xp;
  assert.ok(passXp(z, 'prestige', 1, T0 + 15 * TAG) > 0);
  assert.equal(z.dauerhaft.paesse[AKTUELLER_PASS].xp, vorher); // alter Pass bekommt keine XP mehr
  // nach dem letzten Pass: keiner mehr
  passSichern(z, T0 + 28 * TAG);
  assert.equal(aktiverPass(z, T0 + 28 * TAG), null);
  assert.equal(passXp(z, 'prestige', 1, T0 + 32 * TAG), 0);
});

test('Pass-Wechsel: Erreichtes, nicht Abgeholtes aus dem alten Pass wird gutgeschrieben', () => {
  assert.equal(pass.nachAblauf, 'gutschreiben');
  const z = neu();
  passSichern(z, T0);
  z.dauerhaft.paesse[AKTUELLER_PASS].xp = xpFuerStufe(pass, 1) + xpFuerStufe(pass, 2); // Stufe 1 + 2 erreicht
  const segen = z.dauerhaft.segen;
  passSichern(z, T0 + 14 * TAG + 1);
  assert.deepEqual([...z.dauerhaft.paesse[AKTUELLER_PASS].abgeholt].sort(), [0, 1]);
  assert.ok(z.dauerhaft.segen > segen); // Stufe 2 = Segen
  assert.ok(aktiverPass(z, T0 + 14 * TAG + 1));
});

test('Pass-XP, Stufen und Abholen', () => {
  const z = neu();
  passSichern(z, T0);
  // unabhängig von den Balancing-Werten: genau so viel XP wie Stufe 1 braucht
  passXp(z, 'prestige', 1, T0);
  while (z.dauerhaft.paesse[AKTUELLER_PASS].xp < xpFuerStufe(pass, 1)) passXp(z, 'korb', 1, T0);
  z.dauerhaft.paesse[AKTUELLER_PASS].xp = Math.min(z.dauerhaft.paesse[AKTUELLER_PASS].xp, xpFuerStufe(pass, 1) + xpFuerStufe(pass, 2) - 1);
  const f = passFortschritt(pass, z.dauerhaft.paesse[AKTUELLER_PASS]);
  assert.equal(f.stufe, 1);
  assert.equal(passAbholbar(z, T0), 1);
  const r = passAbholen(z, 0, T0);
  assert.equal(r.art, 'karte');
  assert.ok(z.dauerhaft.mitarbeiter.eva, 'Eva freigeschaltet');
  assert.equal(passAbholbar(z, T0), 0);
  assert.equal(passAbholen(z, 0, T0), null); // nicht doppelt
  assert.equal(passAbholen(z, 5, T0), null); // nicht erreicht
});

test('Boni zählen pro Durchlauf höchstens bonusMaxProLauf XP', () => {
  const z = neu();
  passSichern(z, T0);
  passXp(z, 'bonus', 500, T0);
  assert.equal(z.dauerhaft.paesse[AKTUELLER_PASS].xp, pass.xp.bonusMaxProLauf);
  passXp(z, 'bonus', 5, T0);
  assert.equal(z.dauerhaft.paesse[AKTUELLER_PASS].xp, pass.xp.bonusMaxProLauf);
  z.lauf.passBoniXp = 0; // neuer Durchlauf
  passXp(z, 'bonus', 3, T0);
  assert.equal(z.dauerhaft.paesse[AKTUELLER_PASS].xp, pass.xp.bonusMaxProLauf + 3);
});

test('Tempo-Belohnung startet sofort, Segen/Truhe werden gutgeschrieben', () => {
  const z = neu();
  passSichern(z, T0);
  z.dauerhaft.paesse[AKTUELLER_PASS].xp = 1e9; // alles erreicht
  const segenVorher = z.dauerhaft.segen;
  passAbholen(z, 1, T0); // Segen 5
  assert.equal(z.dauerhaft.segen, segenVorher + 5);
  assert.equal(passTempoFaktor(z, T0), 1);
  passAbholen(z, 2, T0); // Tempo ×2, 5 Min.
  assert.equal(passTempoFaktor(z, T0 + 1000), 2);
  assert.equal(passTempoFaktor(z, T0 + 5 * 60000 + 1), 1);
  const t = passAbholen(z, 3, T0, () => 0.99); // Holztruhe
  assert.equal(t.truhe, 'holz');
  assert.ok(t.karten.length > 0);
});

test('Pass bleibt bei Prestige, alter Spielstand ohne Pass lädt', () => {
  const z = neu();
  passSichern(z, T0);
  z.dauerhaft.paesse[AKTUELLER_PASS].xp = 100;
  z.lauf.passBoniXp = 20;
  // alter Stand ohne Felder
  const alt = neu();
  delete alt.dauerhaft.paesse; delete alt.dauerhaft.passTempo; delete alt.lauf.passBoniXp;
  ergaenzen(alt.lauf, alt.dauerhaft, MINISTRIES);
  assert.deepEqual(alt.dauerhaft.paesse, {});
  assert.equal(alt.lauf.passBoniXp, 0);
  // kaputte Werte
  z.dauerhaft.paesse[AKTUELLER_PASS].abgeholt = [0, 0, 99, 'x'];
  ergaenzen(z.lauf, z.dauerhaft, MINISTRIES);
  assert.deepEqual(z.dauerhaft.paesse[AKTUELLER_PASS].abgeholt, [0]);
  assert.equal(z.dauerhaft.paesse[AKTUELLER_PASS].xp, 100);
  // Prestige: Pass bleibt, Boni-Deckel startet neu
  z.lauf.ministries[z.lauf.plaetze[z.lauf.plaetze.length - 1]].stufe = 1e6;
  for (const id of z.lauf.plaetze) z.lauf.ministries[id].stufe = Math.max(1, z.lauf.ministries[id].stufe);
  if (prestige(z, MINISTRIES)) {
    assert.equal(z.dauerhaft.paesse[AKTUELLER_PASS].xp, 100);
    assert.equal(z.lauf.passBoniXp, 0);
  }
});

// ab 0.56.0 (Go Lukas 07.12.2026): Pass ohne Nachfolger – nach dem Ablauf 3 Tage nur noch abholen, dann verfällt der Rest
// ab 1.2.0: Abholfrist gibt es nur beim letzten Pass ohne Nachfolger (rase2); B = Start von rase2
test('Pass: Abholfrist nach dem Ablauf (letzter Pass) – keine neuen XP, Erreichtes 3 Tage abholbar, dann weg', async () => {
  const { sichtbarerPass, passAbholfrist } = await import('../js/logik/pass.js');
  const letzter = PAESSE.find((p) => p.id === pass.folgt);
  assert.equal(letzter.abholTage, 3);
  assert.equal(letzter.folgt, null);
  const B = T0 + pass.dauerTage * TAG;
  const z = neu();
  passSichern(z, T0); passSichern(z, B);
  passXp(z, 'prestige', 10, B + TAG); // 350 XP → einige Stufen erreicht
  const ende = B + letzter.dauerTage * TAG;
  const offen = passAbholbar(z, B + TAG);
  assert.ok(offen >= 3);
  // nach dem Ablauf: kein aktiver Pass, keine XP, aber sichtbar und abholbar
  passSichern(z, ende + 1000);
  assert.equal(aktiverPass(z, ende + 1000), null);
  assert.equal(passXp(z, 'prestige', 1, ende + 1000), 0);
  assert.ok(sichtbarerPass(z, ende + 1000).frist > 0);
  assert.equal(passAbholbar(z, ende + 1000), offen);
  assert.ok(Math.abs(passRest(z, ende + 1000) - (3 * TAG - 1000) / 1000) < 1);
  assert.ok(passAbholen(z, 0, ende + TAG));
  assert.equal(passAbholbar(z, ende + TAG), offen - 1);
  // gesperrte Stufen bleiben gesperrt
  assert.equal(passAbholen(z, letzter.stufen.length - 1, ende + TAG), null);
  // nach der Frist: alles weg, Rest verfällt
  const nach = ende + 3 * TAG;
  assert.equal(sichtbarerPass(z, nach), null);
  assert.equal(passAbholbar(z, nach), 0);
  assert.equal(passAbholen(z, 1, nach), null);
  assert.equal(passRest(z, nach), 0);
  // alles abgeholt → Symbol verschwindet sofort, auch in der Frist
  const y = neu();
  passSichern(y, T0); passSichern(y, B);
  passXp(y, 'prestige', 3, B + TAG);
  for (let i = 0; i < letzter.stufen.length; i++) passAbholen(y, i, B + TAG);
  assert.equal(passAbholfrist(y, ende + 1000), null);
  assert.equal(sichtbarerPass(y, ende + 1000), null);
});
