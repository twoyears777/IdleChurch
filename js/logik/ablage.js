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

// Kleine Merker schreiben, lesen, löschen – ohne dass ein voller oder gesperrter Speicher das Spiel stört.
// Für Dinge, deren Verlust harmlos ist (Häkchen „schon gesehen“, letzte Auswahl). Spielstände gehen über js/logik/speicher.js.
// merken → true, wenn gespeichert. Objekte bitte vorher mit JSON.stringify in Text umwandeln.
export function merken(schluessel, text, speicher = lokal()) {
  try { speicher.setItem(schluessel, text); return true; } catch { return false; }
}
export function vergessen(schluessel, speicher = lokal()) {
  try { speicher.removeItem(schluessel); return true; } catch { return false; }
}
export function gemerkt(schluessel, speicher = lokal()) {
  try { return speicher.getItem(schluessel); } catch { return null; }
}

// Schlüssel des Spielstands, die speicher.js und rettung.js beide brauchen
export const STAND = { lauf: 'idlechurch_lauf', dauerhaft: 'idlechurch_dauerhaft', kaputt: 'idlechurch_kaputt' };

// true = geschrieben, false = Speicher voll oder gesperrt (Spiel läuft trotzdem weiter)
export function schreiben(speicher, schluessel, wert) {
  try {
    speicher.setItem(schluessel, JSON.stringify(wert));
    return true;
  } catch {
    return false;
  }
}

// Ab 0.40.3 (Stabilitäts-Check): Lauf und Dauerhaft gehören zusammen. Vorher wurden beide immer geschrieben – klappte nur
// einer (Speicher voll), lag z. B. ein neuer Lauf nach Prestige neben einem alten Daueranteil. Jetzt: erst Lauf, dann
// Dauerhaft; scheitert Dauerhaft, kommt der alte Lauf zurück (er passte vorher, also passt er wieder) – das alte Paar bleibt.
// Klappt nicht einmal das, wird der Lauf entfernt, dann nimmt laden() das Paar aus der Sicherung.
// Bei vollem Speicher wird einmal Platz geschaffen (aufgehobener kaputter Stand) und erneut versucht.
export function paarSchreiben(speicher, zustand) {
  const versuch = () => {
    let alt = null;
    try { alt = speicher.getItem(STAND.lauf); } catch { return false; }
    if (!schreiben(speicher, STAND.lauf, zustand.lauf)) return false;
    if (schreiben(speicher, STAND.dauerhaft, zustand.dauerhaft)) return true;
    try {
      if (alt === null) speicher.removeItem(STAND.lauf);
      else speicher.setItem(STAND.lauf, alt);
    } catch {
      try { speicher.removeItem(STAND.lauf); } catch { /* gesperrt */ }
    }
    return false;
  };
  if (versuch()) return true;
  try {
    if (!speicher || speicher.getItem(STAND.kaputt) === null) return false;
    speicher.removeItem(STAND.kaputt);
  } catch {
    return false;
  }
  return versuch();
}
