// LOGIK: Trades (ab 0.32.0, Wunsch Lukas). Der Opa auf der Bank oder das Kind mit dem Drachen bieten ab und zu einen
// kleinen Tausch an: Karte gegen Karte, Karte gegen Spenden, Karte gegen Segen, Segen gegen Karte, Segen gegen Spenden.
// Annehmen oder Ablehnen beendet das Angebot, nach TRADES.stehSek verfällt es.
// Zustand in dauerhaft.trade = { naechster, angebot }:
//   naechster = Zeitpunkt (ms), ab dem das nächste Angebot kommt (0 = noch nicht geplant)
//   angebot   = null oder { art, von, bis, geben, bekommen }
//     geben    = { karte: { art, id, anzahl } } oder { segen }
//     bekommen = { karte: { art, id, anzahl } } oder { segen } oder { spendenSek } (Sekunden des aktuellen Ertrags,
//                der Betrag wird erst beim Anzeigen/Annehmen berechnet – nach einem Prestige passt er so zum neuen Lauf)
// Gezählt wird nur bei laufender App: main.js schiebt die Zeitpunkte um die Zeit weiter, in der die App weg war.
// „Übrige Karten“ (Vorschlag Claude): die gesammelten Karten einer Art, die noch in keinem Level stecken (anzahl).
// Level und Freischaltung hängen nicht an ihnen – ein Trade lässt also nie ein Level sinken oder eine Karte verschwinden.
// Zufall ist injizierbar (Tests). Kein HTML, keine Texte.
import { TRADES } from '../inhalte/trades.js';
import { MINISTRIES } from '../inhalte/ministries/index.js';
import { ALLE_CHARAKTERE, charakterFuer } from '../inhalte/mitarbeiter/index.js';
import { kartenStand, kartenGeben } from './karten.js';
import { imTopf } from './events.js';
import { ertragGesamtProSekunde, spendenGutschreiben } from './spiel.js';
import { aktiveMinistries } from './plaetze.js';
import { segenGutschreiben } from './schnapszahl.js'; // ab 0.46.0: 67-Aufrundung

const istObjekt = (w) => !!w && typeof w === 'object' && !Array.isArray(w);
const ganz = (x) => { const n = Math.floor(Number(x)); return Number.isFinite(n) && n > 0 ? n : 0; };
const wahl = (liste, zufall) => liste[Math.min(liste.length - 1, Math.floor(zufall() * liste.length))];

// ---------- Karten ----------
function inhalt(k) {
  if (!k) return null;
  if (k.art === 'ministry') return MINISTRIES.find((m) => m.id === k.id) || null;
  if (k.art === 'charakter') return charakterFuer(k.id);
  return null;
}

export function seltenheitVon(k) {
  const x = inhalt(k);
  return x ? x.seltenheit || 'gewoehnlich' : null;
}

export function kartenwert(k, t = TRADES) {
  return t.kartenwert[seltenheitVon(k)] ?? null;
}

// Karte darf in einem Trade vorkommen: gibt es, Seltenheit erlaubt, Event-Charaktere nur während ihres Events (imTopf)
function erlaubt(k, jetzt, t = TRADES) {
  const x = inhalt(k);
  if (!x || x.id !== k.id || !Object.prototype.hasOwnProperty.call(t.kartenwert, x.seltenheit || 'gewoehnlich')) return false;
  return k.art !== 'charakter' || imTopf(x, jetzt);
}

function eintrag(zustand, k) {
  const d = zustand.dauerhaft;
  const e = (k.art === 'ministry' ? d.karten : d.mitarbeiter)[k.id];
  if (!istObjekt(e)) return null;
  return k.art === 'ministry' && e.frei !== true ? null : e;
}

// Übrige Karten einer Art (siehe oben); 0, wenn man die Karte nicht hat
export function uebrigeKarten(zustand, k) {
  const e = eintrag(zustand, k);
  return e ? ganz(e.anzahl) : 0;
}

const ALLE = () => [
  ...MINISTRIES.filter((m) => !m.nurRaetsel).map((m) => ({ art: 'ministry', id: m.id })), // ab 1.12.0 ohne Rätsel-Ministry
  ...ALLE_CHARAKTERE.map((c) => ({ art: 'charakter', id: c.id })),
];

// Karten, die der Spieler abgeben kann: vorhanden, erlaubt, mindestens eine übrige Karte
export function abgebbareKarten(zustand, jetzt, t = TRADES) {
  return ALLE().filter((k) => erlaubt(k, jetzt, t) && uebrigeKarten(zustand, k) > 0);
}

// Karten, die der Spieler bekommen kann: vorhanden (freigeschaltet), erlaubt, nicht auf dem höchsten Level
// (wie bei den Ziehungen: keine Karte ins Leere)
function bekommbareKarten(zustand, jetzt, t = TRADES) {
  return ALLE().filter((k) => erlaubt(k, jetzt, t) && eintrag(zustand, k) && !kartenStand(zustand, k.art, k.id)?.hoechstes);
}

// ---------- Werte ----------
// Spenden-Ertrag pro Sekunde wie bei Truhen und Quest-Truhen (alle gebauten Ministries des Laufs)
export function einkommenProSek(zustand) {
  const e = ertragGesamtProSekunde(zustand, aktiveMinistries(zustand));
  return Number.isFinite(e) && e > 0 ? e : 0;
}

// Wert einer Seite in Segen (zum Prüfen der Fairness): Karten nach kartenwert, Spenden-Sekunden über spendenSekProSegen
export function seitenWert(seite, t = TRADES) {
  if (!seite) return 0;
  if (seite.karte) return (kartenwert(seite.karte, t) || 0) * seite.karte.anzahl;
  if (seite.segen) return seite.segen;
  if (seite.spendenSek) return seite.spendenSek / t.spendenSekProSegen;
  return 0;
}

// ---------- Planung ----------
function tradeZustand(dauerhaft) {
  if (!istObjekt(dauerhaft.trade)) dauerhaft.trade = { naechster: 0, angebot: null };
  return dauerhaft.trade;
}

function tradePlanen(zustand, jetzt, zufall = Math.random, t = TRADES) {
  const tr = tradeZustand(zustand.dauerhaft);
  tr.naechster = jetzt + Math.round((t.abstandMinSek + zufall() * (t.abstandMaxSek - t.abstandMinSek)) * 1000);
}

// App war ms lang weg: Zeitpunkte weiterschieben (gezählt wird nur bei laufender App)
export function tradeVerschieben(zustand, ms) {
  const tr = tradeZustand(zustand.dauerhaft);
  if (!(ms > 0)) return;
  if (tr.naechster > 0) tr.naechster += ms;
  if (tr.angebot) tr.angebot.bis += ms;
}

// Laufendes Angebot oder null (verfallene zählen nicht)
export function tradeAngebot(zustand, jetzt) {
  const a = tradeZustand(zustand.dauerhaft).angebot;
  return a && jetzt < a.bis ? a : null;
}

// Einmal pro Takt aus main.js. anbieter = wer gerade in der Welt steht (['opa', 'kind'], aus der Ansicht).
// Rückgabe: 'neu' | 'verfallen' | 'geplant' (dann speichern) oder null (nichts geändert)
export function tradePruefen(zustand, jetzt, anbieter = [], zufall = Math.random, t = TRADES) {
  const tr = tradeZustand(zustand.dauerhaft);
  if (tr.angebot) {
    // Uhr zurückgestellt (Rest länger als die Stehzeit) zählt wie verfallen
    if (jetzt < tr.angebot.bis && tr.angebot.bis - jetzt <= t.stehSek * 1000) return null;
    tr.angebot = null;
    tradePlanen(zustand, jetzt, zufall, t);
    return 'verfallen';
  }
  // noch nicht geplant oder Uhr zurückgestellt: neu planen (erstes Angebot also nicht sofort nach dem Start)
  if (!(tr.naechster > 0) || tr.naechster - jetzt > t.abstandMaxSek * 1000) { tradePlanen(zustand, jetzt, zufall, t); return 'geplant'; }
  if (jetzt < tr.naechster) return null;
  const da = (anbieter || []).filter((a) => t.anbieter.includes(a));
  const angebot = da.length ? tradeErzeugen(zustand, jetzt, wahl(da, zufall), zufall, t) : null;
  if (!angebot) { tradePlanen(zustand, jetzt, zufall, t); return 'geplant'; }
  tr.angebot = angebot;
  tr.naechster = 0;
  return 'neu';
}

// ---------- Angebot erzeugen ----------
// Karte zum Abgeben: je mehr übrige Karten, desto wahrscheinlicher (Vorschlag Claude)
function abgabeWaehlen(zustand, liste, zufall) {
  const gewichte = liste.map((k) => uebrigeKarten(zustand, k));
  let w = zufall() * gewichte.reduce((s, g) => s + g, 0);
  for (let i = 0; i < liste.length; i++) { w -= gewichte[i]; if (w < 0) return liste[i]; }
  return liste[liste.length - 1];
}

// Karte zum Bekommen: je näher am nächsten Level, desto wahrscheinlicher (ab 0.89.0, Plan Claude)
function zielWaehlen(zustand, liste, zufall, t) {
  const gewichte = liste.map((k) => 1 + (t.naheGewicht || 0) * (kartenStand(zustand, k.art, k.id)?.anteil || 0));
  let w = zufall() * gewichte.reduce((s, g) => s + g, 0);
  for (let i = 0; i < liste.length; i++) { w -= gewichte[i]; if (w < 0) return liste[i]; }
  return liste[liste.length - 1];
}

function anzahlBis(n, zufall) { return 1 + Math.min(n - 1, Math.floor(zufall() * n)); }

export function tradeErzeugen(zustand, jetzt, von, zufall = Math.random, t = TRADES) {
  const abgeben = abgebbareKarten(zustand, jetzt, t);
  const bekommen = bekommbareKarten(zustand, jetzt, t);
  const einkommen = einkommenProSek(zustand) > 0;
  const tauschbar = abgeben.filter((g) => bekommen.some((b) => seltenheitVon(b) === seltenheitVon(g) && !(b.art === g.art && b.id === g.id)));
  const moeglich = {
    karteGegenKarte: tauschbar.length > 0,
    karteGegenSpenden: abgeben.length > 0 && einkommen,
    karteGegenSegen: abgeben.length > 0,
    segenGegenKarte: bekommen.length > 0,
    segenGegenSpenden: einkommen,
  };
  const arten = Object.keys(t.arten).filter((a) => moeglich[a] && t.arten[a] > 0);
  if (!arten.length) return null;
  let w = zufall() * arten.reduce((s, a) => s + t.arten[a], 0);
  let art = arten[arten.length - 1];
  for (const a of arten) { w -= t.arten[a]; if (w < 0) { art = a; break; } }

  let geben, erhalt;
  if (art === 'segenGegenKarte') {
    const k = zielWaehlen(zustand, bekommen, zufall, t);
    const anzahl = anzahlBis(t.maxKarten, zufall);
    erhalt = { karte: { art: k.art, id: k.id, anzahl } };
    geben = { segen: Math.ceil(kartenwert(k, t) * anzahl * t.kaufAnteil) };
  } else if (art === 'segenGegenSpenden') {
    const segen = t.segenGegenSpenden.min + Math.floor(zufall() * (t.segenGegenSpenden.max - t.segenGegenSpenden.min + 1));
    geben = { segen: Math.min(t.segenGegenSpenden.max, segen) };
    erhalt = { spendenSek: geben.segen * t.spendenSekProSegen };
  } else {
    const k = abgabeWaehlen(zustand, art === 'karteGegenKarte' ? tauschbar : abgeben, zufall);
    const anzahl = anzahlBis(Math.min(t.maxKarten, uebrigeKarten(zustand, k)), zufall);
    const wert = kartenwert(k, t) * anzahl;
    geben = { karte: { art: k.art, id: k.id, anzahl } };
    if (art === 'karteGegenSegen') erhalt = { segen: Math.max(1, Math.floor(wert * t.abgabeAnteil)) };
    else if (art === 'karteGegenSpenden') erhalt = { spendenSek: wert * t.spendenAnteil * t.spendenSekProSegen };
    else {
      const ziele = bekommen.filter((b) => seltenheitVon(b) === seltenheitVon(k) && !(b.art === k.art && b.id === k.id));
      const z = zielWaehlen(zustand, ziele, zufall, t);
      let n = Math.min(t.maxKarten, Math.floor(wert * t.tauschAnteil / kartenwert(z, t)));
      if (n > 1 && zufall() < t.tauschWenigerChance) n -= 1;
      if (n < 1) return null;
      erhalt = { karte: { art: z.art, id: z.id, anzahl: n } };
    }
  }
  return { art, von, bis: jetzt + t.stehSek * 1000, geben, bekommen: erhalt };
}

// ---------- Annehmen / Ablehnen ----------
// Was das Angebot gerade wert ist und ob man es sich leisten kann (für Ansicht und Annehmen)
export function tradeStand(zustand, jetzt) {
  const a = tradeAngebot(zustand, jetzt);
  if (!a) return null;
  const spenden = a.bekommen.spendenSek ? a.bekommen.spendenSek * einkommenProSek(zustand) : 0;
  let leistbar = true;
  if (a.geben.segen) leistbar = zustand.dauerhaft.segen >= a.geben.segen;
  if (a.geben.karte) leistbar = erlaubt(a.geben.karte, jetzt) && uebrigeKarten(zustand, a.geben.karte) >= a.geben.karte.anzahl;
  if (a.bekommen.karte && !(erlaubt(a.bekommen.karte, jetzt) && eintrag(zustand, a.bekommen.karte))) leistbar = false;
  if (a.bekommen.spendenSek && !(spenden > 0)) leistbar = false;
  return { angebot: a, leistbar, spenden, rest: (a.bis - jetzt) / 1000 };
}

// Rückgabe: { art, von, karten (Zusammenfassung von kartenGeben), segen, spenden, abgegeben } oder null
export function tradeAnnehmen(zustand, jetzt, zufall = Math.random, t = TRADES) {
  const s = tradeStand(zustand, jetzt);
  if (!s || !s.leistbar) return null;
  const { angebot: a } = s;
  const d = zustand.dauerhaft;
  if (a.geben.segen) d.segen -= a.geben.segen;
  if (a.geben.karte) {
    const e = eintrag(zustand, a.geben.karte);
    e.anzahl = ganz(e.anzahl) - a.geben.karte.anzahl;
  }
  let karten = [];
  let segen = 0;
  if (a.bekommen.karte) karten = kartenGeben(zustand, Array.from({ length: a.bekommen.karte.anzahl }, () => ({ art: a.bekommen.karte.art, id: a.bekommen.karte.id })));
  if (a.bekommen.segen) segen = segenGutschreiben(zustand, a.bekommen.segen);
  const spenden = s.spenden > 0 ? spendenGutschreiben(zustand, s.spenden) : s.spenden;
  tradeZustand(d).angebot = null;
  tradePlanen(zustand, jetzt, zufall, t);
  return { art: a.art, von: a.von, karten, segen, spenden, abgegeben: a.geben };
}

export function tradeAblehnen(zustand, jetzt, zufall = Math.random, t = TRADES) {
  const tr = tradeZustand(zustand.dauerhaft);
  if (!tr.angebot) return false;
  tr.angebot = null;
  tradePlanen(zustand, jetzt, zufall, t);
  return true;
}

// ---------- Spielstand prüfen (speicher.js → ergaenzen) ----------
// Alte Spielstände ohne trade: nichts geplant (das erste Angebot kommt nach dem Abstand). Kaputte Angebote fallen weg.
function seitePruefen(s, mitSpenden) {
  if (!istObjekt(s)) return null;
  if (istObjekt(s.karte)) {
    const k = { art: s.karte.art, id: s.karte.id, anzahl: ganz(s.karte.anzahl) };
    return (k.art === 'ministry' || k.art === 'charakter') && typeof k.id === 'string' && k.anzahl > 0 && k.anzahl <= TRADES.maxKarten ? { karte: k } : null;
  }
  if (ganz(s.segen) > 0) return { segen: ganz(s.segen) };
  if (mitSpenden && Number(s.spendenSek) > 0 && Number.isFinite(Number(s.spendenSek))) return { spendenSek: Number(s.spendenSek) };
  return null;
}

export function tradeErgaenzen(dauerhaft) {
  const alt = istObjekt(dauerhaft.trade) ? dauerhaft.trade : {};
  const naechster = Number(alt.naechster);
  let angebot = null;
  const a = alt.angebot;
  if (istObjekt(a) && Object.prototype.hasOwnProperty.call(TRADES.arten, a.art) && Number.isFinite(Number(a.bis))) {
    const geben = seitePruefen(a.geben, false);
    const bekommen = seitePruefen(a.bekommen, true);
    if (geben && bekommen) angebot = { art: a.art, von: TRADES.anbieter.includes(a.von) ? a.von : TRADES.anbieter[0], bis: Number(a.bis), geben, bekommen };
  }
  dauerhaft.trade = { naechster: Number.isFinite(naechster) && naechster > 0 ? naechster : 0, angebot };
}
