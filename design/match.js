// DESIGN: Match-Spiel in der Wüste (ab 1.26.0) – Maße, Farben und Effekte fürs Zeichnen auf dem Canvas.
// Längen in Feldern (wie js/inhalte/match.js). Farben hier statt thema.css, weil Canvas keine CSS-Variablen liest.
// Bilder: assets/match/, gerendert mit werkzeuge/match/bilder.py (Schrägsicht 52°).
export const MATCH_BILD = {
  schraeg: 0.788,        // Schrägsicht: so stark ist die Tiefe gestaucht (sin 52°)
  hoehe: 0.616,          // so viel zählt Höhe nach oben (cos 52°)
  sicht: { breite: 18.5, tiefe: 10.8 }, // so viel Wüste sieht man (gleiche Fläche auf jedem Gerät, damit niemand mehr sieht)
  schaerfe: 2,           // höchstens so viele Bildpunkte je Pixel (Speicher iPhone)
  boden: { breite: 30 }, // Bodenbild samt Felsrand
  figur: { b: 224, h: 236, px: 88, hoch: 0.80, gross: 1.12, jeManna: 0.02, bilder: 8, schrittLaenge: 1.9, balken: 3.0 }, // Einzelbild, Bildpunkte je Feld, Größe, Wachsen je Manna
  schlaf: { b: 250, h: 190, px: 88, hoch: 0.2 },
  // je Bild: px = Bildpunkte je Feld bei Größe 1, hoch = Bildmitte über dem Boden
  ding: { px: 95, fels: { hoch: 0.45, radius: 1.12 }, busch: { hoch: 0.4, radius: 1.12 }, palme: { hoch: 1.35 }, zelt: { hoch: 0.5, radius: 1.12 }, saeule: { hoch: 0.65, radius: 0.60 },
    manna: { hoch: 0.16 }, sturm: { hoch: 0.5 }, welle: { hoch: 0.3, b: 260, h: 230 }, hering: { hoch: 0 } },
  palmen: [[3.0, 3.4, 1.0, false], [21.2, 3.2, 1.05, true], [3.2, 21.0, 1.05, true], [20.8, 20.9, 0.95, false]], // nur Zierde in den Ecken: x, y, Größe, gespiegelt
  flughoehe: 0.75,
  mannaHoehe: 6,         // so hoch fällt Manna vom Himmel
  wolkenAbstand: 1.15,
  kamera: { weich: 0.14, rand: 2.4, ruck: 5 },
  hoechstensTeilchen: 110,
  dauer: { zahlMs: 800, blitzMs: 130, angriffMs: 220, hinweisMs: 1500, endeNachMs: 1500 },
  farben: {
    kontur: '#3a2314', du: '#25e0a0', gegner: '#ff4a3d', schatten: 'rgba(92, 48, 18, .28)', leer: 'rgba(40, 22, 12, .72)', vorrat: '#ffb52e', schrift: '#ffffff',
    zielen: 'rgba(255, 255, 255, .34)', zielenRand: 'rgba(255, 255, 255, .75)', spezial: 'rgba(255, 214, 80, .38)', spezialRand: 'rgba(255, 226, 120, .9)',
    sturm: 'rgba(190, 112, 58, .50)', sturmRand: 'rgba(122, 62, 28, .55)', fetzen: 'rgba(255, 222, 170, .55)', schaden: '#ff6a55', schadenDu: '#ffffff', manna: '#ffe27a',
    mannaZiel: 'rgba(255, 243, 196, .95)', staub: '#f3d3a0', wasser: ['#bff0ff', '#5ad0fa', '#ffffff'], holz: ['#c98a4a', '#a8683f', '#ffe9c4'], funke: ['#fff3b8', '#ffd23f'],
    konfetti: ['#ffd23f', '#e0322f', '#2fae6b', '#6bb6ff', '#ffffff'], grund: '#e2ac6b', schnarch: '#ffffff',
  },
};
// Bedienung in Pixeln (Vorschlag Claude)
export const MATCH_BEDIENUNG = { ruhe: 7, voll: 34, radius: 48, zielenAb: 16, merkenMs: 320, linksAnteil: 0.46, spezialGross: 40 };
