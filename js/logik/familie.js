// LOGIK: Familien-Bonus „Gott Abrahams, Isaaks und Jakobs“ (ab 0.57.0, Wunsch Lukas). Sind alle Charaktere aus
// REGELN.familienBonus.ids auf dem Feld, wirken ihre Gaben × faktor (Abraham: Wartezeit ÷ faktor, in zeitsegen.js;
// Isaak: Brunnen-Bonus × faktor, isaak.js; Jakob: Belohnungen × faktor, jakob.js). Kein HTML, keine Texte, keine Farben.
import { REGELN } from '../inhalte/regeln.js';
import { aktivesLevel } from './charakterauswahl.js';

export function familieKomplett(zustand) {
  const f = REGELN.familienBonus;
  return !!f && f.ids.every((id) => aktivesLevel(zustand, id) > 0);
}

// Faktor für die Gabe dieses Charakters (1 = kein Bonus)
export function familienFaktor(zustand, id) {
  const f = REGELN.familienBonus;
  return f && f.ids.includes(id) && familieKomplett(zustand) ? f.faktor : 1;
}
