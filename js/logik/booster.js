// LOGIK: Booster-Packs (ab 0.75.0, Wunsch Lukas). Eine Meldung vom Server kann ein Pack mitbringen (m.booster = id aus
// js/inhalte/booster.js). Beim Aufreißen werden die Karten gezogen (fester Zufall aus main.js), gutgeschrieben und die
// Meldungs-id in dauerhaft.geschenke gemerkt – wie bei Geschenken, damit nichts doppelt ankommt.
// Kein HTML, keine Texte, keine Farben.
import { BOOSTER } from '../inhalte/booster.js';
import { truhenKarten, kartenGeben } from './karten.js';
import { geschenkErhalten } from './geschenk.js';

const MAX_GEMERKT = 100; // wie in geschenk.js

const versuchPruefen = (v) => (Number(v?.id) > 0 && hatBooster(v) ? { id: Number(v.id), booster: v.booster } : null);

// Vor dem Einlösen merken (dauerhaft.boosterVersuch): Der Server zeigt eine eingelöste Meldung nicht noch einmal. Geht seine
// Antwort verloren, holt das Spiel das Pack darüber nach. Rückgabe: gab es für diese Meldung schon einen Versuch?
export function boosterVersuchMerken(zustand, m) {
  const vorher = boosterVersuchOffen(zustand)?.id === Number(m.id);
  zustand.dauerhaft.boosterVersuch = versuchPruefen(m);
  return vorher;
}
// Offener Versuch als Meldung { id, booster } oder null
export function boosterVersuchOffen(zustand) {
  const v = versuchPruefen(zustand.dauerhaft.boosterVersuch);
  return v && !geschenkErhalten(zustand, v.id) ? v : null;
}
// Antwort des Servers: true = Pack geben. „schon“ zählt nur nach einem eigenen früheren Versuch; ohne klare Antwort bleibt er offen.
export function boosterAntwort(zustand, antwort, versucht) {
  if (antwort?.ok || (antwort?.schon && versucht)) return true;
  if (antwort?.schon || (antwort?.fehler && !versucht)) delete zustand.dauerhaft.boosterVersuch;
  return false;
}
// Spielstand prüfen (speicher.js → ergaenzen)
export function boosterErgaenzen(dauerhaft) {
  const v = versuchPruefen(dauerhaft.boosterVersuch);
  if (v) dauerhaft.boosterVersuch = v;
  else delete dauerhaft.boosterVersuch;
}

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
  delete d.boosterVersuch;
  return { booster: b.id, gezogen: gezogen.map((k) => ({ art: k.art, id: k.id })), karten };
}
