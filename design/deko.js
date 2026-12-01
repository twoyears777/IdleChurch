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
// Ab 0.13.0-2: drei Bäume im Cartoon-Stil (ein Canva-Bogen), vereinzelt am Rand, abwechselnd links/rechts.
// Ab 0.20.0 (Ministries enger, Wunsch Lukas): die Werte für „oben“ gelten für eine Welt dieser Höhe (7 Plätze à 270 px).
// js/ansicht/welt.js staucht sie auf die tatsächliche Höhe, damit die Deko zwischen den Ministries bleibt.
export const DEKO_WELTHOEHE = 2265;
export const DEKO = [
  { bild: 'baum-2.webp', seite: 'links', rand: -14, oben: 60, breite: 90 },
  { bild: 'baum-1.webp', seite: 'rechts', rand: -8, oben: 380, breite: 70 },
  { bild: 'baum-3.webp', seite: 'links', rand: 8, oben: 520, breite: 34 },
  { bild: 'baum-1.webp', seite: 'links', rand: -20, oben: 1040, breite: 60 },
  { bild: 'baum-1.webp', seite: 'rechts', rand: -6, oben: 1310, breite: 70 },
  { bild: 'baum-3.webp', seite: 'links', rand: 10, oben: 1570, breite: 34 },
  { bild: 'baum-2.webp', seite: 'rechts', rand: -16, oben: 1990, breite: 90 },
  // Ab 0.13.0-3: kleine bunte Blumengruppen (ein Canva-Bogen), locker zwischen den Bäumen verteilt.
  { bild: 'blumen-1.webp', seite: 'links', rand: 92, oben: 172, breite: 32 },
  { bild: 'blumen-4.webp', seite: 'rechts', rand: 8, oben: 213, breite: 30 },
  { bild: 'blumen-2.webp', seite: 'links', rand: 14, oben: 690, breite: 34 },
  { bild: 'blumen-3.webp', seite: 'rechts', rand: 10, oben: 730, breite: 30 },
  { bild: 'blumen-5.webp', seite: 'rechts', rand: 6, oben: 970, breite: 32 },
  { bild: 'blumen-4.webp', seite: 'links', rand: 20, oben: 1234, breite: 30 },
  { bild: 'blumen-1.webp', seite: 'links', rand: 12, oben: 1680, breite: 34 },
  { bild: 'blumen-3.webp', seite: 'rechts', rand: 70, oben: 2095, breite: 30 },
  { bild: 'blumen-2.webp', seite: 'links', rand: 40, oben: 2193, breite: 32 },
];
