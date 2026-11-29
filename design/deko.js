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
export const DEKO = [
];
