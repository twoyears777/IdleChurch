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

export const MITARBEITER = [hanna, johann, jonas, gerda, mia, lena, martha, tim];

export function mitarbeiterFuer(ministryId) {
  return MITARBEITER.find((m) => m.ministry === ministryId) || null;
}
