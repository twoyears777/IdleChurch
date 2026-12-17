// DESIGN: Szenen in der Spielwelt (ab 0.27.0, Designupdate Teil 1 – Wunsch Lukas: „Die Karte soll deutlich lebendiger
// werden … kleine Szenen wie einer, der freudig um 12 Körbe voll Brot herumhüpft“).
// Ton und Regeln: Google Doc „Idle Church – Design-Leitlinien“ (ID in CLAUDE.md). Bewegung steht in elemente.css („Szenen“),
// der Ablauf (wann was startet) in js/ansicht/szenen.js. Alle Zahlen hier sind Vorschläge von Claude und frei änderbar.
//
// Figuren als Ausschneide-Teile: Jedes Teil einer Figur ist ein eigenes Bild mit DERSELBEN Leinwand (gleich groß,
// Teil an seiner Stelle, Rest transparent). So liegen die Teile ohne Nachjustieren übereinander, und CSS dreht z. B.
// nur den Arm um die Schulter. Fehlt ein Bild, steht die Zeichnung unten (Leinwand 60 × 80).
// Bilder aus Canva (Export-Design DAHcOurUO84): Körbe Seite 78 (480 × 258); ab 0.27.0-4 mit Stilvorlage (Spielwelt-Figur)
// Bäcker + Tauben Seite 79 (340 × 400 / 160 × 120), Passanten Seiten 80–81 (300 × 400).
import { ASSETS, bild } from './assets.js';

const RAND = '#3a2314';
const STRICH = `stroke="${RAND}" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round"`;

// ---------- Brot-Szene „12 Körbe“ (Marktplatz, nach der Rückkehr) ----------
// Gag (Leitlinien: genau einer, zum Entdecken): Der Bäcker zählt am Ende nach und kratzt sich am Kopf,
// während eine Taube sich ein Stück Brot aus einem Korb holt.
export const BROT = {
  abSekunden: 1800,   // läuft nach dem Schließen der Offline-Meldung, wenn man mindestens so lange weg war (30 min)
  dauer: 8,           // Sekunden für die ganze Szene
  wartenMax: 20,      // ist der Marktplatz nicht zu sehen, wartet die Szene so viele Sekunden, sonst fällt sie aus
  pruefenAlle: 1,     // so oft (Sekunden) wird währenddessen nachgesehen
  // Platz (ab 0.27.0-4, Lukas: nichts steht auf der Straße): auf dem Wiesenstreifen unter dem Marktplatz
  // (MARKTPLATZ.abstandUnten), links der Straße – dort ist bei 360–440 px Breite immer frei.
  unterMarkt: 72,     // Fußlinie der Körbe so viele px unter der Unterkante des Marktplatzes
  links: 66,          // Mitte der Szene so viele px vom linken Rand
  koerbeBreite: 0.26, // Breite des Korb-Rings als Anteil der Marktplatz-Breite …
  koerbeMax: 95,      // … aber höchstens so viele px (rechts beginnt die Straße)
  rundeX: 0.5,        // halbe Breite der Hüpf-Runde als Anteil der Korb-Breite
  rundeY: 0.25,       // halbe Tiefe der Hüpf-Runde als Anteil der Korb-Breite
  baeckerHoehe: 0.9,  // Höhe des Bäckers als Anteil von --figur-hoehe (etwas kleiner als die Charaktere: Nebenfigur)
  huepfSek: 0.42,     // ein Hüpfer
  armSchulter: { x: 0.372, y: 0.372 }, // Drehpunkt des Arms (linke Schulter) auf der Leinwand (Anteile; Bilder 340 × 400)
  taubeBreite: 0.07,  // Breite der Taube als Anteil der Marktplatz-Breite
};

// Korb-Ring: 12 Körbe auf einem Oval, hinten kleiner (Platzhalter, Leinwand 120 × 72; Mitte des Ovals bei 33 % von unten)
function korb(x, y, s) {
  return `<g transform="translate(${x} ${y}) scale(${s})">
    <path d="M-8 -6 L8 -6 L6 4 L-6 4 Z" fill="#c9893f" ${STRICH} stroke-width="1.8"/>
    <path d="M-7 -6 C-6 -12 -1 -13 0 -9 C2 -14 7 -12 7 -6 Z" fill="#e3a857" ${STRICH} stroke-width="1.8"/>
    <path d="M-5 -1 L5 -1" stroke="${RAND}" stroke-width="1.2" stroke-linecap="round"/>
  </g>`;
}
const KOERBE_ERSATZ = (() => {
  const teile = [];
  for (let i = 0; i < 12; i++) {
    const w = (i / 12) * Math.PI * 2 - Math.PI / 2; // oben anfangen
    const x = 60 + Math.cos(w) * 46, y = 38 + Math.sin(w) * 20;
    teile.push({ x, y, s: 0.8 + (y - 18) / 40 * 0.35 });
  }
  teile.sort((a, b) => a.y - b.y); // hinten zuerst zeichnen
  return `<svg viewBox="0 0 120 72" aria-hidden="true">${teile.map((t) => korb(t.x.toFixed(1), (t.y + 8).toFixed(1), t.s.toFixed(2))).join('')}</svg>`;
})();

// Bäcker: Körper (ohne rechten Arm) und Arm auf derselben Leinwand 60 × 80
const BAECKER_KOERPER_ERSATZ = `<svg viewBox="0 0 60 80" aria-hidden="true">
  <path d="M22 76 L22 62 M38 76 L38 62" ${STRICH} stroke-width="5"/>
  <path d="M18 64 C16 46 20 36 30 36 C40 36 44 46 42 64 Z" fill="#fffaf0" ${STRICH}/>
  <path d="M23 46 L37 46 L36 62 L24 62 Z" fill="#e8dcc6" ${STRICH} stroke-width="1.8"/>
  <path d="M19 42 C12 46 10 52 14 56" fill="none" ${STRICH} stroke-width="5"/>
  <circle cx="30" cy="27" r="9" fill="#f1c9a0" ${STRICH}/>
  <path d="M21 20 C18 10 26 6 30 10 C34 6 42 10 39 20 Z" fill="#fffaf0" ${STRICH}/>
  <circle cx="27" cy="27" r="1.3" fill="${RAND}"/><circle cx="33" cy="27" r="1.3" fill="${RAND}"/>
  <path d="M27 31 Q30 33 33 31" fill="none" stroke="${RAND}" stroke-width="1.5" stroke-linecap="round"/>
</svg>`;
const BAECKER_ARM_ERSATZ = `<svg viewBox="0 0 60 80" aria-hidden="true">
  <path d="M38 34 C44 30 48 24 47 18" fill="none" ${STRICH} stroke-width="5"/>
  <ellipse cx="47" cy="15" rx="6" ry="3.6" fill="#d9a35a" ${STRICH} stroke-width="1.8"/>
</svg>`;

// Taube: sitzend und fliegend (Leinwand 40 × 30)
const TAUBE_SITZT_ERSATZ = `<svg viewBox="0 0 40 30" aria-hidden="true">
  <path d="M8 20 C8 12 16 8 24 10 C30 6 36 9 34 14 L30 15 C32 22 24 26 16 25 L6 26 Z" fill="#e9e6e0" ${STRICH} stroke-width="2"/>
  <path d="M34 13 L38 14 L34 15" fill="#d9824f" ${STRICH} stroke-width="1.5"/><circle cx="30" cy="12" r="1.2" fill="${RAND}"/>
  <path d="M16 15 C20 17 24 17 26 15" fill="none" stroke="${RAND}" stroke-width="1.5" stroke-linecap="round"/>
</svg>`;
const TAUBE_FLIEGT_ERSATZ = `<svg viewBox="0 0 40 30" aria-hidden="true">
  <path d="M10 18 C12 14 22 13 28 15 C33 13 37 15 35 18 C30 22 18 23 10 18 Z" fill="#e9e6e0" ${STRICH} stroke-width="2"/>
  <path d="M18 16 C14 6 8 4 6 6 C10 10 12 14 16 18 Z M22 16 C24 6 30 2 33 4 C30 9 28 13 25 17 Z" fill="#d8d4cc" ${STRICH} stroke-width="1.8"/>
  <path d="M35 17 L39 18 L35 19" fill="#d9824f" ${STRICH} stroke-width="1.5"/>
  <ellipse cx="38" cy="21" rx="3" ry="1.8" fill="#d9a35a" ${STRICH} stroke-width="1.2"/>
</svg>`;

// ---------- Paulus-Sprechblase (ab 0.32.0, Wunsch Lukas: „ab und zu … nicht zu oft, aber dann lange genug sichtbar“) ----------
// Erscheint über Paulus nur, wenn er auf dem Marktplatz steht (nicht auf Reise). Ablauf in js/ansicht/welt.js, Aussehen elemente.css.
export const PAULUS_BLASE = {
  abstandMinSek: 240, // Pause bis zur nächsten Blase, zufällig zwischen min und max (Vorschlag Claude: 4–8 min)
  abstandMaxSek: 480,
  sichtbarMs: 9000,   // so lange ist sie zu sehen (Vorschlag Claude: 9 s, der Text ist lang)
  breite: 236,        // px Breite der Blase (mehrzeilig)
  rand: 8,            // px Mindestabstand zum Bildschirmrand (die Blase wird bei Bedarf seitlich verschoben)
};

// ---------- Passanten auf dem Weg ----------
// Gemeindeleute laufen die ganze Straße hinunter, vom oberen Kartenrand bis ganz unten durch den Marktplatz
// (ab 0.29.0, Wunsch Lukas; vorher nur ein Stück im sichtbaren Bereich). Jede Art hat einen kleinen Gag im Bild.
// Ab 0.29.0 mehrere gleichzeitig und dazu der Pfarrer (Zeiten/Segen in js/inhalte/regeln.js, Logik js/logik/pfarrer.js).
export const PASSANTEN = {
  abstandMinSek: 25,  // Pause zwischen zwei Passanten (zufällig zwischen min und max)
  abstandMaxSek: 45,
  maxGleichzeitig: 4, // ab 0.29.0: so viele Passanten höchstens zugleich auf der Straße (ohne Pfarrer; Vorschlag Claude)
  tempo: 22,          // px pro Sekunde (ab 0.29.0, vorher 18 – die Strecke ist jetzt die ganze Karte; Vorschlag Claude)
  schritt: 16,        // Abstand der Punkte der Laufstrecke (px)
  spur: 8,            // px neben der Wegmitte (er geht leicht versetzt)
  hoehe: 0.8,         // Höhe als Anteil von --figur-hoehe (Nebenfiguren etwas kleiner als die Charaktere)
  wippenSek: 0.5,     // ein Schritt
  einblenden: 0.015,  // Anteil der Strecke für Ein-/Ausblenden am Anfang/Ende (ab 0.29.0 in CSS, ab 1.6.2 hier; gleicher Wert)
  pfarrerPruefenSek: 5, // so oft schaut die Ansicht, ob der Pfarrer losgehen darf
  // ab 0.31.0 (Wunsch Lukas): Stau vor dem Bibel-Karren – Werte Vorschlag Claude
  stauVorKarren: 34,    // so viel Weg (px) bleibt der Erste vor der Karren-Stelle stehen
  stauAbstand: 24,      // Weg (px) zwischen zwei Wartenden in der Schlange
  stauWeiterMs: 450,    // nach dem Einsammeln läuft jeder Wartende so viel später los als sein Vordermann
  stauBlaseMs: 3000,    // so lange zeigt der Erste seine Sprechblase (einmal pro Karren)
  // ab 0.42.0 (Feedback Lukas, Vorschlag Claude): Figuren laufen nicht mehr übereinander
  startAbstand: 64,     // Weg (px), den der Vordermann schon gegangen sein muss, bevor der Nächste losgeht (Figur ca. 51 px hoch)
  startWartenSek: 3,    // ist der Start besetzt, so viel später nochmal versuchen
  arten: [
    { id: 'auflauf' },     // Frau mit viel zu großer Auflaufform (Gemeindefest, Mitbring-Buffet)
    { id: 'kaffee' },      // älterer Herr mit Thermoskanne und Stapel Becher (Kirchenkaffee)
    { id: 'stuehle' },     // Jugendlicher mit einem Turm Klappstühle (Stuhlkreis)
    { id: 'gitarre' },     // ab 0.29.0: Lobpreis-Gitarrist mit viel zu vielen Notenständern
    { id: 'kinderwagen' }, // ab 0.29.0: Mutter, im Kinderwagen liegen Gesangbücher statt Baby
    { id: 'ballons' },     // ab 0.29.0: Mädchen, das mit seinen Luftballons fast abhebt (Kinderkirche)
    { id: 'hausmeister' }, // ab 0.29.0: Hausmeister mit Leiter und genau einer Glühbirne
    { id: 'rollator' },    // ab 0.29.0: Oma mit Streuselkuchen-Blech auf dem Rollator
  ],
  pfarrer: 'pfarrer',     // ab 0.29.0: winkender Pfarrer mit Bibel und Coffee-to-go (antippbar)
};

const PASSANT_ERSATZ = {
  auflauf: `<svg viewBox="0 0 60 80" aria-hidden="true">
    <path d="M24 76 L24 64 M36 76 L36 64" ${STRICH} stroke-width="5"/>
    <path d="M20 66 C18 48 22 38 30 38 C38 38 42 48 40 66 Z" fill="#c96f73" ${STRICH}/>
    <circle cx="30" cy="28" r="9" fill="#f1c9a0" ${STRICH}/><path d="M21 26 C20 16 40 16 39 26 C36 20 24 20 21 26 Z" fill="#8a5c2f" ${STRICH} stroke-width="2"/>
    <rect x="4" y="42" width="52" height="11" rx="3" fill="#e6a44e" ${STRICH}/>
    <path d="M8 44 C18 40 42 40 52 44" fill="none" stroke="#fffaf0" stroke-width="2" stroke-linecap="round"/>
  </svg>`,
  kaffee: `<svg viewBox="0 0 60 80" aria-hidden="true">
    <path d="M24 76 L24 64 M36 76 L36 64" ${STRICH} stroke-width="5"/>
    <path d="M20 66 C18 48 22 38 30 38 C38 38 42 48 40 66 Z" fill="#8fb3d9" ${STRICH}/>
    <circle cx="30" cy="28" r="9" fill="#f1c9a0" ${STRICH}/><path d="M22 24 C24 18 36 18 38 24" fill="none" stroke="#e9e6e0" stroke-width="3" stroke-linecap="round"/>
    <rect x="40" y="40" width="9" height="20" rx="3" fill="#5fd1a0" ${STRICH} stroke-width="2"/>
    <path d="M10 46 L18 46 L17 52 L11 52 Z M10 40 L18 40 L17 46 L11 46 Z" fill="#fffaf0" ${STRICH} stroke-width="1.5"/>
  </svg>`,
  stuehle: `<svg viewBox="0 0 60 80" aria-hidden="true">
    <path d="M24 76 L24 64 M36 76 L36 64" ${STRICH} stroke-width="5"/>
    <path d="M20 66 C18 50 22 42 30 42 C38 42 42 50 40 66 Z" fill="#5fd1a0" ${STRICH}/>
    <circle cx="30" cy="33" r="8" fill="#f1c9a0" ${STRICH}/>
    <g fill="#a8743f" ${STRICH} stroke-width="1.8"><rect x="14" y="2" width="32" height="5" rx="1"/><rect x="14" y="8" width="32" height="5" rx="1"/><rect x="14" y="14" width="32" height="5" rx="1"/><rect x="14" y="20" width="32" height="5" rx="1"/></g>
    <path d="M18 44 L16 26 M42 44 L44 26" ${STRICH} stroke-width="4"/>
  </svg>`,
};

export const SZENEN_BILD = {
  koerbe: bild(ASSETS.szenen.koerbe, KOERBE_ERSATZ),
  baeckerKoerper: bild(ASSETS.szenen.baeckerKoerper, BAECKER_KOERPER_ERSATZ),
  baeckerArm: bild(ASSETS.szenen.baeckerArm, BAECKER_ARM_ERSATZ),
  taubeSitzt: bild(ASSETS.szenen.taubeSitzt, TAUBE_SITZT_ERSATZ),
  taubeFliegt: bild(ASSETS.szenen.taubeFliegt, TAUBE_FLIEGT_ERSATZ),
  passant: (id) => bild(ASSETS.szenen.passant(id), PASSANT_ERSATZ[id] || PASSANT_ERSATZ.auflauf),
};
