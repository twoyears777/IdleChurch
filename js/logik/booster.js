// LOGIK: Booster-Packs (ab 0.75.0, Wunsch Lukas). Eine Meldung vom Server kann ein Pack mitbringen (m.booster = id aus
// js/inhalte/booster.js). Beim Aufreißen werden die Karten gezogen (fester Zufall aus main.js), gutgeschrieben und die
// Meldungs-id in dauerhaft.geschenke gemerkt – wie bei Geschenken, damit nichts doppelt ankommt.
// Kein HTML, keine Texte, keine Farben.
import { BOOSTER } from '../inhalte/booster.js';
import { truhenKarten, kartenGeben } from './karten.js';
import { geschenkErhalten } from './geschenk.js';

const MAX_GEMERKT = 100; // wie in geschenk.js

export function boosterFuer(id) {
  return BOOSTER.find((b) => b.id === id) || null;
}

// Bringt die Meldung ein (bekanntes) Pack mit?
export function hatBooster(m) {
  return !!m && typeof m.booster === 'string' && !!boosterFuer(m.booster);
}

// Pack aufreißen. Rückgabe: { booster, gezogen: [{ art, id }] (einzeln, in Reihenfolge), karten: [{ art, id, anzahl, neu }] }
// oder null (kein Pack / schon bekommen).
export function boosterOeffnen(zustand, m, zufall = Math.random) {
  const id = Number(m?.id);
  if (!Number.isFinite(id) || !hatBooster(m) || geschenkErhalten(zustand, id)) return null;
  const b = boosterFuer(m.booster);
  const gezogen = truhenKarten(zustand, b.karten, b.selteneChance || 0, zufall, b.sehrSelteneChance || 0,
    b.ultraSelteneChance || 0, b.epischeChance || 0);
  const karten = kartenGeben(zustand, gezogen); // wie bei den Truhen
  const d = zustand.dauerhaft;
  d.geschenke = [...(d.geschenke || []), id].slice(-MAX_GEMERKT);
  return { booster: b.id, gezogen: gezogen.map((k) => ({ art: k.art, id: k.id })), karten };
}
