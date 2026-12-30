// DESIGN: Event-Welt „rotesmeer“ (Bilder-Ordner assets/events/rotesmeer/), Teil von design/eventwelt.js → EVENT_WELT.
// Format der Felder: Kommentare in design/eventwelt/weihnachten.js (ab 0.66.0 je Bilder-Ordner eine Datei).
// ab 1.34.0 (Wunsch Lukas 30.12.2026: drei weitere 48-h-Events nach Jona): Lager am geteilten Meer bei Nacht mit Zelten, Palmen, Wasserwänden,
// Ziegen, Mose und Mirjam, Fackeln am Weg
// (3D per Skript, assets/deko/rotesmeer-*.webp). Plätze wie bei Jona (dort geprüft bei 360/390/440 px), Bilder getauscht. Vorschlag Claude.
const licht = (block, dy, seite, rand, verz, breite = 66) => ({ bild: seite === 'links' ? 'rotesmeer-fackel.webp' : 'rotesmeer-fackel-r.webp', block, dy: dy - 8, seite, rand: Math.max(0, rand - 18), breite, anim: { art: 'flackern', x: seite === 'links' ? 0.63 : 0.37, y: 0.33, verz } }); // Bild mit Lichtfleck wie bei der Arche (Maße nach den echten Bildern)
export default {
  teile: [],
  knopf: true, // eigener Event-Knopf (assets/events/rotesmeer/ui/event.webp)
  knopfErsatz: '🌊',
  deko: [
    // ganz oben: Palme, Krug, Wagenrad
    { bild: 'rotesmeer-palme.webp', block: 5, dy: 30, seite: 'links', rand: 4, breite: 80, anim: { art: 'schwingen', verz: -1 } },
    { bild: 'rotesmeer-krug.webp', block: 5, dy: 150, seite: 'links', rand: 46, breite: 40 },
    licht(5, 150, 'links', 88, 0),
    { bild: 'rotesmeer-wagenrad.webp', block: 5, dy: 178, seite: 'links', rand: 4, breite: 36 },
    // Wasserwand, Wachteln
    { bild: 'rotesmeer-wasserwand.webp', block: 4, dy: 70, seite: 'rechts', rand: 14, breite: 100 },
    { bild: 'rotesmeer-wachteln.webp', block: 4, dy: 132, seite: 'rechts', rand: 6, breite: 40, anim: { art: 'wackeln', verz: -0.6 } },
    licht(4, 60, 'rechts', 6, -1.1),
    // Ziege, Mirjam mit Pauke, kleines Zelt
    { bild: 'rotesmeer-ziege.webp', block: 3, dy: 30, seite: 'links', rand: 6, breite: 40, anim: { art: 'wackeln', verz: -1 } },
    { bild: 'rotesmeer-mirjam.webp', block: 3, dy: 84, seite: 'links', rand: 46, breite: 40, anim: { art: 'wackeln', verz: -3 } },
    { bild: 'rotesmeer-zelt2.webp', block: 3, dy: 150, seite: 'links', rand: 6, breite: 60 },
    licht(3, 156, 'links', 72, -0.6),
    // Düne, großes Zelt
    { bild: 'rotesmeer-duene.webp', block: 2, dy: 66, seite: 'rechts', rand: 4, breite: 100 },
    { bild: 'rotesmeer-zelt.webp', block: 2, dy: 136, seite: 'rechts', rand: 8, breite: 78 },
    licht(2, 172, 'rechts', 10, -1.7),
    // Ziegenherde, Mose mit Stab, Krug
    { bild: 'rotesmeer-ziegen.webp', block: 1, dy: 34, seite: 'links', rand: 4, breite: 70, anim: { art: 'wackeln', verz: -2 } },
    { bild: 'rotesmeer-mose.webp', block: 1, dy: 96, seite: 'links', rand: 74, breite: 42, anim: { art: 'wackeln', verz: -3 } },
    { bild: 'rotesmeer-wasserwand.webp', block: 1, dy: 150, seite: 'links', rand: 6, breite: 62 },
    licht(1, 164, 'links', 78, -2.3),
    // Startansicht: Zelt, Mirjam, Palme, Krug, Wagenrad, Ziege
    { bild: 'rotesmeer-zelt.webp', block: 0, dy: 70, seite: 'rechts', rand: 6, breite: 84 },
    { bild: 'rotesmeer-mirjam.webp', block: 0, dy: 196, seite: 'rechts', rand: 66, breite: 38, anim: { art: 'wackeln', verz: -0.4 } },
    licht(0, 226, 'rechts', 12, -0.9, 66),
    { bild: 'rotesmeer-palme.webp', block: 0, dy: 300, seite: 'rechts', rand: 4, breite: 88, anim: { art: 'schwingen', verz: -2.6 } },
    { bild: 'rotesmeer-krug.webp', block: 0, dy: 446, seite: 'rechts', rand: 50, breite: 40 },
    { bild: 'rotesmeer-wagenrad.webp', block: 0, dy: 470, seite: 'rechts', rand: 8, breite: 34 },
    { bild: 'rotesmeer-ziege.webp', block: 0, dy: 560, seite: 'rechts', rand: 14, breite: 44, anim: { art: 'wackeln', verz: -0.7 } },
    { bild: 'rotesmeer-wachteln.webp', block: 0, dy: 230, seite: 'links', rand: 6, breite: 38, anim: { art: 'wackeln', verz: -1.9 } },
    { bild: 'rotesmeer-mose.webp', block: 0, dy: 262, seite: 'links', rand: 48, breite: 36, anim: { art: 'wackeln', verz: -3.5 } },
    licht(0, 330, 'links', 72, -1.4, 66),
    { bild: 'rotesmeer-duene.webp', block: 0, dy: 412, seite: 'links', rand: 4, breite: 104 },
    { bild: 'rotesmeer-ziegen.webp', block: 0, dy: 496, seite: 'links', rand: 10, breite: 60, anim: { art: 'wackeln', verz: -2.2 } },
    { bild: 'rotesmeer-zelt2.webp', block: 0, dy: 596, seite: 'links', rand: 10, breite: 60 },
    licht(0, 640, 'links', 84, -2.8, 66),
  ],
  startMitte: 127,
  // Funken der Feuersäule statt Schnee (Form in design/event-rotesmeer.css)
  schneeflocken: 12,
  flocke: { dauerSek: [16, 26], groesse: [2, 4], wehen: [-60, 60], farben: ['rgba(255, 210, 120, .95)', 'rgba(255, 160, 70, .9)', 'rgba(255, 250, 220, .9)'] },
};
