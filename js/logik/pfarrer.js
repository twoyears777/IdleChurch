// LOGIK: Pfarrer auf der Straße (ab 0.29.0, Wunsch Lukas 01.12.2026).
// Der Pfarrer läuft alle REGELN.pfarrerAbstandSek die ganze Straße hinunter. Antippen = REGELN.pfarrerSegen Segen;
// danach kommt er REGELN.pfarrerPauseSek lang nicht (statt nach dem normalen Abstand).
// dauerhaft.pfarrerNaechster = Zeitpunkt (ms), ab dem er wieder losgehen darf (0 = sofort),
// dauerhaft.pfarrerUnterwegs = Startzeit (ms) des laufenden Gangs (0 = keiner oder schon angetippt).
// Die Zeit läuft in echter Zeit und bleibt bei Prestige erhalten (dauerhafter Spielstand). Kein HTML, keine Texte.
import { REGELN } from '../inhalte/regeln.js';

// Darf er losgehen? Steht die Uhr des Geräts zurück, wartet man höchstens die längere Pause.
export function pfarrerFaellig(zustand, jetzt) {
  const naechster = zustand.dauerhaft.pfarrerNaechster || 0;
  return jetzt >= naechster || naechster - jetzt > REGELN.pfarrerPauseSek * 1000;
}

// Er geht los: nächster Gang frühestens nach dem normalen Abstand.
export function pfarrerLosgehen(zustand, jetzt) {
  zustand.dauerhaft.pfarrerNaechster = jetzt + REGELN.pfarrerAbstandSek * 1000;
  zustand.dauerhaft.pfarrerUnterwegs = jetzt;
}

// Antippen. Rückgabe: Anzahl Segen (0, wenn keiner unterwegs ist oder er schon angetippt wurde).
export function pfarrerAntippen(zustand, jetzt) {
  const start = zustand.dauerhaft.pfarrerUnterwegs || 0;
  if (!start || jetzt < start || jetzt - start > REGELN.pfarrerGangMaxSek * 1000) return 0;
  zustand.dauerhaft.segen += REGELN.pfarrerSegen;
  zustand.dauerhaft.pfarrerUnterwegs = 0;
  zustand.dauerhaft.pfarrerNaechster = jetzt + REGELN.pfarrerPauseSek * 1000;
  return REGELN.pfarrerSegen;
}
