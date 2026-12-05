// LOGIK: „67“ auf dem Kontostand (ab 0.46.0, Wunsch Lukas).
// Einmal-Gutschriften werden minimal AUFgerundet (nie ab), sodass der neue Kontostand in der Anzeige eine „67“ zeigt
// (z. B. 1,67M, 67,2K, 3,67aa). Höchstens REGELN.schnapszahlMaxAufschlag des Betrags; klappt es nicht, bleibt der Betrag.
// Kein HTML, keine Texte. Die Ziffern werden wie in js/ansicht/format.js → zahl() gebildet (Test prüft, dass beide gleich sind).
import { REGELN } from '../inhalte/regeln.js';

// Angezeigte Ziffern eines Kontostands ohne Komma und Kürzel (1,67M → "167")
export function anzeigeZiffern(wert) {
  if (!Number.isFinite(wert) || wert < 0) return '';
  if (wert < 1000) {
    if (wert < 10 && wert % 1 !== 0) return wert.toFixed(2).replace('.', '');
    return String(Math.floor(wert));
  }
  let stufe = Math.floor(Math.log10(wert) / 3);
  let basis = wert / Math.pow(1000, stufe);
  if (basis >= 999.995) { stufe += 1; basis = wert / Math.pow(1000, stufe); }
  return basis.toFixed(basis >= 100 ? 1 : 2).replace('.', '');
}

export function zeigt67(wert) {
  return anzeigeZiffern(wert).includes('67');
}

// Kleinster Schritt, um den sich die Anzeige ändert (unter 1000: ganze Zahlen)
function schritt(wert) {
  if (wert < 1000) return 1;
  const stufe = Math.floor(Math.log10(wert) / 3);
  const basis = wert / Math.pow(1000, stufe);
  return Math.pow(1000, stufe) * (basis >= 100 ? 0.1 : 0.01);
}

// Betrag für die Gutschrift: unverändert oder leicht erhöht, damit alt + Betrag eine 67 zeigt.
export function auf67(alt, betrag, maxAufschlag = REGELN.schnapszahlMaxAufschlag) {
  if (!(betrag > 0) || !(maxAufschlag > 0) || !Number.isFinite(alt) || alt < 0) return betrag;
  const ziel = alt + betrag;
  if (!Number.isFinite(ziel) || zeigt67(ziel)) return betrag;
  const grenze = ziel + betrag * maxAufschlag;
  const s = schritt(ziel);
  // Raster der Anzeige ab dem Ziel nach oben ablaufen (Rasterpunkte zeigen genau ihre Ziffern)
  let kandidat = Math.ceil(ziel / s) * s;
  for (let i = 0; i < 2000 && kandidat <= grenze; i++, kandidat = (Math.ceil(ziel / s) + i) * s) {
    if (kandidat >= ziel && zeigt67(kandidat)) return kandidat - alt;
  }
  return betrag;
}

// Segen gutschreiben (mit 67-Aufrundung). Rückgabe: tatsächlich gutgeschriebener Segen
export function segenGutschreiben(zustand, betrag) {
  if (typeof betrag !== 'number' || !(betrag > 0)) return 0;
  const d = zustand.dauerhaft;
  const echt = auf67(Number(d.segen) || 0, betrag);
  d.segen = (Number(d.segen) || 0) + echt;
  return echt;
}
