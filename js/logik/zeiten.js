// LOGIK: Prestige-Zeiten fürs Balancing (ab 0.23.0, Auftrag Lukas). Für Spieler unsichtbar.
// Gemessen wird seit dem letzten Prestige bzw. Spielstart: Echtzeit (Uhr) und aktive Zeit (App sichtbar, nur Spielschleife;
// Offline-/Nachhol-Zeit zählt nicht). Liegt in "dauerhaft.zeiten", weil der Lauf beim Prestige zurückgesetzt wird.
// voll = false bei Spielständen von vor 0.23.0 (erste Messung unvollständig → wird nicht gemeldet). Kein HTML, keine Texte.

export function neueZeiten(voll = true) { return { start: 0, aktiv: 0, voll }; }

// eigene Variante: Text-Zahlen werden umgewandelt, 0 und negativ → 0 (anders als nichtNegativ in werte.js)
const zahl = (x) => { const n = Number(x); return Number.isFinite(n) && n > 0 ? n : 0; };

// Alte Spielstände ohne Feld bleiben lesbar (speicher.js → ergaenzen)
export function zeitenPruefen(roh) {
  if (!roh || typeof roh !== 'object') return neueZeiten(false);
  return { start: zahl(roh.start), aktiv: zahl(roh.aktiv), voll: roh.voll === true };
}

// Beim Start: fehlt die Startzeit, beginnt die Messung jetzt
export function zeitenStarten(dauerhaft, jetztMs) {
  if (!dauerhaft.zeiten.start) dauerhaft.zeiten.start = jetztMs;
}

// Aktive Zeit in Sekunden (Spielschleife, dt ist schon auf 1 s begrenzt)
export function zeitAktiv(dauerhaft, dt) { dauerhaft.zeiten.aktiv += zahl(dt); }

const stunden = (x) => Math.round((x / 3600) * 100) / 100;

// Beim Prestige: Messung abschließen und neu beginnen. → { nummer, echtzeitH, aktivH } oder null (unvollständig/ungültig)
export function zeitenAbschliessen(dauerhaft, jetztMs) {
  const z = dauerhaft.zeiten;
  const echt = z.start ? Math.max(0, (jetztMs - z.start) / 1000) : 0;
  const ergebnis = z.voll && z.start
    ? { nummer: dauerhaft.prestige, echtzeitH: stunden(echt), aktivH: stunden(Math.min(z.aktiv, echt || z.aktiv)) }
    : null;
  dauerhaft.zeiten = { start: jetztMs, aktiv: 0, voll: true };
  return ergebnis;
}

// Name für die Tabelle: Spitzname, sonst „anonym #xxxx“ (erste 4 Zeichen der Kennung)
export function meldeName(spitzname, kennung) {
  const n = String(spitzname || '').trim();
  return n || 'anonym #' + String(kennung || '').replace(/-/g, '').slice(0, 4);
}
