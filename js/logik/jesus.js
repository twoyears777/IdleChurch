// LOGIK: Jesus' Wunder (ab 0.53.0, Wunsch Lukas).
// Antippen spult die Zeit um wunderSek vor: alle aktiven Ministries laufen mit vollem Ertrag (wie nachholen, aber
// Anteil 1 statt Offline-Anteil), und alle Uhren mit Zeitstempel rücken um dieselbe Zeit vor (Korb, Karren, Pfarrer,
// Zeit-Charaktere, Tempo-Knopf, Eva, Ruth, Paulus-Reise). Nicht verschoben: Mose (Kalendertag), Karten-Shop (feste Uhrzeiten),
// Trades und Events (echte Uhrzeit) – Annahme Claude.
// Zustand: dauerhaft.jesusZuletzt = Zeitpunkt (ms) des letzten Wunders (0 = noch nie, dann sofort bereit).
// Werte in js/inhalte/mitarbeiter/jesus.js. Kein HTML, keine Texte, keine Farben.
import { charakterStufen } from './formeln.js'; // ab 0.86.0
import { aktivesLevel } from './charakterauswahl.js';
import { BESONDERE } from '../inhalte/mitarbeiter/index.js';
import { nachholen } from './spiel.js';

const JESUS = BESONDERE.find((c) => c.jesusWunder) || null;

// Vorspul-Zeit und Abklingzeit (Sek.) für ein Level
export function jesusWerte(level, c = JESUS) {
  const w = c?.jesusWunder;
  if (!w) return { wunderSek: 0, abklingSek: 0 };
  const { voll, danach } = charakterStufen(level); // ab 0.86.0: Lv. 11–30 mit eigenen Schritten
  const minuten = w.minuten + voll * w.minutenProStufe + danach * (w.minutenProStufeAb11 ?? w.minutenProStufe / 2);
  const weniger = voll * w.abklingWenigerProStufe + danach * (w.abklingWenigerProStufeAb11 ?? w.abklingWenigerProStufe / 2);
  return {
    wunderSek: Math.round(minuten * 60),
    abklingSek: Math.round(Math.max(1, w.abklingStunden - weniger) * 3600),
  };
}

// Level im Spielstand (0 = nicht freigeschaltet oder im Durchlauf nicht gewählt)
export function jesusLevel(zustand) {
  return JESUS ? aktivesLevel(zustand, JESUS.id) : 0;
}

// Zustand: 'fehlt' | 'bereit' | 'abklingen', dazu Restsekunden und Anteil (0–1) der Abklingzeit.
// Steht die Uhr des Geräts zurück (jetzt < letztes Wunder), klingt er die volle Zeit ab (wie Eva, Schutz vor Uhr-Tricks).
export function jesusStatus(zustand, jetzt) {
  const level = jesusLevel(zustand);
  if (!level) return { phase: 'fehlt', rest: 0, anteil: 0 };
  const zuletzt = zustand.dauerhaft.jesusZuletzt || 0;
  if (!zuletzt) return { phase: 'bereit', rest: 0, anteil: 1 };
  const { abklingSek } = jesusWerte(level);
  const vergangen = (jetzt - zuletzt) / 1000;
  if (vergangen < 0) { zustand.dauerhaft.jesusZuletzt = jetzt; return { phase: 'abklingen', rest: abklingSek, anteil: 0 }; } // ab 0.69.0: volle Zeit ab jetzt
  if (vergangen < abklingSek) return { phase: 'abklingen', rest: abklingSek - vergangen, anteil: vergangen / abklingSek };
  return { phase: 'bereit', rest: 0, anteil: 1 };
}

// Alle Uhren mit Zeitstempel um ms vorrücken (= Zeitpunkt in die Vergangenheit schieben). 0 bleibt 0 (= „noch nie“).
function uhrenVorruecken(zustand, ms) {
  const d = zustand.dauerhaft;
  for (const feld of ['korbZuletzt', 'karrenZuletzt', 'pfarrerNaechster', 'tempoStart', 'evaStart', 'ruthBereitAb']) {
    if (d[feld] > 0) d[feld] = Math.max(1, d[feld] - ms);
  }
  for (const id of Object.keys(d.zeitSegen || {})) if (d.zeitSegen[id] > 0) d.zeitSegen[id] = Math.max(1, d.zeitSegen[id] - ms);
  if (d.paulusReise?.start > 0) d.paulusReise.start = Math.max(1, d.paulusReise.start - ms);
}

// Wunder wirken. ministries = aktive Ministries des Durchlaufs.
// Rückgabe: { verdient, sek } oder null (nicht bereit).
export function jesusWunder(zustand, ministries, jetzt) {
  if (jesusStatus(zustand, jetzt).phase !== 'bereit') return null;
  const { wunderSek } = jesusWerte(jesusLevel(zustand));
  const ms = wunderSek * 1000;
  zustand.dauerhaft.jesusZuletzt = jetzt;
  const { verdient } = nachholen(zustand, ministries, jetzt - ms, jetzt, { anteil: 1 });
  uhrenVorruecken(zustand, ms);
  return { verdient, sek: wunderSek };
}
