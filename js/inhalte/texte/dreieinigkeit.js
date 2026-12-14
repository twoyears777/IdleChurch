// INHALT: Texte – Mini-Event „Die Dreieinigkeit“ (ab 1.0.0, Wunsch Lukas 14.12.2026). Teil von TEXTE (js/inhalte/texte.js).
// Vorschlag Claude (sachlich, ohne Witz über Gott – Design-Leitlinien); Lukas passt an.
const tageText = (ms) => {
  const std = Math.max(0, Math.floor(ms / 3600000));
  return std >= 48 ? `noch ${Math.floor(std / 24)} Tage` : std >= 1 ? `noch ${std} Std.` : 'nur noch kurz';
};

export const TEXTE_DREIEINIGKEIT = {
  dreieinigkeit: {
    truheTitel: 'Vervollständige die Dreieinigkeit', // an der Goldtruhe (Wunsch Lukas)
    truheText: 'Bis 31.12.: Profil-Hintergrund und Ladebildschirm',
    countdown: tageText,
    hat: (name) => `${name}: gefunden`,
    fehlt: 'Noch nicht gefunden',
    geschafftTitel: 'Die Dreieinigkeit ist vereint',
    geschafftText: 'Du hast den Profil-Hintergrund „Dreieinigkeit“ und einen besonderen Ladebildschirm erhalten. Den Hintergrund wählst du unter „Karte gestalten“, den Ladebildschirm in den Einstellungen.',
    geschafftKnopf: 'OK',
    ladebildSchalter: 'Ladebildschirm „Dreieinigkeit“',
    ladebildHinweis: 'Gilt ab dem nächsten Start',
  },
};
