// DESIGN: Minispiel „Bau den Turm höher“ (Event Turmbau zu Babel, ab 1.31.0). Farben und Maße der Zeichenfläche (Canvas liest keine
// CSS-Variablen, darum hier statt in thema.css). Regeln: js/logik/turmstapeln.js, Ansicht: js/ansicht/turmstapeln.js. Zahlen Vorschlag Claude.
import { ASSETS } from './assets.js';

export const TURM = {
  dprMax: 2,
  etage: 0.115,          // Höhe einer Etage in Anteilen der Breite (höchstens hoeheMax der Fläche)
  hoeheMax: 0.075,
  oben: 0.40,            // die Turmspitze steht so weit unter dem oberen Rand (Anteil der Höhe)
  boden: 0.13,           // Sandstreifen unten (Anteil der Höhe)
  rundung: 7,            // Ecken der Etagen in px
  pauseSek: 0.35,        // so lange nach dem Absetzen, bis die nächste Etage kommt
  rufAlleSek: [3.2, 5.5], // Kauderwelsch der Bauleute unten
  // Wie lange Texte stehen bzw. wann das Endfenster kommt (ms)
  ploppMs: 1300, rufMs: 1900, vorbeiMs: 900, fertigMs: 1100, jubelMs: 140,
  // ab 1.32.0: Ziegel fliegen in den Zähler oben (Dauer = Übergang .turm-flug in design/event-babel.css), zielX = Ziegelbild im Zähler
  flugMs: 620, flugVersatzMs: 70, flugAbstand: 14, zielX: 16,
  hinweisY: 0.3,         // Hinweis „Ziegel gibt’s ab der goldenen Linie“ (Anteil der Höhe, im freien Himmel)
  // Farben: Himmel von unten (Abend) nach oben (Nacht), je höher der Turm, desto weiter oben
  himmel: ['#ffcf7a', '#f49a68', '#b4628a', '#5a4a8c', '#22285a', '#0e1238'],
  sterne: '#fff6d0', wolke: '#fff1e0', wolkeSchatten: '#f3c6b0', duene: ['#e9b46c', '#d89a56'], sand: '#f1cf8e', sandKante: '#c8955a',
  umriss: '#3a1c10', fuge: 'rgba(58, 28, 16, .28)',
  // Etagen abwechselnd Lehm und Ziegel: [oben hell, unten dunkel, Sims]
  etagen: [['#fbe2b0', '#d6a066', '#e2663a'], ['#f08a4a', '#c4522e', '#962e1a']],
  band: '#2f86e0', bandKante: '#123f86', gold: '#ffd23e', fenster: '#ffb02a', fensterHell: '#ffe27a',
  seil: '#c8a060', haken: '#6b6f8c', perfekt: '#ffffff',
  funken: ['#ffd23e', '#fff3b0', '#e2663a', '#f08a4a'],
  // Bilder am Boden (3D, werkzeuge/babel/): [Bild, x-Anteil, Breite-Anteil]
  deko: [[ASSETS.deko('babel-palme.webp'), 0.04, 0.24], [ASSETS.deko('babel-maurer.webp'), 0.80, 0.17], [ASSETS.deko('babel-traeger.webp'), 0.02, 0.16], [ASSETS.deko('babel-palme2.webp'), 0.86, 0.2]],
};
