// LOGIK: Vorlagen auf der Seite „Neuer Durchlauf“ (ab 1.4.0, Wunsch Lukas 15.12.2026: „beim Prestige Presets für
// Charaktere-Ministry-Kombis speichern, mehrere, und benennen“; 5 Stück, für alle).
// dauerhaft.vorlagen = [{ name, ministries: [ids], charaktere: [ids], reihenfolge? }] (bleibt beim Prestige, höchstens REGELN.vorlagenMax).
// ab 1.4.1 (Hotfix, Bug Lukas): ministries = Platz 1, 2, … wie beim Speichern angezeigt, reihenfolge: true. Vorher kamen
// Ministries, die einen Malus ausgleichen, beim Laden automatisch auf Platz 1/2 – alte Vorlagen (ohne Merker) sortieren weiter so.
// Kein HTML, keine Texte, keine Farben.
import { REGELN } from '../inhalte/regeln.js';
import { MINISTRIES } from '../inhalte/ministries/index.js';
import { ALLE_CHARAKTERE } from '../inhalte/mitarbeiter/index.js';
import { auswahlAnzahl } from './charakterauswahl.js';

// Name: Leerzeichen am Rand weg, mehrfache zusammen, 1 bis REGELN.vorlageNameMax Zeichen; sonst null
export function vorlageName(roh) {
  if (typeof roh !== 'string') return null;
  const name = roh.replace(/\s+/g, ' ').trim();
  return name.length >= 1 && [...name].length <= REGELN.vorlageNameMax ? name : null;
}

// Liste aus bekannten, verschiedenen ids (höchstens max)
function idsLesen(roh, bekannt, max) {
  if (!Array.isArray(roh)) return [];
  return [...new Set(roh.filter((id) => typeof id === 'string' && bekannt.includes(id)))].slice(0, max);
}

// Alte oder kaputte Werte aus dem Speicher: nur gültige Vorlagen, höchstens REGELN.vorlagenMax; alte Stände = []
export function vorlagenLesen(roh) {
  if (!Array.isArray(roh)) return [];
  const mIds = MINISTRIES.map((m) => m.id);
  const cIds = ALLE_CHARAKTERE.map((c) => c.id);
  // zu langer Name (z. B. nach einer kleineren Grenze) wird gekürzt, die Vorlage bleibt
  const name = (v) => (typeof v?.name === 'string' ? vorlageName([...v.name.trim()].slice(0, REGELN.vorlageNameMax).join('')) : null);
  return roh.filter((v) => v && typeof v === 'object' && name(v))
    .slice(0, REGELN.vorlagenMax)
    .map((v) => ({ name: name(v), ministries: idsLesen(v.ministries, mIds, mIds.length), charaktere: idsLesen(v.charaktere, cIds, auswahlAnzahl()),
      ...(v.reihenfolge === true ? { reihenfolge: true } : {}) }));
}

// Neue Vorlage anlegen (i fehlt) oder Vorlage i mit der aktuellen Auswahl überschreiben (Name bleibt, wenn name fehlt).
// ministries in Platz-Reihenfolge (Platz 1 zuerst), ab 1.4.1 gemerkt (reihenfolge: true).
// true = gespeichert
export function vorlageSpeichern(zustand, name, ministries, charaktere, i = undefined) {
  const liste = vorlagenLesen(zustand.dauerhaft.vorlagen);
  const alt = i === undefined ? null : liste[i];
  if (i !== undefined && !alt) return false;
  const n = name === undefined && alt ? alt.name : vorlageName(name);
  if (!n) return false;
  const neu = vorlagenLesen([{ name: n, ministries, charaktere, reihenfolge: true }])[0];
  if (alt) liste[i] = neu;
  else if (liste.length < REGELN.vorlagenMax) liste.push(neu);
  else return false;
  zustand.dauerhaft.vorlagen = liste;
  return true;
}

export function vorlageUmbenennen(zustand, i, name) {
  const liste = vorlagenLesen(zustand.dauerhaft.vorlagen);
  const n = vorlageName(name);
  if (!liste[i] || !n) return false;
  liste[i] = { ...liste[i], name: n };
  zustand.dauerhaft.vorlagen = liste;
  return true;
}

export function vorlageLoeschen(zustand, i) {
  const liste = vorlagenLesen(zustand.dauerhaft.vorlagen);
  if (!liste[i]) return false;
  liste.splice(i, 1);
  zustand.dauerhaft.vorlagen = liste;
  return true;
}

// Vorlage laden: nur Ministries, die gerade wählbar sind (höchstens n), und Charaktere, die man hat (höchstens Anzahl).
// fehlen = wie viele aus der Vorlage gerade nicht gehen (Annahme Claude: Plätze bleiben dann leer, Spieler wählt selbst).
export function vorlageAnwenden(vorlage, topf, n, besitz) {
  if (!vorlage) return null;
  const ministries = vorlage.ministries.filter((id) => topf.includes(id)).slice(0, n);
  const charaktere = vorlage.charaktere.filter((id) => besitz.includes(id)).slice(0, auswahlAnzahl());
  const fehlen = (vorlage.ministries.length - ministries.length) + (vorlage.charaktere.length - charaktere.length);
  return { ministries, charaktere, fehlen };
}

// ab 1.4.1: Platz-Reihenfolge auf „Neuer Durchlauf“. fest = Reihenfolge aus einer geladenen Vorlage (oder null);
// gilt, solange genau dieselben Ministries gewählt sind. Sonst auto() (Malus-Ausgleich zuerst, dann nach Stärke).
export function platzReihenfolge(fest, plan, auto) {
  const p = plan || [];
  if (Array.isArray(fest) && fest.length === p.length && new Set(fest).size === fest.length && fest.every((id) => p.includes(id))) return [...fest];
  return auto();
}
