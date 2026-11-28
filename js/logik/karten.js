// LOGIK: Karten sammeln und Karten-Level (ab 0.8.0).
// Ein Karten-Level steigt mit gesammelten Karten derselben Art (Ministry- und Charakter-Karten gleich).
// Überzählige Karten bleiben liegen und zählen fürs nächste Level.
// Kein HTML, keine Texte, keine Farben. Werte in js/inhalte/regeln.js.
import { REGELN } from '../inhalte/regeln.js';
import { MINISTRIES } from '../inhalte/ministries/index.js';
import { MITARBEITER } from '../inhalte/mitarbeiter/index.js';

// art: 'ministry' (Eintrag in dauerhaft.karten) oder 'charakter' (Eintrag in dauerhaft.mitarbeiter)
function eintrag(zustand, art, id) {
  const d = zustand.dauerhaft;
  return (art === 'ministry' ? d.karten : d.mitarbeiter)[id] || null;
}

export function hoechstesLevel(art, id) {
  if (art === 'ministry') {
    const m = MINISTRIES.find((x) => x.id === id);
    return m ? m.karte.level.length + 1 : 1;
  }
  return REGELN.mitarbeiterMaxLevel;
}

// Karten, die man von `level` auf das nächste Level braucht (null = keine Angabe mehr)
export function kartenFuerLevel(level) {
  return REGELN.kartenFuerLevel[level - 1] ?? null;
}

// Alles, was die Ansicht für den Kartenbalken braucht
export function kartenStand(zustand, art, id) {
  const e = eintrag(zustand, art, id);
  if (!e) return null;
  const level = e.level || 1;
  const anzahl = e.anzahl || 0;
  const noetig = level >= hoechstesLevel(art, id) ? null : kartenFuerLevel(level);
  const hoechstes = noetig === null;
  return {
    level, anzahl, noetig, hoechstes,
    voll: !hoechstes && anzahl >= noetig,
    anteil: hoechstes ? 1 : Math.min(1, anzahl / noetig),
  };
}

// Nächstes Level: verbraucht die nötigen Karten, der Rest bleibt
export function mitKartenAufsteigen(zustand, art, id) {
  const s = kartenStand(zustand, art, id);
  if (!s || !s.voll) return false;
  const e = eintrag(zustand, art, id);
  e.anzahl = s.anzahl - s.noetig;
  e.level = s.level + 1;
  return true;
}

// Karten, die man gerade bekommen kann: freigeschaltete Ministry-Karten und vorhandene Charaktere
export function sammelbareKarten(zustand) {
  const liste = [];
  for (const m of MINISTRIES) if (zustand.dauerhaft.karten[m.id]?.frei === true) liste.push({ art: 'ministry', id: m.id });
  for (const ma of MITARBEITER) if (zustand.dauerhaft.mitarbeiter[ma.id]) liste.push({ art: 'charakter', id: ma.id });
  return liste;
}

// n zufällige Karten (gleich wahrscheinlich). Karten auf dem höchsten Level kommen nur,
// wenn alle anderen auch schon oben sind (Vorschlag Claude), damit keine Karte ins Leere geht.
export function zufallsKarten(zustand, n, zufall = Math.random) {
  const alle = sammelbareKarten(zustand);
  const offen = alle.filter((k) => !kartenStand(zustand, k.art, k.id).hoechstes);
  const topf = offen.length ? offen : alle;
  const gezogen = [];
  for (let i = 0; i < n && topf.length; i++) gezogen.push(topf[Math.min(topf.length - 1, Math.floor(zufall() * topf.length))]);
  return gezogen;
}

// Karten gutschreiben. Rückgabe zusammengefasst, in der Reihenfolge des ersten Auftauchens: [{ art, id, anzahl }]
export function kartenGeben(zustand, karten) {
  const summe = new Map();
  for (const k of karten) {
    const e = eintrag(zustand, k.art, k.id);
    if (!e) continue;
    e.anzahl = (e.anzahl || 0) + 1;
    const schluessel = `${k.art}:${k.id}`;
    if (!summe.has(schluessel)) summe.set(schluessel, { art: k.art, id: k.id, anzahl: 0 });
    summe.get(schluessel).anzahl += 1;
  }
  return [...summe.values()];
}

// Summe der Karten in einer Zusammenfassung von kartenGeben
export function kartenSumme(liste) {
  return liste.reduce((s, k) => s + k.anzahl, 0);
}
