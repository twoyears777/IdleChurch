// DESIGN: Marktplatz unten in der Spielwelt (ab 0.21.0, Wunsch Lukas) und Vögel, die ab und zu über die Welt fliegen.
// Wunsch Lukas: „Die Charaktere im Charakterfeld unten sollen nun sinnvoll verteilt über einen mit Canva generierten
// Marktplatz passend zum Design stehen. Auch sowas wie ne animierte Fahne oder andere Assets, die das ganze lebendiger
// wirken lassen, sollen drin sein.“
// Alle Plätze als Anteil (0–1) der Marktplatz-Fläche: x von links, y von oben; bei Figuren = Stelle der Füße.
// Die Fläche ist so breit wie die Spielwelt und 3/4 so hoch (ab 0.21.1 ohne Boden-Bild). Bewegung steht in elemente.css („Marktplatz“).
import { ASSETS, bild } from './assets.js';

const RAND = '#3a2a1e';
const STRICH = `stroke="${RAND}" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round"`;

export const MARKTPLATZ = {
  seitenverhaeltnis: 0.75, // Höhe ÷ Breite der Fläche
  abstandUnten: 0,         // px über KARTE_MASSE.untenFrei
  abstandOben: 34,         // px Luft zwischen Marktplatz und dem ersten Ministry
  // Feste Plätze (Vorschlag Claude). Mit id = fester Platz dieses Charakters; ohne id = frei für neue Charaktere
  // (in der Reihenfolge der Liste). Die Charaktere mit Uhr (David, Timotheus, Daniel, Abraham) stehen hinten in einer
  // Reihe mit genug Abstand, damit die Uhren sich nicht überlappen; vorne stehen nur Figuren ohne Uhr (außer Eva links).
  // Vorne rechts bleibt frei (dort liegt der Tempo-Knopf).
  plaetze: [
    // Charaktere mit Uhr: je zwei links und rechts vom Brunnen, versetzt in Höhe und Breite (Uhr ≈ 0,31 Höhe über den Füßen)
    { id: 'david', x: 0.11, y: 0.52 },      // vor dem roten Stand
    { id: 'timotheus', x: 0.52, y: 0.40 },  // am gelben Stand, neben dem Weg (ab 0.22.0)
    { id: 'daniel', x: 0.76, y: 0.46 },     // vor dem grünen Stand (ab 0.22.0 weiter rechts)
    { id: 'abraham', x: 0.60, y: 0.62 },    // auf dem Weg in der Mitte (ab 0.22.0, der gelbe Stand steht jetzt links)
    { id: 'maria', x: 0.42, y: 0.90 },      // vorne rechts am Brunnen (ab 0.22.0)
    { id: 'ester', x: 0.76, y: 0.80 },      // rechts neben dem Käfig (ab 0.22.0)
    { id: 'eva', x: 0.16, y: 0.93 },        // neben dem Apfelbaum (links vorne)
    { id: 'stephanus', x: 0.60, y: 0.92 },  // im Käfig vorne, rechts vom Brunnen (ab 0.22.0)
    // ab 0.24.0 (Weihnachts-Event, Vorschlag Claude): Josef neben Maria, Gabriel (mit Uhr) hinten rechts, Hirte links
    { id: 'josef', x: 0.50, y: 0.97 },
    { id: 'gabriel', x: 0.93, y: 0.62 },
    { id: 'hirte', x: 0.25, y: 0.66 },
    // Reserve für neue Charaktere
    { x: 0.72, y: 0.92 },
    { x: 0.33, y: 0.97 },
    { x: 0.08, y: 0.68 },
    { x: 0.88, y: 0.82 },
  ],
  // ab 0.21.1 (Wunsch Lukas: „wirkt wie random reingesetzt … aus einzelnen Assets zusammenbauen, Boden weg“):
  // kein Pflaster-Bild mehr, sondern einzelne Teile direkt auf der Wiese (ausgeschnitten aus dem 0.21.0-Bild).
  // x/y = Mitte unten als Anteil der Fläche, breite = Anteil der Flächen-Breite; Ebene nach Tiefe (y).
  // ab 0.22.0 (Wunsch Lukas: „Der Brunnen und der grüne Marktstand sollten nicht auf der Straße stehen und es sollte sich
  // nichts mit Assets im Hintergrund überlappen“): Der Weg läuft in der Welt bei festen px (Mitte ≈ 238 px von links, 59 px breit),
  // also bei 390 px Breite ≈ 0,53–0,69 und bei 440 px ≈ 0,47–0,61 der Fläche. Teile stehen deshalb links (x ≤ 0,46) oder rechts
  // (x ≥ 0,72); rechts nur hinten (über dem Hintergrund-Baum und der Blume am rechten Rand), der Rest links gestaffelt.
  teile: [
    { bild: 'standGruen', x: 0.85, y: 0.30, breite: 0.26 }, // hinten rechts, über dem Hintergrund-Baum
    { bild: 'standRot', x: 0.115, y: 0.31, breite: 0.21 },  // hinten links
    { bild: 'standGelb', x: 0.36, y: 0.52, breite: 0.19 },  // links, vor der Fahne
    { bild: 'brunnen', x: 0.33, y: 0.80, breite: 0.24 },    // links vorne
  ],
  // Deko (Bild nimmt die Breite in px; x/y = Mitte unten). Bilder: apfelbaum 384 × 450, fahne 307 × 540, kaefig 414 × 420.
  apfelbaum: { x: 0.05, y: 0.82, breite: 88 },
  fahne: { x: 0.40, y: 0.23, breite: 34, mastAnteil: 0.17 }, // hinten zwischen rotem und gelbem Stand (ab 0.22.0 links vom Weg); mastAnteil = Mast links im Bild
  kaefig: { breite: 1.5, hoehe: 1.2 },
  // ab 0.24.0 (Wunsch Lukas, dauerhaft): Weihnachtsbaum hinten links zwischen rotem Stand und Fahne – links vom Weg
  // (Weg ≈ 208–268 px fest; bei x 0,70 stand er bei 320–390 px auf dem Weg). Bild assets/deko/weihnachtsbaum.webp
  weihnachtsbaum: { x: 0.27, y: 0.30, breite: 52 },   // Käfig vor Stephanus, in Figur-Breiten/-Höhen
  brunnen: { x: 0.335, y: 0.685 },      // Mitte der Wasserfläche im Bild: dort glitzert das Wasser
  fontaene: { x: 0.335, y: 0.528 },     // Spitze der Fontäne: dort springen Tropfen
  funkeln: 5,                            // Glitzer-Punkte am Brunnen
  // Wimpelkette (SVG) vom roten Stand zum Fahnenmast: von – bis, Durchhang, Anzahl Wimpel
  wimpel: { x1: 0.20, y1: 0.10, x2: 0.365, y2: 0.03, durchhang: 0.04, anzahl: 5 },
};

const WIMPEL_FARBEN = ['#f2c14e', '#c96f73', '#8fb87a', '#9fc6e0', '#d9824f', '#fffaf0'];

// Marktstand als einfache Zeichnung (Ersatz, falls ein Bild fehlt)
function stand(x, farbe) {
  return `<g transform="translate(${x} 34)">
    <rect x="0" y="26" width="64" height="30" rx="3" fill="#c49a5a" ${STRICH}/>
    <path d="M-6 26 L70 26 L62 6 L2 6 Z" fill="#fffaf0" ${STRICH}/>
    <path d="M10 6 L6 26 M26 6 L24 26 M42 6 L42 26 M58 6 L60 26" stroke="${farbe}" stroke-width="7"/>
    <path d="M-6 26 L70 26 L62 6 L2 6 Z" fill="none" ${STRICH}/>
  </g>`;
}
// Fahne ohne Bild: Mast + Tuch (Tuch einzeln, damit es im CSS weht)
const FAHNE_ERSATZ = `<svg class="fahne-ersatz" viewBox="0 0 60 120" aria-hidden="true">
  <g class="fahne-tuch-svg"><path d="M10 10 C24 4 36 16 54 10 L54 40 C36 46 24 34 10 40 Z" fill="#c96f73" ${STRICH}/>
  <path d="M28 18 L28 34 M22 24 L34 24" stroke="#fffaf0" stroke-width="3.5" stroke-linecap="round"/></g>
  <path d="M10 6 L10 116" ${STRICH} stroke-width="4"/><circle cx="10" cy="6" r="4" fill="#f2c14e" ${STRICH}/>
  <ellipse cx="10" cy="116" rx="9" ry="3" fill="#8a7a62"/>
</svg>`;

// Apfelbaum ohne Bild (einfacher Cartoon-Baum mit Äpfeln)
const APFELBAUM_ERSATZ = `<svg viewBox="0 0 100 120" aria-hidden="true">
  <path d="M44 118 L46 70 L54 70 L56 118 Z" fill="#9a6a3e" ${STRICH}/>
  <path d="M50 8 C76 6 96 26 90 50 C96 70 74 84 50 80 C26 84 4 70 10 50 C4 26 24 6 50 8 Z" fill="#7fae5a" ${STRICH}/>
  <circle cx="30" cy="42" r="5" fill="#d9542f" ${STRICH} stroke-width="1.5"/><circle cx="62" cy="30" r="5" fill="#d9542f" ${STRICH} stroke-width="1.5"/>
  <circle cx="70" cy="58" r="5" fill="#d9542f" ${STRICH} stroke-width="1.5"/><circle cx="44" cy="62" r="5" fill="#d9542f" ${STRICH} stroke-width="1.5"/>
</svg>`;

// Käfig ohne Bild: Gitterstäbe mit Dach
const KAEFIG_ERSATZ = `<svg viewBox="0 0 80 100" preserveAspectRatio="none" aria-hidden="true">
  <path d="M6 22 Q40 -4 74 22" fill="none" ${STRICH} stroke-width="4"/>
  <path d="M6 22 L6 96 M20 14 L20 96 M34 10 L34 96 M46 10 L46 96 M60 14 L60 96 M74 22 L74 96" ${STRICH} stroke-width="3"/>
  <path d="M4 22 L76 22 M3 96 L77 96" ${STRICH} stroke-width="5"/>
  <path d="M40 2 L40 -6" ${STRICH}/>
</svg>`;

// Ersatz für die einzelnen Teile (ab 0.21.1), falls ein Bild fehlt
const STAND_ERSATZ = (farbe) => `<svg viewBox="-8 0 80 60" aria-hidden="true">${stand(0, farbe).replace('translate(0 34)', 'translate(0 0)')}</svg>`;
const BRUNNEN_ERSATZ = `<svg viewBox="140 120 120 80" aria-hidden="true">
  <ellipse cx="200" cy="168" rx="56" ry="26" fill="#b9b2a4" ${STRICH}/>
  <ellipse cx="200" cy="162" rx="44" ry="18" fill="#9fc6e0" ${STRICH}/>
  <rect x="193" y="128" width="14" height="34" rx="4" fill="#cfc8b8" ${STRICH}/>
</svg>`;

// Weihnachtsbaum ohne Bild (ab 0.24.0): Tanne mit Kugeln und Stern
export const WEIHNACHTSBAUM_ERSATZ = `<svg viewBox="0 0 100 130" aria-hidden="true">
  <rect x="43" y="108" width="14" height="18" fill="#9a6a3e" ${STRICH}/>
  <path d="M50 14 L82 56 L66 56 L90 86 L70 86 L96 112 L4 112 L30 86 L10 86 L34 56 L18 56 Z" fill="#3f7d4e" ${STRICH}/>
  <circle cx="40" cy="70" r="4.5" fill="#d9542f" ${STRICH} stroke-width="1.5"/><circle cx="62" cy="78" r="4.5" fill="#f2c14e" ${STRICH} stroke-width="1.5"/>
  <circle cx="30" cy="100" r="4.5" fill="#9fc6e0" ${STRICH} stroke-width="1.5"/><circle cx="70" cy="102" r="4.5" fill="#d9542f" ${STRICH} stroke-width="1.5"/>
  <circle cx="52" cy="48" r="4" fill="#9fc6e0" ${STRICH} stroke-width="1.5"/>
  <path d="M50 2 L54 11 L63 12 L56 18 L58 27 L50 22 L42 27 L44 18 L37 12 L46 11 Z" fill="#f2c14e" ${STRICH} stroke-width="2"/>
</svg>`;

export const MARKT_BILD = {
  standRot: bild(ASSETS.markt.standRot, STAND_ERSATZ('#c96f73')),
  standGruen: bild(ASSETS.markt.standGruen, STAND_ERSATZ('#8fb87a')),
  standGelb: bild(ASSETS.markt.standGelb, STAND_ERSATZ('#f2c14e')),
  brunnen: bild(ASSETS.markt.brunnen, BRUNNEN_ERSATZ),
  fahne: bild(ASSETS.marktDeko.fahne, FAHNE_ERSATZ, 'fahne-bild'),
  apfelbaum: bild(ASSETS.marktDeko.apfelbaum, APFELBAUM_ERSATZ),
  kaefig: bild(ASSETS.marktDeko.kaefig, KAEFIG_ERSATZ),
  weihnachtsbaum: bild(ASSETS.marktDeko.weihnachtsbaum, WEIHNACHTSBAUM_ERSATZ), // ab 0.24.0
};

// Wimpelkette als SVG über die ganze Marktplatz-Fläche (Koordinaten in px). Jeder Wimpel hängt an der Leine
// und schaukelt einzeln (Klasse .wimpel, Verzögerung über --nr).
export function wimpelSvg(breite, hoehe, w = MARKTPLATZ.wimpel) {
  const x1 = w.x1 * breite, y1 = w.y1 * hoehe, x2 = w.x2 * breite, y2 = w.y2 * hoehe;
  const cx = (x1 + x2) / 2, cy = (y1 + y2) / 2 + w.durchhang * hoehe * 2; // Kontrollpunkt (Bogen hängt durchhang tief)
  const r = (v) => Math.round(v * 10) / 10;
  let wimpel = '';
  for (let i = 1; i <= w.anzahl; i++) {
    const t = i / (w.anzahl + 1);
    const x = (1 - t) ** 2 * x1 + 2 * (1 - t) * t * cx + t ** 2 * x2;
    const y = (1 - t) ** 2 * y1 + 2 * (1 - t) * t * cy + t ** 2 * y2;
    wimpel += `<path class="wimpel" style="--nr:${i}" d="M${r(x - 6)} ${r(y)} L${r(x + 6)} ${r(y)} L${r(x)} ${r(y + 14)} Z" fill="${WIMPEL_FARBEN[i % WIMPEL_FARBEN.length]}" stroke="${RAND}" stroke-width="1.5" stroke-linejoin="round"/>`;
  }
  return `<svg class="wimpelkette" viewBox="0 0 ${r(breite)} ${r(hoehe)}" width="${r(breite)}" height="${r(hoehe)}" aria-hidden="true">
    <path d="M${r(x1)} ${r(y1)} Q${r(cx)} ${r(cy)} ${r(x2)} ${r(y2)}" fill="none" stroke="${RAND}" stroke-width="1.5"/>${wimpel}</svg>`;
}

// ---------- Vögel (ab 0.21.0, geklärt mit Lukas) ----------
// Ab und zu fliegt ein kleiner Schwarm über den sichtbaren Teil der Welt. Flügelschlag = Wechsel zweier Bilder.
export const VOEGEL = {
  abstandMinSek: 25, abstandMaxSek: 60, // zufällige Pause zwischen zwei Schwärmen
  anzahlMin: 1, anzahlMax: 3,           // Vögel pro Schwarm
  flugSekMin: 9, flugSekMax: 14,        // so lange braucht ein Schwarm über den Bildschirm
  breite: 34,                           // px pro Vogel
  hoeheBereich: [0.12, 0.55],           // Flughöhe als Anteil des sichtbaren Bereichs (von oben)
  versatz: 26,                          // px Abstand der Vögel im Schwarm
};
const VOGEL_OBEN = `<svg viewBox="0 0 48 32" aria-hidden="true"><path d="M4 18 Q14 2 24 16 Q34 2 44 18" fill="none" ${STRICH} stroke-width="3"/><ellipse cx="24" cy="18" rx="5" ry="3" fill="${RAND}"/></svg>`;
const VOGEL_UNTEN = `<svg viewBox="0 0 48 32" aria-hidden="true"><path d="M4 10 Q14 26 24 16 Q34 26 44 10" fill="none" ${STRICH} stroke-width="3"/><ellipse cx="24" cy="16" rx="5" ry="3" fill="${RAND}"/></svg>`;
export const VOGEL_BILD = `<span class="vogel-a">${bild(ASSETS.welt.vogel1, VOGEL_OBEN)}</span><span class="vogel-b">${bild(ASSETS.welt.vogel2, VOGEL_UNTEN)}</span>`;
