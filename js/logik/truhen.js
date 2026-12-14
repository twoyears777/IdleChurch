// LOGIK: Truhen im Shop (ab 0.8.0) – mit Segen kaufen, Karten und ggf. Spenden bekommen.
// Kein HTML, keine Texte, keine Farben. Werte in js/inhalte/truhen.js.
import { TRUHEN, KOLLEKTEN_KORB } from '../inhalte/truhen.js';
import { fehlendeLegendaere } from './dreieinigkeit.js'; // ab 1.0.0
import { kartenGeben, sammelbareKarten, truhenKarten, epischeKarte, legendaereKarte, epischeAbgebbar, epischeAbgeben } from './karten.js';
import { ertragGesamtProSekunde, spendenGutschreiben } from './spiel.js'; // spendenGutschreiben ab 0.36.0 (B10)
import { aktiveMinistries } from './plaetze.js';
import { eventTruhe } from './events.js';
import { kartenStand } from './karten.js';
// ab 0.32.0: für truhenVerteilung (Bestätigungsfenster im Shop)
import { karteDerStufe, nochZiehbareKarten } from './karten.js';
import { MINISTRIES } from '../inhalte/ministries/index.js';
import { ALLE_CHARAKTERE } from '../inhalte/mitarbeiter/index.js';
import { REGELN } from '../inhalte/regeln.js';
import { segenGutschreiben } from './schnapszahl.js'; // ab 0.46.0: 67-Aufrundung

// Truhen im Shop: die festen und, solange ein Event läuft, dessen Truhe (ab 0.24.0, Weihnachts-Truhe)
export function shopTruhen(jetzt = Date.now()) {
  const e = eventTruhe(jetzt);
  return e ? [...TRUHEN, e] : TRUHEN;
}

export function truheFuer(id) {
  return shopTruhen().find((t) => t.id === id) || null;
}

export function kannTruheKaufen(zustand, truhe) {
  return !!truhe && zustand.dauerhaft.segen >= truhe.preisSegen && sammelbareKarten(zustand).length > 0 && !truheGesperrt(zustand, truhe);
}

// Ab 0.53.0 (Goldtruhe): fehlt die epische Karte für den Preis? (dann gesperrt mit Hinweis)
export function truheGesperrt(zustand, truhe) {
  return !!truhe?.preisEpisch && epischeAbgebbar(zustand).length === 0;
}

// Kollekten-Korb bereit? (Punkt am Shop-Symbol)
// Ab 0.21.0 (Wunsch Lukas): bezahlbare Truhen lösen keinen Punkt mehr aus – wer auf höhere Kisten spart, hätte ihn immer.
export function etwasImShop(zustand, jetzt = Date.now()) {
  return korbBereit(zustand, jetzt);
}

// ---------- Kollekten-Korb (ab 0.8.0-2): einmal pro Stunde gratis ----------
// dauerhaft.korbZuletzt = Zeitpunkt (ms) des letzten Abholens, 0 = noch nie (dann sofort bereit).
// Sekunden bis zum nächsten Korb (0 = bereit). Steht die Uhr des Geräts zurück, wartet man höchstens eine Stunde.
export function korbWartezeit(zustand, jetzt, korb = KOLLEKTEN_KORB) {
  const abstand = korb.abstandMinuten * 60;
  const zuletzt = zustand.dauerhaft.korbZuletzt || 0;
  if (!zuletzt) return 0;
  const rest = (zuletzt - jetzt) / 1000 + abstand;
  return Math.min(Math.max(rest, 0), abstand);
}

export function korbBereit(zustand, jetzt, korb = KOLLEKTEN_KORB) {
  return korbWartezeit(zustand, jetzt, korb) <= 0 && sammelbareKarten(zustand).length > 0;
}

// Abholen. Rückgabe: { karten: [{ art, id, anzahl }], segen } oder null
// zufall: erst die Karten, dann der Segen
export function korbAbholen(zustand, jetzt, zufall = Math.random, korb = KOLLEKTEN_KORB) {
  if (!korbBereit(zustand, jetzt, korb)) return null;
  zustand.dauerhaft.korbZuletzt = jetzt;
  // ab 0.9.0-7: mit kleiner Chance auch seltene Karten (korb.selteneChance)
  const karten = kartenGeben(zustand, truhenKarten(zustand, korb.karten, korb.selteneChance || 0, zufall));
  const spanne = korb.segenMax - korb.segenMin + 1;
  const segen = segenGutschreiben(zustand, korb.segenMin + Math.min(spanne - 1, Math.floor(zufall() * spanne)));
  return { karten, segen };
}

// Kaufen und öffnen. Rückgabe: { karten: [{ art, id, anzahl, neu }], spenden } oder null
// Truhen mit selteneChance (ab 0.8.0-3, Eisentruhe) können seltene Karten enthalten, ab 0.20.0 die Silbertruhe auch ultra seltene.
// ab 0.41.0 (Wunsch Lukas): mit aufwertChance wird die Truhe zur nächstbesseren (aufwertZu) – Preis bleibt, Inhalt der besseren.
// Rückgabe dann zusätzlich aufgewertet = id der besseren Truhe (sonst null). Die Episch-Garantie zählt nach der Truhe, die man bekommt.
// aufwertWurf = eigener Zufallswert (0…1) für die Aufwertung, vom Kauf im Spiel übergeben; fehlt er (Tests, Simulation), keine Aufwertung.
// epischId (ab 0.53.0, Goldtruhe): welche epische Karte man als Preis abgibt (Pflicht, wenn die Truhe preisEpisch hat).
export function truheKaufen(zustand, gekauft, zufall = Math.random, aufwertWurf = null, epischId = null) {
  if (!kannTruheKaufen(zustand, gekauft)) return null;
  if (gekauft.preisEpisch && !epischeAbgeben(zustand, epischId)) return null;
  zustand.dauerhaft.segen -= gekauft.preisSegen;
  const besser = gekauft.aufwertZu && aufwertWurf !== null && aufwertWurf < (gekauft.aufwertChance || 0) ? TRUHEN.find((t) => t.id === gekauft.aufwertZu) : null;
  const truhe = besser || gekauft;
  return { ...truheOeffnen(zustand, truhe, zufall, true), aufgewertet: besser ? besser.id : null };
}

// ab 0.67.0 (Meilenstein-Truhen, Wunsch Lukas): geschenkte Truhe öffnen – kein Preis, keine Aufwertung, zählt nicht für die
// Episch-/Legendär-Garantie (Entscheidung Lukas). Die Legendär-Chance je Truhe (Goldtruhe) gilt trotzdem. Rückgabe wie truheKaufen.
export function truheGeschenkt(zustand, truheId, zufall = Math.random) {
  const truhe = TRUHEN.find((t) => t.id === truheId);
  return truhe ? { ...truheOeffnen(zustand, truhe, zufall, false), aufgewertet: null } : null;
}

// Inhalt einer Truhe ziehen und geben. mitGarantie = gekaufte Truhe (zählt die Garantie-Zähler weiter).
function truheOeffnen(zustand, truhe, zufall, mitGarantie) {
  // ab 0.32.0 (Wunsch Lukas): Silbertruhe mit Garantie – in jeder epischGarantieJede-ten gekauften ist sicher 1 epische Karte
  const garantie = mitGarantie ? epischGarantie(zustand, truhe, zufall) : null;
  // ab 0.53.0 (Goldtruhe): legendäre Karte – sicher in jeder legendaerGarantieJede-ten, sonst mit legendaerChance je Truhe
  const legendaer = mitGarantie ? legendaerZiehen(zustand, truhe, zufall)
    : (zufall() < (truhe.legendaerChance || 0) ? legendaereKarte(zustand, zufall) : null);
  const n = truhe.karten - (garantie ? 1 : 0) - (legendaer ? 1 : 0);
  const gezogen = truhe.eventChance ? eventTruhenKarten(zustand, truhe, zufall)
    : truhenKarten(zustand, n, truhe.selteneChance || 0, zufall, truhe.sehrSelteneChance || 0, truhe.ultraSelteneChance || 0, truhe.epischeChance || 0);
  if (garantie) gezogen.splice(Math.min(gezogen.length, Math.floor(zufall() * (gezogen.length + 1))), 0, { art: 'charakter', id: garantie });
  if (legendaer) gezogen.splice(Math.min(gezogen.length, Math.floor(zufall() * (gezogen.length + 1))), 0, { art: 'charakter', id: legendaer });
  const karten = kartenGeben(zustand, gezogen);
  let spenden = 0;
  if (zufall() < truhe.spendenChance) {
    spenden = ertragGesamtProSekunde(zustand, aktiveMinistries(zustand)) * truhe.spendenMinuten * 60;
    spenden = spendenGutschreiben(zustand, spenden);
  }
  return { karten, spenden };
}

// ---------- Episch-Garantie der Silbertruhe (ab 0.32.0, Wunsch Lukas) ----------
// dauerhaft.epischZaehler = gekaufte Truhen mit epischGarantieJede seit der letzten Garantie (0 … jede−1).
// Truhen, bis die nächste Garantie kommt (1 = die nächste gekaufte). null = Truhe hat keine Garantie.
export function epischGarantieIn(zustand, truhe) {
  if (!truhe?.epischGarantieJede) return null;
  const z = Math.max(0, Math.floor(zustand.dauerhaft.epischZaehler || 0));
  return Math.max(1, truhe.epischGarantieJede - z);
}

// Beim Kauf: Zähler weiterzählen. Ist es die Garantie-Truhe, zurück auf 0 und eine epische Karte ziehen.
// Rückgabe: Charakter-id der garantierten Karte oder null (keine Garantie oder alle epischen auf dem höchsten Level).
function epischGarantie(zustand, truhe, zufall) {
  if (!truhe.epischGarantieJede) return null;
  if (epischGarantieIn(zustand, truhe) > 1) {
    zustand.dauerhaft.epischZaehler = Math.max(0, Math.floor(zustand.dauerhaft.epischZaehler || 0)) + 1;
    return null;
  }
  zustand.dauerhaft.epischZaehler = 0;
  return epischeKarte(zustand, zufall);
}

// ---------- Legendär der Goldtruhe (ab 0.53.0, Wunsch Lukas) ----------
// dauerhaft.legendaerZaehler = gekaufte Truhen mit legendaerGarantieJede seit der letzten Garantie (0 … jede−1).
// Truhen, bis die nächste Garantie kommt (1 = die nächste gekaufte). null = Truhe hat keine Garantie.
export function legendaerGarantieIn(zustand, truhe) {
  if (!truhe?.legendaerGarantieJede) return null;
  const z = Math.max(0, Math.floor(zustand.dauerhaft.legendaerZaehler || 0));
  return Math.max(1, truhe.legendaerGarantieJede - z);
}

// Beim Kauf: Garantie-Truhe → Zähler auf 0 und sicher eine legendäre Karte; sonst Zähler +1 und Wurf mit legendaerChance.
// Ein Glückstreffer setzt den Zähler nicht zurück (Annahme Claude, wie Episch). Rückgabe: Charakter-id oder null.
function legendaerZiehen(zustand, truhe, zufall) {
  if (!truhe.legendaerGarantieJede && !truhe.legendaerChance) return null;
  if (truhe.legendaerGarantieJede) {
    if (legendaerGarantieIn(zustand, truhe) <= 1) {
      zustand.dauerhaft.legendaerZaehler = 0;
      return legendaereKarte(zustand, zufall, fehlendeLegendaere(zustand)); // ab 1.0.0: im Dreieinigkeits-Event eine fehlende
    }
    zustand.dauerhaft.legendaerZaehler = Math.max(0, Math.floor(zustand.dauerhaft.legendaerZaehler || 0)) + 1;
  }
  return zufall() < (truhe.legendaerChance || 0) ? legendaereKarte(zustand, zufall) : null;
}

// Event-Truhe (ab 0.24.0, Weihnachts-Truhe): je Karte eventChance auf einen Event-Charakter (nach eventGewichte,
// ohne Karten auf dem höchsten Level), sonst wie eine normale Truhe mit denselben Selten-Chancen.
export function eventTruhenKarten(zustand, truhe, zufall = Math.random) {
  const karten = [];
  for (let i = 0; i < truhe.karten; i++) {
    const offen = Object.entries(truhe.eventGewichte || {}).filter(([id]) => !kartenStand(zustand, 'charakter', id)?.hoechstes);
    if (offen.length && zufall() < truhe.eventChance) {
      const summe = offen.reduce((s, [, g]) => s + g, 0);
      let w = zufall() * summe;
      const treffer = offen.find(([, g]) => (w -= g) < 0) || offen[offen.length - 1];
      karten.push({ art: 'charakter', id: treffer[0] });
    } else karten.push(...truhenKarten(zustand, 1, truhe.selteneChance || 0, zufall, truhe.sehrSelteneChance || 0, truhe.ultraSelteneChance || 0));
  }
  return karten;
}

// ---------- Erwartete Verteilung einer Truhe nach Seltenheit (ab 0.32.0, Wunsch Lukas: Bestätigungsfenster im Shop) ----------
// Genau aus der Zieh-Logik abgeleitet (truhenKarten/selteneKarte/zufallsKarten in karten.js, eventTruhenKarten, Episch-Garantie):
//  - Je Karte EIN Wurf, die Stufen gestaffelt in dieser Reihenfolge (seltenste zuerst). Neue Stufe = neuer Eintrag an der
//    passenden Stelle (Feld der Truhe → Seltenheit), sonst nichts ändern.
//  - Gibt es in einer Stufe nichts mehr (alle auf dem höchsten Level), wird stattdessen eine normale Zufallskarte gezogen.
//  - Normale Zufallskarte: gleich wahrscheinlich aus dem Topf von zufallsKarten (der auch freigeschaltete seltene Ministries enthält).
//  - Die Karten einer Truhe werden alle vor dem Gutschreiben gezogen, also unabhängig → Anteil = Erwartungswert je Karte.
export const TRUHEN_STUFEN = [
  { feld: 'epischeChance', stufe: 'episch' },
  { feld: 'ultraSelteneChance', stufe: 'ultraSelten' },
  { feld: 'sehrSelteneChance', stufe: 'sehrSelten' },
  { feld: 'selteneChance', stufe: 'selten' },
];

function stufeVonKarte(k) {
  const x = k.art === 'ministry' ? MINISTRIES.find((m) => m.id === k.id) : ALLE_CHARAKTERE.find((c) => c.id === k.id);
  return x?.seltenheit || 'gewoehnlich';
}

// Kann selteneKarte (bzw. epischeKarte) in dieser Stufe noch etwas ziehen?
function stufeZiehbar(zustand, stufe) {
  return karteDerStufe(stufe).some((k) => ((stufe !== 'episch' && stufe !== 'legendaer') || k.art === 'charakter') && !kartenStand(zustand, k.art, k.id)?.hoechstes);
}

// Topf einer normalen Zufallskarte (wie zufallsKarten) → { stufe: Wahrscheinlichkeit }; leer = es käme keine Karte
function normaleKarteVerteilung(zustand) {
  const alle = [...sammelbareKarten(zustand), ...nochZiehbareKarten(zustand)];
  const offen = alle.filter((k) => !kartenStand(zustand, k.art, k.id)?.hoechstes);
  const topf = offen.length ? offen : alle;
  const v = {};
  for (const k of topf) v[stufeVonKarte(k)] = (v[stufeVonKarte(k)] || 0) + 1 / topf.length;
  return v;
}

function dazu(ziel, quelle, faktor) {
  if (faktor <= 0) return;
  for (const [st, p] of Object.entries(quelle)) ziel[st] = (ziel[st] || 0) + p * faktor;
}

// Eine Karte aus truhenKarten → { stufe: Wahrscheinlichkeit } (Summe < 1 nur, wenn gar keine Karte ziehbar ist)
function truhenKarteVerteilung(zustand, truhe) {
  const v = {};
  let rest = 1; // Wahrscheinlichkeit, dass noch keine Stufe getroffen ist
  let normal = 0;
  for (const { feld, stufe } of TRUHEN_STUFEN) {
    const p = Math.min(Math.max(truhe[feld] || 0, 0), rest);
    if (p <= 0) continue;
    rest -= p;
    if (stufeZiehbar(zustand, stufe)) v[stufe] = (v[stufe] || 0) + p;
    else normal += p;
  }
  dazu(v, normaleKarteVerteilung(zustand), normal + rest);
  return v;
}

// Eine Karte aus eventTruhenKarten: mit eventChance ein Event-Charakter (nach Gewicht, ohne die auf dem höchsten Level)
function eventKarteVerteilung(zustand, truhe) {
  const offen = Object.entries(truhe.eventGewichte || {}).filter(([id]) => !kartenStand(zustand, 'charakter', id)?.hoechstes);
  if (!offen.length) return truhenKarteVerteilung(zustand, truhe);
  const p = Math.min(Math.max(truhe.eventChance || 0, 0), 1);
  const summe = offen.reduce((s, [, g]) => s + g, 0);
  const v = {};
  for (const [id, g] of offen) dazu(v, { [stufeVonKarte({ art: 'charakter', id })]: 1 }, p * g / summe);
  dazu(v, truhenKarteVerteilung(zustand, truhe), 1 - p);
  return v;
}

// Erwartete Verteilung der Karten einer Kauf-Truhe: [{ stufe, anteil }] in der Reihenfolge von REGELN.seltenheiten,
// nur Stufen mit Anteil > 0, Summe der Anteile = 1. Berücksichtigt die Episch-Garantie der nächsten Truhe.
export function truhenVerteilung(zustand, truhe) {
  if (!truhe) return [];
  const proKarte = truhe.eventChance ? eventKarteVerteilung(zustand, truhe) : truhenKarteVerteilung(zustand, truhe);
  const n = truhe.karten || 0;
  const garantie = typeof epischGarantieIn === 'function' && epischGarantieIn(zustand, truhe) === 1 && stufeZiehbar(zustand, 'episch');
  // ab 0.53.0: erwartete legendäre Karten je Truhe (Garantie = 1, sonst legendaerChance)
  const leg = !stufeZiehbar(zustand, 'legendaer') ? 0
    : legendaerGarantieIn(zustand, truhe) === 1 ? 1 : Math.min(1, Math.max(0, truhe.legendaerChance || 0));
  const summe = {};
  dazu(summe, proKarte, (garantie ? n - 1 : n) - leg);
  if (garantie) summe.episch = (summe.episch || 0) + 1;
  if (leg > 0) summe.legendaer = (summe.legendaer || 0) + leg;
  const gesamt = Object.values(summe).reduce((s, x) => s + x, 0);
  if (gesamt <= 0) return [];
  const reihenfolge = [...REGELN.seltenheiten, ...Object.keys(summe).filter((st) => !REGELN.seltenheiten.includes(st))];
  // ab 0.53.1: bei Legendär zusätzlich die Chance je Truhe (proTruhe), die Anzeige zeigt diese statt des Anteils je Karte
  return reihenfolge.filter((st) => summe[st] > 0).map((stufe) => (stufe === 'legendaer' ? { stufe, anteil: summe[stufe] / gesamt, proTruhe: leg } : { stufe, anteil: summe[stufe] / gesamt }));
}
