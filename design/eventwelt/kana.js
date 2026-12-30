// DESIGN: Event-Welt „kana“ (Bilder-Ordner assets/events/kana/), Teil von design/eventwelt.js → EVENT_WELT.
// Format der Felder: Kommentare in design/eventwelt/weihnachten.js (ab 0.66.0 je Bilder-Ordner eine Datei).
// ab 1.34.0 (Wunsch Lukas 30.12.2026: drei weitere 48-h-Events nach Jona): Dorffest am Abend mit Weinstöcken, Festtafeln, Krügen, Brautpaar,
// Musikanten und Lampions am Weg
// (3D per Skript, assets/deko/kana-*.webp). Plätze wie bei Jona (dort geprüft bei 360/390/440 px), Bilder getauscht. Vorschlag Claude.
const licht = (block, dy, seite, rand, verz, breite = 66) => ({ bild: seite === 'links' ? 'kana-laterne.webp' : 'kana-laterne-r.webp', block, dy: dy - 8, seite, rand: Math.max(0, rand - 18), breite, anim: { art: 'flackern', x: seite === 'links' ? 0.63 : 0.37, y: 0.33, verz } }); // Bild mit Lichtfleck wie bei der Arche (Maße nach den echten Bildern)
export default {
  teile: [],
  knopf: true, // eigener Event-Knopf (assets/events/kana/ui/event.webp)
  knopfErsatz: '🍇',
  deko: [
    // ganz oben: Weinstock, Krüge, Blumen
    { bild: 'kana-weinstock.webp', block: 5, dy: 30, seite: 'links', rand: 4, breite: 80, anim: { art: 'schwingen', verz: -1 } },
    { bild: 'kana-kruege.webp', block: 5, dy: 150, seite: 'links', rand: 46, breite: 50 },
    licht(5, 150, 'links', 88, 0),
    { bild: 'kana-blumen.webp', block: 5, dy: 178, seite: 'links', rand: 4, breite: 36 },
    // Haus mit Dachterrasse, Musikant
    { bild: 'kana-haus.webp', block: 4, dy: 70, seite: 'rechts', rand: 14, breite: 100 },
    { bild: 'kana-musikant.webp', block: 4, dy: 132, seite: 'rechts', rand: 6, breite: 38, anim: { art: 'wackeln', verz: -0.6 } },
    licht(4, 60, 'rechts', 6, -1.1),
    // Olivenbaum, Gast, Festtafel
    { bild: 'kana-olivenbaum.webp', block: 3, dy: 30, seite: 'links', rand: 6, breite: 52, anim: { art: 'schwingen', verz: -2 } },
    { bild: 'kana-gast.webp', block: 3, dy: 84, seite: 'links', rand: 50, breite: 38, anim: { art: 'wackeln', verz: -3 } },
    { bild: 'kana-tisch.webp', block: 3, dy: 150, seite: 'links', rand: 6, breite: 64 },
    licht(3, 156, 'links', 72, -0.6),
    // Girlande, Brautpaar
    { bild: 'kana-girlande.webp', block: 2, dy: 66, seite: 'rechts', rand: 4, breite: 100 },
    { bild: 'kana-brautpaar.webp', block: 2, dy: 136, seite: 'rechts', rand: 8, breite: 64, anim: { art: 'wackeln', verz: -1.2 } },
    licht(2, 172, 'rechts', 10, -1.7),
    // Weinstock, Diener mit Krug, Festtafel
    { bild: 'kana-weinstock2.webp', block: 1, dy: 34, seite: 'links', rand: 4, breite: 70, anim: { art: 'schwingen', verz: -1.8 } },
    { bild: 'kana-diener.webp', block: 1, dy: 96, seite: 'links', rand: 74, breite: 40, anim: { art: 'wackeln', verz: -3 } },
    { bild: 'kana-tisch.webp', block: 1, dy: 150, seite: 'links', rand: 6, breite: 62 },
    licht(1, 164, 'links', 78, -2.3),
    // Startansicht: Brautpaar, Musikant, Weinstock, Krüge, Blumen, Olivenbaum
    { bild: 'kana-brautpaar.webp', block: 0, dy: 70, seite: 'rechts', rand: 6, breite: 70, anim: { art: 'wackeln', verz: -1.5 } },
    { bild: 'kana-musikant.webp', block: 0, dy: 196, seite: 'rechts', rand: 66, breite: 38, anim: { art: 'wackeln', verz: -0.4 } },
    licht(0, 226, 'rechts', 12, -0.9, 66),
    { bild: 'kana-weinstock.webp', block: 0, dy: 300, seite: 'rechts', rand: 4, breite: 88, anim: { art: 'schwingen', verz: -2.6 } },
    { bild: 'kana-kruege.webp', block: 0, dy: 446, seite: 'rechts', rand: 50, breite: 48 },
    { bild: 'kana-blumen.webp', block: 0, dy: 470, seite: 'rechts', rand: 8, breite: 34 },
    { bild: 'kana-olivenbaum.webp', block: 0, dy: 560, seite: 'rechts', rand: 14, breite: 56, anim: { art: 'schwingen', verz: -0.7 } },
    { bild: 'kana-blumen.webp', block: 0, dy: 230, seite: 'links', rand: 6, breite: 38 },
    { bild: 'kana-gast.webp', block: 0, dy: 262, seite: 'links', rand: 48, breite: 36, anim: { art: 'wackeln', verz: -3.5 } },
    licht(0, 330, 'links', 72, -1.4, 66),
    { bild: 'kana-girlande.webp', block: 0, dy: 412, seite: 'links', rand: 4, breite: 104 },
    { bild: 'kana-diener.webp', block: 0, dy: 496, seite: 'links', rand: 10, breite: 40, anim: { art: 'wackeln', verz: -2.2 } },
    { bild: 'kana-haus.webp', block: 0, dy: 596, seite: 'links', rand: 10, breite: 80 },
    licht(0, 640, 'links', 84, -2.8, 66),
  ],
  startMitte: 127,
  // Bunte Blütenblätter statt Schnee (Form in design/event-kana.css)
  schneeflocken: 12,
  flocke: { dauerSek: [14, 24], groesse: [5, 8], wehen: [-90, 90], farben: ['rgba(255, 170, 190, .92)', 'rgba(255, 255, 255, .92)', 'rgba(255, 210, 90, .9)', 'rgba(200, 140, 230, .85)'] },
};
