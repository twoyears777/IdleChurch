// Tests (ab 1.28.0): Runden melden (js/logik/matchmeldung.js), Hinweis dazu und die Ankündigung „Neuer Modus“. Läuft mit: npm test
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { rundenKennung, rundeMeldung } from '../js/logik/matchmeldung.js';
import { TEXTE_MATCH } from '../js/inhalte/texte/match.js';
const TEXTE = TEXTE_MATCH.match;
import { MATCH_ANKUENDIGUNG as Z } from '../design/match.js';
const lies = (p) => readFileSync(new URL(`../${p}`, import.meta.url), 'utf8');

test('Kennung: mit Freunden für alle gleich, allein jedes Mal neu, passt zur Prüfung im SQL', () => {
  assert.equal(rundenKennung('2F8Y5Y', 3), '2F8Y5Y-3');
  const a = rundenKennung(), b = rundenKennung(); assert.notEqual(a, b); assert.match(a, /^solo-[0-9a-f]{24}$/);
  const muster = new RegExp(/kennung[^\n]*~ '([^']+)'/.exec(lies('werkzeuge/sql/supabase-1.28.0-match-daten.sql'))[1]);
  for (const k of [a, '2F8Y5Y-1', '2F8Y5Y-120']) assert.match(k, muster, k);
});

test('Meldung: Bots ohne Namen (auch Bot 0), Gäste mit Namen, Ergebnis nur mit gültigen Zahlen', () => {
  const plaetze = [{ name: 'Anna', figur: 'mose' }, { name: 'Emil', figur: 'jakob' }, { bot: 0, figur: 'paulus', name: 'geheim' }, { bot: 2, figur: 'isaak' }], runde = { kennung: 'ABCDEF-1', art: 'freunde', version: '1.28.0', ich: 0, plaetze };
  const start = rundeMeldung(runde); assert.equal(start.ergebnis, undefined);
  assert.deepEqual(start.plaetze, [{ name: 'Anna', figur: 'mose' }, { name: 'Emil', figur: 'jakob' }, { bot: true, figur: 'paulus' }, { bot: true, figur: 'isaak' }]);
  const ende = rundeMeldung(runde, { sek: 73.6, plaetze: [{ platz: 1, ko: 2 }, null, { platz: 3 }, { platz: 2, ko: 40 }] });
  assert.deepEqual(ende.ergebnis, { sek: 74, plaetze: [{ platz: 1, ko: 2 }, { platz: 0, ko: 0 }, { platz: 3, ko: 0 }, { platz: 2, ko: 9 }] });
  assert.equal(rundeMeldung(runde, { sek: NaN, plaetze: [] }).ergebnis.sek, 0);
});

test('Hinweis (Text Lukas) und Erfassung hängen am selben Schalter, die Gästeseite meldet nie', () => {
  assert.equal(TEXTE.daten, 'Beim Nutzen von Live-Matches werden Spieldaten zur Entwicklung und Optimierung an uns weitergegeben.');
  assert.match(lies('js/start.js'), /matchdaten/); assert.match(lies('js/system/matchmeldung.js'), /matchDaten === 'an' && !\('allein' in/);
  for (const d of ['js/match.js', 'js/matchfreunde.js']) assert.match(lies(d), /daten: matchDatenAn\(\)/, d);
});

test('Ankündigung: Texte vollständig, Reihenfolge der Show stimmt, nur bei Schalter match, nichts Schweres fürs iPhone', () => {
  const T = TEXTE.ankuendigung; for (const k of ['id', 'vorher', 'tippen', 'band', 'satz', 'knopf', 'spaeter']) assert.ok(T[k], k); assert.ok(T.merkmale.includes('Testversion'));
  assert.ok(Z.bandMs < Z.figurAbMs && Z.figurAbMs + 3 * Z.figurAlleMs + Z.einschlagMs < Z.logoMs && Z.logoMs < Z.fussMs, 'Band, vier Figuren, Logo, Knopf');
  const main = lies('js/main.js'); assert.match(main, /ankuendigungGeprueft \|\| [^;]*!schalterAn\('match'\)\) return;/);
  const css = lies('design/elemente-17u-ankuendigung.css'); assert.doesNotMatch(css, /filter:|mask|conic-gradient|\d+vmax/, 'Filter, Masken und riesige Flächen haben das iPhone schon abstürzen lassen');
  const js = lies('js/ansicht/matchankuendigung.js'); for (const b of ['strahlen', 'logo', 'wueste', 'sturm0', 'sturm1', 'mose-gross', 'paulus-gross', 'jakob-gross', 'isaak-gross']) assert.ok(existsSync(new URL(`../assets/match/${b}.webp`, import.meta.url)), b); assert.match(js, /classList\.remove\('fenster-auf', 'welt-verdeckt'\)/);
});
