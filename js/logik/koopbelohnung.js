// LOGIK: Sieg-Belohnung im Koop (ab 0.87.0, Wunsch Lukas: „1 Pack und 50 Segen“) – eigene kleine Datei, weil speicher.js
// koopBelohntErgaenzen braucht (koop.js selbst nutzt speicher.js). Der Server lässt die Belohnung je Konto nur einmal zu
// (RPC idlechurch_koop_belohnung); das Gerät merkt die Partie-id zusätzlich in dauerhaft.koopBelohnt, damit nie doppelt.
// Kein HTML, keine Texte, keine Farben.
import { KOOP } from '../inhalte/koop.js';
import { BOOSTER } from '../inhalte/booster.js';
import { truhenKarten, kartenGeben } from './karten.js';

const MAX_GEMERKT = 50;

export function koopBelohnt(zustand, partieId) {
  return (zustand.dauerhaft.koopBelohnt || []).includes(Number(partieId));
}

// Segen (genau, ohne 67-Aufrundung, wie bei Geschenken) + Booster-Pack gutschreiben.
// → { segen, booster, gezogen: [{ art, id }], karten: [{ art, id, anzahl, neu }] } oder null (schon bekommen / ungültig)
export function koopBelohnen(zustand, partieId, zufall = Math.random) {
  const id = Number(partieId);
  if (!Number.isFinite(id) || id <= 0 || koopBelohnt(zustand, id)) return null;
  const d = zustand.dauerhaft;
  const segen = KOOP.belohnung.segen;
  d.segen = (Number(d.segen) || 0) + segen;
  const b = BOOSTER.find((x) => x.id === KOOP.belohnung.booster);
  let gezogen = [];
  let karten = [];
  if (b) {
    gezogen = truhenKarten(zustand, b.karten, b.selteneChance || 0, zufall, b.sehrSelteneChance || 0,
      b.ultraSelteneChance || 0, b.epischeChance || 0);
    karten = kartenGeben(zustand, gezogen);
  }
  d.koopBelohnt = [...(d.koopBelohnt || []), id].slice(-MAX_GEMERKT);
  return { segen, booster: b?.id || null, gezogen: gezogen.map((k) => ({ art: k.art, id: k.id })), karten };
}

// Spielstand prüfen (speicher.js → ergaenzen). Alte Spielstände: noch keine Koop-Siege.
export function koopBelohntErgaenzen(dauerhaft) {
  const l = Array.isArray(dauerhaft.koopBelohnt) ? dauerhaft.koopBelohnt : [];
  dauerhaft.koopBelohnt = l.map(Number).filter((x) => Number.isFinite(x) && x > 0).slice(-MAX_GEMERKT);
}
