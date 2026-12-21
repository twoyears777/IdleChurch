// LOGIK: Sieg-Belohnung im Koop (ab 0.88.0, Wunsch Lukas: „1 Pack und 50 Segen“) – eigene kleine Datei, weil speicher.js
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

// ab 1.13.0 (Stabilitäts-Check): Abhol-Versuch merken, BEVOR der Server gefragt wird (wie bei Event- und Wochen-Belohnung).
// Der Server markiert vor der Antwort; ging die Antwort verloren (Funkloch, App beendet), kam bisher nur noch „schon“
// zurück und die Belohnung war weg. Rückgabe: gab es schon vor diesem Aufruf einen Versuch?
export function koopVersuchMerken(zustand, partieId) {
  const d = zustand.dauerhaft;
  const id = Number(partieId);
  const l = Array.isArray(d.koopBelohntVersuch) ? d.koopBelohntVersuch : [];
  const vorher = l.includes(id);
  if (!vorher && Number.isFinite(id) && id > 0) d.koopBelohntVersuch = [...l, id].slice(-MAX_GEMERKT);
  return vorher;
}
// Versuche ohne Gutschrift (Antwort ging verloren) – koopmenue.js holt sie beim nächsten Start nach
export function koopVersuchOffen(zustand) {
  const l = zustand.dauerhaft.koopBelohntVersuch;
  return (Array.isArray(l) ? l : []).filter((id) => !koopBelohnt(zustand, id));
}
export function koopVersuchLoeschen(zustand, partieId) {
  const d = zustand.dauerhaft;
  d.koopBelohntVersuch = (Array.isArray(d.koopBelohntVersuch) ? d.koopBelohntVersuch : []).filter((id) => id !== Number(partieId));
}
// Server-Antwort aufs Abholen: 'geben' | 'nichts' (auf einem anderen Gerät schon abgeholt) | 'fehler'
export function koopBelohnungAntwort(antwort, versucht) {
  if (antwort?.ok) return 'geben';
  if (antwort?.schon) return versucht ? 'geben' : 'nichts';
  return 'fehler';
}

// Spielstand prüfen (speicher.js → ergaenzen). Alte Spielstände: noch keine Koop-Siege.
export function koopBelohntErgaenzen(dauerhaft) {
  const sauber = (l) => (Array.isArray(l) ? l : []).map(Number).filter((x) => Number.isFinite(x) && x > 0).slice(-MAX_GEMERKT);
  dauerhaft.koopBelohnt = sauber(dauerhaft.koopBelohnt);
  dauerhaft.koopBelohntVersuch = sauber(dauerhaft.koopBelohntVersuch); // ab 1.13.0
}
