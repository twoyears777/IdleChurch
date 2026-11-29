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
import david from './david.js';
import daniel from './daniel.js';
import abraham from './abraham.js';
import lazarus from './lazarus.js';

// Mitarbeiter: je einer pro Ministry, kommen mit dem Bauen
export const MITARBEITER = [hanna, johann, jonas, gerda, mia, lena, martha, tim];

// Besondere Charaktere (ab 0.8.0-3): ohne eigenes Ministry, selten, nur aus der Eisentruhe (ab 0.9.0-7 auch selten aus dem Kollekten-Korb)
// David (ab 0.9.0-6) steht im Charakter-Bereich unter dem ersten Ministry und bringt Segen nach Zeit.
// Daniel (ab 0.10.0-4) steht daneben und bringt gewöhnliche Karten nach Zeit.
// Abraham (ab 0.15.0, Sehr Selten) steht ebenfalls im Charakter-Bereich und bringt seltene Karten nach Zeit.
// Lazarus (ab 0.15.0) steht beim Lobpreisgottesdienst (stehtBei) und verstärkt nur dieses Ministry.
export const BESONDERE = [maria, david, daniel, lazarus, abraham];

// Alle Charakter-Karten (für Übersicht und Kartennummern)
export const ALLE_CHARAKTERE = [...MITARBEITER, ...BESONDERE];

export function mitarbeiterFuer(ministryId) {
  return MITARBEITER.find((m) => m.ministry === ministryId) || null;
}

export function charakterFuer(id) {
  return ALLE_CHARAKTERE.find((m) => m.id === id) || null;
}
