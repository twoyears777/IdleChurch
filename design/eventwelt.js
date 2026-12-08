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
    // ab 0.33.0 (Wunsch Lukas: „stehen unten alle auf einem Haufen … uncool“): leer – die Winter-Deko steht jetzt in
    // `deko` über die ganze Karte verteilt (Krippe, Weihnachtsbaum usw. unter dem ersten Ministry ebenfalls dort).
    teile: [],
    // ab 0.33.0 (Wunsch Lukas: Landschaft „wie das Hauptspiel gefüllt … extra Winterassets, wie Schneemänner, mehrere
    // davon, auch animiert“): Winter-Deko zwischen und neben den Event-Ministries, statt der Sommer-Deko aus design/deko.js.
    // Format wie design/deko.js, aber die Höhe hängt am Ministry: block = Ministry-Platz (0 = unterstes, Platz 1),
    // dy = Oberkante des Bilds in px relativ zur Oberkante dieses Ministry-Blocks (negativ = darüber, > 250 = Bereich
    // unter dem ersten Ministry). Freie Flächen je Block: gegenüber dem Gebäude dy ≈ 50–228 (ab ≈ 106 px vom Rand frei),
    // neben dem Gebäude am Rand ein schmaler Streifen (≈ 40 px, dy ≈ 80–145). Oben liegen die Quests (bis ≈ 80 px
    // Weltkoordinate). Plätze Vorschlag Claude, geprüft mit Rechteck-Prüfung bei 360/390/440 px (Straße, Gebäude,
    // Schilder, Knöpfe, untereinander). anim = Bewegung (design/deko.js → anim; Winter-Arten: wackeln, schwingen,
    // rutschen, flackern, dazu rauch), verz = Versatz in s, damit nicht alles gleichzeitig wackelt.
    deko: [
      // ganz oben rechts: Iglu mit Rauch und Schneemann mit Besen, darunter der Schlitten
      { bild: 'iglu.webp', block: 6, dy: -55, seite: 'rechts', rand: 14, breite: 96, anim: { art: 'rauch', x: 0.5, y: 0.06 } },
      { bild: 'schneemann-2.webp', block: 6, dy: -35, seite: 'rechts', rand: 118, breite: 44, anim: { art: 'wackeln', verz: 0 } },
      { bild: 'laterne.webp', block: 6, dy: 78, seite: 'links', rand: 12, breite: 16, anim: { art: 'flackern', x: 0.5, y: 0.12, verz: 0 } },
      { bild: 'schlitten.webp', block: 6, dy: 168, seite: 'rechts', rand: 12, breite: 62, anim: { art: 'rutschen', verz: 0 } },
      // links: kleines Wäldchen mit Schneemann, rechts am Gebäude ein kleiner Schneemann mit Schal
      { bild: 'schneetanne.webp', block: 5, dy: 70, seite: 'links', rand: 52, breite: 44, anim: { art: 'schwingen', verz: 0 } },
      { bild: 'tanne.webp', block: 5, dy: 92, seite: 'links', rand: 8, breite: 34 },
      { bild: 'schneemann.webp', block: 5, dy: 170, seite: 'links', rand: 12, breite: 40, anim: { art: 'wackeln', verz: -2.2 } },
      { bild: 'schneemann-3.webp', block: 5, dy: 92, seite: 'rechts', rand: 4, breite: 32 },
      // rechts: Marktbude mit Laterne, darunter ein Schneehaufen
      { bild: 'marktbude.webp', block: 4, dy: 60, seite: 'rechts', rand: 8, breite: 62 },
      { bild: 'laterne.webp', block: 4, dy: 62, seite: 'rechts', rand: 76, breite: 16, anim: { art: 'flackern', x: 0.5, y: 0.12, verz: -1.3 } },
      { bild: 'schneehuegel.webp', block: 4, dy: 172, seite: 'rechts', rand: 12, breite: 64 },
      // links: Eislaufbahn, darunter Rentier und kleiner Schneemann
      { bild: 'eislaufbahn.webp', block: 3, dy: 62, seite: 'links', rand: 6, breite: 92 },
      { bild: 'schneemann-3.webp', block: 3, dy: 155, seite: 'links', rand: 10, breite: 36, anim: { art: 'wackeln', verz: -3.4 } },
      { bild: 'rentier.webp', block: 3, dy: 150, seite: 'links', rand: 56, breite: 30 },
      // rechts: zwei verschneite Tannen, darunter Schneemann mit Besen
      { bild: 'schneetanne.webp', block: 2, dy: 54, seite: 'rechts', rand: 6, breite: 54, anim: { art: 'schwingen', verz: -2.5 } },
      { bild: 'schneetanne.webp', block: 2, dy: 80, seite: 'rechts', rand: 62, breite: 38 },
      { bild: 'schneemann-2.webp', block: 2, dy: 150, seite: 'rechts', rand: 14, breite: 42, anim: { art: 'wackeln', verz: -1.1 } },
      // links: Schlitten und zweites Iglu, rechts am Gebäude ein kleiner Schneemann
      { bild: 'schlitten.webp', block: 1, dy: 65, seite: 'links', rand: 8, breite: 66 },
      { bild: 'iglu.webp', block: 1, dy: 140, seite: 'links', rand: 6, breite: 84, anim: { art: 'rauch', x: 0.5, y: 0.06 } },
      { bild: 'schneemann-3.webp', block: 1, dy: 82, seite: 'rechts', rand: 4, breite: 32 },
      // neben dem ersten Ministry (Mitte der Startansicht) und darunter: Krippe als Mittelpunkt, Weihnachtsbaum, Rentier
      { bild: 'schneetanne.webp', block: 0, dy: 70, seite: 'rechts', rand: 8, breite: 50, anim: { art: 'schwingen', verz: -4 } },
      { bild: 'tanne.webp', block: 0, dy: 102, seite: 'rechts', rand: 62, breite: 30 },
      { bild: 'laterne.webp', block: 0, dy: 165, seite: 'rechts', rand: 14, breite: 16, anim: { art: 'flackern', x: 0.5, y: 0.12, verz: -2.1 } },
      { bild: 'weihnachtsbaum.webp', block: 0, dy: 250, seite: 'rechts', rand: 12, breite: 46 },
      { bild: 'rentier.webp', block: 0, dy: 270, seite: 'rechts', rand: 70, breite: 32 },
      { bild: 'krippe.webp', block: 0, dy: 340, seite: 'rechts', rand: 10, breite: 120 },
      { bild: 'schneehuegel.webp', block: 0, dy: 530, seite: 'rechts', rand: 10, breite: 66 },
      { bild: 'schneemann-3.webp', block: 0, dy: 590, seite: 'rechts', rand: 16, breite: 36 }, // unten rechts liegt der Tempo-Knopf
      { bild: 'laterne.webp', block: 0, dy: 260, seite: 'links', rand: 16, breite: 16, anim: { art: 'flackern', x: 0.5, y: 0.12, verz: -0.6 } },
      { bild: 'schneezaun.webp', block: 0, dy: 290, seite: 'links', rand: 40, breite: 54 },
      { bild: 'schneetanne.webp', block: 0, dy: 390, seite: 'links', rand: 10, breite: 48 },
      { bild: 'eislaufbahn.webp', block: 0, dy: 530, seite: 'links', rand: 8, breite: 100 },
      { bild: 'schneemann.webp', block: 0, dy: 540, seite: 'links', rand: 112, breite: 40, anim: { art: 'wackeln', verz: -0.4 } },
      { bild: 'schneehuegel.webp', block: 0, dy: 645, seite: 'links', rand: 30, breite: 60 },
    ],
    // ab 0.33.0 (Wunsch Lukas: Kartenansicht beim Öffnen auf dem ersten Ministry): Mitte des Ministry-Blocks in px unter
    // seiner Oberkante (Ring oben bis Kauf-Knöpfe unten ≈ 8–246 px); diese Stelle steht beim Öffnen mittig im freien Bild
    startMitte: 127,
    schneeflocken: 26, // Anzahl Flocken (aus bei prefers-reduced-motion, elemente.css)
    flocke: { dauerSek: [8, 18], groesse: [3, 7], wehen: [-30, 30] }, // Fallzeit, Größe (px), seitliches Wehen (px)
  },
  // ab 0.50.0 (Wunsch Lukas: Rave Night, „lebendig wie die Schneewelt, nicht leer und random“): Nacht-Party-Deko, gleiche
  // Plätze wie die geprüfte Winter-Deko (eine Ebene weniger: 6 Ministries). Bilder Canva 0.50.0, Plätze Vorschlag Claude.
  // ab 0.52.0 (Lukas: „Rave-Schild hinter Ministrys … eher dort, wo wenig los ist“): Blöcke 3–5 neu gesetzt – bei 6 Ministries
  // steht das Gebäude auf der anderen Seite als in der Winter-Vorlage. Geprüft per Rechteck-Prüfung bei 360/390/440 px.
  rave: {
    teile: [],
    knopf: true, // eigener Event-Knopf im normalen Spiel (eventKnopfSymbol, Bild assets/events/rave/ui/event.webp)
    knopfErsatz: '🪩',
    deko: [
      // ganz oben: Getränke-Truck, Tänzer, Scheinwerfer, Absperrung
      { bild: 'getraenketruck.webp', block: 5, dy: -55, seite: 'rechts', rand: 14, breite: 96 },
      { bild: 'taenzer.webp', block: 5, dy: -35, seite: 'rechts', rand: 118, breite: 48, anim: { art: 'wackeln', verz: 0 } },
      { bild: 'scheinwerfer.webp', block: 5, dy: 70, seite: 'links', rand: 10, breite: 24, anim: { art: 'strahl', x: 0.5, y: 0.1, verz: 0 } },
      { bild: 'neonschild.webp', block: 5, dy: 95, seite: 'links', rand: 46, breite: 62, anim: { art: 'blinken', verz: 0 } },
      { bild: 'boxenturm.webp', block: 5, dy: 150, seite: 'links', rand: 10, breite: 40, anim: { art: 'pulsieren', verz: -1.6 } },
      // links Boxen und Tänzer, rechts Discokugel
      { bild: 'boxenturm.webp', block: 4, dy: 70, seite: 'rechts', rand: 50, breite: 44, anim: { art: 'pulsieren', verz: -0.7 } },
      { bild: 'discokugel.webp', block: 4, dy: 92, seite: 'links', rand: 8, breite: 34, anim: { art: 'funkeln', x: 0.5, y: 0.18, verz: 0 } },
      { bild: 'taenzer.webp', block: 4, dy: 160, seite: 'rechts', rand: 16, breite: 46, anim: { art: 'wackeln', verz: -2.2 } },
      { bild: 'scheinwerfer.webp', block: 4, dy: 92, seite: 'rechts', rand: 4, breite: 24, anim: { art: 'strahl', x: 0.5, y: 0.1, verz: -0.9 } },
      // rechts: Getränke-Truck mit Scheinwerfer, darunter Absperrung
      { bild: 'getraenketruck.webp', block: 3, dy: 58, seite: 'links', rand: 6, breite: 68 },
      { bild: 'scheinwerfer.webp', block: 3, dy: 90, seite: 'rechts', rand: 4, breite: 22, anim: { art: 'strahl', x: 0.5, y: 0.1, verz: -1.3 } },
      { bild: 'lichterkette.webp', block: 3, dy: 190, seite: 'links', rand: 8, breite: 62, anim: { art: 'blinken', verz: -0.4 } },
      { bild: 'taenzer.webp', block: 3, dy: 120, seite: 'links', rand: 52, breite: 40, anim: { art: 'wackeln', verz: -3.4 } },
      { bild: 'boxenturm.webp', block: 3, dy: 118, seite: 'links', rand: 8, breite: 40, anim: { art: 'pulsieren', verz: -2.8 } },
      // rechts: Boxen und Discokugel, darunter Tänzer
      { bild: 'boxenturm.webp', block: 2, dy: 54, seite: 'rechts', rand: 6, breite: 50, anim: { art: 'pulsieren', verz: -2.5 } },
      { bild: 'discokugel.webp', block: 2, dy: 80, seite: 'rechts', rand: 62, breite: 36, anim: { art: 'funkeln', x: 0.5, y: 0.18, verz: -1.2 } },
      { bild: 'taenzer.webp', block: 2, dy: 150, seite: 'rechts', rand: 14, breite: 46, anim: { art: 'wackeln', verz: -1.1 } },
      // links: Absperrung und Getränke-Truck, rechts Scheinwerfer
      { bild: 'absperrgitter.webp', block: 1, dy: 65, seite: 'links', rand: 8, breite: 66 },
      { bild: 'ledwand.webp', block: 1, dy: 130, seite: 'links', rand: 10, breite: 62, anim: { art: 'blinken', verz: -0.8 } },
      { bild: 'scheinwerfer.webp', block: 1, dy: 82, seite: 'rechts', rand: 4, breite: 24, anim: { art: 'strahl', x: 0.5, y: 0.1, verz: -2.1 } },
      // neben dem ersten Ministry (Mitte der Startansicht) und darunter: Tanzfläche mit Boxen, Discokugel und Tänzern
      { bild: 'boxenturm.webp', block: 0, dy: 70, seite: 'rechts', rand: 8, breite: 48, anim: { art: 'pulsieren', verz: -4 } },
      { bild: 'discokugel.webp', block: 0, dy: 102, seite: 'rechts', rand: 62, breite: 32, anim: { art: 'funkeln', x: 0.5, y: 0.18, verz: -0.4 } },
      { bild: 'scheinwerfer.webp', block: 0, dy: 165, seite: 'rechts', rand: 14, breite: 24, anim: { art: 'strahl', x: 0.5, y: 0.1, verz: -0.3 } },
      { bild: 'discokugel.webp', block: 0, dy: 250, seite: 'rechts', rand: 12, breite: 46, anim: { art: 'funkeln', x: 0.5, y: 0.18, verz: -2 } },
      { bild: 'taenzer.webp', block: 0, dy: 270, seite: 'rechts', rand: 70, breite: 44, anim: { art: 'wackeln', verz: -1.5 } },
      { bild: 'getraenketruck.webp', block: 0, dy: 340, seite: 'rechts', rand: 10, breite: 110 },
      { bild: 'lichterkette.webp', block: 0, dy: 530, seite: 'rechts', rand: 10, breite: 66, anim: { art: 'blinken', verz: -1.2 } },
      { bild: 'taenzer.webp', block: 0, dy: 590, seite: 'rechts', rand: 16, breite: 40, anim: { art: 'wackeln', verz: -0.8 } },
      { bild: 'scheinwerfer.webp', block: 0, dy: 260, seite: 'links', rand: 16, breite: 24, anim: { art: 'strahl', x: 0.5, y: 0.1, verz: -0.6 } },
      { bild: 'nebelmaschine.webp', block: 0, dy: 290, seite: 'links', rand: 40, breite: 50, anim: { art: 'rauch', x: 0.3, y: 0.25 } },
      { bild: 'boxenturm.webp', block: 0, dy: 390, seite: 'links', rand: 10, breite: 48, anim: { art: 'pulsieren', verz: -3 } },
      { bild: 'taenzer.webp', block: 0, dy: 530, seite: 'links', rand: 8, breite: 56, anim: { art: 'wackeln', verz: -2.6 } },
      { bild: 'taenzer.webp', block: 0, dy: 540, seite: 'links', rand: 112, breite: 42, anim: { art: 'wackeln', verz: -0.2 } },
      { bild: 'discokugel.webp', block: 0, dy: 645, seite: 'links', rand: 30, breite: 40, anim: { art: 'funkeln', x: 0.5, y: 0.18, verz: -3.1 } },
    ],
    startMitte: 127,
    // Konfetti statt Schnee (gleiche Mechanik wie der Schneefall, mit Farben)
    schneeflocken: 45, // ab 0.51.0 (Wunsch Lukas „mehr Leben“) 30 → 45
    flocke: { dauerSek: [7, 14], groesse: [4, 7], wehen: [-40, 40], farben: ['#ff3cc8', '#28e6ff', '#aa5aff', '#aaff3c', '#ffe14a'] },
  },  // ab 0.65.0 (Wunsch Lukas 08.12.2026: Mini-Event Eisdisco): Schneewelt + Party-Licht. Plätze wie Rave (6 Ministries,
  // geprüfte Rechtecke), Bilder gemischt aus Winter- und Rave-Deko; neu (Canva 0.65.0): Eisläuferin und Kind mit
  // Pinguin-Lernhilfe, die über die Eisbahnen gleiten (anim „gleiten“). Plätze und Auswahl Vorschlag Claude.
  eisdisco: {
    teile: [],
    knopf: true, // eigener Event-Knopf (assets/events/eisdisco/ui/event.webp, Canva 0.65.0)
    knopfErsatz: '⛸️',
    deko: [
      // ganz oben: Eisbahn mit Läuferin, Scheinwerfer, Schneetanne, Boxen
      { bild: 'eislaufbahn.webp', block: 5, dy: -55, seite: 'rechts', rand: 14, breite: 96 },
      { bild: 'eislaeuferin.webp', block: 5, dy: -62, seite: 'rechts', rand: 44, breite: 26, anim: { art: 'gleiten', verz: 0 } },
      { bild: 'scheinwerfer.webp', block: 5, dy: 70, seite: 'links', rand: 10, breite: 24, anim: { art: 'strahl', x: 0.5, y: 0.1, verz: 0 } },
      { bild: 'schneetanne.webp', block: 5, dy: 80, seite: 'links', rand: 50, breite: 46 },
      { bild: 'boxenturm.webp', block: 5, dy: 150, seite: 'links', rand: 10, breite: 40, anim: { art: 'pulsieren', verz: -1.6 } },
      // links Discokugel, rechts Schneemann und Boxen
      { bild: 'boxenturm.webp', block: 4, dy: 70, seite: 'rechts', rand: 50, breite: 44, anim: { art: 'pulsieren', verz: -0.7 } },
      { bild: 'discokugel.webp', block: 4, dy: 92, seite: 'links', rand: 8, breite: 34, anim: { art: 'funkeln', x: 0.5, y: 0.18, verz: 0 } },
      { bild: 'schneemann-2.webp', block: 4, dy: 160, seite: 'rechts', rand: 16, breite: 42, anim: { art: 'wackeln', verz: -2.2 } },
      { bild: 'schneetanne.webp', block: 4, dy: 92, seite: 'rechts', rand: 4, breite: 34 },
      // links: Eisbahn mit Pinguin-Kind, Lichterkette; rechts Scheinwerfer
      { bild: 'eislaufbahn.webp', block: 3, dy: 58, seite: 'links', rand: 6, breite: 72 },
      { bild: 'pinguinkind.webp', block: 3, dy: 50, seite: 'links', rand: 30, breite: 22, anim: { art: 'gleiten', verz: -3 } },
      { bild: 'scheinwerfer.webp', block: 3, dy: 90, seite: 'rechts', rand: 4, breite: 22, anim: { art: 'strahl', x: 0.5, y: 0.1, verz: -1.3 } },
      { bild: 'lichterkette.webp', block: 3, dy: 190, seite: 'links', rand: 8, breite: 62, anim: { art: 'blinken', verz: -0.4 } },
      { bild: 'iglu.webp', block: 3, dy: 130, seite: 'links', rand: 52, breite: 50 },
      // rechts: Schneetanne und Discokugel, darunter Schneemann
      { bild: 'schneetanne.webp', block: 2, dy: 54, seite: 'rechts', rand: 6, breite: 50, anim: { art: 'schwingen', verz: -2.5 } },
      { bild: 'discokugel.webp', block: 2, dy: 80, seite: 'rechts', rand: 62, breite: 36, anim: { art: 'funkeln', x: 0.5, y: 0.18, verz: -1.2 } },
      { bild: 'schneemann.webp', block: 2, dy: 150, seite: 'rechts', rand: 14, breite: 40 },
      // links: Schneezaun und LED-Wand, rechts Scheinwerfer
      { bild: 'schneezaun.webp', block: 1, dy: 65, seite: 'links', rand: 8, breite: 60 },
      { bild: 'ledwand.webp', block: 1, dy: 130, seite: 'links', rand: 10, breite: 62, anim: { art: 'blinken', verz: -0.8 } },
      { bild: 'scheinwerfer.webp', block: 1, dy: 82, seite: 'rechts', rand: 4, breite: 24, anim: { art: 'strahl', x: 0.5, y: 0.1, verz: -2.1 } },
      // Startansicht: große Eisbahn mit Läuferin und Pinguin-Kind, Discokugel, Boxen, Nebelmaschine
      { bild: 'boxenturm.webp', block: 0, dy: 70, seite: 'rechts', rand: 8, breite: 48, anim: { art: 'pulsieren', verz: -4 } },
      { bild: 'schneetanne.webp', block: 0, dy: 102, seite: 'rechts', rand: 62, breite: 32 },
      { bild: 'scheinwerfer.webp', block: 0, dy: 165, seite: 'rechts', rand: 14, breite: 24, anim: { art: 'strahl', x: 0.5, y: 0.1, verz: -0.3 } },
      { bild: 'discokugel.webp', block: 0, dy: 250, seite: 'rechts', rand: 12, breite: 46, anim: { art: 'funkeln', x: 0.5, y: 0.18, verz: -2 } },
      { bild: 'schneemann-3.webp', block: 0, dy: 270, seite: 'rechts', rand: 70, breite: 32 },
      { bild: 'eislaufbahn.webp', block: 0, dy: 340, seite: 'rechts', rand: 10, breite: 116 },
      { bild: 'eislaeuferin.webp', block: 0, dy: 330, seite: 'rechts', rand: 50, breite: 30, anim: { art: 'gleiten', verz: -5 } },
      { bild: 'lichterkette.webp', block: 0, dy: 530, seite: 'rechts', rand: 10, breite: 66, anim: { art: 'blinken', verz: -1.2 } },
      { bild: 'schneemann-3.webp', block: 0, dy: 590, seite: 'rechts', rand: 16, breite: 36 }, // unten rechts liegt der Tempo-Knopf
      { bild: 'scheinwerfer.webp', block: 0, dy: 260, seite: 'links', rand: 16, breite: 24, anim: { art: 'strahl', x: 0.5, y: 0.1, verz: -0.6 } },
      { bild: 'nebelmaschine.webp', block: 0, dy: 290, seite: 'links', rand: 40, breite: 50, anim: { art: 'rauch', x: 0.3, y: 0.25 } },
      { bild: 'schneetanne.webp', block: 0, dy: 390, seite: 'links', rand: 10, breite: 48 },
      { bild: 'eislaufbahn.webp', block: 0, dy: 530, seite: 'links', rand: 8, breite: 100 },
      { bild: 'pinguinkind.webp', block: 0, dy: 520, seite: 'links', rand: 40, breite: 26, anim: { art: 'gleiten', verz: -1.5 } },
      { bild: 'discokugel.webp', block: 0, dy: 645, seite: 'links', rand: 30, breite: 40, anim: { art: 'funkeln', x: 0.5, y: 0.18, verz: -3.1 } },
    ],
    startMitte: 127,
    // Schnee mit Neon-Schimmer (gleiche Mechanik wie Weihnachten, Farben wie Rave)
    schneeflocken: 30,
    flocke: { dauerSek: [8, 16], groesse: [3, 7], wehen: [-30, 30], farben: ['#ffffff', '#ffffff', '#bfefff', '#ff8ce0', '#8cf2ff'] },
  },
};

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
