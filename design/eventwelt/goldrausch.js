// DESIGN: Event-Welt „goldrausch“ (Bilder-Ordner assets/events/goldrausch/), Teil von design/eventwelt.js → EVENT_WELT.
// Format der Felder: Kommentare in design/eventwelt/weihnachten.js (ab 0.66.0 je Bilder-Ordner eine Datei).
// ab 1.10.0 (Wunsch Lukas 19.12.2026: Wildwest-Event „Goldrausch“): Wüste mit Kakteen, Felsen, Wasserturm, Windrad, Mine,
// Fässern, Kuhschädel, Geier, Pferd und Laternen (Canva 1.10.0, assets/deko/goldrausch-*.webp). Plätze wie Dschungel.
// Bewegungen: Steppenläufer rollen (neu, design/event-goldrausch.css), Geier/Pferd wackeln, Windrad schwingt, Laternen
// flackern. Plätze und Auswahl Vorschlag Claude.
const L = { art: 'flackern', x: 0.3, y: 0.72 }; // Flamme in der Laterne
export default {
  teile: [],
  knopf: true, // eigener Event-Knopf (assets/events/goldrausch/ui/event.webp, Canva 1.10.0)
  knopfErsatz: '🤠',
  deko: [
    // ganz oben: Mine, Kaktus, Laterne, Felsen
    { bild: 'goldrausch-mine.webp', block: 5, dy: 60, seite: 'links', rand: 6, breite: 78 },
    { bild: 'goldrausch-kaktus.webp', block: 5, dy: 230, seite: 'rechts', rand: 50, breite: 32 },
    { bild: 'goldrausch-laterne.webp', block: 5, dy: 120, seite: 'links', rand: 84, breite: 22, anim: { ...L, verz: 0 } },
    { bild: 'goldrausch-steppenlaeufer.webp', block: 5, dy: 170, seite: 'links', rand: 10, breite: 32, anim: { art: 'rollen', verz: -2 } },
    { bild: 'goldrausch-felsen.webp', block: 5, dy: 190, seite: 'rechts', rand: 6, breite: 54 },
    // Wasserturm links, Geier rechts
    { bild: 'goldrausch-wasserturm.webp', block: 4, dy: 40, seite: 'links', rand: 6, breite: 50 },
    { bild: 'goldrausch-geier.webp', block: 4, dy: 92, seite: 'rechts', rand: 10, breite: 34, anim: { art: 'wackeln', verz: -1 } },
    { bild: 'goldrausch-kaktus.webp', block: 4, dy: 170, seite: 'rechts', rand: 50, breite: 30 },
    { bild: 'goldrausch-schaedel.webp', block: 4, dy: 200, seite: 'links', rand: 40, breite: 44 },
    // Windrad, Fässer, Laterne
    { bild: 'goldrausch-windrad.webp', block: 3, dy: 40, seite: 'rechts', rand: 6, breite: 48, anim: { art: 'schwingen', verz: -1.5 } },
    { bild: 'goldrausch-faesser.webp', block: 3, dy: 110, seite: 'links', rand: 8, breite: 52 },
    { bild: 'goldrausch-laterne.webp', block: 3, dy: 90, seite: 'rechts', rand: 60, breite: 22, anim: { ...L, verz: -1.3 } },
    { bild: 'goldrausch-steppenlaeufer.webp', block: 3, dy: 210, seite: 'rechts', rand: 20, breite: 28, anim: { art: 'rollen', verz: -6 } },
    { bild: 'goldrausch-felsen.webp', block: 3, dy: 200, seite: 'links', rand: 50, breite: 44 },
    // Pferd am Pfosten, Kakteen
    { bild: 'goldrausch-pferd.webp', block: 2, dy: 70, seite: 'links', rand: 6, breite: 56, anim: { art: 'wackeln', verz: -2.5 } },
    { bild: 'goldrausch-kaktus.webp', block: 2, dy: 50, seite: 'rechts', rand: 10, breite: 34 },
    { bild: 'goldrausch-schaedel.webp', block: 2, dy: 160, seite: 'rechts', rand: 40, breite: 40 },
    { bild: 'goldrausch-laterne.webp', block: 2, dy: 180, seite: 'links', rand: 60, breite: 22, anim: { ...L, verz: -0.6 } },
    // Felsen, Fässer, Geier
    { bild: 'goldrausch-felsen.webp', block: 1, dy: 60, seite: 'rechts', rand: 6, breite: 52 },
    { bild: 'goldrausch-geier.webp', block: 1, dy: 130, seite: 'links', rand: 10, breite: 32, anim: { art: 'wackeln', verz: -3 } },
    { bild: 'goldrausch-faesser.webp', block: 1, dy: 190, seite: 'rechts', rand: 30, breite: 46 },
    { bild: 'goldrausch-steppenlaeufer.webp', block: 1, dy: 220, seite: 'links', rand: 40, breite: 30, anim: { art: 'rollen', verz: -4 } },
    // Startansicht: Mine, Wasserturm, Windrad, Pferd, Kakteen, Laternen, Steppenläufer
    { bild: 'goldrausch-windrad.webp', block: 0, dy: 70, seite: 'rechts', rand: 8, breite: 56, anim: { art: 'schwingen', verz: -4 } },
    { bild: 'goldrausch-laterne.webp', block: 0, dy: 165, seite: 'rechts', rand: 66, breite: 22, anim: { ...L, verz: -2.1 } },
    { bild: 'goldrausch-kaktus.webp', block: 0, dy: 250, seite: 'rechts', rand: 14, breite: 38 },
    { bild: 'goldrausch-faesser.webp', block: 0, dy: 340, seite: 'rechts', rand: 10, breite: 54 },
    { bild: 'goldrausch-schaedel.webp', block: 0, dy: 450, seite: 'rechts', rand: 40, breite: 42 },
    { bild: 'goldrausch-felsen.webp', block: 0, dy: 560, seite: 'rechts', rand: 12, breite: 52 }, // unten rechts liegt der Tempo-Knopf
    { bild: 'goldrausch-wasserturm.webp', block: 0, dy: 140, seite: 'links', rand: 6, breite: 56 },
    { bild: 'goldrausch-geier.webp', block: 0, dy: 260, seite: 'links', rand: 50, breite: 34, anim: { art: 'wackeln', verz: -0.4 } },
    { bild: 'goldrausch-mine.webp', block: 0, dy: 390, seite: 'links', rand: 6, breite: 80 },
    { bild: 'goldrausch-pferd.webp', block: 0, dy: 520, seite: 'links', rand: 10, breite: 58, anim: { art: 'wackeln', verz: -1.8 } },
    { bild: 'goldrausch-steppenlaeufer.webp', block: 0, dy: 600, seite: 'links', rand: 60, breite: 30, anim: { art: 'rollen', verz: 0 } },
    { bild: 'goldrausch-laterne.webp', block: 0, dy: 640, seite: 'links', rand: 20, breite: 22, anim: { ...L, verz: -3.1 } },
  ],
  startMitte: 127,
  // Staubkörnchen wehen (Schneefall-Mechanik, Form in design/event-goldrausch.css): Sand-, Ocker- und Goldtöne
  schneeflocken: 22,
  flocke: { dauerSek: [9, 16], groesse: [3, 6], wehen: [40, 120], farben: ['#e8c48a', '#d9a866', '#c98f52', '#f3d9a6', '#ffd24a'] },
};
