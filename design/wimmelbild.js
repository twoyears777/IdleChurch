// DESIGN: Wimmelbild „Rette die Tierpaare“ (Event Arche Noah, ab 1.25.0, Wunsch Lukas 25.12.2026: „echter wimmelbild vibe, schön auch animiert“).
// Wie sich was bewegt; die Plätze stehen in design/wimmelbild-szene.js (erzeugt von werkzeuge/arche/wimmel_szene.py). Zahlen Vorschlag Claude.
import { ASSETS } from './assets.js';
import { WIMMEL_SZENE } from './wimmelbild-szene.js';
import { WIMMEL_SZENE_BABEL } from './wimmelbild-szene-babel.js'; // ab 1.31.0

export const WIMMEL = {
  figuren: ASSETS.archeWimmel('figuren'), boden: ASSETS.archeWimmel('boden'),
  dprMax: 2,             // Zeichenfläche höchstens mit doppelter Auflösung (Grafikspeicher iPhone)
  zoom: 0.88, breiteMax: 620, // kleinster Maßstab (Punkte der Szene → Bildschirm) und größte sichtbare Breite
  // Zweitbild (Augen zu bzw. andere Pose): Dauer je Bild in s
  takt: { winker: 0.32, kind3: 0.3, kind3B: 0.3, jublerin: 0.38, kind2: 0.3, kind2L: 0.34, zimmermann: 0.42, fegerin: 0.5, fegerinB: 0.55, esser: 0.9, esserL: 0.8, angler: 1.1, ruferin: 0.6, schlaefer: 1.6 },
  huepfer: ['jublerin', 'kind2', 'kind2L', 'kind3', 'kind3B'], // springen auf der Stelle
  wiegen: { palme: 0.045, olivenbaum: 0.022, zypresse: 0.04, schilf: 0.08, blumen: 0.07, busch: 0.016, beerenbusch: 0.016, waesche: 0.03 },
  schaukeln: ['boot'],
  glut: { lagerfeuer: [0, -16, 46], laterne: [20, -45, 34], pfadfinder: [0, -14, 44] }, // Lichtschein: Lage zum Fuß, Radius
  rauch: ['lagerfeuer', 'pfadfinder'],
  // Leute, die auf den Wegen laufen: [Figur, Weg, Tempo (Punkte/s), Startstelle 0..1]
  laeufer: [['laeufer', 0, 26, 0.1], ['laeuferin', 0, 30, 0.45], ['kind1', 0, 52, 0.6], ['traeger', 0, 22, 0.8], ['laeuferinG', 0, 27, 0.28], ['kind1', 0, 48, 0.95],
    ['traegerin', 1, 22, 0.2], ['laeufer', 1, 28, 0.7], ['kind1', 1, 50, 0.45], ['laeuferin', 2, 26, 0.3], ['traegerG', 2, 22, 0.75], ['laeufer', 2, 30, 0.05],
    ['laeuferinG', 3, 25, 0.35], ['kind1', 3, 54, 0.8], ['traegerinB', 3, 21, 0.1]],
  // zwei Bilder je Paar, wo Männchen und Weibchen verschieden aussehen
  paare: { elefant: ['elefant', 'elefantin'], loewe: ['loewe', 'loewin'], schaf: ['schaf', 'widder'] },
  farben: { ring: '#ffd23e', ringRand: '#7a3d08', herz: '#ff5f7a', funke: '#fff3b0', rauch: '#f4efe6', vogel: '#ffffff', wasser: '#e4fbff', wolke: '#0c2a3c', laub: ['#8fcf3e', '#5fae46'], staub: '#e8c89a', schein: ['rgba(255, 214, 110, .75)', 'rgba(255, 170, 60, .30)', 'rgba(255, 150, 40, 0)'], konfetti: ['#ff5f48', '#ffc93c', '#6cc05a', '#43a4dc', '#a066c4', '#ff8fa8'] },
  hilfeNachSek: 14, hilfeAlleSek: 7, // ohne Fund rufen die gesuchten Tiere
};

// ab 1.31.0: Wimmelbild „Finde die Sprachpaare“ (Event Turmbau zu Babel). Gleiche Szene-Aufteilung wie die Arche, gesucht werden je zwei
// gleiche Bauleute (im Code weiter „Tiere“). Plätze: design/wimmelbild-szene-babel.js (werkzeuge/babel/wimmel_szene.py). Zahlen Vorschlag Claude.
export const WIMMEL_BABEL = {
  ...WIMMEL,
  figuren: ASSETS.babelWimmel('figuren'), boden: ASSETS.babelWimmel('boden'),
  menschen: ['baumeister'], // feste Figuren ohne Zweitbild, die trotzdem Leute sind (Klang, Sprüche)
  wiegen: { palme: 0.045, palme2: 0.05, schilf: 0.08, busch: 0.016, waesche: 0.03 },
  schaukeln: [],
  glut: { brennofen: [0, -18, 52], fackelstab: [0, -62, 34], pfadfinder: [0, -14, 44] },
  rauch: ['brennofen', 'pfadfinder'],
  paare: {},
  farben: { ...WIMMEL.farben, wolke: '#3a1430', laub: ['#8fcf3e', '#d6a066'], staub: '#f2cf94', konfetti: ['#e2663a', '#ffd23e', '#2f86e0', '#f2cf94', '#26aac4', '#ff8fa8'] },
};
export const WIMMEL_JE = { arche: { W: WIMMEL, S: WIMMEL_SZENE }, babel: { W: WIMMEL_BABEL, S: WIMMEL_SZENE_BABEL } };
