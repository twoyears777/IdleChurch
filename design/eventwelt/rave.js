// DESIGN: Event-Welt „rave“ (Bilder-Ordner assets/events/rave/), Teil von design/eventwelt.js → EVENT_WELT.
// Format der Felder: Kommentare in design/eventwelt/weihnachten.js (ab 0.66.0 je Bilder-Ordner eine Datei).
// ab 0.50.0 (Wunsch Lukas: Rave Night, „lebendig wie die Schneewelt, nicht leer und random“): Nacht-Party-Deko, gleiche
// Plätze wie die geprüfte Winter-Deko (eine Ebene weniger: 6 Ministries). Bilder Canva 0.50.0, Plätze Vorschlag Claude.
// ab 0.52.0 (Lukas: „Rave-Schild hinter Ministrys … eher dort, wo wenig los ist“): Blöcke 3–5 neu gesetzt – bei 6 Ministries
// steht das Gebäude auf der anderen Seite als in der Winter-Vorlage. Geprüft per Rechteck-Prüfung bei 360/390/440 px.
export default {
  teile: [],
  knopf: true, // eigener Event-Knopf im normalen Spiel (eventKnopfSymbol, Bild assets/events/rave/ui/event.webp)
  knopfErsatz: '🪩',
  deko: [
    // ganz oben: Getränke-Truck, Tänzer, Scheinwerfer, Absperrung
    { bild: 'getraenketruck.webp', block: 5, dy: -55, seite: 'rechts', rand: 14, breite: 96 },
    { bild: 'taenzer.webp', block: 5, dy: -35, seite: 'rechts', rand: 118, breite: 48, anim: { art: 'wackeln', verz: 0 } },
    { bild: 'scheinwerfer.webp', block: 5, dy: 70, seite: 'links', rand: 10, breite: 24, anim: { art: 'strahl', x: 0.5, y: 0.1, verz: 0 } },
    { bild: 'neonschild.webp', block: 5, dy: 95, seite: 'links', rand: 46, breite: 62, anim: { art: 'blinken', verz: 0 } },
    { bild: 'boxenturm.webp', block: 5, dy: 150, seite: 'links', rand: 10, breite: 40, anim: { art: 'pulsieren', verz: -1.6 } },
    // links Boxen und Tänzer, rechts Discokugel
    { bild: 'boxenturm.webp', block: 4, dy: 70, seite: 'rechts', rand: 50, breite: 44, anim: { art: 'pulsieren', verz: -0.7 } },
    { bild: 'discokugel.webp', block: 4, dy: 92, seite: 'links', rand: 8, breite: 34, anim: { art: 'funkeln', x: 0.5, y: 0.18, verz: 0 } },
    { bild: 'taenzer.webp', block: 4, dy: 160, seite: 'rechts', rand: 16, breite: 46, anim: { art: 'wackeln', verz: -2.2 } },
    { bild: 'scheinwerfer.webp', block: 4, dy: 92, seite: 'rechts', rand: 4, breite: 24, anim: { art: 'strahl', x: 0.5, y: 0.1, verz: -0.9 } },
    // rechts: Getränke-Truck mit Scheinwerfer, darunter Absperrung
    { bild: 'getraenketruck.webp', block: 3, dy: 58, seite: 'links', rand: 6, breite: 68 },
    { bild: 'scheinwerfer.webp', block: 3, dy: 90, seite: 'rechts', rand: 4, breite: 22, anim: { art: 'strahl', x: 0.5, y: 0.1, verz: -1.3 } },
    { bild: 'lichterkette.webp', block: 3, dy: 190, seite: 'links', rand: 8, breite: 62, anim: { art: 'blinken', verz: -0.4 } },
    { bild: 'taenzer.webp', block: 3, dy: 120, seite: 'links', rand: 52, breite: 40, anim: { art: 'wackeln', verz: -3.4 } },
    { bild: 'boxenturm.webp', block: 3, dy: 118, seite: 'links', rand: 8, breite: 40, anim: { art: 'pulsieren', verz: -2.8 } },
    // rechts: Boxen und Discokugel, darunter Tänzer
    { bild: 'boxenturm.webp', block: 2, dy: 54, seite: 'rechts', rand: 6, breite: 50, anim: { art: 'pulsieren', verz: -2.5 } },
    { bild: 'discokugel.webp', block: 2, dy: 80, seite: 'rechts', rand: 62, breite: 36, anim: { art: 'funkeln', x: 0.5, y: 0.18, verz: -1.2 } },
    { bild: 'taenzer.webp', block: 2, dy: 150, seite: 'rechts', rand: 14, breite: 46, anim: { art: 'wackeln', verz: -1.1 } },
    // links: Absperrung und Getränke-Truck, rechts Scheinwerfer
    { bild: 'absperrgitter.webp', block: 1, dy: 65, seite: 'links', rand: 8, breite: 66 },
    { bild: 'ledwand.webp', block: 1, dy: 130, seite: 'links', rand: 10, breite: 62, anim: { art: 'blinken', verz: -0.8 } },
    { bild: 'scheinwerfer.webp', block: 1, dy: 82, seite: 'rechts', rand: 4, breite: 24, anim: { art: 'strahl', x: 0.5, y: 0.1, verz: -2.1 } },
    // neben dem ersten Ministry (Mitte der Startansicht) und darunter: Tanzfläche mit Boxen, Discokugel und Tänzern
    { bild: 'boxenturm.webp', block: 0, dy: 70, seite: 'rechts', rand: 8, breite: 48, anim: { art: 'pulsieren', verz: -4 } },
    { bild: 'discokugel.webp', block: 0, dy: 102, seite: 'rechts', rand: 62, breite: 32, anim: { art: 'funkeln', x: 0.5, y: 0.18, verz: -0.4 } },
    { bild: 'scheinwerfer.webp', block: 0, dy: 165, seite: 'rechts', rand: 14, breite: 24, anim: { art: 'strahl', x: 0.5, y: 0.1, verz: -0.3 } },
    { bild: 'discokugel.webp', block: 0, dy: 250, seite: 'rechts', rand: 12, breite: 46, anim: { art: 'funkeln', x: 0.5, y: 0.18, verz: -2 } },
    { bild: 'taenzer.webp', block: 0, dy: 270, seite: 'rechts', rand: 70, breite: 44, anim: { art: 'wackeln', verz: -1.5 } },
    { bild: 'getraenketruck.webp', block: 0, dy: 340, seite: 'rechts', rand: 10, breite: 110 },
    { bild: 'lichterkette.webp', block: 0, dy: 530, seite: 'rechts', rand: 10, breite: 66, anim: { art: 'blinken', verz: -1.2 } },
    { bild: 'taenzer.webp', block: 0, dy: 590, seite: 'rechts', rand: 16, breite: 40, anim: { art: 'wackeln', verz: -0.8 } },
    { bild: 'scheinwerfer.webp', block: 0, dy: 260, seite: 'links', rand: 16, breite: 24, anim: { art: 'strahl', x: 0.5, y: 0.1, verz: -0.6 } },
    { bild: 'nebelmaschine.webp', block: 0, dy: 290, seite: 'links', rand: 40, breite: 50, anim: { art: 'rauch', x: 0.3, y: 0.25 } },
    { bild: 'boxenturm.webp', block: 0, dy: 390, seite: 'links', rand: 10, breite: 48, anim: { art: 'pulsieren', verz: -3 } },
    { bild: 'taenzer.webp', block: 0, dy: 530, seite: 'links', rand: 8, breite: 56, anim: { art: 'wackeln', verz: -2.6 } },
    { bild: 'taenzer.webp', block: 0, dy: 540, seite: 'links', rand: 112, breite: 42, anim: { art: 'wackeln', verz: -0.2 } },
    { bild: 'discokugel.webp', block: 0, dy: 645, seite: 'links', rand: 30, breite: 40, anim: { art: 'funkeln', x: 0.5, y: 0.18, verz: -3.1 } },
  ],
  startMitte: 127,
  // Konfetti statt Schnee (gleiche Mechanik wie der Schneefall, mit Farben)
  schneeflocken: 45, // ab 0.51.0 (Wunsch Lukas „mehr Leben“) 30 → 45
  flocke: { dauerSek: [7, 14], groesse: [4, 7], wehen: [-40, 40], farben: ['#ff3cc8', '#28e6ff', '#aa5aff', '#aaff3c', '#ffe14a'] },
};
