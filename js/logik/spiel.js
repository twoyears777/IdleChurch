// LOGIK: Zeit laufen lassen, einsammeln, kaufen, bauen, automatisieren, Karten verbessern, Prestige.
// Kein HTML, keine Texte, keine Farben.
import { REGELN } from '../inhalte/regeln.js';
import { mitarbeiterFuer, BESONDERE } from '../inhalte/mitarbeiter/index.js';
import { neuerLauf, ergaenzen } from './speicher.js';
import { anzahlPlaetze, autoSchwierigkeitZiehen, aktiveMinistries, verfuegbareMinistries, imLauf } from './plaetze.js';
import { josuaRest } from './josua.js'; // ab 0.35.0: Prüfungen neu würfeln/streichen
// ab 0.35.0: Prüfungen (Mali) und Gaben (Boni) des Durchlaufs
import { spendenWirkung, geschwindigkeitWirkung, offlineWirkung, offlineStundenGabe, ernteDurchschnitt, autoWirkung, bonusKartenChance, bonusSegenPlus, prestigeKartenPlus,
  pruefungenAnzahl, pruefungenZiehen, pruefungenPruefen, empfohleneAuswahl, auswahlPruefen } from './pruefungen.js';
import { ertragProDurchlauf, ertragProSekunde, durchlaufDauer, geschwindigkeit, preis, maxAnzahl, boniBis, alleMinistriesFaktor, charakterLinear, charakterStufen, ertragFaktor, platzFaktor, kartenBoni, mitarbeiterBoni, kostenFaktor, kartenLevelKostenFaktor, rundeErtrag, rundeKosten } from './formeln.js';
import { kartenStand, mitKartenAufsteigen, truhenKarten, kartenGeben } from './karten.js';
import { auf67, segenGutschreiben } from './schnapszahl.js'; // ab 0.46.0
import { aktiverCharakter, aktivesLevel, charakterEmpfehlung, charakterAuswahlPruefen } from './charakterauswahl.js'; // ab 0.38.0
import { brunnenFaktor } from './isaak.js'; // ab 0.57.0
import { familienFaktor } from './familie.js'; // ab 0.62.0
import { ministryAn } from './schalter.js'; // ab 1.32.1
import { gabenNeuAn } from './gabenneu.js'; // ab 0.88.1: Schalter „gabenneu“ (installiert auch die neuen Gaben-Werte)
import { ichbinFaktor } from './ichbin.js'; // ab 1.41.0: Regenbogen der Rainbow-Karte

// ---------- Hilfen ----------
// Spenden gutschreiben, ohne über die größte Zahl hinauszulaufen (Unendlich ließe sich nicht speichern)
// Ab 0.36.0 (Aufräum-Analyse B10): NaN wird abgewiesen. Vorher machte ein einziger fehlender Inhaltswert (NaN)
// daraus dauerhaft die größte mögliche Zahl (1,8e308 Spenden). Alle Gutschriften laufen hier durch.
function gutschreiben(zustand, betrag) {
  if (typeof betrag !== 'number' || Number.isNaN(betrag)) return;
  const neu = zustand.lauf.spenden + betrag;
  if (Number.isNaN(neu)) return;
  zustand.lauf.spenden = Number.isFinite(neu) ? neu : (neu > 0 ? Number.MAX_VALUE : 0);
}

export function mitarbeiterLevel(zustand, ministryId) {
  const ma = mitarbeiterFuer(ministryId);
  if (!ma) return 0;
  return aktivesLevel(zustand, ma.id); // ab 0.38.0: nur, wenn der Charakter im Durchlauf mitspielt
}

// Faktor der besonderen Charaktere (ab 0.8.0-3, z. B. Maria) auf den Ertrag ALLER Ministries.
// Gilt immer, sobald man die Karte hat, auch offline und ohne AUTO.
export function alleFaktor(zustand) {
  let f = 1;
  for (const q of alleFaktorQuellen(zustand)) f *= q.faktor;
  return f;
}

// ab 0.97.0 (Übersicht „Dein Durchlauf“): dieselben Faktoren einzeln, in derselben Reihenfolge wie in alleFaktor.
// [{ id, art: 'alle' | 'ohne' | 'sammlung' | 'brunnen', faktor }]
export function alleFaktorQuellen(zustand) {
  const liste = [];
  for (const c of BESONDERE) {
    const e = aktiverCharakter(zustand, c.id); // ab 0.38.0: nur gewählte Charaktere
    if (e && c.alleMinistries) liste.push({ id: c.id, art: 'alle', faktor: alleMinistriesFaktor(alleWirkung(zustand, c), e.level) });
    if (e && c.alleOhne && alleOhneAktiv(zustand, c)) liste.push({ id: c.id, art: 'ohne', faktor: alleMinistriesFaktor(c.alleOhne, e.level) }); // ab 0.21.0, Stephanus
    if (e && c.sammlungBonus) liste.push({ id: c.id, art: 'sammlung', faktor: sammlungFaktor(zustand, c) }); // ab 0.32.0, Salomo
    if (e && c.zeitBrunnen) liste.push({ id: c.id, art: 'brunnen', faktor: brunnenFaktor(zustand) }); // ab 0.57.0, Isaak
  }
  const licht = ichbinFaktor(zustand); // ab 1.41.0: Regenbogen von „ICH BIN“ bis zum Prestige
  if (licht > 1) liste.push({ id: 'ichbin', art: 'licht', faktor: licht });
  return liste;
}

// Ab 0.32.0 (Salomo „Weisheit“, Wunsch Lukas): Anzahl verschiedener Karten in der Sammlung – freigeschaltete
// Ministry-Karten + Charakter-Karten (wie der Erfolg „Gesammelte Karten“, js/logik/erfolge.js).
export function verschiedeneKarten(dauerhaft) {
  return Object.values(dauerhaft?.karten || {}).filter((k) => k && k.frei === true).length + Object.keys(dauerhaft?.mitarbeiter || {}).length;
}

// Faktor eines Charakters mit sammlungBonus (Salomo) auf die Spenden aller Ministries:
// 1 + Anzahl verschiedener Karten × (start + proLevel × (Level − 1)) / 100. Ohne die Karte = 1.
export function sammlungFaktor(zustand, c) {
  const e = aktiverCharakter(zustand, c?.id);
  if (!e || !c.sammlungBonus) return 1;
  return sammlungFaktorFuer(c, e.level, verschiedeneKarten(zustand.dauerhaft));
}

// Prozent je verschiedener Karte auf einem Level (Salomo) und der Faktor bei anzahl Karten (auch für die Vorschau auf der Karte)
export function sammlungProzent(c, level) {
  if (!c?.sammlungBonus) return 0;
  return Math.round(charakterLinear(c.sammlungBonus, level) * 100) / 100; // ab 0.86.0 Lv. 11–30 halbe Steigerung
}
export function sammlungFaktorFuer(c, level, anzahl) {
  return Math.round((1 + Math.max(0, anzahl || 0) * sammlungProzent(c, level) / 100) * 100) / 100;
}

// Ab 0.24.0 (Josef, Wunsch Lukas): Charaktere mit mariaBonus erhöhen den Start-Wert eines anderen Charakters (Maria),
// solange man beide hat. Rückgabe: die Wirkung (start/proLevel) des Charakters c mit allen Zuschlägen.
export function alleWirkung(zustand, c) {
  if (!c?.alleMinistries) return null;
  let plus = 0;
  for (const b of BESONDERE) {
    const e = aktiverCharakter(zustand, b.id);
    if (e && b.mariaBonus?.charakter === c.id) plus += charakterLinear(b.mariaBonus, e.level || 1);
  }
  return plus ? { ...c.alleMinistries, start: c.alleMinistries.start + plus } : c.alleMinistries;
}

// Offline-Anteil (ab 0.24.0, Wunsch Lukas): Standard REGELN.offlineAnteil (50 %), × Hirte (offlineBonus).
export function offlineAnteil(zustand) {
  let f = REGELN.offlineAnteil ?? 1;
  for (const q of offlineBonusQuellen(zustand)) f *= q.faktor;
  f *= offlineWirkung(zustand); // ab 0.35.0: Prüfung „Offline halbiert“, Gabe der Bibelstunde
  // ab 0.88.1 (Wunsch Lukas, Schalter „gabenneu“): Deckel 120 % statt 100 %
  return Math.min(gabenNeuAn() ? REGELN.offlineAnteilMaxGabenNeu : 1, f);
}

// ab 0.97.0 (Übersicht): Charaktere mit offlineBonus (Hirte) einzeln – [{ id, faktor }]
export function offlineBonusQuellen(zustand) {
  const liste = [];
  for (const c of BESONDERE) {
    const e = aktiverCharakter(zustand, c.id);
    if (e && c.offlineBonus) liste.push({ id: c.id, faktor: alleMinistriesFaktor(c.offlineBonus, e.level) });
  }
  return liste;
}

// Ab 0.21.0 (Wunsch Lukas, Stephanus): wirkt, solange das Ministry alleOhne.ohne im aktuellen Durchlauf auf keinem Platz steht.
export function alleOhneAktiv(zustand, c) {
  return !!c?.alleOhne && !imLauf(zustand, c.alleOhne.ohne);
}

// Faktor besonderer Charaktere auf EIN Ministry (ab 0.15.0, Lazarus → Lobpreisgottesdienst).
// Wirkt nur, wenn das Ministry im Lauf ist (sonst wird es ohnehin nicht berechnet). Zählt in den ×-Wert der Karte.
export function ministryBonusFaktor(zustand, ministryId) {
  let f = 1;
  for (const c of BESONDERE) {
    const e = aktiverCharakter(zustand, c.id);
    if (e && c.ministryBonus && c.ministryBonus.ministry === ministryId) f *= alleMinistriesFaktor(c.ministryBonus, e.level);
  }
  return f;
}

// Geschwindigkeit besonderer Charaktere auf EIN Ministry (geschwindigkeitBonus: Adam, Jona, Gideon, Elia) und auf
// ALLE Ministries (alleGeschwindigkeit: Ester) – ab 0.20.0, Wunsch Lukas. Die Durchlauf-Dauer wird durch diesen Faktor geteilt.
// Wie ministryBonusFaktor: wirkt nur, wenn das Ministry im Lauf ist; mehrere Charaktere multiplizieren sich (Jona × Elia).
export function geschwindigkeitBonusFaktor(zustand, ministryId) {
  let f = 1;
  for (const c of BESONDERE) {
    const e = aktiverCharakter(zustand, c.id);
    if (!e) continue;
    if (c.geschwindigkeitBonus && c.geschwindigkeitBonus.ministry === ministryId) f *= alleMinistriesFaktor(c.geschwindigkeitBonus, e.level);
  }
  // ab 0.62.0: Familien-Bonus (Mirjam mit Mose und Aaron) × faktor – steckt in alleGeschwindigkeitQuellen
  for (const q of alleGeschwindigkeitQuellen(zustand)) f *= q.faktor;
  return f;
}

// ab 0.97.0 (Übersicht): Charaktere mit alleGeschwindigkeit (Ester, Kalle, Mirjam) einzeln – [{ id, faktor, familie }]
// faktor enthält den Familien-Faktor (wie oben), familie = nur dieser Anteil (1 = kein Familien-Bonus)
export function alleGeschwindigkeitQuellen(zustand) {
  const liste = [];
  for (const c of BESONDERE) {
    const e = aktiverCharakter(zustand, c.id);
    if (!e || !c.alleGeschwindigkeit) continue;
    const familie = familienFaktor(zustand, c.id);
    liste.push({ id: c.id, faktor: alleMinistriesFaktor(c.alleGeschwindigkeit, e.level) * familie, familie });
  }
  return liste;
}

// Ab 0.35.0: Geschwindigkeits-Faktor im Durchlauf = Charaktere (geschwindigkeitBonusFaktor) × Prüfungen/Gaben.
// Prüfungen und Gaben stehen bewusst NICHT in kartenStaerke (sonst würden sie über die Kosten wieder ausgeglichen).
function laufGeschwindigkeit(zustand, ministryId) {
  return geschwindigkeitBonusFaktor(zustand, ministryId) * geschwindigkeitWirkung(zustand);
}

// Gesamte Geschwindigkeit eines Ministrys mit allen Boni (Karte, Charakter, besondere Charaktere; ab 0.20.0; ab 0.35.0 mit Prüfungen/Gaben)
export function geschwindigkeitGesamt(zustand, ministry) {
  return geschwindigkeit(ministry, zustand.dauerhaft.karten[ministry.id], mitarbeiterLevel(zustand, ministry.id), laufGeschwindigkeit(zustand, ministry.id));
}

// Ertrag pro Sekunde eines Ministrys auf einer Stufe, mit allen Boni
export function ertragSek(zustand, ministry, stufe) {
  return ertragProSekunde(ministry, stufe, zustand.dauerhaft.karten[ministry.id], mitarbeiterLevel(zustand, ministry.id), laufGeschwindigkeit(zustand, ministry.id))
    * alleFaktor(zustand) * ministryBonusFaktor(zustand, ministry.id) * platzFaktor(ministry.nr) * spendenWirkung(zustand);
}

// Gesamtbonus eines Ministrys (ab 0.8.0-5): Faktor, wie viel die Karte insgesamt bringt
// (Boni, Karten-Level, Charakter-Karte und besondere Charaktere wie Maria).
// Ohne Platz-Bonus (ab 0.9.0-5): der steht in der Spenden-Übersicht, nicht auf der Karte.
export function gesamtFaktor(zustand, ministry, stufe) {
  const l = zustand.lauf.ministries[ministry.id];
  return ertragFaktor(ministry, stufe ?? (l ? l.stufe : 0), zustand.dauerhaft.karten[ministry.id], mitarbeiterLevel(zustand, ministry.id))
    * alleFaktor(zustand) * ministryBonusFaktor(zustand, ministry.id) * spendenWirkung(zustand); // ab 0.35.0 mit Prüfungen/Gaben (passt zum echten Ertrag)
}

export function dauer(zustand, ministry) {
  return durchlaufDauer(ministry, zustand.dauerhaft.karten[ministry.id], mitarbeiterLevel(zustand, ministry.id), laufGeschwindigkeit(zustand, ministry.id));
}

export function ertrag(zustand, ministry, stufe) {
  const l = zustand.lauf.ministries[ministry.id];
  const e = ertragProDurchlauf(ministry, stufe ?? l.stufe, zustand.dauerhaft.karten[ministry.id], mitarbeiterLevel(zustand, ministry.id))
    * alleFaktor(zustand) * ministryBonusFaktor(zustand, ministry.id) * platzFaktor(ministry.nr) * spendenWirkung(zustand);
  return ministry.rund ? rundeErtrag(e) : e; // ab 1.35.0: Einstiegs-Durchlauf mit ganzen Zahlen
}

// Spenden pro Sekunde je automatisiertem Ministry, größter Ertrag zuerst.
// Ministries ohne AUTO zählen nicht (Entscheidung Lukas, 28.11.2026).
export function spendenProSekunde(zustand, ministries) {
  const liste = [];
  for (const m of ministries) {
    const l = zustand.lauf.ministries[m.id];
    if (!l || l.stufe <= 0 || !l.automatisch) continue;
    liste.push({ ministry: m, stufe: l.stufe,
      proSek: ertragSek(zustand, m, l.stufe) });
  }
  liste.sort((a, b) => b.proSek - a.proSek);
  const summe = liste.reduce((s, e) => s + e.proSek, 0);
  for (const e of liste) e.anteil = summe > 0 ? e.proSek / summe : 0;
  return { summe, liste };
}

// Ertrag pro Sekunde aller gebauten Ministries, auch ohne AUTO (z. B. für die Spenden in Truhen)
export function ertragGesamtProSekunde(zustand, ministries) {
  let summe = 0;
  for (const m of ministries) {
    const l = zustand.lauf.ministries[m.id];
    if (l && l.stufe > 0) summe += ertragSek(zustand, m, l.stufe);
  }
  return summe;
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
// tempo = Faktor des Tempo-Knopfs (ab 0.17.0): die Zeit läuft für alle Ministries so viel schneller. Offline immer 1.
// anteil (ab 0.24.0): Anteil des Ertrags, der gutgeschrieben wird (nur beim Nachholen < 1, Offline-Belohnung).
export function zeitVergeht(zustand, ministries, sek, tempo = 1, anteil = 1) {
  let verdient = 0;
  const ausgezahlt = [];
  const ernteFertig = ernteDurchschnitt(zustand, sek); // ab 1.32.1: „Reiche Ernte“ wächst während des Stücks weiter
  for (const m of ministries) {
    const l = zustand.lauf.ministries[m.id];
    if (!l || l.stufe <= 0) continue;
    const d = dauer(zustand, m);
    if (!(d > 0) || !(sek > 0)) continue; // Schutz: ohne gültige Dauer/Zeit läuft nichts (kein NaN im Spielstand)
    l.fortschritt += sek * (tempo > 0 ? tempo : 1);
    if (!l.automatisch) {
      if (l.fortschritt > d) l.fortschritt = d;
      continue;
    }
    if (l.fortschritt < d) continue;
    const runden = Math.floor(l.fortschritt / d);
    l.fortschritt -= runden * d;
    const betrag = runden * ertrag(zustand, m) * anteil;
    verdient += betrag;
    ausgezahlt.push({ id: m.id, betrag });
  }
  ernteFertig();
  gutschreiben(zustand, verdient);
  return { verdient, ausgezahlt };
}

// Höchste Offline-Zeit in Stunden (ab 0.88.1): REGELN.offlineMaxStunden + Hirte ab Lv. 11 (offlineBonus.stundenProLevelAb11)
// + Gabe des Livestreams (ab 1.32.1).
export function offlineMaxStunden(zustand) {
  let h = REGELN.offlineMaxStunden + offlineStundenGabe(zustand);
  for (const c of BESONDERE) {
    const e = c.offlineBonus?.stundenProLevelAb11 ? aktiverCharakter(zustand, c.id) : null;
    if (e) h += offlineStundenPlus(c, e.level);
  }
  return Math.round(h * 100) / 100;
}

// Zusätzliche Offline-Stunden eines Charakters auf einem Level (Hirte: 0 bis Lv. 10, danach je Level stundenProLevelAb11)
export function offlineStundenPlus(c, level) {
  return charakterStufen(level).danach * (c?.offlineBonus?.stundenProLevelAb11 || 0);
}

// Verpasste Zeit nachholen (App war weg), gedeckelt.
export function nachholen(zustand, ministries, zuletzt, jetzt, opt = {}) {
  if (!zuletzt) return { verdient: 0, sek: 0 };
  const max = offlineMaxStunden(zustand) * 3600;
  const sek = Math.min(Math.max(0, (jetzt - zuletzt) / 1000), max);
  if (sek < 1) return { verdient: 0, sek };
  // ab 0.24.0: nur der Offline-Anteil (Standard 50 %, Hirte mehr); ab 0.55.0 erst ab REGELN.offlineAnteilAbSek (10 s), kürzer = voll
  // ab 1.5.2: die ersten Sekunden zählen immer voll, erst der Rest mit dem Anteil (vorher: 9 s brachten mehr als 10 s)
  const ab = REGELN.offlineAnteilAbSek ?? 0;
  const anteil = opt.anteil ?? (sek <= ab ? 1 : (ab + (sek - ab) * offlineAnteil(zustand)) / sek);
  let { verdient } = zeitVergeht(zustand, ministries, sek, 1, anteil);
  // ab 0.46.0: Offline-Ertrag mit 67-Aufrundung (schnapszahl.js)
  if (verdient > 0) {
    const plus = auf67(zustand.lauf.spenden - verdient, verdient) - verdient;
    if (plus > 0) { gutschreiben(zustand, plus); verdient += plus; }
  }
  return { verdient, sek };
}

// Soll nach dem Weglegen die Meldung "Willkommen zurück" kommen?
export function meldungZeigen(verdient, sek) {
  return verdient > 0 && sek >= REGELN.offlineMeldungAbSekunden;
}

// Ab 0.18.0 (Timotheus): Spenden von außerhalb eines Durchlaufs gutschreiben
// Ab 0.46.0: mit 67-Aufrundung (schnapszahl.js). Rückgabe: tatsächlich gutgeschriebene Spenden
export function spendenGutschreiben(zustand, betrag) {
  const echt = auf67(zustand.lauf.spenden, betrag);
  gutschreiben(zustand, echt);
  return echt;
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
  l.autoBasis = autoBasisLive(zustand, ministry); // ab 0.48.0 (Wunsch Lukas, Variante B): AUTO-Preis beim Bauen festschreiben
  if (!ministry.nurRaetsel) zustand.dauerhaft.karten[ministry.id].frei = true; // ab 1.12.0: Jüngerschaftsschule nur über Rätsel
  // ab 0.16.0 kein Mitarbeiter mehr mit dem Bauen (Lukas): den muss man als Karte ziehen
  return true;
}

// AUTO-Preis (ab 0.23.0, Wunsch Lukas): der größere von festem Platzpreis und autoSekunden × Einkommen pro Sekunde
// aller gebauten Ministries (auch ohne AUTO). Ab 0.48.0 (Wunsch Lukas, Variante B) wird dieser Grundpreis beim Bauen
// festgeschrieben (lauf.ministries[id].autoBasis), damit weitere Ministries AUTO nicht teurer machen. Prüfung „AUTO teurer“ und
// Gabe des Jugendgottesdiensts (autoWirkung) wirken weiter live. Ansicht und automatisieren() nutzen dieselbe Funktion.
function autoBasisLive(zustand, ministry) {
  const art = zustand.lauf.autoSchwierigkeit?.[(ministry.nr || 1) - 1];
  const sek = Object.prototype.hasOwnProperty.call(REGELN.autoSekunden, art) ? REGELN.autoSekunden[art] : 0;
  if (!(sek > 0)) return ministry.automatisierenKosten;
  return Math.max(ministry.automatisierenKosten, sek * ertragGesamtProSekunde(zustand, aktiveMinistries(zustand)));
}

export function autoPreis(zustand, ministry) {
  const fest = zustand.lauf.ministries[ministry.id]?.autoBasis;
  const p = (fest > 0 ? fest : autoBasisLive(zustand, ministry)) * autoWirkung(zustand);
  return ministry.rund ? rundeKosten(p) : p; // ab 1.35.0: Einstiegs-Durchlauf mit ganzen Zahlen
}

// ab 0.48.0: Spielstände von vorher – gebaute Ministries ohne festen AUTO-Preis bekommen einmal den aktuellen
export function autoPreiseFestschreiben(zustand) {
  let geaendert = false;
  for (const m of aktiveMinistries(zustand)) {
    const l = zustand.lauf.ministries[m.id];
    if (l && l.stufe > 0 && !l.automatisch && !(l.autoBasis > 0)) { l.autoBasis = autoBasisLive(zustand, m); geaendert = true; }
  }
  return geaendert;
}

export function kannAutomatisieren(zustand, ministry) {
  const l = zustand.lauf.ministries[ministry.id];
  // ab 0.16.0 ohne Mitarbeiter möglich (Mitarbeiter muss man jetzt ziehen, neue Ministries haben keinen)
  return l.stufe > 0 && !l.automatisch
    && zustand.lauf.spenden >= autoPreis(zustand, ministry);
}

export function automatisieren(zustand, ministry) {
  if (!kannAutomatisieren(zustand, ministry)) return false;
  zustand.lauf.spenden -= autoPreis(zustand, ministry);
  zustand.lauf.ministries[ministry.id].automatisch = true;
  return true;
}

// ---------- Stufen kaufen ----------
// anzahl: Zahl oder 'max' (bis zum nächsten Bonus). Jeder Bonus gibt Segen und
// mit etwas Glück eine Karte dieses Ministrys (ab 0.8.0, Chance in regeln.js).
export function stufenKaufen(zustand, ministry, anzahl = 1, zufall = Math.random) {
  const leer = { gekauft: 0, boni: 0, segen: 0, karten: 0 };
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
  let segen = boni * REGELN.segenProBonus;
  for (let i = 0; i < boni; i++) segen += bonusSegenPlus(zustand, zufall); // ab 0.35.0: + Gabe des Kirchencafés (ab 0.35.1 mit Rest-Chance)
  segen = segenGutschreiben(zustand, segen); // ab 0.46.0: mit 67-Aufrundung
  zustand.dauerhaft.zaehler.boni += boni; // für den Erfolg „Boni eingesammelt“
  let karten = 0;
  const chance = bonusKartenChance(zustand, REGELN.bonusKarteChance); // ab 0.35.0: Prüfung/Gabe (Krabbelgruppe)
  for (let i = 0; i < boni; i++) if (zufall() < chance) karten++;
  if (karten > 0) kartenGeben(zustand, Array.from({ length: karten }, () => ({ art: 'ministry', id: ministry.id })));
  return { gekauft: n, boni, segen, karten };
}

// ---------- Karten-Sammlung ----------
export function ministryKarteFrei(zustand, ministryId) {
  return zustand.dauerhaft.karten[ministryId]?.frei === true;
}

// ---------- Karten: nächstes Level (ab 0.8.0 mit gesammelten Karten, bleibt bei Prestige) ----------
export function karteAufsteigen(zustand, ministry) {
  if (!ministryKarteFrei(zustand, ministry.id)) return false;
  return mitKartenAufsteigen(zustand, 'ministry', ministry.id);
}

export function mitarbeiterAufsteigen(zustand, mitarbeiterId) {
  return mitKartenAufsteigen(zustand, 'charakter', mitarbeiterId);
}

// Genug Karten und (ab 0.57.0) genug Segen fürs nächste Level?
export function karteVerbesserbar(zustand, ministry) {
  if (!ministryAn(ministry) || !ministryKarteFrei(zustand, ministry.id)) return false; // ab 1.32.1: Schalter aus = kein roter Punkt
  return kartenStand(zustand, 'ministry', ministry.id)?.bereit === true;
}

export function mitarbeiterVerbesserbar(zustand, mitarbeiterId) {
  return kartenStand(zustand, 'charakter', mitarbeiterId)?.bereit === true;
}

// true, wenn mindestens eine freigeschaltete Karte verbessert werden kann
export function etwasVerbesserbar(zustand, ministries, mitarbeiter) {
  return ministries.some((m) => karteVerbesserbar(zustand, m))
    || mitarbeiter.some((ma) => mitarbeiterVerbesserbar(zustand, ma.id));
}

// ---------- Schwierigkeit pro Prestige (ab 0.19.0) ----------
// Kartenstärke eines Ministrys: Faktor auf die Spenden pro Sekunde aus Ministry-Karte (Ertrag × Geschwindigkeit),
// Charakter (Ertrag × Geschwindigkeit) und besonderen Charakteren (Maria, Lazarus, Zachäus; ab 0.20.0 Geschwindigkeit von Adam, Jona, Gideon, Ester, Elia).
// Ohne Stufen-Boni und ohne Platz-Bonus (die gehören zum Durchlauf, nicht zur Sammlung).
export function kartenStaerke(zustand, ministry) {
  const kb = kartenBoni(ministry, zustand.dauerhaft.karten[ministry.id]?.level || 1);
  const mb = mitarbeiterBoni(mitarbeiterLevel(zustand, ministry.id));
  return kb.ertrag * kb.geschwindigkeit * mb.ertrag * mb.geschwindigkeit
    * alleFaktor(zustand) * ministryBonusFaktor(zustand, ministry.id) * geschwindigkeitBonusFaktor(zustand, ministry.id); // ab 0.20.0 mit Geschwindigkeits-Charakteren
}

// Ab 0.35.1: Karten-Level geben keine Spenden-/Tempo-Boni mehr → die Kartenstärke ist kleiner. Ein Durchlauf, der vorher
// begonnen hat, hätte noch die alten (hohen) Platzkosten bei kleinerem Ertrag. Deshalb einmal neu rechnen (dauerhaft.kostenStand).
// Gibt true zurück, wenn neu gerechnet wurde.
export function kostenNachrechnen(zustand, ministries) {
  const d = zustand.dauerhaft;
  // ab 1.3.0: Stand 3 = Charaktere zählen nicht mehr in die Kosten → laufende Durchläufe einmal neu rechnen
  // ab 1.5.1: Stand 4 = Charaktere zählen wieder, aber gedämpft (REGELN.kostenCharakterHochzahl) → einmal neu rechnen
  // ab 1.25.2: Stand 5 = Stärke der ganzen Aufstellung statt Aufschlag ab Prestige 30. Laufende Durchläufe über Prestige 30 bekommen
  // den neuen Faktor sofort (sonst fiele ihr Aufschlag aus 1.25.1 ersatzlos weg), alle anderen erst ab dem nächsten Prestige.
  const stand = d.kostenStand || 0;
  if (stand >= 5) return false;
  d.kostenStand = 5;
  if (!((d.prestige || 0) > 0) || !Array.isArray(zustand.lauf?.plaetze)) return false; // erster Durchlauf: Kosten sind 1
  const hoch = d.prestige > 30;
  if (hoch) zustand.lauf.kostenAufstellung = aufstellungKosten(zustand, ministries);
  if (stand >= 4) return hoch;
  zustand.lauf.kosten = kostenFaktoren(zustand, ministries);
  return true;
}

// Kostenfaktoren für die Plätze des aktuellen Laufs (Platz 1 zuerst). ministries = ganze Sammlung.
// ab 1.3.0 (Wunsch Lukas 15.12.2026: „die Charaktere sollen keinen Einfluss auf die Kosten haben“): nur noch die
// Ministry-Karte zählt (kostenStaerke), Charaktere nicht mehr. Vorher landete das stärkste Ministry per „Empfohlen“
// auf Platz 7 und machte dort alles um seine Charakter-Stärke teurer.
export function kostenStaerke(ministry) {
  const kb = kartenBoni(ministry);
  return kb.ertrag * kb.geschwindigkeit;
}

// ab 1.5.1 (Hotfix, Go Lukas 15.12.2026): ganz ohne Charaktere waren Prestiges mit starken Charakteren und schwachen
// Ministry-Karten in Minuten durch (live: 10 Prestiges in 90 min). Charaktere zählen wieder, aber gedämpft
// (Charakter-Anteil hoch REGELN.kostenCharakterHochzahl) – Platz 7 wird so nicht mehr um das 100-Fache teurer.
export function kostenStaerkeMitCharakteren(zustand, ministry) {
  const karte = kostenStaerke(ministry);
  const gesamt = kartenStaerke(zustand, ministry);
  const charaktere = karte > 0 && Number.isFinite(gesamt) ? gesamt / karte : 1;
  return karte * Math.pow(Math.max(charaktere, 1), REGELN.kostenCharakterHochzahl);
}

// Charakter-Anteil eines Ministrys (Kartenstärke ohne die Ministry-Karte), mindestens 1
function charakterAnteil(zustand, ministry) {
  const anteil = kartenStaerke(zustand, ministry) / kostenStaerke(ministry);
  return Number.isFinite(anteil) ? Math.max(anteil, 1) : 1;
}

// ab 1.25.2 (Wunsch Lukas 25.12.2026): Kostenfaktor nach der Stärke der ganzen Aufstellung (REGELN.kostenAufstellung).
// Vorher zahlte jeder Platz nur für sich: starke Charaktere auf den unteren Plätzen verdienten viel, die oberen blieben billig,
// und Bauen/AUTO kosteten immer gleich viel. Im allerersten Durchlauf 1.
export function aufstellungStaerke(zustand, ministries) {
  const logs = (zustand.lauf.plaetze || []).map((id) => ministries.find((x) => x.id === id)).filter(Boolean).map((m) => Math.log(charakterAnteil(zustand, m)));
  return logs.length ? Math.exp(logs.reduce((a, b) => a + b, 0) / logs.length) : 1;
}

export function aufstellungKosten(zustand, ministries) {
  const k = REGELN.kostenAufstellung;
  if (!k || !((zustand.dauerhaft.prestige || 0) > 0)) return 1;
  return Math.min(k.max || Infinity, Math.max(1, Math.pow(aufstellungStaerke(zustand, ministries) / k.frei, k.hochzahl)));
}

export function kostenFaktoren(zustand, ministries) {
  return (zustand.lauf.plaetze || []).map((id) => {
    const m = ministries.find((x) => x.id === id);
    // ab 1.6.0: × Karten-Level (kartenLevelKostenFaktor); das ist der Stufen-Faktor, Bauen/AUTO siehe plaetze.js → bauFaktor
    return m ? kostenFaktor(kostenStaerkeMitCharakteren(zustand, m)) * kartenLevelKostenFaktor(zustand.dauerhaft.karten[m.id]?.level || 1) : 1;
  });
}

// ab 1.5.2 (Prüfung 16.12.2026, Vorschlag Claude): Jahwes erschaffenes Ministry bekommt beim Erschaffen denselben Kostenfaktor
// wie ein Platz (Karte × gedämpfte Charaktere). Vorher kostete es immer den Grundpreis – mit starken Karten war es der
// billigste und stärkste Platz. Durchläufe, in denen es schon erschaffen ist, behalten Faktor 1 (kein Wert gespeichert).
export function schoepfungKostenSetzen(zustand, ministries) {
  const m = ministries.find((x) => x.id === zustand.lauf.schoepfung);
  zustand.lauf.schoepfungKosten = m && (zustand.dauerhaft.prestige || 0) > 0
    ? kostenFaktor(kostenStaerkeMitCharakteren(zustand, m)) * kartenLevelKostenFaktor(zustand.dauerhaft.karten[m.id]?.level || 1) : 1; // ab 1.6.0 mit Karten-Level
  return zustand.lauf.schoepfungKosten;
}

// ---------- Prestige ----------
// Ab 0.11.0: geht, sobald das Ministry auf dem höchsten Platz REGELN.prestigeAbStufe erreicht hat.
// Gibt Platz-Nummer, aktuelle Stufe dort (0 = noch nicht gebaut) und Ziel-Stufe zurück.
export function prestigeFortschritt(zustand) {
  const aktive = aktiveMinistries(zustand).filter((m) => !m.schoepfung); // ab 1.0.0: Jahwes Ministry zählt nicht fürs Prestige
  const letzter = aktive[aktive.length - 1];
  const l = letzter && zustand.lauf.ministries[letzter.id];
  return { platz: aktive.length, stufe: l ? l.stufe : 0, ziel: REGELN.prestigeAbStufe };
}

export function kannPrestige(zustand) {
  const f = prestigeFortschritt(zustand);
  return f.platz > 0 && f.stufe >= f.ziel;
}

// Faktor auf die Prestige-Chancen für Selten/Sehr Selten/Ultra Selten (ab 0.23.0, Wunsch Lukas):
// 1 + MaxPlus × (1 − e^(−Prestiges/Tempo)). prestigeAnzahl = bisherige Prestiges (vor dem neuen).
export function prestigeChanceFaktor(prestigeAnzahl) {
  const n = Math.max(0, Number(prestigeAnzahl) || 0);
  return 1 + REGELN.prestigeChanceMaxPlus * (1 - Math.exp(-n / REGELN.prestigeChanceTempo));
}

// ab 0.38.0 (Feedback #2, Wunsch Lukas): Bonus auf die Prestige-Belohnung, wenn das Ministry auf dem höchsten Platz über
// REGELN.prestigeAbStufe hinaus gelevelt ist: Anteil 0 … prestigeBonusMax (0,002 je Stufe → Stufe 15 = 0,01 = +1 %).
export function prestigeBonus(zustand) {
  const f = prestigeFortschritt(zustand);
  const ueber = Math.max(0, (f.stufe || 0) - f.ziel);
  return Math.min(REGELN.prestigeBonusMax, Math.round(ueber * REGELN.prestigeBonusProStufe * 10000) / 10000);
}
const mitPrestigeBonus = (zustand, wert) => Math.round(wert * (1 + prestigeBonus(zustand)));

// Segen für das nächste Prestige: 5 + 1 je Prestige (das erste gibt 6), ab 0.38.0 mal (1 + prestigeBonus).
export function prestigeSegen(zustand) {
  return mitPrestigeBonus(zustand, REGELN.prestigeSegenGrund + (zustand.dauerhaft.prestige + 1) * REGELN.prestigeSegenProPrestige);
}

// Karten fürs nächste Prestige (ab 0.38.0): Grundzahl + Gabe der Jungschar, mal (1 + prestigeBonus)
export function prestigeKartenAnzahl(zustand, zufall) {
  return mitPrestigeBonus(zustand, REGELN.prestigeKarten + prestigeKartenPlus(zustand, zufall));
}

// Neuer Lauf: Spenden, Stufen und AUTO auf 0. Bleiben: Segen, Karten-Level, gesammelte Karten, Mitarbeiter, Prestige-Zähler.
// ministries = ganze Sammlung. Ab 0.8.0 gibt es dazu Karten (REGELN.prestigeKarten), zufällig verteilt.
// Ab 0.35.0 (Wunsch Lukas): Der neue Lauf zieht seine Prüfungen und startet mit dem Vorschlag „Empfohlen“; die Seite
// „Neuer Durchlauf“ ist offen (lauf.auswahl.offen), bis man die eigene Auswahl bestätigt (auswahlBestaetigen).
// Der alte Parameter wunsch (Josua bis 0.34.0) wird nicht mehr gebraucht.
export function prestige(zustand, ministries, zufall = Math.random) {
  if (!kannPrestige(zustand)) return null;
  let segen = prestigeSegen(zustand);
  const chanceFaktor = prestigeChanceFaktor(zustand.dauerhaft.prestige); // ab 0.23.0, vor dem Hochzählen
  // ab 0.35.0: Gabe der Jungschar im zu Ende gehenden Durchlauf; ab 0.38.0 mit Prestige-Bonus (vor dem Hochzählen)
  const kartenAnzahl = prestigeKartenAnzahl(zustand, zufall);
  zustand.dauerhaft.prestige += 1;
  segen = segenGutschreiben(zustand, segen); // ab 0.46.0: mit 67-Aufrundung
  // ab 0.17.0 mit kleiner Chance auf seltene und sehr seltene Karten (wie in den Truhen)
  const karten = kartenGeben(zustand, truhenKarten(zustand, kartenAnzahl, REGELN.prestigeSelteneChance * chanceFaktor, zufall, REGELN.prestigeSehrSelteneChance * chanceFaktor, REGELN.prestigeUltraSelteneChance * chanceFaktor));
  // ab 0.16.0 nur aus den verfügbaren Ministries (Start + freigeschaltete Karten; nach den Prestige-Karten, damit neue schon zählen)
  const topf = verfuegbareMinistries(ministries, zustand.dauerhaft);
  const topfIds = topf.map((m) => m.id);
  const anzahl = anzahlPlaetze(topf);
  const pruefungen = pruefungenZiehen(topfIds, pruefungenAnzahl(zustand.dauerhaft.prestige), zufall);
  const ids = empfohleneAuswahl(topfIds, anzahl, pruefungen, (id) => kartenStaerke(zustand, topf.find((m) => m.id === id)),
    (id) => charakterAnteil(zustand, topf.find((m) => m.id === id)));
  zustand.lauf = neuerLauf(topf, ids);
  ergaenzen(zustand.lauf, zustand.dauerhaft, ministries);
  // ab 0.19.0: Kosten pro Platz nach der Kartenstärke (nach den Prestige-Karten, damit sie schon zählen)
  zustand.lauf.kosten = kostenFaktoren(zustand, ministries);
  zustand.lauf.kostenAufstellung = aufstellungKosten(zustand, ministries);
  // ab 0.23.0: AUTO-Schwierigkeit pro Platz zufällig, aber ausgewogen (Platz 1 leicht)
  zustand.lauf.autoSchwierigkeit = autoSchwierigkeitZiehen(zustand.lauf.plaetze.length, zufall);
  zustand.lauf.pruefungen = pruefungen;
  zustand.lauf.auswahl = { offen: true, gewuerfelt: 0, gestrichen: 0 };
  zustand.lauf.charaktere = charakterEmpfehlung(zustand, ids); // ab 0.38.0: Vorschlag, auf der Seite „Neuer Durchlauf“ änderbar
  zustand.lauf.kosten = kostenFaktoren(zustand, ministries); // ab 0.38.0 nach der Charakter-Auswahl (ab 1.5.1 Charaktere gedämpft)
  zustand.lauf.kostenAufstellung = aufstellungKosten(zustand, ministries);
  return { segen, nummer: zustand.dauerhaft.prestige, karten, pruefungen };
}

// ---------- Neuer Durchlauf: Ministries wählen (ab 0.35.0, Wunsch Lukas) ----------
// Ministries, die man auf der Seite „Neuer Durchlauf“ wählen kann (Start-Ministries + freigeschaltete Karten)
export function waehlbareMinistries(zustand, ministries) {
  return verfuegbareMinistries(ministries, zustand.dauerhaft);
}

export function auswahlOffen(zustand) {
  return zustand.lauf?.auswahl?.offen === true;
}

// Vorschlag „Empfohlen“ für die gerade offene Seite (gleiche Regel wie beim Prestige)
export function auswahlEmpfehlung(zustand, ministries) {
  const topf = waehlbareMinistries(zustand, ministries);
  return empfohleneAuswahl(topf.map((m) => m.id), anzahlPlaetze(topf), pruefungenPruefen(zustand.lauf.pruefungen),
    (id) => kartenStaerke(zustand, topf.find((m) => m.id === id)),
    (id) => charakterAnteil(zustand, topf.find((m) => m.id === id)));
}

// ab 0.48.0 (Wunsch Lukas: Haken statt Tauschen): gewählte Ministries auf die Plätze verteilen – gleiche Regel wie „Empfohlen“
// (Gegen-Ministries der Prüfungen zuerst, dann schwächste unten, stärkste oben). Annahme Claude.
export function auswahlOrdnen(zustand, ministries, ids) {
  const topf = waehlbareMinistries(zustand, ministries).filter((m) => (ids || []).includes(m.id));
  return empfohleneAuswahl(topf.map((m) => m.id), topf.length, pruefungenPruefen(zustand.lauf.pruefungen),
    (id) => kartenStaerke(zustand, topf.find((m) => m.id === id)),
    (id) => charakterAnteil(zustand, topf.find((m) => m.id === id)));
}

// Auswahl bestätigen: ids = Platz 1, 2, … (genau so viele wie Plätze, alle wählbar, keine doppelten).
// Setzt Plätze, Kosten pro Platz und schließt die Seite. Was schon im Lauf ist (Spenden, Quests, Prüfungen, AUTO-Schwierigkeit
// je Platz), bleibt; steht auf einem Platz dasselbe Ministry wie vorher, bleibt auch sein Fortschritt. true = übernommen.
// ab 0.38.0: charaktere = gewählte Charaktere (charakterAuswahlPruefen); fehlt der Wert, gilt der Vorschlag „Empfohlen“.
export function auswahlBestaetigen(zustand, ministries, ids, charaktere = undefined) {
  const lauf = zustand.lauf;
  if (!auswahlOffen(zustand)) return false;
  const topf = waehlbareMinistries(zustand, ministries);
  const gueltig = auswahlPruefen(ids, topf.map((m) => m.id), anzahlPlaetze(topf));
  if (!gueltig) return false;
  const chars = charaktere === undefined ? charakterEmpfehlung(zustand, gueltig) : charakterAuswahlPruefen(zustand, charaktere);
  if (!chars) return false;
  lauf.charaktere = chars;
  const alt = lauf.ministries || {};
  const altPlaetze = lauf.plaetze || [];
  lauf.plaetze = gueltig;
  lauf.ministries = {};
  gueltig.forEach((id, i) => {
    lauf.ministries[id] = altPlaetze[i] === id && alt[id] ? alt[id] : { stufe: i === 0 ? 1 : 0, fortschritt: 0, automatisch: false };
  });
  ergaenzen(lauf, zustand.dauerhaft, ministries);
  lauf.kosten = kostenFaktoren(zustand, ministries);
  lauf.kostenAufstellung = aufstellungKosten(zustand, ministries);
  lauf.auswahl = { ...lauf.auswahl, offen: false };
  return true;
}

// Josua (ab 0.35.0): eine Prüfung auf der offenen Seite neu würfeln (eine andere, die noch nicht dabei ist).
// Rückgabe: id der neuen Prüfung oder null (nicht erlaubt, nichts mehr frei).
export function pruefungNeuWuerfeln(zustand, ministries, i, zufall = Math.random) {
  if (!auswahlOffen(zustand) || josuaRest(zustand).neuWuerfeln <= 0) return null;
  const liste = pruefungenPruefen(zustand.lauf.pruefungen);
  if (!Number.isInteger(i) || !liste[i]) return null;
  const topfIds = waehlbareMinistries(zustand, ministries).map((m) => m.id);
  const neu = pruefungenZiehen(topfIds, 1, zufall, liste)[0];
  if (!neu) return null;
  liste[i] = neu;
  zustand.lauf.pruefungen = liste;
  zustand.lauf.auswahl.gewuerfelt = (zustand.lauf.auswahl.gewuerfelt || 0) + 1;
  return neu;
}

// Josua ab Karten-Level 5: eine Prüfung streichen. true = gestrichen.
export function pruefungStreichen(zustand, i) {
  if (!auswahlOffen(zustand) || josuaRest(zustand).streichen <= 0) return false;
  const liste = pruefungenPruefen(zustand.lauf.pruefungen);
  if (!Number.isInteger(i) || !liste[i]) return false;
  liste.splice(i, 1);
  zustand.lauf.pruefungen = liste;
  zustand.lauf.auswahl.gestrichen = (zustand.lauf.auswahl.gestrichen || 0) + 1;
  return true;
}

// Josua „Die Mauern fallen“ (ab 0.88.1, Wunsch Lukas, Schalter „gabenneu“): eine Prüfung streichen und dafür Segen bekommen.
// Rückgabe: gutgeschriebener Segen (0 = nicht erlaubt).
export function pruefungMauern(zustand, i) {
  const rest = josuaRest(zustand);
  if (!auswahlOffen(zustand) || !(rest.mauern > 0)) return 0;
  const liste = pruefungenPruefen(zustand.lauf.pruefungen);
  if (!Number.isInteger(i) || !liste[i]) return 0;
  liste.splice(i, 1);
  zustand.lauf.pruefungen = liste;
  zustand.lauf.auswahl.gefallen = (zustand.lauf.auswahl.gefallen || 0) + 1;
  return rest.mauernSegen > 0 ? segenGutschreiben(zustand, rest.mauernSegen) : 0;
}
