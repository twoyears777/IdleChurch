// INHALT: Einstieg für neue Spieler (ab 1.35.0, Wunsch Lukas 31.12.2026: „wir haben keine ahnung wie neue spieler abgeholt
// werden“). Geführter erster Durchlauf (Schalter 'einstieg') + anonyme Zähler, wie weit neue Spieler kommen.
// Nur Werte – Texte: TEXTE.einstieg (js/inhalte/texte/einstieg.js), Logik: js/logik/einstieg.js.
export const EINSTIEG = {
  // Reihenfolge der Schritte der Anleitung. Jeder Schritt ist geschafft, sobald der Spielstand es zeigt
  // (wer vorspringt, überspringt Schritte). 'ziel' ist nur ein Hinweis, den man wegtippt.
  schritte: ['muenze', 'stufe', 'bauen', 'auto', 'quest', 'ziel'],
  stufeZiel: 5, // Schritt 'stufe': erstes Ministry bis zu dieser Stufe (Vorschlag Claude)
  questsAb: 'quest', // die Quests oben erscheinen erst ab diesem Schritt (vorher verwirren sie, Vorschlag Claude)
  // Zähler auf dem Server (Tabelle idlechurch_einstieg, je Gerät jede Art höchstens 1×, nur bei „Nutzungsdaten teilen“):
  //  neu = neuer Spielstand angelegt, muenze/stufe/bauen/auto/quest = Schritt geschafft, fertig = Anleitung durch,
  //  tag2/tag7 = an einem späteren Tag (≥ 1 bzw. ≥ 7 Tage nach dem Start) wieder gespielt, prestige = erstes Prestige
  arten: ['neu', 'muenze', 'stufe', 'bauen', 'auto', 'quest', 'fertig', 'tag2', 'tag7', 'prestige'],
  tage: { tag2: 1, tag7: 7 },
  offenMax: 20, // so viele noch nicht gesendete Zählungen werden gemerkt (offline)
};
