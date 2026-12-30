// DESIGN: Event-Welt „david“ (Bilder-Ordner assets/events/david/), Teil von design/eventwelt.js → EVENT_WELT.
// Format der Felder: Kommentare in design/eventwelt/weihnachten.js (ab 0.66.0 je Bilder-Ordner eine Datei).
// ab 1.33.0 (Wunsch Lukas 30.12.2026: drei neue 48-h-Events nach Babel): grünes Hügeltal Elah am Morgen mit Zeltlager, Schafen,
// Olivenbäumen, Bach und Goliath als große Figur (3D per Skript, assets/deko/david-*.webp). Plätze wie bei Babel (dort geprüft
// bei 360/390/440 px), Bilder getauscht. Plätze Vorschlag Claude.
// Feuerschale wie die Babel-Fackel: links und rechts Platz für den Lichtfleck am Boden
const feuer = (block, dy, seite, rand, verz, breite = 60) => ({ bild: seite === 'links' ? 'david-feuerschale.webp' : 'david-feuerschale-r.webp', block, dy: dy - 20, seite, rand: Math.max(0, rand - 19), breite, anim: { art: 'flackern', x: 0.5, y: 0.33, verz } }); // Bild 452×488 mit Lichtfleck, Schale in der Mitte
export default {
  teile: [],
  knopf: true, // eigener Event-Knopf (assets/events/david/ui/event.webp)
  knopfErsatz: '🪨',
  deko: [
    // ganz oben: Olivenbaum, Steinhaufen, Fahne
    { bild: 'david-olivenbaum.webp', block: 5, dy: 30, seite: 'links', rand: 4, breite: 84, anim: { art: 'schwingen', verz: -1 } },
    { bild: 'david-steinhaufen.webp', block: 5, dy: 150, seite: 'links', rand: 46, breite: 44 },
    feuer(5, 150, 'links', 88, 0),
    { bild: 'david-fahne.webp', block: 5, dy: 178, seite: 'links', rand: 4, breite: 40, anim: { art: 'schwingen', verz: -2.4 } },
    // Schafherde
    { bild: 'david-schafe.webp', block: 4, dy: 70, seite: 'rechts', rand: 40, breite: 70, anim: { art: 'wackeln', verz: -2 } },
    { bild: 'david-schaf.webp', block: 4, dy: 122, seite: 'rechts', rand: 6, breite: 40, anim: { art: 'wackeln', verz: -0.7 } },
    feuer(4, 60, 'rechts', 6, -1.1),
    // Soldat am Speerständer, Palisade
    { bild: 'david-olivenbaum2.webp', block: 3, dy: 30, seite: 'links', rand: 6, breite: 44, anim: { art: 'schwingen', verz: -2 } },
    { bild: 'david-soldat.webp', block: 3, dy: 84, seite: 'links', rand: 46, breite: 42, anim: { art: 'wackeln', verz: -3 } },
    { bild: 'david-speere.webp', block: 3, dy: 150, seite: 'links', rand: 6, breite: 50 },
    feuer(3, 156, 'links', 72, -0.6),
    // Goliath steht drüben am Hang und guckt grimmig, davor der Bach
    { bild: 'david-goliath.webp', block: 2, dy: 40, seite: 'rechts', rand: 10, breite: 76, anim: { art: 'wackeln', verz: -1.3 } },
    { bild: 'david-bach.webp', block: 2, dy: 150, seite: 'rechts', rand: 6, breite: 90 },
    feuer(2, 172, 'rechts', 10, -1.7),
    // Zelte und Hirtenjunge
    { bild: 'david-zelt.webp', block: 1, dy: 34, seite: 'links', rand: 4, breite: 78 },
    { bild: 'david-hirte.webp', block: 1, dy: 96, seite: 'links', rand: 74, breite: 34, anim: { art: 'wackeln', verz: -3 } },
    { bild: 'david-palisade.webp', block: 1, dy: 150, seite: 'links', rand: 6, breite: 60 },
    feuer(1, 164, 'links', 78, -2.3),
    // Startansicht: Lagerfeuer, Soldat, Olivenbäume, Bach, Schafe, Zelt
    { bild: 'david-lagerfeuer.webp', block: 0, dy: 70, seite: 'rechts', rand: 8, breite: 70, anim: { art: 'flackern', x: 0.5, y: 0.7, verz: -1.5 } },
    { bild: 'david-soldat.webp', block: 0, dy: 196, seite: 'rechts', rand: 66, breite: 40, anim: { art: 'wackeln', verz: -0.4 } },
    feuer(0, 226, 'rechts', 12, -0.9, 66),
    { bild: 'david-olivenbaum.webp', block: 0, dy: 300, seite: 'rechts', rand: 4, breite: 92, anim: { art: 'schwingen', verz: -2.6 } },
    { bild: 'david-steinhaufen.webp', block: 0, dy: 446, seite: 'rechts', rand: 50, breite: 44 },
    { bild: 'david-schaf.webp', block: 0, dy: 470, seite: 'rechts', rand: 8, breite: 40, anim: { art: 'wackeln', verz: -1.8 } },
    { bild: 'david-zelt2.webp', block: 0, dy: 560, seite: 'rechts', rand: 14, breite: 64 }, // unten rechts liegt der Tempo-Knopf
    { bild: 'david-olivenbaum2.webp', block: 0, dy: 230, seite: 'links', rand: 6, breite: 40, anim: { art: 'schwingen', verz: -1 } },
    { bild: 'david-fahne.webp', block: 0, dy: 262, seite: 'links', rand: 44, breite: 32, anim: { art: 'schwingen', verz: -3.5 } },
    feuer(0, 330, 'links', 72, -1.4, 66),
    { bild: 'david-bach.webp', block: 0, dy: 412, seite: 'links', rand: 4, breite: 104 },
    { bild: 'david-schafe.webp', block: 0, dy: 496, seite: 'links', rand: 10, breite: 70, anim: { art: 'wackeln', verz: -2.2 } },
    { bild: 'david-zelt2.webp', block: 0, dy: 596, seite: 'links', rand: 10, breite: 62 },
    feuer(0, 640, 'links', 84, -2.8, 66),
  ],
  startMitte: 127,
  // Pollen statt Schnee: helle Pünktchen treiben langsam durchs Morgenlicht (Schneefall-Mechanik, Form in design/event-david.css)
  schneeflocken: 12,
  flocke: { dauerSek: [16, 28], groesse: [2, 4], wehen: [-70, 70], farben: ['rgba(255, 252, 220, .95)', 'rgba(255, 240, 160, .9)', 'rgba(255, 255, 255, .9)'] },
};
