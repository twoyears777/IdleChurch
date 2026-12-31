// Tests: Einstieg neuer Spieler (ab 1.35.0, Wunsch Lukas 31.12.2026) – Anleitung und anonyme Zähler
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { MINISTRIES } from '../js/inhalte/ministries/index.js';
import { EINSTIEG } from '../js/inhalte/einstieg.js';
import { TEXTE } from '../js/inhalte/texte.js';
import { laden, speichern } from '../js/logik/speicher.js';
import { einstiegSchritt, einstiegOhneQuests, einstiegBeenden, einstiegMeilensteine, einstiegPruefen, tageZwischen } from '../js/logik/einstieg.js';

const speicherAttrappe = () => { const m = new Map(); return { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, v), removeItem: (k) => m.delete(k) }; };
const neu = () => { const { lauf, dauerhaft } = laden(MINISTRIES, speicherAttrappe()); return { lauf, dauerhaft }; };
const p = (z, i) => z.lauf.ministries[z.lauf.plaetze[i]];

test('Einstieg: neuer Spielstand bekommt die Anleitung, Schritte nacheinander', () => {
  const z = neu();
  assert.equal(z.dauerhaft.einstieg.fertig, false);
  assert.equal(einstiegSchritt(z), 'muenze');
  assert.equal(einstiegOhneQuests(z), true);
  z.lauf.spenden = 1.3;
  assert.equal(einstiegSchritt(z), 'stufe');
  p(z, 0).stufe = EINSTIEG.stufeZiel;
  assert.equal(einstiegSchritt(z), 'bauen');
  p(z, 1).stufe = 1;
  assert.equal(einstiegSchritt(z), 'auto');
  p(z, 0).automatisch = true;
  assert.equal(einstiegSchritt(z), 'quest');
  assert.equal(einstiegOhneQuests(z), false);
  z.dauerhaft.zaehler.quests = 1;
  assert.equal(einstiegSchritt(z), 'ziel');
  assert.equal(einstiegBeenden(z), true);
  assert.equal(einstiegSchritt(z), null);
  assert.equal(einstiegBeenden(z), false);
});

test('Einstieg: alter Spielstand (ohne Eintrag) sieht nichts und wird nie gezählt', () => {
  const s = speicherAttrappe();
  const { lauf, dauerhaft } = laden(MINISTRIES, s);
  delete dauerhaft.einstieg;
  speichern({ lauf, dauerhaft }, Date.now(), s);
  const z = laden(MINISTRIES, s);
  assert.equal(z.dauerhaft.einstieg.fertig, true);
  assert.equal(z.dauerhaft.einstieg.alt, true);
  assert.equal(einstiegSchritt(z), null);
  assert.deepEqual(einstiegMeilensteine(z, Date.now()), []);
  assert.deepEqual(einstiegPruefen('kaputt'), { start: 0, fertig: true, alt: true, gezaehlt: [] });
});

test('Einstieg: Meilensteine je Art nur einmal, Tag 2 und Tag 7 nach Kalendertagen', () => {
  const z = neu();
  const start = z.dauerhaft.einstieg.start;
  assert.deepEqual(einstiegMeilensteine(z, start), ['neu']);
  assert.deepEqual(einstiegMeilensteine(z, start), []);
  z.lauf.spenden = 1; p(z, 1).stufe = 1;
  assert.deepEqual(einstiegMeilensteine(z, start), ['muenze', 'bauen']);
  assert.deepEqual(einstiegMeilensteine(z, start + 86400000), ['tag2']);
  assert.deepEqual(einstiegMeilensteine(z, start + 7 * 86400000), ['tag7']);
  z.dauerhaft.prestige = 1;
  assert.deepEqual(einstiegMeilensteine(z, start + 7 * 86400000), ['stufe', 'auto', 'quest', 'prestige']);
  for (const a of z.dauerhaft.einstieg.gezaehlt) assert.ok(EINSTIEG.arten.includes(a));
  assert.equal(tageZwischen(new Date(2026, 11, 31, 23, 59).getTime(), new Date(2027, 0, 1, 0, 1).getTime()), 1);
});

test('Einstieg: Spielstand übersteht Speichern/Laden', () => {
  const s = speicherAttrappe();
  const z = laden(MINISTRIES, s);
  einstiegMeilensteine(z, Date.now());
  speichern(z, Date.now(), s);
  const z2 = laden(MINISTRIES, s);
  assert.equal(z2.dauerhaft.einstieg.start, z.dauerhaft.einstieg.start);
  assert.deepEqual(z2.dauerhaft.einstieg.gezaehlt, ['neu']);
  assert.equal(z2.dauerhaft.einstieg.fertig, false);
});

test('Einstieg: Texte für jeden Schritt, Arten passen zum SQL', () => {
  for (const s of EINSTIEG.schritte) assert.equal(typeof TEXTE.einstieg.schritte[s]('A', 'B'), 'string', s);
  const sql = readFileSync(new URL('../werkzeuge/sql/supabase-1.35.0-einstieg.sql', import.meta.url), 'utf8');
  for (const a of EINSTIEG.arten) assert.ok(sql.includes(`'${a}'`), a);
});

test('Einstieg 1.35.0: erster Durchlauf neuer Spieler mit ganzen Zahlen, alte Stände und nach Prestige unverändert', async () => {
  const { aktiveMinistries } = await import('../js/logik/plaetze.js');
  const { ertrag, autoPreis } = await import('../js/logik/spiel.js');
  const { preis } = await import('../js/logik/formeln.js');
  const ganz = (x) => Number.isInteger(x) && x >= 1;
  const z = neu();
  const [m1, m2] = aktiveMinistries(z);
  assert.equal(m1.rund, true);
  for (let st = 1; st < 30; st++) {
    assert.ok(ganz(preis(m1, st)), `Stufe ${st}`);
    assert.equal(preis(m1, st, 5), [0, 1, 2, 3, 4].reduce((s, i) => s + preis(m1, st + i), 0), `MAX = 5× +1 ab Stufe ${st}`);
  }
  z.lauf.ministries[m1.id].stufe = 1;
  for (let st = 1; st < 30; st++) assert.ok(ganz(ertrag(z, m1, st)), `Ertrag ${st}`);
  assert.ok(ganz(m2.freischaltKosten));
  assert.ok(ganz(autoPreis(z, m1)));
  // alter Spielstand: wie bisher
  const alt = neu(); alt.dauerhaft.einstieg = einstiegPruefen(null);
  assert.ok(!aktiveMinistries(alt)[0].rund);
  // nach dem ersten Prestige: wie bisher
  const nach = neu(); nach.dauerhaft.prestige = 1;
  assert.ok(!aktiveMinistries(nach)[0].rund);
});
