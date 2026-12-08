// Gemeinsame Test-Hilfen. Kein Test hängt vom echten Zufall ab: Jede Testdatei ruft `saeen()` auf.
// Node startet jede Testdatei in einem eigenen Prozess, der feste Seed gilt also pro Datei.

import { readFileSync } from 'node:fs';

// Kleiner gesäter Zufallsgenerator (mulberry32): gleiche Saat, gleiche Folge, Werte in [0, 1).
export function mulberry32(saat) {
  let a = saat >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Setzt `Math.random` auf den gesäten Generator (damit auch Spielcode ohne zufall-Parameter fest läuft)
// und gibt den Generator zurück, den die Tests als zufall-Parameter übergeben.
export function saeen(saat = 20260101) {
  const zufall = mulberry32(saat);
  Math.random = zufall;
  return zufall;
}

// Gesamtes Stylesheet der Elemente (ab 0.36.0 geteilt in design/elemente-NN-*.css): die Dateien in der Reihenfolge der <link>-Einträge
// in index.html, aneinandergehängt – wie vorher die eine design/elemente.css.
export function elementeCss() {
  const wurzel = new URL('..', import.meta.url);
  const html = readFileSync(new URL('index.html', wurzel), 'utf8');
  const pfade = [...html.matchAll(/href="(design\/(?:elemente-|event-)[^"]+\.css)"/g)].map((m) => m[1]); // ab 0.66.0 mit design/event-*.css
  return pfade.map((p) => readFileSync(new URL(p, wurzel), 'utf8')).join('');
}
