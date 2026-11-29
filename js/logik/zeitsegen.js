// LOGIK: Segen nach Zeit (ab 0.9.0-6, König David).
// Charaktere mit `zeitSegen` (js/inhalte/mitarbeiter/*.js) bringen alle x Minuten Segen.
// Ist die Zeit um, wartet der Segen, bis er eingesammelt wird (er stapelt sich nicht), dann beginnt
// ein neuer Countdown. Die Zeit läuft in echter Zeit, also auch, wenn die App zu ist.
// dauerhaft.zeitSegen[id] = Zeitpunkt (ms), an dem der laufende Countdown begonnen hat.
// Kein HTML, keine Texte, keine Farben.
import { BESONDERE } from '../inhalte/mitarbeiter/index.js';

export const ZEIT_SEGEN_CHARAKTERE = BESONDERE.filter((c) => Array.isArray(c.zeitSegen) && c.zeitSegen.length);

// Werte eines Levels: { segen, sek }. Level außerhalb der Liste: erstes bzw. letztes Level.
export function zeitSegenWert(ma, level) {
  const liste = ma.zeitSegen;
  const e = liste[Math.min(Math.max((level || 1) - 1, 0), liste.length - 1)];
  return { segen: e.segen, sek: e.minuten * 60 };
}

function level(zustand, ma) {
  return zustand.dauerhaft.mitarbeiter[ma.id]?.level || 0;
}

// Countdown für freigeschaltete Charaktere starten, falls noch keiner läuft (z. B. gerade aus der Truhe).
// Wird in der Spielschleife aufgerufen. Rückgabe: true, wenn etwas gesetzt wurde.
export function zeitSegenPruefen(zustand, jetzt) {
  zustand.dauerhaft.zeitSegen = zustand.dauerhaft.zeitSegen || {};
  let geaendert = false;
  for (const ma of ZEIT_SEGEN_CHARAKTERE) {
    if (level(zustand, ma) > 0 && !(zustand.dauerhaft.zeitSegen[ma.id] > 0)) {
      zustand.dauerhaft.zeitSegen[ma.id] = jetzt;
      geaendert = true;
    }
  }
  return geaendert;
}

// Sekunden bis zum Segen (0 = bereit), null = Charakter noch nicht freigeschaltet.
// Steht die Uhr des Geräts zurück, wartet man höchstens einen ganzen Countdown.
export function zeitSegenRest(zustand, ma, jetzt) {
  const lv = level(zustand, ma);
  if (!lv) return null;
  const { sek } = zeitSegenWert(ma, lv);
  const start = zustand.dauerhaft.zeitSegen?.[ma.id] || jetzt;
  const rest = sek - (jetzt - start) / 1000;
  return Math.min(Math.max(rest, 0), sek);
}

export function zeitSegenBereit(zustand, ma, jetzt) {
  return zeitSegenRest(zustand, ma, jetzt) === 0;
}

// Einsammeln. Rückgabe: Anzahl Segen (0, wenn noch nicht bereit).
export function zeitSegenAbholen(zustand, ma, jetzt) {
  if (!zeitSegenBereit(zustand, ma, jetzt)) return 0;
  const { segen } = zeitSegenWert(ma, level(zustand, ma));
  zustand.dauerhaft.segen += segen;
  zustand.dauerhaft.zeitSegen[ma.id] = jetzt;
  return segen;
}
