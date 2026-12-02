// LOGIK: welche Ministries im Lauf dabei sind und auf welchem Platz.
// Die Ministry-Datei liefert Name und Karte, der Platz (js/inhalte/plaetze.js)
// Kosten, Ertrag und Dauer. Zusammen ergibt das das Ministry, mit dem gespielt wird.
// Kein HTML, keine Texte, keine Farben.
import { MINISTRIES } from '../inhalte/ministries/index.js';
import { REGELN } from '../inhalte/regeln.js';
import { PLAETZE, DAUER_FAKTOR } from '../inhalte/plaetze.js';
import { paulusBauFaktor } from './paulus.js';

// Ab 0.16.0: Ministries, die bei einem Prestige gezogen werden können – alle ohne `start: false`
// und die, deren Karte man schon hat (dauerhaft.karten[id].frei).
export function verfuegbareMinistries(ministries, dauerhaft) {
  return ministries.filter((m) => m.start !== false || dauerhaft?.karten?.[m.id]?.frei === true);
}

export function anzahlPlaetze(ministries = MINISTRIES) {
  return Math.min(PLAETZE.length, ministries.length);
}

// Zufällig ziehen und mischen (Reihenfolge = Platz 1, 2, …).
// ohne: ids, die schon vergeben sind. zufall: Zahl 0–1 (für Tests austauschbar).
export function ziehen(ministries, anzahl, zufall = Math.random, ohne = []) {
  const topf = ministries.map((m) => m.id).filter((id) => !ohne.includes(id));
  for (let i = topf.length - 1; i > 0; i--) {
    const j = Math.floor(zufall() * (i + 1));
    [topf[i], topf[j]] = [topf[j], topf[i]];
  }
  return topf.slice(0, Math.max(0, anzahl));
}

// Ab 0.32.0 (Josua, Wunsch Lukas): wie ziehen, aber die gewünschten Ministries sind sicher dabei.
// wunsch = [{ id, platz? }] (schon geprüft mit josua.js → josuaWunsch; hier nur noch Schutz gegen Ungültiges):
// mit platz steht das Ministry genau dort, ohne platz auf einem zufälligen freien Platz; der Rest zufällig, keine Doppelten.
// Ohne Wunsch genau wie ziehen (gleiche Zufallsfolge).
export function plaetzeZiehen(ministries, anzahl, zufall = Math.random, wunsch = []) {
  const ids = ministries.map((m) => m.id);
  const gueltig = [];
  for (const w of Array.isArray(wunsch) ? wunsch : []) {
    if (gueltig.length >= anzahl) break;
    if (w && ids.includes(w.id) && !gueltig.some((g) => g.id === w.id)) gueltig.push(w);
  }
  if (!gueltig.length) return ziehen(ministries, anzahl, zufall);
  const ergebnis = new Array(Math.max(0, anzahl)).fill(null);
  const ohnePlatz = [];
  for (const w of gueltig) {
    const p = Number(w.platz);
    if (Number.isInteger(p) && p >= 1 && p <= anzahl && !ergebnis[p - 1]) ergebnis[p - 1] = w.id;
    else ohnePlatz.push(w.id);
  }
  const rest = ziehen(ministries, anzahl - gueltig.length, zufall, gueltig.map((w) => w.id));
  const fuellen = [...ohnePlatz, ...rest];
  for (let i = fuellen.length - 1; i > 0; i--) { // gemischt, damit Wünsche ohne Platz zufällig liegen
    const j = Math.floor(zufall() * (i + 1));
    [fuellen[i], fuellen[j]] = [fuellen[j], fuellen[i]];
  }
  for (let i = 0; i < ergebnis.length; i++) if (!ergebnis[i]) ergebnis[i] = fuellen.shift() ?? null;
  return ergebnis.filter(Boolean);
}

// AUTO-Schwierigkeit pro Platz (ab 0.23.0, Wunsch Lukas): Platz 1 immer leicht, die übrigen Plätze
// möglichst gleich oft leicht/mittel/knifflig, gemischt. Liste von Namen aus REGELN.autoSekunden, Platz 1 zuerst.
export function autoSchwierigkeitZiehen(anzahl, zufall = Math.random) {
  const stufen = Object.keys(REGELN.autoSekunden);
  const rest = [];
  for (let i = 0; i < anzahl - 1; i++) rest.push(stufen[i % stufen.length]);
  for (let i = rest.length - 1; i > 0; i--) {
    const j = Math.floor(zufall() * (i + 1));
    [rest[i], rest[j]] = [rest[j], rest[i]];
  }
  return anzahl > 0 ? ['leicht', ...rest] : [];
}

// Ministry auf einem Platz (nr ab 1): Werte des Platzes kommen dazu.
// kosten (ab 0.19.0): Kostenfaktor des Platzes in diesem Durchlauf (lauf.kosten), gilt für Bauen, Stufen und AUTO.
// bau (ab 0.32.0, Paulus „Mission“): eigener Faktor nur auf den Baupreis (freischaltKosten), 1 = kein Rabatt.
export function aufPlatz(ministry, nr, kosten = 1, bau = 1) {
  const p = PLAETZE[nr - 1];
  const k = kosten > 0 && Number.isFinite(kosten) ? kosten : 1;
  const b = bau > 0 && bau <= 1 ? bau : 1;
  // ab 0.20.0 (Wunsch Lukas): Start-Dauer ×DAUER_FAKTOR; einzelne Ministries haben eigene Faktoren
  // (startDauerFaktor ersetzt DAUER_FAKTOR, startSpendenFaktor hebt die Spenden pro Durchlauf an)
  const dauer = p.durchlaufSek * (ministry.startDauerFaktor ?? DAUER_FAKTOR);
  const ertrag = p.basisErtrag * (ministry.startSpendenFaktor ?? 1);
  return { ...ministry, ...p, durchlaufSek: dauer, basisErtrag: ertrag, nr, kosten: k,
    // ab 0.24.1: freischaltFaktor (Event-Ministries) macht nur das Bauen teurer; im normalen Spiel immer 1
    freischaltKosten: p.freischaltKosten * k * (ministry.freischaltFaktor ?? 1) * b, basisKosten: p.basisKosten * k, automatisierenKosten: p.automatisierenKosten * k };
}

// Kostenfaktor des allerersten Durchlaufs (ab 0.33.0): REGELN.ersterLaufKostenFaktor, solange noch kein Prestige gemacht wurde.
export function ersterLaufFaktor(zustand) {
  const f = REGELN.ersterLaufKostenFaktor;
  return (zustand?.dauerhaft?.prestige || 0) === 0 && f > 0 && f <= 1 ? f : 1;
}

// Die Ministries des aktuellen Laufs, von Platz 1 nach oben. Wird zwischengespeichert,
// damit überall dieselben Objekte benutzt werden.
let merker = { schluessel: null, liste: [] };
export function aktiveMinistries(zustand, ministries = MINISTRIES) {
  const ids = zustand.lauf.plaetze || [];
  const kosten = Array.isArray(zustand.lauf.kosten) ? zustand.lauf.kosten : [];
  const bau = paulusBauFaktor(zustand); // ab 0.32.0: Paulus-Rabatt aufs Bauen (gleicher Wert für Anzeige und Kauf)
  // ab 0.33.0 (Wunsch Lukas): im allerersten Durchlauf (noch kein Prestige) ist alles günstiger, damit das erste Prestige
  // nach wenigen Stunden kommt. Nur im normalen Spiel (nicht im Event-Lauf mit eigener Ministry-Liste).
  const erst = ministries === MINISTRIES ? ersterLaufFaktor(zustand) : 1;
  const schluessel = ids.join('|') + '#' + kosten.join('|') + '#' + bau + '#' + erst;
  if (merker.schluessel === schluessel && merker.quelle === ministries) return merker.liste;
  const liste = ids.map((id, i) => {
    const m = ministries.find((x) => x.id === id);
    return m ? aufPlatz(m, i + 1, (kosten[i] > 0 ? kosten[i] : 1) * erst, bau) : null;
  }).filter(Boolean);
  merker = { schluessel, quelle: ministries, liste };
  return liste;
}

// Ministry mit Platz-Werten, wenn es im Lauf ist, sonst die reine Ministry-Datei.
export function ministryFuer(zustand, id, ministries = MINISTRIES) {
  return aktiveMinistries(zustand, ministries).find((m) => m.id === id)
    || ministries.find((m) => m.id === id) || null;
}

export function imLauf(zustand, id) {
  return (zustand.lauf.plaetze || []).includes(id);
}
