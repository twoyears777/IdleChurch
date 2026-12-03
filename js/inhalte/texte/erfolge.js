// INHALT: Texte – Erfolge.
// Teil von TEXTE (js/inhalte/texte.js). Nur hier Texte ändern, nirgends sonst.

export const TEXTE_ERFOLGE = {
  // Erfolge (Namen von Lukas, 28.11.2026; ohne Untertitel)
  erfolge: {
    titel: 'Erfolge',
    rang: 'Sammler-Rang',
    boni: { name: 'Gesammelte Boni', zaehlt: 'Jeder erreichte Bonus zählt 1.' },
    charakter: { name: 'Verbesserte Charakter-Karten', zaehlt: 'Jedes Level-up einer Charakter-Karte zählt 1.' },
    ministry: { name: 'Verbesserte Ministry-Karten', zaehlt: 'Jedes Level-up einer Ministry-Karte zählt 1.' },
    karten: { name: 'Gesammelte Karten', zaehlt: 'Jede verschiedene Karte, die du hast, zählt 1.' }, // ab 0.18.0
    // ab 0.33.0 (Wunsch Lukas; Namen der Erfolge wörtlich, Erklärungen Vorschlag Claude)
    prestige: { name: 'Durchgeführte Prestige', zaehlt: 'Jedes Prestige zählt 1.' },
    quests: { name: 'Abgeschlossene Quests', zaehlt: 'Jede geöffnete Quest-Truhe zählt 1.' },
    eventTop10: { name: 'Events in den Top 10 abgeschlossen', zaehlt: 'Jedes Event, das du auf Platz 1–10 der Rangliste abschließt, zählt 1.' },
    voegel: { name: 'Entdeckte Vogelarten', zaehlt: 'Jede Vogelart, die du entdeckst, zählt 1.' },
    rangZaehlt: 'Jede erreichte Stufe der anderen Erfolge zählt 1.',
    stufe: (n, gesamt) => `Stufe ${n}/${gesamt}`,
    stufeBand: (n, gesamt) => `${n}/${gesamt}`, // Band unter der Medaille
    fortschritt: (wert, ziel) => `${wert} / ${ziel}`,
    einsammeln: 'Einsammeln',
    belohnung: 'Belohnung',
    fertig: 'Alle Stufen geschafft!',
    erreicht: 'Erfolg erreicht!',
    schliessen: 'Schließen',
    // Detail-Fenster mit allen Stufen (ab 0.9.0-4)
    stufenKopf: (n, gesamt) => `Stufen · ${n} von ${gesamt} geschafft`,
    stufeNr: (n) => `Stufe ${n}`,
    eingesammelt: 'Eingesammelt',
    geschafft: 'Geschafft! Jetzt einsammeln',
    gesperrt: 'Noch gesperrt',
    details: (name) => `${name}: Stufen ansehen`,
    // ab 0.33.0: Stufen mit Karte (Seltenheit aus seltenheit, z. B. „Ultra Selten“)
    karte: 'Karte', // kleines Schild am Belohnungs-Knopf
    karteBelohnung: (seltenheit) => `+ 1 Karte · ${seltenheit}`,
    karteBelohnungTitel: (nr) => `Erfolg · Stufe ${nr}`, // Titel des Belohnungs-Fensters (kurz, passt in die Kopfleiste)
  },
};
