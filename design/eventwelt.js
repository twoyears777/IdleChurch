// DESIGN: Event-Welt (ab 0.24.0, Weihnachts-Event): Deko im Bereich unten (statt Marktplatz), Schneefall, Symbole.
// Pro Bilder-Ordner eines Events (js/inhalte/events/*.js → bilder) ein Eintrag. Plätze als Anteil (0–1) der Fläche:
// x von links, y von oben (= Mitte unten des Bilds), breite in px. Fehlt ein Bild, zeichnet SVG einen Ersatz.
// rechts (px) statt x: fester Abstand zum rechten Rand. Lage der Straße: siehe Kommentar bei den Teilen (ab 0.27.0).
import { ASSETS, bild } from './assets.js';
import { WEIHNACHTSBAUM_ERSATZ } from './marktplatz.js';

const RAND = '#3a2a1e';
const STRICH = `stroke="${RAND}" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round"`;

const KRIPPE_ERSATZ = `<svg viewBox="0 0 140 100" aria-hidden="true">
  <path d="M10 44 L70 8 L130 44 Z" fill="#9a6a3e" ${STRICH}/>
  <path d="M8 44 L132 44" ${STRICH} stroke-width="4"/>
  <path d="M10 42 L70 10 L130 42" fill="none" stroke="#fffaf0" stroke-width="5" stroke-linecap="round"/>
  <path d="M20 44 L20 96 M120 44 L120 96" ${STRICH} stroke-width="5"/>
  <path d="M44 78 L96 78 L88 96 L52 96 Z" fill="#c49a5a" ${STRICH}/>
  <path d="M46 78 Q70 66 94 78" fill="#f2c14e" ${STRICH} stroke-width="2"/>
  <circle cx="70" cy="72" r="7" fill="#f6d7b8" ${STRICH} stroke-width="2"/>
  <path d="M62 2 L70 -8 L78 2" fill="none"/>
  <path d="M70 0 L73 -7 L80 -7 L74 -11 L76 -18 L70 -14 L64 -18 L66 -11 L60 -7 L67 -7 Z" transform="translate(0 6)" fill="#f2c14e" ${STRICH} stroke-width="1.5"/>
</svg>`;
const LATERNE_ERSATZ = `<svg viewBox="0 0 30 110" aria-hidden="true">
  <path d="M15 30 L15 108" ${STRICH} stroke-width="4"/>
  <ellipse cx="15" cy="108" rx="9" ry="3" fill="#8a7a62"/>
  <path d="M6 12 L24 12 L22 30 L8 30 Z" fill="#f7d774" ${STRICH}/>
  <path d="M4 12 L15 3 L26 12 Z" fill="#3a2a1e" ${STRICH}/>
  <path d="M4 12 L26 12" stroke="#fffaf0" stroke-width="3" stroke-linecap="round"/>
</svg>`;
const SCHNEEMANN_ERSATZ = `<svg viewBox="0 0 60 80" aria-hidden="true">
  <circle cx="30" cy="58" r="20" fill="#fbfdff" ${STRICH}/>
  <circle cx="30" cy="28" r="14" fill="#fbfdff" ${STRICH}/>
  <path d="M30 30 L42 33 L30 34 Z" fill="#e8873a" ${STRICH} stroke-width="1.5"/>
  <circle cx="25" cy="25" r="1.8" fill="${RAND}"/><circle cx="35" cy="25" r="1.8" fill="${RAND}"/>
  <path d="M18 40 Q30 46 42 40" fill="none" stroke="#c96f73" stroke-width="5" stroke-linecap="round"/>
  <path d="M20 16 L40 16 L37 4 L23 4 Z" fill="${RAND}"/>
</svg>`;

export const EVENT_WELT = {
  weihnachten: {
    // ab 0.25.0 (Wunsch Lukas „Winterwonderland“, nichts überschneidet sich): feste px-Plätze (links = Mitte in px,
    // unten = Unterkante in px über dem Bereichsboden).
    // ab 0.27.0 (Wunsch Lukas: Straße auch unten als Schlangenlinie): Die Fläche ist so hoch wie breit, die Straße macht
    // eine S-Kurve – unten Mitte ≈ 230 px, ab ≈ 150 px Höhe nach links (≈ 140–165 px). Darum links drei Reihen, die nach
    // oben schmaler werden, und rechts oben die große Bucht für die Krippe. Geprüft bei 360/390/440 px.
    teile: [
      { bild: 'schneemann', links: 28, unten: 4, breite: 46 },
      { bild: 'eislaufbahn', links: 108, unten: 4, breite: 96 },
      { bild: 'laterne', links: 16, unten: 66, breite: 22 },
      { bild: 'schneezaun', links: 100, unten: 62, breite: 50 },
      { bild: 'marktbude', links: 46, unten: 118, breite: 60 },
      { bild: 'laterne', links: 96, unten: 112, breite: 22 },
      { bild: 'krippe', rechts: 8, unten: 112, breite: 120 },
      { bild: 'weihnachtsbaum', rechts: 20, unten: 214, breite: 48 },
      { bild: 'tanne', rechts: 92, unten: 232, breite: 32 },
      { bild: 'rentier', rechts: 130, unten: 214, breite: 34 },
    ],
    schneeflocken: 26, // Anzahl Flocken (aus bei prefers-reduced-motion, elemente.css)
    flocke: { dauerSek: [8, 18], groesse: [3, 7], wehen: [-30, 30] }, // Fallzeit, Größe (px), seitliches Wehen (px)
  },
};

const ERSATZ = { krippe: KRIPPE_ERSATZ, laterne: LATERNE_ERSATZ, schneemann: SCHNEEMANN_ERSATZ, weihnachtsbaum: WEIHNACHTSBAUM_ERSATZ };
export function eventDekoBild(name) {
  const pfad = name === 'weihnachtsbaum' ? ASSETS.marktDeko.weihnachtsbaum : ASSETS.event.deko(name);
  return bild(pfad, ERSATZ[name] || '', 'event-deko-bild');
}

// Menü-Symbole des Events (fehlt das Bild: Emoji)
export const EVENT_SYMBOLE = {
  stern: bild(ASSETS.event.stern, '⭐', 'symbol-stern'),
  knopf: bild(ASSETS.event.knopf, '🎄', 'symbol-event'),
  kalender: bild(ASSETS.event.kalender, '📅', 'symbol-kalender'),
  info: bild(ASSETS.event.info, '📜', 'symbol-event-info'),
  geschenk: bild(ASSETS.event.geschenk, '🎁', 'geschenk-bild'),
  banner: bild(ASSETS.event.banner, '', 'ev-banner-bild'), // ab 0.24.1
  platz1: bild(ASSETS.event.platz('gold'), '🏆', 'platz-bild'),
  platz2: bild(ASSETS.event.platz('silber'), '🥈', 'platz-bild'),
  platz3: bild(ASSETS.event.platz('bronze'), '🥉', 'platz-bild'),
  medaille: bild(ASSETS.event.platz('medaille'), '🏅', 'platz-bild'),
};

// Lichterkette an einem Event-Gebäude (gebaeude = id des Vorbild-Gebäudes): zwei Bilder, die abwechselnd leuchten
export function lichterBilder(bilder) {
  return (gebaeude) => ['a', 'b'].map((t) => bild(ASSETS.event.lichter(bilder, gebaeude, t), '', 'lichter-' + t)).join('');
}
