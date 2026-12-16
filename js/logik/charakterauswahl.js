// LOGIK: Charaktere für den Durchlauf wählen (ab 0.38.0, Wunsch Lukas: „man wählt auch 5 Charaktere für den nächsten
// Lauf aus. Die anderen spielen nicht mit“). Entscheidungen Lukas (04.12.2026): alle Charaktere zählen (auch die
// Mitarbeiter der Ministries und Event-Charaktere), gewählt wird ab dem 1. Prestige auf der Seite „Neuer Durchlauf“.
//
// lauf.charaktere = null → alle Charaktere spielen mit (erster Durchlauf, alte Spielstände bis zum nächsten Prestige)
//                 = [ids] → nur diese wirken, stehen auf dem Feld usw. Höchstens REGELN.charakterAuswahlAnzahl.
// Hat man weniger Charaktere als Plätze, kommen neu gezogene Charaktere im Durchlauf automatisch dazu (charakterNeuImLauf).
// Josua wirkt auf der Auswahlseite selbst immer, wenn man ihn hat (er wirkt vor dem Durchlauf – Annahme Claude).
// Kein HTML, keine Texte, keine Farben. Nur Inhalte importieren (wird von vielen Logik-Dateien benutzt).
import { REGELN } from '../inhalte/regeln.js';
import { ALLE_CHARAKTERE } from '../inhalte/mitarbeiter/index.js';

export const auswahlAnzahl = () => REGELN.charakterAuswahlAnzahl;

// Spielt der Charakter in diesem Durchlauf mit? (unabhängig davon, ob man ihn hat)
export function charakterImLauf(zustand, id) {
  const liste = zustand?.lauf?.charaktere;
  return !Array.isArray(liste) || liste.includes(id);
}

// Eintrag { level, anzahl } eines Charakters, der im Durchlauf mitspielt – sonst undefined. Für alle Wirkungen.
export function aktiverCharakter(zustand, id) {
  const e = zustand?.dauerhaft?.mitarbeiter?.[id];
  return e && charakterImLauf(zustand, id) ? e : undefined;
}

// Level eines mitspielenden Charakters (0 = hat man nicht oder spielt nicht mit)
export function aktivesLevel(zustand, id) {
  return aktiverCharakter(zustand, id)?.level || 0;
}

// Charaktere, die man hat (Reihenfolge wie in der Sammlung)
export function besitzCharaktere(zustand) {
  return ALLE_CHARAKTERE.filter((c) => zustand?.dauerhaft?.mitarbeiter?.[c.id]).map((c) => c.id);
}

function seltenRang(c) {
  const i = REGELN.seltenheiten.indexOf(c?.seltenheit || 'gewoehnlich');
  return i < 0 ? 0 : i;
}

// ab 0.48.0 (Wunsch Lukas): Listen auf „Neuer Durchlauf“ sortieren. art 'level' | 'seltenheit' (sonst Standard-Reihenfolge).
// level(id) / seltenheit(id) liefern die Werte; höchste zuerst, bei Gleichstand das andere Merkmal, dann Standard.
export function auswahlSortieren(ids, art, level, seltenheit) {
  if (art !== 'level' && art !== 'seltenheit') return [...ids];
  const rang = (id) => seltenRang({ seltenheit: seltenheit(id) });
  return ids.map((id, i) => ({ id, i, l: Number(level(id)) || 1, s: rang(id) }))
    .sort((a, b) => (art === 'level' ? b.l - a.l || b.s - a.s : b.s - a.s || b.l - a.l) || a.i - b.i)
    .map((e) => e.id);
}

// ab 0.49.0 (Wunsch Lukas): gewählte Sortierung dauerhaft im Spielstand (dauerhaft.auswahlSortierung = { ministries, charaktere })
export const SORTIERUNGEN = ['standard', 'level', 'seltenheit'];
export function sortierungLesen(roh) {
  const r = roh && typeof roh === 'object' && !Array.isArray(roh) ? roh : {};
  const art = (x) => (SORTIERUNGEN.includes(x) ? x : 'standard');
  return { ministries: art(r.ministries), charaktere: art(r.charaktere) };
}
export function sortierungSetzen(zustand, liste, art) {
  if (!['ministries', 'charaktere'].includes(liste) || !SORTIERUNGEN.includes(art)) return false;
  const s = sortierungLesen(zustand.dauerhaft.auswahlSortierung);
  if (s[liste] === art) return false;
  s[liste] = art;
  zustand.dauerhaft.auswahlSortierung = s;
  return true;
}

// Vorschlag „Empfohlen“ (Vorschlag Claude): Charaktere, die zu den gewählten Ministries passen (Mitarbeiter bzw. stehtBei im
// Plan) oder für alle wirken (ohne Ministry); davon die seltensten, bei Gleichstand höchstes Level, dann Nummer.
// Reicht das nicht für alle Plätze, kommen die übrigen dazu.
export function charakterEmpfehlung(zustand, plan = zustand?.lauf?.plaetze || []) {
  const besitz = besitzCharaktere(zustand).map((id) => ALLE_CHARAKTERE.find((c) => c.id === id));
  const passt = (c) => { const bei = c.ministry || c.stehtBei; return bei ? plan.includes(bei) : true; };
  const wert = (c) => seltenRang(c) * 1000 + (zustand.dauerhaft.mitarbeiter[c.id]?.level || 1);
  const sortiert = [...besitz].sort((a, b) => (Number(passt(b)) - Number(passt(a))) || wert(b) - wert(a)
    || ALLE_CHARAKTERE.indexOf(a) - ALLE_CHARAKTERE.indexOf(b));
  // ab 0.57.0: Charaktere, die einen Partner brauchen (Kain → Abel), nur empfehlen, wenn der Partner auch dabei ist
  let wahl = sortiert.slice(0, auswahlAnzahl());
  const ohnePartner = (liste) => liste.filter((c) => c.braucht && !liste.some((x) => x.id === c.braucht));
  if (ohnePartner(wahl).length) {
    wahl = wahl.filter((c) => !ohnePartner(wahl).includes(c));
    for (const c of sortiert) if (wahl.length < auswahlAnzahl() && !wahl.includes(c) && !c.braucht) wahl.push(c);
  }
  return wahl.map((c) => c.id);
}

// Gültige Auswahl: verschiedene Charaktere, die man hat, genau min(Plätze, Anzahl im Besitz). Sonst null.
export function charakterAuswahlPruefen(zustand, ids) {
  if (!Array.isArray(ids)) return null;
  const besitz = besitzCharaktere(zustand);
  const soll = Math.min(auswahlAnzahl(), besitz.length);
  const liste = [...new Set(ids.filter((id) => typeof id === 'string'))];
  if (liste.length !== soll || liste.length !== ids.length || !liste.every((id) => besitz.includes(id))) return null;
  return liste;
}

// Auf der Auswahlseite einen Charakter antippen: dabei → raus; nicht dabei → rein (wenn noch Platz frei ist).
export function charakterUmschalten(auswahl, id, besitz) {
  if (!besitz.includes(id)) return auswahl;
  if (auswahl.includes(id)) return auswahl.filter((x) => x !== id);
  return auswahl.length < auswahlAnzahl() ? [...auswahl, id] : auswahl;
}

// Neu gezogener Charakter im laufenden Durchlauf: ist noch ein Platz frei, spielt er gleich mit.
export function charakterNeuImLauf(zustand, id) {
  const liste = zustand?.lauf?.charaktere;
  if (Array.isArray(liste) && !liste.includes(id) && liste.length < auswahlAnzahl()) liste.push(id);
}

// Alte oder kaputte Werte aus dem Speicher: null bleibt null, sonst nur bekannte, verschiedene ids (höchstens Anzahl)
// ab 1.5.2: feste Liste vom Laden (mit Charakteren hinter einem Schalter) – sonst wirft ein kurz ausgeschalteter oder noch
// nicht geladener Schalter Jahwe/Geist beim Lesen des Spielstands aus dem Durchlauf.
const FESTE_IDS = ALLE_CHARAKTERE.map((c) => c.id);
export function charaktereLesen(roh) {
  if (!Array.isArray(roh)) return null;
  return [...new Set(roh.filter((id) => FESTE_IDS.includes(id)))].slice(0, auswahlAnzahl());
}
