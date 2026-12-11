// LOGIK: Event-Belohnungen aus dem Admin-Kalender prüfen (ab 0.92.0, Wunsch Lukas 10.12.2026: Belohnungen im Panel einstellen).
// Gleiche Form wie `belohnungen` in js/inhalte/events/*.js: [{ bis, segen, ultra, episch, je, karten: { <charakter-id>: n } }],
// aufsteigend nach `bis` (Platz bis einschließlich), nur die letzte Staffel darf `bis: null` (alle übrigen Plätze) haben.
// Genutzt vom Spiel (js/logik/serverevents.js) und vom Admin-Panel (admin/js/ansicht/kalender.js). Kein HTML, kein Netz.

export const BELOHNUNG_GRENZEN = { staffeln: 12, platz: 100000, segen: 100000, zufall: 50, karten: 50, kartenArten: 10 };
const FELDER = ['bis', 'segen', 'ultra', 'episch', 'je', 'karten'];

const ganz = (x, min, max) => Number.isInteger(x) && x >= min && x <= max;

// Fehlertext (für das Panel) oder '' wenn alles passt. kartenGueltig(id) → true, wenn es den Charakter gibt.
export function belohnungenFehler(liste, kartenGueltig = () => true) {
  const G = BELOHNUNG_GRENZEN;
  if (!Array.isArray(liste) || liste.length < 1 || liste.length > G.staffeln) return `1 bis ${G.staffeln} Staffeln`;
  let vorher = 0;
  for (let i = 0; i < liste.length; i++) {
    const s = liste[i];
    const nr = `Staffel ${i + 1}`;
    if (!s || typeof s !== 'object' || Array.isArray(s)) return `${nr}: ungültig`;
    if (Object.keys(s).some((k) => !FELDER.includes(k))) return `${nr}: unbekanntes Feld`;
    if (s.bis === null) { if (i !== liste.length - 1) return `${nr}: „alle übrigen“ nur als letzte Staffel`; }
    else if (!ganz(s.bis, 1, G.platz) || s.bis <= vorher) return `${nr}: Platz muss größer als ${vorher} sein`;
    else vorher = s.bis;
    if (!ganz(s.segen ?? 0, 0, G.segen)) return `${nr}: Segen 0 bis ${G.segen}`;
    for (const f of ['ultra', 'episch', 'je']) if (!ganz(s[f] ?? 0, 0, G.zufall)) return `${nr}: ${f} 0 bis ${G.zufall}`;
    if (s.karten !== undefined) {
      if (!s.karten || typeof s.karten !== 'object' || Array.isArray(s.karten)) return `${nr}: Karten ungültig`;
      const arten = Object.entries(s.karten);
      if (arten.length > G.kartenArten) return `${nr}: höchstens ${G.kartenArten} verschiedene Karten`;
      for (const [id, n] of arten) {
        if (!kartenGueltig(id)) return `${nr}: Karte „${id}“ gibt es nicht`;
        if (!ganz(n, 1, G.karten)) return `${nr}: Karte „${id}“ 1 bis ${G.karten}`;
      }
    }
  }
  return '';
}

// Kopie mit allen Feldern (fehlende Zahlen = 0), so wie sie gespeichert wird; leere Karten fallen weg
export function belohnungenSauber(liste) {
  return liste.map((s) => {
    const k = Object.entries(s.karten || {}).filter(([, n]) => n > 0);
    return { bis: s.bis ?? null, segen: s.segen || 0, ultra: s.ultra || 0, episch: s.episch || 0, je: s.je || 0, ...(k.length ? { karten: Object.fromEntries(k) } : {}) };
  });
}
