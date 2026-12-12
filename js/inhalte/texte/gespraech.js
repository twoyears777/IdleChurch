// TEXTE: Sprechende Charaktere (ab 0.73.0, Wunsch Lukas 09.12.2026).
// Die eigentlichen Sprüche schreibt die KI (Server). Hier stehen: Schalter, Ersatz-Sprüche (wenn die KI nicht antwortet,
// das Tageslimit erreicht ist oder offline) und die Beschreibungen der Ereignisse, die an die KI gehen (nicht sichtbar).
// Ersatz-Sprüche: Vorschlag Claude. Platzhalter {ministry} {stufe} {karte} {level} ersetzt das Spiel.

export const TEXTE_GESPRAECH = {
  gespraech: {
    schalter: 'Sprechende Charaktere',
    schalterHinweis: 'Nur eingeloggt. Für die Sprüche gehen nur Spieldaten an eine KI, kein Name und kein Konto.',

    // ab 0.98.0 entschlackt (Wunsch Lukas 12.12.2026): weniger Klischees, passt zu jeder Figur (Vorschlag Claude)
    ersatz: {
      bonus: ['{ministry} auf Stufe {stufe}! Das läuft richtig gut.', 'Stufe {stufe}! Hast du das gesehen?', 'Schau mal, {ministry}: doppelt so viele Spenden.'],
      level: ['{karte} ist jetzt Level {level}. Stark!', 'Level {level} für {karte}. Das merkt man.'],
      auto: ['{ministry} läuft jetzt von allein. Sehr praktisch.', 'AUTO für {ministry}! Eine Sorge weniger.'],
      tempo: ['Huch, alles geht auf einmal so schnell!', 'Tempo! Kommt alle mit?'],
      vernachlaessigt: ['{ministry} ist erst auf Stufe {stufe}. Schau da mal vorbei.', 'Hat jemand an {ministry} gedacht?'],
      prestigeNah: ['Bald geht es von vorn los – mit Belohnung.', 'Nur noch ein paar Stufen bis zum Neustart.'],
      plaudern: ['Ganz schön was los heute auf dem Marktplatz.', 'Weißt du noch, wie klein hier alles angefangen hat?', 'Schön, dass so viele mithelfen.'],
      truhe: ['Was für eine Karte! Die ist selten.', 'Wow, die glänzt ja richtig!'],
      prestige: ['Neuer Anfang! Diesmal geht es schneller.', 'Alles auf Anfang. Wir sind dabei.'],
      rueckkehr: ['Da bist du ja wieder!', 'Willkommen zurück! Hier ist einiges passiert.'],
      wunder: ['Hast du das gesehen? Die Zeit ist einfach weitergesprungen.', 'Zack – und alles ist ein gutes Stück weiter.'],
    },

    // Beschreibungen für die KI (nicht sichtbar): Ereignisse und große Momente
    ereignis: {
      bonus: (ministry, stufe) => `${ministry} hat Bonus-Stufe ${stufe} erreicht`,
      level: (karte, level) => `Karte ${karte} auf Level ${level} verbessert`,
      auto: (ministry) => `AUTO für ${ministry} gekauft`,
      tempo: 'Tempo-Knopf gedrückt',
      truhe: (karte, seltenheit) => `Truhe geöffnet: ${karte} (${seltenheit})`,
      prestige: (nr) => `Prestige Nr. ${nr} gemacht`,
      rueckkehr: (stunden) => `nach ${stunden} Stunden zurück ins Spiel gekommen`,
      wunder: (minuten) => `Jesus hat die Zeit um ${minuten} Minuten vorgespult`,
    },
    anlass: {
      truhe: (karte, seltenheit) => `Der Spieler hat gerade die Karte ${karte} (${seltenheit}) aus einer Truhe gezogen`,
      prestige: (nr) => `Der Spieler hat gerade sein ${nr}. Prestige gemacht und startet einen neuen Durchlauf`,
      rueckkehr: (stunden) => `Der Spieler kommt nach ${stunden} Stunden Pause zurück ins Spiel`,
      wunder: (minuten) => `Jesus hat gerade die Zeit um ${minuten} Minuten vorgespult, alle Ministries haben weitergearbeitet`,
    },
  },
};
