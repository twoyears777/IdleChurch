// LOGIK: Geschenke an einzelne Spieler (ab 0.62.1, Wunsch Lukas – z. B. Entschädigung nach einer Bug-Meldung).
// Eine persönliche Meldung vom Server (Tabelle idlechurch_meldungen) kann Segen und Karten mitbringen:
//   m.segen  = ganze Zahl ≥ 0, m.karten = [{ art: 'charakter' | 'ministry', id, anzahl }]
// Jedes Geschenk kommt nur einmal an: die Meldungs-id wird in dauerhaft.geschenke gemerkt (auch wenn das „gesehen“ beim Server
// nicht ankommt und die Meldung beim nächsten Start noch einmal kommt). Segen genau wie eingetragen (ohne 67-Aufrundung).
//   m.reset  = '' | 'jesus' | 'geist' (ab 1.1.0, Wunsch Lukas): setzt die Abklingzeit dieser Fähigkeit zurück (sofort bereit)
// Kein HTML, keine Texte, keine Farben.
import { MINISTRIES } from '../inhalte/ministries/index.js';
import { charakterFuer } from '../inhalte/mitarbeiter/index.js';
import { kartenGeben } from './karten.js';
import { ministryAn } from './schalter.js';

const MAX_SEGEN = 100000; // Sicherheitsnetz (Server prüft dasselbe)
const MAX_ANZAHL = 100; // je Karte
const MAX_GEMERKT = 100; // so viele Geschenk-ids bleiben im Spielstand

// Karten aus der Meldung prüfen: nur Karten, die es im Spiel gibt (ab 1.32.0 ohne Ministries, deren Schalter für dieses Konto aus ist)
function kartenPruefen(liste) {
  if (!Array.isArray(liste)) return [];
  return liste.slice(0, 20).map((k) => {
    if (!k || typeof k.id !== 'string') return null;
    const anzahl = Math.min(MAX_ANZAHL, Math.floor(Number(k.anzahl) || 0));
    if (anzahl < 1) return null;
    if (k.art === 'charakter' && charakterFuer(k.id)?.id === k.id) return { art: 'charakter', id: k.id, anzahl };
    if (k.art === 'ministry' && MINISTRIES.some((m) => m.id === k.id && ministryAn(m))) return { art: 'ministry', id: k.id, anzahl };
    return null;
  }).filter(Boolean);
}

// Abklingzeiten, die eine Meldung zurücksetzen darf (ab 1.1.0): Name → Feld in dauerhaft
const RESETS = { jesus: 'jesusZuletzt', geist: 'geistZuletzt' };
function resetPruefen(r) { return typeof r === 'string' && Object.prototype.hasOwnProperty.call(RESETS, r) ? r : ''; }

// Bringt die Meldung ein Geschenk mit?
export function hatGeschenk(m) {
  return !!m && (Math.floor(Number(m.segen) || 0) > 0 || kartenPruefen(m.karten).length > 0 || !!resetPruefen(m.reset));
}

// Schon bekommen?
export function geschenkErhalten(zustand, id) {
  return (zustand.dauerhaft.geschenke || []).includes(Number(id));
}

// Geschenk gutschreiben. Rückgabe: { segen, karten: [{ art, id, anzahl, neu }], reset } oder null (kein Geschenk / schon bekommen)
export function geschenkGeben(zustand, m) {
  const id = Number(m?.id);
  if (!Number.isFinite(id) || !hatGeschenk(m) || geschenkErhalten(zustand, id)) return null;
  const d = zustand.dauerhaft;
  const segen = Math.min(MAX_SEGEN, Math.max(0, Math.floor(Number(m.segen) || 0)));
  d.segen = (Number(d.segen) || 0) + segen;
  const einzeln = kartenPruefen(m.karten).flatMap((k) => Array.from({ length: k.anzahl }, () => ({ art: k.art, id: k.id })));
  const karten = kartenGeben(zustand, einzeln, { freischalten: true });
  const reset = resetPruefen(m.reset);
  if (reset) d[RESETS[reset]] = 0;
  d.geschenke = [...(d.geschenke || []), id].slice(-MAX_GEMERKT);
  return { segen, karten, reset };
}

// Spielstand prüfen (für speicher.js → ergaenzen). Alte Spielstände: noch keine Geschenke.
export function geschenkeErgaenzen(dauerhaft) {
  const g = Array.isArray(dauerhaft.geschenke) ? dauerhaft.geschenke : [];
  dauerhaft.geschenke = g.map(Number).filter((x) => Number.isFinite(x) && x > 0).slice(-MAX_GEMERKT);
}
