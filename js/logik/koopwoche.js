// LOGIK: Koop-Wochenrangliste und Wochen-Belohnung (ab 0.97.0, Wunsch Lukas 12.12.2026).
// Server (werkzeuge/sql/supabase-0.97.0-koop-woche.sql): Woche Mo 00:00 – So 24:00, je Konto der beste Platz, 4 Wochen abholbar,
// je Woche einmal. Das Gerät merkt abgeholte Wochen zusätzlich in dauerhaft.koopWochen (nie doppelt) und vor dem Abholen
// den Versuch in dauerhaft.koopWochenVersuch (Antwort verloren → Server meldet „abgeholt“ → trotzdem gutschreiben, wie bei Events).
// Kein HTML, keine Texte, keine Farben.
import { KOOP } from '../inhalte/koop.js';
import { epischeKarte, kartenGeben } from './karten.js';
import { truheGeschenkt } from './truhen.js';

const MAX_GEMERKT = 20;
const WOCHE = /^\d{4}-\d{2}-\d{2}$/;

// Belohnung für einen Platz (1–10) oder null
export function wochenStaffel(platz) {
  const p = Math.floor(Number(platz));
  if (!(p >= 1)) return null;
  return KOOP.wochenBelohnungen.find((b) => p <= b.bis) || null;
}

// Antwort von idlechurch_koop_wochenpreise prüfen → [{ woche: 'JJJJ-MM-TT', platz }]
export function wochenPreisePruefen(roh) {
  if (!roh?.ok || !Array.isArray(roh.offen)) return [];
  return roh.offen.filter((e) => e && WOCHE.test(e.woche) && wochenStaffel(e.platz))
    .map((e) => ({ woche: e.woche, platz: Math.floor(Number(e.platz)) }));
}

const liste = (d, feld) => (Array.isArray(d[feld]) ? d[feld] : []);
export function wocheAbgeholt(zustand, woche) {
  return liste(zustand.dauerhaft, 'koopWochen').includes(woche);
}
// Rückgabe (ab 1.13.0): gab es schon VOR diesem Aufruf einen Versuch? Nur dann darf „abgeholt“ als eigene, verlorene
// Antwort gelten – sonst zählte der gerade gesetzte Merker mit und ein zweites Gerät bekam die Belohnung doppelt.
export function wocheVersuchMerken(zustand, woche) {
  const d = zustand.dauerhaft;
  const vorher = liste(d, 'koopWochenVersuch').includes(woche);
  if (!vorher) d.koopWochenVersuch = [...liste(d, 'koopWochenVersuch'), woche].slice(-MAX_GEMERKT);
  return vorher;
}
// Server-Antwort aufs Abholen: 'geben' | 'markieren' (woanders schon abgeholt) | 'fehler'
// versucht = Rückgabe von wocheVersuchMerken (Versuch aus einem früheren Anlauf)
export function wocheAntwort(zustand, woche, antwort, versucht = liste(zustand.dauerhaft, 'koopWochenVersuch').includes(woche)) {
  if (antwort?.ok) return 'geben';
  if (antwort?.fehler === 'abgeholt') return versucht ? 'geben' : 'markieren';
  return 'fehler';
}
export function wocheMarkieren(zustand, woche) {
  const d = zustand.dauerhaft;
  if (!wocheAbgeholt(zustand, woche)) d.koopWochen = [...liste(d, 'koopWochen'), woche].slice(-MAX_GEMERKT);
}

// Belohnung gutschreiben: Segen (genau, wie die Koop-Sieg-Belohnung), geschenkte Silbertruhen, zufällige epische Karten.
// → { platz, segen, truhen, karten: [{ art, id, anzahl, neu }], spenden } oder null (schon abgeholt / kein Platz)
export function wocheBelohnen(zustand, woche, platz, zufall = Math.random) {
  const s = wochenStaffel(platz);
  if (!s || !WOCHE.test(woche) || wocheAbgeholt(zustand, woche)) return null;
  wocheMarkieren(zustand, woche);
  const d = zustand.dauerhaft;
  d.segen = (Number(d.segen) || 0) + s.segen;
  let karten = [];
  let spenden = 0;
  for (let i = 0; i < s.silber; i++) {
    const r = truheGeschenkt(zustand, 'silber', zufall);
    if (r) { karten = karten.concat(r.karten); spenden += r.spenden || 0; }
  }
  const epische = [];
  for (let i = 0; i < s.episch; i++) {
    const id = epischeKarte(zustand, zufall);
    if (id) epische.push({ art: 'charakter', id });
  }
  karten = zusammenfassen(karten.concat(kartenGeben(zustand, epische)));
  return { platz: Math.floor(Number(platz)), segen: s.segen, truhen: s.silber, karten, spenden };
}

// gleiche Karten aus mehreren Truhen zu einer Zeile (anzahl addiert, neu wenn eine davon neu war)
function zusammenfassen(karten) {
  const m = new Map();
  for (const k of karten) {
    const key = `${k.art}:${k.id}`;
    const v = m.get(key);
    if (v) { v.anzahl = (v.anzahl || 1) + (k.anzahl || 1); v.neu = v.neu || k.neu; } else m.set(key, { ...k });
  }
  return [...m.values()];
}
// Spielstand prüfen: in speicher.js → ergaenzen (Felder koopWochen/koopWochenVersuch; eigener Code dort, weil spiel.js speicher.js braucht)
