// DESIGN: Deko in der Spielwelt (ab 0.9.0-10). Startet leer – die Welt ist erst nur Wiese + Weg.
// Neues Asset einsetzen:
//   1. Bild (WebP oder PNG mit Transparenz) nach assets/deko/ legen, z. B. assets/deko/baum-rund.webp
//   2. Hier eine Zeile eintragen:
//      bild  = Dateiname in assets/deko/
//      seite = 'links' oder 'rechts' (von welchem Bildschirmrand aus gemessen wird)
//      rand  = Abstand zu diesem Rand in px
//      oben  = Abstand vom oberen Rand der Spielwelt in px (Welt ist bei 7 Plätzen ca. 2.900 px hoch)
//      breite = wie breit das Bild angezeigt wird, in px (Höhe ergibt sich aus dem Bild)
//   3. npm run dateien
// Beispiel: { bild: 'baum-rund.webp', seite: 'links', rand: 6, oben: 420, breite: 90 },
// ab 0.28.0: zwei Bäume und eine Blumengruppe raus, wo jetzt Kind, Fahrräder und Schild stehen (nicht wimmelig)
// Ab 0.13.0-2: drei Bäume im Cartoon-Stil (ein Canva-Bogen), vereinzelt am Rand, abwechselnd links/rechts.
// Ab 0.20.0 (Ministries enger, Wunsch Lukas): die Werte für „oben“ gelten für eine Welt dieser Höhe (7 Plätze à 270 px).
// js/ansicht/welt.js staucht sie auf die tatsächliche Höhe, damit die Deko zwischen den Ministries bleibt.
export const DEKO_WELTHOEHE = 2265;
export const DEKO = [
  { bild: 'baum-2.webp', seite: 'links', rand: -14, oben: 60, breite: 90 },
  { bild: 'baum-1.webp', seite: 'rechts', rand: -8, oben: 150, breite: 70 }, // ab 0.28.0 oben unter den Knöpfen (vorher 380, berührte das Gebäude)
  { bild: 'baum-3.webp', seite: 'links', rand: 66, oben: 1315, breite: 34 }, // ab 0.28.0 neben dem Schaukasten (vorher 1570, berührte Knöpfe)
  { bild: 'baum-2.webp', seite: 'rechts', rand: -16, oben: 1990, breite: 90 },
  // Ab 0.13.0-3: kleine bunte Blumengruppen (ein Canva-Bogen), locker zwischen den Bäumen verteilt.
  // ab 0.28.0: rosa Gruppe rechts oben und blau-lila rechts Mitte entfernt (dort stehen Häuschen und Hochbeet)
  { bild: 'blumen-1.webp', seite: 'links', rand: 90, oben: 112, breite: 32 }, // ab 0.28.0 über dem ersten Gebäude (vorher berührt)
  { bild: 'blumen-2.webp', seite: 'links', rand: 14, oben: 690, breite: 34 },
  { bild: 'blumen-4.webp', seite: 'links', rand: 20, oben: 1268, breite: 30 }, // ab 0.28.0 tiefer (Schild darüber)
  { bild: 'blumen-1.webp', seite: 'links', rand: 12, oben: 1680, breite: 34 },
  { bild: 'blumen-3.webp', seite: 'rechts', rand: 70, oben: 2095, breite: 30 },
  { bild: 'blumen-2.webp', seite: 'links', rand: 40, oben: 2193, breite: 32 },
  // ab 0.28.0 (Wunsch Lukas: „mehr Assets zwischen den Ministrys … Häuser, Personen, teilweise animiert“; Plätze Vorschlag
  // Claude): je eine Szene in den freien Randflächen gegenüber den Gebäuden (Canva, Export-Design Seiten 82–84).
  // anim = kleine Bewegung, die design/elemente.css („0.28.0 Deko-Leben“) zeichnet: x/y = Stelle im Bild (Anteile).
  // ab 0.32.0 (Trades): trade = diese Figur bietet ab und zu einen Tausch an (von = Anbieter aus js/inhalte/trades.js,
  // x = Stelle der Sprechblase über dem Bild als Anteil der Breite); js/ansicht/trade.js zeichnet Blase und Fenster.
  { bild: 'haus.webp', seite: 'rechts', rand: 4, oben: 292, breite: 78, anim: { art: 'rauch', x: 0.69, y: 0.05 } },
  { bild: 'bank.webp', seite: 'links', rand: 6, oben: 440, breite: 70, anim: { art: 'taube', x: 1.02, y: 1 }, trade: { von: 'opa', x: 0.45 } },
  { bild: 'hochbeet.webp', seite: 'rechts', rand: 2, oben: 655, breite: 78, anim: { art: 'giessen', x: 0.42, y: 0.49 } },
  { bild: 'kind.webp', seite: 'links', rand: 22, oben: 926, breite: 32, anim: { art: 'drachen', x: 0.86, y: 0.05 }, trade: { von: 'kind', x: 0.5 } },
  { bild: 'fahrraeder.webp', seite: 'rechts', rand: 4, oben: 1150, breite: 72 },
  { bild: 'schaukasten.webp', seite: 'links', rand: 18, oben: 1330, breite: 42 },
];

// ab 0.33.0 (Event-Landschaft, Wunsch Lukas „auch animiert“): Bewegungs-Arten, die das ganze Bild bewegen statt einer
// Stelle darin (Aussehen in design/elemente.css, Block „0.33.0 Event-Landschaft“): wackeln = Schneemann wiegt sich,
// schwingen = Tanne wiegt sich im Wind, rutschen = Schlitten rutscht ab und zu ein Stück. Punkt-Arten wie rauch/flackern
// brauchen x/y (Stelle im Bild). verz = Versatz in Sekunden (anim.verz), damit nicht alles gleichzeitig läuft.
export const DEKO_GANZ = ['wackeln', 'schwingen', 'rutschen', 'pulsieren', 'blinken', 'gleiten', 'blaettern', 'laufen', 'wechseln', 'ziehen', 'baumeln', 'rollen', 'schwimmen', 'schweben']; // ab 1.11.0 Atlantis: schwimmen (Fische/Schildkröte wenden), schweben (Qualle) // ab 1.10.0 Goldrausch: rollen (Steppenläufer, CSS in design/event-goldrausch.css) // ab 1.5.0 Dschungel: baumeln (Affe/Faultier/Lianen pendeln vom Aufhängepunkt oben) // ab 0.90.0 Dirt-Kirche: wechseln (Sprite, langsam), ziehen (Wolken treiben); ab 0.83.0 Kritzel: blaettern (Sprite aus 2 Zeichnungen), laufen (dazu hin und her); ab 0.51.0 Rave: pulsieren (Bass), blinken (Neon); ab 0.65.0 Eisdisco: gleiten (Eisläufer)
