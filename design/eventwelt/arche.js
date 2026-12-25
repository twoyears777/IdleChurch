// DESIGN: Event-Welt „arche“ (Bilder-Ordner assets/events/arche/), Teil von design/eventwelt.js → EVENT_WELT.
// Format der Felder: Kommentare in design/eventwelt/weihnachten.js (ab 0.66.0 je Bilder-Ordner eine Datei).
// ab 1.25.0 (Wunsch Lukas 25.12.2026: Arche Noah, Look „Abend nach der Flut“): Tiere stehen paarweise zwischen den Gebäuden,
// Laternen am Weg, Tümpel als Restwasser, Ölbäume (3D per Skript, assets/deko/arche-*.webp). Plätze Vorschlag Claude.
// Laternenbild hat links und rechts Platz für den Lichtfleck am Boden, darum breiter und weiter außen
const laterne = (block, dy, seite, rand, verz, breite = 64) => ({ bild: seite === 'links' ? 'arche-laterne.webp' : 'arche-laterne-r.webp', block, dy: dy - 8, seite, rand: Math.max(0, rand - 18), breite, anim: { art: 'flackern', x: seite === 'links' ? 0.6 : 0.4, y: 0.4, verz } });
export default {
  teile: [],
  knopf: true, // eigener Event-Knopf (assets/events/arche/ui/event.webp)
  knopfErsatz: '🕊️',
  deko: [
    // ganz oben: Ölbaum mit Taube, Zypressen
    { bild: 'arche-olivenbaum.webp', block: 5, dy: 50, seite: 'links', rand: 4, breite: 88 },
    { bild: 'arche-taube.webp', block: 5, dy: 166, seite: 'links', rand: 40, breite: 32, anim: { art: 'wackeln', verz: -1 } },
    laterne(5, 150, 'links', 88, 0),
    { bild: 'arche-felsen.webp', block: 5, dy: 200, seite: 'links', rand: 4, breite: 50 },
    // Löwenpaar
    { bild: 'arche-loewe.webp', block: 4, dy: 78, seite: 'rechts', rand: 48, breite: 60, anim: { art: 'wackeln', verz: -2 } },
    { bild: 'arche-loewin.webp', block: 4, dy: 128, seite: 'rechts', rand: 6, breite: 54 },
    laterne(4, 60, 'rechts', 6, -1.1),
    { bild: 'arche-felsen.webp', block: 4, dy: 190, seite: 'rechts', rand: 30, breite: 56 },
    // Zebrapaar unterm Ölbaum
    { bild: 'arche-zypresse.webp', block: 3, dy: 46, seite: 'links', rand: 6, breite: 27, anim: { art: 'schwingen', verz: -2 } },
    { bild: 'arche-zebra.webp', block: 3, dy: 76, seite: 'links', rand: 42, breite: 58, anim: { art: 'wackeln', verz: -3 } },
    { bild: 'arche-zebra-r.webp', block: 3, dy: 150, seite: 'links', rand: 6, breite: 54 },
    laterne(3, 156, 'links', 72, -0.6),
    // Tümpel mit Beiboot
    { bild: 'arche-teich.webp', block: 2, dy: 66, seite: 'rechts', rand: 4, breite: 102 },
    { bild: 'arche-boot.webp', block: 2, dy: 130, seite: 'rechts', rand: 8, breite: 78 },
    laterne(2, 172, 'rechts', 10, -1.7),
    { bild: 'arche-widder.webp', block: 2, dy: 188, seite: 'rechts', rand: 48, breite: 36, anim: { art: 'wackeln', verz: -4 } },
    // Giraffenpaar
    { bild: 'arche-giraffe.webp', block: 1, dy: 44, seite: 'links', rand: 8, breite: 52, anim: { art: 'schwingen', verz: 0 } },
    { bild: 'arche-giraffe2.webp', block: 1, dy: 62, seite: 'links', rand: 60, breite: 45, anim: { art: 'schwingen', verz: -3 } },
    { bild: 'arche-holzstapel.webp', block: 1, dy: 176, seite: 'links', rand: 10, breite: 62 },
    laterne(1, 164, 'links', 78, -2.3),
    // Startansicht: Elefantenpaar, Noah mit Laterne, Feuer, Tümpel, Schafe
    { bild: 'arche-elefant.webp', block: 0, dy: 62, seite: 'rechts', rand: 30, breite: 82, anim: { art: 'wackeln', verz: -1.5 } },
    { bild: 'arche-elefantin.webp', block: 0, dy: 142, seite: 'rechts', rand: 6, breite: 66 },
    { bild: 'arche-noah.webp', block: 0, dy: 214, seite: 'rechts', rand: 72, breite: 34, anim: { art: 'flackern', x: 0.12, y: 0.62, verz: -0.4 } },
    laterne(0, 226, 'rechts', 12, -0.9, 72),
    { bild: 'arche-olivenbaum.webp', block: 0, dy: 322, seite: 'rechts', rand: 4, breite: 96 },
    { bild: 'arche-schaf.webp', block: 0, dy: 432, seite: 'rechts', rand: 54, breite: 40, anim: { art: 'wackeln', verz: -2.6 } },
    { bild: 'arche-widder.webp', block: 0, dy: 462, seite: 'rechts', rand: 8, breite: 42 },
    { bild: 'arche-felsen.webp', block: 0, dy: 560, seite: 'rechts', rand: 14, breite: 64 }, // unten rechts liegt der Tempo-Knopf
    { bild: 'arche-zypresse.webp', block: 0, dy: 250, seite: 'links', rand: 6, breite: 30, anim: { art: 'schwingen', verz: -1 } },
    { bild: 'arche-zypresse.webp', block: 0, dy: 270, seite: 'links', rand: 38, breite: 25, anim: { art: 'schwingen', verz: -3.5 } },
    laterne(0, 330, 'links', 72, -1.4, 72),
    { bild: 'arche-teich.webp', block: 0, dy: 412, seite: 'links', rand: 4, breite: 108 },
    { bild: 'arche-lagerfeuer.webp', block: 0, dy: 510, seite: 'links', rand: 12, breite: 62, anim: { art: 'flackern', x: 0.5, y: 0.45, verz: -0.2 } },
    { bild: 'arche-vorraete.webp', block: 0, dy: 590, seite: 'links', rand: 10, breite: 70 },
    laterne(0, 640, 'links', 84, -2.8, 72),
  ],
  startMitte: 127,
  // Glühwürmchen: wenige warme Punkte steigen langsam auf (Schneefall-Mechanik, Form in design/event-arche.css)
  schneeflocken: 16,
  flocke: { dauerSek: [14, 26], groesse: [2, 4], wehen: [-60, 60], farben: ['rgba(255, 214, 120, .95)', 'rgba(255, 190, 90, .9)', 'rgba(240, 240, 160, .9)'] },
};
