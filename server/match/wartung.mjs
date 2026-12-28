// Wartung (ab 1.30.0, Go Lukas 28.12.2026): Steht der Schalter „matchwartung“ im Admin-Panel auf „an“? Dann startet keine neue Runde mehr, laufende spielen zu Ende.
// Der Server fragt selbst, damit es auch für Gäste gilt: Deren Seite hat keinen Zugang zur Datenbank. Dieselbe öffentliche Abfrage wie im Spiel (js/system/schalter.js), nichts über Spieler geht dabei raus.
import { PROJEKT, rufen } from '../../js/system/rangliste.js';

const HALTEN_MS = 15e3, WARTEN_MS = 3000; let stand = false, seit = -HALTEN_MS;
// datenbank = andere Adresse zum Prüfen auf dem eigenen Rechner. Antwortet sie nicht, gilt der letzte Stand: Eine lahme Datenbank darf das Spiel nicht anhalten
export async function wartung(datenbank = PROJEKT, jetzt = Date.now()) {
  if (jetzt - seit < HALTEN_MS) return stand;
  seit = jetzt;
  try { const s = await rufen('idlechurch_schalter_lesen', {}, { adresse: datenbank + '/rest/v1/rpc/idlechurch_schalter_lesen', warten: WARTEN_MS }); if (s && typeof s === 'object' && !Array.isArray(s)) stand = s.matchwartung === true; } catch { /* bleibt */ }
  return stand;
}
