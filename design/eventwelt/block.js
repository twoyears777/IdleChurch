// DESIGN: Event-Welt „block“ (Dirt-Kirche, Bilder-Ordner assets/events/block/), Teil von design/eventwelt.js → EVENT_WELT.
// Format der Felder: Kommentare in design/eventwelt/weihnachten.js. ab 0.90.0 (Wunsch Lukas: Welt aus Klötzchen, „mehr
// Landschaft … je mehr es zu entdecken gibt, umso besser“): alle Bilder per Skript (werkzeuge/block/bauen.py), Sprites aus
// zwei Bildern. Bewegungen: blaettern = schnell (Feuer, Bienen, Wasserfall), wechseln = gemächlich (Tiere, Wasser),
// laufen = Figur/Tier geht hin und her, ziehen = Wolke treibt. Breiten aus block-masse.js (ab 0.90.0), Plätze Vorschlag
// Claude, geprüft per Rechteck-Prüfung bei 360/390/440 px (Weg, Gebäude, Schilder, Knöpfe, untereinander).
import MASSE from './block-masse.js'; // ab 0.90.0: Breite je Bild = Texel (1 Texel = 1 px), erzeugt von werkzeuge/block/bauen.py

const B = (verz) => ({ art: 'blaettern', verz });
const W = (verz) => ({ art: 'wechseln', verz });
const L = (verz) => ({ art: 'laufen', verz });
const Z = (verz) => ({ art: 'ziehen', verz });
// Breite jedes Bilds aus block-masse.js (Name ohne „block-“ und „.webp“) – so ist jedes Texel genau 1 px groß
const mitBreite = (liste) => liste.map((k) => ({ ...k, breite: MASSE[k.bild.slice(6, -5)] }));

export default {
  teile: [],
  knopf: true, // eigener Event-Knopf (assets/events/block/ui/event.webp)
  knopfErsatz: '🧱',
  lichter: false, // keine Lichterketten an den Gebäuden
  // Weg aus Blöcken (design/gebaeude.js → wegBloeckeSvg): 3 Blöcke à 16 px breit (= 48 px, sonst 52), ein Block = ein Block der
  // Kies-Textur, Kante 3 px
  wegBloecke: { kachel: 16, bloecke: 3, rand: 3, schatten: 5 },
  // Eigene Event-Musik (Wunsch Lukas, „vielleicht“): Datei nach musik/ legen und hier eintragen, z. B. ['musik/dirt-1.mp3'].
  // null = normale Musik (js/system/klang.js → klangEinrichten).
  musik: null,
  deko: mitBreite([
    // ganz oben (unter den Quests): Wolken ziehen, Fichten-Wäldchen links, Birke
    { bild: 'block-wolke.webp', block: 5, dy: -140, seite: 'rechts', rand: 20, anim: Z(0) },
    { bild: 'block-wolke.webp', block: 5, dy: -138, seite: 'links', rand: 4, anim: Z(-14) },
    { bild: 'block-fichte.webp', block: 5, dy: -90, seite: 'rechts', rand: 6 },
    { bild: 'block-fichte.webp', block: 5, dy: -72, seite: 'links', rand: 8 },
    { bild: 'block-birke.webp', block: 5, dy: -100, seite: 'links', rand: 70 },
    { bild: 'block-passant1.webp', block: 5, dy: 30, seite: 'links', rand: 20, anim: L(-1) },
    // Block 5 (Werkbank-Kreis rechts): links Kürbis- und Melonenfeld mit Huhn und Kürbislaterne
    { bild: 'block-huhn.webp', block: 5, dy: 92, seite: 'links', rand: 14, anim: W(-0.4) },
    { bild: 'block-laterne.webp', block: 5, dy: 100, seite: 'links', rand: 66, anim: B(-0.2) },
    { bild: 'block-kuerbisfeld.webp', block: 5, dy: 146, seite: 'links', rand: 4 },
    { bild: 'block-fackel.webp', block: 5, dy: 120, seite: 'rechts', rand: 14, anim: B(-0.1) },
    // Block 4 (Klötzchen-Café links): rechts der Teich mit Angler, Blumen am Ufer
    { bild: 'block-blumen.webp', block: 4, dy: 78, seite: 'rechts', rand: 96, anim: W(-0.8) },
    { bild: 'block-gras.webp', block: 4, dy: 84, seite: 'rechts', rand: 20, anim: W(-0.3) },
    { bild: 'block-teich.webp', block: 4, dy: 112, seite: 'rechts', rand: 4, anim: W(0) },
    { bild: 'block-fackel.webp', block: 4, dy: 110, seite: 'links', rand: 6, anim: B(-0.3) },
    // Block 3 (Bibel-Bibliothek rechts): links Weizenfeld mit Farmer und Huhn
    { bild: 'block-farmer.webp', block: 3, dy: 76, seite: 'links', rand: 24, anim: W(-0.6) },
    { bild: 'block-huhn.webp', block: 3, dy: 96, seite: 'links', rand: 78, anim: W(-1.1) },
    { bild: 'block-weizenfeld.webp', block: 3, dy: 140, seite: 'links', rand: 6, anim: W(-0.2) },
    { bild: 'block-fackel.webp', block: 3, dy: 120, seite: 'rechts', rand: 14, anim: B(-0.25) },
    // Block 2 (Baumeister-Camp links): rechts Bruchstein-Hügel mit Erzen und Höhle, davor schläft ein Fuchs
    { bild: 'block-fuchs.webp', block: 2, dy: 74, seite: 'rechts', rand: 70, anim: W(-0.5) },
    { bild: 'block-pilze.webp', block: 2, dy: 92, seite: 'rechts', rand: 14 },
    { bild: 'block-huegel.webp', block: 2, dy: 132, seite: 'rechts', rand: 4 },
    { bild: 'block-fackel.webp', block: 2, dy: 110, seite: 'links', rand: 6, anim: B(-0.15) },
    // Block 1 (Pixel-Band rechts): links Eiche (wer guckt da?), Schaf, Busch
    { bild: 'block-guckbaum.webp', block: 1, dy: 74, seite: 'links', rand: 4, anim: W(-1.3) },
    { bild: 'block-schaf.webp', block: 1, dy: 150, seite: 'links', rand: 80, anim: W(-0.9) },
    { bild: 'block-fackel.webp', block: 1, dy: 120, seite: 'rechts', rand: 14, anim: B(-0.05) },
    // Block 0 (Block-Gottesdienst links): rechts Lagerfeuer mit Kiste und Bienenkorb
    { bild: 'block-bienenkorb.webp', block: 0, dy: 76, seite: 'rechts', rand: 12, anim: B(-0.2) },
    { bild: 'block-springer.webp', block: 0, dy: 70, seite: 'rechts', rand: 102, anim: B(-0.35) },
    { bild: 'block-lagerfeuer.webp', block: 0, dy: 128, seite: 'rechts', rand: 64, anim: B(-0.45) },
    { bild: 'block-kiste.webp', block: 0, dy: 140, seite: 'rechts', rand: 12, anim: W(-0.7) },
    // unter dem ersten Ministry: Wasserfall, Minenschacht, Weide mit Kühen, Boot, Wald und kleine Funde
    { bild: 'block-wasserfall.webp', block: 0, dy: 285, seite: 'links', rand: 6, anim: B(-0.1) },
    { bild: 'block-mine.webp', block: 0, dy: 290, seite: 'rechts', rand: 6 },
    { bild: 'block-passant3.webp', block: 0, dy: 390, seite: 'links', rand: 6, anim: L(-3) },
    { bild: 'block-kuh.webp', block: 0, dy: 392, seite: 'rechts', rand: 30, anim: L(-5) },
    { bild: 'block-schaf.webp', block: 0, dy: 338, seite: 'rechts', rand: 110, anim: W(-0.4) },
    { bild: 'block-zaun.webp', block: 0, dy: 448, seite: 'rechts', rand: 6 },
    { bild: 'block-schwein.webp', block: 0, dy: 462, seite: 'links', rand: 6, anim: L(-7) },
    { bild: 'block-schild.webp', block: 0, dy: 505, seite: 'links', rand: 96 },
    { bild: 'block-boot.webp', block: 0, dy: 545, seite: 'links', rand: 14, anim: W(-0.6) },
    { bild: 'block-eiche.webp', block: 0, dy: 510, seite: 'rechts', rand: 6 },
    { bild: 'block-passant2.webp', block: 0, dy: 600, seite: 'links', rand: 20, anim: L(-9) },
    { bild: 'block-birke.webp', block: 0, dy: 620, seite: 'rechts', rand: 80 },
    { bild: 'block-blumen.webp', block: 0, dy: 690, seite: 'rechts', rand: 14, anim: W(-1.2) },
    { bild: 'block-huhn.webp', block: 0, dy: 650, seite: 'links', rand: 120, anim: W(-0.2) },
    // zusätzliche Kleinigkeiten in den Lücken (Gras, Blumen, Büsche, Pilze, Tiere)
    { bild: 'block-busch.webp', block: 5, dy: -70, seite: 'rechts', rand: 70 },
    { bild: 'block-gras.webp', block: 5, dy: 60, seite: 'links', rand: 100, anim: W(-0.7) },
    { bild: 'block-blumen.webp', block: 5, dy: 230, seite: 'rechts', rand: 8, anim: W(-0.1) },
    { bild: 'block-gras.webp', block: 4, dy: 196, seite: 'rechts', rand: 100, anim: W(-1.4) },
    { bild: 'block-blumen.webp', block: 3, dy: 196, seite: 'links', rand: 100, anim: W(-0.5) },
    { bild: 'block-huhn.webp', block: 1, dy: 96, seite: 'links', rand: 90, anim: W(-1.6) },
    { bild: 'block-blumen.webp', block: 1, dy: 230, seite: 'rechts', rand: 8, anim: W(-0.6) },
    { bild: 'block-pilze.webp', block: 0, dy: 196, seite: 'rechts', rand: 110 },
    { bild: 'block-laterne.webp', block: 0, dy: 250, seite: 'rechts', rand: 150, anim: B(-0.6) },
    { bild: 'block-fichte.webp', block: 0, dy: 560, seite: 'links', rand: 110 },
    { bild: 'block-huhn.webp', block: 0, dy: 420, seite: 'links', rand: 104, anim: W(-0.8) },
    { bild: 'block-grasstufe.webp', block: 0, dy: 686, seite: 'links', rand: 4 },
    { bild: 'block-fackel.webp', block: 0, dy: 300, seite: 'rechts', rand: 100, anim: B(-0.5) },
  ]),
  startMitte: 127,
  // fallende Pixel-Würfel statt Schnee (gleiche Mechanik), in den Farben der Wollblöcke
  schneeflocken: 18,
  flocke: { dauerSek: [10, 18], groesse: [4, 7], wehen: [-20, 20], farben: ['#d4453a', '#f2c230', '#3a6fd8', '#4fae3c', '#8e4fc9', '#ee8a2e'] },
};
