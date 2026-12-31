// LOGIK: Einstieg für neue Spieler (ab 1.35.0, Wunsch Lukas 31.12.2026). Kein HTML, kein Netz, kein localStorage.
// Stand in zustand.dauerhaft.einstieg:
//   { start (ms, erster Start), fertig (Anleitung durch oder alter Spielstand), gezaehlt: [Arten, schon gezählt] }
// Nur neue Spielstände bekommen die Anleitung und werden gezählt; alte Spielstände (ohne Eintrag) gelten als fertig.
import { EINSTIEG } from '../inhalte/einstieg.js';

const ARTEN = new Set(EINSTIEG.arten);

export function einstiegNeu(jetzt) {
  return { start: Math.max(0, Number(jetzt) || 0), fertig: false, gezaehlt: [] };
}

// Alter Spielstand ohne Eintrag (oder kaputt) → fertig, nie gezählt
export function einstiegPruefen(roh) {
  if (!roh || typeof roh !== 'object' || Array.isArray(roh)) return { start: 0, fertig: true, alt: true, gezaehlt: [] };
  const start = Number(roh.start);
  return {
    start: Number.isFinite(start) && start > 0 ? start : 0,
    fertig: roh.fertig === true,
    ...(roh.alt === true ? { alt: true } : {}),
    gezaehlt: Array.isArray(roh.gezaehlt) ? [...new Set(roh.gezaehlt.filter((a) => ARTEN.has(a)))] : [],
  };
}

const eintrag = (zustand, i) => zustand.lauf.ministries?.[zustand.lauf.plaetze?.[i]] || null;

// Welche Schritte zeigt der Spielstand als geschafft? (Set der Schritt-Namen, ohne 'ziel')
export function einstiegErreicht(zustand) {
  const p1 = eintrag(zustand, 0) || {};
  const p2 = eintrag(zustand, 1) || {};
  const r = new Set();
  const gebaut2 = (p2.stufe || 0) > 0;
  if ((zustand.lauf.spenden || 0) > 0 || (p1.stufe || 0) > 1 || gebaut2 || p1.automatisch) r.add('muenze');
  if ((p1.stufe || 0) >= EINSTIEG.stufeZiel) r.add('stufe');
  if (gebaut2) r.add('bauen');
  if (p1.automatisch) r.add('auto');
  if ((zustand.dauerhaft.zaehler?.quests || 0) >= 1) r.add('quest');
  // wer schon ein Prestige gemacht hat, hat alles gesehen
  if ((zustand.dauerhaft.prestige || 0) > 0) for (const s of EINSTIEG.schritte) r.add(s);
  return r;
}

// Aktueller Schritt der Anleitung: erster nicht geschaffter in der Reihenfolge, null = keine Anleitung (fertig/alt)
export function einstiegSchritt(zustand) {
  const e = zustand.dauerhaft.einstieg;
  if (!e || e.fertig) return null;
  const erreicht = einstiegErreicht(zustand);
  return EINSTIEG.schritte.find((s) => !erreicht.has(s)) || null;
}

// Quests oben ausblenden? Nur während der Anleitung, vor dem Schritt EINSTIEG.questsAb
export function einstiegOhneQuests(zustand) {
  const s = einstiegSchritt(zustand);
  if (!s) return false;
  return EINSTIEG.schritte.indexOf(s) < EINSTIEG.schritte.indexOf(EINSTIEG.questsAb);
}

// Hinweis „Ziel“ weggetippt (oder nichts mehr zu zeigen) → Anleitung fertig
export function einstiegBeenden(zustand) {
  const e = zustand.dauerhaft.einstieg;
  if (!e || e.fertig) return false;
  e.fertig = true;
  return true;
}

// Kalendertage zwischen zwei Zeitpunkten (lokale Zeit)
export function tageZwischen(von, bis) {
  const a = new Date(von); const b = new Date(bis);
  const t = (d) => Date.UTC(d.getFullYear(), d.getMonth(), d.getDate());
  return Math.round((t(b) - t(a)) / 86400000);
}

// Neue Meilensteine für die Zählung: Arten, die jetzt erreicht und noch nicht gezählt sind. Trägt sie als gezählt ein.
// Rückgabe: Liste der neuen Arten (leer bei alten Spielständen)
export function einstiegMeilensteine(zustand, jetzt) {
  const e = zustand.dauerhaft.einstieg;
  if (!e || e.alt || !e.start) return [];
  const erreicht = einstiegErreicht(zustand);
  const neu = [];
  const pruefen = (art, ok) => { if (ok && !e.gezaehlt.includes(art)) { e.gezaehlt.push(art); neu.push(art); } };
  pruefen('neu', true);
  for (const s of ['muenze', 'stufe', 'bauen', 'auto', 'quest']) pruefen(s, erreicht.has(s));
  pruefen('fertig', e.fertig);
  const tage = tageZwischen(e.start, jetzt);
  pruefen('tag2', tage >= EINSTIEG.tage.tag2);
  pruefen('tag7', tage >= EINSTIEG.tage.tag7);
  pruefen('prestige', (zustand.dauerhaft.prestige || 0) > 0);
  return neu;
}
