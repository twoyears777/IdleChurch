// DESIGN: Event-Welt „speisung“ (Bilder-Ordner assets/events/speisung/), Teil von design/eventwelt.js → EVENT_WELT.
// Format der Felder: Kommentare in design/eventwelt/weihnachten.js (ab 0.66.0 je Bilder-Ordner eine Datei).
// ab 1.33.0 (Wunsch Lukas 30.12.2026): Blumenhang am See Genezareth am Nachmittag mit Picknickdecken, Körben, Fischerboot, Steg
// und Öllampen am Weg (3D per Skript, assets/deko/speisung-*.webp). Plätze wie bei Babel, Bilder getauscht. Vorschlag Claude.
const lampe = (block, dy, seite, rand, verz, breite = 60) => ({ bild: seite === 'links' ? 'speisung-laterne.webp' : 'speisung-laterne-r.webp', block, dy: dy - 20, seite, rand: Math.max(0, rand - 19), breite, anim: { art: 'flackern', x: seite === 'links' ? 0.58 : 0.41, y: 0.21, verz } }); // Bild 455×489 mit Lichtfleck, Pfahl in der Mitte
export default {
  teile: [],
  knopf: true, // eigener Event-Knopf (assets/events/speisung/ui/event.webp)
  knopfErsatz: '🍞',
  deko: [
    // ganz oben: Olivenbaum, Krüge, Fels
    { bild: 'speisung-olivenbaum.webp', block: 5, dy: 30, seite: 'links', rand: 4, breite: 84, anim: { art: 'schwingen', verz: -1 } },
    { bild: 'speisung-kruege.webp', block: 5, dy: 150, seite: 'links', rand: 46, breite: 44 },
    lampe(5, 150, 'links', 88, 0),
    { bild: 'speisung-fels.webp', block: 5, dy: 178, seite: 'links', rand: 4, breite: 44 },
    // Picknickdecken
    { bild: 'speisung-decke1.webp', block: 4, dy: 70, seite: 'rechts', rand: 40, breite: 72, anim: { art: 'wackeln', verz: -2 } },
    { bild: 'speisung-decke2.webp', block: 4, dy: 122, seite: 'rechts', rand: 4, breite: 66, anim: { art: 'wackeln', verz: -0.6 } },
    lampe(4, 60, 'rechts', 6, -1.1),
    // Jünger mit Brotkorb, Körbe
    { bild: 'speisung-feigenbaum.webp', block: 3, dy: 30, seite: 'links', rand: 6, breite: 50, anim: { art: 'schwingen', verz: -2 } },
    { bild: 'speisung-juenger.webp', block: 3, dy: 84, seite: 'links', rand: 46, breite: 40, anim: { art: 'wackeln', verz: -3 } },
    { bild: 'speisung-koerbe.webp', block: 3, dy: 150, seite: 'links', rand: 6, breite: 56 },
    lampe(3, 156, 'links', 72, -0.6),
    // Steg am Wasser, Blumen
    { bild: 'speisung-steg.webp', block: 2, dy: 66, seite: 'rechts', rand: 4, breite: 100 },
    { bild: 'speisung-blumen.webp', block: 2, dy: 136, seite: 'rechts', rand: 8, breite: 70 },
    lampe(2, 172, 'rechts', 10, -1.7),
    // Schilf und Netze, Junge mit Korb
    { bild: 'speisung-schilf.webp', block: 1, dy: 34, seite: 'links', rand: 4, breite: 56, anim: { art: 'schwingen', verz: 0 } },
    { bild: 'speisung-junge.webp', block: 1, dy: 96, seite: 'links', rand: 74, breite: 32, anim: { art: 'wackeln', verz: -3 } },
    { bild: 'speisung-netze.webp', block: 1, dy: 150, seite: 'links', rand: 6, breite: 62 },
    lampe(1, 164, 'links', 78, -2.3),
    // Startansicht: Fischerboot, Jünger, Olivenbaum, Steg, Decke, Körbe
    { bild: 'speisung-boot.webp', block: 0, dy: 70, seite: 'rechts', rand: 6, breite: 86 },
    { bild: 'speisung-juenger.webp', block: 0, dy: 196, seite: 'rechts', rand: 66, breite: 40, anim: { art: 'wackeln', verz: -0.4 } },
    lampe(0, 226, 'rechts', 12, -0.9, 66),
    { bild: 'speisung-olivenbaum.webp', block: 0, dy: 300, seite: 'rechts', rand: 4, breite: 92, anim: { art: 'schwingen', verz: -2.6 } },
    { bild: 'speisung-kruege.webp', block: 0, dy: 446, seite: 'rechts', rand: 50, breite: 44 },
    { bild: 'speisung-blumen.webp', block: 0, dy: 470, seite: 'rechts', rand: 8, breite: 56 },
    { bild: 'speisung-fels.webp', block: 0, dy: 560, seite: 'rechts', rand: 14, breite: 60 }, // unten rechts liegt der Tempo-Knopf
    { bild: 'speisung-feigenbaum.webp', block: 0, dy: 230, seite: 'links', rand: 6, breite: 46, anim: { art: 'schwingen', verz: -1 } },
    { bild: 'speisung-schilf.webp', block: 0, dy: 262, seite: 'links', rand: 48, breite: 34, anim: { art: 'schwingen', verz: -3.5 } },
    lampe(0, 330, 'links', 72, -1.4, 66),
    { bild: 'speisung-steg.webp', block: 0, dy: 412, seite: 'links', rand: 4, breite: 104 },
    { bild: 'speisung-decke1.webp', block: 0, dy: 496, seite: 'links', rand: 10, breite: 72, anim: { art: 'wackeln', verz: -2.2 } },
    { bild: 'speisung-koerbe.webp', block: 0, dy: 596, seite: 'links', rand: 10, breite: 60 },
    lampe(0, 640, 'links', 84, -2.8, 66),
  ],
  startMitte: 127,
  // Blütenblätter statt Schnee: rot, rosa und weiß, treiben langsam über den Hang (Form in design/event-speisung.css)
  schneeflocken: 12,
  flocke: { dauerSek: [14, 24], groesse: [4, 7], wehen: [-90, 90], farben: ['rgba(255, 170, 190, .92)', 'rgba(255, 255, 255, .92)', 'rgba(232, 80, 70, .85)', 'rgba(190, 130, 230, .85)'] },
};
