// DESIGN: Match-Spiel in der Wüste (ab 1.26.0) – Maße, Farben und Effekte fürs Zeichnen auf dem Canvas.
// Längen in Feldern (wie js/inhalte/match.js). Farben hier statt thema.css, weil Canvas keine CSS-Variablen liest.
// Bilder: assets/match/, gerendert mit werkzeuge/match/bilder.py (Schrägsicht 52°).
export const MATCH_BILD = {
  schraeg: 0.788,        // Schrägsicht: so stark ist die Tiefe gestaucht (sin 52°)
  hoehe: 0.616,          // so viel zählt Höhe nach oben (cos 52°)
  sicht: { breite: 18.5, tiefe: 10.8 }, // so viel Wüste sieht man (gleiche Fläche auf jedem Gerät, damit niemand mehr sieht)
  schaerfe: 2,           // höchstens so viele Bildpunkte je Pixel (Speicher iPhone)
  boden: { breite: 30 }, // Bodenbild samt Felsrand
  // Figuren (3D-Modelle aus werkzeuge/match/netz.py): gross = Maßstab bei Größe 1, kopf = Höhe der Mannazahl, halb = halbe Breite fürs Durchsichtigwerden
  figur: { gross: 1.12, kopf: 1.98, halb: 0.55, durchAb: 1.2, durch: 0.5, // durchAb: so viel größer als jemand hinter ihm, dann wird ein Riese durchsichtig
    schritt: 1.25, fussWeit: 0.24, fussHoch: 0.15, // ein Doppelschritt in Feldern, wie weit und hoch die Füße gehen
    drehRate: 14, zielRate: 26, gangRate: 12, // wie schnell Drehen, Zielen und Loslaufen nachkommen (je Sekunde)
    verdreht: 1.05, rueckwaertsAb: 1.9, zielHaltenMs: 380, // höchstens so weit dreht sich der Oberkörper gegen die Beine (Bogenmaß), ab wann er rückwärts läuft, so lange schaut er nach dem Schuss zum Ziel
    ausholen: -1.5, durchschlag: 0.35, bereit: 0.5, griff: [0.5, -0.36, 0.8] }, // Arm beim Werfen; bereit = so weit hebt er ihn schon beim Zielen; griff = Hand
  zahl: { gross: 0.3, je: 0.14, bild: 0.95 }, // Mannazahl über dem Kopf: Schrift, Wachsen mit der Figur, Größe des Manna-Bilds daneben
  // Erledigt: auf = so viel bläht sich die Figur auf, stern/welle = Halbmesser von Zackenstern und Druckwelle, sternBis = Anteil der Zeit, den der Stern steht
  knall: { auf: 0.5, stern: 1.9, welle: 3.2, zacken: 11, sternBis: 0.5 },
  // je Bild: px = Bildpunkte je Feld bei Größe 1, hoch = Bildmitte über dem Boden
  ding: { px: 95, fels: { hoch: 0.45, radius: 1.12 }, busch: { hoch: 0.4, radius: 1.12 }, palme: { hoch: 1.35 }, zelt: { hoch: 0.5, radius: 1.12 }, saeule: { hoch: 0.65, radius: 0.60 },
    manna: { hoch: 0.16 }, sturm: { hoch: 0.5 }, hering: { hoch: 0, px: 190 } },
  palmen: [[3.0, 3.4, 1.0, false], [21.2, 3.2, 1.05, true], [3.2, 21.0, 1.05, true], [20.8, 20.9, 0.95, false]], // nur Zierde in den Ecken: x, y, Größe, gespiegelt
  flughoehe: 0.75,
  mannaHoehe: 6,         // so hoch fällt Manna vom Himmel
  platzen: { hoch: 1.1, bogen: 1.7 }, // herausgeplatztes Manna: Starthöhe je Figurengröße, Höhe des Bogens
  wolkenAbstand: 1.15, wolkenVorn: 0.45, wolkenVollAb: 4, wolkenDuenn: 0.15, // wolkenVorn: vorne etwas weiter draußen, sie ragen sonst ins Bild. Unter 4 Feldern Halbmesser werden die Sturmwolken durchsichtig, bis auf 15 %
  // auf: Die Kamera geht zurück, wenn du oder jemand in der Nähe riesig ist. tiefer: Riesen stehen weiter unten im Bild, damit Kopf und Zahl Platz haben.
  // Kampfplatz am Ende: Ab platzAb Feldern vorher schwenkt die Kamera auf ihn und zeigt ihn ganz. platzLuft = Rand oben und unten zusammen, platzHoch = davon mehr oben für die Köpfe
  kamera: { weich: 0.14, rand: 2.4, ruck: 5, auf: 0.24, aufWeich: 0.035, nah: 8, tiefer: 0.85, platzAb: 4, platzLuft: 2.4, platzHoch: 0.55 },
  hoechstensTeilchen: 110,
  zeichner: { ecken: 9000, blatt: 1024, schrift: 64, schichten: 64 }, // js/ansicht/matchgl.js: Ecken je Schub, Kantenlänge der Sammelbilder, Schriftgröße darin, Tiefenschichten (jedes Modell bekommt eine eigene)
  dauer: { zahlMs: 800, blitzMs: 130, angriffMs: 340, hinweisMs: 1500, endeNachMs: 1500, zerfallMs: 520, erledigtMs: 130, knallMs: 560, anlaufMs: 550 }, // anlauf = je Zahl beim Weiterspielen nach der Pause
  farben: {
    kontur: '#3a2314', strich: '#1a0d06', du: '#25e0a0', visier: '#ff3b30', schatten: 'rgba(92, 48, 18, .28)', leer: 'rgba(40, 22, 12, .45)', schrift: '#ffffff',
    zielen: 'rgba(255, 255, 255, .34)', zielenRand: 'rgba(255, 255, 255, .75)', spezial: 'rgba(255, 214, 80, .38)', spezialRand: 'rgba(255, 226, 120, .9)',
    sturm: 'rgba(190, 112, 58, .50)', sturmRand: 'rgba(122, 62, 28, .55)', fetzen: 'rgba(255, 222, 170, .55)', gefahr: '#ff4a3d', schaden: '#ff6a55', schadenDu: '#ffffff', manna: '#ffe27a',
    mannaZiel: 'rgba(255, 243, 196, .95)', staub: '#f3d3a0', wasser: ['#bff0ff', '#5ad0fa', '#ffffff'], holz: ['#c98a4a', '#a8683f', '#ffe9c4'], funke: ['#fff3b8', '#ffd23f'],
    konfetti: ['#ffd23f', '#e0322f', '#2fae6b', '#6bb6ff', '#ffffff'], grund: '#e2ac6b',
  },
};
// Bedienung in Pixeln (Vorschlag Claude)
export const MATCH_BEDIENUNG = { ruhe: 7, voll: 34, radius: 48, zielenAb: 16, merkenMs: 320, linksAnteil: 0.46, spezialGross: 40,
  ruheRate: 11, eilRate: 150, sprung: 0.45 }; // Zielen glätten: Tempo bei ruhigem Daumen, Zuschlag je Bogenmaß Abweichung, ab hier sofort
