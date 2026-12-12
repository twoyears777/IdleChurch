// INHALT: Texte des Events „weihnachten-2026“ (ab 0.66.0 je Event eine Datei), Teil von TEXTE.events (js/inhalte/texte/event.js).
// Platzhalter in {…} setzt das Spiel aus den Zeiten des Events ein (js/ansicht/eventtexte.js), z. B. {endeTag} → „11.12.“.
// Ein wiederholtes Event (js/inhalte/events/*.js → vorlage) nimmt diese Texte, wenn es keine eigenen hat.
export default {
  titel: 'Stern über Bethlehem',
  abzeichen: 'Weihnachten {jahr}', // kleines Abzeichen auf den Karten von Josef, Hirte, Gabriel (dauerhaft)
  knopf: 'Weihnachts-Event', // Event-Knopf im normalen Spiel (Vorlese-Hilfe/Sprechblase)
  sterne: 'Sterne', // Name der Event-Währung
  ministries: {
    krippenspiel: 'Krippenspiel', christvesper: 'Christvesper', adventsbasar: 'Adventsbasar', sternsinger: 'Sternsinger',
    plaetzchenbacken: 'Plätzchenbacken', adventsfenster: 'Lebendiger Adventskalender', krippenausstellung: 'Krippenausstellung',
  },
  leiste: { kalender: 'Kalender', info: 'Event', rangliste: 'Rangliste' },
  zurueckSpiel: 'Zurück zum Spiel', // ab 0.24.1, Knopf oben links (Wahl Lukas)
  quests: {
    titel: { stufen: 'Baue Ministries aus', spenden: 'Sammle Sterne', schlitten: 'Leere den Schlitten', geschenke: 'Öffne Geschenke' },
    belohnung: 'Geschenk geöffnet!',
  },
  schlitten: 'Geschenke-Schlitten einsammeln',
  geschenk: { titel: 'Geschenk!', text: (sterne) => `+${sterne} Sterne`, ok: 'Danke!' },
  kalender: {
    titel: 'Adventskalender',
    nachholen: (preis) => `${preis}`,
    zuWenig: 'Nicht genug Sterne',
    sterne: (n) => `+${n} Sterne`,
    segen: (n) => `+${n} Segen`,
    karte: (name) => `Karte: ${name}`,
    fuersSpiel: 'Segen und Karten bekommst du im normalen Spiel.', // nur noch im Geschenk-Fenster eines Türchens
    geoeffnet: (n) => `Türchen ${n}`,
  },
  info: { // Eventseite: von Lukas freigegeben (01.12.2026)
    titel: 'Stern über Bethlehem',
    // Absatz 1 und 2 Formulierung Lukas (01.12.2026), Absatz 3 Vorschlag Claude, von Lukas bestätigt
    absaetze: [
      'EVENT! Unser Adventskalender wird ein eigenes Event! Sicher dir großartige Belohnungen!',
      'Ende: {ranglisteTag} {ranglisteUhr} | Belohnung nach Platzierung',
      'Während des Events stecken Josef, der Hirte und Engel Gabriel in allen Truhen – und im Shop gibt es die Weihnachts-Truhe.',
    ],
    belohnungenTitel: 'Belohnungen der Rangliste',
    platz: (von, bis) => (bis === null ? 'Alle Teilnehmer' : von === bis ? `Platz ${von}` : `Platz ${von}–${bis}`),
    segen: (n) => `${n} Segen`,
    ultra: (n) => (n === 1 ? '1 zufällige ultra seltene Karte' : `${n} zufällige ultra seltene Karten`), // ab 0.98.2 „zufällige“ (Wunsch Lukas)
    episch: (n) => (n === 1 ? '1 zufällige epische Karte' : `${n} zufällige epische Karten`), // ab 0.98.2 für Panel-Belohnungen
    je: (n) => `je ${n} Karten Josef, Hirte, Gabriel`,
    nurLogin: 'Für die Rangliste musst du eingeloggt sein.',
    // ab 0.24.1 (neue Eventseite) – Vorschlag Claude
    endetIn: (tage, std) => (tage > 0 ? `Rangliste endet in ${tage} T ${std} Std` : `Rangliste endet in ${std} Std`),
    mal: (n) => `×${n}`,
    oder: (n) => `${n}×`, // Zahl über der Gruppe der möglichen ultra seltenen Karten
    ende: 'Das Event endet am {endeTag} um {endeUhr} Uhr. Übrige Sterne verfallen. Die Belohnung kannst du bis {belohnungBisTag} abholen.', // Zusatz ab 0.35.2: Vorschlag Claude
  },
  rangliste: {
    titel: 'Event-Rangliste',
    sterne: 'Sterne',
    vorbei: 'Die Rangliste ist ausgewertet.',
  },
  belohnung: {
    titel: 'Deine Event-Belohnung',
    text: (platz) => `Du bist auf Platz ${platz} gelandet!`,
    abholen: 'Abholen',
    abgeholt: 'Event-Belohnung abgeholt!',
    fehler: 'Das hat nicht geklappt. Versuch es gleich noch einmal.',
  },
  geschenkeAusEvent: 'Geschenke aus dem Adventskalender',
};
