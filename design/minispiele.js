// DESIGN: Minispiele der Events ab 1.33.0 (David gegen Goliath, Speisung der 5000, Jona; Wunsch Lukas 30.12.2026). Farben und Maße
// der Zeichenflächen (Canvas liest keine CSS-Variablen), Bilder je Event aus assets/events/<bilder>/ui/ (3D per Skript,
// werkzeuge/<bilder>/). Rahmen: js/ansicht/minispiel.js, Spiele: js/ansicht/minispiele/*.js, Regeln: js/logik/minispiele.js,
// Fenster-Look: Klassen .turm-* (design/event-babel.css) mit den Farben --spiel-* je Event. Zahlen Vorschlag Claude.
import { ASSETS } from './assets.js';

const UI = (b, n) => ASSETS.eventUi(b, n);
const bilder = (b, namen) => Object.fromEntries(Object.entries(namen).map(([k, n]) => [k, UI(b, n)]));

// Gemeinsam: wie lange Texte stehen bzw. wann das Endfenster kommt (ms), Splitter, Herz
export const RAHMEN = {
  dprMax: 2, ploppMs: 1300, rufMs: 1900, vorbeiMs: 1000, fertigMs: 1100, jubelMs: 140, flugMs: 620, zielX: 16,
  ladenMs: 4000, ruheMs: 1600, nachMessenMs: 350,                         // ab 1.34.0: höchstens so lange auf Bilder warten; so lange nach dem Endfenster noch zeichnen (dann Pause, Akku)
  rufAlleSek: [4, 7], splitterMax: 160, splitterSchwere: 520,
  splitterPatzer: ['#e8463c', '#ffb0a0', '#3a1c10', '#ffd23e'], splitterJubel: ['#ffd23e', '#fff3b0', '#ff9e3a', '#ffffff'],
  herz: '<svg viewBox="0 0 24 22" aria-hidden="true"><path d="M12 21C6 16 1.5 12.4 1.5 7.2A5.4 5.4 0 0 1 12 4.6a5.4 5.4 0 0 1 10.5 2.6C22.5 12.4 18 16 12 21z" fill="#e8463c" stroke="#3a1c10" stroke-width="2.2" stroke-linejoin="round"/><path d="M6.6 5.6c1.2-.6 2.6-.4 3.4.6" fill="none" stroke="#ffb0a0" stroke-width="1.8" stroke-linecap="round"/></svg>',
  umriss: '#2a1a10',
};

// ---------- David gegen Goliath ----------
const TAL = {
  himmel: ['#d8f2ff', '#8fd0f6', '#4ea6e6'], wolke: '#ffffff', wolkeSchatten: 'rgba(80, 140, 190, .25)', sonne: '#fff2a8',
  huegel: ['#a9d985', '#7cc456', '#5aa83e', '#46902f'], wiese: '#5da540', wieseHell: '#7cc456', umriss: '#2a1a10',
  schatten: 'rgba(30, 60, 20, .28)', hirtenKreis: 'rgba(255, 255, 255, .35)',
};
// „Schleuder“: David unten, Ziele (Krüge) auf dem Hang, hinten Goliath auf dem Hügel. Maße in Anteilen der Breite (b) bzw. Höhe (h).
export const SCHLEUDER = {
  ...TAL,
  bilder: (b) => bilder(b, { david: 'schleuder-david', goliath: 'schleuder-goliath', krug: 'schleuder-krug', gold: 'schleuder-krug-gold', stein: 'schleuder-stein', zelt: 'schleuder-zelt' }),
  davidB: 0.36, davidX: 0.5, davidUnten: 0.02, // David steht unten mittig, so breit, Fußpunkt so weit über dem Rand (Anteil Höhe)
  hand: [0.73, 0.05],                 // Hand mit der Schleuder im Davidbild (Anteil Bildbreite von links, Anteil Bildhöhe von oben)
  zielOben: 0.2, zielUnten: 0.56,     // Krüge stehen zwischen diesen Höhen (Anteil Höhe, oben mindestens unter dem Kopf)
  goliathB: 0.42, goliathX: 0.74, goliathY: 0.46, // Goliath hinten auf dem Hügel (Fußpunkt, Anteil Höhe)
  zeltB: 0.2, zelte: [[0.1, 0.44], [0.28, 0.45]],
  krugB: 0.14, steinB: 0.06, trefferRand: 0.55, // Trefferkreis = halbe Krugbreite × trefferRand + Steinradius
  band: '#8a5a30', bandHell: '#c8945a', bahn: 'rgba(255, 255, 255, .85)', bahnPunkte: 9, bahnSek: 0.42,
  zugMax: 0.32,                       // voller Zug = so viel der Breite
  kippenMs: 900, staub: ['#d8c49a', '#b8a070', '#fff2d0'],
  splitterKrug: ['#c8642e', '#e88a4a', '#8a3a1a', '#ffc09a'], splitterGold: ['#ffd23e', '#fff3b0', '#c89a18', '#ffffff'],
  stein: ['#9ab0c8', '#d8e4f0', '#5a6e84'],
  steinSymbol: '<svg viewBox="0 0 24 20" aria-hidden="true"><ellipse cx="12" cy="11" rx="10.5" ry="7.8" fill="#8fa6bf" stroke="#2a1a10" stroke-width="2.2"/><ellipse cx="9" cy="8" rx="4" ry="2.2" fill="#e4eef8"/></svg>',
};
// „Schafe treiben“: Wiese von schräg oben, Pferch oben, Schafe fliehen vor dem Hirten (Finger), Löwe und Bär kommen von der Seite.
export const SCHAFE = {
  ...TAL,
  bilder: (b) => bilder(b, { schaf: 'schafe-schaf', loewe: 'schafe-loewe', baer: 'schafe-baer', hirte: 'schafe-hirte', pferch: 'schafe-pferch', busch: 'schafe-busch' }),
  pferchB: 0.66, pferchAbstand: 12,   // Pferch oben mittig, so breit, so weit unter dem Kopf (px)
  tor: [0.34, 0.2],                   // Tor unten in der Mitte des Pferchs: Breite (Anteil Pferchbreite), Höhe (Anteil Pferchhöhe)
  schafB: 0.15, raeuberB: 0.2, hirteB: 0.2,
  bueschE: [[0.08, 0.62], [0.9, 0.7], [0.12, 0.9], [0.86, 0.94]], buschB: 0.16,
  blumen: ['#ffffff', '#ff8fb0', '#b9a2ff'], blumenMitte: '#ffd23e',
  schafKommt: [0.6, 0.86], schafUnten: 0.88, // neue Schafe laufen auf dieser Höhe herein; tiefer als schafUnten gehen sie nicht
  staub: ['#e8f4d0', '#ffffff', '#c8e0a0'], wolle: ['#ffffff', '#f2efe4', '#ddd6c4'],
};

// ---------- Speisung der 5000 ----------
const SEE = {
  himmel: ['#ffe6b0', '#ffc77a', '#8fd0e8'], see: ['#3ec0c8', '#1f8fa8'], seeGlanz: 'rgba(255, 255, 255, .5)', hang: ['#8ccf5e', '#6db84a', '#53a03a'],
  blumen: ['#e8463c', '#ffffff', '#b46ae0', '#ffd23e'], wolke: '#fff8ea', wolkeSchatten: 'rgba(200, 140, 80, .22)', umriss: '#2a1a10',
  schatten: 'rgba(30, 60, 20, .3)',
};
// „Brot brechen“: Brote fliegen hoch, Wischen bricht sie (Hälften, Viertel), Steine nicht treffen
export const BROT = {
  ...SEE,
  bilder: (b) => bilder(b, { laib: 'brot-laib', fisch: 'brot-fisch', stein: 'brot-stein' }),
  laibB: 0.24, fischB: 0.22, steinB: 0.17, trefferRand: 0.42,
  spur: 'rgba(255, 248, 220, .95)', spurRand: 'rgba(255, 190, 90, .55)', spurSek: 0.16,
  krumen: ['#e8b060', '#f6d39a', '#b8742c', '#fff0c8'], fischSchuppen: ['#9fd8f0', '#e8f8ff', '#4a9ec8'], steinSplitter: ['#8a8a8a', '#c8c8c8', '#5a5a5a'],
};
// „Alle satt!“: Gruppen auf Decken am Hang rufen nach Brot oder Fisch, man zieht es aus den Körben unten hin
export const SATT = {
  ...SEE,
  bilder: (b) => bilder(b, { gruppe1: 'satt-gruppe1', gruppe2: 'satt-gruppe2', gruppe3: 'satt-gruppe3', korbBrot: 'satt-korb-brot', korbFisch: 'satt-korb-fisch', brot: 'brot-laib', fisch: 'satt-fisch' }),
  plaetze: [[0.27, 0.36], [0.73, 0.4], [0.3, 0.57], [0.72, 0.62], [0.47, 0.78]], // Fußpunkt der Decken (Anteil Breite/Höhe), die ersten n sind dabei
  kommtSek: 0.6,                       // neue Gruppe blendet so lange ein
  gruppeB: 0.36, korbB: 0.3, korbY: 0.95, teilB: 0.13, fangRadius: 0.2,
  blase: '#ffffff', ring: '#4caf50', ringSpaet: '#e8463c', ringHg: 'rgba(0, 0, 0, .18)',
  herzen: ['#ff6b8a', '#ffd23e', '#ffffff'], krumen: ['#e8b060', '#f6d39a', '#b8742c'],
};

// ---------- Jona und der große Fisch ----------
const STURM = {
  himmel: ['#1c3448', '#2e5670', '#5a8aa0'], wolke: '#3a5468', wolkeHell: '#557488', regen: 'rgba(200, 230, 255, .35)',
  meer: ['#1f6f86', '#13506a', '#0b3550'], gischt: 'rgba(235, 250, 255, .9)', blitz: 'rgba(230, 245, 255, .35)', umriss: '#2a1a10',
};
// „Ladung über Bord!“: Schiff von der Seite schaukelt im Sturm, Kisten rutschen, wegwischen; Fässer bleiben an Bord
export const LADUNG = {
  ...STURM,
  bilder: (b) => bilder(b, { schiff: 'ladung-schiff', kiste: 'ladung-kiste', fass: 'ladung-fass', jona: 'ladung-jona' }),
  schiffB: 0.98, deckY: 0.62,          // Deck (Mitte) bei so viel der Höhe
  deckHoehe: 0.672, deckBreite: 0.76,  // Deck im Schiffsbild (720×518, Bordwand bei y 348): Höhe ab oben (Anteil Bildhöhe), nutzbare Breite (Anteil Bildbreite)
  lukeX: -0.015, jonaB: 0.13,          // Luke (Lukenkasten x 309–404, Anteil der halben Deckbreite) und schlafender Jona (Lukenrand = Bildunterkante)
  jonaUnten: 0.655,                    // Unterkante Jona = Oberkante Lukenkasten (y 334) + ein paar px (Anteil Bildhöhe)
  kisteB: 0.13, fassB: 0.11, greifen: 0.1, wurfMin: 260, wurfSek: 0.7,
  wellen: 3, blitzAlleSek: [7, 14], blitzMs: 260,
  splash: ['#eafcff', '#b8ecff', '#ffffff'], holz: ['#c8945a', '#8a5a30', '#f0c890'],
  zzz: 'rgba(255, 255, 255, .85)', zzzSchrift: (px) => `bold ${px}px system-ui, sans-serif`, zzzGroesse: 0.04, ring: 'rgba(255, 255, 255, .8)',
};
// „Tauch ab!“: Wal von der Seite, Halten = tauchen; Fische fressen, Netzen, Felsen und Quallen ausweichen
export const TAUCHEN = {
  ...STURM,
  meer: ['#3aa8c8', '#1d7ea0', '#0d4a6e'], grund: '#c8a86a', grundDunkel: '#8a6a3a', licht: 'rgba(255, 255, 255, .08)',
  bilder: (b) => bilder(b, { wal: 'tauchen-wal', fisch: 'tauchen-fisch', netz: 'tauchen-netz', fels: 'tauchen-fels', qualle: 'tauchen-qualle' }),
  luecke: 0.34,                        // ab 1.34.0 (Prüfung): Netz und Fels kurz hintereinander lassen mindestens so viel Wasser frei (Anteil Höhe)
  walB: 0.34, walX: 0.27, fischB: 0.085, netzB: 0.2, felsB: 0.22, qualleB: 0.12,
  oben: 0.2, unten: 0.92,              // Wasser von … bis (Anteil Höhe); oben = Oberfläche unter dem Kopf
  maul: [0.36, 0.0, 0.18],             // Maul: vorn (Anteil Walbreite von der Mitte), Höhe, Radius (Anteil Walbreite)
  koerper: [0.62, 0.38],               // Trefferfläche des Wals (Anteil Breite, Anteil Höhe des Bilds)
  blinkenMs: 1200, blasen: ['rgba(255, 255, 255, .7)', 'rgba(200, 240, 255, .6)'], blase: 'rgba(255, 255, 255, .6)', seil: 'rgba(230, 220, 190, .8)',
};

// ---------- Josef in Ägypten (ab 1.34.0) ----------
const NIL = {
  himmel: ['#fff3c8', '#ffd98a', '#f0a85a'], sonne: '#fff6c0', sand: ['#f0d49a', '#e0bc78', '#c89a58'], nil: ['#3fb0b8', '#1f7f94'],
  schilf: '#6a9a3a', pyramide: ['#e8c47e', '#c89a58'], umriss: '#2a1a10', schatten: 'rgba(90, 60, 20, .25)',
};
// „Träume deuten“: Palast bei Nacht, oben Pharao und Josef unter der Traumwolke, unten 2 × 2 Kacheln mit den Traumbildern
export const TRAUM = {
  ...NIL,
  nacht: ['#1a1640', '#3a2a6a', '#7a4a7a'], sterne: 'rgba(255, 250, 220, .9)', boden: ['#c8a46a', '#9a7444'], saeule: ['#f0dcb0', '#c8a878'],
  bilder: (b) => bilder(b, { kuh: 'traum-kuh', aehre: 'traum-aehre', garbe: 'traum-garbe', stern: 'traum-stern', josef: 'traum-josef', pharao: 'traum-pharao' }),
  symbole: ['kuh', 'aehre', 'garbe', 'stern'], // Reihenfolge der Kacheln (links oben, rechts oben, links unten, rechts unten)
  feldOben: 0.52, feldUnten: 0.96, feldRand: 0.06, luecke: 0.04, symbolB: 0.62, // Kachelfeld (Anteil Höhe), Rand/Lücke (Anteil Breite), Bild in der Kachel
  pharaoB: 0.36, josefB: 0.28, figurenY: 0.5, wolkeY: 0.3, wolkeB: 0.42, wolkeSymbolB: 0.2,
  kachel: '#fff4dc', kachelRand: '#8a5a2c', kachelSchatten: 'rgba(0, 0, 0, .25)', leuchten: '#ffd23e', richtig: '#7cc456', falsch: '#e8463c',
  wolke: 'rgba(255, 255, 255, .94)', wolkeRand: 'rgba(160, 140, 220, .9)', pauseSek: 0.22, startSek: 0.9, nachSek: 0.6,
  funken: ['#ffd23e', '#fff3b0', '#ffffff'],
};
// „Kornkammer“: Ähren fallen in der Mitte, links der Kornspeicher, rechts die magere Kuh
export const KORN = {
  ...NIL,
  bilder: (b) => bilder(b, { voll: 'korn-aehre', duerr: 'korn-duerr', sack: 'korn-sack', maus: 'korn-maus', speicher: 'korn-speicher', kuh: 'korn-kuh' }),
  dingB: { voll: 0.2, duerr: 0.2, sack: 0.2, maus: 0.16 }, // längste Seite (Anteil Breite)
  speicherB: 0.4, kuhB: 0.32, bodenY: 0.93, landY: 0.8, speicherX: 0.2, kuhX: 0.8,
  speicherLuke: [0.228, 0.273], kuhMaul: [0.5, 0.41], // dahin fliegen sortierte Dinge (Anteil im Bild, Luke 54/82 von 237×300, Maul 69/115 von 138×280)
  flugSek: 0.4, spur: 'rgba(255, 248, 220, .9)', spurSek: 0.16,
  koerner: ['#f2c14e', '#ffe08a', '#c8902c'], staub: ['#c8a46a', '#e8d0a0', '#8a6a3a'],
};

// ---------- Die Hochzeit zu Kana (ab 1.34.0) ----------
const FEST = {
  himmel: ['#ffd6a0', '#f08a6a', '#6a3a7a'], lampion: ['#ff9e3a', '#ffd23e', '#e2574c'], schnur: 'rgba(60, 30, 20, .6)',
  mauer: ['#e8c898', '#c8a070'], boden: ['#c9a878', '#a8845a'], umriss: '#2a1a10', schatten: 'rgba(40, 20, 30, .25)',
};
// „Krüge füllen“: Diener gießt rechts in den Steinkrug, daneben die Skala mit der goldenen Linie
export const KRUEGE = {
  ...FEST,
  bilder: (b) => bilder(b, { krug: 'kruege-krug', diener: 'kruege-diener', paar: 'kruege-paar' }),
  krugB: 0.44, krugX: 0.42, krugY: 0.84,               // Krug: Breite, Mitte, Fußpunkt (Anteile)
  krugOben: 0.18, krugUnten: 0.98,                    // Füllhöhe 1 bzw. 0 im Krugbild (Anteil Bildhöhe von oben; Bild 266×340, Hals y 66, Boden y 339)
  oeffnung: 0.08,                                     // dort endet der Wasserstrahl (dunkles Innere y 20–34)
  krugInnen: [0.11, 0.89],                            // eingefärbt wird nur zwischen den Henkeln (Henkel x 1–27 und 238–264)
  dienerB: 0.36, dienerX: 0.78, dienerY: 0.64,         // Diener rechts oben am Krug (Fußpunkt)
  ausguss: [0.038, 0.725],                            // Tülle im Dienerbild (8/232 von 211×320, Anteil Breite von links/Höhe von oben)
  paarB: 0.5, paarY: 0.42, tischY: 0.86,
  skalaX: 0.12, skalaB: 0.05,                          // Skala links neben dem Krug (Anteil Breite)
  wasser: 'rgba(70, 160, 230, .78)', wein: 'rgba(150, 25, 70, .82)', strahl: 'rgba(120, 190, 240, .9)', band: 'rgba(255, 210, 62, .55)',
  bandRand: '#ffd23e', bandMitte: '#ffffff', skala: 'rgba(40, 20, 20, .55)', skalaRand: 'rgba(255, 255, 255, .8)',
  wechselSek: 0.55, weinSek: 0.7, tropfen: ['#78b8ee', '#c8e8ff', '#ffffff'], weinTropfen: ['#a01a50', '#e06a90', '#ffd23e'],
};
// „Tanz mit!“: Instrumente fallen in drei Bahnen auf die goldene Linie, unten tanzt das Brautpaar
export const TANZ = {
  ...FEST,
  bilder: (b) => bilder(b, { tamburin: 'tanz-tamburin', floete: 'tanz-floete', trommel: 'tanz-trommel', paar: 'tanz-paar', musikant: 'tanz-musikant' }),
  instrumente: ['tamburin', 'floete', 'trommel'],      // je Bahn ein Instrument (links, Mitte, rechts)
  linieY: 0.68, bahnB: 0.3, instB: 0.2 /* längste Seite */, paarB: 0.56, paarY: 0.99, musikantB: 0.28,
  bahn: 'rgba(255, 255, 255, .1)', bahnDruck: 'rgba(255, 230, 150, .32)', linie: '#ffd23e', linieRand: 'rgba(60, 30, 20, .7)',
  ring: ['#ffd23e', '#ffffff'], konfetti: ['#ff9e3a', '#ffd23e', '#e2574c', '#9ad0ff', '#ffffff'], druckSek: 0.15,
};

// ---------- Durchs Rote Meer (ab 1.34.0) ----------
const NACHT = {
  himmel: ['#0b1430', '#1a2a5a', '#3a4a7a'], sterne: 'rgba(255, 250, 220, .9)', meer: ['#2a8ac0', '#155a90', '#0a3060'],
  gischt: 'rgba(235, 250, 255, .9)', sand: ['#d8c08a', '#b89a64', '#8a704a'], feuer: ['#ffd23e', '#ff8a3a', '#e2574c'], umriss: '#2a1a10',
};
// „Teil das Meer!“: Weg in der Mitte, links und rechts Wasserwände, aus denen Wellen herausdrücken
export const MEER = {
  ...NACHT,
  bilder: (b) => bilder(b, { welle: 'meer-welle', leute: 'meer-leute', mose: 'meer-mose', fisch: 'meer-fisch' }),
  wand: 0.12, weg: 0.32, wegFarbe: 'rgba(255, 255, 255, .08)', // Wasserwand ab dem Rand, Weg in der Mitte (Anteile Breite)
  welleB: 0.36, grossB: 1.3, trefferRand: 0.5,         // Welle (Breite), große Welle größer, Trefferkreis (Anteil Wellenbreite)
  leuteB: 0.2, leuteSek: 9, moseB: 0.2, moseY: 0.97, fischB: 0.1, oben: 0.2, unten: 0.9,
  spur: 'rgba(235, 250, 255, .95)', spurRand: 'rgba(80, 170, 230, .55)', spurSek: 0.16, zurueckSek: 0.4,
  tropfen: ['#eafcff', '#b8ecff', '#ffffff', '#6ac0f0'],
};
// „Folge der Wolke“: Wüste von oben, die Gruppe läuft unten, oben schwebt die Wolkensäule, Dinge kommen entgegen
export const WOLKE = {
  ...NACHT,
  wueste: ['#f0d49a', '#e0bc78', '#c89a58'], duene: 'rgba(150, 100, 40, .18)', duenenHell: 'rgba(255, 250, 220, .25)',
  bilder: (b) => bilder(b, { leute: 'wolke-leute', saeule: 'wolke-saeule', manna: 'wolke-manna', wachtel: 'wolke-wachtel', fels: 'wolke-fels', dorn: 'wolke-dorn', schlange: 'wolke-schlange' }),
  leuteB: 0.32, leuteY: 0.9, saeuleB: 0.24, saeuleY: 0.06, dingB: { manna: 0.1, wachtel: 0.14, fels: 0.2, dorn: 0.18, schlange: 0.19 },
  koerper: [0.7, 0.45], blinkenMs: 1200, rand: 0.12,  // Trefferfläche der Gruppe (Anteil Bild), Rand links/rechts (Anteil Breite)
  krumen: ['#fff8e0', '#f6e6b0', '#ffffff'], federn: ['#b88a5a', '#e8d0a8', '#6a4a2a'],
};
