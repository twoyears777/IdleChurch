// Spiellogik ohne Oberfläche: Zeit laufen lassen, kaufen, freischalten, Karten verbessern.
import { ertragProZyklus, zyklusDauer, preis, maxKaufbar } from './formeln.js';

export const OFFLINE_MAX_SEK = 8 * 60 * 60; // Offline-Einnahmen höchstens 8 Stunden

// Lässt `sek` Sekunden vergehen. Gibt die verdienten Spenden zurück
// und eine Liste der Ministries, die in dieser Zeit ausgezahlt haben.
export function zeitVergeht(zustand, ministries, sek) {
  let verdient = 0;
  const ausgezahlt = [];
  for (const m of ministries) {
    const l = zustand.lauf.ministries[m.id];
    const k = zustand.dauerhaft.karten[m.id];
    if (!l || l.stufe <= 0) continue;
    if (k.mitarbeiter) l.laeuft = true;
    if (!l.laeuft) continue;

    const dauer = zyklusDauer(m, k);
    l.fortschritt += sek;
    if (l.fortschritt < dauer) continue;

    const ertrag = ertragProZyklus(m, l.stufe, k);
    if (k.mitarbeiter) {
      const runden = Math.floor(l.fortschritt / dauer);
      l.fortschritt -= runden * dauer;
      verdient += runden * ertrag;
    } else {
      // Ohne Mitarbeiter: ein Zyklus, dann wartet das Ministry aufs nächste Antippen
      l.fortschritt = 0;
      l.laeuft = false;
      verdient += ertrag;
    }
    ausgezahlt.push(m.id);
  }
  zustand.lauf.spenden += verdient;
  return { verdient, ausgezahlt };
}

// Beim Öffnen: verpasste Zeit nachholen (gedeckelt).
export function offlineNachholen(zustand, ministries, zuletzt, jetzt = Date.now()) {
  if (!zuletzt) return { verdient: 0, sek: 0 };
  const sek = Math.min(Math.max(0, (jetzt - zuletzt) / 1000), OFFLINE_MAX_SEK);
  if (sek < 1) return { verdient: 0, sek };
  const { verdient } = zeitVergeht(zustand, ministries, sek);
  return { verdient, sek };
}

export function starten(zustand, ministry) {
  const l = zustand.lauf.ministries[ministry.id];
  if (!l || l.stufe <= 0 || l.laeuft) return false;
  l.laeuft = true;
  l.fortschritt = 0;
  return true;
}

export function freischalten(zustand, ministry) {
  const l = zustand.lauf.ministries[ministry.id];
  if (l.stufe > 0 || zustand.lauf.spenden < ministry.freischaltKosten) return false;
  zustand.lauf.spenden -= ministry.freischaltKosten;
  l.stufe = 1;
  return true;
}

// anzahl: Zahl oder 'max'
export function stufenKaufen(zustand, ministry, anzahl = 1) {
  const l = zustand.lauf.ministries[ministry.id];
  if (l.stufe <= 0) return 0;
  const n = anzahl === 'max' ? maxKaufbar(ministry, l.stufe, zustand.lauf.spenden) : anzahl;
  if (n <= 0) return 0;
  const kosten = preis(ministry, l.stufe, n);
  if (kosten > zustand.lauf.spenden) return 0;
  zustand.lauf.spenden -= kosten;
  l.stufe += n;
  return n;
}

// Karten-Verbesserungen kosten Segen. art: 'mitarbeiter' | 'ausstattung' | 'tempo'
export function kartenPreis(ministry, karte, art) {
  if (art === 'mitarbeiter') return karte.mitarbeiter ? null : ministry.karte.mitarbeiter.kosten;
  const stufen = ministry.karte[art];
  const i = karte[art] || 0;
  return i < stufen.length ? stufen[i].kosten : null; // null = schon ganz ausgebaut
}

export function karteVerbessern(zustand, ministry, art) {
  const k = zustand.dauerhaft.karten[ministry.id];
  const kosten = kartenPreis(ministry, k, art);
  if (kosten === null || zustand.dauerhaft.segen < kosten) return false;
  zustand.dauerhaft.segen -= kosten;
  if (art === 'mitarbeiter') k.mitarbeiter = true;
  else k[art] = (k[art] || 0) + 1;
  return true;
}
