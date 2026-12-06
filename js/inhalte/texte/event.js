// INHALT: Texte – Vögel und Events.
// Teil von TEXTE (js/inhalte/texte.js). Nur hier Texte ändern, nirgends sonst.

export const TEXTE_EVENT = {
  // Vogel-Update (ab 0.33.0, Wunsch Lukas): Sprechblase beim Antippen eines Vogels in der Spielwelt.
  // Arten fest (Lukas), Funfacts Vorschlag Claude (Lukas passt an), je höchstens ca. 90 Zeichen.
  voegel: {
    label: 'Vogel antippen', // nur für Vorlese-Hilfen (verrät die Art nicht)
    neu: 'NEU!',
    entdeckt: (n, gesamt) => `${n} von ${gesamt} Vogelarten entdeckt`, // steht nur beim ersten Antippen einer Art
    arten: {
      amsel: { name: 'Amsel', fakt: 'Singt oft schon vor Sonnenaufgang – in der Stadt manchmal sogar nachts unter Laternen.' },
      rotkehlchen: { name: 'Rotkehlchen', fakt: 'Sieht niedlich aus, verteidigt sein Revier aber sogar gegen das eigene Spiegelbild.' },
      kohlmeise: { name: 'Kohlmeise', fakt: 'Ihr „Zi-zi-bäh“ ist schon im Januar zu hören – für viele der erste Frühlingsbote.' },
      blaumeise: { name: 'Blaumeise', fakt: 'Sieht UV-Licht: Für andere Blaumeisen leuchtet ihr blauer Scheitel noch viel stärker.' },
      spatz: { name: 'Spatz', fakt: 'Nimmt gern ein Staubbad – Wellness gegen lästige Federmilben.' },
      buchfink: { name: 'Buchfink', fakt: 'Hat Dialekte: Ein Buchfink aus Bayern singt anders als einer von der Küste.' },
      star: { name: 'Star', fakt: 'Ein Stimmenimitator: Er ahmt andere Vögel, Handyklingeln und sogar Alarmanlagen nach.' },
      elster: { name: 'Elster', fakt: 'Erkennt sich im Spiegel – das schaffen sonst fast nur Menschenaffen, Delfine und Elefanten.' },
      eichelhaeher: { name: 'Eichelhäher', fakt: 'Versteckt im Herbst Tausende Eicheln. Die vergessenen? Werden zu neuen Eichen.' },
      buntspecht: { name: 'Buntspecht', fakt: 'Trommelt über zehnmal pro Sekunde – und bekommt davon trotzdem kein Kopfweh.' },
      rauchschwalbe: { name: 'Rauchschwalbe', fakt: 'Fängt Insekten im Flug und trinkt im Tiefflug übers Wasser. Landen? Überbewertet.' },
      weissstorch: { name: 'Weißstorch', fakt: 'Bringt keine Babys – fliegt aber jeden Herbst bis zu 10.000 km nach Afrika.' },
      // ab 0.54.0 (Wunsch Lukas: Papageien und bunte Vögel; Funfacts Vorschlag Claude)
      halsbandsittich: { name: 'Halsbandsittich', fakt: 'Eigentlich aus Indien und Afrika – lebt aber längst wild in Köln, Düsseldorf und Heidelberg.' },
      eisvogel: { name: 'Eisvogel', fakt: 'Stürzt sich kopfüber ins Wasser. Sein Schnabel war Vorbild für japanische Schnellzüge.' },
      allfarblori: { name: 'Allfarblori', fakt: 'Hat eine Pinselzunge: Mit den feinen Borsten schleckt er Nektar und Pollen aus Blüten.' },
      ara: { name: 'Hellroter Ara', fakt: 'Kann über 50 Jahre alt werden – und bleibt seinem Partner meist ein Leben lang treu.' },
      riesentukan: { name: 'Riesentukan', fakt: 'Sein riesiger Schnabel ist federleicht und dient als Klimaanlage: Er gibt Wärme ab.' },
    },
  },

  // ── EVENTS (ab 0.24.0) ── Vorschlag Claude, von Lukas freigegeben (01.12.2026); Eventseite Absatz 1–2 Formulierung Lukas.
  // Neues Event: Block kopieren, Schlüssel = id aus js/inhalte/events/*.js.
  events: {
    'weihnachten-2026': {
      titel: 'Stern über Bethlehem',
      abzeichen: 'Weihnachten 2026', // kleines Abzeichen auf den Karten von Josef, Hirte, Gabriel (dauerhaft)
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
          'Ende: 24.12. 18:00 | Belohnung nach Platzierung',
          'Während des Events stecken Josef, der Hirte und Engel Gabriel in allen Truhen – und im Shop gibt es die Weihnachts-Truhe.',
        ],
        belohnungenTitel: 'Belohnungen der Rangliste',
        platz: (von, bis) => (bis === null ? 'Alle Teilnehmer' : von === bis ? `Platz ${von}` : `Platz ${von}–${bis}`),
        segen: (n) => `${n} Segen`,
        ultra: (n) => (n === 1 ? '1 ultra seltene Karte' : `${n} ultra seltene Karten`),
        je: (n) => `je ${n} Karten Josef, Hirte, Gabriel`,
        nurLogin: 'Für die Rangliste musst du eingeloggt sein.',
        // ab 0.24.1 (neue Eventseite) – Vorschlag Claude
        endetIn: (tage, std) => (tage > 0 ? `Rangliste endet in ${tage} T ${std} Std` : `Rangliste endet in ${std} Std`),
        mal: (n) => `×${n}`,
        oder: (n) => `${n}×`, // Zahl über der Gruppe der möglichen ultra seltenen Karten
        ende: 'Das Event endet am 25.12. um 18:00 Uhr. Übrige Sterne verfallen. Die Belohnung kannst du bis 31.12. abholen.', // Zusatz ab 0.35.2: Vorschlag Claude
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
    },
    // Rave Night (ab 0.50.0, Wunsch Lukas 06.12.2026): Ministry-Namen Lukas, alle anderen Texte Vorschlag Claude.
    'rave-2026': {
      titel: 'Rave Night',
      abzeichen: 'Rave Night 2026',
      knopf: 'Rave Night',
      // Ankündigung vor dem Start (ab 0.50.0, Wunsch Lukas: Knopf für alle, Hinweis auf 18 Uhr) – Vorschlag Claude
      bald: { schild: 'ab 18:00', titel: 'Rave Night', text: 'Die Rave Night startet heute um 18:00 Uhr! 48 Stunden Party in der Kirche – sei dabei!', knopf: 'Bis gleich!' },
      sterne: 'Glowsticks',
      ministries: {
        djpult: 'DJ-Pult', lasershow: 'Lasershow', chillout: 'Chill-Out-Area', infostaende: 'Infostände',
        getraenkestand: 'Getränkestand', security: 'Security-Kontrolle',
      },
      leiste: { info: 'Event', rangliste: 'Rangliste' },
      countdown: { laeuft: (t) => `Noch ${t}`, bald: (t) => `Start in ${t}`, knopf: (t) => `noch ${t}` }, // ab 0.51.0, Vorschlag Claude
      zurueckSpiel: 'Zurück zum Spiel',
      quests: {
        titel: { stufen: 'Baue Ministries aus', spenden: 'Sammle Glowsticks', schlitten: 'Leere den Equipment-Van' },
        belohnung: 'Geschenk geöffnet!',
      },
      schlitten: 'Equipment-Van einsammeln',
      geschenk: { titel: 'Geschenk!', text: (n) => `+${n} Glowsticks`, ok: 'Danke!' },
      info: {
        titel: 'Rave Night',
        absaetze: [
          'RAVE NIGHT! 48 Stunden lang wird die Kirche zur Tanzfläche. Bau die Party auf und sammle Glowsticks!',
          'Ende: 08.12. 18:00 | Belohnung nach Platzierung',
        ],
        belohnungenTitel: 'Belohnungen der Rangliste',
        platz: (von, bis) => (bis === null ? 'Alle Teilnehmer' : von === bis ? `Platz ${von}` : `Platz ${von}–${bis}`),
        segen: (n) => `${n} Segen`,
        ultra: (n) => (n === 1 ? '1 ultra seltene Karte' : `${n} ultra seltene Karten`),
        je: (n) => `je ${n} Karten`,
        nurLogin: 'Für die Rangliste musst du eingeloggt sein.',
        endetIn: (tage, std) => (tage > 0 ? `Rangliste endet in ${tage} T ${std} Std` : `Rangliste endet in ${std} Std`),
        mal: (n) => `×${n}`,
        oder: (n) => `${n}×`,
        ende: 'Das Event endet am 08.12. um 18:00 Uhr. Übrige Glowsticks verfallen. Die Belohnung kannst du bis 14.12. abholen.',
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
      geschenkeAusEvent: 'Geschenke aus der Rave Night',
    },
  },
};
