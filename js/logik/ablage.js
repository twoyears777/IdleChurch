// LOGIK (ab 0.40.3, Stabilitäts-Check): sicherer Zugriff auf localStorage/sessionStorage.
// Schon das Lesen von globalThis.localStorage kann werfen (SecurityError: Speicher im Browser gesperrt, alte
// Safari-Versionen im privaten Modus, eingebettete WebViews). Vorher stand der Zugriff als Standardwert in jeder
// Funktion außerhalb eines try – dann startete das Spiel gar nicht. Jetzt gibt es null, und das Spiel läuft ohne Speichern.
// Erst beim Aufruf lesen (Tests und spätere Freigaben setzen den Speicher nachträglich).
export function lokal() {
  try { return globalThis.localStorage ?? null; } catch { return null; }
}
export function sitzung() {
  try { return globalThis.sessionStorage ?? null; } catch { return null; }
}
