// INHALT: die Plätze im Lauf, von unten (Platz 1) nach oben.
// Bei jedem Prestige werden so viele Ministries zufällig gezogen, wie hier Plätze stehen,
// und zufällig auf die Plätze verteilt. Kosten, Ertrag und Dauer hängen deshalb am Platz,
// nicht am Ministry. Nur Werte – zum Anpassen einfach die Zahlen ändern.
//   freischaltKosten     so viele Spenden kostet das Bauen (0 = von Anfang an da)
//   basisKosten          Preis der nächsten Stufe am Anfang
//   kostenFaktor         jede Stufe wird so viel teurer (1.07 = +7 %)
//   basisErtrag          Spenden pro Durchlauf und Stufe
//   durchlaufSek         Dauer eines Durchlaufs in Sekunden
//   automatisierenKosten Spenden fürs Automatisieren (braucht den Mitarbeiter)
// ab 0.20.0 (Wunsch Lukas): alle Start-Dauern ×1,1. Ein Ministry kann in seiner Datei `startDauerFaktor`
// (ersetzt diesen Faktor) und `startSpendenFaktor` (Spenden pro Durchlauf ×) setzen.
export const DAUER_FAKTOR = 1.1;
export const PLAETZE = [
  { freischaltKosten: 0, basisKosten: 4, kostenFaktor: 1.07, basisErtrag: 1, durchlaufSek: 2, automatisierenKosten: 500 },   // Platz 1
  { freischaltKosten: 63, basisKosten: 63, kostenFaktor: 1.123, basisErtrag: 12, durchlaufSek: 4, automatisierenKosten: 2300 },   // Platz 2
  { freischaltKosten: 2500, basisKosten: 2500, kostenFaktor: 1.147, basisErtrag: 160, durchlaufSek: 8, automatisierenKosten: 33000 },   // Platz 3
  { freischaltKosten: 250000, basisKosten: 250000, kostenFaktor: 1.14, basisErtrag: 2500, durchlaufSek: 15, automatisierenKosten: 1500000 },   // Platz 4
  { freischaltKosten: 3800000, basisKosten: 3800000, kostenFaktor: 1.133, basisErtrag: 46000, durchlaufSek: 29, automatisierenKosten: 32000000 },   // Platz 5
  { freischaltKosten: 88000000, basisKosten: 88000000, kostenFaktor: 1.127, basisErtrag: 930000, durchlaufSek: 52, automatisierenKosten: 880000000 },   // Platz 6
  { freischaltKosten: 3000000000, basisKosten: 3000000000, kostenFaktor: 1.12, basisErtrag: 20000000, durchlaufSek: 90, automatisierenKosten: 30000000000 },   // Platz 7
];
