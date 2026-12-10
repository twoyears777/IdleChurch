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
    // ab 0.63.0 (Vorschlag Claude): Größe grob nach echter Länge, Flugbild nach Art
    ringeltaube: { breite: 66, flugSek: [8, 10.5], schlag: 0.2, flug: 'flattern' },
    gruenfink: { breite: 46, flugSek: [7, 9.5], schlag: 0.16, flug: 'wellen' },
    stieglitz: { breite: 42, flugSek: [6.5, 9], schlag: 0.15, flug: 'wellen' },
    kleiber: { breite: 42, flugSek: [7, 9], schlag: 0.16, flug: 'wellen' },
    hausrotschwanz: { breite: 44, flugSek: [7, 9], schlag: 0.16, flug: 'flattern' },
    zaunkoenig: { breite: 34, flugSek: [6.5, 8.5], schlag: 0.12, flug: 'flattern' },
    mauersegler: { breite: 52, flugSek: [4, 5.5], schlag: 0.11, flug: 'flitzen' },
    turmfalke: { breite: 74, flugSek: [9, 12], schlag: 0.2, flug: 'gleiten' },
    kolkrabe: { breite: 84, flugSek: [10, 13], schlag: 0.32, flug: 'flattern' },
    wiedehopf: { breite: 62, flugSek: [8, 10.5], schlag: 0.22, flug: 'wellen' },
    pirol: { breite: 54, flugSek: [7, 9.5], schlag: 0.18, flug: 'wellen' },
    bienenfresser: { breite: 60, flugSek: [5.5, 7.5], schlag: 0.15, flug: 'flitzen' },
    uhu: { breite: 98, flugSek: [12, 15], schlag: 0.38, flug: 'gleiten' },
    // ab 0.78.0: Nacht- und Dämmerungsvögel (Vorschlag Claude, Größe grob nach echter Länge)
    waldkauz: { breite: 74, flugSek: [10, 13], schlag: 0.3, flug: 'gleiten' },
    waldohreule: { breite: 70, flugSek: [10, 13], schlag: 0.3, flug: 'gleiten' },
    schleiereule: { breite: 70, flugSek: [10, 13], schlag: 0.28, flug: 'gleiten' },
    nachtigall: { breite: 42, flugSek: [7, 9], schlag: 0.15, flug: 'flattern' },
    nachtreiher: { breite: 88, flugSek: [11, 14], schlag: 0.32, flug: 'flattern' },
    raufusskauz: { breite: 54, flugSek: [8, 10.5], schlag: 0.2, flug: 'wellen' },
    waldschnepfe: { breite: 62, flugSek: [7, 9.5], schlag: 0.18, flug: 'flattern' },
    ziegenmelker: { breite: 58, flugSek: [6, 8], schlag: 0.16, flug: 'flitzen' },
    steinkauz: { breite: 48, flugSek: [7.5, 10], schlag: 0.18, flug: 'wellen' },
    rohrdommel: { breite: 92, flugSek: [12, 15], schlag: 0.36, flug: 'gleiten' },
    triel: { breite: 66, flugSek: [8, 10.5], schlag: 0.2, flug: 'flattern' },
    sperlingskauz: { breite: 38, flugSek: [6.5, 8.5], schlag: 0.13, flug: 'wellen' },
    // Event-Vögel (Weihnachten)
    gimpel: { breite: 48, flugSek: [7, 9.5], schlag: 0.17, flug: 'wellen' },
    bergfink: { breite: 46, flugSek: [7, 9.5], schlag: 0.16, flug: 'wellen' },
    seidenschwanz: { breite: 54, flugSek: [7.5, 10], schlag: 0.17, flug: 'flattern' },
    wintergoldhaehnchen: { breite: 32, flugSek: [6.5, 8.5], schlag: 0.11, flug: 'flattern' },
    schneeammer: { breite: 48, flugSek: [7, 9.5], schlag: 0.16, flug: 'wellen' },
    schneeeule: { breite: 96, flugSek: [12, 15], schlag: 0.36, flug: 'gleiten' },
    // ab 0.72.0: Party-Gäste der 48h-Event-Maps (Vorschlag Claude)
    flamingo: { breite: 108, flugSek: [11, 14], schlag: 0.3, flug: 'flattern' },
    rosakakadu: { breite: 64, flugSek: [7, 9.5], schlag: 0.16, flug: 'flattern' },
    papageitaucher: { breite: 52, flugSek: [5.5, 7.5], schlag: 0.1, flug: 'flitzen' },
    schneegans: { breite: 96, flugSek: [11, 14], schlag: 0.34, flug: 'gleiten' },
    kolibri: { breite: 38, flugSek: [4.5, 6], schlag: 0.06, flug: 'flitzen' },
    pfau: { breite: 124, flugSek: [13, 16], schlag: 0.32, flug: 'gleiten' },
  },
};

// ab 0.63.0: Vogelkunde-Buch (Vorschlag Claude): so weit seitlich wischen = umblättern
export const VOGELBUCH = { wischPx: 50 };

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
