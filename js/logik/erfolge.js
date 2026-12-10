// LOGIK: Erfolge – Fortschritt zählen, Stufen erkennen, Belohnung einsammeln.
// Kein HTML, keine Texte, keine Farben. Werte stehen in js/inhalte/erfolge.js.
import { ERFOLGE } from '../inhalte/erfolge.js';
import { kartenGeben, selteneKarte, epischeKarte } from './karten.js';
import { segenGutschreiben } from './schnapszahl.js'; // ab 0.46.0: 67-Aufrundung

export const ALLE_ERFOLGE = [...ERFOLGE.liste, ERFOLGE.gesamt];

// Wie viele Stufen einer Liste mit diesem Wert erreicht sind
export function erreichteStufen(stufen, wert) {
  let n = 0;
  while (n < stufen.length && wert >= stufen[n]) n++;
  return n;
}

// Segen für Stufe nr (1, 2, 3 …); ab 0.78.0 kann ein Erfolg eine eigene Tabelle haben (erfolg.belohnungen)
export function belohnung(nr, erfolg) {
  const b = erfolg?.belohnungen || ERFOLGE.belohnungen;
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
  // ab 0.33.0: Prestige zählt ab der heutigen Prestige-Stufe (rückwirkend), Quests und Events ab 0 (eigene Zähler)
  if (erfolg.zaehlt === 'prestige') return d.prestige || 0;
  if (erfolg.zaehlt === 'quests') return d.zaehler?.quests || 0;
  if (erfolg.zaehlt === 'eventTop10') return d.zaehler?.eventTop10 || 0;
  // ab 0.33.0 (Vogel-Update): entdeckte Vogelarten = Länge von dauerhaft.voegel; fehlt das Feld (noch), zählt 0
  if (erfolg.zaehlt === 'voegel') return Array.isArray(d.voegel) ? new Set(d.voegel).size : 0;
  if (erfolg.zaehlt === 'rang') return ERFOLGE.liste.reduce((s, e) => s + erreichteStufen(e.stufen, erfolgWert(zustand, e)), 0);
  return 0;
}

// ab 0.33.0: Seltenheit der Karte, die Stufe nr zusätzlich zum Segen gibt (null = keine Karte)
export function stufeKarte(erfolg, nr) {
  return (erfolg.karten || []).find((k) => k.stufe === nr)?.seltenheit || null;
}

// ab 0.33.0: dauerhaften Erfolgs-Zähler erhöhen (quests, eventTop10). Bleibt bei Prestige.
export function erfolgZaehlen(zustand, art, menge = 1) {
  if (!(menge > 0)) return;
  const d = zustand.dauerhaft;
  if (!d.zaehler || typeof d.zaehler !== 'object') d.zaehler = { boni: 0 };
  d.zaehler[art] = (d.zaehler[art] || 0) + menge;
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
    naechsteBelohnung: belohnung(naechsteNr(eingesammelt, erreicht, erfolg), erfolg),
    naechsteKarte: stufeKarte(erfolg, naechsteNr(eingesammelt, erreicht, erfolg)), // ab 0.33.0: Seltenheit oder null
  };
}

// Stufe, deren Belohnung als Nächstes angezeigt wird: die nächste einsammelbare, sonst das nächste Ziel
function naechsteNr(eingesammelt, erreicht, erfolg) {
  return eingesammelt < erreicht ? eingesammelt + 1 : Math.min(erreicht + 1, erfolg.stufen.length);
}

// Alle Stufen eines Erfolgs für das Detail-Fenster (ab 0.9.0-4).
// status: 'eingesammelt' | 'bereit' (erreicht, wartet aufs Einsammeln) | 'aktuell' (nächstes Ziel) | 'gesperrt'
export function erfolgStufen(zustand, erfolg) {
  const s = erfolgStand(zustand, erfolg);
  return erfolg.stufen.map((ziel, i) => {
    const nr = i + 1;
    const status = nr <= s.eingesammelt ? 'eingesammelt' : nr <= s.erreicht ? 'bereit' : nr === s.erreicht + 1 ? 'aktuell' : 'gesperrt';
    const anteil = status === 'aktuell' ? Math.max(0, Math.min(1, ziel > 0 ? s.wert / ziel : 0)) : status === 'gesperrt' ? 0 : 1;
    return { nr, ziel, segen: belohnung(nr, erfolg), karte: stufeKarte(erfolg, nr), status, anteil, naechsteBereit: status === 'bereit' && nr === s.eingesammelt + 1 };
  });
}

export function erfolgFuer(id) {
  return ALLE_ERFOLGE.find((e) => e.id === id) || null;
}

export function alleErfolgStaende(zustand) {
  return ALLE_ERFOLGE.map((e) => erfolgStand(zustand, e));
}

// Nächste erreichte Stufe einsammeln. Rückgabe { nr, segen, karten } oder null (nichts einzusammeln).
// ab 0.33.0: Stufen mit Karte geben zusätzlich eine zufällige Karte der Seltenheit (nicht auf dem höchsten Level,
// wie in Truhen). Ist keine solche Karte mehr sinnvoll, gibt es stattdessen ERFOLGE.karteErsatzSegen.
export function erfolgAbholen(zustand, erfolgId, zufall = Math.random) {
  const erfolg = ALLE_ERFOLGE.find((e) => e.id === erfolgId);
  if (!erfolg) return null;
  const s = erfolgStand(zustand, erfolg);
  if (s.offen <= 0) return null;
  const nr = s.eingesammelt + 1;
  let segen = belohnung(nr, erfolg);
  let karten = [];
  const seltenheit = stufeKarte(erfolg, nr);
  if (seltenheit) {
    const karte = seltenheit === 'episch'
      ? ((id) => (id ? { art: 'charakter', id } : null))(epischeKarte(zustand, zufall))
      : selteneKarte(zustand, zufall, seltenheit);
    if (karte) karten = kartenGeben(zustand, [karte]);
    else segen += ERFOLGE.karteErsatzSegen[seltenheit] || 0;
  }
  zustand.dauerhaft.erfolge[erfolg.id] = nr;
  segen = segenGutschreiben(zustand, segen);
  return { nr, segen, karten };
}

// Wie erfolgAbholen, gibt nur den Segen zurück (0 = nichts einzusammeln)
export function erfolgEinsammeln(zustand, erfolgId, zufall = Math.random) {
  return erfolgAbholen(zustand, erfolgId, zufall)?.segen || 0;
}

export function etwasEinsammelbar(zustand) {
  return alleErfolgStaende(zustand).some((s) => s.offen > 0);
}
