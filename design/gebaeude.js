// DESIGN: Zeichnung eines Ministry-Gebäudes (SVG), handgezeichneter Stil.
// Zum Umgestalten nur diese Datei und design/aussehen.js ändern.
import { ZEICHEN_FARBEN as F } from './aussehen.js';
import { bild, bildKlein, ASSETS } from './assets.js';

// Filter für leicht krumme Linien (wie mit der Hand gezeichnet)
const KRAKELIG = `<filter id="krakelig" x="-10%" y="-20%" width="120%" height="140%">
  <feTurbulence type="fractalNoise" baseFrequency="0.035" numOctaves="2" seed="7"/>
  <feDisplacementMap in="SourceGraphic" scale="3.2"/></filter>`;

// Liegt ein Gebäude-Bild in assets/ministries/<id>/gebaeude.webp, wird es statt der Zeichnung gezeigt.
// Ab 0.22.0 mit look (Datei-Name der Look-Stufe, z. B. 'gebaeude-10'): zuerst das Look-Bild, fehlt es gebaeude.webp, dann die Zeichnung.
export function gebaeudeSvg(aussehen, gebaut = true, look = null, klein = false) { // klein ab 1.17.2: kleine Kopie (Sammlung)
  const zeichnung = gebaeudeZeichnung(aussehen, gebaut);
  if (!aussehen.gebaeudeBild) return zeichnung;
  const b = klein ? bildKlein : bild;
  const normal = b(aussehen.gebaeudeBild, zeichnung, 'gebaeude-svg');
  // ab 0.83.0: ungebaut im Kritzel-Event als Bleistift-Skizze (statt entsättigt), fehlt sie: das normale Bild
  if (!gebaut && aussehen.gebaeudeSkizze) return bild(aussehen.gebaeudeSkizze, normal, 'gebaeude-svg gebaeude-skizze');
  return look && gebaut && aussehen.gebaeudeLook ? b(aussehen.gebaeudeLook(look), normal, 'gebaeude-svg gebaeude-look') : normal;
}

// Misst den durchsichtigen Rand oben im Gebäudebild und setzt ihn als --leer-oben (Anteil der Bildbreite)
// auf den Ministry-Block. So sitzt die obere Reihe bei jedem Bild gleich nah am Gebäude,
// auch wenn ein eigenes Bild oben mehr oder weniger Luft hat. Ohne Bild (Zeichnung) bleibt es 0.
const LEER_SCHWELLE = 20; // Deckkraft (0–255), ab der ein Pixel zum Gebäude zählt
const leerCache = new Map();

export function gebaeudeOben(platz, block = platz) {
  block.style.removeProperty('--leer-oben');
  const img = platz.querySelector('img.gebaeude-svg');
  if (!img) return;
  const setzen = () => {
    const wert = leerObenMessen(img);
    if (wert > 0) block.style.setProperty('--leer-oben', String(wert));
  };
  if (img.complete && img.naturalWidth) setzen();
  else img.addEventListener('load', setzen, { once: true });
}

function leerObenMessen(img) {
  if (leerCache.has(img.src)) return leerCache.get(img.src);
  let wert = 0;
  try {
    const b = img.naturalWidth, h = img.naturalHeight;
    const c = document.createElement('canvas');
    c.width = b; c.height = h;
    const ctx = c.getContext('2d', { willReadFrequently: true });
    ctx.drawImage(img, 0, 0);
    const daten = ctx.getImageData(0, 0, b, h).data;
    let zeile = 0;
    suche: for (; zeile < h; zeile++) {
      for (let x = 0; x < b; x++) if (daten[(zeile * b + x) * 4 + 3] > LEER_SCHWELLE) break suche;
    }
    wert = zeile < h ? zeile / b : 0;
    c.width = c.height = 0; // ab 1.21.0 (Leistungs-Check): Grafikspeicher sofort freigeben (iOS hält Canvas sonst bis zur Speicherbereinigung, ≈ 1 MB je Gebäude)
  } catch { wert = 0; }
  leerCache.set(img.src, wert);
  return wert;
}

function gebaeudeZeichnung(aussehen, gebaut) {
  const dach = gebaut ? aussehen.dach : F.gesperrtDach;
  const dachHell = gebaut ? aussehen.dachHell : F.gesperrtWand;
  const wand = gebaut ? aussehen.wand : F.gesperrtWand;
  const r = F.rand;
  const s = `stroke="${r}" stroke-width="3.5" stroke-linejoin="round" stroke-linecap="round"`;
  return `
<svg viewBox="0 -24 180 174" class="gebaeude-svg" aria-hidden="true">
  <defs>${KRAKELIG}</defs>
  <ellipse cx="90" cy="139" rx="80" ry="9" fill="${F.schatten}"/>
  <g filter="url(#krakelig)">
    <!-- Turm -->
    <path d="M75 9 L105 7 L106 50 L74 49 Z" fill="${wand}" ${s}/>
    <path d="M70 13 L90 -7 L111 12 Z" fill="${dach}" ${s}/>
    <path d="M90 -21 L90 -5 M83 -14 L97 -13" stroke="${F.kreuz}" stroke-width="5" stroke-linecap="round"/>
    <path d="M90 -21 L90 -5 M83 -14 L97 -13" stroke="${r}" stroke-width="1.5" stroke-linecap="round" fill="none"/>
    <!-- Haus -->
    <path d="M21 62 L159 61 L160 135 L20 134 Z" fill="${wand}" ${s}/>
    <path d="M30 122 q20 3 40 0 M110 123 q20 3 40 -1" fill="none" stroke="${r}" stroke-width="1.5" opacity=".35"/>
    <!-- Dach mit Strichen -->
    <path d="M7 69 L47 29 L133 31 L173 68 Z" fill="${dach}" ${s}/>
    <path d="M30 58 L54 37 M50 60 L70 38 M72 61 L90 39 M94 61 L110 39 M116 61 L130 40 M138 62 L148 50" fill="none" stroke="${dachHell}" stroke-width="2.5" stroke-linecap="round"/>
    <!-- Fenster -->
    <path d="M33 104 L33 90 Q46 74 60 90 L60 104 Z" fill="${F.glas}" ${s}/>
    <path d="M46 84 L46 104 M33 95 L60 95" stroke="${r}" stroke-width="2" fill="none"/>
    <path d="M120 104 L120 90 Q134 74 148 90 L148 104 Z" fill="${F.glas}" ${s}/>
    <path d="M134 84 L134 104 M120 95 L148 95" stroke="${r}" stroke-width="2" fill="none"/>
    <!-- Tür -->
    <path d="M74 135 L74 101 Q90 84 106 101 L106 135 Z" fill="${F.holz}" ${s}/>
    <path d="M84 104 L84 132 M96 104 L96 132" stroke="${r}" stroke-width="1.5" opacity=".4"/>
    <circle cx="100" cy="119" r="2.5" fill="${F.kreuz}"/>
    <!-- Blumenkasten -->
    <path d="M30 108 L63 108 L61 114 L32 114 Z" fill="${F.holz}" ${s} stroke-width="2"/>
    <circle cx="38" cy="106" r="3" fill="#d9824f"/><circle cx="47" cy="105" r="3" fill="#f2c14e"/><circle cx="56" cy="106" r="3" fill="#c96f73"/>
  </g>
</svg>`;
}

// Weg über die Karte (Trampelpfad mit Steinen)
// Weg: Sandweg mit Textur aus Canva (assets/welt/weg.webp). Ab 0.9.0-12 klare Kontur im Cartoon-Stil;
// der krakelige Sketch-Rand lässt sich über KARTE_MASSE.wegKrakelig wieder einschalten.
// Fehlt die Textur, bleibt darunter die gemalte Sandfarbe sichtbar (Platzhalter).
const WEG_RAND = `<filter id="weg-krakelig" filterUnits="userSpaceOnUse" x="-10%" y="-2%" width="120%" height="104%">
  <feTurbulence type="fractalNoise" baseFrequency="0.06" numOctaves="2" seed="3"/>
  <feDisplacementMap in="SourceGraphic" scale="5"/></filter>`;

export function wegSvg(breite, hoehe, pfad, masse) {
  const k = masse.wegKachel;
  const f = masse.wegKrakelig ? ' filter="url(#weg-krakelig)"' : '';
  return `<svg class="weg" viewBox="0 0 ${breite} ${hoehe}" preserveAspectRatio="none" aria-hidden="true">
    <defs>${WEG_RAND}
      <pattern id="weg-textur" patternUnits="userSpaceOnUse" width="${k}" height="${k}">
        <image href="${ASSETS.welt.weg}" width="${k}" height="${k}" preserveAspectRatio="none"/>
      </pattern>
    </defs>
    <path d="${pfad}" fill="none" stroke="${F.wegSchatten}" stroke-width="${masse.wegBreite + 6}" stroke-linecap="round"${f}/>
    <path class="weg-linie" d="${pfad}" fill="none" stroke="${F.wegRand}" stroke-width="${masse.wegBreite}" stroke-linecap="round"${f}/>
    <path d="${pfad}" fill="none" stroke="${F.weg}" stroke-width="${masse.wegInnen}" stroke-linecap="round"${f}/>
    <path d="${pfad}" fill="none" stroke="url(#weg-textur)" stroke-width="${masse.wegInnen}" stroke-linecap="round"${f}/>
    <g class="weg-gras"></g>
  </svg>`;
}

// ab 0.90.0 (Dirt-Kirche, Wunsch Lukas: „der Weg muss auch aus Blöcken sein“): dieselbe Kurve wie wegSvg (wegX = Mitte des
// Wegs je Höhe), aber auf ein Blockraster gerastert – je Zeile (art.kachel px hoch) ein Streifen aus art.bloecke ganzen
// Blöcken um die Kurvenmitte der Zeile (die Kurve verschiebt sich je Zeile um weniger als die Streifenbreite, darum hängt
// die Treppe immer zusammen). Drei Ebenen: Schatten, dunkle Blockkante, Textur
// (welt/weg.webp = 16 × 16 Blöcke, darum Muster 16 × kachel). Farben in design/event-<bilder>.css (.wb-*). Nur für Event-Welten
// mit EVENT_WELT.<bilder>.wegBloecke – alle anderen Welten nehmen wegSvg.
export function wegBloeckeSvg(breite, hoehe, wegX, masse, art) {
  const k = art.kachel;
  const n = art.bloecke ?? Math.max(2, Math.round(masse.wegInnen / k));
  const rand = art.rand ?? 3;
  const zeilen = [];
  for (let y = -k; y < hoehe + k; y += k) {
    const l = Math.round(wegX(y + k / 2) / k - n / 2) * k;
    zeilen.push([l, y, n * k]);
  }
  const pfad = (aussen, dy = 0) => zeilen.map(([x, y, w]) => `M${x - aussen} ${y - aussen + dy}h${w + 2 * aussen}v${k + 2 * aussen}h${-(w + 2 * aussen)}z`).join('');
  return `<svg class="weg weg-bloecke" viewBox="0 0 ${breite} ${hoehe}" preserveAspectRatio="none" aria-hidden="true">
    <defs><pattern id="weg-bloecke-textur" patternUnits="userSpaceOnUse" width="${16 * k}" height="${16 * k}">
      <image href="${ASSETS.welt.weg}" width="${16 * k}" height="${16 * k}" preserveAspectRatio="none"/>
    </pattern></defs>
    <path class="wb-schatten" d="${pfad(rand, art.schatten ?? 5)}"/>
    <path class="wb-kante" d="${pfad(rand)}"/>
    <path class="wb-flaeche" d="${pfad(0)}" fill="url(#weg-bloecke-textur)"/>
  </svg>`;
}

// Grasbüschel am Wegrand, steht aufrecht (x/y = Fußpunkt, seite 1/-1 spiegelt es)
export function grasBueschelSvg(x, y, seite, gross) {
  const s = gross ? 1.2 : 0.9;
  return `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${s * seite} ${s})">
    <path d="M-9 0 C-9 -6 -12 -10 -15 -13 M-4 0 C-4 -8 -5 -13 -6 -18 M1 0 C1 -8 3 -14 5 -19 M6 0 C7 -6 10 -10 14 -12"
      fill="none" stroke="${F.gras}" stroke-width="3" stroke-linecap="round"/>
    <path d="M-4 0 C-4 -8 -5 -13 -6 -18 M1 0 C1 -8 3 -14 5 -19" fill="none" stroke="${F.rand}" stroke-width="1.2" stroke-linecap="round" opacity=".55"/>
  </g>`;
}
