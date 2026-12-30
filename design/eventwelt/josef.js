// DESIGN: Event-Welt „josef“ (Bilder-Ordner assets/events/josef/), Teil von design/eventwelt.js → EVENT_WELT.
// Format der Felder: Kommentare in design/eventwelt/weihnachten.js (ab 0.66.0 je Bilder-Ordner eine Datei).
// ab 1.34.0 (Wunsch Lukas 30.12.2026: drei weitere 48-h-Events nach Jona): Nilufer in der Mittagssonne mit Pyramide, Palmen, Kornsäcken, Kamel,
// Kühen und Kohlebecken am Weg
// (3D per Skript, assets/deko/josef-*.webp). Plätze wie bei Jona (dort geprüft bei 360/390/440 px), Bilder getauscht. Vorschlag Claude.
const licht = (block, dy, seite, rand, verz, breite = 66) => ({ bild: seite === 'links' ? 'josef-kohlebecken.webp' : 'josef-kohlebecken-r.webp', block, dy: dy - 8, seite, rand: Math.max(0, rand - 18), breite, anim: { art: 'flackern', x: seite === 'links' ? 0.63 : 0.37, y: 0.33, verz } }); // Bild mit Lichtfleck wie bei der Arche (Maße nach den echten Bildern)
export default {
  teile: [],
  knopf: true, // eigener Event-Knopf (assets/events/josef/ui/event.webp)
  knopfErsatz: '🌾',
  deko: [
    // ganz oben: Palme, Kornsäcke, Krüge
    { bild: 'josef-palme.webp', block: 5, dy: 30, seite: 'links', rand: 4, breite: 80, anim: { art: 'schwingen', verz: -1 } },
    { bild: 'josef-saecke.webp', block: 5, dy: 150, seite: 'links', rand: 46, breite: 50 },
    licht(5, 150, 'links', 88, 0),
    { bild: 'josef-kruege.webp', block: 5, dy: 178, seite: 'links', rand: 4, breite: 36 },
    // Pyramide, Schreiber
    { bild: 'josef-pyramide.webp', block: 4, dy: 70, seite: 'rechts', rand: 14, breite: 110 },
    { bild: 'josef-schreiber.webp', block: 4, dy: 132, seite: 'rechts', rand: 6, breite: 38, anim: { art: 'wackeln', verz: -0.6 } },
    licht(4, 60, 'rechts', 6, -1.1),
    // Papyrus, Josef im bunten Mantel, Kornsäcke
    { bild: 'josef-papyrus.webp', block: 3, dy: 30, seite: 'links', rand: 6, breite: 42 },
    { bild: 'josef-josef.webp', block: 3, dy: 84, seite: 'links', rand: 46, breite: 40, anim: { art: 'wackeln', verz: -3 } },
    { bild: 'josef-saecke.webp', block: 3, dy: 150, seite: 'links', rand: 6, breite: 56 },
    licht(3, 156, 'links', 72, -0.6),
    // Nilufer mit Kuh
    { bild: 'josef-nil.webp', block: 2, dy: 66, seite: 'rechts', rand: 4, breite: 100 },
    { bild: 'josef-kuh.webp', block: 2, dy: 136, seite: 'rechts', rand: 8, breite: 78, anim: { art: 'wackeln', verz: -1.2 } },
    licht(2, 172, 'rechts', 10, -1.7),
    // Palme, Kamel, magere Kuh
    { bild: 'josef-palme2.webp', block: 1, dy: 34, seite: 'links', rand: 4, breite: 70 },
    { bild: 'josef-kuh2.webp', block: 1, dy: 96, seite: 'links', rand: 74, breite: 44, anim: { art: 'wackeln', verz: -3 } },
    { bild: 'josef-kamel.webp', block: 1, dy: 150, seite: 'links', rand: 6, breite: 62, anim: { art: 'wackeln', verz: -2 } },
    licht(1, 164, 'links', 78, -2.3),
    // Startansicht: Kamel, Schreiber, Palme, Säcke, Krüge, Papyrus
    { bild: 'josef-kamel.webp', block: 0, dy: 70, seite: 'rechts', rand: 6, breite: 84, anim: { art: 'wackeln', verz: -1.5 } },
    { bild: 'josef-schreiber.webp', block: 0, dy: 196, seite: 'rechts', rand: 66, breite: 38, anim: { art: 'wackeln', verz: -0.4 } },
    licht(0, 226, 'rechts', 12, -0.9, 66),
    { bild: 'josef-palme.webp', block: 0, dy: 300, seite: 'rechts', rand: 4, breite: 88, anim: { art: 'schwingen', verz: -2.6 } },
    { bild: 'josef-saecke.webp', block: 0, dy: 446, seite: 'rechts', rand: 50, breite: 48 },
    { bild: 'josef-kruege.webp', block: 0, dy: 470, seite: 'rechts', rand: 8, breite: 34 },
    { bild: 'josef-papyrus.webp', block: 0, dy: 560, seite: 'rechts', rand: 14, breite: 48 },
    { bild: 'josef-kruege.webp', block: 0, dy: 230, seite: 'links', rand: 6, breite: 38 },
    { bild: 'josef-josef.webp', block: 0, dy: 262, seite: 'links', rand: 48, breite: 36, anim: { art: 'wackeln', verz: -3.5 } },
    licht(0, 330, 'links', 72, -1.4, 66),
    { bild: 'josef-nil.webp', block: 0, dy: 412, seite: 'links', rand: 4, breite: 104 },
    { bild: 'josef-kuh.webp', block: 0, dy: 496, seite: 'links', rand: 10, breite: 58, anim: { art: 'wackeln', verz: -2.2 } },
    { bild: 'josef-palme2.webp', block: 0, dy: 596, seite: 'links', rand: 10, breite: 60 },
    licht(0, 640, 'links', 84, -2.8, 66),
  ],
  startMitte: 127,
  // Feiner Wüstenstaub statt Schnee (Form in design/event-josef.css)
  schneeflocken: 12,
  flocke: { dauerSek: [16, 28], groesse: [2, 4], wehen: [-70, 70], farben: ['rgba(255, 240, 200, .95)', 'rgba(255, 220, 150, .9)', 'rgba(255, 255, 255, .85)'] },
};
