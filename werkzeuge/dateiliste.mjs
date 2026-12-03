// Schreibt dateien.json: alle Dateien, die die App braucht. Der Service Worker (sw.js) lädt sie
// pro Version komplett in seinen Speicher. Aufruf: npm run dateien (nach neuen/umbenannten Dateien).
// Ein Test (tests/kern.test.mjs) prüft, dass die Liste aktuell ist.
// Fehlt eine Datei in der Liste, funktioniert das Spiel trotzdem: sie wird dann beim ersten Gebrauch geholt.
import { readdirSync, statSync, writeFileSync } from 'node:fs';
import { join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';

const WURZEL = fileURLToPath(new URL('..', import.meta.url));
const ORDNER = ['js', 'design', 'assets', 'icons'];
const EINZELN = ['index.html', 'manifest.json'];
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
  return JSON.stringify({ dateien }, null, 1) + '\n';
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  writeFileSync(join(WURZEL, 'dateien.json'), dateiliste());
  console.log('dateien.json geschrieben');
}
