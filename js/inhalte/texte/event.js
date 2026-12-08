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
      // ab 0.63.0 (Wunsch Lukas „noch mehr Vögel“; Funfacts Vorschlag Claude)
      ringeltaube: { name: 'Ringeltaube', fakt: 'Bei Noah brachte eine Taube den Ölzweig. Heute holt sie sich lieber Krümel vom Kirchenkaffee.' },
      gruenfink: { name: 'Grünfink', fakt: 'Knackt Sonnenblumenkerne wie nichts – am Futterhaus oft der Chef im Ring.' },
      stieglitz: { name: 'Stieglitz', fakt: 'Heißt auch Distelfink: Er pickt Samen aus Disteln, ohne sich zu stechen.' },
      kleiber: { name: 'Kleiber', fakt: 'Läuft als einziger heimischer Vogel kopfüber den Baumstamm hinunter.' },
      hausrotschwanz: { name: 'Hausrotschwanz', fakt: 'Brütet gern in Nischen von Kirchtürmen und singt schon vor dem ersten Glockenläuten.' },
      zaunkoenig: { name: 'Zaunkönig', fakt: 'Einer der kleinsten Vögel bei uns – singt aber lauter als mancher Posaunenchor.' },
      mauersegler: { name: 'Mauersegler', fakt: 'Lebt fast nur in der Luft: Er frisst, trinkt und schläft sogar im Flug.' },
      turmfalke: { name: 'Turmfalke', fakt: 'Steht im Rüttelflug still in der Luft und sieht sogar die UV-Spuren von Mäusen.' },
      kolkrabe: { name: 'Kolkrabe', fakt: 'Raben brachten dem Propheten Elia Brot. Schlau sind sie bis heute: Sie planen voraus.' },
      wiedehopf: { name: 'Wiedehopf', fakt: 'Sein Nest stinkt mit Absicht – das schreckt Feinde ab. Eine Duftkerze wäre zu einfach.' },
      pirol: { name: 'Pirol', fakt: 'Leuchtend gelb und trotzdem kaum zu sehen: Er versteckt sich ganz oben in den Baumkronen.' },
      bienenfresser: { name: 'Bienenfresser', fakt: 'Fängt Bienen im Flug und reibt den Stachel vor dem Fressen an einem Ast ab.' },
      uhu: { name: 'Uhu', fakt: 'Eine der größten Eulen der Welt – und fliegt dank gezackter Federkanten fast lautlos.' },
      // ab 0.63.0: Event-Vögel (Weihnachten), Funfacts Vorschlag Claude
      gimpel: { name: 'Gimpel', fakt: 'Heißt auch Dompfaff – wohl nach den rot gekleideten Domherren. Im Winter gern am Futterhaus.' },
      bergfink: { name: 'Bergfink', fakt: 'Kommt im Winter aus Skandinavien – manchmal in Schwärmen mit Millionen Vögeln.' },
      seidenschwanz: { name: 'Seidenschwanz', fakt: 'Kommt nur in manchen Wintern aus dem hohen Norden und futtert dann Beeren ohne Ende.' },
      wintergoldhaehnchen: { name: 'Wintergoldhähnchen', fakt: 'Unser kleinster Vogel: wiegt nur etwa 5 g – so viel wie ein Teelöffel Zucker.' },
      schneeammer: { name: 'Schneeammer', fakt: 'Brütet in der Arktis und überwintert an Nord- und Ostsee. Schnee? Kennt sie.' },
      schneeeule: { name: 'Schneeeule', fakt: 'Jagt auch am Tag: Im arktischen Sommer geht die Sonne wochenlang nicht unter.' },
    },
    // ab 0.63.0: Steckbrief im Vogelkunde-Buch (Vorschlag Claude): wissenschaftlicher Name, Größe (Länge), Lebensraum
    steckbrief: {
      amsel: ['Turdus merula', '24–29 cm', 'Gärten, Parks und Wälder'],
      rotkehlchen: ['Erithacus rubecula', '13–14 cm', 'Gärten, Hecken und Wälder'],
      kohlmeise: ['Parus major', '13–15 cm', 'Gärten, Parks und Wälder'],
      blaumeise: ['Cyanistes caeruleus', '10–12 cm', 'Gärten und Laubwälder'],
      spatz: ['Passer domesticus', '14–16 cm', 'Dörfer und Städte'],
      buchfink: ['Fringilla coelebs', '14–16 cm', 'Wälder, Parks und Gärten'],
      star: ['Sturnus vulgaris', '19–22 cm', 'Wiesen, Felder und Städte'],
      elster: ['Pica pica', '40–51 cm', 'Parks, Felder und Städte'],
      eichelhaeher: ['Garrulus glandarius', '32–35 cm', 'Eichen- und Mischwälder'],
      buntspecht: ['Dendrocopos major', '22–23 cm', 'Wälder und Parks'],
      rauchschwalbe: ['Hirundo rustica', '17–19 cm', 'Bauernhöfe, Ställe und Wiesen'],
      weissstorch: ['Ciconia ciconia', '95–110 cm', 'Feuchtwiesen, Dächer im Dorf'],
      halsbandsittich: ['Psittacula krameri', '37–43 cm', 'Stadtparks am Rhein'],
      eisvogel: ['Alcedo atthis', '16–17 cm', 'Klare Bäche und Seen'],
      allfarblori: ['Trichoglossus moluccanus', '25–30 cm', 'Küstenwälder Australiens'],
      ara: ['Ara macao', '81–96 cm', 'Regenwälder Südamerikas'],
      riesentukan: ['Ramphastos toco', '55–65 cm', 'Savannen und Wälder Südamerikas'],
      ringeltaube: ['Columba palumbus', '40–42 cm', 'Parks, Felder und Wälder'],
      gruenfink: ['Chloris chloris', '14–16 cm', 'Gärten und Parks'],
      stieglitz: ['Carduelis carduelis', '12–14 cm', 'Gärten und Brachen mit Disteln'],
      kleiber: ['Sitta europaea', '12–14 cm', 'Laubwälder und Parks'],
      hausrotschwanz: ['Phoenicurus ochruros', '13–15 cm', 'Dörfer, Städte, Kirchtürme'],
      zaunkoenig: ['Troglodytes troglodytes', '9–11 cm', 'Hecken, Gebüsch und Wälder'],
      mauersegler: ['Apus apus', '16–18 cm', 'Städte, Türme und der Himmel'],
      turmfalke: ['Falco tinnunculus', '31–37 cm', 'Felder und Kirchtürme'],
      kolkrabe: ['Corvus corax', '54–67 cm', 'Wälder, Gebirge und Küsten'],
      wiedehopf: ['Upupa epops', '25–29 cm', 'Weinberge und Streuobstwiesen'],
      pirol: ['Oriolus oriolus', '22–25 cm', 'Auwälder und hohe Laubbäume'],
      bienenfresser: ['Merops apiaster', '27–29 cm', 'Kiesgruben und warme Hänge'],
      uhu: ['Bubo bubo', '60–75 cm', 'Felsen, Steinbrüche und Wälder'],
      gimpel: ['Pyrrhula pyrrhula', '14–16 cm', 'Wälder und Gärten'],
      bergfink: ['Fringilla montifringilla', '14–16 cm', 'Buchenwälder (Wintergast)'],
      seidenschwanz: ['Bombycilla garrulus', '18–21 cm', 'Taiga (Wintergast)'],
      wintergoldhaehnchen: ['Regulus regulus', '8–10 cm', 'Nadelwälder'],
      schneeammer: ['Plectrophenax nivalis', '15–17 cm', 'Arktis, im Winter an der Küste'],
      schneeeule: ['Bubo scandiacus', '52–71 cm', 'Arktische Tundra'],
    },
  },

  // ab 0.63.0 (Wunsch Lukas): Vogelkunde-Buch – öffnet sich beim Antippen des Erfolgs „Entdeckte Vogelarten“ (Vorschlag Claude)
  vogelbuch: {
    titel: 'Vogelkunde',
    untertitel: 'Gesammelt rund um die Gemeinde',
    fortschritt: (n, gesamt) => `${n} von ${gesamt} entdeckt`,
    aufschlagen: 'Aufschlagen',
    inhalt: 'Inhalt',
    kapitel: { heimisch: 'Heimische Vögel', bunt: 'Bunte Gäste', winter: 'Wintergäste' },
    kapitelHinweis: { winter: 'Fliegen nur während des Weihnachts-Events.' },
    belohnungen: 'Belohnungen',
    belohnungenUnter: 'Für jede entdeckte Art gibt es Fortschritt beim Erfolg.',
    felder: { latein: 'Wissenschaftlich', groesse: 'Größe', lebensraum: 'Lebensraum', seltenheit: 'Im Spiel', entdeckt: 'Entdeckt am', fakt: 'Wusstest du?' },
    seltenheit: { haeufig: 'Häufig', gelegentlich: 'Gelegentlich', selten: 'Selten', sehrSelten: 'Sehr selten', event: 'Nur im Event' },
    unbekannt: '???',
    unbekanntText: 'Noch nicht entdeckt. Tippe fliegende Vögel an, um sie ins Buch zu bringen.',
    unbekanntEvent: 'Noch nicht entdeckt. Dieser Vogel fliegt nur während des Weihnachts-Events.',
    // ab 0.64.0 (Wunsch Lukas): Vogelbuch eines anderen Spielers aus dem Profil, nur zum Anschauen (Vorschlag Claude)
    von: (name) => `Vogelbuch von ${name}`,
    unbekanntFremd: (name) => `${name} hat diesen Vogel noch nicht entdeckt.`,
    ohneDatum: 'vor dem Buch',
    seite: (n, gesamt) => `Seite ${n} / ${gesamt}`,
    zurueck: 'Vorige Seite',
    weiter: 'Nächste Seite',
    zumInhalt: 'Zum Inhalt',
    schliessen: 'Schließen',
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
    // Eisdisco (ab 0.65.0, Wunsch Lukas 08.12.2026: Mini-Event wie Rave Night): alle Texte Vorschlag Claude, bestätigt Lukas.
    'eisdisco-2026': {
      titel: 'Eisdisco',
      abzeichen: 'Eisdisco 2026',
      knopf: 'Eisdisco',
      bald: { schild: 'Mi 18:00', titel: 'Eisdisco', text: 'Am Mittwoch, 09.12. um 18:00 Uhr öffnet die Eisdisco! 48 Stunden Schlittschuhe, Licht und Musik – sei dabei!', knopf: 'Bis morgen!' },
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
          'Ende: 11.12. 18:00 | Belohnung nach Platzierung',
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
        ende: 'Das Event endet am 11.12. um 18:00 Uhr. Übrige Glowsticks verfallen. Die Belohnung kannst du bis 17.12. abholen.',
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
    },
  },
};
