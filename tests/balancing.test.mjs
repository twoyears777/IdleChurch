// Prüft das Balancing-Werkzeug (werkzeuge/balancing.mjs, ab 0.22.0): Export, Probe, Ändern einer Zahl, Rundlauf.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, writeFileSync, mkdtempSync, cpSync, rmSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { exportiere, aendere, sammle, alsTsv, dateiListe, OHNE_WERTE } from '../werkzeuge/balancing.mjs';
import { saeen } from './hilfen.mjs';
saeen(); // fester Seed: Tests hängen nicht vom echten Zufall ab

const WURZEL = new URL('..', import.meta.url).pathname;

function kopie() {
  const dir = mkdtempSync(join(tmpdir(), 'balancing-'));
  cpSync(join(WURZEL, 'js/inhalte'), join(dir, 'js/inhalte'), { recursive: true });
  cpSync(join(WURZEL, 'package.json'), join(dir, 'package.json'));
  return dir;
}
const lies = (dir, d) => readFileSync(join(dir, d), 'utf8');

test('Export liefert Werte für alle Dateien und alle Reiter', () => {
  const zeilen = exportiere(WURZEL);
  const tabs = new Set(zeilen.map((z) => z.tab));
  for (const t of ['Regeln', 'Plätze', 'Ministries', 'Charaktere', 'Truhen & Quests', 'Erfolge']) assert.ok(tabs.has(t), t);
  const dateien = new Set(zeilen.map((z) => z.datei));
  for (const { datei, tab } of dateiListe(WURZEL)) {
    // Charaktere ohne Zahlen (z. B. nur id/Name) haben keine Zeilen, alle anderen Dateien schon
    // ab 0.35.1: Ministries ohne Seltenheits-/Startwerte haben keine Zahlen mehr (Level-Boni entfallen)
    if (tab !== 'Charaktere' && tab !== 'Ministries') assert.ok(dateien.has(datei), datei);
  }
  for (const z of zeilen) {
    assert.ok(z.pfad && z.datei && z.was, JSON.stringify(z));
    assert.ok(['number', 'boolean', 'string'].includes(typeof z.wert));
  }
  const pfade = new Set(zeilen.map((z) => `${z.datei} ${z.pfad}`));
  assert.equal(pfade.size, zeilen.length, 'Pfade sind eindeutig');
  const f = (d, p) => zeilen.find((z) => z.datei === d && z.pfad === p);
  assert.equal(f('js/inhalte/regeln.js', 'REGELN.kartenFuerLevel[0]').wert, 5);
  assert.match(f('js/inhalte/regeln.js', 'REGELN.kartenFuerLevel[0]').was, /Lv\. 2/);
  assert.equal(f('js/inhalte/plaetze.js', 'PLAETZE[2].kostenFaktor').wert, 1.147);
  assert.match(f('js/inhalte/plaetze.js', 'PLAETZE[2].kostenFaktor').was, /^Platz 3/);
  assert.equal(f('js/inhalte/pruefungen.js', 'GABEN.orgel.start').wert, 1.25); // ab 0.35.1 statt karte.level
  assert.equal(f('js/inhalte/mitarbeiter/daniel.js', 'zeitKarten[4].minuten').wert, 50);
  assert.equal(f('js/inhalte/ministries/kirchencafe.js', 'start').wert, false);
  assert.ok(alsTsv(zeilen).split('\n')[0].startsWith('tab\tdatei\tpfad'));
});

test('Exportierte Werte stimmen mit den echten Modulen überein', async () => {
  const zeilen = exportiere(WURZEL);
  const holen = (o, pfad) => pfad.split(/\.|(?=\[)/).filter(Boolean).reduce((x, s) => x[s.startsWith('[') ? Number(s.slice(1, -1)) : s], o);
  const module = new Map();
  for (const z of zeilen) {
    if (!module.has(z.datei)) module.set(z.datei, await import(new URL('../' + z.datei, import.meta.url)));
    const m = module.get(z.datei);
    const [erst] = z.pfad.split(/(?=[.[])/);
    const echt = m[erst.replace(/^\./, '')] !== undefined ? holen(m, z.pfad) : holen(m.default, z.pfad);
    assert.equal(echt, z.wert, `${z.datei} ${z.pfad}`);
  }
});

test('apply --probe klappt für einen Wert pro Reiter und schreibt nichts', async () => {
  const dir = kopie();
  try {
    const vorher = new Map(dateiListe(dir).map((d) => [d.datei, lies(dir, d.datei)]));
    const liste = [
      ['js/inhalte/regeln.js', 'REGELN.tempoFaktor', 4],
      ['js/inhalte/plaetze.js', 'PLAETZE[0].basisKosten', '5,5'],
      ['js/inhalte/ministries/senioren.js', 'startSpendenFaktor', 2.5], // ab 0.35.1 statt karte.level
      ['js/inhalte/mitarbeiter/david.js', 'zeitSegen[0].segen', 2],
      ['js/inhalte/truhen.js', 'TRUHEN[0].preisSegen', 12],
      ['js/inhalte/erfolge.js', 'ERFOLGE.belohnungen[0]', 2],
    ].map(([datei, pfad, neu]) => ({ datei, pfad, neu }));
    const res = await aendere(liste, { wurzel: dir, probe: true });
    assert.equal(res.geaendert, 6);
    for (const [d, q] of vorher) assert.equal(lies(dir, d), q, d);
  } finally { rmSync(dir, { recursive: true, force: true }); }
});

test('apply ändert genau ein Zahl-Literal (Kopie)', async () => {
  const dir = kopie();
  try {
    const d = 'js/inhalte/plaetze.js';
    const alt = lies(dir, d);
    await aendere([{ datei: d, pfad: 'PLAETZE[2].kostenFaktor', neu: '1,2' }], { wurzel: dir });
    const neu = lies(dir, d);
    assert.equal(neu, alt.replace('kostenFaktor: 1.147', 'kostenFaktor: 1.2'));
    const z = exportiere(dir).filter((x) => x.datei === d);
    assert.equal(z.find((x) => x.pfad === 'PLAETZE[2].kostenFaktor').wert, 1.2);
    // Ja/Nein ändern und Kommentar bleibt
    const m = 'js/inhalte/ministries/senioren.js';
    await aendere([{ datei: m, pfad: 'start', neu: 'ja' }], { wurzel: dir });
    assert.ok(lies(dir, m).includes('start: true,   // ab 0.16.0 (Lukas)'));
  } finally { rmSync(dir, { recursive: true, force: true }); }
});

test('apply: Fehler setzt zurück bzw. bricht ab, Warnungen brechen nicht ab', async () => {
  const dir = kopie();
  try {
    const d = 'js/inhalte/regeln.js';
    const alt = lies(dir, d);
    await assert.rejects(aendere([{ datei: d, pfad: 'REGELN.tempoFaktor', neu: 'abc' }], { wurzel: dir }), /keine Zahl/);
    await assert.rejects(aendere([{ datei: d, pfad: 'REGELN.gibtesnicht', neu: 1 }], { wurzel: dir }), /nicht gefunden/);
    await assert.rejects(aendere([{ datei: d, pfad: 'REGELN.seltenheiten[0]', neu: 1 }], { wurzel: dir }), /nicht gefunden/);
    await assert.rejects(aendere([{ datei: d, pfad: 'REGELN.tempoFaktor', neu: 'ja' }], { wurzel: dir }), /keine Zahl/);
    assert.equal(lies(dir, d), alt);
    const res = await aendere([{ datei: d, pfad: 'REGELN.tempoFaktor', neu: 0 }, { datei: d, pfad: 'REGELN.karrenSegen', neu: 500 }], { wurzel: dir, probe: true });
    assert.equal(res.warnungen.length, 2);
  } finally { rmSync(dir, { recursive: true, force: true }); }
});

test('Rundlauf: Export → apply mit gleichen Werten ändert nichts', async () => {
  const dir = kopie();
  try {
    const vorher = new Map(dateiListe(dir).map((d) => [d.datei, lies(dir, d.datei)]));
    const zeilen = exportiere(dir).filter((z) => z.aenderbar !== false);
    const res = await aendere(zeilen.map((z) => ({ datei: z.datei, pfad: z.pfad, neu: z.wert })), { wurzel: dir });
    assert.equal(res.geaendert, 0);
    for (const [d, q] of vorher) assert.equal(lies(dir, d), q, d);
    // Jede Zahl einzeln um +1 geändert: Datei unterscheidet sich nur an dieser Stelle
    const stichprobe = zeilen.filter((_, i) => i % 40 === 0 && typeof zeilen[i].wert === 'number');
    for (const z of stichprobe) {
      await aendere([{ datei: z.datei, pfad: z.pfad, neu: z.wert + 1 }], { wurzel: dir });
      const neu = lies(dir, z.datei), alt = vorher.get(z.datei);
      const s = sammle(alt).blaetter.find((b) => b.pfad === z.pfad);
      assert.equal(neu, alt.slice(0, s.start) + String(z.wert + 1) + alt.slice(s.end), z.pfad);
      writeFileSync(join(dir, z.datei), alt);
    }
  } finally { rmSync(dir, { recursive: true, force: true }); }
});

test('Parser: Kommentare, Strings, Ausdrücke und Funktionen werden sauber übersprungen', () => {
  const q = `// 5 Zahlen im Kommentar
export const A = {
  a: 1, // 99
  /* b: 2 */ b: -3.5,
  s: 'x: 4, y: 5', t: \`\${1 + 2} 7\`,
  e: 60*60, f: (x) => x * 2, g: [1, 3],
  h: { i: true, j: null, 'k-l': 1e3 },
};
export default { z: 7 };`;
  const b = sammle(q).blaetter.map((x) => [x.pfad, x.typ, x.wert]);
  assert.deepEqual(b, [['A.a', 'zahl', 1], ['A.b', 'zahl', -3.5], ['A.e', 'ausdruck', '60*60'], ['A.g[0]', 'zahl', 1], ['A.g[1]', 'zahl', 3],
    ['A.h.i', 'bool', true], ['A.h.k-l', 'zahl', 1000], ['z', 'zahl', 7]]);
});

// ab 0.33.0 (Auftrag Lukas: alles Balancing an einem Ort): Keine Inhalts-Datei darf am Werkzeug vorbeigehen.
test('Jede Datei in js/inhalte/ (außer Texten und Listen) steht im Balancing-Werkzeug', () => {
  const alle = [];
  const lauf = (rel) => {
    for (const e of readdirSync(join(WURZEL, rel), { withFileTypes: true })) {
      if (e.isDirectory()) { if (e.name !== 'texte') lauf(`${rel}/${e.name}`); } // js/inhalte/texte/ = Teile von texte.js
      else if (e.name.endsWith('.js') && !OHNE_WERTE.includes(e.name)) alle.push(`${rel}/${e.name}`);
    }
  };
  lauf('js/inhalte');
  const bekannt = new Set(dateiListe().map((d) => d.datei));
  assert.deepEqual(alle.filter((d) => !bekannt.has(d)), [], 'Datei fehlt im Balancing-Werkzeug (werkzeuge/balancing.mjs → dateiListe)');
  const mitWerten = new Set(exportiere().map((z) => z.datei));
  for (const d of ['js/inhalte/pass.js', 'js/inhalte/kartenshop.js', 'js/inhalte/trades.js', 'js/inhalte/events/weihnachten-2026.js']) assert.ok(mitWerten.has(d), d);
});
