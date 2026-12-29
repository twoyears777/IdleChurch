// LOGIK: Quest „Fang die Ziegel“ im Event Turmbau zu Babel (ab 1.32.0, Wunsch Lukas 29.12.2026: neues Minispiel statt dem
// Suchspiel, Wahl „Ziegel fangen“). Vom Kran fallen Ziegel und Krüge, unten fängt ein Korb. Jeder gefangene Ziegel zählt für die
// Quest (q.stand, bleibt zwischen den Runden) und bringt sofort Ziegel: Grundbetrag × Combo-Faktor. Patzer (Ziegel fällt runter
// oder Krug im Korb) kosten ein Leben und die Combo. Längen in Anteilen der Spielbreite (0 … 1), Höhen in Anteilen der Spielhöhe.
// Werte: event.fangen in js/inhalte/events/babel-2026.js. Kein HTML, keine Texte, keine Farben.
import { minutenBetrag, sterneGutschreiben } from './eventlauf.js';
import { questArt, questPause } from './archequests.js';

// Combo-Faktor: so viele Stufen aus event.fangen.stufen, wie die Combo (gefangen in Folge ohne Patzer) erreicht hat
export function fangFaktor(event, kombo) {
  return Math.max(1, event.fangen.stufen.filter((s) => kombo >= s).length);
}

// Tempo nach gefangenen Ziegeln dieser Runde: fall = Bildhöhen je Sekunde, abstand = Sekunden bis zum nächsten Teil,
// krug = Anteil der Krüge. Wird bis event.fangen.vollNach gleichmäßig schwerer.
export function fangTempo(event, n) {
  const F = event.fangen, k = Math.min(1, Math.max(0, n / Math.max(1, F.vollNach)));
  const z = ([a, b]) => a + (b - a) * k;
  return { fall: z(F.tempo), abstand: z(F.abstand), krug: z(F.krug) };
}

// Wo fällt das nächste Teil? Nicht weiter als event.fangen.sprung vom letzten weg (sonst ist es nicht zu schaffen), im Rand drin.
export function naechsterOrt(event, vorher, zufall = Math.random) {
  const F = event.fangen;
  return Math.min(1 - F.rand, Math.max(F.rand, vorher + (zufall() * 2 - 1) * F.sprung));
}

// Landet ein Teil im Korb? dx = Abstand der Mitten, korb und teil = Breiten (Anteile der Spielbreite). Das Teil muss mit
// mindestens der Hälfte über dem Korb sein.
export const imKorb = (dx, korb, teil) => Math.abs(dx) <= (korb + teil * 0.5) / 2;

// Ziegel gefangen: kombo = Combo nach diesem Fang. Rückgabe { sterne, faktor, fertig } oder null (Quest ruht, fehlt oder ist voll)
export function ziegelGefangen(stand, event, ministries, kombo, jetzt = Date.now()) {
  const q = questArt(stand, 'fangen'), F = event.fangen;
  if (!q || !F || questPause(q, jetzt) || q.stand >= q.ziel) return null;
  q.stand = Math.min(q.ziel, q.stand + 1);
  const faktor = fangFaktor(event, kombo);
  const sterne = sterneGutschreiben(stand, minutenBetrag(stand, ministries, F.minuten * faktor, F.min * faktor));
  return { sterne, faktor, fertig: q.stand >= q.ziel };
}
