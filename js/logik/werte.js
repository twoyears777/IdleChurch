// LOGIK: Werte aus Spielständen absichern (ab 0.36.0, Aufräumen C4 – vorher in speicher.js und eventlauf.js je eine Kopie)
// Zahl ≥ 0 oder 0 (NaN, negativ, Text, ±∞ → 0)
export const nichtNegativ = (w) => (typeof w === 'number' && Number.isFinite(w) && w >= 0 ? w : 0);
