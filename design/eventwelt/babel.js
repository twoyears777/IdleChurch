// DESIGN: Event-Welt „babel“ (Bilder-Ordner assets/events/babel/), Teil von design/eventwelt.js → EVENT_WELT.
// Format der Felder: Kommentare in design/eventwelt/weihnachten.js (ab 0.66.0 je Bilder-Ordner eine Datei).
// ab 1.31.0 (Wunsch Lukas 29.12.2026: Turmbau zu Babel nach dem Arche-System): Lehmstadt in der Abendsonne mit Kamelen,
// Dattelpalmen, Ziegelstapeln, Brennofen, Kran, Bauleuten und Fackeln am Weg (3D per Skript, assets/deko/babel-*.webp).
// Plätze wie bei der Arche (dort geprüft bei 360/390/440 px), Bilder getauscht. Plätze Vorschlag Claude.
// Fackelbild hat links und rechts Platz für den Lichtfleck am Boden (je ca. ein Viertel), darum etwas weiter außen; höher als die Arche-Laternen
const fackel = (block, dy, seite, rand, verz, breite = 40) => ({ bild: seite === 'links' ? 'babel-fackel.webp' : 'babel-fackel-r.webp', block, dy: dy - 24, seite, rand: Math.max(0, rand - 9), breite, anim: { art: 'flackern', x: 0.5, y: 0.2, verz } });
export default {
  teile: [],
  knopf: true, // eigener Event-Knopf (assets/events/babel/ui/event.webp)
  knopfErsatz: '🧱',
  deko: [
    // ganz oben: Palme, Krüge, Sandstein
    { bild: 'babel-palme.webp', block: 5, dy: 30, seite: 'links', rand: 4, breite: 84, anim: { art: 'schwingen', verz: -1 } },
    { bild: 'babel-kruege.webp', block: 5, dy: 150, seite: 'links', rand: 46, breite: 44 },
    fackel(5, 150, 'links', 88, 0),
    { bild: 'babel-sandstein.webp', block: 5, dy: 178, seite: 'links', rand: 4, breite: 44 },
    // Kamelpaar
    { bild: 'babel-kamel.webp', block: 4, dy: 70, seite: 'rechts', rand: 48, breite: 60, anim: { art: 'wackeln', verz: -2 } },
    { bild: 'babel-kamelin.webp', block: 4, dy: 122, seite: 'rechts', rand: 6, breite: 54 },
    fackel(4, 60, 'rechts', 6, -1.1),
    // Maurer an der Mauer, Ziegelstapel
    { bild: 'babel-palme2.webp', block: 3, dy: 30, seite: 'links', rand: 6, breite: 40, anim: { art: 'schwingen', verz: -2 } },
    { bild: 'babel-maurer.webp', block: 3, dy: 84, seite: 'links', rand: 46, breite: 46, anim: { art: 'wackeln', verz: -3 } },
    { bild: 'babel-ziegelstapel.webp', block: 3, dy: 150, seite: 'links', rand: 6, breite: 60 },
    fackel(3, 156, 'links', 72, -0.6),
    // Oase, Ziegelei
    { bild: 'babel-oase.webp', block: 2, dy: 66, seite: 'rechts', rand: 4, breite: 102 },
    { bild: 'babel-ziegelfeld.webp', block: 2, dy: 136, seite: 'rechts', rand: 8, breite: 78 },
    fackel(2, 172, 'rechts', 10, -1.7),
    // Kran mit Ziegelträger
    { bild: 'babel-kran.webp', block: 1, dy: 34, seite: 'links', rand: 4, breite: 76, anim: { art: 'schwingen', verz: 0 } },
    { bild: 'babel-traeger.webp', block: 1, dy: 96, seite: 'links', rand: 74, breite: 36, anim: { art: 'wackeln', verz: -3 } },
    { bild: 'babel-ziegelstapel.webp', block: 1, dy: 150, seite: 'links', rand: 6, breite: 56 },
    fackel(1, 164, 'links', 78, -2.3),
    // Startansicht: Brennofen, Baumeister, Palmen, Oase, Kamel, Krüge
    { bild: 'babel-brennofen.webp', block: 0, dy: 70, seite: 'rechts', rand: 8, breite: 78, anim: { art: 'flackern', x: 0.5, y: 0.78, verz: -1.5 } },
    { bild: 'babel-baumeister.webp', block: 0, dy: 196, seite: 'rechts', rand: 66, breite: 44, anim: { art: 'wackeln', verz: -0.4 } },
    fackel(0, 226, 'rechts', 12, -0.9, 44),
    { bild: 'babel-palme.webp', block: 0, dy: 300, seite: 'rechts', rand: 4, breite: 92, anim: { art: 'schwingen', verz: -2.6 } },
    { bild: 'babel-kruege.webp', block: 0, dy: 446, seite: 'rechts', rand: 50, breite: 46 },
    { bild: 'babel-sandstein.webp', block: 0, dy: 470, seite: 'rechts', rand: 8, breite: 42 },
    { bild: 'babel-sandstein.webp', block: 0, dy: 560, seite: 'rechts', rand: 14, breite: 64 }, // unten rechts liegt der Tempo-Knopf
    { bild: 'babel-palme2.webp', block: 0, dy: 230, seite: 'links', rand: 6, breite: 36, anim: { art: 'schwingen', verz: -1 } },
    { bild: 'babel-palme2.webp', block: 0, dy: 262, seite: 'links', rand: 40, breite: 30, anim: { art: 'schwingen', verz: -3.5 } },
    fackel(0, 330, 'links', 72, -1.4, 44),
    { bild: 'babel-oase.webp', block: 0, dy: 412, seite: 'links', rand: 4, breite: 108 },
    { bild: 'babel-kamel.webp', block: 0, dy: 496, seite: 'links', rand: 10, breite: 62, anim: { art: 'wackeln', verz: -2.2 } },
    { bild: 'babel-ziegelstapel.webp', block: 0, dy: 596, seite: 'links', rand: 10, breite: 66 },
    fackel(0, 640, 'links', 84, -2.8, 44),
  ],
  startMitte: 127,
  // Funken statt Schnee: wenige warme Funken aus Öfen und Fackeln steigen langsam auf (Schneefall-Mechanik, Form in design/event-babel.css)
  schneeflocken: 14,
  flocke: { dauerSek: [14, 26], groesse: [2, 4], wehen: [-60, 60], farben: ['rgba(255, 196, 110, .95)', 'rgba(255, 150, 70, .9)', 'rgba(255, 230, 150, .9)'] },
};
