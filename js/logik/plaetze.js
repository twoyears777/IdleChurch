// LOGIK: welche Ministries im Lauf dabei sind und auf welchem Platz.
// Die Ministry-Datei liefert Name und Karte, der Platz (js/inhalte/plaetze.js)
// Kosten, Ertrag und Dauer. Zusammen ergibt das das Ministry, mit dem gespielt wird.
// Kein HTML, keine Texte, keine Farben.
import { MINISTRIES } from '../inhalte/ministries/index.js';
import { REGELN } from '../inhalte/regeln.js';
import { PLAETZE, DAUER_FAKTOR } from '../inhalte/plaetze.js';
import { paulusBauFaktor } from './paulus.js';
import { kostenFaktor, kartenBoni, rundeKosten } from './formeln.js';
import { ministryAn, schalterAn } from './schalter.js'; // ab 1.12.0; schalterAn ab 1.35.0
import { kostenWirkung } from './pruefungen.js'; // ab 0.35.0: Prüfung „Teurer bauen“, Gabe des Kirchenchors
import { schoepfungAktiv, schoepfungFaktor, jahweLevel, schoepfungPlatzWie } from './jahwe.js'; // ab 1.0.0: Jahwe „Es werde …“

// Ab 0.16.0: Ministries, die bei einem Prestige gezogen werden können – alle ohne `start: false`
// und die, deren Karte man schon hat (dauerhaft.karten[id].frei).
export function verfuegbareMinistries(ministries, dauerhaft) {
  return ministries.filter((m) => (m.start !== false || dauerhaft?.karten?.[m.id]?.frei === true)
    && ministryAn(m)); // ab 1.12.0: Ministry hinter Schalter (Jüngerschaftsschule)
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
// kostenBau (ab 1.6.0, Wunsch Lukas 16.12.2026: Charaktere/Karten-Level nur auf Stufen-Kosten): eigener Kostenfaktor für
// Bauen und AUTO; ohne Angabe = kosten (Koop, Tests).
// tabelle (ab 0.96.0): eigene Platz-Werte (Koop-Karte 2, js/inhalte/koop.js), sonst PLAETZE
export function aufPlatz(ministry, nr, kosten = 1, bau = 1, tabelle = PLAETZE, kostenBau = kosten) {
  const p = tabelle[nr - 1];
  const k = kosten > 0 && Number.isFinite(kosten) ? kosten : 1;
  const kb = kostenBau > 0 && Number.isFinite(kostenBau) ? kostenBau : k;
  const b = bau > 0 && bau <= 1 ? bau : 1;
  // ab 0.20.0 (Wunsch Lukas): Start-Dauer ×DAUER_FAKTOR; einzelne Ministries haben eigene Faktoren
  // (startDauerFaktor ersetzt DAUER_FAKTOR, startSpendenFaktor hebt die Spenden pro Durchlauf an)
  const dauer = p.durchlaufSek * (ministry.startDauerFaktor ?? DAUER_FAKTOR);
  const ertrag = p.basisErtrag * (ministry.startSpendenFaktor ?? 1);
  return { ...ministry, ...p, durchlaufSek: dauer, basisErtrag: ertrag, nr, kosten: k,
    // ab 0.24.1: freischaltFaktor (Event-Ministries) macht nur das Bauen teurer; im normalen Spiel immer 1
    freischaltKosten: p.freischaltKosten * kb * (ministry.freischaltFaktor ?? 1) * b, basisKosten: p.basisKosten * k, automatisierenKosten: p.automatisierenKosten * kb };
}

// ab 1.6.0 (Wunsch Lukas 16.12.2026, Auswahl „Nur Stufen“): Bauen und AUTO kosten nur noch nach der Ministry-Karte
// (Seltenheit), Charaktere und Karten-Level wirken nur auf die Stufen. lauf.kosten (= Stufen-Faktor) ist immer ≥ dem
// Karten-Faktor; ist er 1 (erster Durchlauf, Event-Lauf), bleibt auch Bauen bei 1. Kein neuer Wert im Spielstand.
export function bauFaktor(ministry, stufenKosten) {
  const kb = kartenBoni(ministry);
  return Math.min(stufenKosten > 0 ? stufenKosten : 1, kostenFaktor(kb.ertrag * kb.geschwindigkeit));
}

// Kostenfaktor des allerersten Durchlaufs (ab 0.33.0): REGELN.ersterLaufKostenFaktor, solange noch kein Prestige gemacht wurde.
export function ersterLaufFaktor(zustand) {
  const f = REGELN.ersterLaufKostenFaktor;
  return (zustand?.dauerhaft?.prestige || 0) === 0 && f > 0 && f <= 1 ? f : 1;
}

// ab 1.35.0 (Wunsch Lukas 31.12.2026): Einstiegs-Durchlauf mit ganzen Zahlen – nur der erste Durchlauf neuer Spielstände
// (dauerhaft.einstieg ohne alt, js/logik/einstieg.js) und nur mit Schalter 'einstieg'. Alte Spielstände bleiben, wie sie sind.
export function rundeZahlen(zustand) {
  const e = zustand?.dauerhaft?.einstieg;
  return (zustand?.dauerhaft?.prestige || 0) === 0 && !!e && !e.alt && e.start > 0 && schalterAn('einstieg');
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
  // ab 1.25.2: dazu der Faktor nach der Stärke der ganzen Aufstellung (spiel.js → aufstellungKosten, fest für den Durchlauf)
  const erst = ministries === MINISTRIES ? ersterLaufFaktor(zustand) * (zustand.lauf.kostenAufstellung > 1 ? zustand.lauf.kostenAufstellung : 1) : 1;
  // ab 0.35.0: Prüfungen/Gaben auf Bauen und Stufen (wirkt ab dem Bau des Kirchenchors, daher bei jedem Aufruf neu)
  const pg = ministries === MINISTRIES ? kostenWirkung(zustand) : 1;
  // ab 1.0.0 (Jahwe): erschaffenes Ministry als zusätzlicher Platz über den 7 Plätzen (nur im normalen Spiel)
  const schoepfung = ministries === MINISTRIES && schoepfungAktiv(zustand) ? zustand.lauf.schoepfung : null;
  const sFaktor = schoepfung ? schoepfungFaktor(jahweLevel(zustand)) : 0;
  const sKosten = schoepfung && zustand.lauf.schoepfungKosten > 0 ? zustand.lauf.schoepfungKosten : 1; // ab 1.5.2, siehe spiel.js → schoepfungKostenSetzen
  const rund = ministries === MINISTRIES && rundeZahlen(zustand); // ab 1.35.0
  const schluessel = ids.join('|') + '#' + kosten.join('|') + '#' + bau + '#' + erst + '#' + pg + '#' + schoepfung + '#' + sFaktor + '#' + sKosten + '#' + rund;
  if (merker.schluessel === schluessel && merker.quelle === ministries) return merker.liste;
  const liste = ids.map((id, i) => {
    const m = ministries.find((x) => x.id === id);
    const k = kosten[i] > 0 ? kosten[i] : 1;
    const r = m ? aufPlatz(m, i + 1, k * erst * pg, bau, PLAETZE, bauFaktor(m, k) * erst * pg) : null;
    return r && rund ? { ...r, rund: true, freischaltKosten: rundeKosten(r.freischaltKosten), automatisierenKosten: rundeKosten(r.automatisierenKosten) } : r;
  }).filter(Boolean);
  const sm = schoepfung && ministries.find((x) => x.id === schoepfung);
  if (sm) {
    const wie = aufPlatz(sm, schoepfungPlatzWie(), sKosten * erst * pg, bau, PLAETZE, bauFaktor(sm, sKosten) * erst * pg);
    liste.push({ ...wie, nr: liste.length + 1, basisErtrag: wie.basisErtrag * sFaktor, schoepfung: true });
  }
  merker = { schluessel, quelle: ministries, liste };
  return liste;
}

// Ministry mit Platz-Werten, wenn es im Lauf ist, sonst die reine Ministry-Datei.
export function ministryFuer(zustand, id, ministries = MINISTRIES) {
  return aktiveMinistries(zustand, ministries).find((m) => m.id === id)
    || ministries.find((m) => m.id === id) || null;
}

export function imLauf(zustand, id) {
  return (zustand.lauf.plaetze || []).includes(id) || (zustand.lauf.schoepfung === id && schoepfungAktiv(zustand)); // ab 1.0.0 Jahwe
}
