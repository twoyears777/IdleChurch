// DESIGN: Event-Welt „atlantis“ (Bilder-Ordner assets/events/atlantis/), Teil von design/eventwelt.js → EVENT_WELT.
// Format der Felder: Kommentare in design/eventwelt/weihnachten.js (ab 0.66.0 je Bilder-Ordner eine Datei).
// ab 1.11.0 (Wunsch Lukas 19.12.2026: Unterwasser-Event „Atlantis“): Meeresgrund mit Ruinen, Seetang, Korallen, Anker,
// Schatzkiste, Krake, Qualle, Seepferdchen (Canva 1.11.0, assets/deko/atlantis-*.webp). Plätze wie Goldrausch.
// Fische statt Vögel (Lukas 19.12.2026): Clownfisch, Fischschwarm und Schildkröte schwimmen hin und her (neue Deko-Art
// „schwimmen“), Qualle schwebt („schweben“), Seetang wiegt sich, Krake/Seepferdchen/Schatzkiste wackeln. Plätze Vorschlag Claude.
export default {
  teile: [],
  knopf: true, // eigener Event-Knopf (assets/events/atlantis/ui/event.webp, Canva 1.11.0)
  knopfErsatz: '🔱',
  deko: [
    // ganz oben: Ruine, Seetang, Clownfisch, Anker
    { bild: 'atlantis-ruine.webp', block: 5, dy: 60, seite: 'links', rand: 6, breite: 80 },
    { bild: 'atlantis-seetang.webp', block: 5, dy: 230, seite: 'rechts', rand: 50, breite: 30, anim: { art: 'schwingen', verz: 0 } },
    { bild: 'atlantis-clownfisch.webp', block: 5, dy: 150, seite: 'links', rand: 20, breite: 40, anim: { art: 'schwimmen', verz: -3 } },
    { bild: 'atlantis-anker.webp', block: 5, dy: 190, seite: 'rechts', rand: 6, breite: 46 },
    // Krake links, Qualle rechts
    { bild: 'atlantis-krake.webp', block: 4, dy: 40, seite: 'links', rand: 6, breite: 54, anim: { art: 'wackeln', verz: -1 } },
    { bild: 'atlantis-qualle.webp', block: 4, dy: 92, seite: 'rechts', rand: 10, breite: 32, anim: { art: 'schweben', verz: -1.5 } },
    { bild: 'atlantis-koralle.webp', block: 4, dy: 170, seite: 'rechts', rand: 46, breite: 40 },
    { bild: 'atlantis-schatzkiste.webp', block: 4, dy: 200, seite: 'links', rand: 40, breite: 46, anim: { art: 'wackeln', verz: -3.5 } },
    // Fischschwarm, Seetang, Koralle
    { bild: 'atlantis-fischschwarm.webp', block: 3, dy: 40, seite: 'rechts', rand: 6, breite: 54, anim: { art: 'schwimmen', verz: -6 } },
    { bild: 'atlantis-koralle.webp', block: 3, dy: 110, seite: 'links', rand: 8, breite: 46 },
    { bild: 'atlantis-seetang.webp', block: 3, dy: 120, seite: 'rechts', rand: 60, breite: 28, anim: { art: 'schwingen', verz: -2 } },
    { bild: 'atlantis-seepferdchen.webp', block: 3, dy: 210, seite: 'rechts', rand: 20, breite: 24, anim: { art: 'wackeln', verz: -2.2 } },
    { bild: 'atlantis-anker.webp', block: 3, dy: 200, seite: 'links', rand: 50, breite: 40 },
    // Schildkröte, Seetang, Schatzkiste, Qualle
    { bild: 'atlantis-schildkroete.webp', block: 2, dy: 70, seite: 'links', rand: 6, breite: 56, anim: { art: 'schwimmen', verz: -9 } },
    { bild: 'atlantis-seetang.webp', block: 2, dy: 50, seite: 'rechts', rand: 10, breite: 32, anim: { art: 'schwingen', verz: -4 } },
    { bild: 'atlantis-schatzkiste.webp', block: 2, dy: 160, seite: 'rechts', rand: 40, breite: 42, anim: { art: 'wackeln', verz: -0.8 } },
    { bild: 'atlantis-qualle.webp', block: 2, dy: 180, seite: 'links', rand: 60, breite: 26, anim: { art: 'schweben', verz: -3 } },
    // Anker, Krake, Koralle, Clownfisch
    { bild: 'atlantis-anker.webp', block: 1, dy: 60, seite: 'rechts', rand: 6, breite: 46 },
    { bild: 'atlantis-krake.webp', block: 1, dy: 130, seite: 'links', rand: 10, breite: 48, anim: { art: 'wackeln', verz: -3 } },
    { bild: 'atlantis-koralle.webp', block: 1, dy: 190, seite: 'rechts', rand: 30, breite: 44 },
    { bild: 'atlantis-clownfisch.webp', block: 1, dy: 220, seite: 'links', rand: 40, breite: 36, anim: { art: 'schwimmen', verz: -11 } },
    // Startansicht: Ruine, Krake, Seetang, Korallen, Schatzkiste, Qualle, Fische, Schildkröte, Seepferdchen
    { bild: 'atlantis-schildkroete.webp', block: 0, dy: 70, seite: 'rechts', rand: 8, breite: 58, anim: { art: 'schwimmen', verz: -4 } },
    { bild: 'atlantis-qualle.webp', block: 0, dy: 165, seite: 'rechts', rand: 66, breite: 28, anim: { art: 'schweben', verz: -2.1 } },
    { bild: 'atlantis-seetang.webp', block: 0, dy: 250, seite: 'rechts', rand: 14, breite: 34, anim: { art: 'schwingen', verz: -1 } },
    { bild: 'atlantis-koralle.webp', block: 0, dy: 340, seite: 'rechts', rand: 10, breite: 50 },
    { bild: 'atlantis-schatzkiste.webp', block: 0, dy: 450, seite: 'rechts', rand: 34, breite: 48, anim: { art: 'wackeln', verz: -2 } },
    { bild: 'atlantis-anker.webp', block: 0, dy: 560, seite: 'rechts', rand: 12, breite: 46 }, // unten rechts liegt der Tempo-Knopf
    { bild: 'atlantis-ruine.webp', block: 0, dy: 140, seite: 'links', rand: 6, breite: 74 },
    { bild: 'atlantis-fischschwarm.webp', block: 0, dy: 230, seite: 'links', rand: 30, breite: 52, anim: { art: 'schwimmen', verz: 0 } },
    { bild: 'atlantis-krake.webp', block: 0, dy: 390, seite: 'links', rand: 6, breite: 60, anim: { art: 'wackeln', verz: -0.4 } },
    { bild: 'atlantis-seepferdchen.webp', block: 0, dy: 500, seite: 'links', rand: 50, breite: 26, anim: { art: 'wackeln', verz: -1.8 } },
    { bild: 'atlantis-clownfisch.webp', block: 0, dy: 600, seite: 'links', rand: 20, breite: 38, anim: { art: 'schwimmen', verz: -7 } },
    { bild: 'atlantis-seetang.webp', block: 0, dy: 640, seite: 'links', rand: 70, breite: 26, anim: { art: 'schwingen', verz: -3.1 } },
  ],
  startMitte: 127,
  // Luftblasen steigen (Schneefall-Mechanik, Form und Richtung in design/event-atlantis.css): Weiß- und Türkistöne
  schneeflocken: 22,
  flocke: { dauerSek: [8, 15], groesse: [4, 10], wehen: [-30, 30], farben: ['rgba(225,250,255,.8)', 'rgba(170,235,245,.75)', 'rgba(255,255,255,.85)'] },
};
