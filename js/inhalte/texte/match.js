// INHALT: Texte des Match-Spiels in der Wüste (ab 1.26.0, Wunsch Lukas 26.12.2026). Alles Vorschlag Claude.
// Okay Lukas 27.12.2026. Name „DESERT“ von Lukas (27.12.2026, vorher „Wüstenrunde“), steht hier und im Titel der Gästeseite (server/match/bauen.mjs), als Bild in logo.webp und knopf.webp.
// Noch nicht gezeigt und freigegeben: alles unter „freunde“ (Multiplayer), dazu spielen, siege, so, hilfe (neues Menü 27.12.2026).
const WARTUNG = 'Server werden grade gewartet, probier es in wenigen Minuten nochmal'; // Lukas 28.12.2026, wörtlich (ab 1.30.0)
export const TEXTE_MATCH = {
  match: {
    titel: 'DESERT',
    test: 'Testversion',
    // Ankündigung im Vollbild, sobald der Modus für jemanden frei ist (Wunsch Lukas 28.12.2026). Texte Vorschlag Claude, Ablauf und Texte Go Lukas 28.12.2026
    ankuendigung: { id: 'desert-2', neu: 'Neuer Modus', auf: 'Ab jetzt spielt ihr live gegeneinander.', tippen: 'Tippen',
      taten: { mose: 'Flutet alles.', paulus: 'Trifft von ganz weit weg.', jakob: 'Packt dich.', isaak: 'Wirft über jede Mauer.' }, jericho: 'Bei der siebten Posaune fallen die Mauern.',
      satz: '4 Spieler. 3 Leben. Der Letzte gewinnt.', merkmale: ['Mit Freunden oder gegen Bots', 'Testversion'], knopf: 'Jetzt spielen', spaeter: 'Später' },
    spielen: 'Spielen',
    siege: (n) => `${n} ${n === 1 ? 'Sieg' : 'Siege'}`,
    figurWahl: 'Deine Figur',
    // „?“ oben rechts und vor der allerersten Runde: vier Bilder mit je einem Satz
    hilfe: { knopf: 'So geht’s', zu: 'Schließen', leben: '3 Leben. Ein Treffer kostet eins.', manna: 'Manna gibt dir eins zurück.', posaune: 'Bei der siebten Posaune fallen die Mauern.', sieg: 'Der Letzte gewinnt!' },
    daten: 'Beim Nutzen von Live-Matches werden Spieldaten zur Entwicklung und Optimierung an uns weitergegeben.', // Lukas 28.12.2026, klein in der Ecke, nur solange der Schalter „matchdaten“ an ist
    los: 'Los geht’s',
    nochmal: 'Nochmal',
    ton: 'Ton', // Vorlesename des Lautsprechers (ab 1.29.0)
    waehlen: 'Figur wechseln',
    kirche: 'Zur Kirche',
    laedt: 'Die Wüste wird geladen …',
    fehlt: 'Die Bilder konnten nicht geladen werden. Bist du online?',
    ohneGrafik: 'Dein Browser kann DESERT leider nicht anzeigen.', // ab 1.29.0, Vorschlag Claude
    figuren: {
      mose: { name: 'Mose', angriff: 'Wasserwelle: breit, kurz, trifft mehrere', spezial: 'Wasserwand: hält Schüsse und Gegner auf' },
      paulus: { name: 'Paulus', angriff: 'Zelthering: schmal und weit', spezial: 'Zelt: fängt vier Schüsse ab' },
      jakob: { name: 'Jakob', angriff: 'Ringergriff: nur ganz nah, kostet zwei Leben', spezial: 'Festhalten: springt hin und lässt nicht los' },
      isaak: { name: 'Isaak', angriff: 'Wasserkrug: fliegt im Bogen, auch über Felsen', spezial: 'Brunnen: wer nah dran ist, lädt dreimal so schnell' },
    },
    bilanz: (runden, siege) => (runden ? `${runden} ${runden === 1 ? 'Runde' : 'Runden'} · ${siege} ${siege === 1 ? 'Sieg' : 'Siege'}` : 'Deine erste Runde'),
    gegner: (n) => `gegen ${n} Bots`,
    du: 'Du',
    bots: ['Bot Levi', 'Bot Ruth', 'Bot Amos', 'Bot Tirza', 'Bot Joel', 'Bot Debora', 'Bot Silas', 'Bot Naemi'], // offen als Bots gekennzeichnet
    uebrig: (n) => `Noch ${n}`,
    kampf: 'Los!',
    posaunen: 'Bei der siebten Posaune fallen die Mauern!',
    mauerfall: 'Die Mauern fallen!',
    posaunenLabel: (n, von) => `Posaune ${n} von ${von}`,
    sturm: 'Der Sandsturm kommt!',
    imSturm: 'Raus aus dem Sturm!',
    finale: 'Finale!',
    hilfeLaufen: 'Hier ziehen: laufen',
    hilfeLaufenTasten: 'W A S D: laufen', // am Computer (ab 1.29.0, Vorschlag Claude)
    hilfeZielenMaus: 'Klicken: schießen\nZiehen: genau zielen\nRechtsklick: Spezial',
    hilfeZielen: 'Tippen: schießen\nZiehen: genau zielen',
    spezialBereit: 'Spezial bereit!',
    gepackt: 'Jakob hält dich fest!',
    letztesLeben: 'Letztes Leben! Hol dir Manna!',
    koVonDir: (wer) => `Du hast ${wer} erledigt!`,
    ko: (von, wer) => `${von} erledigt ${wer}`,
    koSturm: (wer) => `Der Sturm holt ${wer}`,
    koDu: (von) => `${von} hat dich erledigt!`,
    koDuSturm: 'Der Sturm hat dich erwischt!',
    pause: 'Pause',
    weiter: 'Weiter',
    sieg: 'Sieg!',
    platz: (platz, von) => `Platz ${platz} von ${von}`,
    // je Platz ein kurzer Satz
    trost: { 1: 'Du hast alle überlebt.', 2: 'So knapp! Einer fehlte noch.', sonst: 'Nächste Runde wird besser.' },
    werte: { ko: 'Erledigt', treffer: 'Treffer', dauer: 'Überlebt' },
    sekunden: (s) => `${s} s`,
    spezialLabel: 'Spezialfähigkeit',
    pauseLabel: 'Pause',
    // Mit Freunden (Go Lukas 27.12.2026)
    freunde: {
      knopf: 'Mit Freunden',
      info: 'Bis zu 4 Leute. Auf freien Plätzen spielen Bots.',
      name: 'Dein Name',
      aendern: 'Ändern',
      oeffnen: 'Raum öffnen',
      oeffnenInfo: 'Du lädst ein',
      code: 'Code eingeben',
      codeInfo: 'Du wurdest eingeladen',
      zurueck: 'Zurück',
      nameFrage: 'Wie heißt du?',
      codeFrage: 'Welcher Code?',
      fertig: 'Fertig',
      loeschen: 'Löschen',
      leer: 'Leerzeichen',
      raum: 'Raum',
      teilen: 'Link schicken',
      teilenText: (code) => `Spiel mit mir DESERT! Code: ${code}`,
      kopiert: 'Link kopiert!',
      teilenCode: 'Sag ihnen den Code!', // Teilen und Kopieren gehen beide nicht (ab 1.29.0, Vorschlag Claude)
      frei: 'Bot',
      einladen: 'Einladen',
      weg: 'gerade weg',
      ms: (n) => `${n} ms`,
      warten: (wer) => `${wer} startet die Runde.`,
      verlassen: 'Verlassen',
      zumRaum: 'Zum Raum',
      verbindet: 'Verbinde …',
      wiederVerbinden: 'Verbinde neu …',
      langsam: 'Schlechtes Netz',
      beenden: 'Runde beenden', // nur noch Bots übrig (ab 1.29.0, Wunsch Lukas 28.12.2026, Text Vorschlag Claude, Okay Lukas 28.12.2026)
      rueckweg: 'Weiterspielen', // die App ging mitten im Raum zu (ab 1.29.0, Go Lukas 28.12.2026, Text Vorschlag Claude, Okay Lukas 28.12.2026)
      rueckwegInfo: 'Zurück in den Raum',
      zuschauen: (wer) => `Du schaust ${wer} zu`,
      laeuftWeiter: 'Die Runde läuft weiter!',
      erledigt: (n) => (n ? `${n} erledigt` : ''),
      gewinnt: (wer) => `${wer} gewinnt!`,
      zu: { fehlt: 'Diesen Raum gibt es nicht mehr.', voll: 'Der Raum ist schon voll.', version: 'Es gibt eine neue Version. Lade die Seite neu.', ersetzt: 'Du spielst gerade in einem anderen Fenster.', ende: 'Der Raum ist zu.', netz: 'Keine Verbindung. Schau mal, ob du online bist.', bremse: 'Zu viele Räume auf einmal. Warte eine Minute.', wartung: WARTUNG },
      neuLaden: 'Neu laden',
      gleich: 'Die Runde läuft noch. Gleich bist du dabei.', // Update während der Runde, du hast schon die neue Version (ab 1.30.0, Text Vorschlag Claude, Okay Lukas 28.12.2026)
      wartung: WARTUNG,
    },
  },
};
