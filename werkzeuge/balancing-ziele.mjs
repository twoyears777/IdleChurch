// WERKZEUG (ab 1.8.0, Balancing-Prüfung, Go Lukas 17.12.2026): Zielbänder für `npm run balancing:check`.
// Keine Spielwerte – nur die Leitplanken, an denen die Simulation gemessen wird. Ändern nur mit Lukas (Ziele = Design-Entscheidung).
// Quelle je Zeile: „Wunsch Lukas“ (Ziele 01.12.2026) oder „Vorschlag Claude“ (Band um den Stand 1.8.0, damit Abdriften auffällt).
// Pfad = Kennzahl aus der JSON-Ausgabe der Prestige-Sim (SIM_JSON), Stunden bzw. Pass-Stufe bzw. Level.
export const ZIELE = [
  // Prestige-Dauer in Stunden
  { pfad: 'viel.bloecke.1-1', min: 2, max: 10, was: 'Viel: erstes Prestige (h)', quelle: 'Wunsch Lukas: nach wenigen Stunden' },
  { pfad: 'viel.bloecke.11-20', min: 18, max: 30, was: 'Viel: Prestige 11–20 (h)', quelle: 'Wunsch Lukas: ca. 24 h (±25 % Vorschlag Claude)' },
  { pfad: 'viel.bloecke.21-30', min: 18, max: 30, was: 'Viel: Prestige 21–30 (h)', quelle: 'Wunsch Lukas: ca. 24 h, nicht schneller werden' },
  { pfad: 'viel.bloecke.31-45', min: 18, max: 30, was: 'Viel: Prestige 31–40 (h)', quelle: 'Wunsch Lukas: ca. 24 h, nicht schneller werden' },
  { pfad: 'wenig.bloecke.11-20', min: 48, max: 96, was: 'Wenig: Prestige 11–20 (h)', quelle: 'Vorschlag Claude: 2–4 Tage' },
  { pfad: 'wenig.bloecke.31-45', min: 48, max: 96, was: 'Wenig: Prestige 31–40 (h)', quelle: 'Vorschlag Claude: 2–4 Tage' },
  { pfad: 'profi.bloecke.11-20', min: 12, max: 40, was: 'Profi: Prestige 11–20 (h)', quelle: 'Vorschlag Claude: höchstens doppelt so schnell wie das Ziel (spart auf Silber → anfangs langsamer)' },
  { pfad: 'profi.bloecke.31-45', min: 12, max: 30, was: 'Profi: Prestige 31–40 (h)', quelle: 'Vorschlag Claude: höchstens doppelt so schnell wie das Ziel' },
  // Pass
  { pfad: 'viel.passTag.10', min: 20, max: 24.9, was: 'Viel: Pass-Stufe an Tag 10', quelle: 'Wunsch Lukas: Stufe 25 erst nach ca. 12 Tagen' },
  { pfad: 'viel.passTag.12', min: 24, max: 25, was: 'Viel: Pass-Stufe an Tag 12', quelle: 'Wunsch Lukas: Stufe 25 nach ca. 12 Tagen' },
  { pfad: 'wenig.passTag.14', min: 12, max: 16, was: 'Wenig: Pass-Stufe an Tag 14', quelle: 'Vorschlag Claude: Stufe 13–15' },
  // Segen-Haushalt pro Tag
  { pfad: 'viel.segenEin', min: 300, max: 520, was: 'Viel: Segen pro Tag', quelle: 'Vorschlag Claude: Stand 1.8.0 ±30 %' },
  { pfad: 'wenig.segenEin', min: 60, max: 120, was: 'Wenig: Segen pro Tag', quelle: 'Vorschlag Claude: Stand 1.8.0 ±30 %' },
  // Karten & Kartenlevel (Ø Level)
  { pfad: 'viel.karten.14.ministry', min: 7, max: 11, was: 'Viel: Ministry-Karten Ø Lv. an Tag 14', quelle: 'Vorschlag Claude: Stand 1.8.0 ±2' },
  { pfad: 'viel.karten.30.ministry', min: 10, max: 14, was: 'Viel: Ministry-Karten Ø Lv. an Tag 30', quelle: 'Vorschlag Claude: Stand 1.8.0 ±2' },
  { pfad: 'viel.karten.30.charakter', min: 4.5, max: 8, was: 'Viel: Charakter-Karten Ø Lv. an Tag 30', quelle: 'Vorschlag Claude: Stand 1.8.0' },
  { pfad: 'wenig.karten.30.ministry', min: 4.5, max: 8.5, was: 'Wenig: Ministry-Karten Ø Lv. an Tag 30', quelle: 'Vorschlag Claude: Stand 1.8.0 ±2' },
];
