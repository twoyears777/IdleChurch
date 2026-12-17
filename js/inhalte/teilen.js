// INHALT: Spiel teilen (ab 0.84.0, Wunsch Lukas 10.12.2026). Knopf in den Einstellungen, Schalter 'teilen'.
// Der geteilte Link trägt ?von=teilen – so zählt der Server (anonym, nur Anzahl je Tag), wie oft der Link geöffnet wird
// und wie oft daraus ein Konto entsteht. Texte: TEXTE.einstellungen.teilen*. Logik: js/logik/teilen.js.
export const TEILEN = {
  link: 'https://idlechurch.de/', // ab 1.8.0: neue Adresse (vorher https://twoyears777.github.io/IdleChurch/)
  kennzeichen: { name: 'von', wert: 'teilen' },
  arten: ['geteilt', 'kopiert', 'geoeffnet', 'konto'], // Zähler auf dem Server (idlechurch_teilen)
  offenMax: 20, // so viele noch nicht gesendete Zählungen werden gemerkt (offline)
};
