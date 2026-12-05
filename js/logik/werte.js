// LOGIK: Werte aus Spielständen absichern (ab 0.36.0, Aufräumen C4 – vorher in speicher.js und eventlauf.js je eine Kopie)
// Zahl ≥ 0 oder 0 (NaN, negativ, Text, ±∞ → 0)
export const nichtNegativ = (w) => (typeof w === 'number' && Number.isFinite(w) && w >= 0 ? w : 0);

// ab 0.44.0: schreibt alte Ministry-ids (js/inhalte/ministries/index.js → ALTE_IDS) überall im Spielstand auf die neue id um – als Schlüssel
// (Karten, Ministries des Laufs …) und als Wert (Plätze, Kartenshop, Trades …). Level und Karten bleiben so erhalten.
// Gibt es beide Schlüssel (sollte nicht vorkommen), gewinnt der Eintrag mit dem höheren Level.
export function alteIdsUmschreiben(wert, alt) {
  if (Array.isArray(wert)) return wert.map((w) => alteIdsUmschreiben(w, alt));
  if (typeof wert === 'string') return Object.prototype.hasOwnProperty.call(alt, wert) ? alt[wert] : wert;
  if (!wert || typeof wert !== 'object') return wert;
  const neu = {};
  for (const [k, w] of Object.entries(wert)) {
    const schluessel = Object.prototype.hasOwnProperty.call(alt, k) ? alt[k] : k;
    const v = alteIdsUmschreiben(w, alt);
    const da = neu[schluessel];
    if (da !== undefined && !((Number(v?.level) || 0) > (Number(da?.level) || 0))) continue;
    neu[schluessel] = v;
  }
  return neu;
}
