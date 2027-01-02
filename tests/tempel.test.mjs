// Minispiel „Salomos Tempel“ (ab 1.44.0). Ausführen: npm test
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { TEMPEL as T } from '../js/inhalte/tempel.js';
import { TEXTE } from '../js/inhalte/texte.js';
import { TEMPEL_BAU, TEMPEL_STEINE } from '../design/tempel.js';
import {
  laufStarten, laufSchritt, schieben, drehen, absetzen, landeZeile, gedreht, fallSek, teileFertig, laufAbschliessen,
  tempelErgaenzen, tempelPreise, punkteVormerken, punkteOffen, punkteAntwort,
} from '../js/logik/tempel.js';

const lies = (p) => readFileSync(new URL('../' + p, import.meta.url), 'utf8');
const stein = (bild, x = 0, y = 0) => ({ nr: 99, id: 'test', art: 'hell', x, y, zellen: bild.flatMap((z, b) => [...z].flatMap((c, a) => (c === '#' ? [[a, b]] : []))) });
const fuellen = (l, y, ohne = []) => { l.feld[y] = l.feld[y].map((_, x) => (ohne.includes(x) ? null : { nr: 1, art: 'hell' })); };

test('Tempel: eigene Formen – keine aus vier Steinen, alle mit Aussehen, jeder Tempelteil mit Bild und Text', () => {
  for (const f of T.formen) {
    assert.notEqual(f.bild.join('').replaceAll('.', '').length, 4, f.id);
    assert.ok(TEMPEL_STEINE[f.art], f.art);
  }
  for (const id of T.teile) {
    assert.ok(TEMPEL_BAU.includes(`class="tp-teil" data-tp-teil="${id}"`), id);
    assert.ok(TEXTE.tempel.teile[id], id);
  }
  assert.ok(!/tetris/i.test(JSON.stringify(TEXTE.tempel)));
});

test('Tempel: gleiche Saat = gleiche Steine, nie zweimal dieselbe Form hintereinander, schwere Formen erst später', () => {
  const folge = (saat) => { const l = laufStarten(saat), f = []; for (let i = 0; i < 60; i++) { f.push(l.stein.id); l.feld.forEach((r) => r.fill(null)); absetzen(l); } return f; };
  assert.deepEqual(folge(5), folge(5));
  assert.notDeepEqual(folge(5), folge(6));
  const f = folge(7);
  f.forEach((id, i) => { if (i) assert.notEqual(id, f[i - 1]); });
  const frueh = new Set(T.formen.filter((x) => x.ab > 0).map((x) => x.id));
  assert.ok(f.every((id) => !frueh.has(id)));
});

test('Tempel: vier Mal drehen ist wieder wie vorher, am Rand rückt der Stein ins Feld', () => {
  for (const f of T.formen) {
    const z = stein(f.bild).zellen, sortiert = (a) => a.map(String).sort();
    assert.deepEqual(sortiert(gedreht(gedreht(gedreht(gedreht(z))))), sortiert(z));
  }
  const l = laufStarten(1);
  l.stein = stein(['#', '#', '#'], T.spalten - 1, 3);
  assert.equal(drehen(l), true);
  assert.ok(l.stein.zellen.every(([x]) => l.stein.x + x < T.spalten));
});

test('Tempel: schieben bleibt im Feld und geht nicht durch Steine', () => {
  const l = laufStarten(1);
  l.stein = stein(['##'], 0, 5);
  assert.equal(schieben(l, -1), false);
  assert.equal(schieben(l, 1), true);
  l.feld[5][3] = { nr: 1, art: 'hell' };
  assert.equal(schieben(l, 1), false);
  assert.equal(l.stein.x, 1);
});

test('Tempel: volle Reihe zählt, leuchtet kurz und verschwindet, darüber rutscht alles nach', () => {
  const l = laufStarten(1), u = T.reihen - 1;
  fuellen(l, u, [0]); l.feld[u - 1][5] = { nr: 2, art: 'gold' };
  l.stein = stein(['#'], 0, 0);
  assert.equal(landeZeile(l), u);
  const r = absetzen(l);
  assert.equal(r.reihen, 1);
  assert.equal(l.punkte, T.punkteStein + T.punkteReihe[1]);
  assert.ok(l.raeumt);
  assert.equal(schieben(l, 1), false, 'solange sie leuchtet, bewegt sich nichts');
  for (let i = 0; i < 40 && l.raeumt; i++) laufSchritt(l, 1 / 60);
  assert.equal(l.raeumt, null);
  assert.equal(l.feld.length, T.reihen);
  assert.deepEqual(l.feld[u].map((z) => z?.art ?? null), Array.from({ length: T.spalten }, (_, x) => (x === 5 ? 'gold' : null)));
  assert.ok(l.stein);
});

test('Tempel: mehr Reihen auf einmal lohnen sich, Teile kommen nacheinander, Bonus für den fertigen Tempel nur einmal', () => {
  T.punkteReihe.forEach((p, n) => { if (n > 1) assert.ok(p / n > T.punkteReihe[n - 1] / (n - 1)); });
  const hoch = Math.max(...T.formen.flatMap((f) => [f.bild.length, f.bild[0].length]));
  assert.equal(T.punkteReihe.length - 1, hoch);
  assert.equal(teileFertig(T.reihenProTeil - 1), 0);
  assert.equal(teileFertig(1e6), T.teile.length);
  const l = laufStarten(1); l.reihen = T.reihenProTeil * T.teile.length - 1;
  const voll = () => { fuellen(l, T.reihen - 1, [0]); l.raeumt = null; l.stein = stein(['#'], 0, 0); return absetzen(l); };
  const a = voll();
  assert.equal(a.fertig, true); assert.equal(a.teil, 'gold');
  const b = voll();
  assert.equal(b.fertig, false); assert.equal(b.teil, null);
});

test('Tempel: Tempo steigt bis zum Höchstwert; wer nichts tut, ist irgendwann fertig', () => {
  assert.equal(fallSek(0), T.fallStart);
  assert.ok(fallSek(T.reihenProStufe) < T.fallStart);
  assert.equal(fallSek(1e6), T.fallMin);
  const l = laufStarten(3);
  for (let i = 0; i < 60 * 600 && !l.vorbei; i++) laufSchritt(l, 1 / 60);
  assert.equal(l.vorbei, true);
  assert.equal(absetzen(l), null);
  assert.equal(drehen(l), false);
});

test('Tempel: aufliegender Stein lässt sich kurz schieben, aber nicht endlos hinauszögern', () => {
  const l = laufStarten(1);
  l.stein = stein(['##'], 2, T.reihen - 1);
  let zeit = 0, r = 1;
  while (l.stein?.nr === 99 && zeit < 60) { laufSchritt(l, 0.05); zeit += 0.05; if (schieben(l, r)) r = -r; }
  assert.ok(zeit >= T.ablageSek - 0.01);
  assert.ok(zeit <= T.ablageSek * (T.ablageNeuMax + 2));
});

test('Tempel: Bestwert, alte und kaputte Spielstände, Nachsenden ohne Netz', () => {
  const z = { dauerhaft: { tempel: { best: 'x', laeufe: -1 } } };
  tempelErgaenzen(z.dauerhaft);
  assert.deepEqual(z.dauerhaft.tempel, { best: 0, laeufe: 0 });
  const l = laufStarten(1); l.punkte = 500;
  assert.equal(laufAbschliessen(z, l).neuerBest, true);
  l.punkte = 200;
  assert.deepEqual(laufAbschliessen(z, l), { punkte: 200, reihen: 0, teile: 0, best: 500, neuerBest: false });
  punkteVormerken(z, 500); punkteAntwort(z, 500, null); punkteAntwort(z, 500, { fehler: 'zu_frueh' });
  assert.equal(punkteOffen(z), 500);
  punkteAntwort(z, 500, { ok: true });
  assert.equal(punkteOffen(z), 0);
});

test('Tempel: Server und Spiel nutzen dieselben Zahlen, Preise enden zur Stichzeit', () => {
  const melden = lies('werkzeuge/sql/supabase-1.44.0-tempel.sql'), preise = lies('werkzeuge/sql/supabase-1.44.0-tempel-preise.sql');
  assert.ok(melden.includes(`p_punkte > ${T.punkteMax} `));
  const fall = preise.slice(preise.indexOf('case when platz = 1'), preise.indexOf('as segen'));
  assert.deepEqual([...fall.matchAll(/then (\d+)|else (\d+)/g)].map((m) => Number(m[1] || m[2])), T.belohnung.plaetze.map((s) => s.segen));
  const bis = Date.parse(T.belohnung.bis);
  assert.equal(bis, Date.parse(preise.match(/timestamptz '([^']+)'/)[1].replace(' ', 'T') + ':00'));
  assert.ok(tempelPreise(bis - 1)); assert.equal(tempelPreise(bis), null);
  assert.ok(TEXTE.tempel.preise.includes('06.01., 18 Uhr'));
});
