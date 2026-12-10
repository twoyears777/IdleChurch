// LOGIK: Evas Tempo zum Antippen (ab 0.21.0, Wunsch Lukas).
// Eva in der Spielwelt antippen: alle Ministries laufen evaBoost.minuten lang evaBoost.faktor-mal so schnell,
// danach evaBoost.abklingMinuten Abklingzeit (Vorschlag Claude). Werte in js/inhalte/mitarbeiter/eva.js.
// Wie der Tempo-Knopf (tempo.js): Zeitstempel dauerhaft.evaStart, wirkt nur in der Spielschleife, beim Nachholen
// (offline) nicht. Annahme Claude: multipliziert sich mit dem Tempo-Knopf und den Geschwindigkeits-Charakteren.
// Kein HTML, keine Texte, keine Farben.
import { charakterStufenAbwechselnd } from './formeln.js'; // ab 0.86.0
import { aktivesLevel } from './charakterauswahl.js';
import { BESONDERE } from '../inhalte/mitarbeiter/index.js';

// Der Charakter mit dem Boost (Eva)
export const EVA = BESONDERE.find((c) => c.evaBoost) || null;

// Dauer (Sek.), Faktor und Abklingzeit (Sek.) für ein Level. Steigerung abwechselnd (Wunsch Lukas):
// Lv. 2 +Dauer, Lv. 3 +Faktor, Lv. 4 +Dauer, Lv. 5 +Faktor …
export function evaWerte(level, c = EVA) {
  const b = c?.evaBoost;
  if (!b) return { dauerSek: 0, faktor: 1, abklingSek: 0 };
  const lv = Math.max(1, Math.floor(level || 1));
  const dauerStufen = charakterStufenAbwechselnd(lv, true);   // Lv. 2, 4, 6 … (ab Lv. 11 halb, ab 0.86.0)
  const faktorStufen = charakterStufenAbwechselnd(lv, false); // Lv. 3, 5, 7 …
  return {
    dauerSek: (b.minuten + dauerStufen * b.dauerProStufe) * 60,
    faktor: Math.round((b.faktor + faktorStufen * b.faktorProStufe) * 100) / 100,
    abklingSek: b.abklingMinuten * 60,
  };
}

// Level von Eva im Spielstand (0 = nicht freigeschaltet)
function evaLevel(zustand) {
  return EVA ? aktivesLevel(zustand, EVA.id) : 0; // ab 0.38.0: nur, wenn im Durchlauf gewählt
}

// Zustand: 'fehlt' (keine Eva) | 'bereit' | 'aktiv' | 'abklingen', dazu Restsekunden und Anteil (0–1) der laufenden Phase.
// Ab 0.36.0 (B9): Steht die Uhr des Geräts zurück (jetzt < Start), klingt Eva ab (vorher sofort wieder bereit).
export function evaStatus(zustand, jetzt) {
  const level = evaLevel(zustand);
  if (!level) return { phase: 'fehlt', rest: 0, anteil: 0 };
  const start = zustand.dauerhaft.evaStart || 0;
  const vergangen = (jetzt - start) / 1000;
  if (!start) return { phase: 'bereit', rest: 0, anteil: 1 };
  const { dauerSek, abklingSek } = evaWerte(level);
  // ab 0.69.0: Start in der Zukunft → Abklingen beginnt jetzt (volle Abklingzeit, wie beim Karren), statt zu hängen,
  // bis die echte Zeit den Start überholt
  if (vergangen < 0) { zustand.dauerhaft.evaStart = jetzt - dauerSek * 1000; return { phase: 'abklingen', rest: abklingSek, anteil: 0 }; }
  if (vergangen < dauerSek) return { phase: 'aktiv', rest: dauerSek - vergangen, anteil: vergangen / dauerSek };
  if (vergangen < dauerSek + abklingSek) return { phase: 'abklingen', rest: dauerSek + abklingSek - vergangen, anteil: (vergangen - dauerSek) / abklingSek };
  return { phase: 'bereit', rest: 0, anteil: 1 };
}

// Faktor für die Geschwindigkeit aller Ministries gerade jetzt (1 = normal). Nur aus der Spielschleife benutzen.
export function evaFaktor(zustand, jetzt) {
  return evaStatus(zustand, jetzt).phase === 'aktiv' ? evaWerte(evaLevel(zustand)).faktor : 1;
}

// Antippen. Rückgabe: true, wenn der Boost gestartet wurde.
export function evaStarten(zustand, jetzt) {
  if (evaStatus(zustand, jetzt).phase !== 'bereit') return false;
  zustand.dauerhaft.evaStart = jetzt;
  return true;
}
