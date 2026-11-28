// INHALT: Liste aller Mitarbeiter-Charaktere.
// Neuer Charakter: Datei anlegen, hier importieren und eintragen.
import hanna from './hanna.js';
import johann from './johann.js';
import jonas from './jonas.js';
import gerda from './gerda.js';
import mia from './mia.js';
import lena from './lena.js';
import martha from './martha.js';
import tim from './tim.js';
import maria from './maria.js';

// Mitarbeiter: je einer pro Ministry, kommen mit dem Bauen
export const MITARBEITER = [hanna, johann, jonas, gerda, mia, lena, martha, tim];

// Besondere Charaktere (ab 0.8.0-3): ohne eigenes Ministry, selten, nur aus der Eisentruhe
export const BESONDERE = [maria];

// Alle Charakter-Karten (für Übersicht und Kartennummern)
export const ALLE_CHARAKTERE = [...MITARBEITER, ...BESONDERE];

export function mitarbeiterFuer(ministryId) {
  return MITARBEITER.find((m) => m.ministry === ministryId) || null;
}

export function charakterFuer(id) {
  return ALLE_CHARAKTERE.find((m) => m.id === id) || null;
}
