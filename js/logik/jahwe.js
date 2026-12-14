// LOGIK: Jahwe – „Es werde …“ (ab 1.0.0, Wunsch Lukas; Idee Claude J1). Jahwe erschafft in jedem Durchlauf ein zusätzliches
// Ministry außerhalb der 7er-Rotation (lauf.schoepfung = Ministry-id) auf einem eigenen Platz über den 7 Plätzen.
// Es zählt NICHT für das Prestige (das hängt weiter am 7. Platz) und gilt nur im normalen Spiel (nicht im Event-Lauf/Koop).
// Werte: js/inhalte/mitarbeiter/jahwe.js. Kein HTML, keine Texte, keine Farben.
import JAHWE from '../inhalte/mitarbeiter/jahwe.js';
import { BESONDERE } from '../inhalte/mitarbeiter/index.js';
import { aktivesLevel } from './charakterauswahl.js';
import { charakterStufen } from './formeln.js';

const jahweDa = () => BESONDERE.includes(JAHWE); // Schalter 'dreieinigkeit' (js/logik/dreieinigkeit.js)

export function jahweLevel(zustand) {
  return jahweDa() ? aktivesLevel(zustand, JAHWE.id) : 0;
}

// Ertrags-Faktor des erschaffenen Ministrys für ein Jahwe-Level
export function schoepfungFaktor(level, s = JAHWE.schoepfung) {
  if (!level) return 0;
  const { voll, danach } = charakterStufen(level);
  return Math.round((s.ertragFaktor + voll * s.ertragProStufe + danach * s.ertragProStufeAb11) * 100) / 100;
}

// Platz-Nummer, deren Kosten/Dauer/Ertrag das erschaffene Ministry bekommt
export const schoepfungPlatzWie = () => JAHWE.schoepfung.platzWie;

// Sorgt dafür, dass ein Ministry erschaffen ist (Jahwe im Lauf, noch keins da). verfuegbar = Ministries, die man ziehen darf;
// sind die alle schon auf den Plätzen, erschafft Jahwe eins aus alle (auch ein noch gesperrtes – Vorschlag Claude).
// Rückgabe: id des neu erschaffenen Ministrys oder null.
export function schoepfungPruefen(zustand, verfuegbar, zufall = Math.random, alle = []) {
  const lauf = zustand.lauf;
  if (!jahweLevel(zustand)) return null;
  if (lauf.schoepfung && lauf.ministries?.[lauf.schoepfung]) return null;
  const plaetze = lauf.plaetze || [];
  const frei = (liste) => liste.map((m) => m.id).filter((id) => !plaetze.includes(id));
  const topf = frei(verfuegbar).length ? frei(verfuegbar) : frei(alle);
  if (!topf.length) return null;
  const id = topf[Math.min(topf.length - 1, Math.floor(zufall() * topf.length))];
  lauf.schoepfung = id;
  lauf.ministries[id] = { stufe: 0, fortschritt: 0, automatisch: false };
  return id;
}

// Ist das erschaffene Ministry gerade im Spiel? (Jahwe im Lauf gewählt und Schalter an)
export function schoepfungAktiv(zustand) {
  const id = zustand?.lauf?.schoepfung;
  return !!id && !!zustand.lauf.ministries?.[id] && jahweLevel(zustand) > 0 && !(zustand.lauf.plaetze || []).includes(id);
}
