// SYSTEM: Bittet den Browser, den Speicher dieser App dauerhaft zu behalten (ab 0.54.0, Stabilitäts-Update).
// Ohne diese Bitte darf der Browser localStorage bei wenig Platz von sich aus leeren – dann wäre der Spielstand weg.
// Antwortet der Browser nicht oder kennt er das nicht, passiert nichts.
export function dauerspeicherAnfragen(nav = globalThis.navigator) {
  try {
    const s = nav?.storage;
    if (!s || typeof s.persist !== 'function') return Promise.resolve(false);
    return Promise.resolve(s.persisted?.()).then((schon) => schon || s.persist()).then((ok) => !!ok).catch(() => false);
  } catch {
    return Promise.resolve(false);
  }
}
