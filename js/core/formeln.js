// Formeln für Preise, Ertrag, Tempo und Meilensteine.
// Alle Werte kommen aus den Ministry-Dateien (js/ministries/*.js).

// Ab diesen Stufen bringt ein Ministry jeweils das Doppelte.
// Nach 100 geht es in 50er-Schritten weiter (150, 200, 250 …).
const FESTE_MEILENSTEINE = [10, 25, 50, 100];

export function meilensteineBis(stufe) {
  let anzahl = 0;
  for (const m of FESTE_MEILENSTEINE) if (stufe >= m) anzahl++;
  if (stufe >= 150) anzahl += Math.floor((stufe - 100) / 50);
  return anzahl;
}

export function naechsterMeilenstein(stufe) {
  for (const m of FESTE_MEILENSTEINE) if (stufe < m) return m;
  return 100 + (Math.floor((stufe - 100) / 50) + 1) * 50;
}

export function vorherigerMeilenstein(stufe) {
  let letzter = 0;
  for (const m of FESTE_MEILENSTEINE) if (stufe >= m) letzter = m;
  if (stufe >= 150) letzter = 100 + Math.floor((stufe - 100) / 50) * 50;
  return letzter;
}

// Karten-Boni (bleiben bei Prestige). karte = { mitarbeiter, ausstattung, tempo }
export function ausstattungsFaktor(ministry, karte) {
  let f = 1;
  const stufen = ministry.karte.ausstattung;
  for (let i = 0; i < (karte.ausstattung || 0) && i < stufen.length; i++) f *= stufen[i].faktor;
  return f;
}

export function tempoFaktor(ministry, karte) {
  let f = 1;
  const stufen = ministry.karte.tempo;
  for (let i = 0; i < (karte.tempo || 0) && i < stufen.length; i++) f *= stufen[i].faktor;
  return f;
}

export function ertragProZyklus(ministry, stufe, karte) {
  if (stufe <= 0) return 0;
  return ministry.basisErtrag * stufe * Math.pow(2, meilensteineBis(stufe)) * ausstattungsFaktor(ministry, karte);
}

export function zyklusDauer(ministry, karte) {
  return ministry.zyklusSek * tempoFaktor(ministry, karte);
}

export function ertragProSekunde(ministry, stufe, karte) {
  return ertragProZyklus(ministry, stufe, karte) / zyklusDauer(ministry, karte);
}

// Preis für die nächsten `anzahl` Stufen, wenn man gerade `stufe` hat.
export function preis(ministry, stufe, anzahl = 1) {
  const f = ministry.kostenFaktor;
  const start = ministry.basisKosten * Math.pow(f, stufe);
  return start * (Math.pow(f, anzahl) - 1) / (f - 1);
}

// Wie viele Stufen man sich mit `spenden` leisten kann.
export function maxKaufbar(ministry, stufe, spenden) {
  const f = ministry.kostenFaktor;
  const start = ministry.basisKosten * Math.pow(f, stufe);
  if (spenden < start) return 0;
  let n = Math.floor(Math.log(spenden * (f - 1) / start + 1) / Math.log(f));
  // Rundungsfehler abfangen
  while (n > 0 && preis(ministry, stufe, n) > spenden) n--;
  return n;
}
