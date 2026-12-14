// INHALTE: Vogelarten in der Spielwelt (ab 0.33.0, Wunsch Lukas „Das Vogel-Update“).
// Zwölf echte heimische Vögel (ab 0.54.0 dazu fünf bunte: Papageien, Tukan, Eisvogel; ab 0.63.0 13 weitere + 6 Event-Vögel) fliegen einzeln (Stare als kleiner Trupp) in unregelmäßigen Abständen über die Karte.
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
    { id: 'halsbandsittich', gewicht: 1.5, gruppe: 'bunt' },
    { id: 'eisvogel', gewicht: 1.2, gruppe: 'bunt' },
    { id: 'allfarblori', gewicht: 1, gruppe: 'bunt' },
    { id: 'ara', gewicht: 0.8, gruppe: 'bunt' },
    { id: 'riesentukan', gewicht: 0.6, gruppe: 'bunt' },
    // ab 0.63.0 (Wunsch Lukas: „noch mehr Vögel“, Arten und Gewichte Vorschlag Claude, von Lukas bestätigt; BALANCING-PRUEFEN):
    // 13 weitere dauerhafte Arten (Summe ohne Event-Vögel jetzt 157,8) …
    { id: 'ringeltaube', gewicht: 8 },
    { id: 'gruenfink', gewicht: 6 },
    { id: 'stieglitz', gewicht: 5 },
    { id: 'kleiber', gewicht: 5 },
    { id: 'hausrotschwanz', gewicht: 5 },
    { id: 'zaunkoenig', gewicht: 4 },
    { id: 'mauersegler', gewicht: 3 },
    { id: 'turmfalke', gewicht: 2 },
    { id: 'kolkrabe', gewicht: 1.5 },
    { id: 'wiedehopf', gewicht: 1, gruppe: 'bunt' },
    { id: 'pirol', gewicht: 0.9, gruppe: 'bunt' },
    { id: 'bienenfresser', gewicht: 0.8, gruppe: 'bunt' },
    { id: 'uhu', gewicht: 0.5 },
    // ab 0.78.0 (Wunsch Lukas 10.12.2026): Nacht- und Dämmerungsvögel. zeit: fliegen NUR in dieser Tageszeit (Server-Zeit,
    // deutsche Uhrzeit, siehe tageszeiten unten), gemischt mit den anderen, eher selten. Wann, steht nirgends im Spiel
    // (Lukas: „muss man selbst rausfinden“). Arten und Gewichte Vorschlag Claude (BALANCING-PRUEFEN), je Tageszeit Summe 6.
    { id: 'waldkauz', gewicht: 1.5, zeit: 'nacht' },
    { id: 'waldohreule', gewicht: 1.2, zeit: 'nacht' },
    { id: 'schleiereule', gewicht: 1, zeit: 'nacht' },
    { id: 'nachtigall', gewicht: 1, zeit: 'nacht' },
    { id: 'nachtreiher', gewicht: 0.8, zeit: 'nacht' },
    { id: 'raufusskauz', gewicht: 0.5, zeit: 'nacht' },
    { id: 'waldschnepfe', gewicht: 1.5, zeit: 'daemmerung' },
    { id: 'ziegenmelker', gewicht: 1.2, zeit: 'daemmerung' },
    { id: 'steinkauz', gewicht: 1, zeit: 'daemmerung' },
    { id: 'rohrdommel', gewicht: 1, zeit: 'daemmerung' },
    { id: 'triel', gewicht: 0.8, zeit: 'daemmerung' },
    { id: 'sperlingskauz', gewicht: 0.5, zeit: 'daemmerung' },
    // … und 6 Event-Vögel (Wintergäste mit Weihnachts-Accessoire): fliegen NUR, solange eines ihrer events läuft
    // (events = ids aus js/inhalte/events/; Lukas: später bei anderen Events wieder dazunehmen = id ergänzen).
    // Sie zählen voll beim Erfolg. Häufiger als die seltenen Dauer-Arten, damit man sie in den Event-Tagen findet
    // (Summe 23,5 → ca. 13 % aller Vögel im Event; Schneeeule ca. 0,8 % ≈ 3× in 400 Vögeln).
    { id: 'gimpel', gewicht: 6, events: ['weihnachten-2026'] },
    { id: 'bergfink', gewicht: 5, events: ['weihnachten-2026'] },
    { id: 'seidenschwanz', gewicht: 4, events: ['weihnachten-2026'] },
    { id: 'wintergoldhaehnchen', gewicht: 4, events: ['weihnachten-2026'] },
    { id: 'schneeammer', gewicht: 3, events: ['weihnachten-2026'] },
    { id: 'schneeeule', gewicht: 1.5, events: ['weihnachten-2026'] },
    // ab 0.72.0 (Wunsch Lukas 09.12.2026: „besondere Event-Vögel nur auf der 48h-Event-Map“): 6 Party-Gäste mit Accessoire.
    // kurzEvent: fliegen NUR auf der Map eines Kurz-Events (Dauer bis kurzEventBisStunden, z. B. Rave Night, Eisdisco und
    // jedes künftige 48h-Event) – und dort fliegen nur sie. Im normalen Spiel nie. Zählen voll beim Erfolg.
    // Gewichte Vorschlag Claude (BALANCING-PRUEFEN): Summe 100; bei ca. 70 Vögeln pro Stunde kommt der Pfau ca. 1,4× pro Stunde.
    { id: 'flamingo', gewicht: 28, kurzEvent: true },
    { id: 'rosakakadu', gewicht: 24, kurzEvent: true },
    { id: 'papageitaucher', gewicht: 20, kurzEvent: true },
    { id: 'schneegans', gewicht: 16, kurzEvent: true },
    { id: 'kolibri', gewicht: 10, kurzEvent: true },
    { id: 'pfau', gewicht: 2, kurzEvent: true },
  ],
  // ab 0.72.0: Events bis zu dieser Dauer (Start bis Ende) gelten als Kurz-Event → auf ihrer Map fliegen die Party-Gäste
  kurzEventBisStunden: 72,
  eventZeitFaktor: 4, // ab 1.0.0 (Wunsch Lukas „spürbar deutlich häufiger“, Zahl Vorschlag Claude): Gewicht der Nacht-/Dämmerungsvögel auf Event-Maps (Schalter 'dreieinigkeit')
  // ab 0.63.0: Vogelkunde-Buch – Kapitel (Reihenfolge im Buch). Arten ohne gruppe: 'heimisch' (oder 'winter' mit events).
  kapitel: ['heimisch', 'bunt', 'nacht', 'daemmerung', 'winter', 'party'], // 'party' ab 0.72.0, 'nacht'/'daemmerung' ab 0.78.0
  zeitSchalter: { nacht: 'nachtvoegel', daemmerung: 'daemmerungsvoegel' }, // ab 0.79.0: Schalter auf dem Server (js/inhalte/schalter.js)
  geheimeKapitel: ['nacht', 'daemmerung'], // ab 0.78.2 (Lukas): Name „???“, bis ein Vogel daraus entdeckt ist
  // ab 0.78.0: Tageszeiten für Vögel mit zeit, volle Stunden in deutscher Zeit [von, bis) – Nacht Wunsch Lukas,
  // Dämmerung Vorschlag Claude. Über Mitternacht: von > bis.
  zeitzone: 'Europe/Berlin',
  tageszeiten: {
    nacht: [[22, 6]],
    daemmerung: [[6, 8], [20, 22]],
  },
  // Seltenheit im Steckbrief nach Gewicht (ab Wert = mindestens so viel Gewicht), Vorschlag Claude
  seltenheit: [
    { ab: 10, id: 'haeufig' },
    { ab: 4, id: 'gelegentlich' },
    { ab: 1.5, id: 'selten' },
    { ab: 0, id: 'sehrSelten' },
  ],
};
