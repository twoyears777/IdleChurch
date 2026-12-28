// Tests (ab 1.28.0): Runden melden (js/logik/matchmeldung.js), Hinweis dazu und die Ankündigung „Neuer Modus“. Läuft mit: npm test
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync, statSync } from 'node:fs';
import { rundenKennung, rundeMeldung } from '../js/logik/matchmeldung.js';
import { TEXTE_MATCH } from '../js/inhalte/texte/match.js';
import { MATCH } from '../js/inhalte/match.js';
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

test('Ankündigung: Texte vollständig und wahr, Reihenfolge der Show stimmt, nur bei Schalter match, nichts Schweres fürs iPhone', () => {
  const T = TEXTE.ankuendigung; for (const k of ['id', 'neu', 'auf', 'tippen', 'jericho', 'satz', 'knopf', 'spaeter']) assert.ok(T[k], k); assert.ok(T.merkmale.includes('Testversion'));
  assert.deepEqual(Object.keys(T.taten), Object.keys(TEXTE.figuren), 'jede Figur hat ihren Satz');
  assert.ok(T.satz.startsWith(`${MATCH.karte.join('').split('P').length - 1} Spieler. ${MATCH.leben} Leben.`), 'Zahlen im Satz passen zu den Regeln'); assert.equal(MATCH.posaunen.anzahl, 7);
  assert.ok(Z.trefferMs < Z.figurAlleMs && 4 * Z.figurAlleMs <= Z.jerichoMs && Z.jerichoMs < Z.posauneAbMs && Z.posauneAbMs + 6 * Z.posauneAlleMs < Z.fallMs && Z.fallMs < Z.logoMs && Z.logoMs + Z.einschlagMs < Z.fussMs, 'vier Angriffe, sieben Posaunen, Mauerfall, Logo, Knopf');
  assert.ok(Z.vonSelbstMs + Z.fussMs <= 9500, 'nach gut neun Sekunden steht der Knopf da, auch ohne Tippen');
  const main = lies('js/main.js'); assert.match(main, /ankuendigungGeprueft \|\| [^;]*!schalterAn\('match'\) \|\| !frei\(\)\) return;/);
  const css = lies('design/elemente-17u-ankuendigung.css'); assert.doesNotMatch(css, /filter:|mask|clip-path|conic-gradient|\d+vmax/, 'Filter, Masken und riesige Flächen haben das iPhone schon abstürzen lassen');
  const js = lies('js/ansicht/matchankuendigung.js'); assert.match(js, /classList\.remove\('fenster-auf', 'welt-verdeckt'\)/);
  const bilder = [...js.match(/const BILDER = \[(.*?), \.\.\./)[1].matchAll(/'([^']+)'/g)].map((m) => m[1]).concat(Object.keys(T.taten).flatMap((f) => [`kampf-${f}`, `${f}-gross`])); assert.ok(bilder.length > 18);
  let neu = 0; for (const b of bilder) { const u = new URL(`../assets/match/${b}.webp`, import.meta.url); assert.ok(existsSync(u), b); if (/^(kampf|flut|wurf|hand|krug-gross|platsch|jericho|strahlen)/.test(b)) neu += statSync(u).size; } assert.ok(neu < 200 * 1024, `Bilder nur für die Ankündigung: ${Math.round(neu / 1024)} KB`);
});
