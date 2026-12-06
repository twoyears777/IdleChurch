// DESIGN: Aussehen und Flug der Vögel (ab 0.33.0, Wunsch Lukas „Das Vogel-Update“).
// Pro Art EIN Bild (ASSETS.vogel(id): 240 × 200, transparent, flacher Cartoon-Stil mit dunkler Kontur, Seitenansicht im Flug,
// schaut nach RECHTS); nach links wird gespiegelt. Flügelschlag und Wippen per CSS (design/elemente.css, Block „0.33.0 Vögel“).
// Welche Art wie oft kommt: js/inhalte/voegel.js. Hier nur Größe, Tempo und Flugbild (Vorschlag Claude).
import { ASSETS, bild } from './assets.js';

// flug: Art der Bewegung (CSS data-flug) – flattern (gleichmäßig), wellen (Bogenflug wie Meisen, Finken, Specht),
// flitzen (schnell mit Schwüngen, Schwalbe), gleiten (wenige langsame Schläge, Storch).
// breite = px des Bilds; flugSek = so lange braucht die Art bei 390 px Breite über den Bildschirm; schlag = s pro Flügelschlag.
export const VOGEL_FLUG = {
  hoeheBereich: [0.16, 0.5], // Flughöhe als Anteil des sichtbaren Bereichs (von oben), unter den Quests
  steigen: 40,               // px, um die ein Vogel über die Strecke höchstens steigt oder sinkt
  bezugsBreite: 390,         // flugSek gilt für diese Bildschirmbreite (breiter = etwas länger unterwegs)
  tippMin: 52,               // px: Tippfläche mindestens so groß (auch bei kleinen Meisen)
  seitenverhaeltnis: 200 / 240,
  trupp: { versatzX: 38, versatzY: 16, versatzMs: 140 }, // Stare: Abstand im Trupp
  blase: {
    breiteMax: 268, rand: 8,  // Sprechblase höchstens so breit, Abstand zum Bildschirmrand
    zipfel: 15, zipfelRand: 30, // Höhe des Zipfels, Mindestabstand des Zipfels zur Blasenkante
    zeigenMs: 7000,           // so lange bleibt die Blase offen …
    neuExtraMs: 2500,         // … bei einer neu entdeckten Art etwas länger
  },
  arten: {
    spatz: { breite: 44, flugSek: [7, 9.5], schlag: 0.16, flug: 'flattern' },
    amsel: { breite: 52, flugSek: [8, 10.5], schlag: 0.22, flug: 'flattern' },
    kohlmeise: { breite: 42, flugSek: [7, 9], schlag: 0.15, flug: 'wellen' },
    blaumeise: { breite: 40, flugSek: [6.5, 8.5], schlag: 0.14, flug: 'wellen' },
    rotkehlchen: { breite: 42, flugSek: [7, 9], schlag: 0.16, flug: 'flattern' },
    buchfink: { breite: 46, flugSek: [7, 9.5], schlag: 0.17, flug: 'wellen' },
    star: { breite: 46, flugSek: [6, 7.5], schlag: 0.14, flug: 'flattern' },
    elster: { breite: 70, flugSek: [9.5, 12], schlag: 0.26, flug: 'flattern' },
    eichelhaeher: { breite: 62, flugSek: [9, 11.5], schlag: 0.24, flug: 'flattern' },
    buntspecht: { breite: 54, flugSek: [8, 10.5], schlag: 0.18, flug: 'wellen' },
    rauchschwalbe: { breite: 52, flugSek: [4.5, 6], schlag: 0.12, flug: 'flitzen' },
    weissstorch: { breite: 112, flugSek: [15, 19], schlag: 0.6, flug: 'gleiten' },
    // ab 0.54.0: Papageien und bunte Vögel (Vorschlag Claude)
    halsbandsittich: { breite: 64, flugSek: [6, 8], schlag: 0.14, flug: 'flattern' },
    eisvogel: { breite: 44, flugSek: [4.5, 6], schlag: 0.11, flug: 'flitzen' },
    allfarblori: { breite: 56, flugSek: [6, 8], schlag: 0.14, flug: 'flattern' },
    ara: { breite: 104, flugSek: [11, 14], schlag: 0.34, flug: 'flattern' },
    riesentukan: { breite: 84, flugSek: [10, 13], schlag: 0.2, flug: 'wellen' },
  },
};

const RAND = '#3a2a1e';
// Ersatz, solange ein Bild fehlt: kleine Vogel-Silhouette in Seitenansicht (schaut nach rechts)
const VOGEL_ERSATZ = `<svg viewBox="0 0 240 200" aria-hidden="true">
  <path d="M40 104 L6 84 L14 118 Z" fill="#8a6a4e" stroke="${RAND}" stroke-width="7" stroke-linejoin="round"/>
  <ellipse cx="104" cy="112" rx="70" ry="44" fill="#a98463" stroke="${RAND}" stroke-width="7"/>
  <circle cx="178" cy="86" r="34" fill="#a98463" stroke="${RAND}" stroke-width="7"/>
  <path d="M208 80 L234 92 L208 102 Z" fill="#f2c14e" stroke="${RAND}" stroke-width="6" stroke-linejoin="round"/>
  <circle cx="186" cy="80" r="6" fill="${RAND}"/>
  <path d="M70 100 C92 40 140 24 156 36 C140 70 120 98 96 116 Z" fill="#8a6a4e" stroke="${RAND}" stroke-width="7" stroke-linejoin="round"/>
</svg>`;

// HTML im Vogel-Knopf: Wippen (außen) → Flügelschlag/Spiegeln (innen) → Bild
export function vogelHtml(id) {
  return `<span class="vogel-wipp"><span class="vogel-schlag">${bild(ASSETS.vogel(id), VOGEL_ERSATZ)}</span></span>`;
}
