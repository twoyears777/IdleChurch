// DESIGN: Match-Spiel in der Wüste (ab 1.26.0) – Maße, Farben und Effekte fürs Zeichnen auf dem Canvas.
// Längen in Feldern (wie js/inhalte/match.js). Farben hier statt thema.css, weil Canvas keine CSS-Variablen liest.
// Bilder: assets/match/, gerendert mit werkzeuge/match/bilder.py (Schrägsicht 52°).
export const MATCH_BILD = {
  schraeg: 0.788,        // Schrägsicht: so stark ist die Tiefe gestaucht (sin 52°)
  hoehe: 0.616,          // so viel zählt Höhe nach oben (cos 52°)
  sicht: { breite: 20.2, tiefe: 11.8 }, // so viel Wüste sieht man (gleiche Fläche auf jedem Gerät, damit niemand mehr sieht)
  schaerfe: [2, 1.5, 1.1], // höchstens so viele Bildpunkte je Pixel (Speicher iPhone); ruckelt es, geht es eine Stufe weiter (js/logik/matchtempo.js)
  tempo: { langsamMs: 24, glattMs: 20, bilder: 60, wenigstens: 12, spaetestensMs: 2500, besserAb: 0.88, versuche: 2 }, // ruckelt = 60 Bilder brauchen im Schnitt länger als 24 ms (ohne die längsten 10 %); besserAb = so viel kürzer muss es nach einer Stufe mindestens sein. Sehr langsame Handys warten nicht 60 Bilder, sondern höchstens 2,5 s. versuche = so oft geht es nach einer glatten Runde wieder schärfer
  boden: { breite: 38 }, // Bodenbild: nur Sand, 3 Felder größer als die Karte. Der Felsrand steht als Bilder darauf
  // Figuren (3D-Modelle aus werkzeuge/match/netz.py): gross = Maßstab des Modells, mass = so groß sind alle (daran hängen auch Ringe und Effekte)
  figur: { gross: 1.12, mass: 0.75, versteckt: 0.6, // versteckt = Deckkraft, solange dich im Busch keiner sieht
    schritt: 1.45, fussWeit: 0.27, fussHoch: 0.15, // ein Doppelschritt in Feldern, wie weit und hoch die Füße gehen
    drehRate: 14, zielRate: 26, gangRate: 12, // wie schnell Drehen, Zielen und Loslaufen nachkommen (je Sekunde)
    verdreht: 1.05, verdrehtHart: 1.25, rueckwaertsAb: 1.9, zielHaltenMs: 380, // höchstens so weit dreht sich der Oberkörper gegen die Beine (Bogenmaß), ab wann er rückwärts läuft, so lange schaut er nach dem Schuss zum Ziel
    ausholen: -1.5, durchschlag: 0.35, bereit: 0.5, griff: { sonst: [0.5, -0.36, 0.8], isaak: [0, -0.52, 0.74] }, stoss: 0.4, sprungHoch: 0.55 }, // Arm beim Werfen; bereit = so weit hebt er ihn schon beim Zielen; griff = Hand (Isaak: der Krug davor), stoss = so weit wirft sich Jakob beim Greifen nach vorne, sprungHoch = beim Springen
  leben: { breit: 0.43, hoch: 2.4, gross: 0.5, schrift: 0.38, name: 0.31, munition: 0.72, balken: 0.17 }, // Leben über dem Kopf: Abstand, Höhe über dem Boden, Größe beim Wegfliegen, Schrift von „Du“ und von den Namen der anderen (mit Freunden); munition = so weit darunter steht der Balken mit den Schüssen (Anteil), balken = seine Höhe
  gegnerRing: { radius: 0.58, dick: 0.09, kante: 0.17, deck: 0.9 }, // ab 1.36.0: roter Kreis unter jedem Gegner, den du siehst (deiner ist mint und zeigt die Schüsse)
  fessel: { hoch: 0.55, weit: 0.46, kreis: 0.85 }, // festgehalten: Höhe und Halbmesser des Arms um den Bauch, Kreis am Boden
  krug: { ab: 1.3, bogen: 0.9, jeFeld: 0.32, platsch: 1.15 }, // Isaaks Krug: Höhe beim Loswerfen, Höhe des Bogens (mehr je Feld), Ring beim Zerspringen
  auge: { gross: 0.30, neben: 0.36, luft: 0.24, springt: 0.6 }, // neben „Du“, solange du im Busch bist: Halbmesser, Abstand nach rechts, „Du“ rückt so weit nach links, so viel springt es beim Umschalten auf
  schuss: { welle: 1.25, hering: 0.9, krug: 1.0, griff: 1.4 }, // Größe der Geschosse
  // Erledigt: auf = so viel bläht sich die Figur auf, stern/welle = Halbmesser von Zackenstern und Druckwelle, sternBis = Anteil der Zeit, den der Stern steht
  knall: { auf: 0.5, stern: 1.5, welle: 2.6, zacken: 11, sternBis: 0.5 },
  // je Bild: px = Bildpunkte je Feld bei Größe 1, hoch = Bildmitte über dem Boden
  ding: { px: 95, feldPx: 114, fels: { hoch: 0.42 }, busch: { hoch: 0.36, rate: 16, flacher: 0.4 }, halme: { hoch: 0.05 }, mauer: { hoch: 0.70 }, turm: { hoch: 1.05 }, truemmer: { hoch: 0.08 }, palme: { hoch: 1.35, px: 71.25 }, zelt: { hoch: 0.5, radius: 1.12 }, saeule: { hoch: 0.65, radius: 0.60 },
    manna: { hoch: 0.16, gross: 0.85 }, sturm: { hoch: 0.5 }, hering: { hoch: 0, px: 190 }, krug: { px: 152 }, brunnen: { hoch: 0.28, radius: 0.62 } },
  palmen: [[-2.0, -1.5, 1.0, false], [33.9, -1.6, 1.05, true], [-2.1, 34.7, 1.05, true], [34.0, 34.6, 0.95, false]], // nur Zierde, außerhalb der Karte: x, y, Größe, gespiegelt
  // Stadt in der Mitte: Risse ab der dritten und fünften Posaune, bei der letzten sinken die Mauern Stück für Stück zusammen. truemmer = Deckkraft: Sie liegen flach, man läuft drüber
  stadt: { rissAb: [3, 5], beben: 0.045, sinkSek: 0.42, welleSek: 0.5, wolken: 30, wolkeMs: 1100, truemmer: 0.6 },
  wegweiser: { weit: 0.37, gross: 0.44 }, // zeigt zur Stadt, solange sie nicht im Bild ist: Abstand von der Bildmitte (Anteil), Halbmesser
  flughoehe: 0.7,
  blinken: 18,           // nach einem Treffer: 18 / 2π ≈ 2,9-mal je Sekunde. Mehr als 3 gelten als Risiko für Menschen mit Epilepsie (WCAG 2.3.1)
  zielRand: { hell: 0.06, dunkel: 0.13 },          // Dicke in Feldern: heller Rand der Zielhilfe und die dunkle Kante darunter
  gefahr: { streifen: 9, dick: 0.10, rand: 0.21 }, // Kreis, in dem gleich etwas einschlägt: rot-weiß gestreift mit dunklem Rand
  mannaHoehe: 6,         // so hoch fällt Manna vom Himmel
  platzen: { hoch: 1.1, bogen: 1.7 }, // Manna, das ein Erledigter fallen lässt: Starthöhe, Höhe des Bogens
  wolkenAbstand: 1.15, wolkenVorn: 0.45, wolkenVollAb: 4, wolkenDuenn: 0.15, // wolkenVorn: vorne etwas weiter draußen, sie ragen sonst ins Bild. Unter 4 Feldern Halbmesser werden die Sturmwolken durchsichtig, bis auf 15 %
  // Kampfplatz am Ende: Ab platzAb Feldern vorher schwenkt die Kamera auf ihn und zeigt ihn ganz. platzLuft = Rand oben und unten zusammen, platzHoch = davon mehr oben für die Köpfe
  kamera: { weich: 0.14, rand: 2.4, ruck: 5, aufWeich: 0.035, platzAb: 4, platzLuft: 2.4, platzHoch: 0.55 },
  hoechstensTeilchen: 110,
  zeichner: { ecken: 9000, blatt: 1024, schrift: 64, schichten: 64 }, // js/ansicht/matchgl.js: Ecken je Schub, Kantenlänge der Sammelbilder, Schriftgröße darin, Tiefenschichten (jedes Modell bekommt eine eigene)
  dauer: { blitzMs: 130, angriffMs: 340, hinweisMs: 1500, endeNachMs: 1500, zerfallMs: 520, erledigtMs: 130, knallMs: 560, anlaufMs: 800, hilfeMs: 8000, }, // anlauf = je Zahl am Anfang und nach der Pause, hilfe = so lange stehen die Bedien-Hinweise da
  tasten: { leer: '␣', loeschen: '⌫' }, // eigene Tastatur für Name und Code
  farben: {
    kontur: '#3a2314', strich: '#1a0d06', du: '#25e0a0', visier: '#ff3b30', gegner: '#f0352b', schatten: 'rgba(92, 48, 18, .28)', leer: 'rgba(40, 22, 12, .45)', schrift: '#ffffff',
    zielen: 'rgba(255, 255, 255, .34)', zielenRand: '#ffffff', spezial: 'rgba(255, 214, 80, .38)', spezialRand: '#ffe278',
    sturm: 'rgba(190, 112, 58, .50)', sturmRand: 'rgba(122, 62, 28, .55)', fetzen: 'rgba(255, 222, 170, .55)', gefahr: '#ff4a3d', lebenVoll: '#fff6d2', lebenLeer: '#6b4a35',
    mannaZiel: 'rgba(255, 243, 196, .95)', staub: '#f3d3a0', wasser: ['#bff0ff', '#5ad0fa', '#ffffff'], holz: ['#c98a4a', '#a8683f', '#ffe9c4'], funke: ['#fff3b8', '#ffd23f'],
    krug: ['#e2502a', '#ffe2a6'], schuss: '#ffffff', munitionLeer: '#6b4a35', fessel: '#ff6b4a', brunnen: 'rgba(70, 180, 240, .26)', brunnenRand: '#4cc4ff',
    konfetti: ['#ffd23f', '#e0322f', '#2fae6b', '#6bb6ff', '#ffffff'], grund: '#e2ac6b', pflaster: ['#d9b681', '#cfa973'], pflasterRand: 'rgba(110, 66, 30, .45)', busch: ['#7dbb57', '#74b04f'], buschRand: '#2f5f2c', putz: ['#e6cfa2', '#cbad78', '#f3d3a0'],
  },
};
// Bedienung in Pixeln (Vorschlag Claude)
export const MATCH_BEDIENUNG = { ruhe: 7, voll: 34, radius: 48, zielenAb: 16, merkenMs: 320, linksAnteil: 0.46, spezialGross: 40,
  ruheRate: 11, eilRate: 150, sprung: 0.45 }; // Zielen glätten: Tempo bei ruhigem Daumen, Zuschlag je Bogenmaß Abweichung, ab hier sofort
// Ankündigung im Vollbild (ab 1.28.0, js/ansicht/matchankuendigung.js), Millisekunden ab dem Weitergehen. Die Neuigkeit steht vonSelbst lang (mitTon: wenn Sounds an sind),
// dann alle figurAlle ein Angriff (treffer = so lange fliegt er), sieben Posaunen, die Mauern fallen, das Logo schlägt ein, der Knopf kommt. krachVor: so viel früher startet der Klang, weg: so lange nach dem nächsten Angriff wird der vorige aufgeräumt.
// Schwache Handys: Braucht ein Bild am Anfang im Mittel länger als leichtAb, kommt die leichte Fassung (ohne Staub, Beben und Dauerdrehen); über zuLangsam geht es gleich zum Endbild
export const MATCH_SPERRE = { ende: { erstMs: 900, ruheMs: 450, hoechstensMs: 2500 }, ankuendigung: { erstMs: 900, ruheMs: 800, hoechstensMs: 3000 } }; // js/logik/tippsperre.js
export const MATCH_ANKUENDIGUNG = { vonSelbstMs: 2300, leichtAbMs: 26, zuLangsamMs: 75, messBilder: 14, mitTonMs: 6000, figurAlleMs: 1150, trefferMs: 260, jerichoMs: 4800, posauneAbMs: 5130, posauneAlleMs: 115, fallMs: 5930, krachVorMs: 350, wegMs: 640, logoMs: 6400, fussMs: 7000, endeNachMs: 700, einschlagMs: 170, ruckMs: 260, ueberspringenAbMs: 900, bilderWartenMs: 4000 };
// Zeichen auf den Menü-Knöpfen (24 × 24, Farbe und Kontur kommen aus dem CSS: .mt-svg)
export const MATCH_ZEICHEN = {
  kirche: 'M11 1h2v2h2v2h-2v2.2l6 4.3V22h-5v-5.5a2 2 0 0 0-4 0V22H5V11.5l6-4.3V5H9V3h2z',
  zurueck: 'M11 3 2 12l9 9v-5.5h11v-7H11z',
  freunde: 'M8.5 11.5a4.5 4.5 0 1 0 0-9 4.5 4.5 0 0 0 0 9zM1 21.5c0-5 3.2-8 7.5-8s7.5 3 7.5 8zM16 11.3a4 4 0 1 0-.6-7.700 7 7 0 0 1-.4 7.5zM18.2 21.5H23c0-4.5-2.3-7.3-6-7.5a10 10 0 0 1 1.2 7.5z',
  pokal: 'M6.5 2h11v2H22v3c0 3.2-2 5.2-4.900 5.5-.7 1.3-1.900 2.2-3.3 2.600V18H17v4H7v-4h3.2v-2.900c-1.400-.4-2.600-1.3-3.3-2.600C4 12.2 2 10.2 2 7V4h4.5z',
  teilen: 'M12 1 5.5 7.5H10V16h4V7.5h4.5zM3 11.5V23h18V11.5h-4V19H7v-7.5z',
  plus: 'M9 3h6v6h6v6h-6v6H9v-6H3V9h6z',
  krone: 'M2 6.5 7 11l5-8 5 8 5-4.5L20 20H4z',
  ton: 'M2 8.5h5L13.5 3v18L7 15.5H2zM16.5 8.2a5.4 5.4 0 0 1 0 7.6l1.7 1.7a7.8 7.8 0 0 0 0-11z',
  tonAus: 'M2 8.5h5L13.5 3v18L7 15.5H2zM15.6 9.7 17.3 8 19.6 10.3 21.9 8 23.6 9.7 21.3 12 23.6 14.3 21.9 16 19.6 13.7 17.3 16 15.6 14.3 17.9 12z',
  zu: 'M4.5 1.5 12 9l7.5-7.5 3 3L15 12l7.5 7.5-3 3L12 15l-7.5 7.5-3-3L9 12 1.5 4.5z',
};
