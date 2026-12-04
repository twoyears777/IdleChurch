// LOGIK: Kartenübersicht sortieren und Kategorien auf-/zuklappen (ab 0.10.0-8, Wunsch Lukas).
// Sortiert wird immer nur innerhalb einer Kategorie (Ministry-Karten bzw. Charakter-Karten).
// Die Einstellung wird auf dem Gerät gemerkt, getrennt vom Spielstand (kein Teil von Prestige o. Ä.).
// Kein HTML, keine Texte, keine Farben.

import { REGELN } from '../inhalte/regeln.js';
import { lokal } from './ablage.js'; // ab 0.40.3: Speicher sicher (null statt Absturz)

const SCHLUESSEL = 'idlechurch_ansicht';

export const SORTIERUNGEN = ['level', 'seltenheit', 'nummer'];
export const KATEGORIEN = ['ministry', 'charakter'];
// Filter (ab 0.19.2, Wunsch Lukas): einzeln an/aus, kombinierbar.
//  verbesserbar = nur Karten mit genug Karten fürs nächste Level
//  live         = nur was gerade auf dem Feld ist: die 7 Ministries des Durchlaufs und ihre Charaktere
//  ohneFehlende = fehlende Karten (Schattenriss) ausblenden (ab 0.38.0, Wunsch Lukas: Haken „Fehlende zeigen“)
export const FILTER = ['verbesserbar', 'live', 'ohneFehlende'];

// Richtung, mit der eine Sortierung beim ersten Antippen startet (Vorschlag Claude):
// höchstes Level bzw. seltenste Karte zuerst, Nummer aufsteigend. Nochmal antippen dreht um.
const START_RICHTUNG = { level: 'ab', seltenheit: 'ab', nummer: 'auf' };

// ab 0.37.0 (Sammelalbum): Grundeinstellung „Seltenheit“ von gewöhnlich bis episch = Album nach Seltenheit gruppiert
// (Vorschlag Claude). Gemerkte Einstellungen auf dem Gerät bleiben, wie sie sind.
export function neueAnsicht() {
  return { sortierung: 'seltenheit', richtung: 'auf', zu: { ministry: false, charakter: false },
    filter: { verbesserbar: false, live: false, ohneFehlende: false },
    gruppenZu: { ministry: [], charakter: [] } }; // ab 0.38.0: zugeklappte Seltenheits-Gruppen je Bereich
}

// Ungültiges oder Fehlendes wird durch die Grundeinstellung ersetzt
export function ansichtPruefen(roh) {
  const a = neueAnsicht();
  if (!roh || typeof roh !== 'object') return a;
  if (SORTIERUNGEN.includes(roh.sortierung)) {
    a.sortierung = roh.sortierung;
    a.richtung = roh.richtung === 'auf' || roh.richtung === 'ab' ? roh.richtung : START_RICHTUNG[roh.sortierung];
  }
  if (roh.zu && typeof roh.zu === 'object') for (const k of KATEGORIEN) a.zu[k] = roh.zu[k] === true;
  if (roh.filter && typeof roh.filter === 'object') for (const f of FILTER) a.filter[f] = roh.filter[f] === true;
  if (roh.gruppenZu && typeof roh.gruppenZu === 'object') {
    for (const k of KATEGORIEN) {
      const liste = Array.isArray(roh.gruppenZu[k]) ? roh.gruppenZu[k] : [];
      a.gruppenZu[k] = REGELN.seltenheiten.filter((s) => liste.includes(s));
    }
  }
  return a;
}

export function ansichtLaden(speicher = lokal()) {
  try {
    return ansichtPruefen(JSON.parse(speicher?.getItem(SCHLUESSEL) || 'null'));
  } catch {
    return neueAnsicht();
  }
}

export function ansichtSpeichern(ansicht, speicher = lokal()) {
  try {
    speicher?.setItem(SCHLUESSEL, JSON.stringify(ansicht));
    return true;
  } catch {
    return false;
  }
}

// Andere Sortierung antippen: wechselt mit ihrer Start-Richtung. Dieselbe nochmal: Richtung umdrehen.
export function sortierungWaehlen(ansicht, sortierung) {
  if (!SORTIERUNGEN.includes(sortierung)) return ansicht;
  if (ansicht.sortierung === sortierung) return { ...ansicht, richtung: ansicht.richtung === 'auf' ? 'ab' : 'auf' };
  return { ...ansicht, sortierung, richtung: START_RICHTUNG[sortierung] };
}

export function kategorieUmschalten(ansicht, kategorie) {
  if (!KATEGORIEN.includes(kategorie)) return ansicht;
  return { ...ansicht, zu: { ...ansicht.zu, [kategorie]: !ansicht.zu[kategorie] } };
}

export function filterUmschalten(ansicht, filter) {
  if (!FILTER.includes(filter)) return ansicht;
  return { ...ansicht, filter: { ...ansicht.filter, [filter]: !ansicht.filter[filter] } };
}

// Seltenheits-Gruppe eines Bereichs auf-/zuklappen (ab 0.38.0, Wunsch Lukas)
export function gruppeUmschalten(ansicht, kategorie, seltenheit) {
  if (!KATEGORIEN.includes(kategorie) || !REGELN.seltenheiten.includes(seltenheit)) return ansicht;
  const alt = ansicht.gruppenZu?.[kategorie] || [];
  const neu = alt.includes(seltenheit) ? alt.filter((s) => s !== seltenheit) : [...alt, seltenheit];
  return { ...ansicht, gruppenZu: { ...ansicht.gruppenZu, [kategorie]: neu } };
}

// Steht ein Charakter gerade auf dem Feld? (ab 0.19.2)
// Charaktere eines Ministrys bzw. Gäste (stehtBei, z. B. Lazarus, Zachäus) nur, wenn ihr Ministry im Durchlauf ist;
// Charaktere ohne Ministry (Maria, David, Daniel, Abraham, Timotheus) stehen immer im Charakter-Bereich (Annahme Claude).
export function charakterAufFeld(charakter, aktiveIds) {
  const bei = charakter.ministry || charakter.stehtBei;
  return bei ? aktiveIds.includes(bei) : true;
}

function seltenheitRang(stufe) {
  const i = REGELN.seltenheiten.indexOf(stufe || 'gewoehnlich');
  return i < 0 ? 0 : i;
}

// eintraege: [{ nr, level, seltenheit, … }] – gibt eine neue, sortierte Liste zurück.
// Bei Gleichstand immer nach Nummer aufsteigend, damit die Reihenfolge fest bleibt.
export function kartenSortieren(eintraege, sortierung = 'nummer', richtung = 'auf') {
  const wert = sortierung === 'level' ? (e) => e.level || 1
    : sortierung === 'seltenheit' ? (e) => seltenheitRang(e.seltenheit)
      : (e) => e.nr;
  const vz = richtung === 'ab' ? -1 : 1;
  return [...eintraege].sort((a, b) => (wert(a) - wert(b)) * vz || a.nr - b.nr);
}

// ---- Sammelalbum (ab 0.37.0, Vorschlag Claude) ----
// eintraege: [{ nr, level, seltenheit, frei (hat man die Karte?), bereit (genug Karten fürs nächste Level?) }]

// Gesamtstand eines Bereichs (Ministries oder Charaktere) für den Kopf des Albums
export function albumStand(eintraege) {
  const frei = eintraege.filter((e) => e.frei);
  return {
    frei: frei.length,
    gesamt: eintraege.length,
    anteil: eintraege.length ? frei.length / eintraege.length : 0,
    levelSumme: frei.reduce((s, e) => s + (e.level || 1), 0),
    bereit: frei.filter((e) => e.bereit).length,
  };
}

// Gruppen je Seltenheit in der Reihenfolge von REGELN.seltenheiten (nur Seltenheiten, die es im Bereich gibt).
// richtung 'ab' = seltenste Gruppe zuerst. In der Gruppe: gefundene Karten nach Nummer, dann fehlende nach Nummer.
export function albumGruppen(eintraege, richtung = 'auf') {
  const gruppen = REGELN.seltenheiten.map((stufe) => {
    const liste = eintraege.filter((e) => (e.seltenheit || 'gewoehnlich') === stufe);
    const sortiert = [...liste].sort((a, b) => (Number(!!b.frei) - Number(!!a.frei)) || a.nr - b.nr);
    return { seltenheit: stufe, eintraege: sortiert, frei: liste.filter((e) => e.frei).length, gesamt: liste.length };
  }).filter((g) => g.gesamt > 0)
    .map((g) => ({ ...g, komplett: g.frei === g.gesamt }));
  return richtung === 'ab' ? gruppen.reverse() : gruppen;
}

// Flache Liste (Sortierung Level oder Nummer): gefundene Karten sortiert, fehlende hinten nach Nummer
export function albumListe(eintraege, sortierung, richtung) {
  const frei = kartenSortieren(eintraege.filter((e) => e.frei), sortierung, richtung);
  const fehlt = kartenSortieren(eintraege.filter((e) => !e.frei), 'nummer', 'auf');
  return [...frei, ...fehlt];
}
