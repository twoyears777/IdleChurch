// DESIGN: Event-Welt „kritzel“ (Kritzel-Kirche, Bilder-Ordner assets/events/kritzel/), Teil von design/eventwelt.js → EVENT_WELT.
// Format der Felder: Kommentare in design/eventwelt/weihnachten.js. ab 0.82.0 (Wunsch Lukas: Strichmännchen-Stil, lebendige
// Karte mit animierten Assets): alle Deko-Bilder sind Sprites aus zwei Zeichnungen (werkzeuge/kritzel/bauen.py) –
// anim „blaettern“ = Linien zittern wie im Zeichentrick (Figuren: Pose wechselt), „laufen“ = dazu ein Stück hin und her.
// Plätze wie die geprüfte Rave-Deko (6 Ministries), Auswahl und Plätze Vorschlag Claude.
const B = (verz) => ({ art: 'blaettern', verz });
const L = (verz) => ({ art: 'laufen', verz });
export default {
  teile: [],
  knopf: true, // eigener Event-Knopf (assets/events/kritzel/ui/event.webp)
  knopfErsatz: '✏️',
  lichter: false, // keine Lichterketten an den Gebäuden
  deko: [
    // ganz oben
    { bild: 'kritzel-papierschiff.webp', block: 5, dy: -40, seite: 'rechts', rand: 14, breite: 80, anim: B(0) },
    { bild: 'kritzel-taenzer.webp', block: 5, dy: -35, seite: 'rechts', rand: 110, breite: 44, anim: B(-.2) },
    { bild: 'kritzel-sonne.webp', block: 5, dy: 70, seite: 'links', rand: 8, breite: 60, anim: B(-.1) },
    { bild: 'kritzel-passant1.webp', block: 5, dy: 140, seite: 'links', rand: 30, breite: 40, anim: L(-1) },
    // Block 4
    { bild: 'kritzel-spitzer.webp', block: 4, dy: 70, seite: 'rechts', rand: 40, breite: 56, anim: B(-.3) },
    { bild: 'kritzel-drachen.webp', block: 4, dy: 80, seite: 'links', rand: 10, breite: 40, anim: B(-.15) },
    { bild: 'kritzel-springer.webp', block: 4, dy: 160, seite: 'rechts', rand: 16, breite: 50, anim: B(-.25) },
    // Block 3
    { bild: 'kritzel-tictactoe.webp', block: 3, dy: 58, seite: 'links', rand: 10, breite: 54, anim: B(0) },
    { bild: 'kritzel-bueroklammer.webp', block: 3, dy: 90, seite: 'rechts', rand: 8, breite: 22, anim: B(-.1) },
    { bild: 'kritzel-passant2.webp', block: 3, dy: 140, seite: 'links', rand: 40, breite: 40, anim: L(-3) },
    { bild: 'kritzel-kaffeefleck.webp', block: 3, dy: 200, seite: 'links', rand: 6, breite: 44, anim: B(-.3) },
    // Block 2
    { bild: 'kritzel-radiergummi.webp', block: 2, dy: 60, seite: 'rechts', rand: 8, breite: 52, anim: B(-.2) },
    { bild: 'kritzel-taenzer.webp', block: 2, dy: 140, seite: 'rechts', rand: 20, breite: 44, anim: B(-.05) },
    // Block 1
    { bild: 'kritzel-nikolaus.webp', block: 1, dy: 70, seite: 'links', rand: 10, breite: 48, anim: B(-.1) },
    { bild: 'kritzel-passant3.webp', block: 1, dy: 140, seite: 'links', rand: 24, breite: 40, anim: L(-5) },
    { bild: 'kritzel-buntstift.webp', block: 1, dy: 82, seite: 'rechts', rand: 6, breite: 40, anim: B(-.35) },
    // neben dem ersten Ministry (Startansicht) und darunter: Spielplatz auf dem Papier
    { bild: 'kritzel-fussball.webp', block: 0, dy: 70, seite: 'rechts', rand: 8, breite: 70, anim: B(-.15) },
    { bild: 'kritzel-sonne.webp', block: 0, dy: 165, seite: 'rechts', rand: 20, breite: 56, anim: B(-.4) },
    { bild: 'kritzel-taenzer.webp', block: 0, dy: 270, seite: 'rechts', rand: 70, breite: 44, anim: B(-.3) },
    { bild: 'kritzel-papierschiff.webp', block: 0, dy: 360, seite: 'rechts', rand: 10, breite: 90, anim: B(-.2) },
    { bild: 'kritzel-springer.webp', block: 0, dy: 520, seite: 'rechts', rand: 14, breite: 52, anim: B(-.1) },
    { bild: 'kritzel-drachen.webp', block: 0, dy: 240, seite: 'links', rand: 16, breite: 42, anim: B(-.25) },
    { bild: 'kritzel-passant1.webp', block: 0, dy: 330, seite: 'links', rand: 40, breite: 40, anim: L(-2) },
    { bild: 'kritzel-tictactoe.webp', block: 0, dy: 400, seite: 'links', rand: 10, breite: 52, anim: B(-.05) },
    { bild: 'kritzel-passant2.webp', block: 0, dy: 520, seite: 'links', rand: 20, breite: 40, anim: L(-6) },
    { bild: 'kritzel-spitzer.webp', block: 0, dy: 600, seite: 'links', rand: 70, breite: 54, anim: B(-.35) },
    { bild: 'kritzel-papierflieger.webp', block: 0, dy: 640, seite: 'links', rand: 10, breite: 56, anim: B(-.2) },
  ],
  startMitte: 127,
  // Papierschnipsel statt Schnee (gleiche Mechanik wie der Schneefall), in den Buntstift-Farben
  schneeflocken: 20,
  flocke: { dauerSek: [9, 16], groesse: [4, 7], wehen: [-30, 30], farben: ['#e2b13f', '#d0603e', '#3c96d6', '#5e9a5e', '#e08a86', '#8a63c9'] },
};
