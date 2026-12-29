// LOGIK: Gabe „Rückenwind“ des Missionsfliegers (ab 1.32.0, Go Lukas 29.12.2026, Idee und Zahlen Vorschlag Claude).
// Alle REGELN.rueckenwind.abstandSek Sekunden fliegt er über die Karte. Nach anflugSek Sekunden laufen alle Ministries so lange
// faktor-mal so schnell, wie die Gabe stark ist (Sekunden, js/inhalte/pruefungen.js → GABEN).
// Startet von selbst, aber nur, wenn man die Karte gerade sieht (main.js) – der nächste Flug wartet also, bis man hinschaut.
// Wie der Tempo-Knopf: Zeitstempel dauerhaft.windStart in echter Zeit (bleibt bei Prestige), offline kein Tempo. Multipliziert sich
// mit Tempo-Knopf, Eva und Pass. Prüfung und Gabe für Abklingzeiten wirken nicht darauf (der Abstand steht fest).
// Kein HTML, keine Texte, keine Farben.
import { REGELN } from '../inhalte/regeln.js';
import { GABEN } from '../inhalte/pruefungen.js';
import { aktiveGaben } from './pruefungen.js';

// Das Ministry mit dieser Gabe (für das Schild am Flugplatz)
export const RUECKENWIND_VON = Object.keys(GABEN).find((id) => GABEN[id].art === 'rueckenwind');

// Dauer des Rückenwinds in Sekunden (0 = Missionsflieger nicht gebaut)
function dauerSek(zustand) {
  return aktiveGaben(zustand).find((g) => g.gabe.art === 'rueckenwind')?.staerke || 0;
}

// 'fehlt' | 'bereit' (nächster Flug kann starten) | 'anflug' | 'aktiv' | 'wartet', dazu die Restsekunden der Phase
export function rueckenwindStatus(zustand, jetzt) {
  const dauer = dauerSek(zustand);
  if (!(dauer > 0)) return { phase: 'fehlt', rest: 0 };
  const { abstandSek, anflugSek } = REGELN.rueckenwind;
  const start = zustand.dauerhaft.windStart || 0;
  if (!start) return { phase: 'bereit', rest: 0 };
  // Uhr zurückgestellt: der Abstand zählt ab jetzt (wie beim Karren), kein zweiter Rückenwind
  if (start > jetzt) { zustand.dauerhaft.windStart = jetzt - (anflugSek + dauer) * 1000; return { phase: 'wartet', rest: abstandSek - anflugSek - dauer }; }
  const t = (jetzt - start) / 1000;
  if (t < anflugSek) return { phase: 'anflug', rest: anflugSek - t };
  if (t < anflugSek + dauer) return { phase: 'aktiv', rest: anflugSek + dauer - t };
  return t < abstandSek ? { phase: 'wartet', rest: abstandSek - t } : { phase: 'bereit', rest: 0 };
}

// Faktor für die Geschwindigkeit aller Ministries gerade jetzt (1 = normal). Nur aus der Spielschleife benutzen.
export function rueckenwindFaktor(zustand, jetzt) {
  return rueckenwindStatus(zustand, jetzt).phase === 'aktiv' ? REGELN.rueckenwind.faktor : 1;
}

// Nächsten Flug starten. Rückgabe: true, wenn er gestartet ist.
export function rueckenwindStarten(zustand, jetzt) {
  if (rueckenwindStatus(zustand, jetzt).phase !== 'bereit') return false;
  zustand.dauerhaft.windStart = jetzt;
  return true;
}
