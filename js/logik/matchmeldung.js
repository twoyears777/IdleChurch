// LOGIK: Was ein Handy über eine Runde DESERT meldet (ab 1.28.0, Wunsch Lukas 28.12.2026: „wer mit wem gespielt hat“). Nur Zusammenbauen, gesendet wird in js/system/matchmeldung.js.
// Jedes Handy mit Konto meldet beim „Los!“ und am Ende. Der Server legt alles mit derselben Kennung zu einer Runde zusammen (werkzeuge/sql/supabase-1.28.0-match-daten.sql).

// Mit Freunden haben alle dieselbe Kennung: Raumcode und Nummer der Runde. Allein reicht eine zufällige
export const rundenKennung = (code = '', nr = 0) => (code ? `${code}-${nr}` : `solo-${[...crypto.getRandomValues(new Uint8Array(12))].map((b) => b.toString(16).padStart(2, '0')).join('')}`);

// plaetze = [{ name, figur } | { bot, figur }] (bot darf 0 sein: Nummer des Bots), ich = dein Platz darin, ergebnis = null beim Start oder { sek, plaetze: [{ platz, ko }] } in derselben Reihenfolge
export function rundeMeldung({ kennung, art, version = '', ich = 0, plaetze }, ergebnis = null) {
  const m = { kennung, art, version: String(version || ''), ich, plaetze: plaetze.map((p) => (p.bot === undefined ? { name: String(p.name || ''), figur: p.figur } : { bot: true, figur: p.figur })) };
  if (ergebnis) m.ergebnis = { sek: Math.min(999, Math.max(0, Math.round(ergebnis.sek) || 0)), plaetze: ergebnis.plaetze.map((p) => ({ platz: p?.platz || 0, ko: Math.min(9, p?.ko || 0) })) };
  return m;
}
