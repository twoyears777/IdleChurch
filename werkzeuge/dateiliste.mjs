// Schreibt dateien.json: alle Dateien, die die App braucht. Der Service Worker (sw.js) lädt sie
// pro Version komplett in seinen Speicher. Aufruf: npm run dateien (nach neuen/umbenannten Dateien).
// Ein Test (tests/kern.test.mjs) prüft, dass die Liste aktuell ist.
// Fehlt eine Datei in der Liste, funktioniert das Spiel trotzdem: sie wird dann beim ersten Gebrauch geholt.
import { createHash } from 'node:crypto';
import { readFileSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';
import { matchVersionSchreiben } from './match/version.mjs';

const WURZEL = fileURLToPath(new URL('..', import.meta.url));
const ORDNER = ['js', 'design', 'assets', 'icons'];
const EINZELN = ['index.html', 'manifest.json', 'manifest-neu.json'];
const NICHT = /(^|\/)(\.gitkeep|\.DS_Store)$|\.md$/; // Doku-Dateien (LIES-MICH.md, STIL.md) braucht die App nicht

function sammeln(ordner) {
  const liste = [];
  for (const name of readdirSync(join(WURZEL, ordner))) {
    const pfad = join(ordner, name);
    if (statSync(join(WURZEL, pfad)).isDirectory()) liste.push(...sammeln(pfad));
    else if (!NICHT.test(pfad)) liste.push(pfad);
  }
  return liste;
}

export function dateiliste() {
  const dateien = [...EINZELN, ...ORDNER.flatMap(sammeln)].map((p) => relative('.', p).split('\\').join('/')).sort();
  // ab 0.36.0: „pruef“ = kurze Prüfsumme je Datei (16 Hex-Zeichen SHA-256). Der Service Worker übernimmt damit
  // unveränderte Dateien aus dem alten Speicher. „dateien“ bleibt unverändert (ältere Service Worker lesen nur das).
  const pruef = {};
  for (const d of dateien) pruef[d] = createHash('sha256').update(readFileSync(join(WURZEL, d))).digest('hex').slice(0, 16);
  return JSON.stringify({ dateien, pruef }, null, 1) + '\n';
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  matchVersionSchreiben(); // ab 1.26.0: zuerst, sie steht in einer der Dateien
  writeFileSync(join(WURZEL, 'dateien.json'), dateiliste());
  console.log('dateien.json geschrieben');
}
