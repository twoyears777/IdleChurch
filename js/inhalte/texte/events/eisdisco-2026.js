// INHALT: Texte des Events „eisdisco-2026“ (ab 0.66.0 je Event eine Datei), Teil von TEXTE.events (js/inhalte/texte/event.js).
// Platzhalter in {…} setzt das Spiel aus den Zeiten des Events ein (js/ansicht/eventtexte.js), z. B. {endeTag} → „11.12.“.
// Ein wiederholtes Event (js/inhalte/events/*.js → vorlage) nimmt diese Texte, wenn es keine eigenen hat.
// Eisdisco (ab 0.65.0, Wunsch Lukas 08.12.2026: Mini-Event wie Rave Night): alle Texte Vorschlag Claude, bestätigt Lukas.
export default {
  titel: 'Eisdisco',
  abzeichen: 'Eisdisco {jahr}',
  knopf: 'Eisdisco',
  bald: { schild: '{startKurz} {startUhr}', titel: 'Eisdisco', text: 'Am {startWochentag}, {startTag} um {startUhr} Uhr öffnet die Eisdisco! 48 Stunden Schlittschuhe, Licht und Musik – sei dabei!', knopf: 'Bis dann!' },
  sterne: 'Glowsticks',
  ministries: {
    eisflaeche: 'Eisfläche', glitzershow: 'Glitzer-Lichtshow', aufwaermzelt: 'Aufwärm-Zelt',
    schlittschuhverleih: 'Schlittschuh-Verleih', punschbar: 'Punsch-Bar', eisaufsicht: 'Eis-Aufsicht',
  },
  leiste: { info: 'Event', rangliste: 'Rangliste' },
  countdown: { laeuft: (t) => `Noch ${t}`, bald: (t) => `Start in ${t}`, knopf: (t) => `noch ${t}` },
  zurueckSpiel: 'Zurück zum Spiel',
  quests: {
    titel: { stufen: 'Baue Ministries aus', spenden: 'Sammle Glowsticks', schlitten: 'Leere den Schlitten' },
    belohnung: 'Geschenk geöffnet!',
  },
  schlitten: 'Schlitten einsammeln',
  geschenk: { titel: 'Geschenk!', text: (n) => `+${n} Glowsticks`, ok: 'Danke!' },
  info: {
    titel: 'Eisdisco',
    absaetze: [
      'EISDISCO! 48 Stunden lang wird die Eisbahn zur Tanzfläche. Bau die Eisdisco auf und sammle Glowsticks!',
      'Ende: {ranglisteTag} {ranglisteUhr} | Belohnung nach Platzierung',
    ],
    belohnungenTitel: 'Belohnungen der Rangliste',
    platz: (von, bis) => (bis === null ? 'Alle Teilnehmer' : von === bis ? `Platz ${von}` : `Platz ${von}–${bis}`),
    segen: (n) => `${n} Segen`,
    ultra: (n) => (n === 1 ? '1 zufällige ultra seltene Karte' : `${n} zufällige ultra seltene Karten`), // ab 0.98.2 „zufällige“ (Wunsch Lukas)
    episch: (n) => (n === 1 ? '1 zufällige epische Karte' : `${n} zufällige epische Karten`), // ab 0.98.2 für Panel-Belohnungen
    je: (n) => `je ${n} Karten`,
    nurLogin: 'Für die Rangliste musst du eingeloggt sein.',
    endetIn: (tage, std) => (tage > 0 ? `Rangliste endet in ${tage} T ${std} Std` : `Rangliste endet in ${std} Std`),
    mal: (n) => `×${n}`,
    oder: (n) => `${n}×`,
    ende: 'Das Event endet am {endeTag} um {endeUhr} Uhr. Übrige Glowsticks verfallen. Die Belohnung kannst du bis {belohnungBisTag} abholen.',
  },
  rangliste: {
    titel: 'Event-Rangliste',
    sterne: 'Glowsticks',
    vorbei: 'Die Rangliste ist ausgewertet.',
  },
  belohnung: {
    titel: 'Deine Event-Belohnung',
    text: (platz) => `Du bist auf Platz ${platz} gelandet!`,
    abholen: 'Abholen',
    abgeholt: 'Event-Belohnung abgeholt!',
    fehler: 'Das hat nicht geklappt. Versuch es gleich noch einmal.',
  },
  geschenkeAusEvent: 'Geschenke aus der Eisdisco',
};
