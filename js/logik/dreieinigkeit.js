// LOGIK: Dreieinigkeit (ab 1.0.0, Wunsch Lukas 14.12.2026): Schalter 'dreieinigkeit' blendet Jahwe und den Heiligen Geist ein,
// Mini-Event bis 31.12.2026 (alle drei Legendären besitzen → Profil-Hintergrund + Ladebildschirm).
// Kein HTML, keine Texte, keine Farben. Werte: js/inhalte/dreieinigkeit.js.
import { BESONDERE, ALLE_CHARAKTERE } from '../inhalte/mitarbeiter/index.js';
import { DREIEINIGKEIT } from '../inhalte/dreieinigkeit.js';
import { schalterAn } from './schalter.js';

const MIT_SCHALTER = BESONDERE.filter((c) => c.schalter); // Stand beim Laden: alle Charaktere hinter einem Schalter

// Charaktere mit schalter: nur in BESONDERE/ALLE_CHARAKTERE, solange ihr Schalter an ist (kein Spoiler in Album, Shop,
// Truhen, Welt). Die Listen werden an Ort und Stelle geändert, damit alle Module denselben Stand sehen.
// Rückgabe: true, wenn sich etwas geändert hat (dann Welt neu bauen).
export function schalterCharaktereAnwenden() {
  let geaendert = false;
  for (const c of MIT_SCHALTER) {
    const an = schalterAn(c.schalter);
    for (const liste of [BESONDERE, ALLE_CHARAKTERE]) {
      const i = liste.indexOf(c);
      if (an && i < 0) { liste.push(c); geaendert = true; }
      if (!an && i >= 0) { liste.splice(i, 1); geaendert = true; }
    }
  }
  return geaendert;
}

const dreieinigkeitAn = () => schalterAn('dreieinigkeit');

// Mini-Event läuft: Schalter an und vor dem Ende
export function dreieinigkeitLaeuft(jetzt = Date.now()) {
  return dreieinigkeitAn() && jetzt < Date.parse(DREIEINIGKEIT.ende);
}
export const dreieinigkeitRestMs = (jetzt = Date.now()) => Math.max(0, Date.parse(DREIEINIGKEIT.ende) - jetzt);

// Welche der drei man hat: [{ id, hat }]
export function dreieinigkeitStand(zustand) {
  return DREIEINIGKEIT.charaktere.map((id) => ({ id, hat: !!zustand?.dauerhaft?.mitarbeiter?.[id] }));
}
export const alleDreiDa = (zustand) => dreieinigkeitStand(zustand).every((s) => s.hat);
export const dreieinigkeitGeschafft = (zustand) => zustand?.dauerhaft?.eventBelohnungen?.[DREIEINIGKEIT.id] === true;

// Prüfen (bei jedem Anzeigen/Karten-Erhalt): im Event alle drei da → Belohnung freischalten. Rückgabe: true = gerade geschafft.
export function dreieinigkeitPruefen(zustand, jetzt = Date.now()) {
  if (dreieinigkeitGeschafft(zustand) || !dreieinigkeitLaeuft(jetzt) || !alleDreiDa(zustand)) return false;
  zustand.dauerhaft.eventBelohnungen = { ...(zustand.dauerhaft.eventBelohnungen || {}), [DREIEINIGKEIT.id]: true };
  return true;
}

// Ids der Legendären, die man noch nicht hat (für die Garantie in der Goldtruhe); null = keine Vorgabe.
// ab 1.41.0 dauerhaft (Go Lukas 01.01.2027), vorher nur während des Mini-Events
export function fehlendeLegendaere(zustand) {
  if (!DREIEINIGKEIT.garantieFehlende || !dreieinigkeitAn()) return null;
  const fehlt = dreieinigkeitStand(zustand).filter((s) => !s.hat).map((s) => s.id).filter((id) => BESONDERE.some((c) => c.id === id));
  return fehlt.length ? fehlt : null;
}
