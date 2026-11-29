// LOGIK: Bibel-Karren (ab 0.15.0, Wunsch Lukas 29.11.2026).
// Einmal pro Stunde (REGELN.karrenAbstandSek nach dem letzten Einsammeln, Countdown unsichtbar) steht ein Karren
// mit Bibeln auf dem Weg. Antippen = einsammeln = REGELN.karrenSegen Segen.
// Entscheidungen Lukas (Vorschläge Claude, 29.11.2026): Der Karren wartet, bis er eingesammelt wird; die Zeit läuft
// in echter Zeit (auch offline) und bleibt bei Prestige erhalten (dauerhafter Spielstand); beim allerersten Mal
// steht er sofort da; die Stelle am Weg ist zufällig.
// dauerhaft.karrenZuletzt = Zeitpunkt (ms) des letzten Einsammelns (0 = noch nie),
// dauerhaft.karrenOrt = Zufallszahl 0–1 für die Stelle am Weg (die Ansicht wählt daraus einen Wegabschnitt).
// Kein HTML, keine Texte, keine Farben.
import { REGELN } from '../inhalte/regeln.js';

// Sekunden bis der Karren da ist (0 = steht da). Steht die Uhr des Geräts zurück, wartet man höchstens einmal den Abstand.
export function karrenRest(zustand, jetzt) {
  const zuletzt = zustand.dauerhaft.karrenZuletzt || 0;
  if (!zuletzt) return 0;
  const rest = REGELN.karrenAbstandSek - (jetzt - zuletzt) / 1000;
  return Math.min(Math.max(rest, 0), REGELN.karrenAbstandSek);
}

export function karrenDa(zustand, jetzt) {
  return karrenRest(zustand, jetzt) === 0;
}

// Einsammeln. Rückgabe: Anzahl Segen (0, wenn noch keiner da ist). Würfelt die nächste Stelle aus.
export function karrenEinsammeln(zustand, jetzt, zufall = Math.random) {
  if (!karrenDa(zustand, jetzt)) return 0;
  zustand.dauerhaft.segen += REGELN.karrenSegen;
  zustand.dauerhaft.karrenZuletzt = jetzt;
  zustand.dauerhaft.karrenOrt = zufall();
  return REGELN.karrenSegen;
}
