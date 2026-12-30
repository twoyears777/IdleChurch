// INHALT: Kurz-Event „Josef in Ägypten“ (ab 1.34.0, Wunsch Lukas 30.12.2026: „jetzt machst du direkt noch 3 weitere events im
// anschluss nach dem gleichen prinzip mit jeweils neuem thema und quests“). Thema, Ministry-Namen und Minispiele Vorschlag Claude.
// Texte: js/inhalte/texte/events/josef-2027.js, Bilder: assets/events/josef/ + assets/deko/josef-*.webp (3D per Skript,
// werkzeuge/josef/). Baupreise, Rangliste und Fahrzeug 1:1 wie babel-2026.js; Minispiel-Zahlen Vorschlag Claude, prüft der
// Balancing-Chat (docs/BALANCING-PRUEFEN.md). Schalter 'event:josef-2027' steht in js/inhalte/schalter.js auf AUS.
export default {
  id: 'josef-2027',
  bilder: 'josef',
  testStart: '2026-12-30T12:00:00+01:00', // Tester (Lukas) ab sofort zum Ausprobieren
  ankuendigungAb: '2027-01-10T18:00:00+01:00', // Ankündigungsknopf ab dem Ende von Jona (sobald der Schalter an ist): nie mehrere Ankündigungen auf einmal
  start: '2027-01-11T18:00:00+01:00', // 24 h nach dem Ende von Jona
  ende: '2027-01-13T18:00:00+01:00',
  ranglisteEnde: '2027-01-13T18:00:00+01:00',
  belohnungBis: '2027-01-20T00:00:00+01:00', // eine Woche abholbar wie bei den anderen 48-h-Events
  ministries: [
    { id: 'palastkapelle', bildVon: 'jugendgottesdienst' }, // Kapelle im Palasthof mit Säulen und Sonnensegel
    { id: 'nilbuehne', bildVon: 'lobpreis' },               // Bühne am Nilufer mit Harfe und Papyrus
    { id: 'brunnenlager', bildVon: 'pfadfinder' },          // Lager am Brunnen, in den Josefs Brüder ihn warfen
    { id: 'traumzelt', bildVon: 'bibel' },                  // Zelt des Traumdeuters mit Sternen und Schriftrollen
    { id: 'baeckerei', bildVon: 'kirchencafe' },            // Pharaos Bäckerei (der Bäcker aus dem Gefängnis, 1. Mose 40)
    { id: 'kornkreis', bildVon: 'jugendkreis' },            // Sitzkreis vor dem Kornspeicher
  ],
  // Baupreise und Ochsenkarren 1:1 wie babel-2026.js (gleiche Länge 48 h)
  bauenKosten: [0, 1.2e5, 1.5e6, 3e7, 4e8, 2.5e9],
  // Quests zum Selberspielen (Regeln js/logik/archequests.js + js/logik/minispiele.js): traum = Minispiel „Träume deuten“,
  // schlitten = Kornsäcke vom Ochsenkarren, korn = Minispiel „Kornkammer“. pauseMin = so lange ruht die Quest nach dem Abholen
  quests: [
    { art: 'traum', ziel: 40, pauseMin: 20 },
    { art: 'schlitten', ziel: 6 }, // = 2 Ochsenkarren mit je 3 Säcken (wie die Kamele bei Babel)
    { art: 'korn', ziel: 40, pauseMin: 20 },
  ],
  questTruhe: { sterneMinuten: 15, sterneMin: 50 },
  elefantKisten: 3, // so oft antippen, bis der Karren leer ist
  // Je abgeholter Quest kommt eine Garbe in den Speicher; bei 7 Garben (7 fette Jahre, 1. Mose 41) springt die Truhe auf.
  // Ertrag je Garbe wie bei Babel (10 Min. je Quest)
  archeTruhe: { paare: 7, sterneMinuten: 70, sterneMin: 350 },
  // Minispiele (js/logik/minispiele.js): je Treffer minuten × Combo-Faktor Event-Ertrag (mindestens min × Faktor), Faktor wie bei David.
  // Träume deuten: Pharaos Traum zeigt Bilder nacheinander, man tippt sie in derselben Reihenfolge nach; jedes richtige Bild zählt.
  // tempo: laenge = Bilder je Traum (abgerundet), zeigenSek = so lange leuchtet ein Bild, wartenSek = so lange hat man je Bild Zeit
  traum: { leben: 3, stufen: [0, 5, 10, 20], minuten: 0.08, min: 1, vollNach: 40,
    tempo: { laenge: [3, 7], zeigenSek: [0.8, 0.45], wartenSek: [5, 3] } },
  // Kornkammer: Ähren kommen nacheinander von oben; volle nach links in den Speicher wischen, dürre (und Mäuse) nach rechts zur
  // mageren Kuh. Kornsäcke zählen doppelt. tempo: fallen in Bildhöhen je s, abstand in s, schlecht = Anteil dürrer Ähren und Mäuse
  korn: { leben: 3, stufen: [0, 5, 10, 20], minuten: 0.08, min: 1, sack: 0.12, maus: 0.3, wisch: 0.09, vollNach: 40,
    tempo: { fallen: [0.16, 0.3], abstand: [1.3, 0.7], schlecht: [0.35, 0.5] } },
  // Ochsenkarren (statt Elefant/Kamel): alle abstandSek, bringt Ähren = Minuten des Event-Ertrags
  schlitten: { abstandSek: 1200, sterneMinuten: 15, sterneMin: 100 },
  kalender: null,
  countdown: true,
  charaktere: [],
  truhe: null,
  // Rangliste wie Babel: Platz 1–3 je 3/2/1 zufällige epische Karten
  belohnungen: [
    { bis: 1, segen: 300, ultra: 0, episch: 3, je: 0 },
    { bis: 2, segen: 250, ultra: 0, episch: 2, je: 0 },
    { bis: 3, segen: 200, ultra: 0, episch: 1, je: 0 },
    { bis: 10, segen: 150, ultra: 0, je: 0 },
    { bis: 50, segen: 100, ultra: 0, je: 0 },
    { bis: null, segen: 50, ultra: 0, je: 0 },
  ],
  abzeichen: false,
};
