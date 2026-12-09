// LOGIK: Tempo-Knopf (Faktor REGELN.tempoFaktor) (ab 0.17.0, Wunsch Lukas 29.11.2026).
// Antippen: alle Ministries auf den Plätzen laufen REGELN.tempoDauerSek lang REGELN.tempoFaktor-mal so schnell,
// danach REGELN.tempoAbklingSek Abklingzeit, bevor man wieder tippen kann.
// Entscheidungen Lukas (Vorschläge Claude, 29.11.2026): Boost und Abklingzeit laufen in echter Zeit weiter,
// auch wenn die App zu ist; offline (nachholen) gibt es kein Tempo.
// Annahme Claude: liegt im dauerhaften Spielstand, ein laufender Boost bleibt also bei Prestige erhalten.
// dauerhaft.tempoStart = Zeitpunkt (ms) des letzten Antippens (0 = noch nie).
// Kein HTML, keine Texte, keine Farben.
import { REGELN } from '../inhalte/regeln.js';
import { abklingWirkung, tempoDauerWirkung } from './pruefungen.js'; // ab 0.35.0

// Zustand des Knopfs: 'bereit' | 'aktiv' | 'abklingen', dazu Restsekunden und Anteil (0–1) der laufenden Phase.
// Ab 0.36.0 (Aufräum-Analyse B9): Steht die Uhr des Geräts zurück (jetzt < Start), klingt der Knopf ab, bis die Zeit den
// Start wieder überholt hat (wie Karren/Korb). Vorher war er dann sofort wieder bereit.
export function tempoStatus(zustand, jetzt) {
  const start = zustand.dauerhaft.tempoStart || 0;
  const vergangen = (jetzt - start) / 1000;
  if (!start) return { phase: 'bereit', rest: 0, anteil: 1 };
  // ab 0.35.0: Gabe des Blasorchesters (hält länger), Prüfung „Abklingzeiten verdoppelt“ / Gabe des Jugendkreises
  const dauer = REGELN.tempoDauerSek * tempoDauerWirkung(zustand);
  const abkling = REGELN.tempoAbklingSek * abklingWirkung(zustand);
  // ab 0.69.0: Start in der Zukunft → Abklingen beginnt jetzt (volle Abklingzeit), statt zu hängen, bis die Zeit aufholt
  if (vergangen < 0) { zustand.dauerhaft.tempoStart = jetzt - dauer * 1000; return { phase: 'abklingen', rest: abkling, anteil: 0 }; }
  if (vergangen < dauer) return { phase: 'aktiv', rest: dauer - vergangen, anteil: vergangen / dauer };
  if (vergangen < dauer + abkling) return { phase: 'abklingen', rest: dauer + abkling - vergangen, anteil: (vergangen - dauer) / abkling };
  return { phase: 'bereit', rest: 0, anteil: 1 };
}

// Faktor für die Geschwindigkeit aller Ministries gerade jetzt (1 = normal).
export function tempoFaktor(zustand, jetzt) {
  return tempoStatus(zustand, jetzt).phase === 'aktiv' ? REGELN.tempoFaktor : 1;
}

// Antippen. Rückgabe: true, wenn der Boost gestartet wurde.
export function tempoStarten(zustand, jetzt) {
  if (tempoStatus(zustand, jetzt).phase !== 'bereit') return false;
  zustand.dauerhaft.tempoStart = jetzt;
  return true;
}
