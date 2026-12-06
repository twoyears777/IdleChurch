// INHALTE: Vogelarten in der Spielwelt (ab 0.33.0, Wunsch Lukas „Das Vogel-Update“).
// Zwölf echte heimische Vögel (ab 0.54.0 dazu fünf bunte: Papageien, Tukan, Eisvogel) fliegen einzeln (Stare als kleiner Trupp) in unregelmäßigen Abständen über die Karte.
// Antippen zeigt Name und Funfact (TEXTE.voegel.arten), das erste Antippen einer Art = entdeckt (dauerhaft.voegel,
// Erfolg „Entdeckte Vogelarten“). Auswahl und Entdecken: js/logik/voegel.js. Größe, Tempo und Flügelschlag: design/voegel.js.
//
// Häufigkeit (Vorschlag Claude, docs/BALANCING-PRUEFEN.md): gewicht = relative Chance, dass die nächste Art diese ist
// (Summe 110). Bei ca. 70 Vögeln pro Stunde Spielzeit sieht man die häufigen ständig, den Weißstorch im Schnitt nach
// ca. 2 Stunden aktiver Spielzeit – bei 15–20 Minuten am Tag dauert die ganze Sammlung einige Tage bis Wochen.
export const VOEGEL = {
  ersterSek: [8, 20],   // erster Vogel nach dem Aufbau der Welt (Start, Prestige)
  abstandSek: [30, 75], // zufällige Pause bis zum nächsten Vogel (nur bei sichtbarer Seite fliegt einer los)
  arten: [
    // häufig
    { id: 'spatz', gewicht: 20 },
    { id: 'amsel', gewicht: 17 },
    { id: 'kohlmeise', gewicht: 15 },
    { id: 'star', gewicht: 13, trupp: [3, 5] }, // kommt als kleiner Trupp (3–5 Stare)
    // gelegentlich
    { id: 'blaumeise', gewicht: 10 },
    { id: 'rotkehlchen', gewicht: 9 },
    { id: 'buchfink', gewicht: 9 },
    { id: 'elster', gewicht: 7 },
    // selten
    { id: 'rauchschwalbe', gewicht: 4 },
    { id: 'eichelhaeher', gewicht: 3 },
    { id: 'buntspecht', gewicht: 2.2 },
    // sehr selten
    { id: 'weissstorch', gewicht: 0.8 },
    // ab 0.54.0 (Wunsch Lukas: 5 weitere echte Arten, Papageien und bunte Vögel, dauerhaft und selten).
    // Arten und Gewichte Vorschlag Claude (Arten von Lukas bestätigt), Summe jetzt 115,1.
    { id: 'halsbandsittich', gewicht: 1.5 },
    { id: 'eisvogel', gewicht: 1.2 },
    { id: 'allfarblori', gewicht: 1 },
    { id: 'ara', gewicht: 0.8 },
    { id: 'riesentukan', gewicht: 0.6 },
  ],
};
