// DESIGN: Minispiel „Dem Stern nach“ (ab 1.24.0) – Maße, Farben und Effekte fürs Zeichnen auf dem Canvas.
// Längen in Schritten (wie js/inhalte/sternritt.js). Farben hier statt thema.css, weil Canvas keine CSS-Variablen liest.
export const STERNRITT_BILD = {
  breite: 4.7,         // so viele Schritte passen in die Breite
  boden: 0.755,         // Höhe der Bodenlinie (Anteil des Bildschirms)
  figurX: 1.92,        // der vordere Weise steht so weit rechts vom linken Rand
  folge: 0.70,         // Abstand der Kamele
  schaerfe: 2,         // höchstens so viele Bildpunkte je Pixel (Speicher iPhone)
  kamel: { breite: 1.30, seiten: 1.1, fuss: 0.105, bilder: 8, schrittLaenge: 1.45 }, // seiten = Höhe/Breite, fuss = Platz unter den Hufen
  dinge: { fels: 0.86, felsturm: 1.02, kruege: 0.74, busch: 0.86, schaf: 0.82 }, // gezeichnete Breite
  stern: 0.36, schnuppe: 0.72,
  kulisse: [ // wiederholt sich alle `alle` Schritte, tiefe = Geschwindigkeit gegenüber dem Vordergrund
    { bild: 'palme', x: 3.4, breite: 1.7, tiefe: 0.72 }, { bild: 'zelt', x: 7.2, breite: 1.35, tiefe: 0.72 }, { bild: 'palme', x: 9.3, breite: 1.35, tiefe: 0.72, spiegeln: true },
    { bild: 'palme', x: 13.6, breite: 1.9, tiefe: 0.72 }, { bild: 'palme', x: 14.7, breite: 1.4, tiefe: 0.72, spiegeln: true },
  ],
  kulisseAlle: 17,
  ziel: { breite: 3.7, nach: 2.75 }, // Bethlehem: Mitte so weit hinter dem Ziel
  auslaufMs: 2300,
  farben: {
    himmel: ['#10143f', '#232a7a', '#4a4bb0', '#a868b4', '#f09a7c'],
    ferne: [
      { tiefe: 0.10, hoehe: 0.92, welle: [0.30, 0.42, 0.14, 1.05], oben: '#8d62b6', unten: '#6d4d9f', kante: '#b283cb' },
      { tiefe: 0.24, hoehe: 0.52, welle: [0.26, 0.60, 0.12, 1.45], oben: '#8a4f98', unten: '#643a7e', kante: '#c07eb4' },
      { tiefe: 0.46, hoehe: 0.20, welle: [0.17, 0.85, 0.08, 1.95], oben: '#a4547c', unten: '#7a3d6a', kante: '#e39a94' },
    ],
    sand: ['#f6b673', '#d98a5c', '#8a4a66', '#4a2a58'], sandKante: '#ffe0a0', kontur: '#2a1810', rippel: 'rgba(122, 58, 66, .34)', stein: ['#9c5552', '#8a4a55', '#b56a54'],
    staub: '#ffdca8', stern: '#ffd23f', funke: '#fff3b8', schein: 'rgba(255, 214, 110, ', treffer: '#ff6a55', schweif: ['#fff6c8', '#ffd23f', '#ff9a4a'],
    schatten: 'rgba(74, 26, 50, ', blitz: 'rgba(255, 246, 200, ', milchstrasse: 'rgba(190, 180, 255, ', sterne: ['#ffe9b8', '#ffffff'],
    schrift: '#ffffff', konfetti: ['#ffd23f', '#e0322f', '#2fae6b', '#6bb6ff', '#ffffff'],
  },
  hoechstensTeilchen: 90,
};
