// LOGIK: Event-Lauf (ab 0.24.0, Wunsch Lukas): ein eigener Lauf parallel zum normalen Spiel, Nachbau der Spielmechanik.
// Eigener Spielstand (localStorage idlechurch_event_<id>), Währung des Events (Weihnachten: Sterne) liegt in lauf.spenden,
// damit Bauen, Stufen, MAX, AUTO, Boni und Nachholen aus js/logik/spiel.js unverändert laufen. Kein Prestige, keine Karten,
// keine Charaktere (dauerhaft.mitarbeiter bleibt leer, alle Event-Karten auf Lv. 1).
// Dazu: Schlitten (Nachbau Bibel-Karren), 3 Quests mit Geschenk-Truhe, Adventskalender, gesammelte Sterne für die Rangliste.
// Belohnungen fürs normale Spiel (Segen, Event-Charakter-Karten aus dem Kalender) warten in event.fuersSpiel,
// bis das normale Spiel sie abholt (eventGeschenkeUebernehmen). Kein HTML, keine Texte, keine Farben.
import { MINISTRIES } from '../inhalte/ministries/index.js';
import { QUESTS_GLEICHZEITIG } from '../inhalte/quests.js';
import { neuerLauf, neuDauerhaft, EVENT_PRAEFIX } from './speicher.js';
import { ertragGesamtProSekunde } from './spiel.js';
import { schoeneZahl, questNummer } from './quests.js';
import { kartenGeben, selteneKarte, epischeKarte } from './karten.js';
import { erfolgZaehlen } from './erfolge.js';
import { ERFOLGE } from '../inhalte/erfolge.js';
import { aktiveMinistries } from './plaetze.js';
import { PLAETZE } from '../inhalte/plaetze.js';
import { nichtNegativ } from './werte.js';
import { lokal, schreiben, vergessen } from './ablage.js'; // ab 0.40.3: Speicher sicher (null statt Absturz)
import { segenGutschreiben } from './schnapszahl.js'; // ab 0.46.0: 67-Aufrundung
import { inTestphase } from './events.js'; // ab 0.47.0: Test-Stand der Tester
import { questErgaenzen, paarAnBord } from './archequests.js'; // ab 1.25.0

export const SPEICHER_PRAEFIX = EVENT_PRAEFIX; // gleicher Schlüssel wie in speicher.js (Konto-Sync)
// Stand-Version: wird sie erhöht, startet jeder ältere Event-Stand neu (Lauf, Sterne, Quests, Schlitten).
// Noch nicht ans Spiel übergebene Geschenke bleiben; Kalender-Türchen gehen wieder zu (Wunsch Lukas: neu öffnen).
// 2 = ab 0.24.1 (Wunsch Lukas: Event für alle zurücksetzen, neue Baupreise über die 24 Tage)
export const VERSION = 2;

// Baupreis eines Event-Platzes (ab 0.24.1, Wunsch Lukas: über die 24 Tage nach und nach freischalten):
// event.bauenKosten[i] = fester Preis in Sternen; als Faktor auf den Platzpreis aus plaetze.js (Stufen/AUTO bleiben normal)
function bauFaktor(event, i) {
  const fest = event.bauenKosten?.[i], basis = PLAETZE[i]?.freischaltKosten;
  return fest > 0 && basis > 0 ? fest / basis : 1;
}

// Ministries des Events: Karte (Werte Lv. 1) vom Vorbild-Ministry (bildVon), eigene id. Namen stehen in texte.js.
export function eventMinistries(event, namen = {}) {
  return event.ministries.map((e, i) => {
    const vorbild = MINISTRIES.find((m) => m.id === e.bildVon) || MINISTRIES[0];
    return { ...vorbild, id: e.id, name: namen[e.id] || e.id, bildVon: e.bildVon, start: true, seltenheit: 'gewoehnlich',
      startDauerFaktor: undefined, startSpendenFaktor: undefined, freischaltFaktor: bauFaktor(event, i) };
  });
}

export function neuerEventStand(event, ministries, jetzt = Date.now()) {
  const lauf = neuerLauf(ministries, ministries.map((m) => m.id));
  lauf.kosten = ministries.map(() => 1);
  lauf.autoSchwierigkeit = ministries.map(() => 'leicht'); // AUTO zum festen Platzpreis (Vorschlag Claude)
  const dauerhaft = neuDauerhaft(ministries);
  for (const m of ministries) dauerhaft.karten[m.id].frei = true;
  return {
    lauf, dauerhaft, zuletzt: jetzt,
    event: { id: event.id, version: VERSION, gesammelt: 0, schlittenZuletzt: 0, schlittenOrt: 0.5, kalender: [], questNr: 0,
      fuersSpiel: { segen: 0, karten: [] }, gemeldet: 0, test: inTestphase(event, jetzt) }, // ab 0.47.0: test = Stand aus der Testphase
  };
}

const zahl = nichtNegativ;
const istObjekt = (x) => !!x && typeof x === 'object' && !Array.isArray(x);

// Kaputte oder fehlende Werte reparieren (alter/fremder Stand → neuer Stand)
export function eventStandPruefen(stand, event, ministries, jetzt = Date.now()) {
  // ab 0.69.0: lauf/dauerhaft müssen Objekte sein (vorher Absturz bei z. B. einem Text an ihrer Stelle)
  if (!stand || typeof stand !== 'object' || stand.event?.id !== event.id || !istObjekt(stand.lauf) || !istObjekt(stand.dauerhaft)) return neuerEventStand(event, ministries, jetzt);
  // ab 0.47.0 (Wunsch Lukas): Test-Stand aus der Testphase wird beim echten Start verworfen (alle fangen bei null an,
  // auch Geschenke fürs Spiel verfallen)
  if (stand.event.test === true && !inTestphase(event, jetzt)) return neuerEventStand(event, ministries, jetzt);
  const neu = neuerEventStand(event, ministries, jetzt);
  if (!(stand.event.version >= VERSION)) {
    // Reset (ab 0.24.1): neuer Lauf, alle Türchen wieder zu (Lukas: Belohnungen neu abholbar); offene Geschenke fürs Spiel bleiben
    const alt = stand.event;
    const f = alt.fuersSpiel || {};
    neu.event.fuersSpiel = { segen: zahl(f.segen), karten: Array.isArray(f.karten) ? f.karten.filter((id) => event.charaktere.includes(id)) : [] };
    return neu;
  }
  const l = stand.lauf;
  l.spenden = zahl(l.spenden);
  l.plaetze = neu.lauf.plaetze;
  l.kosten = neu.lauf.kosten;
  l.autoSchwierigkeit = neu.lauf.autoSchwierigkeit;
  l.ministries = l.ministries && typeof l.ministries === 'object' ? l.ministries : {};
  for (const id of l.plaetze) {
    const m = l.ministries[id];
    if (!m || typeof m !== 'object') { l.ministries[id] = neu.lauf.ministries[id]; continue; }
    m.stufe = Math.floor(zahl(m.stufe)); m.fortschritt = zahl(m.fortschritt); m.automatisch = m.automatisch === true;
  }
  stand.dauerhaft = { ...neu.dauerhaft, segen: 0, tempoStart: zahl(stand.dauerhaft.tempoStart), zaehler: { boni: 0 } };
  const e = stand.event;
  e.gesammelt = zahl(e.gesammelt);
  e.schlittenZuletzt = zahl(e.schlittenZuletzt);
  e.schlittenOrt = Math.min(1, zahl(e.schlittenOrt));
  e.kalender = Array.isArray(e.kalender) ? [...new Set(e.kalender.filter((n) => Number.isInteger(n) && n >= 1 && n <= (event.kalender?.tuerchen.length || 0)))] : [];
  e.questNr = Math.floor(zahl(e.questNr));
  e.gemeldet = zahl(e.gemeldet);
  e.test = e.test === true;
  const f = e.fuersSpiel || {};
  e.fuersSpiel = { segen: zahl(f.segen), karten: Array.isArray(f.karten) ? f.karten.filter((id) => event.charaktere.includes(id)) : [] };
  stand.zuletzt = zahl(stand.zuletzt) || jetzt;
  return stand;
}

// ---------- Speichern (eigener Schlüssel, unabhängig vom normalen Spielstand) ----------
// Ab 0.54.0 (Stabilitäts-Update): Sicherungskopie des Event-Stands (eigener Schlüssel, höchstens alle REGELN_SICHERUNG_MS).
// Vorher gab es keine: war der Eintrag nicht lesbar (z. B. beim Schreiben abgebrochen), fing das Event still von vorn an.
export const KOPIE_PRAEFIX = 'idlechurch_eventkopie_';
const REGELN_SICHERUNG_MS = 60000;
const kopieZuletzt = new WeakMap(); // pro Speicher: { <event-id>: ms }
const istStand = (w) => !!w && typeof w === 'object' && !Array.isArray(w);
export function eventLaden(event, ministries, speicher = lokal(), jetzt = Date.now()) {
  let stand = null;
  let text = null;
  try { text = speicher?.getItem(SPEICHER_PRAEFIX + event.id) ?? null; } catch { text = null; }
  try { stand = JSON.parse(text || 'null'); } catch { stand = null; }
  if (text && !istStand(stand)) { // da, aber kaputt → Sicherungskopie nehmen
    try { stand = JSON.parse(speicher.getItem(KOPIE_PRAEFIX + event.id) || 'null'); } catch { stand = null; }
  }
  return eventStandPruefen(stand, event, ministries, jetzt);
}
export function eventSpeichern(event, stand, speicher = lokal(), jetzt = Date.now()) {
  stand.zuletzt = Math.max(jetzt, Number(stand.zuletzt) || 0); // ab 0.36.0 (B5): Zeitstempel geht nie rückwärts
  let text;
  try { text = JSON.stringify(stand); speicher.setItem(SPEICHER_PRAEFIX + event.id, text); } catch { return false; } // ab 0.40.3: true = geschrieben
  const zeiten = kopieZuletzt.get(speicher) || {};
  if (Math.abs(jetzt - (zeiten[event.id] ?? -Infinity)) >= REGELN_SICHERUNG_MS) {
    try { speicher.setItem(KOPIE_PRAEFIX + event.id, text); zeiten[event.id] = jetzt; kopieZuletzt.set(speicher, zeiten); } catch { /* Speicher voll: Spielstand ist geschrieben */ }
  }
  return true;
}
// Nach dem Event: Stand löschen (übrige Sterne verfallen, Lukas). Offene Geschenke fürs Spiel vorher übernehmen.
export function eventLoeschen(id, speicher = lokal()) {
  vergessen(SPEICHER_PRAEFIX + id, speicher);
  vergessen(KOPIE_PRAEFIX + id, speicher);
}

// ---------- Gesammelte Sterne (Rangliste) ----------
// Jeder Zuwachs der Währung zählt (Ertrag, Einsammeln, Nachholen, Schlitten, Truhen, Kalender), Ausgaben nicht.
export function sterneGutschreiben(stand, betrag) {
  if (!(betrag > 0)) return 0;
  const neu = stand.lauf.spenden + betrag;
  stand.lauf.spenden = Number.isFinite(neu) ? neu : Number.MAX_VALUE;
  return sterneGezaehlt(stand, betrag);
}
// Nur zählen (die Gutschrift hat spiel.js schon gemacht)
export function sterneGezaehlt(stand, betrag) {
  if (!(betrag > 0)) return 0;
  const neu = stand.event.gesammelt + betrag;
  stand.event.gesammelt = Number.isFinite(neu) ? neu : Number.MAX_VALUE;
  return betrag;
}

// ministries = Event-Ministries (ohne Platz-Werte); gerechnet wird mit den Ministries auf ihren Plätzen
function ertragProSek(stand, ministries) {
  const w = ertragGesamtProSekunde(stand, aktiveMinistries(stand, ministries));
  return Number.isFinite(w) ? w : 0;
}
// Betrag „x Minuten des Event-Ertrags, mindestens min“
export function minutenBetrag(stand, ministries, minuten, min = 0) {
  return Math.max(min, ertragProSek(stand, ministries) * minuten * 60);
}

// ---------- Geschenke-Schlitten (Nachbau Bibel-Karren) ----------
export function schlittenRest(stand, event, jetzt) {
  let zuletzt = stand.event.schlittenZuletzt || 0;
  if (!zuletzt) return 0;
  if (zuletzt > jetzt) zuletzt = stand.event.schlittenZuletzt = jetzt; // ab 0.55.0: wie beim Karren (Zeitstempel in der Zukunft)
  const abstand = event.schlitten.abstandSek;
  return Math.min(Math.max(abstand - (jetzt - zuletzt) / 1000, 0), abstand);
}
export function schlittenDa(stand, event, jetzt) { return schlittenRest(stand, event, jetzt) === 0; }
export function schlittenEinsammeln(stand, event, ministries, jetzt, zufall = Math.random) {
  if (!schlittenDa(stand, event, jetzt)) return 0;
  const sterne = minutenBetrag(stand, ministries, event.schlitten.sterneMinuten, event.schlitten.sterneMin);
  stand.event.schlittenZuletzt = jetzt;
  stand.event.schlittenOrt = zufall();
  return sterneGutschreiben(stand, sterne);
}

// ---------- Quests (wie im Spiel: 3 gleichzeitig, im Wechsel, nie dieselbe Art doppelt) ----------
// Zählen/Prüfen/Balken kommen unverändert aus js/logik/quests.js (questZaehlen, questPruefen, questFertig, questAnteil).
// ab 0.55.0 (Wunsch Lukas): nie eine Art, die schon läuft (questNummer in quests.js); null, wenn alle Arten laufen.
function questVorlage(stand, event, belegt, vermeiden) {
  const liste = event.quests;
  const nr = questNummer(liste, stand.event.questNr, belegt, vermeiden);
  if (nr < 0) return null;
  stand.event.questNr = (nr + 1) % liste.length;
  return liste[nr];
}
function eventQuestZiehen(stand, event, ministries, belegt = [], vermeiden = null, pause = false) {
  const v = questVorlage(stand, event, belegt, vermeiden);
  if (!v) return null;
  let ziel = v.ziel;
  if (v.minuten) ziel = schoeneZahl(Math.max(1, ertragProSek(stand, ministries)) * v.minuten * 60);
  else if (v.zielMin !== undefined) ziel = v.zielMin + Math.floor(Math.random() * (v.zielMax - v.zielMin + 1));
  // ab 1.25.0: Quests zum Selberspielen (Arche Noah) mit Zusatzfeldern; pause = gerade abgeholt, diese Art ruht kurz
  return questErgaenzen({ art: v.art, ziel, stand: 0, basisSegen: 0, basisSpenden: stand.lauf.spenden }, v, Date.now(), pause && v.art === vermeiden);
}
export function eventQuestsSichern(stand, event, ministries) {
  const arten = event.quests.map((q) => q.art);
  const belegt = [];
  let liste = (Array.isArray(stand.lauf.quests) ? stand.lauf.quests : [])
    .filter((q) => q && arten.includes(q.art) && Number.isFinite(q.ziel) && Number.isFinite(q.stand) && q.ziel > 0 && q.stand >= 0 && !belegt.includes(q.art) && belegt.push(q.art))
    .slice(0, QUESTS_GLEICHZEITIG);
  for (const q of liste) questErgaenzen(q, event.quests.find((v) => v.art === q.art)); // ab 1.25.0
  const neu = liste.length < QUESTS_GLEICHZEITIG;
  while (liste.length < QUESTS_GLEICHZEITIG) { const q = eventQuestZiehen(stand, event, ministries, liste.map((x) => x.art)); if (!q) break; liste.push(q); }
  stand.lauf.quests = liste;
  return neu;
}
// Geschenk-Truhe öffnen: Sterne, danach die nächste Quest. Rückgabe { sterne } oder null
export function eventQuestTruheOeffnen(stand, event, ministries, i) {
  const q = stand.lauf.quests?.[i];
  if (!q || q.stand < q.ziel) return null;
  const sterne = sterneGutschreiben(stand, minutenBetrag(stand, ministries, event.questTruhe.sterneMinuten, event.questTruhe.sterneMin));
  const liste = stand.lauf.quests;
  liste[i] = eventQuestZiehen(stand, event, ministries, liste.filter((_, j) => j !== i).map((x) => x.art), q.art, true) || { ...q, stand: 0 };
  paarAnBord(stand, event); // ab 1.25.0: Arche-Truhe (nur Events mit archeTruhe)
  return { sterne };
}

// ---------- Adventskalender ----------
// Tag im Monat nach deutscher Zeit (Europe/Berlin, nicht die Zeitzone des Geräts) – 0, wenn nicht im Kalender-Monat.
// Ab 0.36.0 (Aufräum-Analyse B13) Kommentar/Doku vereinheitlicht: vorher stand hier „Gerätezeit“.
let kalenderFormat = null; // ab 1.18.0: einmal anlegen (das Anlegen ist teuer, die Ansicht fragt je Türchen)
export function kalenderTag(event, jetzt = Date.now()) {
  kalenderFormat = kalenderFormat || new Intl.DateTimeFormat('de-DE', { timeZone: 'Europe/Berlin', day: 'numeric', month: 'numeric' });
  const teile = kalenderFormat.formatToParts(new Date(jetzt));
  const tag = Number(teile.find((t) => t.type === 'day')?.value);
  const monat = Number(teile.find((t) => t.type === 'month')?.value);
  return event.kalender && monat === event.kalender.monat ? tag : 0; // ab 0.50.0: Events ohne Kalender (Rave Night)
}
// Zustand eines Türchens (n = 1–24): 'offen' (schon geöffnet), 'heute' (gratis), 'verpasst' (gegen Sterne), 'zu'
export function tuerZustand(stand, event, n, jetzt = Date.now()) {
  if (stand.event.kalender.includes(n)) return 'offen';
  const tag = Math.min(kalenderTag(event, jetzt), event.kalender.tuerchen.length);
  if (n === tag) return 'heute';
  return n < tag ? 'verpasst' : 'zu';
}
export function nachholenPreis(stand, event, ministries) {
  return minutenBetrag(stand, ministries, event.kalender.nachholenMinuten, event.kalender.nachholenMin);
}
// Inhalt eines Türchens als Beträge: { sterne, segen, karte }
export function tuerInhalt(stand, event, ministries, n) {
  const t = event.kalender.tuerchen[n - 1] || {};
  return { sterne: t.sterne ? minutenBetrag(stand, ministries, t.sterne) : 0, segen: t.segen || 0, karte: t.karte || null };
}
// Öffnen: heute gratis, verpasst gegen Sterne. Sterne sofort, Segen/Karte warten aufs normale Spiel. Rückgabe Inhalt oder null
export function tuerOeffnen(stand, event, ministries, n, jetzt = Date.now()) {
  const z = tuerZustand(stand, event, n, jetzt);
  if (z !== 'heute' && z !== 'verpasst') return null;
  if (z === 'verpasst') {
    const preis = nachholenPreis(stand, event, ministries);
    if (stand.lauf.spenden < preis) return null;
    stand.lauf.spenden -= preis;
  }
  const inhalt = tuerInhalt(stand, event, ministries, n);
  stand.event.kalender.push(n);
  if (inhalt.sterne) sterneGutschreiben(stand, inhalt.sterne);
  if (inhalt.segen) stand.event.fuersSpiel.segen += inhalt.segen;
  if (inhalt.karte) stand.event.fuersSpiel.karten.push(inhalt.karte);
  return inhalt;
}
// ab 0.36.0 (B13): gleiche Regel wie tuerZustand – nach dem letzten Türchen (25.12.) ist das letzte noch gratis, also auch Punkt am Symbol
export function kalenderBereit(stand, event, jetzt = Date.now()) {
  if (!event.kalender) return false;
  const tag = Math.min(kalenderTag(event, jetzt), event.kalender.tuerchen.length);
  return tag >= 1 && tuerZustand(stand, event, tag, jetzt) === 'heute';
}

// ---------- Übergabe ans normale Spiel ----------
// Segen und Karten aus dem Kalender (event.fuersSpiel) ins normale Spiel übernehmen. Rückgabe { segen, karten } oder null.
// Danach muss erst der Event-Stand (geleert), dann der normale Stand gespeichert werden.
export function eventGeschenkeUebernehmen(haupt, stand) {
  const f = stand?.event?.fuersSpiel;
  if (stand?.event?.test === true) return null; // ab 0.47.0: aus der Testphase kommt nichts ins Hauptspiel
  if (!f || (!(f.segen > 0) && !f.karten?.length)) return null;
  const segen = segenGutschreiben(haupt, f.segen);
  const karten = kartenGeben(haupt, f.karten.map((id) => ({ art: 'charakter', id })));
  const r = { segen, karten };
  stand.event.fuersSpiel = { segen: 0, karten: [] };
  return r;
}

// ---------- Rangliste-Belohnung im normalen Spiel ----------
// Schon abgeholt? (dauerhaft.eventBelohnungen[id] = true, zusätzlich prüft der Server je Konto)
export function belohnungAbgeholt(haupt, event) {
  return haupt.dauerhaft.eventBelohnungen?.[event.id] === true;
}
// Antwort auf das Melden der Sterne: erst nach dem Ja des Servers gilt der Wert als gemeldet, sonst wird er nachgesendet
export function sterneMeldenAntwort(stand, wert, antwort) {
  if (antwort?.ok) stand.event.gemeldet = Math.max(stand.event.gemeldet, wert);
}

// ab 0.35.2 (Review): Vor dem Abholen merken, dass dieses Gerät es versucht. Meldet der Server danach „schon abgeholt“,
// wird nur gutgeschrieben, wenn es einen solchen Versuch gab (Antwort ging verloren). Sonst wurde die Belohnung auf einem
// anderen Gerät/Spielstand abgeholt und wird hier nur als abgeholt markiert (vorher: doppelt gutgeschrieben).
// Rückgabe (ab 1.13.0): gab es schon VOR diesem Aufruf einen Versuch? (für belohnungAntwort – der gerade gesetzte Merker
// zählt nicht, sonst bekäme ein zweites Gerät die Belohnung trotz „abgeholt“ noch einmal)
export function belohnungVersuchMerken(haupt, event) {
  const vorher = belohnungVersucht(haupt, event);
  haupt.dauerhaft.eventBelohnungVersuch = { ...(haupt.dauerhaft.eventBelohnungVersuch || {}), [event.id]: true };
  return vorher;
}
function belohnungVersucht(haupt, event) {
  return haupt.dauerhaft.eventBelohnungVersuch?.[event.id] === true;
}
export function belohnungNurMarkieren(haupt, event) {
  haupt.dauerhaft.eventBelohnungen = { ...(haupt.dauerhaft.eventBelohnungen || {}), [event.id]: true };
}
// Antwort des Servers auswerten: 'geben' (gutschreiben), 'markieren' (nur als abgeholt merken) oder 'fehler'
export function belohnungAntwort(haupt, event, antwort, versucht = belohnungVersucht(haupt, event)) {
  if (antwort?.ok) return 'geben';
  if (antwort?.fehler === 'abgeholt') return versucht ? 'geben' : 'markieren';
  return 'fehler';
}
// Staffel gutschreiben: Segen, ultra seltene Karten (zufällig), je Karten für jeden Event-Charakter. Rückgabe { segen, karten }
// platz (ab 0.33.0): Ranglisten-Platz; bis ERFOLGE.eventTopPlatz zählt das Event für den Erfolg „Events in den Top 10“
// (einmal je Event, weil die Belohnung nur einmal abgeholt werden kann)
export function belohnungGeben(haupt, event, staffel, zufall = Math.random, platz = null) {
  if (!staffel || belohnungAbgeholt(haupt, event)) return null;
  haupt.dauerhaft.eventBelohnungen = { ...(haupt.dauerhaft.eventBelohnungen || {}), [event.id]: true };
  if (platz >= 1 && platz <= ERFOLGE.eventTopPlatz) erfolgZaehlen(haupt, 'eventTop10');
  const segen = segenGutschreiben(haupt, staffel.segen || 0); // ab 0.46.0: 67-Aufrundung
  const liste = [];
  for (let i = 0; i < (staffel.ultra || 0); i++) {
    const k = selteneKarte(haupt, zufall, 'ultraSelten');
    if (k) liste.push(k);
  }
  // ab 0.83.0 (Kritzel-Kirche, Wunsch Lukas): zufällige epische Karten (wie Paulus: ohne Karten auf dem höchsten Level)
  for (let i = 0; i < (staffel.episch || 0); i++) {
    const id = epischeKarte(haupt, zufall);
    if (id) liste.push({ art: 'charakter', id });
  }
  for (const id of event.charaktere) for (let i = 0; i < (staffel.je || 0); i++) liste.push({ art: 'charakter', id });
  for (const [id, n] of Object.entries(staffel.karten || {})) for (let i = 0; i < n; i++) liste.push({ art: 'charakter', id }); // ab 0.50.0: feste Karten (Rave Night: Mose)
  return { segen, karten: kartenGeben(haupt, liste) };
}

// Roher Event-Stand aus dem Speicher (nur für die Übergabe ans normale Spiel; null, wenn keiner da ist)
export function eventStandRoh(id, speicher = lokal()) {
  try { return JSON.parse(speicher?.getItem(SPEICHER_PRAEFIX + id) || 'null'); } catch { return null; }
}
export function eventStandRohSpeichern(id, stand, speicher = lokal()) {
  schreiben(speicher, SPEICHER_PRAEFIX + id, stand);
}
