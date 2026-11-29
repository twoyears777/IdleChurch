// LOGIK: Erfolge – Fortschritt zählen, Stufen erkennen, Belohnung einsammeln.
// Kein HTML, keine Texte, keine Farben. Werte stehen in js/inhalte/erfolge.js.
import { ERFOLGE } from '../inhalte/erfolge.js';

export const ALLE_ERFOLGE = [...ERFOLGE.liste, ERFOLGE.gesamt];

// Wie viele Stufen einer Liste mit diesem Wert erreicht sind
export function erreichteStufen(stufen, wert) {
  let n = 0;
  while (n < stufen.length && wert >= stufen[n]) n++;
  return n;
}

// Segen für Stufe nr (1, 2, 3 …)
export function belohnung(nr) {
  const b = ERFOLGE.belohnungen;
  return b[Math.min(nr, b.length) - 1] ?? 0;
}

// Aktueller Zählerstand eines Erfolgs
export function erfolgWert(zustand, erfolg) {
  const d = zustand.dauerhaft;
  if (erfolg.zaehlt === 'boni') return d.zaehler?.boni || 0;
  // Level-Ups = Level über Level 1, rückwirkend aus dem Spielstand
  if (erfolg.zaehlt === 'charakterLevel') return Object.values(d.mitarbeiter).reduce((s, e) => s + Math.max(0, e.level - 1), 0);
  // ab 0.18.0: verschiedene Karten im Besitz (freigeschaltete Ministry-Karten + vorhandene Charaktere)
  if (erfolg.zaehlt === 'karten') return Object.values(d.karten).filter((k) => k.frei === true).length + Object.keys(d.mitarbeiter).length;
  if (erfolg.zaehlt === 'ministryLevel') return Object.values(d.karten).reduce((s, k) => s + Math.max(0, (k.level || 1) - 1), 0);
  if (erfolg.zaehlt === 'rang') return ERFOLGE.liste.reduce((s, e) => s + erreichteStufen(e.stufen, erfolgWert(zustand, e)), 0);
  return 0;
}

// Alles, was die Ansicht zu einem Erfolg braucht
export function erfolgStand(zustand, erfolg) {
  const wert = erfolgWert(zustand, erfolg);
  const erreicht = erreichteStufen(erfolg.stufen, wert);
  const eingesammelt = Math.min(zustand.dauerhaft.erfolge?.[erfolg.id] || 0, erreicht);
  const fertig = erreicht >= erfolg.stufen.length;
  const ziel = fertig ? erfolg.stufen[erfolg.stufen.length - 1] : erfolg.stufen[erreicht];
  // Balken zeigt den Gesamtstand passend zur Zahl „wert / ziel“ (ab 0.9.0)
  const anteil = fertig ? 1 : Math.max(0, Math.min(1, ziel > 0 ? wert / ziel : 0));
  return {
    erfolg, wert, erreicht, eingesammelt, fertig, ziel, anteil,
    stufenGesamt: erfolg.stufen.length,
    offen: erreicht - eingesammelt,                     // so viele Stufen warten aufs Einsammeln
    naechsteBelohnung: belohnung(eingesammelt < erreicht ? eingesammelt + 1 : Math.min(erreicht + 1, erfolg.stufen.length)),
  };
}

// Alle Stufen eines Erfolgs für das Detail-Fenster (ab 0.9.0-4).
// status: 'eingesammelt' | 'bereit' (erreicht, wartet aufs Einsammeln) | 'aktuell' (nächstes Ziel) | 'gesperrt'
export function erfolgStufen(zustand, erfolg) {
  const s = erfolgStand(zustand, erfolg);
  return erfolg.stufen.map((ziel, i) => {
    const nr = i + 1;
    const status = nr <= s.eingesammelt ? 'eingesammelt' : nr <= s.erreicht ? 'bereit' : nr === s.erreicht + 1 ? 'aktuell' : 'gesperrt';
    const anteil = status === 'aktuell' ? Math.max(0, Math.min(1, ziel > 0 ? s.wert / ziel : 0)) : status === 'gesperrt' ? 0 : 1;
    return { nr, ziel, segen: belohnung(nr), status, anteil, naechsteBereit: status === 'bereit' && nr === s.eingesammelt + 1 };
  });
}

export function erfolgFuer(id) {
  return ALLE_ERFOLGE.find((e) => e.id === id) || null;
}

export function alleErfolgStaende(zustand) {
  return ALLE_ERFOLGE.map((e) => erfolgStand(zustand, e));
}

// Nächste erreichte Stufe einsammeln: gibt den Segen zurück (0 = nichts einzusammeln)
export function erfolgEinsammeln(zustand, erfolgId) {
  const erfolg = ALLE_ERFOLGE.find((e) => e.id === erfolgId);
  if (!erfolg) return 0;
  const s = erfolgStand(zustand, erfolg);
  if (s.offen <= 0) return 0;
  const segen = belohnung(s.eingesammelt + 1);
  zustand.dauerhaft.erfolge[erfolg.id] = s.eingesammelt + 1;
  zustand.dauerhaft.segen += segen;
  return segen;
}

export function etwasEinsammelbar(zustand) {
  return alleErfolgStaende(zustand).some((s) => s.offen > 0);
}
