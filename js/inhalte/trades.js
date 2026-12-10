// INHALT: Trades (ab 0.32.0, Wunsch Lukas): Der Opa auf der Bank oder das Kind mit dem Drachen bieten ab und zu einen
// kleinen Tausch an (Sprechblase „joo sollen wir traden, bro?“). Nur Werte, keine Logik (js/logik/trades.js).
// Texte in texte.js → trades, Aussehen in design/elemente.css („0.32.0 Trades“).
// Geklärt mit Lukas: kleine Trades; der Gegenwert richtet sich immer nach dem Wert dessen, was man eintauscht;
// höchstens 3 Karten je Seite; ein Angebot steht 2 Minuten und verfällt dann; nur gewöhnliche und seltene Karten.
export const TRADES = {
  // Abstand zwischen zwei Angeboten: zufällig 8–12 min, gezählt nur bei laufender App (Wunsch Lukas „alle 10 Minuten
  // roundabout“, Spanne Vorschlag Claude). Das erste Angebot kommt frühestens nach dem Abstand, nicht sofort beim Start.
  abstandMinSek: 480,
  abstandMaxSek: 720,
  stehSek: 120, // so lange steht ein Angebot, dann verfällt es (geklärt mit Lukas: 2 min)
  anbieter: ['opa', 'kind'], // wer anbieten kann (zufällig, nur wer gerade in der Welt steht)
  // Arten mit Gewicht (Wahrscheinlichkeit = Gewicht / Summe der möglichen Arten) – Vorschlag Claude
  arten: { karteGegenKarte: 3, karteGegenSpenden: 2, karteGegenSegen: 2, segenGegenKarte: 2, segenGegenSpenden: 1 },
  maxKarten: 5, // höchstens so viele Karten je Seite (0.32.0: 3, geklärt mit Lukas; 0.89.0: 5, Plan Claude, Go Lukas „Trades zu weak“)
  // Wert einer Karte in Segen je Seltenheit (nur diese Seltenheiten kommen in Trades vor, Vorschlag Claude, bestätigt Lukas).
  // Abgeleitet aus den Preisen im Shop (Vorschlag Claude): gewöhnlich = Eisentruhe 30 Segen / 10 Karten = 3 Segen
  // (die Holztruhe ist mit 2 Segen je Zufallskarte billiger, eine Wunschkarte darf nicht billiger sein),
  // selten = Karten-Shop 30 Segen je Karte (js/inhalte/kartenshop.js).
  kartenwert: { gewoehnlich: 3, selten: 30 },
  // 0.89.0 (Wunsch Lukas 10.12.2026 „Trades sind echt weak“, Plan Claude, Go Lukas): Abgeben und Kaufen gleich teuer (80 %).
  // Kein Gewinn-Kreislauf: Kaufpreis wird aufgerundet, Abgabe abgerundet. Wunschkarten damit günstiger als im Shop.
  abgabeAnteil: 0.8, // Karte gegen Segen bringt 80 % ihres Werts (0.32.0: 50 %)
  kaufAnteil: 0.8, // Segen gegen Karte kostet 80 % ihres Werts (0.32.0: 100 %)
  spendenAnteil: 1.5, // Karte gegen Spenden bringt 150 % ihres Werts (0.32.0: 50 %; Spenden lassen sich nicht zurücktauschen)
  // Karte gegen Karte nur innerhalb derselben Seltenheit; man bekommt höchstens so viel Kartenwert, wie man abgibt
  // (Einsatzwert × tauschAnteil), und mit tauschWenigerChance eine Karte weniger als man abgibt – Vorschlag Claude
  tauschAnteil: 1,
  tauschWenigerChance: 0, // 0.89.0: kein Abzug mehr (0.32.0: 50 % Chance auf eine Karte weniger)
  // 0.89.0: bekommene Karte bevorzugt eine, die kurz vor dem nächsten Level steht (Gewicht 1 + naheGewicht × Fortschritt)
  naheGewicht: 4,
  // Segen ↔ Spenden: 1 Segen entspricht so vielen Sekunden des aktuellen Spenden-Ertrags aller gebauten Ministries
  // (wie spendenMinuten bei Truhen/Quest-Truhen). Vorschlag Claude: 30 s – die Holztruhe gibt für 10 Segen mit 30 %
  // Chance 10 min Ertrag (≈ 18 s je Segen, dazu 5 Karten), hier gibt es nur Spenden, daher etwas mehr.
  spendenSekProSegen: 60, // 0.89.0: 60 s (0.32.0: 30 s)
  segenGegenSpenden: { min: 10, max: 30 }, // so viel Segen verlangt ein Tausch Segen gegen Spenden (zufällig); 0.32.0: 3–10
};
