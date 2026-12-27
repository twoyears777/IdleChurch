// Version der Match-Regeln: Prüfsumme über alles, was Handy und Server gemeinsam rechnen (Raum, Gast, Nachrichten, Regeln, Werte). Steht als VERSION in js/logik/matchpost.js.
// Ändert sich davon etwas, müssen offene Handys neu laden, sonst rechnen sie anders als der Server. Aussehen und Texte zählen nicht mit.
// Läuft mit „npm run dateien“; tests/matchnetz.test.mjs prüft, dass sie stimmt.
import { createHash } from 'node:crypto';
import { readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';

const W = path.join(import.meta.dirname, '../..'), POST = 'js/logik/matchpost.js', ZEILE = /export const VERSION = \d+;/;
const lesen = (d) => readFileSync(path.join(W, d), 'utf8');
// Alle Module, die eine Datei lädt (mit ihr selbst)
export function moduleVon(...offen) {
  const alle = new Set();
  while (offen.length) { const d = offen.pop(); if (alle.has(d)) continue; alle.add(d); for (const m of lesen(d).matchAll(/(?:from\s+|import\s*\(?\s*)['"](\.[^'"]+\.js)['"]/g)) offen.push(path.join(path.dirname(d), m[1])); }
  return [...alle].sort();
}
export const matchVersion = () => parseInt(createHash('sha256').update(moduleVon('js/logik/matchraum.js', 'js/logik/matchgast.js').map((d) => d + lesen(d).replace(ZEILE, '')).join('\n')).digest('hex').slice(0, 7), 16);
export function matchVersionSchreiben() {
  const alt = lesen(POST); if (!ZEILE.test(alt)) throw new Error('VERSION in ' + POST + ' nicht gefunden');
  const neu = alt.replace(ZEILE, `export const VERSION = ${matchVersion()};`); if (neu !== alt) writeFileSync(path.join(W, POST), neu);
}
