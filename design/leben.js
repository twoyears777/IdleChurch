// DESIGN: Leben in der Spielwelt – ziehende Wölkchen und flatternde Schmetterlinge.
// Reine Deko über dem Hintergrund, keine Spiellogik. Bewegung steht in elemente.css (Abschnitt „Leben“).
// Eigene Bilder: assets/welt/wolke.png und assets/welt/schmetterling.png (Maße in assets/LIES-MICH.md).
import { ASSETS, bild } from './assets.js';

const RAND = '#3a2a1e';
const STRICH = `stroke="${RAND}" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round"`;

const WOLKE = `<svg viewBox="0 0 120 60" aria-hidden="true"><path d="M22 50 C8 50 6 34 18 31 C16 18 32 12 42 20 C46 6 70 4 76 18 C86 10 104 16 102 30 C116 32 116 50 100 50 Z" fill="#fffaf0" ${STRICH}/><path d="M30 42 q10 3 22 0 M64 42 q10 3 20 0" fill="none" stroke="#e8dcc6" stroke-width="2.5" stroke-linecap="round"/></svg>`;

// Flügel einzeln, damit sie im CSS schlagen können (Klassen fluegel-l / fluegel-r)
function falter(farbe, punkt) {
  return `<svg viewBox="0 0 40 32" aria-hidden="true">
  <g class="fluegel-l"><path d="M19 15 C14 2 2 2 3 10 C4 16 12 17 19 16 C12 18 6 24 10 28 C14 31 18 24 19 17 Z" fill="${farbe}" ${STRICH}/><circle cx="9" cy="10" r="2" fill="${punkt}"/></g>
  <g class="fluegel-r"><path d="M21 15 C26 2 38 2 37 10 C36 16 28 17 21 16 C28 18 34 24 30 28 C26 31 22 24 21 17 Z" fill="${farbe}" ${STRICH}/><circle cx="31" cy="10" r="2" fill="${punkt}"/></g>
  <path d="M20 9 L20 25" ${STRICH} stroke-width="3"/><path d="M20 9 q-3 -5 -5 -6 M20 9 q3 -5 5 -6" fill="none" stroke="${RAND}" stroke-width="1.5" stroke-linecap="round"/>
</svg>`;
}

const FALTER = [
  falter('#f2c14e', '#d9824f'), // senfgelb
  falter('#c96f73', '#fffaf0'), // altrosa
  falter('#9fc6e0', '#fffaf0'), // himmelblau
  falter('#d9824f', '#f2c14e'), // terrakotta
];

// Was wo fliegt. oben = px von oben in der Welt, seite = Rand, an dem der Falter flattert.
// tempo = Sekunden für einen Rundflug, verzoegerung = Startversatz (negativ = schon unterwegs).
export const LEBEN = {
  // Wolken ab 0.9.0-10 aus (Wunsch Lukas: nur Grundtextur + Weg, Deko kommt nach und nach).
  // Wieder einschalten: Einträge wie { oben: 18, groesse: 1.0, tempo: 70, verzoegerung: -10 } eintragen.
  wolken: [],
  falter: [
    { oben: 330, seite: 'rechts', art: 0, tempo: 14, verzoegerung: 0 },
    { oben: 760, seite: 'links', art: 1, tempo: 17, verzoegerung: -6 },
    { oben: 1250, seite: 'rechts', art: 2, tempo: 15, verzoegerung: -3 },
    { oben: 1720, seite: 'links', art: 3, tempo: 19, verzoegerung: -9 },
    { oben: 2200, seite: 'rechts', art: 1, tempo: 16, verzoegerung: -12 },
    { oben: 2650, seite: 'links', art: 0, tempo: 13, verzoegerung: -4 },
  ],
};

export const LEBEN_BILD = {
  wolke: bild(ASSETS.welt.wolke, WOLKE),
  falter: (art) => bild(ASSETS.welt.schmetterling, FALTER[art % FALTER.length]),
};
