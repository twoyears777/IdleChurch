// DESIGN: Event-Welt „weihnachten“ (Bilder-Ordner assets/events/weihnachten/), Teil von design/eventwelt.js → EVENT_WELT.
// Format der Felder: Kommentare in design/eventwelt/weihnachten.js (ab 0.66.0 je Bilder-Ordner eine Datei).
export default {
  // ab 0.25.0 (Wunsch Lukas „Winterwonderland“, nichts überschneidet sich): feste px-Plätze (links = Mitte in px,
  // unten = Unterkante in px über dem Bereichsboden).
  // ab 0.27.0 (Wunsch Lukas: Straße auch unten als Schlangenlinie): Die Fläche ist so hoch wie breit, die Straße macht
  // eine S-Kurve – unten Mitte ≈ 230 px, ab ≈ 150 px Höhe nach links (≈ 140–165 px). Darum links drei Reihen, die nach
  // oben schmaler werden, und rechts oben die große Bucht für die Krippe. Geprüft bei 360/390/440 px.
  // ab 0.33.0 (Wunsch Lukas: „stehen unten alle auf einem Haufen … uncool“): leer – die Winter-Deko steht jetzt in
  // `deko` über die ganze Karte verteilt (Krippe, Weihnachtsbaum usw. unter dem ersten Ministry ebenfalls dort).
  teile: [],
  // ab 0.33.0 (Wunsch Lukas: Landschaft „wie das Hauptspiel gefüllt … extra Winterassets, wie Schneemänner, mehrere
  // davon, auch animiert“): Winter-Deko zwischen und neben den Event-Ministries, statt der Sommer-Deko aus design/deko.js.
  // Format wie design/deko.js, aber die Höhe hängt am Ministry: block = Ministry-Platz (0 = unterstes, Platz 1),
  // dy = Oberkante des Bilds in px relativ zur Oberkante dieses Ministry-Blocks (negativ = darüber, > 250 = Bereich
  // unter dem ersten Ministry). Freie Flächen je Block: gegenüber dem Gebäude dy ≈ 50–228 (ab ≈ 106 px vom Rand frei),
  // neben dem Gebäude am Rand ein schmaler Streifen (≈ 40 px, dy ≈ 80–145). Oben liegen die Quests (bis ≈ 80 px
  // Weltkoordinate). Plätze Vorschlag Claude, geprüft mit Rechteck-Prüfung bei 360/390/440 px (Straße, Gebäude,
  // Schilder, Knöpfe, untereinander). anim = Bewegung (design/deko.js → anim; Winter-Arten: wackeln, schwingen,
  // rutschen, flackern, dazu rauch), verz = Versatz in s, damit nicht alles gleichzeitig wackelt.
  deko: [
    // ganz oben rechts: Iglu mit Rauch und Schneemann mit Besen, darunter der Schlitten
    { bild: 'iglu.webp', block: 6, dy: -55, seite: 'rechts', rand: 14, breite: 96, anim: { art: 'rauch', x: 0.5, y: 0.06 } },
    { bild: 'schneemann-2.webp', block: 6, dy: -35, seite: 'rechts', rand: 118, breite: 44, anim: { art: 'wackeln', verz: 0 } },
    { bild: 'laterne.webp', block: 6, dy: 78, seite: 'links', rand: 12, breite: 16, anim: { art: 'flackern', x: 0.5, y: 0.12, verz: 0 } },
    { bild: 'schlitten.webp', block: 6, dy: 168, seite: 'rechts', rand: 12, breite: 62, anim: { art: 'rutschen', verz: 0 } },
    // links: kleines Wäldchen mit Schneemann, rechts am Gebäude ein kleiner Schneemann mit Schal
    { bild: 'schneetanne.webp', block: 5, dy: 70, seite: 'links', rand: 52, breite: 44, anim: { art: 'schwingen', verz: 0 } },
    { bild: 'tanne.webp', block: 5, dy: 92, seite: 'links', rand: 8, breite: 34 },
    { bild: 'schneemann.webp', block: 5, dy: 170, seite: 'links', rand: 12, breite: 40, anim: { art: 'wackeln', verz: -2.2 } },
    { bild: 'schneemann-3.webp', block: 5, dy: 92, seite: 'rechts', rand: 4, breite: 32 },
    // rechts: Marktbude mit Laterne, darunter ein Schneehaufen
    { bild: 'marktbude.webp', block: 4, dy: 60, seite: 'rechts', rand: 8, breite: 62 },
    { bild: 'laterne.webp', block: 4, dy: 62, seite: 'rechts', rand: 76, breite: 16, anim: { art: 'flackern', x: 0.5, y: 0.12, verz: -1.3 } },
    { bild: 'schneehuegel.webp', block: 4, dy: 172, seite: 'rechts', rand: 12, breite: 64 },
    // links: Eislaufbahn, darunter Rentier und kleiner Schneemann
    { bild: 'eislaufbahn.webp', block: 3, dy: 62, seite: 'links', rand: 6, breite: 92 },
    { bild: 'schneemann-3.webp', block: 3, dy: 155, seite: 'links', rand: 10, breite: 36, anim: { art: 'wackeln', verz: -3.4 } },
    { bild: 'rentier.webp', block: 3, dy: 150, seite: 'links', rand: 56, breite: 30 },
    // rechts: zwei verschneite Tannen, darunter Schneemann mit Besen
    { bild: 'schneetanne.webp', block: 2, dy: 54, seite: 'rechts', rand: 6, breite: 54, anim: { art: 'schwingen', verz: -2.5 } },
    { bild: 'schneetanne.webp', block: 2, dy: 80, seite: 'rechts', rand: 62, breite: 38 },
    { bild: 'schneemann-2.webp', block: 2, dy: 150, seite: 'rechts', rand: 14, breite: 42, anim: { art: 'wackeln', verz: -1.1 } },
    // links: Schlitten und zweites Iglu, rechts am Gebäude ein kleiner Schneemann
    { bild: 'schlitten.webp', block: 1, dy: 65, seite: 'links', rand: 8, breite: 66 },
    { bild: 'iglu.webp', block: 1, dy: 140, seite: 'links', rand: 6, breite: 84, anim: { art: 'rauch', x: 0.5, y: 0.06 } },
    { bild: 'schneemann-3.webp', block: 1, dy: 82, seite: 'rechts', rand: 4, breite: 32 },
    // neben dem ersten Ministry (Mitte der Startansicht) und darunter: Krippe als Mittelpunkt, Weihnachtsbaum, Rentier
    { bild: 'schneetanne.webp', block: 0, dy: 70, seite: 'rechts', rand: 8, breite: 50, anim: { art: 'schwingen', verz: -4 } },
    { bild: 'tanne.webp', block: 0, dy: 102, seite: 'rechts', rand: 62, breite: 30 },
    { bild: 'laterne.webp', block: 0, dy: 165, seite: 'rechts', rand: 14, breite: 16, anim: { art: 'flackern', x: 0.5, y: 0.12, verz: -2.1 } },
    { bild: 'weihnachtsbaum.webp', block: 0, dy: 250, seite: 'rechts', rand: 12, breite: 46 },
    { bild: 'rentier.webp', block: 0, dy: 270, seite: 'rechts', rand: 70, breite: 32 },
    { bild: 'krippe.webp', block: 0, dy: 340, seite: 'rechts', rand: 10, breite: 120 },
    { bild: 'schneehuegel.webp', block: 0, dy: 530, seite: 'rechts', rand: 10, breite: 66 },
    { bild: 'schneemann-3.webp', block: 0, dy: 590, seite: 'rechts', rand: 16, breite: 36 }, // unten rechts liegt der Tempo-Knopf
    { bild: 'laterne.webp', block: 0, dy: 260, seite: 'links', rand: 16, breite: 16, anim: { art: 'flackern', x: 0.5, y: 0.12, verz: -0.6 } },
    { bild: 'schneezaun.webp', block: 0, dy: 290, seite: 'links', rand: 40, breite: 54 },
    { bild: 'schneetanne.webp', block: 0, dy: 390, seite: 'links', rand: 10, breite: 48 },
    { bild: 'eislaufbahn.webp', block: 0, dy: 530, seite: 'links', rand: 8, breite: 100 },
    { bild: 'schneemann.webp', block: 0, dy: 540, seite: 'links', rand: 112, breite: 40, anim: { art: 'wackeln', verz: -0.4 } },
    { bild: 'schneehuegel.webp', block: 0, dy: 645, seite: 'links', rand: 30, breite: 60 },
  ],
  // ab 0.33.0 (Wunsch Lukas: Kartenansicht beim Öffnen auf dem ersten Ministry): Mitte des Ministry-Blocks in px unter
  // seiner Oberkante (Ring oben bis Kauf-Knöpfe unten ≈ 8–246 px); diese Stelle steht beim Öffnen mittig im freien Bild
  startMitte: 127,
  schneeflocken: 26, // Anzahl Flocken (aus bei prefers-reduced-motion, elemente.css)
  flocke: { dauerSek: [8, 18], groesse: [3, 7], wehen: [-30, 30] }, // Fallzeit, Größe (px), seitliches Wehen (px)
};
