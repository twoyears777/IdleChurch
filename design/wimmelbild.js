// DESIGN: Wimmelbild „Rette die Tierpaare“ (Event Arche Noah, ab 1.25.0, Wunsch Lukas 25.12.2026: „echter wimmelbild vibe, schön auch animiert“).
// Wie sich was bewegt; die Plätze stehen in design/wimmelbild-szene.js (erzeugt von werkzeuge/arche/wimmel_szene.py). Zahlen Vorschlag Claude.
import { ASSETS } from './assets.js';
import { WIMMEL_SZENE } from './wimmelbild-szene.js';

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

// WIMMEL_JE: Wimmelbild je Event-Bilderordner (ab 1.31.0). Das Babel-Wimmelbild „Finde die Sprachpaare“ (1.31.0) ist seit 1.32.0
// raus (Lukas 29.12.2026: neues Minispiel statt dem Suchspiel); Werkzeuge dafür bleiben in werkzeuge/babel/wimmel_*.py.
// Ein weiteres Event braucht: { W: {...WIMMEL, figuren, boden, menschen, …}, S: Szene aus wimmel_szene.py }.
export const WIMMEL_JE = { arche: { W: WIMMEL, S: WIMMEL_SZENE } };
