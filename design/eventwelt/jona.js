// DESIGN: Event-Welt „jona“ (Bilder-Ordner assets/events/jona/), Teil von design/eventwelt.js → EVENT_WELT.
// Format der Felder: Kommentare in design/eventwelt/weihnachten.js (ab 0.66.0 je Bilder-Ordner eine Datei).
// ab 1.33.0 (Wunsch Lukas 30.12.2026): Hafen von Jafo im Sturm in der Dämmerung mit Stegen, Fässern, Netzen, Wal im Becken und
// Sturmlaternen am Weg (3D per Skript, assets/deko/jona-*.webp). Plätze wie bei Babel, Bilder getauscht. Vorschlag Claude.
const laterne = (block, dy, seite, rand, verz, breite = 66) => ({ bild: seite === 'links' ? 'jona-laterne.webp' : 'jona-laterne-r.webp', block, dy: dy - 8, seite, rand: Math.max(0, rand - 18), breite, anim: { art: 'flackern', x: seite === 'links' ? 0.63 : 0.37, y: 0.33, verz } }); // Bild mit Lichtfleck wie bei der Arche (573×486)
export default {
  teile: [],
  knopf: true, // eigener Event-Knopf (assets/events/jona/ui/event.webp)
  knopfErsatz: '🐋',
  deko: [
    // ganz oben: Palme, Fässer, Poller
    { bild: 'jona-palme.webp', block: 5, dy: 30, seite: 'links', rand: 4, breite: 80, anim: { art: 'schwingen', verz: -1 } },
    { bild: 'jona-faesser.webp', block: 5, dy: 150, seite: 'links', rand: 46, breite: 46 },
    laterne(5, 150, 'links', 88, 0),
    { bild: 'jona-poller.webp', block: 5, dy: 178, seite: 'links', rand: 4, breite: 34 },
    // Wal im Becken, Möwe
    { bild: 'jona-wal.webp', block: 4, dy: 70, seite: 'rechts', rand: 20, breite: 96, anim: { art: 'wackeln', verz: -2 } },
    { bild: 'jona-moewe.webp', block: 4, dy: 122, seite: 'rechts', rand: 6, breite: 34, anim: { art: 'wackeln', verz: -0.6 } },
    laterne(4, 60, 'rechts', 6, -1.1),
    // Matrose mit Kisten
    { bild: 'jona-anker.webp', block: 3, dy: 30, seite: 'links', rand: 6, breite: 40 },
    { bild: 'jona-matrose.webp', block: 3, dy: 84, seite: 'links', rand: 46, breite: 40, anim: { art: 'wackeln', verz: -3 } },
    { bild: 'jona-kisten.webp', block: 3, dy: 150, seite: 'links', rand: 6, breite: 56 },
    laterne(3, 156, 'links', 72, -0.6),
    // Steg, Ruderboot
    { bild: 'jona-steg.webp', block: 2, dy: 66, seite: 'rechts', rand: 4, breite: 100 },
    { bild: 'jona-ruderboot.webp', block: 2, dy: 136, seite: 'rechts', rand: 8, breite: 78, anim: { art: 'wackeln', verz: -1.2 } },
    laterne(2, 172, 'rechts', 10, -1.7),
    // Felsen, Jona schmollt unterm Rizinusblatt, Netze
    { bild: 'jona-felsen.webp', block: 1, dy: 34, seite: 'links', rand: 4, breite: 70 },
    { bild: 'jona-jona.webp', block: 1, dy: 96, seite: 'links', rand: 74, breite: 40, anim: { art: 'wackeln', verz: -3 } },
    { bild: 'jona-netze.webp', block: 1, dy: 150, seite: 'links', rand: 6, breite: 62 },
    laterne(1, 164, 'links', 78, -2.3),
    // Startansicht: Ruderboot, Matrose, Palme, Fässer, Poller, Kisten
    { bild: 'jona-ruderboot.webp', block: 0, dy: 70, seite: 'rechts', rand: 6, breite: 84, anim: { art: 'wackeln', verz: -1.5 } },
    { bild: 'jona-matrose.webp', block: 0, dy: 196, seite: 'rechts', rand: 66, breite: 40, anim: { art: 'wackeln', verz: -0.4 } },
    laterne(0, 226, 'rechts', 12, -0.9, 70),
    { bild: 'jona-palme.webp', block: 0, dy: 300, seite: 'rechts', rand: 4, breite: 88, anim: { art: 'schwingen', verz: -2.6 } },
    { bild: 'jona-faesser.webp', block: 0, dy: 446, seite: 'rechts', rand: 50, breite: 46 },
    { bild: 'jona-poller.webp', block: 0, dy: 470, seite: 'rechts', rand: 8, breite: 32 },
    { bild: 'jona-felsen.webp', block: 0, dy: 560, seite: 'rechts', rand: 14, breite: 64 }, // unten rechts liegt der Tempo-Knopf
    { bild: 'jona-anker.webp', block: 0, dy: 230, seite: 'links', rand: 6, breite: 38 },
    { bild: 'jona-moewe.webp', block: 0, dy: 262, seite: 'links', rand: 48, breite: 30, anim: { art: 'wackeln', verz: -3.5 } },
    laterne(0, 330, 'links', 72, -1.4, 70),
    { bild: 'jona-steg.webp', block: 0, dy: 412, seite: 'links', rand: 4, breite: 104 },
    { bild: 'jona-kisten.webp', block: 0, dy: 496, seite: 'links', rand: 10, breite: 58 },
    { bild: 'jona-netze.webp', block: 0, dy: 596, seite: 'links', rand: 10, breite: 60 },
    laterne(0, 640, 'links', 84, -2.8, 70),
  ],
  startMitte: 127,
  // Regen statt Schnee: dünne schräge Striche fallen schnell (Form und Bewegung in design/event-jona.css)
  schneeflocken: 24,
  flocke: { dauerSek: [0.8, 1.3], groesse: [12, 22], wehen: [-60, -20] },
};
