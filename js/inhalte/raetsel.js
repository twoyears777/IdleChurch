// INHALT: Jünger-Rätsel der Jüngerschaftsschule (ab 1.12.0, Wunsch Lukas 20.12.2026).
// Regeln: In jeder Zeile, jeder Spalte und jedem Farbbereich steht genau ein Jünger; Jünger berühren sich nicht
// (auch nicht schräg). Rätsel werden erzeugt (js/logik/raetsel.js) und sind immer ohne Raten lösbar.
// Rundenzeit-Ziel ≤ ca. 3 Min. (Richtwerte Queens-Seiten: 6×6 ~1–1,5 Min., 7×7 ~2 Min., 8×8 ~3 Min. für Einsteiger).
export const RAETSEL = {
  // Feldgröße nach Ministry-Level: ab welchem Level welche Größe.
  // ab 1.12.3 (Wunsch Lukas „ruhig größer werden“, dann „nur bis 9“; Stufen Vorschlag Claude): bis 9×9
  // (LinkedIn Queens 7×7–11×11). Vorher: 5×5 / 6×6 ab 6 / 7×7 ab 13 / 8×8 ab 22.
  groessen: [
    { abLevel: 1, n: 5 },
    { abLevel: 4, n: 6 },
    { abLevel: 9, n: 7 },
    { abLevel: 15, n: 8 },
    { abLevel: 22, n: 9 },
  ],
  // Leveln (Lukas: A): das erste gelöste Rätsel schaltet frei (Lv. 1). Von Lv. L auf L+1 braucht man
  // erstesLevel + proLevel × (L − 1) Rätsel: Lv. 1→2 = 3, Lv. 2→3 = 4 … Lv. 29→30 = 31 (gesamt 494).
  freischaltenAb: 1,
  erstesLevel: 3,
  proLevel: 1,
  // Schwierigkeitsstufen nach Level (ab 1.14.0, Wunsch Lukas 21.12.2026 „sollen auch mal richtig schwierig werden,
  // aber lösbar“; Stufen Vorschlag Claude, Go Lukas). Ein Rätsel muss mindestens so viele „harte“ Schlüsse brauchen:
  // schubfach = Schubfach-, Vorausdenken- oder Tief-Schlüsse zusammen, voraus = Vorausdenken + Tief, tief = zwei Schritte
  // voraus, harte = alle harten Schlüsse zusammen. tief: true = der Löser darf „zwei Schritte voraus“ (nur dann gibt es
  // solche Rätsel). Stufe 0 = beliebig (genau wie vor 1.14.0). Immer ohne Raten lösbar.
  stufen: [
    { abLevel: 1 },
    { abLevel: 4, schubfach: 1 },
    { abLevel: 9, schubfach: 2, voraus: 1 },
    { abLevel: 15, voraus: 2, harte: 4 },
    { abLevel: 22, tief: 1, harte: 5, mitTief: true },
  ],
  // Versuche des Erzeugers, bis ein ohne Raten lösbares Rätsel gefunden ist (danach: einfachstes gültiges)
  versuche: 400, ersteSaat: 1,
  // ab 1.14.0 (Stufe ≥ 1): Bretter umbauen statt wegwerfen – Schritte je Runde, Runden höchstens
  umbauSchritte: 400, umbauRunden: 3,
};
