// DESIGN: Dorfrand oben in der Spielwelt (ab 0.30.0, Wunsch Lukas 01.12.2026: „Zäune und Hecken … nette dörfliche
// Struktur … viel Kulisse, wo wir später auch Charaktere reinpacken können“).
// Ein eigener Streifen über dem obersten Ministry, durch den die Straße ins Dorf führt. Nur in der Hauptwelt
// (nicht im Event-Lauf). Alle Plätze/Zahlen sind Vorschläge von Claude und frei änderbar.
// Bilder: assets/deko/*.webp (Canva, Export-Design DAHcOurUO84 Seiten 88–91), freigestellt, unten bündig.
//
// teile:  bild = Datei in assets/deko/, seite = 'links'/'rechts' (Bezug für rand), rand = Abstand zum Rand (px),
//         oben = Oberkante im Streifen (px, 0 = oberer Kartenrand; oben liegen die Quest-Panels, also ab ca. 90),
//         breite = Anzeigebreite (px). Kulisse (Pavillon, Steg, Picknicktisch, Rosenbogen) ist Platz für spätere Figuren.
// Feldwege gab es in 0.30.0, mit Hotfix 0.30.1 wieder entfernt (Wunsch Lukas: „hässlich“).
export const DORFRAND = {
  hoehe: 330, // so viel höher wird die Welt oben (px)
  teile: [
    { bild: 'teich.webp', seite: 'links', rand: 6, oben: 96, breite: 112 },
    { bild: 'pavillon.webp', seite: 'rechts', rand: 72, oben: 96, breite: 72 }, // rechts außen liegen feste Knöpfe (Event, Shop)
    { bild: 'picknick.webp', seite: 'links', rand: 16, oben: 214, breite: 74 },
    { bild: 'heuballen.webp', seite: 'rechts', rand: 66, oben: 222, breite: 54 },
    { bild: 'rosenbogen.webp', seite: 'rechts', rand: 6, oben: 232, breite: 44 }, // Dorfeingang neben dem Zaun
    { bild: 'hecke.webp', seite: 'links', rand: -14, oben: 288, breite: 92 },
    { bild: 'zaun.webp', seite: 'rechts', rand: -10, oben: 292, breite: 96 },
    // ab 0.32.0 (Wunsch Lukas: Ruth „bei einem kleinen Getreidefeld“): links zwischen Picknick und Weg, Ruth steht davor.
    // Bild assets/deko/getreidefeld.webp (Canva, freigestellt, ca. 3:2 quer); fehlt es, bleibt die Stelle leer.
    { bild: 'getreidefeld.webp', seite: 'links', rand: 92, oben: 224, breite: 84 },
  ],
  // ab 0.32.0: Charaktere im Dorfrand statt auf dem Marktplatz (js/ansicht/welt.js → dorfHinstellen).
  // id = Charakter, seite/rand = Mitte der Füße in px vom linken bzw. rechten Rand, fuss = Füße in px ab Oberkante des
  // Streifens (Figur ist 64 px hoch, darüber Level und Uhr/Schild ≈ 30 px; oben bis ca. 90 liegen die Quest-Panels,
  // rechts oben feste Knöpfe). Nur Charaktere, die man hat, stehen da. Vorschlag Claude, geprüft bei 390/440 px.
  figuren: [
    { id: 'salomo', seite: 'rechts', rand: 108, fuss: 184 }, // vor dem Pavillon (Weisheit)
    { id: 'josua', seite: 'links', rand: 92, fuss: 178 },    // auf dem Steg am Teich (Jordan)
    { id: 'ruth', seite: 'links', rand: 148, fuss: 290 },    // vor dem Getreidefeld
    { id: 'mose', seite: 'rechts', rand: 150, fuss: 318 },   // ab 0.32.0: rechts vom Weg vor Heuballen/Zaun, neben dem Dornbusch
  ],
};

// ab 0.32.0 (Wunsch Lukas): brennender Dornbusch und Manna bei Mose (js/ansicht/welt.js → moseBauen). Alle Stellen in px
// relativ zur Mitte der Füße von Mose (x nach rechts, y nach unten), Vorschlag Claude, geprüft bei 390/440 px.
//  busch: Bild assets/deko/dornbusch.webp (Busch ohne Flammen), dx = Mitte, unten = Unterkante, breite in px;
//         anim = Flammen wie die Deko-Bewegung (design/deko.js → anim; Art 'feuer', Stelle als Anteil des Bilds)
//  manna: Bild assets/deko/manna.webp, liegt 4–12 Uhr da (Tippfläche ≥ --tipp-min)
//  blase: Sprechblase beim Einsammeln (Vers, lang: mehrzeilig) – Breite, Sichtzeit
export const MOSE_DORF = {
  busch: { dx: -46, unten: -6, breite: 50, anim: { art: 'feuer', x: 0.5, y: 0.42 } },
  manna: { dx: 34, unten: 4, breite: 34 },
  blase: { breite: 200, sichtbarMs: 6500 },
};

// Zäune, Hecken, Mauern zwischen den Ministries (gleiches Format wie design/deko.js, „oben“ gilt für die Welt ohne
// Dorfrand und wird wie die Deko mitgestaucht). Freie Randflächen, geprüft mit dem Deko-Prüfer bei 390/440 px.
export const DORF_DEKO = [
  { bild: 'zaun.webp', seite: 'rechts', rand: -12, oben: 372, breite: 84 },   // unter dem Häuschen
  { bild: 'hecke.webp', seite: 'links', rand: -12, oben: 520, breite: 78 },   // unter der Bank
  { bild: 'mauer.webp', seite: 'rechts', rand: -22, oben: 1468, breite: 72 }, // neben dem Bau-Knopf
  { bild: 'rosenbogen.webp', seite: 'rechts', rand: 18, oben: 1500, breite: 44 },
];
