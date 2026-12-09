// TEXTE: Sprechende Charaktere (ab 0.73.0, Wunsch Lukas 09.12.2026).
// Die eigentlichen Sprüche schreibt die KI (Server). Hier stehen: Schalter, Ersatz-Sprüche (wenn die KI nicht antwortet,
// das Tageslimit erreicht ist oder offline) und die Beschreibungen der Ereignisse, die an die KI gehen (nicht sichtbar).
// Ersatz-Sprüche: Vorschlag Claude. Platzhalter {ministry} {stufe} {karte} {level} ersetzt das Spiel.

export const TEXTE_GESPRAECH = {
  gespraech: {
    schalter: 'Sprechende Charaktere',
    schalterHinweis: 'Nur eingeloggt. Für die Sprüche gehen nur Spieldaten an eine KI, kein Name und kein Konto.',

    ersatz: {
      bonus: ['Stufe {stufe} bei {ministry}! Wir brauchen mehr Klappstühle.', '{ministry} läuft. Wer kocht den Kaffee?', 'Bonus! Das schreib ich in den Gemeindebrief.'],
      level: ['{karte} auf Level {level}. Fast schon prominent.', 'Level {level}! {karte} bekommt einen eigenen Stuhl in der ersten Reihe.'],
      auto: ['{ministry} läuft jetzt von allein. Endlich Kaffeepause.', 'AUTO bei {ministry}? Dann hol ich den Butterkuchen.'],
      tempo: ['Schneller! Der Posaunenchor kommt kaum hinterher.', 'Tempo! Halt die Liederzettel fest.'],
      vernachlaessigt: ['{ministry} auf Stufe {stufe}? Da steht noch ein leerer Stuhlkreis.', 'Hat jemand an {ministry} gedacht?'],
      prestigeNah: ['Gleich geht es von vorn los. Ich pack schon mal die Thermoskannen.', 'Bald Prestige! Wer räumt die Stühle auf?'],
      plaudern: ['Wer hat schon wieder den letzten Butterkuchen genommen?', 'Der Beamer flackert. Wie jeden Sonntag.', 'Noch drei Nudelsalate fürs Gemeindefest, dann reicht es.'],
      truhe: ['Was für eine Karte! Das gibt Applaus im Stuhlkreis.', 'Die hat ja einen Glanz! Schnell ins Album damit.'],
      prestige: ['Neuer Durchlauf, neue Klappstühle. Auf geht’s!', 'Alles auf Anfang. Ich hab die Thermoskannen schon gespült.'],
      rueckkehr: ['Da bist du ja wieder! Der Kaffee ist noch warm.', 'Willkommen zurück! Wir haben fleißig weitergemacht.'],
      wunder: ['Hast du das gesehen? Die Uhr ist einfach weitergesprungen.', 'Zack, und schon ist die Predigt vorbei!'],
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
