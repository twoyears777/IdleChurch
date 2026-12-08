// DESIGN: Event-Welt „eisdisco“ (Bilder-Ordner assets/events/eisdisco/), Teil von design/eventwelt.js → EVENT_WELT.
// Format der Felder: Kommentare in design/eventwelt/weihnachten.js (ab 0.66.0 je Bilder-Ordner eine Datei).
// ab 0.65.0 (Wunsch Lukas 08.12.2026: Mini-Event Eisdisco): Schneewelt + Party-Licht. Plätze wie Rave (6 Ministries,
// geprüfte Rechtecke), Bilder gemischt aus Winter- und Rave-Deko; neu (Canva 0.65.0): Eisläuferin und Kind mit
// Pinguin-Lernhilfe, die über die Eisbahnen gleiten (anim „gleiten“). Plätze und Auswahl Vorschlag Claude.
export default {
  teile: [],
  knopf: true, // eigener Event-Knopf (assets/events/eisdisco/ui/event.webp, Canva 0.65.0)
  knopfErsatz: '⛸️',
  deko: [
    // ganz oben: Eisbahn mit Läuferin, Scheinwerfer, Schneetanne, Boxen
    { bild: 'eislaufbahn.webp', block: 5, dy: -55, seite: 'rechts', rand: 14, breite: 96 },
    { bild: 'eislaeuferin.webp', block: 5, dy: -62, seite: 'rechts', rand: 44, breite: 26, anim: { art: 'gleiten', verz: 0 } },
    { bild: 'scheinwerfer.webp', block: 5, dy: 70, seite: 'links', rand: 10, breite: 24, anim: { art: 'strahl', x: 0.5, y: 0.1, verz: 0 } },
    { bild: 'schneetanne.webp', block: 5, dy: 80, seite: 'links', rand: 50, breite: 46 },
    { bild: 'boxenturm.webp', block: 5, dy: 150, seite: 'links', rand: 10, breite: 40, anim: { art: 'pulsieren', verz: -1.6 } },
    // links Discokugel, rechts Schneemann und Boxen
    { bild: 'boxenturm.webp', block: 4, dy: 70, seite: 'rechts', rand: 50, breite: 44, anim: { art: 'pulsieren', verz: -0.7 } },
    { bild: 'discokugel.webp', block: 4, dy: 92, seite: 'links', rand: 8, breite: 34, anim: { art: 'funkeln', x: 0.5, y: 0.18, verz: 0 } },
    { bild: 'schneemann-2.webp', block: 4, dy: 160, seite: 'rechts', rand: 16, breite: 42, anim: { art: 'wackeln', verz: -2.2 } },
    { bild: 'schneetanne.webp', block: 4, dy: 92, seite: 'rechts', rand: 4, breite: 34 },
    // links: Eisbahn mit Pinguin-Kind, Lichterkette; rechts Scheinwerfer
    { bild: 'eislaufbahn.webp', block: 3, dy: 58, seite: 'links', rand: 6, breite: 72 },
    { bild: 'pinguinkind.webp', block: 3, dy: 50, seite: 'links', rand: 30, breite: 22, anim: { art: 'gleiten', verz: -3 } },
    { bild: 'scheinwerfer.webp', block: 3, dy: 90, seite: 'rechts', rand: 4, breite: 22, anim: { art: 'strahl', x: 0.5, y: 0.1, verz: -1.3 } },
    { bild: 'lichterkette.webp', block: 3, dy: 190, seite: 'links', rand: 8, breite: 62, anim: { art: 'blinken', verz: -0.4 } },
    { bild: 'iglu.webp', block: 3, dy: 130, seite: 'links', rand: 52, breite: 50 },
    // rechts: Schneetanne und Discokugel, darunter Schneemann
    { bild: 'schneetanne.webp', block: 2, dy: 54, seite: 'rechts', rand: 6, breite: 50, anim: { art: 'schwingen', verz: -2.5 } },
    { bild: 'discokugel.webp', block: 2, dy: 80, seite: 'rechts', rand: 62, breite: 36, anim: { art: 'funkeln', x: 0.5, y: 0.18, verz: -1.2 } },
    { bild: 'schneemann.webp', block: 2, dy: 150, seite: 'rechts', rand: 14, breite: 40 },
    // links: Schneezaun und LED-Wand, rechts Scheinwerfer
    { bild: 'schneezaun.webp', block: 1, dy: 65, seite: 'links', rand: 8, breite: 60 },
    { bild: 'ledwand.webp', block: 1, dy: 130, seite: 'links', rand: 10, breite: 62, anim: { art: 'blinken', verz: -0.8 } },
    { bild: 'scheinwerfer.webp', block: 1, dy: 82, seite: 'rechts', rand: 4, breite: 24, anim: { art: 'strahl', x: 0.5, y: 0.1, verz: -2.1 } },
    // Startansicht: große Eisbahn mit Läuferin und Pinguin-Kind, Discokugel, Boxen, Nebelmaschine
    { bild: 'boxenturm.webp', block: 0, dy: 70, seite: 'rechts', rand: 8, breite: 48, anim: { art: 'pulsieren', verz: -4 } },
    { bild: 'schneetanne.webp', block: 0, dy: 102, seite: 'rechts', rand: 62, breite: 32 },
    { bild: 'scheinwerfer.webp', block: 0, dy: 165, seite: 'rechts', rand: 14, breite: 24, anim: { art: 'strahl', x: 0.5, y: 0.1, verz: -0.3 } },
    { bild: 'discokugel.webp', block: 0, dy: 250, seite: 'rechts', rand: 12, breite: 46, anim: { art: 'funkeln', x: 0.5, y: 0.18, verz: -2 } },
    { bild: 'schneemann-3.webp', block: 0, dy: 270, seite: 'rechts', rand: 70, breite: 32 },
    { bild: 'eislaufbahn.webp', block: 0, dy: 340, seite: 'rechts', rand: 10, breite: 116 },
    { bild: 'eislaeuferin.webp', block: 0, dy: 330, seite: 'rechts', rand: 50, breite: 30, anim: { art: 'gleiten', verz: -5 } },
    { bild: 'lichterkette.webp', block: 0, dy: 530, seite: 'rechts', rand: 10, breite: 66, anim: { art: 'blinken', verz: -1.2 } },
    { bild: 'schneemann-3.webp', block: 0, dy: 590, seite: 'rechts', rand: 16, breite: 36 }, // unten rechts liegt der Tempo-Knopf
    { bild: 'scheinwerfer.webp', block: 0, dy: 260, seite: 'links', rand: 16, breite: 24, anim: { art: 'strahl', x: 0.5, y: 0.1, verz: -0.6 } },
    { bild: 'nebelmaschine.webp', block: 0, dy: 290, seite: 'links', rand: 40, breite: 50, anim: { art: 'rauch', x: 0.3, y: 0.25 } },
    { bild: 'schneetanne.webp', block: 0, dy: 390, seite: 'links', rand: 10, breite: 48 },
    { bild: 'eislaufbahn.webp', block: 0, dy: 530, seite: 'links', rand: 8, breite: 100 },
    { bild: 'pinguinkind.webp', block: 0, dy: 520, seite: 'links', rand: 40, breite: 26, anim: { art: 'gleiten', verz: -1.5 } },
    { bild: 'discokugel.webp', block: 0, dy: 645, seite: 'links', rand: 30, breite: 40, anim: { art: 'funkeln', x: 0.5, y: 0.18, verz: -3.1 } },
  ],
  startMitte: 127,
  // Schnee mit Neon-Schimmer (gleiche Mechanik wie Weihnachten, Farben wie Rave)
  schneeflocken: 30,
  flocke: { dauerSek: [8, 16], groesse: [3, 7], wehen: [-30, 30], farben: ['#ffffff', '#ffffff', '#bfefff', '#ff8ce0', '#8cf2ff'] },
};
