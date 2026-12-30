// LOGIK: Quests zum Selberspielen im Event Arche Noah (ab 1.25.0, Wunsch Lukas 25.12.2026): Tierpaare im Wimmelbild, Laternen mit
// Kette, Kisten vom Elefanten, Arche-Truhe. Werte: js/inhalte/events/arche-2026.js. Gilt nur für Events mit diesen Feldern.
// Ab 1.31.0 auch für „Turmbau zu Babel“ (babel-2026.js): Kamel = Kisten, Turm-Truhe = archeTruhe (ab 1.32.0 „Fang die Ziegel“ statt Wimmelbild).
// Zusatzfelder einer Quest: saat (welche Tiere/Laternen dran sind), ab (Zeit in ms, vorher ruht sie), gefunden (Tiere),
// an (Laternen), kette/zuletzt (Laternen-Kette). Kein HTML, keine Texte, keine Farben.
import { zufallAus } from './zufall.js';
import { minutenBetrag, sterneGutschreiben } from './eventlauf.js';

const MISCH = 1e9;
export const neueSaat = (zufall = Math.random) => Math.floor(zufall() * MISCH);
export function mischen(liste, saat) {
  const z = zufallAus(saat), out = [...liste];
  for (let i = out.length - 1; i > 0; i--) { const k = Math.floor(z() * (i + 1)); [out[i], out[k]] = [out[k], out[i]]; }
  return out;
}
// Quests zum Selberspielen (mit Saat und Pause): ab 1.31.0 „Bau den Turm höher“ (js/logik/turmstapeln.js), ab 1.32.0 „Fang die
// Ziegel“ (ziegelfangen.js), ab 1.33.0 die sechs Minispiele der Events David, Speisung und Jona (js/logik/minispiele.js)
export const SELBST_SPIELEN = ['paare', 'laternen', 'stapeln', 'fangen', 'schleuder', 'schafe', 'brot', 'satt', 'ladung', 'tauchen', 'traum', 'korn', 'kruege', 'tanz', 'meer', 'wolke'];
export const questArt = (stand, art) => stand.lauf.quests?.find((q) => q.art === art) || null;
// Rest der Pause in ms (0 = Quest läuft)
export const questPause = (q, jetzt = Date.now()) => Math.max(0, (q?.ab || 0) - jetzt);

// Neue oder geladene Quest mit den Zusatzfeldern versehen; ab nie weiter weg als die Pause selbst (Uhr verstellt)
export function questErgaenzen(q, vorlage, jetzt = Date.now(), pause = false) {
  if (!SELBST_SPIELEN.includes(q.art)) return q;
  if (!Number.isFinite(q.saat)) q.saat = neueSaat();
  const dauer = (vorlage?.pauseMin || 0) * 60000;
  if (pause && dauer) q.ab = jetzt + dauer;
  if (q.ab !== undefined && !(q.ab <= jetzt + dauer)) q.ab = jetzt + dauer;
  if (q.art === 'paare' && !Array.isArray(q.gefunden)) q.gefunden = [];
  if (q.art === 'laternen' && !Array.isArray(q.an)) q.an = [];
  return q;
}

// ---------- Wimmelbild ----------
export const gesuchteTiere = (q, event) => mischen(event.wimmelTiere, q.saat).slice(0, q.ziel);
export function paarGefunden(stand, event, tier, jetzt = Date.now()) {
  const q = questArt(stand, 'paare');
  if (!q || questPause(q, jetzt) || q.gefunden.includes(tier) || !gesuchteTiere(q, event).includes(tier)) return false;
  q.gefunden.push(tier);
  q.stand = Math.min(q.ziel, q.gefunden.length);
  return true;
}

// ---------- Laternen ----------
// ziel Laternen nebeneinander am Weg (Nummern 0 = unten), damit eine Kette zu schaffen ist
export function dunkleLaternen(q, event, jetzt = Date.now()) {
  if (!q || questPause(q, jetzt)) return [];
  const erste = q.saat % (event.laternen.anzahl - q.ziel + 1);
  return Array.from({ length: q.ziel }, (_, i) => erste + i).filter((n) => !q.an.includes(n));
}
// Rückgabe { sterne, kette, fertig } oder null
export function laterneAnzuenden(stand, event, ministries, nr, jetzt = Date.now()) {
  const q = questArt(stand, 'laternen'), L = event.laternen;
  if (!dunkleLaternen(q, event, jetzt).includes(nr)) return null;
  const vergangen = jetzt - (q.zuletzt || 0);
  q.kette = q.an.length && vergangen >= 0 && vergangen <= L.ketteSek * 1000 ? q.kette + 1 : 1;
  q.zuletzt = jetzt;
  q.an.push(nr);
  q.stand = Math.min(q.ziel, q.an.length);
  const i = Math.min(q.kette, L.minuten.length) - 1;
  const sterne = sterneGutschreiben(stand, minutenBetrag(stand, ministries, L.minuten[i], L.min[i]));
  return { sterne, kette: q.kette, fertig: q.stand >= q.ziel };
}

// ---------- Elefant ----------
// Eine Kiste abladen; true = Elefant leer (dann holt schlittenEinsammeln die Ölzweige)
export function kisteAbladen(stand, event) {
  const n = (Number(stand.event.kisten) || 0) + 1;
  const leer = n >= event.elefantKisten;
  stand.event.kisten = leer ? 0 : n;
  return leer;
}

// ---------- Arche-Truhe ----------
export const paareAnBord = (stand) => Math.max(0, Math.floor(Number(stand.event.anBord) || 0));
export function paarAnBord(stand, event) { if (event.archeTruhe) stand.event.anBord = paareAnBord(stand) + 1; }
export function archeTruheOeffnen(stand, event, ministries) {
  const T = event.archeTruhe;
  if (!T || paareAnBord(stand) < T.paare) return 0;
  stand.event.anBord = paareAnBord(stand) - T.paare;
  return sterneGutschreiben(stand, minutenBetrag(stand, ministries, T.sterneMinuten, T.sterneMin));
}
