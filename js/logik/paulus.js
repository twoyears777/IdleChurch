// LOGIK: Paulus „Mission“ (ab 0.32.0, Wunsch Lukas).
// Solange Paulus da ist, wird das Bauen neuer Ministries billiger (nur der Baupreis eines Platzes, nicht Stufen/AUTO;
// nur im Hauptspiel – im Event-Lauf gibt es keine Charaktere). Antippen schickt ihn auf Missionsreise:
// dauerhaft.paulusReise = { start } – er ist weg und gibt keinen Rabatt. Die Reise läuft in echter Zeit (auch offline).
// Ist sie um, wartet er mit der Belohnung (verfällt nicht): Antippen bringt mit epischChance eine epische Karte,
// sonst segenMin–segenMax Segen; danach ist er wieder da (Rabatt wieder an, Annahme Claude: erst nach dem Abholen).
// Werte in js/inhalte/mitarbeiter/paulus.js. Zeit und Zufall werden übergeben (Tests). Kein HTML, keine Texte, keine Farben.
import { aktivesLevel } from './charakterauswahl.js';
import { BESONDERE } from '../inhalte/mitarbeiter/index.js';
import { baukostenRabatt } from './formeln.js';
import { epischeKarte, kartenGeben } from './karten.js';
import { segenGutschreiben } from './schnapszahl.js'; // ab 0.46.0: 67-Aufrundung

// Der Charakter mit der Missionsreise (Paulus)
export const PAULUS = BESONDERE.find((c) => c.paulusMission) || null;

// Level von Paulus im Spielstand (0 = nicht freigeschaltet)
function paulusLevel(zustand) {
  return PAULUS ? aktivesLevel(zustand, PAULUS.id) : 0; // ab 0.38.0: nur, wenn im Durchlauf gewählt
}

// Rabatt (Anteil 0–1) und Reisedauer (Sek.) für ein Level
export function paulusWerte(level, c = PAULUS) {
  const m = c?.paulusMission;
  if (!m) return { rabatt: 0, reiseSek: 0 };
  const lv = Math.max(1, Math.floor(level || 1));
  const stunden = Math.max(m.reiseMinStunden ?? 0, m.reiseStunden - m.reiseKuerzerProStufe * (lv - 1));
  return { rabatt: baukostenRabatt(m, lv), reiseSek: Math.round(stunden * 3600) };
}

// Zustand: 'fehlt' (kein Paulus) | 'da' | 'unterwegs' | 'zurueck' (wartet mit Belohnung), dazu Restsekunden und Anteil (0–1) der Reise.
// Steht die Uhr des Geräts zurück (jetzt < Start), gilt er als gerade losgegangen (Rest höchstens eine volle Reise).
export function paulusStatus(zustand, jetzt) {
  const level = paulusLevel(zustand);
  if (!level) return { phase: 'fehlt', rest: 0, anteil: 0 };
  const reise = zustand.dauerhaft.paulusReise;
  if (!reise) return { phase: 'da', rest: 0, anteil: 0 };
  const { reiseSek } = paulusWerte(level);
  if (reise.start > jetzt && Number.isFinite(jetzt)) reise.start = jetzt; // ab 0.69.0: volle Reise ab jetzt statt hängen
  const vergangen = Math.max(0, (jetzt - (reise.start || 0)) / 1000);
  if (vergangen < reiseSek) return { phase: 'unterwegs', rest: reiseSek - vergangen, anteil: vergangen / reiseSek };
  return { phase: 'zurueck', rest: 0, anteil: 1 };
}

// Faktor auf den Baupreis neuer Plätze (1 = voll). Nur wenn Paulus da ist (nicht auf Reise, Belohnung abgeholt).
export function paulusBauFaktor(zustand) {
  const level = paulusLevel(zustand);
  if (!level || zustand.event || zustand.dauerhaft.paulusReise) return 1;
  return 1 - paulusWerte(level).rabatt;
}

// Auf Missionsreise schicken. Rückgabe: true, wenn er losgegangen ist.
export function paulusLosschicken(zustand, jetzt) {
  if (paulusStatus(zustand, jetzt).phase !== 'da') return false;
  zustand.dauerhaft.paulusReise = { start: jetzt };
  return true;
}

// Belohnung abholen (nur wenn er zurück ist). Rückgabe: null oder { segen, karten } (karten wie kartenGeben).
// Gibt es keine sinnvolle epische Karte mehr (alle auf dem höchsten Level), kommt Segen.
export function paulusAbholen(zustand, jetzt, zufall = Math.random) {
  if (paulusStatus(zustand, jetzt).phase !== 'zurueck') return null;
  const m = PAULUS.paulusMission;
  zustand.dauerhaft.paulusReise = null;
  if (zufall() < m.epischChance) {
    const id = epischeKarte(zustand, zufall);
    if (id) return { segen: 0, karten: kartenGeben(zustand, [{ art: 'charakter', id }]) };
  }
  const segen = segenGutschreiben(zustand, m.segenMin + Math.min(m.segenMax - m.segenMin, Math.floor(zufall() * (m.segenMax - m.segenMin + 1))));
  return { segen, karten: [] };
}
