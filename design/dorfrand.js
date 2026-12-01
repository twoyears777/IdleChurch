// DESIGN: Dorfrand oben in der Spielwelt (ab 0.30.0, Wunsch Lukas 01.12.2026: „Zäune und Hecken … nette dörfliche
// Struktur … hier und da ein Feldweg und viel Kulisse, wo wir später auch Charaktere reinpacken können“).
// Ein eigener Streifen über dem obersten Ministry, durch den die Straße ins Dorf führt. Nur in der Hauptwelt
// (nicht im Event-Lauf). Alle Plätze/Zahlen sind Vorschläge von Claude und frei änderbar.
// Bilder: assets/deko/*.webp (Canva, Export-Design DAHcOurUO84 Seiten 88–91), freigestellt, unten bündig.
//
// teile:  bild = Datei in assets/deko/, seite = 'links'/'rechts' (Bezug für rand), rand = Abstand zum Rand (px),
//         oben = Oberkante im Streifen (px, 0 = oberer Kartenrand; oben liegen die Quest-Panels, also ab ca. 90),
//         breite = Anzeigebreite (px). Kulisse (Pavillon, Steg, Picknicktisch, Rosenbogen) ist Platz für spätere Figuren.
// feldwege: schmale Erdwege von der Straße (bei Höhe von) zu einem Punkt (seite/rand/oben = Ziel, px wie oben).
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
  ],
  feldwege: [
    { von: 196, seite: 'rechts', rand: 108, oben: 186 }, // zum Pavillon
    { von: 270, seite: 'links', rand: 56, oben: 268 },  // zum Picknicktisch
  ],
  feldwegBreite: 20, // px (Hauptstraße: KARTE_MASSE.wegBreite)
};

// Zäune, Hecken, Mauern zwischen den Ministries (gleiches Format wie design/deko.js, „oben“ gilt für die Welt ohne
// Dorfrand und wird wie die Deko mitgestaucht). Freie Randflächen, geprüft mit dem Deko-Prüfer bei 390/440 px.
export const DORF_DEKO = [
  { bild: 'zaun.webp', seite: 'rechts', rand: -12, oben: 372, breite: 84 },   // unter dem Häuschen
  { bild: 'hecke.webp', seite: 'links', rand: -12, oben: 520, breite: 78 },   // unter der Bank
  { bild: 'mauer.webp', seite: 'rechts', rand: -22, oben: 1468, breite: 72 }, // neben dem Bau-Knopf
  { bild: 'rosenbogen.webp', seite: 'rechts', rand: 18, oben: 1500, breite: 44 },
];
