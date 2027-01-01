// DESIGN: Marktplatz unten in der Spielwelt (ab 0.21.0, Wunsch Lukas). Die Vögel stehen ab 0.33.0 in design/voegel.js.
// Wunsch Lukas: „Die Charaktere im Charakterfeld unten sollen nun sinnvoll verteilt über einen mit Canva generierten
// Marktplatz passend zum Design stehen. Auch sowas wie ne animierte Fahne oder andere Assets, die das ganze lebendiger
// wirken lassen, sollen drin sein.“
// Alle Plätze als Anteil (0–1) der Marktplatz-Fläche: x von links, y von oben; bei Figuren = Stelle der Füße.
// Die Fläche ist so breit wie die Spielwelt und 3/4 so hoch (ab 0.21.1 ohne Boden-Bild). Bewegung steht in elemente.css („Marktplatz“).
import { ASSETS, bild } from './assets.js';

const RAND = '#3a2a1e';
const STRICH = `stroke="${RAND}" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round"`;

export const MARKTPLATZ = {
  seitenverhaeltnis: 1.0,  // Höhe ÷ Breite der Fläche (ab 0.27.0 von 0,75: Platz für die S-Kurve der Straße)
  abstandUnten: 90,        // px über KARTE_MASSE.untenFrei (ab 0.27.0: Wiesenstreifen unter dem Markt für die Brot-Szene,
                           // verschiebt Markt und Ministries gemeinsam – die Straßenkurve im Markt bleibt gleich)
  abstandOben: 34,         // px Luft zwischen Marktplatz und dem ersten Ministry
  // Feste Plätze (Vorschlag Claude). Mit id = fester Platz dieses Charakters; ohne id = frei für neue Charaktere
  // (in der Reihenfolge der Liste). x/y = Stelle der Füße als Anteil der Fläche. Vorne rechts liegt der Tempo-Knopf.
  plaetze: [
    // ab 0.27.0 (Wunsch Lukas: Straße auch unten als Schlangenlinie, nichts kollidiert mit Straße oder Bäumen) neu verteilt.
    // Die Straße macht im Marktplatz eine S-Kurve nach links (Mitte ≈ 0,58 oben, 0,39 bei 40 %, 0,60 bei 80 % der Höhe).
    // Daraus zwei Buchten: rechts der Platz am Brunnen, links unten der Apfelbaum. Unten rechts liegt der Tempo-Knopf.
    // Charaktere mit Uhr stehen so, dass die Uhren (≈ 0,23 Höhe über den Füßen) nicht übereinanderliegen.
    // Geprüft mit dem Marktplatz-Prüfer bei 360/390/440 px (alle Plätze sichtbar).
    { id: 'david', x: 0.13, y: 0.33 },      // vor dem roten Stand
    { id: 'timotheus', x: 0.62, y: 0.45 },  // vor dem Weihnachtsbaum (vor Abraham gestaffelt: Uhren getrennt)
    { id: 'abraham', x: 0.79, y: 0.36 },    // vor dem grünen Stand
    { id: 'daniel', x: 0.95, y: 0.29 },     // rechts vor dem grünen Stand (etwas weiter hinten: Uhr nicht neben Abrahams)
    { id: 'maria', x: 0.78, y: 0.87 },      // vorne, links vom Tempo-Knopf
    { id: 'ester', x: 0.22, y: 0.72 },      // zwischen Brotstand und Apfelbaum
    { id: 'eva', x: 0.30, y: 0.96 },        // vor dem Apfelbaum
    { id: 'stephanus', x: 0.94, y: 0.84 },  // im Käfig rechts vorne (über dem Tempo-Knopf)
    { id: 'josef', x: 0.83, y: 0.64 },      // vor dem Brunnen, hinter Maria
    { id: 'gabriel', x: 0.71, y: 0.67 },    // links vor dem Brunnen (mit Uhr)
    { id: 'hirte', x: 0.09, y: 0.66 },      // vor dem Brotstand
    { id: 'paulus', x: 0.29, y: 0.50 },     // ab 0.32.0: rechts neben dem Brotstand, links der Straße (Vorschlag Claude; Reserve-Plätze liegen auf der Straße)
    { id: 'jesus', x: 0.80, y: 0.84 },      // ab 0.53.0: rechts der Straße unter dem Brunnen (bisheriger Reserve-Platz, Vorschlag Claude)
    { id: 'jahwe', x: 0.70, y: 0.80 },      // ab 1.0.0 (Wunsch Lukas: neben Jesus), Vorschlag Claude – geprüft bei 390/440 px
    { id: 'geist', x: 0.90, y: 0.78 },      // ab 1.0.0 (Wunsch Lukas: neben Jesus), Vorschlag Claude
    // ab 0.57.0 (Vorschlag Claude, geprüft bei 390/440 px): Kain und Abel unten nebeneinander, Isaak mitten auf der Straße
    // gegenüber dem Brunnen, Jakob links unten (bisheriger Reserve-Platz). Oben auf der Straße ragt die Blase ins Ministry.
    { id: 'kain', x: 0.45, y: 0.89 },       // unten auf der Straße, links von Abel (Blase unter Isaaks Füßen)
    { id: 'abel', x: 0.62, y: 0.97 },       // ganz unten, rechts der Straße (vor dem Tempo-Knopf)
    { id: 'isaak', x: 0.45, y: 0.55 },      // Mitte der Straße, gegenüber dem Brunnen
    { id: 'jakob', x: 0.08, y: 0.84 },      // links unten neben dem Apfelbaum
    // Reserve für neue Charaktere (oben: Blase reicht bis ins erste Ministry – vor der Nutzung prüfen)
    { x: 0.44, y: 0.14 },
    { x: 0.52, y: 0.24 },
    { id: 'kalle', x: 0.20, y: 0.42 },     // ab 0.83.0 (Kritzel-Kalle): bisheriger Reserve-Platz links der Straße (Vorschlag Claude)
  ],
  ichbin: { x: 0.70, y: 1.10 }, // ab 1.41.0: das Licht der Rainbow-Karte, frei auf der Wiese unter Jahwe, Jesus und Heiligem Geist (Vorschlag Claude)
  // Stände und Brunnen: x/y = Mitte unten als Anteil der Fläche, breite = Anteil der Flächen-Breite; Ebene nach Tiefe (y).
  teile: [
    { bild: 'standRot', x: 0.13, y: 0.22, breite: 0.21 },   // oben links
    { bild: 'standGruen', x: 0.84, y: 0.21, breite: 0.26 }, // oben rechts
    { bild: 'standGelb', x: 0.13, y: 0.58, breite: 0.19 },  // links Mitte (Brotstand – dort läuft die Brot-Szene)
    { bild: 'brunnen', x: 0.87, y: 0.56, breite: 0.20 },    // rechts Mitte, Herz des Platzes
  ],
  // Deko (Bild nimmt die Breite in px; x/y = Mitte unten). Bilder: apfelbaum 384 × 450, fahne 307 × 540, kaefig 414 × 420.
  apfelbaum: { x: 0.10, y: 1.0, breite: 84 },
  fahne: { x: 0.30, y: 0.19, breite: 34, mastAnteil: 0.17 }, // zwischen rotem Stand und Straße; mastAnteil = Mast links im Bild
  kaefig: { breite: 1.3, hoehe: 1.2 },  // Käfig vor Stephanus, in Figur-Breiten/-Höhen
  weihnachtsbaum: { x: 0.66, y: 0.26, breite: 46 }, // ab 0.24.0 (Wunsch Lukas, dauerhaft), zwischen Straße und grünem Stand
  brunnen: { x: 0.875, y: 0.487 },       // Mitte der Wasserfläche im Bild: dort glitzert das Wasser
  fontaene: { x: 0.875, y: 0.387 },      // Spitze der Fontäne: dort springen Tropfen
  funkeln: 5,                            // Glitzer-Punkte am Brunnen
  // Wimpelkette (SVG) vom roten Stand zum Fahnenmast: von – bis, Durchhang, Anzahl Wimpel
  // ab 0.27.0: von der Fahne quer über die Straße zum grünen Stand (wie ein Eingang zum Markt)
  wimpel: { x1: 0.27, y1: 0.05, x2: 0.73, y2: 0.06, durchhang: 0.04, anzahl: 8 },
  // ab 0.96.0 (Wunsch Lukas: Lichter nachts, Vorschlag Claude): warme Lichterketten über dem Platz und Schein am Brunnen,
  // nur nachts/in der Dämmerung sichtbar (js/ansicht/welt/nacht.js, Farben in design/elemente-17g-tageszeit.css).
  // Ketten wie die Wimpel (Anteile der Fläche): von – bis, Durchhang, Anzahl Lämpchen. Die erste hängt an der Wimpel-Leine.
  nacht: {
    ketten: [
      { x1: 0.27, y1: 0.05, x2: 0.73, y2: 0.06, durchhang: 0.04, anzahl: 11 },
      // ab 1.6.1 (Wunsch Lukas: „Die Lichterketten sehen komisch aus und sind überm Timer“, Auswahl Lukas: Ketten an die Stände;
      // Plätze Vorschlag Claude): statt der freien Kette quer über den Platz kurze Ketten an den Dachkanten der Stände.
      // Die Nacht-Ebene liegt über allem – deshalb nur dort, wo keine Uhr und kein Level-Schild sitzt (geprüft bei 360/390/440 px).
      { x1: 0.20, y1: 0.028, x2: 0.27, y2: 0.045, durchhang: 0.01, anzahl: 2 },    // roter Stand (rechte Dachkante) → Fahnenmast
      { x1: 0.757, y1: 0.028, x2: 0.86, y2: 0.031, durchhang: 0.006, anzahl: 3 },  // grüner Stand, hintere Dachkante
      { x1: 0.04, y1: 0.40, x2: 0.081, y2: 0.364, durchhang: 0.003, anzahl: 1 },   // Brotstand, linke Dachkante
      { x1: 0.081, y1: 0.364, x2: 0.16, y2: 0.405, durchhang: 0.004, anzahl: 3 },  // Brotstand, rechte Dachkante
    ],
    brunnen: { x: 0.875, y: 0.487, breite: 0.30 }, // Schein über dem Wasser (Mitte, Breite als Anteil)
  },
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

// ab 0.96.0: Lichterketten für die Nacht als SVG über die ganze Marktplatz-Fläche (Koordinaten in px). Leine dünn,
// jedes Lämpchen mit weichem Schein; --nr sorgt fürs Einschalten nacheinander und leichtes Flackern (CSS).
export function lichterketteSvg(breite, hoehe, ketten = MARKTPLATZ.nacht.ketten) {
  const r = (v) => Math.round(v * 10) / 10;
  let inhalt = '';
  let nr = 0;
  for (const k of ketten) {
    const x1 = k.x1 * breite, y1 = k.y1 * hoehe, x2 = k.x2 * breite, y2 = k.y2 * hoehe;
    const cx = (x1 + x2) / 2, cy = (y1 + y2) / 2 + k.durchhang * hoehe * 2;
    inhalt += `<path class="nl-leine" d="M${r(x1)} ${r(y1)} Q${r(cx)} ${r(cy)} ${r(x2)} ${r(y2)}"/>`;
    for (let i = 1; i <= k.anzahl; i++) {
      const t = i / (k.anzahl + 1);
      const x = (1 - t) ** 2 * x1 + 2 * (1 - t) * t * cx + t ** 2 * x2;
      const y = (1 - t) ** 2 * y1 + 2 * (1 - t) * t * cy + t ** 2 * y2 + 3;
      inhalt += `<g class="nl-lampe" style="--nr:${nr++}"><circle class="nl-schein" cx="${r(x)}" cy="${r(y)}" r="9"/><circle class="nl-birne" cx="${r(x)}" cy="${r(y)}" r="2.4"/></g>`;
    }
  }
  return `<svg class="nacht-ketten" viewBox="0 0 ${r(breite)} ${r(hoehe)}" width="${r(breite)}" height="${r(hoehe)}" aria-hidden="true">
    <defs><radialGradient id="nl-schein-verlauf"><stop offset="0" class="nl-schein-innen"/><stop offset="1" class="nl-schein-aussen"/></radialGradient></defs>${inhalt}</svg>`;
}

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
