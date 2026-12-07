// LOGIK: Kain und Abel (ab 0.57.0, Wunsch Lukas). Ein Charakter mit `braucht` wirkt nur, wenn dieser Charakter auch auf
// dem Feld ist (im Durchlauf gewählt und vorhanden). Ein Charakter mit `nimmtGabe` nimmt diesem Charakter dann alle Boni.
// Kain: braucht Abel, nimmt Abel die Gabe. Ohne Abel bewirkt Kain nichts; mit Abel ruht Abels Segen, Kain bringt viel.
// Kein HTML, keine Texte, keine Farben.
import { BESONDERE } from '../inhalte/mitarbeiter/index.js';
import { aktivesLevel } from './charakterauswahl.js';

// Ist die Gabe dieses Charakters gerade gesperrt? (true = er bewirkt nichts)
export function gabeGesperrt(zustand, ma) {
  if (!ma) return false;
  if (ma.braucht && !aktivesLevel(zustand, ma.braucht)) return true;
  return BESONDERE.some((c) => c.nimmtGabe === ma.id && aktivesLevel(zustand, c.id) > 0 && !(c.braucht && !aktivesLevel(zustand, c.braucht)));
}
