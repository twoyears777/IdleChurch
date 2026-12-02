// LOGIK: Hinweis-Pfeil auf Abholbares in der Spielwelt (ab 0.33.0, Wunsch Lukas).
// 1) Welche Charaktere haben gerade etwas zum Abholen? (abholbareCharaktere)
//    Erfasst: Belohnung nach Zeit (David, Daniel, Timotheus, Abraham, Gabriel – zeitsegen.js), Paulus zurück von der
//    Missionsreise (paulus.js), Ruth mit vollem Vorrat (ruth.js), Manna bei Mose (mose.js). Der Bibel-Karren kommt aus
//    der Ansicht dazu (dort steckt auch der Schlitten des Event-Laufs). Nicht erfasst (Annahme Claude): Eva (Tempo
//    starten ist kein Abholen und wäre fast immer bereit), Pfarrer (läuft vorbei), Trades (Angebot), Ministry-Münzen.
// 2) Wo liegen die Ziele zur Bildschirmmitte? (hinweisLage) – reine Rechnung mit Zahlen aus der Ansicht.
// Kein HTML, keine Texte, keine Farben.
import { ZEIT_SEGEN_CHARAKTERE, zeitSegenRest } from './zeitsegen.js';
import { PAULUS, paulusStatus } from './paulus.js';
import { RUTH, ruthStatus } from './ruth.js';
import { MOSE, mannaBereit } from './mose.js';

// Ids der Charaktere, bei denen man gerade etwas abholen kann (Reihenfolge fest, ohne Doppelte)
export function abholbareCharaktere(zustand, jetzt) {
  const ids = [];
  if (!zustand?.dauerhaft?.mitarbeiter) return ids;
  for (const ma of ZEIT_SEGEN_CHARAKTERE) if (zeitSegenRest(zustand, ma, jetzt) === 0) ids.push(ma.id);
  if (PAULUS && paulusStatus(zustand, jetzt).phase === 'zurueck') ids.push(PAULUS.id);
  if (RUTH) {
    const r = ruthStatus(zustand, jetzt);
    if (r.phase === 'sammelt' && r.vorrat > 0) ids.push(RUTH.id);
  }
  if (MOSE && mannaBereit(zustand, jetzt)) ids.push(MOSE.id);
  return [...new Set(ids)];
}

// Lage der Ziele zur Mitte des sichtbaren Bereichs.
// ziele: [{ id, y }] – y = Mitte des Ziels in px ab Oberkante der Welt.
// sicht: { scroll (scrollTop), hoehe (sichtbare Höhe), oben (oben verdeckt, z. B. Quests), max (größter scrollTop),
//          mitteAnteil (Anteil der freien Höhe, der als „Mitte“ zählt), hysterese (px, damit nichts flackert),
//          vorher (Ids, die eben noch in der Mitte waren) }
// Jedes Ziel hat einen „Wunsch-Scroll“ (Ziel genau in der Mitte), begrenzt auf 0 … max – so zählt auch ein Ziel ganz oben
// oder ganz unten in der Welt als „in der Mitte“, sobald man so weit wie möglich dorthin gescrollt hat.
// Rückgabe: { mitte: [ids], oben: { id, scroll } | null, unten: { id, scroll } | null } – je Richtung das nächste Ziel.
export function hinweisLage(ziele, sicht) {
  const { scroll = 0, hoehe = 0, oben = 0, max = 0, mitteAnteil = 0.5, hysterese = 0, vorher = [] } = sicht || {};
  const frei = Math.max(0, hoehe - oben);
  const mitteVersatz = oben + frei / 2;
  const halb = (frei * mitteAnteil) / 2;
  const lage = { mitte: [], oben: null, unten: null };
  for (const z of ziele || []) {
    if (!z || !Number.isFinite(z.y)) continue;
    const wunsch = Math.min(Math.max(z.y - mitteVersatz, 0), Math.max(0, max));
    const abstand = wunsch - scroll;
    const grenze = halb + (vorher.includes(z.id) ? hysterese : 0);
    if (Math.abs(abstand) <= grenze) { lage.mitte.push(z.id); continue; }
    const richtung = abstand < 0 ? 'oben' : 'unten';
    const bisher = lage[richtung];
    if (!bisher || Math.abs(abstand) < Math.abs(bisher.scroll - scroll)) lage[richtung] = { id: z.id, scroll: wunsch };
  }
  return lage;
}
