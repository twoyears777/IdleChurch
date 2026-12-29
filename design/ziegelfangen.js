// DESIGN: Minispiel „Fang die Ziegel“ (Event Turmbau zu Babel, ab 1.32.0, Wahl Lukas 29.12.2026 statt dem Wimmelbild).
// Farben und Maße der Zeichenfläche (Canvas liest keine CSS-Variablen). Himmel, Sand und Bilder am Boden wie beim Turm
// (design/turmstapeln.js). Regeln: js/logik/ziegelfangen.js, Ansicht: js/ansicht/ziegelfangen.js, Rahmen: design/event-babel.css.
// Zahlen Vorschlag Claude.
import { ASSETS } from './assets.js';
import { TURM } from './turmstapeln.js';

const UI = (n) => ASSETS.eventUi('babel', n);
export const FANGEN = {
  dprMax: 2,
  boden: 0.12,           // Sandstreifen unten (Anteil der Höhe), der Korb steht darauf
  korbHoch: 0.62,        // Höhe des Korbbilds im Verhältnis zur Breite (Bild 3D, werkzeuge/babel/bilder.py → fangkorb)
  korbRand: 0.34,        // Oberkante der Öffnung im Korbbild (Anteil seiner Höhe): dort wird gefangen
  balkenAbstand: 20,     // Kranbalken so weit unter dem Kopf (px)
  folgen: 16,            // so schnell folgt der Korb dem Finger (je Sekunde)
  dreh: 2.4,             // fallende Teile drehen sich höchstens so schnell (Bogenmaß je Sekunde)
  rufAlleSek: [4, 7],    // Kauderwelsch der Bauleute unten
  // Wie lange Texte stehen bzw. wann das Endfenster kommt (ms); flugMs = Übergang .turm-flug in design/event-babel.css
  ploppMs: 1300, rufMs: 1900, vorbeiMs: 1000, fertigMs: 1100, jubelMs: 140, flugMs: 620, zielX: 16, huepfMs: 260,
  himmel: TURM.himmel.slice(0, 3), wolke: TURM.wolke, wolkeSchatten: TURM.wolkeSchatten,
  duene: TURM.duene, sand: TURM.sand, sandKante: TURM.sandKante, umriss: TURM.umriss,
  balken: ['#b07a44', '#7a4a24'], seil: TURM.seil, haken: TURM.haken,
  splitterZiegel: ['#e2663a', '#f08a4a', '#962e1a', '#ffb286'], splitterKrug: ['#2f86e0', '#a8e2ff', '#123f86', '#ffd23e'],
  bilder: { korb: UI('fang-korb'), ziegel: UI('fang-ziegel'), krug: UI('fang-krug') },
  deko: TURM.deko,
  herz: '<svg viewBox="0 0 24 22" aria-hidden="true"><path d="M12 21C6 16 1.5 12.4 1.5 7.2A5.4 5.4 0 0 1 12 4.6a5.4 5.4 0 0 1 10.5 2.6C22.5 12.4 18 16 12 21z" fill="#e8463c" stroke="#3a1c10" stroke-width="2.2" stroke-linejoin="round"/><path d="M6.6 5.6c1.2-.6 2.6-.4 3.4.6" fill="none" stroke="#ffb0a0" stroke-width="1.8" stroke-linecap="round"/></svg>',
};
