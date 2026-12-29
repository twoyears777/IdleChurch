// LOGIK: Profil-Karte in der Rangliste (ab 0.34.0, Wunsch Lukas: Spieler antippen, kompakt, beste Karten + Statistiken).
// Macht aus der Server-Antwort (RPC idlechurch_profil, js/system/rangliste.js) ein geprüftes Profil:
// Zahlen begrenzen, unbekannte Karten weglassen, die besten Karten wählen. Der Server liefert Werte aus dem
// Spielstand eines anderen Spielers – hier wird nichts ungeprüft übernommen. Kein HTML, keine Texte.
import { REGELN } from '../inhalte/regeln.js';
import { MINISTRIES, ALTE_IDS } from '../inhalte/ministries/index.js';
import { alteIdsUmschreiben } from './werte.js';
import { ALLE_CHARAKTERE } from '../inhalte/mitarbeiter/index.js';
import { hoechstesLevel } from './karten.js';
import { VOEGEL } from '../inhalte/voegel.js';
import { voegelDatumPruefen } from './voegel.js';
import { profilKartePruefen } from './profilkarte.js'; // ab 0.82.0
import { ministryAn } from './schalter.js'; // ab 1.32.0: Ministries hinter Schalter sieht nur, wer ihn an hat

// ab 0.52.4 (Wunsch Lukas 06.12.2026): Schmuck-Abzeichen auf der Profil-Karte, das Lukas einzelnen Konten schenkt
// (Server-Spalte idlechurch_konten.abzeichen). Nur bekannte Abzeichen werden gezeigt.
const PROFIL_ABZEICHEN = ['67'];
export const PROFIL_BESTE_KARTEN = 3; // so viele Karten zeigt die Profil-Karte (Wunsch Lukas: „top 3“)

const ganz = (x) => { const n = Math.floor(Number(x)); return Number.isFinite(n) && n > 0 ? n : 0; };
const objekt = (x) => (x && typeof x === 'object' && !Array.isArray(x) ? x : {});
const VOGEL_IDS = new Set(VOEGEL.arten.map((a) => a.id));
const rang = (seltenheit) => Math.max(0, REGELN.seltenheiten.indexOf(seltenheit || 'gewoehnlich'));

// Karten einer Art mit gültigem Level, in der Reihenfolge der Inhalte (= Kartennummer)
function karten(art, liste, level) {
  return liste
    .filter((k) => Object.prototype.hasOwnProperty.call(level, k.id) && ganz(level[k.id]) >= 1)
    .map((k, nr) => ({ art, id: k.id, level: Math.min(ganz(level[k.id]), hoechstesLevel(art, k.id)), selten: rang(k.seltenheit), nr }));
}

// roh = Antwort des Servers oder null → { name, prestige, platz, stufen, charaktere, ministries, beste: [{ art, id, level }], …, hintergrund, vogel } | null
// beste (ab 0.36.1, Wunsch Lukas): höchste Seltenheit zuerst; bei Gleichstand das höhere Level, dann Charakter vor Ministry, dann Kartennummer.
// optionen (ab 0.82.0, Profil-Karte gestalten): gestaltet = Schalter 'profilkarte' an; eigeneKarte = eigene Auswahl aus dem
// Spielstand auf diesem Gerät (die eigene Karte zeigt Änderungen sofort, nicht erst nach dem Speichern in der Wolke);
// eigeneVoegel = entdeckte Vögel auf diesem Gerät. Ohne gestaltet sieht die Karte aus wie vor 0.82.0.
export function profilAufbereiten(roh, { gestaltet = false, eigeneKarte = null, eigeneVoegel = null } = {}) {
  if (!roh || typeof roh !== 'object' || typeof roh.name !== 'string' || !roh.name.trim()) return null;
  const ministries = karten('ministry', MINISTRIES.filter(ministryAn), alteIdsUmschreiben(objekt(roh.ministries), ALTE_IDS)); // ab 0.44.0: ältere Versionen senden alte ids
  const charaktere = karten('charakter', ALLE_CHARAKTERE, objekt(roh.charaktere));
  const alle = [...charaktere, ...ministries];
  const automatisch = [...alle]
    .sort((a, b) => b.selten - a.selten || b.level - a.level || (a.art === b.art ? a.nr - b.nr : a.art === 'charakter' ? -1 : 1))
    .slice(0, PROFIL_BESTE_KARTEN);
  const pk = gestaltet ? profilKartePruefen(eigeneKarte || roh.profilKarte) : profilKartePruefen(null);
  // Lieblingskarten: nur Karten, die der Spieler laut Server hat, in seiner Reihenfolge; keine gewählt → automatisch
  const gewaehlt = pk.karten.map((w) => alle.find((k) => k.art === w.art && k.id === w.id)).filter(Boolean);
  const beste = (gewaehlt.length ? gewaehlt : automatisch).map(({ art, id, level }) => ({ art, id, level }));
  const voegel = profilVoegel(roh);
  const vogelDa = pk.vogel && (Array.isArray(eigeneVoegel) ? eigeneVoegel : voegel.voegel).includes(pk.vogel);
  return {
    name: roh.name.trim(),
    prestige: ganz(roh.prestige),
    platz: ganz(roh.platz),
    stufen: ganz(roh.stufen),
    charaktere: charaktere.length,
    ministries: ministries.length,
    beste,
    abzeichen: PROFIL_ABZEICHEN.includes(roh.abzeichen) ? roh.abzeichen : null, // ab 0.52.4
    // ab 0.64.0 (Wunsch Lukas): Vogelbuch im Profil – nur bekannte Arten, jede einmal; Datum nur für entdeckte Arten
    ...voegel,
    lieblinge: gewaehlt.length > 0, // ab 0.82.0: Überschrift „Lieblingskarten“ statt „Beste Karten“
    hintergrund: pk.hintergrund, // ab 0.82.0: '' = Standard
    vogel: vogelDa ? pk.vogel : '', // ab 0.82.0: Lieblingsvogel, nur wenn entdeckt
  };
}

function profilVoegel(roh) {
  const voegel = [...new Set((Array.isArray(roh.voegel) ? roh.voegel : []).filter((id) => typeof id === 'string' && VOGEL_IDS.has(id)))];
  const datum = voegelDatumPruefen(roh.voegelDatum);
  for (const id of Object.keys(datum)) if (!voegel.includes(id)) delete datum[id];
  return { voegel, voegelDatum: datum };
}

// Für die Ansicht: Mini-Karten lesen das Level aus einem Zustand. Dieser hier enthält nur die gezeigten Karten
// des anderen Spielers (nie den eigenen Stand), ohne gesammelte Karten → kein Balken, kein „verbesserbar“.
export function profilZustand(profil) {
  const dauerhaft = { karten: {}, mitarbeiter: {} };
  for (const k of profil.beste) (k.art === 'ministry' ? dauerhaft.karten : dauerhaft.mitarbeiter)[k.id] = { level: k.level, anzahl: 0, frei: true };
  return { dauerhaft };
}
