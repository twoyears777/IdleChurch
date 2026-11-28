// LOGIK: Zeit laufen lassen, einsammeln, kaufen, bauen, automatisieren, Karten verbessern.
// Kein HTML, keine Texte, keine Farben.
import { REGELN } from '../inhalte/regeln.js';
import { mitarbeiterFuer } from '../inhalte/mitarbeiter/index.js';
import { neuerLauf, ergaenzen } from './speicher.js';
import { ziehen, anzahlPlaetze, aktiveMinistries } from './plaetze.js';
import { ertragProDurchlauf, ertragProSekunde, durchlaufDauer, preis, maxAnzahl, boniBis } from './formeln.js';

// ---------- Hilfen ----------
// Spenden gutschreiben, ohne über die größte Zahl hinauszulaufen (Unendlich ließe sich nicht speichern)
function gutschreiben(zustand, betrag) {
  const neu = zustand.lauf.spenden + betrag;
  zustand.lauf.spenden = Number.isFinite(neu) ? neu : Number.MAX_VALUE;
}

export function mitarbeiterLevel(zustand, ministryId) {
  const ma = mitarbeiterFuer(ministryId);
  if (!ma) return 0;
  const eintrag = zustand.dauerhaft.mitarbeiter[ma.id];
  return eintrag ? eintrag.level : 0;
}

export function hatMitarbeiter(zustand, ministryId) {
  return mitarbeiterLevel(zustand, ministryId) > 0;
}

export function dauer(zustand, ministry) {
  return durchlaufDauer(ministry, zustand.dauerhaft.karten[ministry.id], mitarbeiterLevel(zustand, ministry.id));
}

export function ertrag(zustand, ministry, stufe) {
  const l = zustand.lauf.ministries[ministry.id];
  return ertragProDurchlauf(ministry, stufe ?? l.stufe, zustand.dauerhaft.karten[ministry.id], mitarbeiterLevel(zustand, ministry.id));
}

// Spenden pro Sekunde je automatisiertem Ministry, größter Ertrag zuerst.
// Ministries ohne AUTO zählen nicht (Entscheidung Lukas, 28.11.2026).
export function spendenProSekunde(zustand, ministries) {
  const liste = [];
  for (const m of ministries) {
    const l = zustand.lauf.ministries[m.id];
    if (!l || l.stufe <= 0 || !l.automatisch) continue;
    liste.push({ ministry: m, stufe: l.stufe,
      proSek: ertragProSekunde(m, l.stufe, zustand.dauerhaft.karten[m.id], mitarbeiterLevel(zustand, m.id)) });
  }
  liste.sort((a, b) => b.proSek - a.proSek);
  const summe = liste.reduce((s, e) => s + e.proSek, 0);
  for (const e of liste) e.anteil = summe > 0 ? e.proSek / summe : 0;
  return { summe, liste };
}

// Ist der Durchlauf fertig und wartet aufs Einsammeln?
export function bereit(zustand, ministry) {
  const l = zustand.lauf.ministries[ministry.id];
  return l.stufe > 0 && !l.automatisch && l.fortschritt >= dauer(zustand, ministry);
}

// ---------- Zeit ----------
// Jedes gebaute Ministry läuft von selbst.
//  - nicht automatisiert: am Ende wartet es, bis man einsammelt
//  - automatisiert: sammelt selbst ein, der nächste Durchlauf startet sofort
export function zeitVergeht(zustand, ministries, sek) {
  let verdient = 0;
  const ausgezahlt = [];
  for (const m of ministries) {
    const l = zustand.lauf.ministries[m.id];
    if (!l || l.stufe <= 0) continue;
    const d = dauer(zustand, m);
    if (!(d > 0) || !(sek > 0)) continue; // Schutz: ohne gültige Dauer/Zeit läuft nichts (kein NaN im Spielstand)
    l.fortschritt += sek;
    if (!l.automatisch) {
      if (l.fortschritt > d) l.fortschritt = d;
      continue;
    }
    if (l.fortschritt < d) continue;
    const runden = Math.floor(l.fortschritt / d);
    l.fortschritt -= runden * d;
    const betrag = runden * ertrag(zustand, m);
    verdient += betrag;
    ausgezahlt.push({ id: m.id, betrag });
  }
  gutschreiben(zustand, verdient);
  return { verdient, ausgezahlt };
}

// Verpasste Zeit nachholen (App war weg), gedeckelt.
export function nachholen(zustand, ministries, zuletzt, jetzt) {
  if (!zuletzt) return { verdient: 0, sek: 0 };
  const max = REGELN.offlineMaxStunden * 3600;
  const sek = Math.min(Math.max(0, (jetzt - zuletzt) / 1000), max);
  if (sek < 1) return { verdient: 0, sek };
  const { verdient } = zeitVergeht(zustand, ministries, sek);
  return { verdient, sek };
}

// Soll nach dem Weglegen die Meldung "Willkommen zurück" kommen?
export function meldungZeigen(verdient, sek) {
  return verdient > 0 && sek >= REGELN.offlineMeldungAbSekunden;
}

// Antippen am Ende eines Durchlaufs: einsammeln, nächster startet.
export function einsammeln(zustand, ministry) {
  if (!bereit(zustand, ministry)) return 0;
  const betrag = ertrag(zustand, ministry);
  gutschreiben(zustand, betrag);
  zustand.lauf.ministries[ministry.id].fortschritt = 0;
  return betrag;
}

// ---------- Bauen, Mitarbeiter, Automatisieren ----------
export function bauen(zustand, ministry) {
  const l = zustand.lauf.ministries[ministry.id];
  if (l.stufe > 0 || zustand.lauf.spenden < ministry.freischaltKosten) return false;
  zustand.lauf.spenden -= ministry.freischaltKosten;
  l.stufe = 1;
  l.fortschritt = 0;
  zustand.dauerhaft.karten[ministry.id].frei = true;
  mitarbeiterBekommen(zustand, ministry.id);
  return true;
}

// Vorerst bekommt man den Mitarbeiter mit dem Bauen (später aus Truhen).
export function mitarbeiterBekommen(zustand, ministryId) {
  const ma = mitarbeiterFuer(ministryId);
  if (!ma || zustand.dauerhaft.mitarbeiter[ma.id]) return false;
  zustand.dauerhaft.mitarbeiter[ma.id] = { level: REGELN.mitarbeiterStartLevel };
  return true;
}

export function kannAutomatisieren(zustand, ministry) {
  const l = zustand.lauf.ministries[ministry.id];
  return l.stufe > 0 && !l.automatisch
    && hatMitarbeiter(zustand, ministry.id)
    && zustand.lauf.spenden >= ministry.automatisierenKosten;
}

export function automatisieren(zustand, ministry) {
  if (!kannAutomatisieren(zustand, ministry)) return false;
  zustand.lauf.spenden -= ministry.automatisierenKosten;
  zustand.lauf.ministries[ministry.id].automatisch = true;
  return true;
}

// ---------- Stufen kaufen ----------
// anzahl: Zahl oder 'max' (bis zum nächsten Bonus). Jeder Bonus gibt Segen.
export function stufenKaufen(zustand, ministry, anzahl = 1) {
  const leer = { gekauft: 0, boni: 0, segen: 0 };
  const l = zustand.lauf.ministries[ministry.id];
  if (l.stufe <= 0) return leer;
  const n = anzahl === 'max' ? maxAnzahl(ministry, l.stufe, zustand.lauf.spenden) : anzahl;
  if (n <= 0) return leer;
  const kosten = preis(ministry, l.stufe, n);
  if (kosten > zustand.lauf.spenden) return leer;

  const boniVorher = boniBis(l.stufe);
  zustand.lauf.spenden -= kosten;
  l.stufe += n;
  const boni = boniBis(l.stufe) - boniVorher;
  const segen = boni * REGELN.segenProBonus;
  zustand.dauerhaft.segen += segen;
  zustand.dauerhaft.zaehler.boni += boni; // für den Erfolg „Boni eingesammelt“
  return { gekauft: n, boni, segen };
}

// ---------- Karten-Sammlung ----------
export function ministryKarteFrei(zustand, ministryId) {
  return zustand.dauerhaft.karten[ministryId]?.frei === true;
}

// ---------- Ministry-Karte: nächstes Level (kostet Segen, bleibt bei Prestige) ----------
export function karteLevelPreis(ministry, karte) {
  const naechstes = ministry.karte.level[(karte.level || 1) - 1];
  return naechstes ? naechstes.kosten : null; // null = höchstes Level
}

export function karteAufsteigen(zustand, ministry) {
  const k = zustand.dauerhaft.karten[ministry.id];
  const kosten = karteLevelPreis(ministry, k);
  if (kosten === null || zustand.dauerhaft.segen < kosten) return false;
  zustand.dauerhaft.segen -= kosten;
  k.level += 1;
  return true;
}

// ---------- Charakter-Karte: nächstes Level (kostet Segen, bleibt bei Prestige) ----------
export function mitarbeiterLevelPreis(level) {
  if (level < 1 || level >= REGELN.mitarbeiterMaxLevel) return null;
  return REGELN.mitarbeiterLevelKosten[level - 1] ?? null;
}

export function mitarbeiterAufsteigen(zustand, mitarbeiterId) {
  const eintrag = zustand.dauerhaft.mitarbeiter[mitarbeiterId];
  if (!eintrag) return false;
  const kosten = mitarbeiterLevelPreis(eintrag.level);
  if (kosten === null || zustand.dauerhaft.segen < kosten) return false;
  zustand.dauerhaft.segen -= kosten;
  eintrag.level += 1;
  return true;
}

// ---------- Was kann man mit dem aktuellen Segen verbessern? ----------
export function karteVerbesserbar(zustand, ministry) {
  const k = zustand.dauerhaft.karten[ministry.id];
  if (!k || k.frei !== true) return false;
  const kosten = karteLevelPreis(ministry, k);
  return kosten !== null && zustand.dauerhaft.segen >= kosten;
}

export function mitarbeiterVerbesserbar(zustand, mitarbeiterId) {
  const eintrag = zustand.dauerhaft.mitarbeiter[mitarbeiterId];
  if (!eintrag) return false;
  const kosten = mitarbeiterLevelPreis(eintrag.level);
  return kosten !== null && zustand.dauerhaft.segen >= kosten;
}

// true, wenn mindestens eine freigeschaltete Karte verbessert werden kann
export function etwasVerbesserbar(zustand, ministries, mitarbeiter) {
  return ministries.some((m) => karteVerbesserbar(zustand, m))
    || mitarbeiter.some((ma) => mitarbeiterVerbesserbar(zustand, ma.id));
}

// ---------- Prestige ----------
// Geht, sobald der Kontostand höher ist als die Baukosten des höchsten Platzes.
export function prestigeSchwelle(zustand) {
  const aktive = aktiveMinistries(zustand);
  return aktive.length ? aktive[aktive.length - 1].freischaltKosten : Infinity;
}

export function kannPrestige(zustand) {
  return zustand.lauf.spenden > prestigeSchwelle(zustand);
}

// Segen für das nächste Prestige: 5 + 1 je Prestige (das erste gibt 6).
export function prestigeSegen(zustand) {
  return REGELN.prestigeSegenGrund + (zustand.dauerhaft.prestige + 1) * REGELN.prestigeSegenProPrestige;
}

// Neuer Lauf: Spenden, Stufen und AUTO auf 0, Ministries neu gezogen und gemischt.
// Bleiben: Segen, Karten-Level, Mitarbeiter, Prestige-Zähler. ministries = ganze Sammlung.
export function prestige(zustand, ministries, zufall = Math.random) {
  if (!kannPrestige(zustand)) return null;
  const segen = prestigeSegen(zustand);
  zustand.dauerhaft.prestige += 1;
  zustand.dauerhaft.segen += segen;
  zustand.lauf = neuerLauf(ministries, ziehen(ministries, anzahlPlaetze(ministries), zufall));
  ergaenzen(zustand.lauf, zustand.dauerhaft, ministries);
  return { segen, nummer: zustand.dauerhaft.prestige };
}
