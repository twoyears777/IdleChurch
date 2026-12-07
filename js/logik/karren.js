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
import { karrenWirkung, karrenSegenPlus } from './pruefungen.js'; // ab 0.35.0
import { segenGutschreiben } from './schnapszahl.js'; // ab 0.46.0: 67-Aufrundung

// Abstand in Sekunden (ab 0.35.0: Prüfung „Karren seltener“, Gabe des Seniorennachmittags)
// ab 0.56.0 (Go Lukas: „Karren kommt wirklich immer“): ein ungültiger Faktor (NaN, ≤ 0, unendlich) fällt auf den Grundabstand zurück,
// sonst bliebe der Karren für immer weg (NaN-Rest ist nie 0). Höchstens 24 h.
export function karrenAbstand(zustand) {
  const f = karrenWirkung(zustand);
  const a = REGELN.karrenAbstandSek * (Number.isFinite(f) && f > 0 ? f : 1);
  return Math.min(a, 24 * 3600);
}

// Segen je Karren (ab 0.35.0: + Gabe des Seniorennachmittags)
export function karrenSegen(zustand) {
  return REGELN.karrenSegen + karrenSegenPlus(zustand);
}

// Sekunden bis der Karren da ist (0 = steht da). Steht die Uhr des Geräts zurück, wartet man höchstens einmal den Abstand.
// ab 0.55.0 (Feedback #12, Balancing-Chat): Liegt das letzte Einsammeln in der Zukunft (Uhr stand beim Einsammeln vor), zählt
// der Abstand ab jetzt. Vorher blieb der Karren weg, bis die Uhr den alten Zeitpunkt eingeholt hatte, und dann noch eine Stunde.
export function karrenRest(zustand, jetzt) {
  let zuletzt = Number(zustand.dauerhaft.karrenZuletzt) || 0;
  if (!Number.isFinite(jetzt)) return 0; // ab 0.56.0: kaputte Uhr → Karren steht da
  if (!zuletzt) return 0;
  if (zuletzt > jetzt) zuletzt = zustand.dauerhaft.karrenZuletzt = jetzt;
  const abstand = karrenAbstand(zustand);
  const rest = abstand - (jetzt - zuletzt) / 1000;
  return Math.min(Math.max(rest, 0), abstand);
}

export function karrenDa(zustand, jetzt) {
  return karrenRest(zustand, jetzt) === 0;
}

// Einsammeln. Rückgabe: Anzahl Segen (0, wenn noch keiner da ist). Würfelt die nächste Stelle aus.
export function karrenEinsammeln(zustand, jetzt, zufall = Math.random) {
  if (!karrenDa(zustand, jetzt)) return 0;
  const segen = segenGutschreiben(zustand, karrenSegen(zustand));
  zustand.dauerhaft.karrenZuletzt = jetzt;
  zustand.dauerhaft.karrenOrt = zufall();
  return segen;
}
