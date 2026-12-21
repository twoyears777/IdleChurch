// INHALT: Texte – Freunde einladen (ab 1.19.0, Wunsch Lukas 21.12.2026). Teil von TEXTE (js/inhalte/texte.js).
// Alles Vorschlag Claude (noch ohne Okay von Lukas), außer wo es dabeisteht. Zahlen kommen aus js/inhalte/werben.js.
export const TEXTE_WERBEN = {
  werben: {
    knopf: 'Freunde einladen', // Knopf in den Einstellungen (ersetzt „Spiel teilen“, wenn der Schalter 'werben' an ist)
    titel: 'Freunde einladen',
    einleitung: 'Du kennst jemanden, dem Idle Church gefallen würde? Lad ihn ein – ihr bekommt beide was.',
    freundTitel: 'Dein Freund bekommt',
    freundStart: (segen) => `${segen} Segen zum Start`,
    freundKarte: (prestiges) => `1 epische Karte nach ${prestiges} Prestiges`,
    duTitel: 'Du bekommst',
    duSegen: (segen) => `${segen} Segen für jedes Prestige deines Freundes`,
    duGesamt: (segen) => `bis zu ${segen} Segen pro Freund`,
    soGehts: 'So geht’s: Dein Freund erstellt ein Konto und trägt bei „Eingeladen von“ deinen Namen ein. Über deinen Link ist der Name schon ausgefüllt.',
    deinName: 'Dein Name',
    teilen: 'Einladung teilen',
    ohneKonto: 'Zum Einladen brauchst du ein Konto. Das legst du in den Einstellungen an.',
    freunde: 'Deine Freunde',
    keine: 'Noch hat niemand deinen Namen eingetragen.',
    stand: (p, max) => `${p}/${max} Prestiges`,
    abholen: (segen) => `${segen} Segen abholen`,
    abgeholtTitel: 'Danke fürs Einladen!',
    vonTitel: (name) => `Eingeladen von ${name}`,
    vonStand: (p, max) => `${p}/${max} Prestiges bis zur epischen Karte`,
    vonFertig: 'Epische Karte erhalten',
    eintragenTitel: 'Wer hat dich eingeladen?',
    eintragenPlatzhalter: 'Benutzername',
    eintragenKnopf: 'Eintragen',
    feld: 'Eingeladen von (freiwillig)', // Feld beim Konto-Erstellen
    willkommenTitel: 'Willkommen!', // Belohnungsfenster: Startbonus
    karteTitel: 'Deine epische Karte', // Belohnungsfenster: Karte nach 10 Prestiges
    laedt: 'Lädt …',
    fehler: 'Gerade nicht erreichbar. Versuch es später nochmal.',
    nichtEingetragenTitel: 'Einladung nicht eingetragen', // Hinweis nach dem Konto-Erstellen, wenn der Name nicht passte
    nichtEingetragenText: 'Trag den Namen unter „Freunde einladen“ nochmal ein.',
    meldungen: {
      unbekannt: 'Diesen Benutzernamen gibt es nicht.',
      selbst: 'Dich selbst einladen geht leider nicht.',
      schon: 'Du hast schon jemanden eingetragen.',
      zu_alt: 'Das geht nur in den ersten 3 Tagen nach dem Konto-Erstellen.',
      offline: 'Keine Verbindung. Versuch es später nochmal.',
      sitzung: 'Du wurdest abgemeldet. Bitte logg dich neu ein.',
      fehler: 'Das hat nicht geklappt. Versuch es später nochmal.',
    },
  },
};
