// INHALT: Freunde einladen (ab 1.19.0, Wunsch Lukas 21.12.2026). Fenster in den Einstellungen, Schalter 'werben'.
// Freund: Startbonus + eine zufällige epische Karte nach `prestiges` Prestiges. Werber: `segenJePrestige` je Prestige des
// Freundes, höchstens `prestiges` je Freund (= 300 Segen), beliebig viele Freunde. Zahlen von Lukas.
// Dieselben Zahlen stehen auf dem Server in werkzeuge/sql/supabase-1.19.0-werben.sql. Texte: TEXTE.werben. Logik: js/logik/werben.js.
export const WERBEN = {
  segenJePrestige: 30, // Werber, je Prestige des Freundes
  prestiges: 10, // so viele Prestiges je Freund zählen (Werber) bzw. bis zur epischen Karte (Freund)
  startbonus: 100, // Segen für den Freund, sobald der Werber eingetragen ist
  parameter: 'freund', // Link: ?von=teilen&freund=<Benutzername>
  freundeMax: 500, // so viele Zeilen zeigt das Fenster höchstens (Schutz vor kaputter Server-Antwort)
};
