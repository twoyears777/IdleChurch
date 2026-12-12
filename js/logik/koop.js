// LOGIK: Koop-Multiplayer (ab 0.88.0, Wunsch Lukas 10.12.2026). Zwei Spieler, eine gemeinsame Karte (7 Ministries),
// gemeinsames Konto. Der Server führt Konto, Stufen und Bau-Haken (werkzeuge/sql/supabase-0.88.0-koop.sql); hier steht,
// wie das Handy daraus einen spielbaren Zustand baut (für welt.js) und dieselben Preise/Erträge rechnet wie der Server.
//  - Alle Ministries laufen von selbst (wie AUTO); Spenden pro Sekunde = Σ Stufe × 2^Boni × Faktor des Platzes
//  - Faktor des Platzes = Spenden pro Sekunde auf Stufe 1 mit allen 4 Charakteren (ertragSek), einmal beim Annehmen
//  - Preise wie im Spiel (formeln.js) mit den Platz-Werten × KOOP.kostenFaktor
// Kein HTML, keine Texte, keine Farben.
import { MINISTRIES } from '../inhalte/ministries/index.js';
import { ALLE_CHARAKTERE } from '../inhalte/mitarbeiter/index.js';
import { PLAETZE } from '../inhalte/plaetze.js';
import { KOOP, KOOP_KARTE2 } from '../inhalte/koop.js';
import { neuerLauf, neuDauerhaft, ergaenzen } from './speicher.js';
import { aufPlatz, ziehen, verfuegbareMinistries } from './plaetze.js';
import { ertragSek } from './spiel.js';
import { boniBis, maxAnzahl, preis } from './formeln.js';

export const KOOP_PLAETZE = PLAETZE.length;
export const KOOP_STATUS = ['eingeladen', 'laufend', 'gewonnen', 'aufgegeben', 'abgelehnt', 'zurueckgezogen'];

// 7 Ministries für eine neue Partie (schickt der Einladende): ab 0.96.0 auf Karte 2 fest (KOOP_KARTE2.ministries),
// sonst zufällig aus den Start-Ministries (wie im allerersten Durchlauf)
export function koopPlaetzeZiehen(zufall = Math.random, karte = KOOP.karteNeu) {
  if (karte === 2) return [...KOOP_KARTE2.ministries];
  return ziehen(verfuegbareMinistries(MINISTRIES, null), KOOP_PLAETZE, zufall);
}

// ---------- Ab 0.96.0: Karte 2 (neutral) ----------
// Ministry-Charaktere (Charakter mit `ministry`) wirken auf Karte 2 nicht (Lukas 12.12.2026)
const KARTE2_NEUTRAL = 'koop-neutral';
function karteVon(partie) { return partie?.karte === 2 ? 2 : 1; }
function charakterWirkt(partie, id) {
  return karteVon(partie) !== 2 || !ALLE_CHARAKTERE.find((c) => c.id === id)?.ministry;
}
// Gebäude ohne Sonder-Faktoren des Ministrys (Dauer/Spenden/Baupreis wie in der Tabelle)
function neutral(m) { return { ...m, startDauerFaktor: 1, startSpendenFaktor: 1, freischaltFaktor: 1 }; }

// Charaktere, die man mitbringen kann (die man hat), Reihenfolge wie in der Sammlung.
// Ab 0.96.0 (Karte 2): ohne Ministry-Charaktere – sie wirken dort nicht (Lukas 12.12.2026)
export function koopCharakterWahl(dauerhaft, karte = KOOP.karteNeu) {
  return ALLE_CHARAKTERE.filter((c) => (dauerhaft?.mitarbeiter?.[c.id]?.level || 0) >= 1 && !(karte === 2 && c.ministry)).map((c) => c.id);
}

// Auswahl für den Server: höchstens KOOP.charaktereJeSpieler eigene Charaktere mit Level → [{ id, level }]
export function koopCharaktereSenden(dauerhaft, ids) {
  const besitz = new Set(koopCharakterWahl(dauerhaft));
  return [...new Set(Array.isArray(ids) ? ids : [])].filter((id) => besitz.has(id)).slice(0, KOOP.charaktereJeSpieler)
    .map((id) => ({ id, level: Math.min(100, Math.max(1, Math.floor(dauerhaft.mitarbeiter[id].level))) }));
}

// Antippen in der Auswahl: an/aus, höchstens KOOP.charaktereJeSpieler
export function koopCharakterUmschalten(auswahl, id) {
  if (auswahl.includes(id)) return auswahl.filter((x) => x !== id);
  return auswahl.length >= KOOP.charaktereJeSpieler ? auswahl : [...auswahl, id];
}

function charaktereLesen(roh) {
  if (!Array.isArray(roh)) return [];
  const bekannt = new Set(ALLE_CHARAKTERE.map((c) => c.id));
  return roh.filter((c) => c && bekannt.has(c.id) && Number(c.level) >= 1)
    .slice(0, KOOP.charaktereJeSpieler).map((c) => ({ id: c.id, level: Math.min(100, Math.floor(Number(c.level))) }));
}

const zahl = (x) => (typeof x === 'number' && Number.isFinite(x) && x >= 0 ? x : 0);
const liste = (roh, f, leer) => Array.from({ length: KOOP_PLAETZE }, (_, i) => (Array.isArray(roh) ? f(roh[i]) : leer));

// Antwort des Servers (idlechurch_koop_sicht) prüfen → Partie oder null (kaputt / unbekannte Ministries)
export function partiePruefen(roh) {
  if (!roh || typeof roh !== 'object' || !KOOP_STATUS.includes(roh.status)) return null;
  const id = Number(roh.id);
  if (!Number.isFinite(id) || id <= 0) return null;
  const bekannt = new Set(MINISTRIES.map((m) => m.id));
  const plaetze = Array.isArray(roh.plaetze) ? roh.plaetze.filter((x) => bekannt.has(x)) : [];
  if (plaetze.length !== KOOP_PLAETZE || new Set(plaetze).size !== KOOP_PLAETZE) return null;
  const faktoren = Array.isArray(roh.faktoren) ? liste(roh.faktoren, (x) => zahl(Number(x)), 0) : null;
  return {
    id, status: roh.status, ich: roh.ich === 'b' ? 'b' : 'a',
    karte: Number(roh.karte) === 2 ? 2 : 1, // ab 0.96.0; ohne Angabe Karte 1 (alte Partien)
    gestartet: zahl(Number(roh.gestartet)) || null, // ab 0.96.0 angezeigt (Laufzeit)
    partner: typeof roh.partner === 'string' ? roh.partner : '',
    plaetze,
    stufen: liste(roh.stufen, (x) => Math.floor(zahl(Number(x))), 0),
    faktoren: faktoren && faktoren.every((x) => x > 0) ? faktoren : null,
    charaktereIch: charaktereLesen(roh.charaktereIch),
    charakterePartner: charaktereLesen(roh.charakterePartner),
    bauIch: liste(roh.bauIch, (x) => x === true, false),
    bauPartner: liste(roh.bauPartner, (x) => x === true, false),
    spenden: zahl(Number(roh.spenden)),
    rate: zahl(Number(roh.rate)),
    stand: Math.floor(zahl(Number(roh.stand))),
    ende: zahl(Number(roh.ende)) || null,
    aufgegebenIch: roh.aufgegebenIch === true,
    belohnt: roh.belohnt === true,
    // ab 0.91.0 (Koop live): geheimer Kanal für Realtime (nur laufend), neueste Chat-Nachricht / neueste vom Partner
    kanal: typeof roh.kanal === 'string' && /^[0-9a-f]{16,64}$/.test(roh.kanal) ? roh.kanal : null,
    chatId: Math.floor(zahl(Number(roh.chatId))),
    chatPartner: Math.floor(zahl(Number(roh.chatPartner))),
  };
}

// Die 7 Ministries der Partie mit Platz-Werten (wie auf dem Server): Karte 1 = PLAETZE × KOOP.kostenFaktor,
// Karte 2 = KOOP_KARTE2.plaetze, neutral
export function koopMinistries(partie) {
  if (karteVon(partie) === 2) {
    return partie.plaetze.map((id, i) => aufPlatz(neutral(MINISTRIES.find((m) => m.id === id)), i + 1, 1, 1, KOOP_KARTE2.plaetze));
  }
  return partie.plaetze.map((id, i) => aufPlatz(MINISTRIES.find((m) => m.id === id), i + 1, KOOP.kostenFaktor));
}

// Alle 4 Charaktere (meine 2 + die 2 des Partners); bringen beide denselben mit, zählt das höhere Level
export function koopCharaktere(partie) {
  const level = {};
  for (const c of [...partie.charaktereIch, ...partie.charakterePartner]) level[c.id] = Math.max(level[c.id] || 0, c.level);
  return level;
}

// Spielbarer Zustand für Spiel-Logik und Welt (welt.js): eigener Lauf mit den 7 Ministries, alle automatisch,
// Charaktere = die 4 mitgebrachten. Wird nie gespeichert – der Stand kommt immer vom Server.
export function koopZustand(partie) {
  const lauf = neuerLauf(MINISTRIES, partie.plaetze);
  const dauerhaft = neuDauerhaft(MINISTRIES);
  ergaenzen(lauf, dauerhaft, MINISTRIES);
  const level = koopCharaktere(partie);
  for (const id of Object.keys(level)) if (!charakterWirkt(partie, id)) delete level[id]; // ab 0.96.0 (Karte 2)
  dauerhaft.mitarbeiter = {};
  for (const [id, l] of Object.entries(level)) dauerhaft.mitarbeiter[id] = { level: l, anzahl: 0 };
  if (karteVon(partie) === 2) dauerhaft.karten[KARTE2_NEUTRAL] = { level: 1, frei: false, anzahl: 0 };
  lauf.charaktere = Object.keys(level);
  lauf.pruefungen = [];
  const zustand = { lauf, dauerhaft };
  koopStandSetzen(zustand, partie, partie.spenden);
  return zustand;
}

// Neuen Server-Stand in den Zustand übernehmen (Fortschritt der Ringe bleibt)
export function koopStandSetzen(zustand, partie, spenden) {
  zustand.lauf.spenden = zahl(spenden);
  partie.plaetze.forEach((id, i) => {
    const l = zustand.lauf.ministries[id];
    l.stufe = partie.stufen[i];
    l.automatisch = true;
    if (l.stufe <= 0) l.fortschritt = 0;
  });
}

// Spenden pro Sekunde je Platz auf Stufe 1 (mit allen 4 Charakteren) – schickt der Annehmende an den Server
// Karte 2 (ab 0.96.0): mit neutraler id gerechnet → kein Ministry-Bonus (Mitarbeiter, ministryBonus, Karten-Level);
// der Bonus der Charaktere wirkt gedämpft (hoch KOOP_KARTE2.charakterWirkung)
export function koopFaktoren(zustand, ministries) {
  const karte2 = Boolean(zustand.dauerhaft.karten[KARTE2_NEUTRAL]);
  const ohne = karte2 ? { lauf: { ...zustand.lauf, charaktere: [] }, dauerhaft: { ...zustand.dauerhaft, mitarbeiter: {} } } : null;
  return ministries.map((m) => {
    let f = ertragSek(zustand, karte2 ? { ...m, id: KARTE2_NEUTRAL } : m, 1);
    if (karte2) {
      const basis = ertragSek(ohne, { ...m, id: KARTE2_NEUTRAL }, 1);
      if (basis > 0 && f > 0) f = basis * Math.pow(f / basis, KOOP_KARTE2.charakterWirkung);
    }
    return Number.isFinite(f) && f > 0 ? f : m.basisErtrag / m.durchlaufSek;
  });
}

// Spenden pro Sekunde der Karte (wie idlechurch_koop_rate auf dem Server)
export function koopRate(stufen, faktoren) {
  if (!faktoren) return 0;
  let summe = 0;
  stufen.forEach((s, i) => { if (s > 0) summe += s * Math.pow(2, boniBis(s)) * faktoren[i]; });
  return summe;
}

// Kontostand jetzt: Server-Stand + Spenden pro Sekunde × Zeit seit der Antwort (nur in einer laufenden Partie)
export function koopSpenden(partie, empfangenMs, jetztMs) {
  if (!partie || partie.status !== 'laufend') return partie?.spenden || 0;
  return partie.spenden + partie.rate * Math.max(0, jetztMs - empfangenMs) / 1000;
}

// Wie viele Stufen ein Kauf bringt ('max' = bis zum nächsten Bonus, wie im Spiel), 0 = geht nicht
export function koopKaufAnzahl(ministry, stufe, spenden, anzahl) {
  if (!(stufe > 0)) return 0;
  const n = anzahl === 'max' ? maxAnzahl(ministry, stufe, spenden) : Math.floor(Number(anzahl) || 0);
  if (n <= 0 || n > KOOP.maxKaufAnzahl) return 0;
  return preis(ministry, stufe, n) <= spenden ? n : 0;
}

// Bau-Stand eines Platzes (Index ab 0): 'gebaut' | 'beide' (beide haben getippt, Konto reicht noch nicht) |
// 'ich' (ich habe getippt, warte auf Partner) | 'partner' (Partner hat getippt) | 'offen'
export function koopBauStand(partie, i) {
  if (partie.stufen[i] > 0) return 'gebaut';
  if (partie.bauIch[i] && partie.bauPartner[i]) return 'beide';
  if (partie.bauIch[i]) return 'ich';
  if (partie.bauPartner[i]) return 'partner';
  return 'offen';
}

// Darf ich auf „Bauen!“ tippen? (Hotfix 0.95.1) Auch wenn beide schon getippt haben, das Konto beim zweiten Tipp aber noch
// nicht reichte ('beide'): dann schickt das Handy den Bau nochmal, der Server prüft das Konto erneut und baut. Vorher hing
// der Platz für immer. Nur 'ich' (warte auf Partner) und 'gebaut' sind gesperrt.
export function koopBauenErlaubt(partie, i) {
  const stand = koopBauStand(partie, i);
  return stand === 'offen' || stand === 'partner' || stand === 'beide';
}

// Ziel (Platz 7 auf Stufe 10)
export function koopGewonnen(stufen) {
  return (stufen[KOOP.zielPlatz - 1] || 0) >= KOOP.zielStufe;
}
// Gesamtfortschritt zum Ziel (ab 0.91.0, Wunsch Lukas: „ausgebaute Stufen“): Bau der Plätze vor dem Ziel-Platz zählt je 1,
// dazu die Stufen des Ziel-Platzes bis zur Ziel-Stufe (7 Plätze, Stufe 10 → 6 + 10 = 16 Schritte; Annahme Claude)
export function koopZielAnteil(partie) {
  const vorher = KOOP.zielPlatz - 1;
  let schritte = Math.min(partie.stufen[vorher] || 0, KOOP.zielStufe);
  for (let i = 0; i < vorher; i++) if ((partie.stufen[i] || 0) > 0) schritte++;
  return Math.max(0, Math.min(1, schritte / (vorher + KOOP.zielStufe)));
}

// Laufzeit der Partie in ms (ab 0.96.0, Rangliste = schnellster Run): vom Annehmen bis zum Ende bzw. bis jetzt
export function koopLaufzeit(partie, jetztMs) {
  if (!partie?.gestartet) return 0;
  const bis = partie.status === 'laufend' ? jetztMs : (partie.ende || jetztMs);
  return Math.max(0, bis - partie.gestartet);
}

// Antwort von idlechurch_koop_bestzeiten prüfen (ab 0.96.0) → [{ platz, team: [name, name], ms, ich }]
export function koopBestzeitenPruefen(roh) {
  if (!Array.isArray(roh)) return [];
  return roh.filter((e) => e && Number(e.platz) >= 1 && Number(e.ms) > 0 && typeof e.spieler_a === 'string' && typeof e.spieler_b === 'string')
    .map((e) => ({ platz: Math.floor(Number(e.platz)), team: [e.spieler_a, e.spieler_b], ms: Math.floor(Number(e.ms)), ich: e.ich === true }));
}

// Antwort von idlechurch_koop_woche prüfen (ab 0.97.0, Wochenrangliste) → { bis (ms), liste: [{ platz, team, ms, ich }] }
export function koopWochePruefen(roh) {
  const bis = Number(roh?.bis);
  return { bis: Number.isFinite(bis) && bis > 0 ? bis : 0, liste: koopBestzeitenPruefen(roh?.liste) };
}

// ab 0.97.1: Ende der Koop-Woche (Montag 00:00 Europe/Berlin) in ms – Ersatz, solange der Server kein „bis“ geliefert hat
export function koopWochenEnde(jetzt) {
  const teile = Object.fromEntries(new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/Berlin', weekday: 'short', hour: 'numeric', minute: 'numeric', second: 'numeric', hourCycle: 'h23' })
    .formatToParts(new Date(jetzt)).map((x) => [x.type, x.value]));
  const tag = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].indexOf(teile.weekday) + 1; // 1 = Montag
  const seitMitternacht = (Number(teile.hour) * 3600 + Number(teile.minute) * 60 + Number(teile.second)) * 1000;
  return jetzt - (jetzt % 1000) + (8 - tag) * 864e5 - seitMitternacht;
}

// Rest der Wartezeit in ms (Server liefert warten = Ende der Wartezeit in ms), 0 = frei
export function koopWartenRest(wartenMs, serverJetzt) {
  return wartenMs > serverJetzt ? wartenMs - serverJetzt : 0;
}

// ---------- Ab 0.91.0: sofort anzeigen (Wunsch Lukas: Latenz) ----------
// Käufe/Bau-Tipps, die noch beim Server unterwegs sind (auftraege = [{ art: 'kauf'|'bau', i, n }]), schon auf den letzten
// Server-Stand rechnen. Rechnet wie der Server (Preis, Bau nur wenn beide getippt und das Konto reicht).
// Gibt { partie (Kopie), auftraege (die noch passen), weg (die nicht mehr passen, z. B. Partner war schneller) } zurück.
export function koopVorab(server, spenden, auftraege, ministries) {
  const p = { ...server, stufen: [...server.stufen], bauIch: [...server.bauIch], bauPartner: [...server.bauPartner] };
  let s = zahl(spenden);
  const passt = [], weg = [];
  for (const a of auftraege) {
    const m = ministries[a.i];
    if (!m || p.status !== 'laufend') { weg.push(a); continue; }
    if (a.art === 'kauf') {
      const stufe = p.stufen[a.i];
      const kosten = stufe > 0 ? preis(m, stufe, a.n) : Infinity;
      if (!(kosten <= s)) { weg.push(a); continue; }
      s -= kosten; p.stufen[a.i] = stufe + a.n;
    } else {
      if (p.stufen[a.i] > 0) { weg.push(a); continue; }
      p.bauIch[a.i] = true;
      if (p.bauPartner[a.i] && m.freischaltKosten <= s) {
        s -= m.freischaltKosten; p.stufen[a.i] = 1; p.bauIch[a.i] = false; p.bauPartner[a.i] = false;
      }
    }
    passt.push(a);
  }
  p.spenden = s;
  p.rate = koopRate(p.stufen, p.faktoren);
  return { partie: p, auftraege: passt, weg };
}

// ---------- Ab 0.91.0: Koop-Chat ----------
// Eigene Eingabe → Text zum Senden ('' = nichts senden): Steuerzeichen raus, Ränder weg, höchstens KOOP.chatMaxZeichen
export function koopChatText(roh) {
  // eslint-disable-next-line no-control-regex -- Steuerzeichen sollen raus (wie auf dem Server)
  return [...String(roh ?? '').replace(/[\u0000-\u001f\u007f]+/g, ' ').trim()].slice(0, KOOP.chatMaxZeichen).join('').trim();
}

// Antwort von idlechurch_koop_chat_lesen prüfen → [{ id, ich, text, zeit }] (älteste zuerst, höchstens KOOP.chatAnzahl)
export function koopChatPruefen(roh) {
  if (!Array.isArray(roh)) return [];
  return roh.filter((n) => n && Number(n.id) > 0 && typeof n.text === 'string' && n.text)
    .map((n) => ({ id: Math.floor(Number(n.id)), ich: n.ich === true, text: [...n.text].slice(0, KOOP.chatMaxZeichen).join(''), zeit: zahl(Number(n.zeit)) }))
    .sort((a, b) => a.id - b.id).slice(-KOOP.chatAnzahl);
}
