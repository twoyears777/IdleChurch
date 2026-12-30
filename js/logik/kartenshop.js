// LOGIK: Karten-Shop (ab 0.25.0, Wunsch Lukas) – Karten ab Selten einzeln für Segen kaufen.
// Angebot je Zeitblock (alle KARTENSHOP.abstandStunden Stunden, feste Uhrzeiten nach Gerätezeit) im Spielstand:
// dauerhaft.kartenshop = { block: <Start des Zeitblocks in ms>, felder: [{ art, id, stufe, rest } | null, …] }
// Reroll (ab 0.33.0): dauerhaft.kartenshopReroll = { tag: 'JJJJ-MM-TT' (Gerätezeit), anzahl: Rerolls an diesem Tag } – eigener Eintrag,
// damit weder das neue Angebot alle 4 h noch ein Prestige den Zähler zurücksetzt; nur der Tageswechsel (0 Uhr).
// Neues Laden der App würfelt nichts neu. Kein HTML, keine Texte, keine Farben. Werte in js/inhalte/kartenshop.js.
import { KARTENSHOP } from '../inhalte/kartenshop.js';
import { MINISTRIES } from '../inhalte/ministries/index.js';
import { charakterFuer } from '../inhalte/mitarbeiter/index.js';
import { karteDerStufe, kartenStand, kartenGeben } from './karten.js';
import { imTopf } from './events.js';
import { ministryAn } from './schalter.js'; // ab 1.33.0

const STUNDE_MS = 3600 * 1000;

// Start des Zeitblocks (Gerätezeit, z. B. 8:00 Uhr) für den Zeitpunkt jetzt
export function kartenshopBlock(jetzt, shop = KARTENSHOP) {
  const d = new Date(jetzt);
  d.setHours(Math.floor(d.getHours() / shop.abstandStunden) * shop.abstandStunden, 0, 0, 0);
  return d.getTime();
}

// Start des nächsten Zeitblocks (setHours rechnet über Mitternacht und Zeitumstellung richtig weiter)
export function kartenshopNaechster(jetzt, shop = KARTENSHOP) {
  const d = new Date(kartenshopBlock(jetzt, shop));
  d.setHours(d.getHours() + shop.abstandStunden);
  const t = d.getTime();
  return t > jetzt ? t : jetzt + shop.abstandStunden * STUNDE_MS; // Sicherheitsnetz
}

// Sekunden bis zum neuen Angebot
export function kartenshopRestSek(jetzt, shop = KARTENSHOP) {
  return Math.max(0, (kartenshopNaechster(jetzt, shop) - jetzt) / 1000);
}

// Karte gibt es (noch) im Spiel und darf gerade gezogen werden (Event-Charaktere nur im Event, wie bei Truhen)
function gueltig(k, jetzt) {
  if (!k || (k.art !== 'ministry' && k.art !== 'charakter') || typeof k.id !== 'string') return false;
  if (k.art === 'ministry') return MINISTRIES.some((m) => m.id === k.id && ministryAn(m));
  const c = charakterFuer(k.id);
  return !!c && c.id === k.id && imTopf(c, jetzt);
}

// Kandidaten einer Seltenheit: wie bei den Truhen (karteDerStufe), ohne Karten auf dem höchsten Level und ohne schon gewählte
function topf(zustand, stufe, jetzt, schonDa) {
  return karteDerStufe(stufe).filter((k) => gueltig(k, jetzt)
    && !schonDa.some((x) => x.art === k.art && x.id === k.id)
    && !kartenStand(zustand, k.art, k.id)?.hoechstes);
}

function wahl(liste, zufall) {
  return liste[Math.min(liste.length - 1, Math.floor(zufall() * liste.length))];
}

// Neues Angebot würfeln: je Feld Seltenheit nach chance, dann eine Karte dieser Seltenheit (3 verschiedene).
// Gibt es in der gewürfelten Seltenheit keine passende Karte mehr, kommt die nächste Seltenheit dran; sonst bleibt das Feld leer.
export function kartenshopWuerfeln(zustand, jetzt, zufall = Math.random, shop = KARTENSHOP) {
  const stufen = Object.keys(shop.stufen);
  const felder = [];
  const gewaehlt = [];
  for (let i = 0; i < shop.felder; i++) {
    const w = zufall();
    let summe = 0;
    let start = stufen.length - 1;
    for (let s = 0; s < stufen.length; s++) { summe += shop.stufen[stufen[s]].chance; if (w < summe) { start = s; break; } }
    let feld = null;
    for (let n = 0; n < stufen.length && !feld; n++) {
      const stufe = stufen[(start + n) % stufen.length];
      if (n > 0 && shop.stufen[stufe].nurGewuerfelt) continue; // ab 0.32.0: Episch nie als Ersatz
      const kandidaten = topf(zustand, stufe, jetzt, gewaehlt);
      if (!kandidaten.length) continue;
      const k = wahl(kandidaten, zufall);
      const werte = shop.stufen[stufe];
      const rest = werte.min + Math.min(werte.max - werte.min, Math.floor(zufall() * (werte.max - werte.min + 1)));
      feld = { art: k.art, id: k.id, stufe, rest };
      gewaehlt.push(k);
    }
    felder.push(feld);
  }
  return { block: kartenshopBlock(jetzt, shop), felder };
}

// Angebot für den aktuellen Zeitblock sicherstellen. true = neu gewürfelt (dann speichern).
// Neu gewürfelt wird nur, wenn ein späterer Zeitblock begonnen hat – wer die Uhr zurückstellt, bekommt kein neues Angebot.
export function kartenshopSichern(zustand, jetzt, zufall = Math.random, shop = KARTENSHOP) {
  const alt = zustand.dauerhaft.kartenshop;
  if (alt && alt.block >= kartenshopBlock(jetzt, shop)) return false;
  zustand.dauerhaft.kartenshop = kartenshopWuerfeln(zustand, jetzt, zufall, shop);
  return true;
}

// Angebot für die Ansicht: [{ art, id, stufe, rest, preis, stand, kann } | null, …] (null = leer/ausverkauft)
export function kartenshopAngebot(zustand, jetzt, shop = KARTENSHOP) {
  const a = zustand.dauerhaft.kartenshop;
  const felder = a?.felder || [];
  return Array.from({ length: shop.felder }, (_, i) => {
    const f = felder[i];
    if (!f || f.rest <= 0 || !gueltig(f, jetzt) || !shop.stufen[f.stufe]) return null;
    const preis = shop.stufen[f.stufe].preisSegen;
    const stand = kartenStand(zustand, f.art, f.id);
    const frei = f.art === 'ministry' ? zustand.dauerhaft.karten[f.id]?.frei === true : !!stand;
    return { ...f, preis, stand: frei ? stand : null, neu: !frei, kann: zustand.dauerhaft.segen >= preis && !stand?.hoechstes };
  });
}

// Eine Karte aus Feld i kaufen. Rückgabe: { karten: [{ art, id, anzahl, neu }], preis } oder null
export function kartenshopKaufen(zustand, i, jetzt, shop = KARTENSHOP, zufall = Math.random) {
  if (kartenshopSichern(zustand, jetzt, zufall, shop)) return null; // Zeitblock gewechselt: erst das neue Angebot zeigen
  const f = kartenshopAngebot(zustand, jetzt, shop)[i];
  if (!f || !f.kann) return null;
  zustand.dauerhaft.segen -= f.preis;
  zustand.dauerhaft.kartenshop.felder[i].rest -= 1;
  const karten = kartenGeben(zustand, [{ art: f.art, id: f.id }]);
  return { karten, preis: f.preis };
}

// Tag nach Gerätezeit als 'JJJJ-MM-TT' (Reset des Reroll-Preises um 0 Uhr)
export function kartenshopTag(jetzt) {
  const d = new Date(jetzt);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

// Wie oft heute schon neu gewürfelt wurde. Ein früherer Tag zählt nicht mehr; steht der gemerkte Tag in der Zukunft
// (Uhr zurückgestellt), bleibt der Zähler – wer die Uhr zurückdreht, spart keinen Preis.
export function kartenshopRerollAnzahl(zustand, jetzt) {
  const r = zustand.dauerhaft.kartenshopReroll;
  return r && r.tag >= kartenshopTag(jetzt) ? r.anzahl : 0;
}

// Preis des nächsten Rerolls in Segen: start × faktor^(Rerolls heute)
export function kartenshopRerollPreis(zustand, jetzt, shop = KARTENSHOP) {
  return shop.reroll.startSegen * shop.reroll.faktor ** kartenshopRerollAnzahl(zustand, jetzt);
}

// Alle Felder gegen Segen neu würfeln (auch schon gekaufte oder leere). Der Zeitblock bleibt, das nächste reguläre Angebot kommt zur selben Zeit.
// Rückgabe: { preis } oder null (zu wenig Segen, oder der Zeitblock hatte gewechselt: dann erst das neue Angebot zeigen).
export function kartenshopRerollen(zustand, jetzt, zufall = Math.random, shop = KARTENSHOP) {
  if (kartenshopSichern(zustand, jetzt, zufall, shop)) return null;
  const preis = kartenshopRerollPreis(zustand, jetzt, shop);
  if (!(zustand.dauerhaft.segen >= preis)) return null;
  const tag = kartenshopTag(jetzt);
  const alt = zustand.dauerhaft.kartenshopReroll;
  zustand.dauerhaft.segen -= preis;
  zustand.dauerhaft.kartenshopReroll = { tag: alt && alt.tag > tag ? alt.tag : tag, anzahl: kartenshopRerollAnzahl(zustand, jetzt) + 1 };
  zustand.dauerhaft.kartenshop = { ...kartenshopWuerfeln(zustand, jetzt, zufall, shop), block: zustand.dauerhaft.kartenshop.block };
  return { preis };
}

// Spielstand prüfen (für speicher.js → ergaenzen). Alte Spielstände ohne Karten-Shop: null (Angebot kommt beim Öffnen).
export function kartenshopErgaenzen(dauerhaft) {
  // Reroll-Zähler (ab 0.33.0): alte Spielstände ohne = heute noch nicht neu gewürfelt
  const r = dauerhaft.kartenshopReroll;
  const anzahl = Math.floor(Number(r?.anzahl));
  dauerhaft.kartenshopReroll = r && typeof r.tag === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(r.tag) && anzahl > 0
    ? { tag: r.tag, anzahl: Math.min(anzahl, 1000) } : null;
  const a = dauerhaft.kartenshop;
  if (!a || typeof a !== 'object' || Array.isArray(a) || !Number.isFinite(a.block) || !Array.isArray(a.felder)) {
    dauerhaft.kartenshop = null;
    return;
  }
  dauerhaft.kartenshop = {
    block: a.block,
    felder: a.felder.map((f) => (f && typeof f === 'object' && typeof f.id === 'string' && typeof f.stufe === 'string'
      && (f.art === 'ministry' || f.art === 'charakter')
      ? { art: f.art, id: f.id, stufe: f.stufe, rest: Math.max(0, Math.floor(Number(f.rest) || 0)) } : null)),
  };
}
