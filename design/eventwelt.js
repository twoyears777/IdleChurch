// DESIGN: Event-Welt (ab 0.24.0, Weihnachts-Event): Deko im Bereich unten (statt Marktplatz), Schneefall, Symbole.
// Pro Bilder-Ordner eines Events (js/inhalte/events/*.js → bilder) ein Eintrag. Plätze als Anteil (0–1) der Fläche:
// x von links, y von oben (= Mitte unten des Bilds), breite in px. Fehlt ein Bild, zeichnet SVG einen Ersatz.
// rechts (px) statt x: fester Abstand zum rechten Rand. Lage der Straße: siehe Kommentar bei den Teilen (ab 0.27.0).
import { ASSETS, bild } from './assets.js';
import { WEIHNACHTSBAUM_ERSATZ } from './marktplatz.js';
import weihnachten from './eventwelt/weihnachten.js';
import rave from './eventwelt/rave.js';
import eisdisco from './eventwelt/eisdisco.js';
import kritzel from './eventwelt/kritzel.js'; // ab 0.83.0
import dschungel from './eventwelt/dschungel.js'; // ab 1.5.0
import goldrausch from './eventwelt/goldrausch.js'; // ab 1.10.0
import atlantis from './eventwelt/atlantis.js'; // ab 1.11.0
import arche from './eventwelt/arche.js'; // ab 1.25.0
import babel from './eventwelt/babel.js'; // ab 1.31.0
import david from './eventwelt/david.js'; // ab 1.33.0
import speisung from './eventwelt/speisung.js'; // ab 1.33.0
import jona from './eventwelt/jona.js'; // ab 1.33.0
import josef from './eventwelt/josef.js'; // ab 1.34.0
import kana from './eventwelt/kana.js'; // ab 1.34.0
import rotesmeer from './eventwelt/rotesmeer.js'; // ab 1.34.0
import block from './eventwelt/block.js'; // ab 0.90.0 (Dirt-Kirche)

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

// ab 0.66.0 (Wunsch Lukas: Events sammeln und später wieder abspielen): je Bilder-Ordner eine Datei in design/eventwelt/.
// Ein wiederholtes Event (js/inhalte/events/*.js → vorlage) nimmt automatisch die Welt seines Bilder-Ordners.
export const EVENT_WELT = { weihnachten, rave, eisdisco, kritzel, block, dschungel, goldrausch, atlantis, arche, babel, david, speisung, jona, josef, kana, rotesmeer };

const ERSATZ = { krippe: KRIPPE_ERSATZ, laterne: LATERNE_ERSATZ, schneemann: SCHNEEMANN_ERSATZ, weihnachtsbaum: WEIHNACHTSBAUM_ERSATZ };
export function eventDekoBild(name) {
  const pfad = name === 'weihnachtsbaum' ? ASSETS.marktDeko.weihnachtsbaum : ASSETS.event.deko(name);
  return bild(pfad, ERSATZ[name] || '', 'event-deko-bild');
}

// ab 0.33.0: alle Deko-Bilder der Event-Welt (zum Vorladen im Hauptspiel, solange das Event läuft – design/assets.js → vorladePfade)
export function eventDekoPfade(bilder) {
  const W = EVENT_WELT[bilder];
  return [...new Set([...(W?.deko || []).map((k) => ASSETS.deko(k.bild)), ...(W?.teile || []).map((t) => ASSETS.event.deko(t.bild))])];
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

// ab 0.50.0 (mehrere Events gleichzeitig): Symbol des Event-Knopfs im normalen Spiel. EVENT_WELT.<bilder>.knopf = eigenes
// Bild (ASSETS.event.knopfVon), sonst das Standard-Symbol (Weihnachten); fehlt das Bild: Emoji.
export function eventKnopfSymbol(bilder) {
  const W = EVENT_WELT[bilder];
  return W?.knopf ? bild(ASSETS.event.knopfVon(bilder), W.knopfErsatz || '🎉', 'symbol-event') : EVENT_SYMBOLE.knopf;
}

// Lichterkette an einem Event-Gebäude (gebaeude = id des Vorbild-Gebäudes): zwei Bilder, die abwechselnd leuchten
export function lichterBilder(bilder) {
  return (gebaeude) => ['a', 'b'].map((t) => bild(ASSETS.event.lichter(bilder, gebaeude, t), '', 'lichter-' + t)).join('');
}
