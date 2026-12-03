// INHALT: Hilfsfunktionen für die Texte (aus texte.js ausgelagert, unverändert).
import { REGELN } from '../regeln.js';
export const TEMPO_X = REGELN.tempoFaktor; // ab 0.20.0: Tempo-Faktor aus den Regeln, nicht fest im Text

// Zahl mit Komma, höchstens 2 Nachkommastellen (ab 0.35.0, Prüfungen/Gaben): 1.5 → „1,5“
export const komma = (n) => String(Math.round(n * 100) / 100).replace('.', ',');

// Dauer in Minuten als Text, z. B. 180 → „3 h“, 160 → „2 h 40 min“, 45 → „45 min“ (ab 0.9.0-6)
export const dauerText = (minuten) => {
  const h = Math.floor(minuten / 60), m = Math.round(minuten % 60);
  return h && m ? `${h} h ${m} min` : h ? `${h} h` : `${m} min`;
};
// Countdown-Uhr über König David (ab 0.9.0-6): ab 1 h „2:41 h“, darunter „41:05“
export const uhrText = (sek) => {
  const s = Math.max(0, Math.ceil(sek));
  const h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60), r = s % 60;
  return h ? `${h}:${String(m).padStart(2, '0')} h` : `${m}:${String(r).padStart(2, '0')}`;
};
