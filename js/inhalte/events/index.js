// INHALT: Liste aller Events (ab 0.24.0). Neues Event: Datei kopieren (z. B. weihnachten-2026.js), hier eintragen.
// Es läuft höchstens ein Event gleichzeitig (das erste, dessen Zeitraum passt). Abgelaufene Events bleiben eingetragen,
// damit ihre Charaktere ihr Abzeichen behalten.
import weihnachten2026 from './weihnachten-2026.js';

export const EVENTS = [weihnachten2026];

export function eventFuer(id) {
  return EVENTS.find((e) => e.id === id) || null;
}
