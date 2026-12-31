// TEXTE: Einstieg für neue Spieler (ab 1.35.0, Wunsch Lukas 31.12.2026). Alle Texte Vorschlag Claude – Lukas kann sie ändern.
// erstes = Name des Ministrys auf Platz 1, zweites = auf Platz 2
export const TEXTE_EINSTIEG = {
  einstieg: {
    schritte: {
      muenze: (erstes) => `Hi! Dein erstes Ministry „${erstes}“ sammelt Spenden. Tipp auf die Münze, um sie einzusammeln!`,
      stufe: (erstes) => `Super! Mit „+1“ baust du „${erstes}“ aus – jede Stufe bringt mehr Spenden. Schaff Stufe 5!`,
      bauen: (erstes, zweites) => `Spar ein paar Spenden und bau dein zweites Ministry: „${zweites}“!`,
      auto: (erstes) => `Keine Lust mehr zu tippen? Kauf „AUTO“ – dann sammelt „${erstes}“ von selbst, sogar wenn das Handy aus ist.`,
      quest: () => 'Oben stehen jetzt deine Aufgaben. Bau fleißig weiter aus! Ist eine geschafft, tipp drauf – dann gibt’s eine Truhe mit Karten und Segen.',
      ziel: () => 'Dein großes Ziel: alle 7 Ministries bauen. Dann kommt das Prestige – du fängst neu an, aber stärker. Karten und Charaktere behältst du!',
    },
    knopfZiel: 'Los geht’s!',
    label: 'Tipp', // nur für Vorlese-Hilfen
  },
};
