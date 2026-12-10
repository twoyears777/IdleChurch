// LOGIK: Ruth „Ähren sammeln“ (ab 0.32.0, Wunsch Lukas). Werte in js/inhalte/mitarbeiter/ruth.js.
// Solange Ruth sammelt (keine Abklingzeit), legt sie von jeder VON HAND eingesammelten Spende (Ministry ohne AUTO antippen,
// main.js → einsammeln) noch einmal Betrag × Faktor in ihren Vorrat. AUTO-Erträge, Offline/Nachholen, Truhen usw. zählen
// nicht (Deutung Vorschlag Claude). Antippen zahlt den Vorrat aus und startet die Abklingzeit; in der Zeit sammelt sie nicht.
// Vorrat = lauf.ruthVorrat (gehört zum Durchlauf: Prestige setzt Spenden zurück), Abklingzeit bis dauerhaft.ruthBereitAb (ms).
// Kein Deckel (Vorschlag Claude): der Vorrat wächst nur durch eigenes Antippen, ist also höchstens so groß wie das, was man
// selbst von Hand eingesammelt hat (× Faktor) – AUTO-Ministries kann man nicht von Hand einsammeln.
// Kein HTML, keine Texte, keine Farben.
import { charakterStufenAbwechselnd } from './formeln.js'; // ab 0.86.0
import { aktivesLevel } from './charakterauswahl.js';
import { BESONDERE } from '../inhalte/mitarbeiter/index.js';
import { spendenGutschreiben } from './spiel.js';

// Der Charakter mit der Fähigkeit (Ruth)
export const RUTH = BESONDERE.find((c) => c.ruthSammeln) || null;

// Faktor und Abklingzeit (Sek.) für ein Level. Steigerung abwechselnd (wie Eva):
// Lv. 2 +Faktor, Lv. 3 −Abklingzeit, Lv. 4 +Faktor, Lv. 5 −Abklingzeit …, nie unter abklingMinMinuten.
export function ruthWerte(level, c = RUTH) {
  const r = c?.ruthSammeln;
  if (!r) return { faktor: 0, abklingSek: 0 };
  const lv = Math.max(1, Math.floor(level || 1));
  const faktorStufen = charakterStufenAbwechselnd(lv, true);   // Lv. 2, 4, 6 … (ab Lv. 11 halb, ab 0.86.0)
  const abklingStufen = charakterStufenAbwechselnd(lv, false); // Lv. 3, 5, 7 …
  return {
    faktor: Math.round((r.faktor + faktorStufen * r.faktorProStufe) * 100) / 100,
    abklingSek: Math.max(r.abklingMinMinuten ?? 0, r.abklingMinuten - abklingStufen * r.abklingProStufe) * 60,
  };
}

// Level von Ruth im Spielstand (0 = nicht freigeschaltet)
function ruthLevel(zustand) {
  return RUTH ? aktivesLevel(zustand, RUTH.id) : 0; // ab 0.38.0: nur, wenn im Durchlauf gewählt
}

// Zustand: 'fehlt' (keine Ruth) | 'sammelt' | 'abklingen', dazu Restsekunden, Anteil (0–1) der Abklingzeit und Vorrat.
// Steht die Uhr des Geräts zurück (Rest länger als die ganze Abklingzeit), sammelt sie wieder.
export function ruthStatus(zustand, jetzt) {
  const level = ruthLevel(zustand);
  const vorrat = zustand.lauf.ruthVorrat || 0;
  if (!level) return { phase: 'fehlt', rest: 0, anteil: 0, vorrat };
  const { abklingSek } = ruthWerte(level);
  const rest = ((zustand.dauerhaft.ruthBereitAb || 0) - jetzt) / 1000;
  if (rest > 0 && rest <= abklingSek) return { phase: 'abklingen', rest, anteil: 1 - rest / abklingSek, vorrat };
  return { phase: 'sammelt', rest: 0, anteil: 1, vorrat };
}

// Von Hand eingesammelter Betrag (nur aus main.js → einsammeln): Ruth legt Betrag × Faktor in den Vorrat.
// Rückgabe: was dazukam (0, wenn Ruth fehlt oder gerade abklingt).
export function ruthSammeln(zustand, betrag, jetzt) {
  if (!(betrag > 0) || !Number.isFinite(betrag)) return 0;
  if (ruthStatus(zustand, jetzt).phase !== 'sammelt') return 0;
  const dazu = betrag * ruthWerte(ruthLevel(zustand)).faktor;
  const neu = (zustand.lauf.ruthVorrat || 0) + dazu;
  zustand.lauf.ruthVorrat = Number.isFinite(neu) ? neu : Number.MAX_VALUE;
  return dazu;
}

// Antippen: zahlt den Vorrat aus (in die Spenden) und startet die Abklingzeit. Rückgabe: ausgezahlter Betrag
// (0 = nichts passiert: keine Ruth, Abklingzeit läuft oder Vorrat leer – dann öffnet die Ansicht ihre Karte).
export function ruthAbholen(zustand, jetzt) {
  const st = ruthStatus(zustand, jetzt);
  if (st.phase !== 'sammelt' || !(st.vorrat > 0)) return 0;
  // ab 0.69.0: Rückgabe = wirklich gutgeschrieben (mit 67-Aufrundung), damit die Zahl über Ruth stimmt (wie Mose/Timotheus)
  const betrag = spendenGutschreiben(zustand, st.vorrat);
  zustand.lauf.ruthVorrat = 0;
  zustand.dauerhaft.ruthBereitAb = jetzt + ruthWerte(ruthLevel(zustand)).abklingSek * 1000;
  return betrag;
}
