// INHALT: Liste aller Events (ab 0.24.0). Neues Event: Datei kopieren (z. B. weihnachten-2026.js), hier eintragen.
// Ab 0.50.0 (Wunsch Lukas: Rave Night parallel zu Weihnachten) können mehrere Events gleichzeitig laufen (je ein Knopf). Abgelaufene Events bleiben eingetragen,
// damit ihre Charaktere ihr Abzeichen behalten.
import weihnachten2026 from './weihnachten-2026.js';
import rave2026 from './rave-2026.js';
import eisdisco2026 from './eisdisco-2026.js';

export const EVENTS = [weihnachten2026, rave2026, eisdisco2026];

export function eventFuer(id) {
  return EVENTS.find((e) => e.id === id) || null;
}
