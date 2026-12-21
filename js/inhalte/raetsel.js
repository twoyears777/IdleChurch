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
  // Versuche des Erzeugers, bis ein ohne Raten lösbares Rätsel gefunden ist (danach: einfachstes gültiges)
  versuche: 400, ersteSaat: 1,
};
