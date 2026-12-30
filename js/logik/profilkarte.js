// LOGIK: Eigene Profil-Karte gestalten (ab 0.82.0, Wunsch Lukas 10.12.2026): Hintergrund, bis zu 3 Lieblingskarten,
// Lieblingsvogel. Gespeichert in dauerhaft.profilKarte (bleibt bei Prestige, geht mit dem Konto in die Wolke; der Server
// liefert es über idlechurch_profil an andere Spieler). Kein HTML, keine Texte, keine Farben. Werte: js/inhalte/profilkarte.js.
import { PROFILKARTE } from '../inhalte/profilkarte.js';
import { MINISTRIES } from '../inhalte/ministries/index.js';
import { ALLE_CHARAKTERE } from '../inhalte/mitarbeiter/index.js';
import { REGELN } from '../inhalte/regeln.js';
import { VOEGEL } from '../inhalte/voegel.js';
import { ministryAn } from './schalter.js'; // ab 1.32.1

const HG = new Map(PROFILKARTE.hintergruende.map((h) => [h.id, h]));
const MINISTRY_IDS = new Set(MINISTRIES.map((m) => m.id));
const CHARAKTER_IDS = new Set(ALLE_CHARAKTERE.map((c) => c.id));
const VOGEL_IDS = new Set(VOEGEL.arten.map((a) => a.id));
const objekt = (x) => (x && typeof x === 'object' && !Array.isArray(x) ? x : {});

export const leereProfilKarte = () => ({ hintergrund: '', karten: [], vogel: '' });

const bekannteKarte = (k) => k && (k.art === 'ministry' ? MINISTRY_IDS.has(k.id) : k.art === 'charakter' && CHARAKTER_IDS.has(k.id));

// Gespeichertes oder vom Server geliefertes lesbar machen: nur bekannte Werte, höchstens 3 Karten, jede einmal.
export function profilKartePruefen(roh) {
  const o = objekt(roh);
  const karten = [];
  for (const k of Array.isArray(o.karten) ? o.karten : []) {
    if (karten.length >= PROFILKARTE.karten) break;
    if (!bekannteKarte(k) || karten.some((x) => x.art === k.art && x.id === k.id)) continue;
    karten.push({ art: k.art, id: k.id });
  }
  return {
    hintergrund: typeof o.hintergrund === 'string' && HG.has(o.hintergrund) ? o.hintergrund : '',
    karten,
    vogel: typeof o.vogel === 'string' && VOGEL_IDS.has(o.vogel) ? o.vogel : '',
  };
}

// Events, bei denen man mitgespielt hat: Event-Stand vorhanden (auch aus der Wolke) oder Event-Belohnung abgeholt.
export function gespielteEvents(dauerhaft, eventStaende = {}) {
  return new Set([...Object.keys(objekt(eventStaende)), ...Object.keys(objekt(dauerhaft?.eventBelohnungen)).filter((id) => dauerhaft.eventBelohnungen[id] === true)]);
}

export function hintergrundFrei(id, gespielt = new Set()) {
  const h = HG.get(id);
  return !!h && (!h.event || gespielt.has(h.event));
}

// Eigene Karten (wie der Server sie fürs Profil liest): Ministries mit frei, Charaktere mit Level ≥ 1.
// Reihenfolge wie „Beste Karten“: höchste Seltenheit zuerst, dann Level, dann Charakter vor Ministry.
export function eigeneKarten(dauerhaft) {
  const rang = (s) => Math.max(0, REGELN.seltenheiten.indexOf(s || 'gewoehnlich'));
  const karten = objekt(dauerhaft?.karten);
  const leute = objekt(dauerhaft?.mitarbeiter);
  const liste = [
    ...ALLE_CHARAKTERE.filter((c) => Number(leute[c.id]?.level) >= 1).map((c, nr) => ({ art: 'charakter', id: c.id, level: Number(leute[c.id].level), selten: rang(c.seltenheit), nr })),
    ...MINISTRIES.filter((m) => ministryAn(m) && karten[m.id]?.frei === true && Number(karten[m.id]?.level) >= 1).map((m, nr) => ({ art: 'ministry', id: m.id, level: Number(karten[m.id].level), selten: rang(m.seltenheit), nr })),
  ];
  return liste
    .sort((a, b) => b.selten - a.selten || b.level - a.level || (a.art === b.art ? a.nr - b.nr : a.art === 'charakter' ? -1 : 1))
    .map(({ art, id }) => ({ art, id }));
}

function karte(dauerhaft) {
  dauerhaft.profilKarte = profilKartePruefen(dauerhaft.profilKarte);
  return dauerhaft.profilKarte;
}

// Rückgabe jeweils: geändert?
export function hintergrundWaehlen(dauerhaft, id, gespielt) {
  const pk = karte(dauerhaft);
  if (!hintergrundFrei(id, gespielt) || pk.hintergrund === id) return false;
  pk.hintergrund = id;
  return true;
}

// Antippen: ausgewählte Karte wieder abwählen, sonst hinten anhängen (nur eigene Karten, höchstens 3)
export function karteUmschalten(dauerhaft, art, id) {
  const pk = karte(dauerhaft);
  const i = pk.karten.findIndex((k) => k.art === art && k.id === id);
  if (i >= 0) { pk.karten.splice(i, 1); return true; }
  const eigene = eigeneKarten(dauerhaft);
  if (!eigene.some((k) => k.art === art && k.id === id)) return false;
  if (pk.karten.length >= PROFILKARTE.karten) { // ab 1.32.1: eine Karte, die gerade nicht im Spiel ist (Schalter aus), macht Platz
    const weg = pk.karten.findIndex((w) => !eigene.some((k) => k.art === w.art && k.id === w.id));
    if (weg < 0) return false;
    pk.karten.splice(weg, 1);
  }
  pk.karten.push({ art, id });
  return true;
}

// Nur entdeckte Vögel; gleicher Vogel nochmal = abwählen; '' = kein Vogel
export function vogelWaehlen(dauerhaft, id) {
  const pk = karte(dauerhaft);
  if (id === '' || id === pk.vogel) { const war = pk.vogel; pk.vogel = ''; return war !== ''; }
  if (!VOGEL_IDS.has(id) || !Array.isArray(dauerhaft.voegel) || !dauerhaft.voegel.includes(id)) return false;
  pk.vogel = id;
  return true;
}
