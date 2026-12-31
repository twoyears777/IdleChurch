// INHALT: Silvester-Feuerwerk über der Map (ab 1.36.2, Wunsch Lukas 31.12.2026: „Silvester-Gag, ab jetzt bis 1.1. 23:59 für alle“).
// Zeiten in Gerätezeit. Schalter 'feuerwerk' (js/inhalte/schalter.js) dreht es im Notfall ab. Keine Texte.
export const FEUERWERK = {
  von: [2026, 11, 31, 0, 0], // 31.12.2026 (Monat ab 0)
  bis: [2027, 0, 1, 23, 59], // 1.1.2027 23:59 (einschließlich)
  hauptVon: [2027, 0, 1, 0, 0], // um Mitternacht volles Rohr (Vorschlag Claude)
  hauptBis: [2027, 0, 1, 0, 15],
  abstandMs: [1400, 3200], // Abstand zwischen zwei Raketen sonst
  hauptAbstandMs: [250, 700], // Abstand um Mitternacht
  hoechstGleichzeitig: 8, // mehr Raketen gleichzeitig nicht (Akku/Leistung)
};
