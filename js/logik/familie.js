// LOGIK: Familien-Boni (ab 0.57.0, Wunsch Lukas; ab 0.62.0 mehrere). Sind alle Charaktere einer Familie aus
// REGELN.familienBoni auf dem Feld, wirken ihre Gaben × faktor.
// „erzvaeter“: Abraham Wartezeit ÷ faktor (zeitsegen.js), Isaak Brunnen-Bonus × faktor (isaak.js), Jakob Belohnungen × faktor (jakob.js).
// „geschwister“ (ab 0.62.0): Mose Manna × faktor (mose.js), Aaron Wartezeit ÷ faktor (zeitsegen.js), Mirjam Tempo × faktor (spiel.js).
// Kein HTML, keine Texte, keine Farben.
import { REGELN } from '../inhalte/regeln.js';
import { aktivesLevel } from './charakterauswahl.js';

// Familie, zu der dieser Charakter gehört (oder null)
export function familieVon(id) {
  return (REGELN.familienBoni || []).find((f) => f.ids.includes(id)) || null;
}

// Familie komplett auf dem Feld? familie = Eintrag aus REGELN.familienBoni oder dessen id (Standard: Erzväter)
export function familieKomplett(zustand, familie = 'erzvaeter') {
  const f = typeof familie === 'string' ? (REGELN.familienBoni || []).find((x) => x.id === familie) : familie;
  return !!f && f.ids.every((id) => aktivesLevel(zustand, id) > 0);
}

// Faktor für die Gabe dieses Charakters (1 = kein Bonus)
export function familienFaktor(zustand, id) {
  const f = familieVon(id);
  return f && familieKomplett(zustand, f) ? f.faktor : 1;
}
