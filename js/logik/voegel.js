// LOGIK: Vögel in der Spielwelt (ab 0.33.0, Wunsch Lukas „Das Vogel-Update“).
// Welche Art als Nächstes fliegt, wann, wie viele (Stare im Trupp) und das Entdecken (erstes Antippen einer Art).
// Entdeckte Arten stehen dauerhaft (überleben Prestige) als Liste von IDs in dauerhaft.voegel; der Erfolg
// „Entdeckte Vogelarten“ zählt deren Länge. Kein HTML, keine Texte, keine Farben. Werte: js/inhalte/voegel.js.
import { VOEGEL } from '../inhalte/voegel.js';
import { eventFuer } from '../inhalte/events/index.js';
import { eventLaeuft, zeitMs } from './events.js';
import { schalterAn } from './schalter.js';


const IDS = new Set(VOEGEL.arten.map((a) => a.id));

export const VOGEL_ANZAHL = VOEGEL.arten.length;

export function vogelArt(id) {
  return VOEGEL.arten.find((a) => a.id === id) || null;
}

// ab 0.78.0: Stunde (0–23) in deutscher Zeit zu einem Zeitpunkt (ms) – unabhängig von der Zeitzone des Handys
export function stundeIn(ms, zeitzone = VOEGEL.zeitzone) {
  try {
    const teile = new Intl.DateTimeFormat('de-DE', { timeZone: zeitzone, hour: 'numeric', hourCycle: 'h23' }).formatToParts(new Date(ms));
    const h = Number(teile.find((t) => t.type === 'hour')?.value); // nur die Zahl (format() hängt „Uhr“ an)
    return Number.isFinite(h) ? h % 24 : null;
  } catch {
    return null;
  }
}

// ab 0.78.0: Tageszeit ('nacht', 'daemmerung' oder 'tag') zu einer Server-Zeit; ohne Server-Zeit null
export function tageszeit(serverMs) {
  if (!Number.isFinite(serverMs)) return null;
  const h = stundeIn(serverMs);
  if (h === null) return null;
  const drin = ([von, bis]) => (von <= bis ? h >= von && h < bis : h >= von || h < bis);
  for (const [name, fenster] of Object.entries(VOEGEL.tageszeiten)) if (fenster.some(drin)) return name;
  return 'tag';
}

// ab 0.80.0 (Wunsch Lukas): Tageszeit, in der die normale Welt gefärbt wird ('nacht' / 'daemmerung'), sonst null.
// Eigener Schalter 'tagnacht'; ohne Server-Zeit oder bei Tag: null.
export function weltTageszeit(serverMs) {
  const zeit = tageszeit(serverMs);
  return zeit && zeit !== 'tag' && schalterAn('tagnacht') ? zeit : null;
}

// ab 0.63.0: Event-Vögel (art.events) fliegen nur, solange eines ihrer Events läuft (echter Start, nicht die Testphase).
// ab 0.72.0: Party-Gäste (art.kurzEvent) fliegen im normalen Spiel nie, nur auf der Map eines Kurz-Events.
// ab 0.78.0: Vögel mit zeit fliegen nur in ihrer Tageszeit (zeit = Ergebnis von tageszeit(), null = unbekannt → nie).
export function vogelFliegtGerade(art, jetzt = Date.now(), zeit = null) {
  if (!art || art.kurzEvent) return false;
  if (art.zeit) return art.zeit === zeit && schalterAn(VOEGEL.zeitSchalter[art.zeit]); // ab 0.79.0: Schalter auf dem Server
  if (!Array.isArray(art.events) || !art.events.length) return true;
  return art.events.some((id) => eventLaeuft(eventFuer(id), jetzt, false));
}

// ab 0.72.0: Kurz-Event = Event mit einer Dauer bis VOEGEL.kurzEventBisStunden (Rave Night, Eisdisco, künftige 48h-Events)
export function istKurzEvent(event) {
  if (!event?.start || !event?.ende) return false;
  const dauer = zeitMs(event.ende) - zeitMs(event.start);
  return dauer > 0 && dauer <= VOEGEL.kurzEventBisStunden * 3600e3;
}

// Welche Arten gerade fliegen können. eventKarte (ab 0.72.0) = das Kurz-Event, dessen Map gerade zu sehen ist:
// dort fliegen nur die Party-Gäste; ohne eventKarte (normales Spiel) alle anderen nach vogelFliegtGerade.
// ab 0.78.0: serverMs = Zeit laut Server (js/system/serverzeit.js) für Nacht-/Dämmerungsvögel; null = keine von ihnen.
export function verfuegbareArten(jetzt = Date.now(), arten = VOEGEL.arten, eventKarte = null, serverMs = null) {
  const zeit = tageszeit(serverMs);
  if (eventKarte) {
    // ab 1.11.0 (Atlantis, Lukas 19.12.2026: „Fische statt Vögel“): Event mit keineVoegel → unter Wasser fliegt nichts
    if (eventKarte.keineVoegel) return [];
    const party = istKurzEvent(eventKarte) && schalterAn('partyvoegel') ? arten.filter((a) => a.kurzEvent) : [];
    // ab 1.0.0 (Wunsch Lukas, Schalter 'dreieinigkeit'): Nacht-/Dämmerungsvögel zu ihrer Zeit auch auf den Event-Maps, dort
    // VOEGEL.eventZeitFaktor-mal so häufig (Gewicht ×Faktor)
    if (!schalterAn('dreieinigkeit')) return party;
    const f = VOEGEL.eventZeitFaktor || 1;
    return [...party, ...arten.filter((a) => a.zeit && vogelFliegtGerade(a, jetzt, zeit)).map((a) => ({ ...a, gewicht: a.gewicht * f }))];
  }
  return arten.filter((a) => vogelFliegtGerade(a, jetzt, zeit));
}

export function istEventVogel(art) {
  return !!art?.kurzEvent || (Array.isArray(art?.events) && art.events.length > 0);
}

// Kapitel im Vogelkunde-Buch: 'party' (Kurz-Event, ab 0.72.0), 'nacht'/'daemmerung' (ab 0.78.0), 'winter' (Event-Vögel), sonst gruppe oder 'heimisch'
export function vogelKapitel(art) {
  if (art?.kurzEvent) return 'party';
  if (art?.zeit) return art.zeit; // ab 0.78.0: 'nacht' / 'daemmerung'
  return istEventVogel(art) ? 'winter' : (art?.gruppe || 'heimisch');
}

// Alle Arten in Buch-Reihenfolge: nach Kapitel, darin häufige zuerst
export function buchReihenfolge(arten = VOEGEL.arten) {
  const nr = (a) => VOEGEL.kapitel.indexOf(vogelKapitel(a));
  return [...arten].sort((a, b) => nr(a) - nr(b) || b.gewicht - a.gewicht);
}

// Seltenheit im Steckbrief: 'event' für Event-Vögel, sonst nach Gewicht (VOEGEL.seltenheit)
export function vogelSeltenheit(art) {
  if (!art) return null;
  if (istEventVogel(art)) return 'event';
  return (VOEGEL.seltenheit.find((s) => art.gewicht >= s.ab) || VOEGEL.seltenheit[VOEGEL.seltenheit.length - 1]).id;
}

// Nächste Art nach Gewicht; dieselbe Art kommt nie zweimal hintereinander (letzte = id des vorigen Vogels).
export function vogelWaehlen(zufall = Math.random, letzte = null, arten = VOEGEL.arten) {
  const auswahl = arten.length > 1 ? arten.filter((a) => a.id !== letzte) : arten;
  const summe = auswahl.reduce((s, a) => s + Math.max(0, a.gewicht), 0);
  if (!(summe > 0)) return auswahl[0] || null;
  let r = zufall() * summe;
  for (const a of auswahl) {
    r -= Math.max(0, a.gewicht);
    if (r < 0) return a;
  }
  return auswahl[auswahl.length - 1];
}

// Wie viele Vögel dieser Art auf einmal fliegen (Stare: Trupp, sonst einer)
export function truppGroesse(art, zufall = Math.random) {
  if (!art?.trupp) return 1;
  const [min, max] = art.trupp;
  return Math.min(max, min + Math.floor(zufall() * (max - min + 1)));
}

// Pause bis zum nächsten Vogel in ms (erster = gleich nach dem Aufbau der Welt)
export function vogelPauseMs(erster = false, zufall = Math.random) {
  const [min, max] = erster ? VOEGEL.ersterSek : VOEGEL.abstandSek;
  return Math.round((min + zufall() * (max - min)) * 1000);
}

// Gespeicherte Liste lesbar halten: nur bekannte Arten, jede einmal, Reihenfolge des Entdeckens bleibt
export function voegelPruefen(liste) {
  if (!Array.isArray(liste)) return [];
  return [...new Set(liste.filter((id) => typeof id === 'string' && IDS.has(id)))];
}

// Beide Listen zusammen (Konto-Abgleich: entdeckte Vögel gehen beim Übernehmen eines Stands nicht verloren)
export function voegelVereinigen(a, b) {
  return voegelPruefen([...voegelPruefen(a), ...voegelPruefen(b)]);
}

export function istEntdeckt(dauerhaft, id) {
  return Array.isArray(dauerhaft?.voegel) && dauerhaft.voegel.includes(id);
}

export function entdeckteVoegel(dauerhaft) {
  return voegelPruefen(dauerhaft?.voegel).length;
}

// ab 0.63.0: Tag der Entdeckung je Art (dauerhaft.voegelDatum = { id: ms }) für den Steckbrief im Vogelkunde-Buch.
// Arten, die vor 0.63.0 entdeckt wurden, haben keinen Eintrag (Steckbrief ohne Datum).
export function voegelDatumPruefen(daten) {
  const aus = {};
  if (!daten || typeof daten !== 'object' || Array.isArray(daten)) return aus;
  for (const [id, ms] of Object.entries(daten)) if (IDS.has(id) && Number.isFinite(ms) && ms > 0) aus[id] = ms;
  return aus;
}

// Beide Stände zusammen (Konto-Abgleich): je Art der frühere Tag
export function voegelDatumVereinigen(a, b) {
  const x = voegelDatumPruefen(a), y = voegelDatumPruefen(b);
  for (const [id, ms] of Object.entries(y)) x[id] = x[id] ? Math.min(x[id], ms) : ms;
  return x;
}

export function entdecktAm(dauerhaft, id) {
  const ms = dauerhaft?.voegelDatum?.[id];
  return Number.isFinite(ms) && ms > 0 ? ms : null;
}

// Erstes Antippen einer Art: in die Liste aufnehmen (ab 0.63.0 mit Tag). Rückgabe: true = neu entdeckt
export function vogelEntdecken(dauerhaft, id, jetzt = Date.now()) {
  if (!dauerhaft || !IDS.has(id)) return false;
  if (!Array.isArray(dauerhaft.voegel)) dauerhaft.voegel = [];
  if (dauerhaft.voegel.includes(id)) return false;
  dauerhaft.voegel.push(id);
  if (!dauerhaft.voegelDatum || typeof dauerhaft.voegelDatum !== 'object' || Array.isArray(dauerhaft.voegelDatum)) dauerhaft.voegelDatum = {};
  dauerhaft.voegelDatum[id] = jetzt;
  return true;
}
