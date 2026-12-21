// LOGIK: Spielstand auf dem Gerät (localStorage), in zwei Teilen:
//  1. "lauf":      der aktuelle Durchlauf (Spenden, Stufen). Wird bei einem Prestige zurückgesetzt.
//  2. "dauerhaft": Segen, Ministry-Karten, Mitarbeiter, gesammelte Karten und Prestige-Zähler. Bleibt bei einem Prestige.

import { charaktereLesen, sortierungLesen } from './charakterauswahl.js'; // ab 0.38.0
import { vorlagenLesen } from './vorlagen.js'; // ab 1.4.0
import { REGELN } from '../inhalte/regeln.js';
import { mitarbeiterFuer } from '../inhalte/mitarbeiter/index.js';
import { ziehen, anzahlPlaetze, verfuegbareMinistries, autoSchwierigkeitZiehen } from './plaetze.js';
import { boniBis } from './formeln.js';
import { ERFOLGE } from '../inhalte/erfolge.js';
import { neueZeiten, zeitenPruefen } from './zeiten.js';
import { passErgaenzen } from './pass.js';
import { loginSerieErgaenzen } from './loginserie.js'; // ab 0.58.0
import { raetselErgaenzen } from './raetsel.js'; // ab 1.12.0
import { himmelfahrtErgaenzen } from './himmelfahrt.js'; // ab 1.15.0
import { kartenshopErgaenzen } from './kartenshop.js';
import { geschenkeErgaenzen } from './geschenk.js'; // ab 0.62.1
import { codesErgaenzen } from './codes.js'; // ab 0.93.0
import { werbenErgaenzen } from './werben.js'; // ab 1.19.0
import { koopBelohntErgaenzen } from './koopbelohnung.js'; // ab 0.88.0
import { tradeErgaenzen } from './trades.js'; // Trades (ab 0.32.0)
import { profilKartePruefen, leereProfilKarte } from './profilkarte.js'; // ab 0.82.0
import { voegelPruefen, voegelVereinigen, voegelDatumPruefen, voegelDatumVereinigen } from './voegel.js'; // Vogel-Update (ab 0.33.0)
import { TRUHEN } from '../inhalte/truhen.js';
import { pruefungenPruefen } from './pruefungen.js'; // ab 0.35.0
import { EVENTS } from '../inhalte/events/index.js';
import { nichtNegativ, alteIdsUmschreiben } from './werte.js';
import { lokal, sitzung } from './ablage.js'; // ab 0.40.3: Speicher sicher (null statt Absturz)
import { ALTE_IDS } from '../inhalte/ministries/index.js'; // ab 0.44.0: umbenannte Ministries

const SCHLUESSEL = {
  lauf: 'idlechurch_lauf',
  dauerhaft: 'idlechurch_dauerhaft',
  zuletzt: 'idlechurch_zuletzt',
  meldung: 'idlechurch_meldung', // nur kurz, übers Neuladen bei einem Update
  sicherung: 'idlechurch_sicherung', // Sicherungskopie des letzten guten Spielstands (ab 0.7.0)
  // ab 0.21.0: Stand dieses Geräts, bevor er durch den Stand aus dem Konto ersetzt wurde. Eigener Schlüssel,
  // weil idlechurch_sicherung beim ersten Speichern nach dem Neuladen überschrieben würde (Annahme Claude).
  vorWolke: 'idlechurch_vor_wolke',
  kaputt: 'idlechurch_kaputt', // ab 0.22.1: Spielstand, der beim Laden abgestürzt wäre (zum Retten aufgehoben)
  tage: 'idlechurch_tage', // ab 0.54.0: Tagessicherungen [{ tag, lauf, dauerhaft, zuletzt }], älteste zuerst
};

// 5 = ab 0.8.0: gesammelte Karten (anzahl) pro Ministry- und Charakter-Karte
export const VERSION = 5;

// Spielstände bis 0.3.0 hatten diese 5 Ministries fest auf Platz 1–5.
// Sie bleiben dort, die freien Plätze darüber werden zufällig gefüllt.
const ALTE_PLAETZE = ['bibel', 'orgel', 'jugendkreis', 'senioren', 'lobpreis'];

function leererEintrag(platzIndex) {
  // Platz 1 ist von Anfang an gebaut
  return { stufe: platzIndex === 0 ? 1 : 0, fortschritt: 0, automatisch: false };
}

// plaetze: ids von Platz 1 nach oben. Fehlt die Liste, wird zufällig gezogen.
export function neuerLauf(ministries, plaetze = ziehen(ministries, anzahlPlaetze(ministries))) {
  const lauf = { version: VERSION, spenden: 0, plaetze: [...plaetze], ministries: {} };
  lauf.plaetze.forEach((id, i) => { lauf.ministries[id] = leererEintrag(i); });
  return lauf;
}

// Gültige Platz-Liste: nur bekannte ids, keine doppelten, freie Plätze zufällig auffüllen.
// Ab 0.16.0 wird nur aus den verfügbaren Ministries aufgefüllt (Start-Ministries + freigeschaltete Karten);
// was schon auf einem Platz steht, bleibt (z. B. der Seniorennachmittag bei alten Spielständen).
function plaetzePruefen(lauf, ministries, dauerhaft) {
  const bekannt = new Set(ministries.map((m) => m.id));
  const topf = verfuegbareMinistries(ministries, dauerhaft);
  const anzahl = anzahlPlaetze(topf);
  let liste = Array.isArray(lauf.plaetze) ? lauf.plaetze : ALTE_PLAETZE;
  liste = [...new Set(liste.filter((id) => bekannt.has(id)))].slice(0, anzahl);
  return [...liste, ...ziehen(topf, anzahl - liste.length, Math.random, liste)];
}

export function neuDauerhaft(ministries) {
  const d = { version: VERSION, segen: 0, prestige: 0, karten: {}, mitarbeiter: {}, zaehler: { boni: 0, quests: 0, eventTop10: 0 }, erfolge: {}, korbZuletzt: 0, zeitSegen: {}, karrenZuletzt: 0, karrenOrt: 0.5, pfarrerNaechster: 0, pfarrerUnterwegs: 0, tempoStart: 0, questNr: 0, evaStart: 0, jesusZuletzt: 0, legendaerZaehler: 0, zeiten: neueZeiten(true), voegel: [], voegelDatum: {}, voegelStufen078: true, kostenStand: 2, loginSerie: { tag: 0, zuletzt: '' }, profilKarte: leereProfilKarte() };
  for (const m of ministries) d.karten[m.id] = { level: 1, frei: false, anzahl: 0 };
  return d;
}

// Gültige Zahl ≥ 0. Unendlich wird zur größten Zahl (ab 0.7.0; vorher wurde daraus 0 und alles war weg).
// wie nichtNegativ, aber +∞ bleibt so groß wie möglich (alte Stände mit Überlauf)
function zahl(wert) {
  return wert === Infinity ? Number.MAX_VALUE : nichtNegativ(wert);
}

// Ergänzt fehlende Ministries (z. B. neue Dateien) und repariert kaputte Werte.
// ministries = die ganze Sammlung. Im Lauf stehen nur die Ministries auf den Plätzen.
function alteIdsErsetzen(obj) {
  if (!istObjekt(obj)) return;
  const neu = alteIdsUmschreiben(obj, ALTE_IDS);
  for (const k of Object.keys(obj)) delete obj[k];
  Object.assign(obj, neu);
}

export function ergaenzen(lauf, dauerhaft, ministries) {
  alteIdsErsetzen(lauf); alteIdsErsetzen(dauerhaft); // ab 0.44.0: Männerchor → Kirchencafé (Level bleibt)
  const leerDauer = neuDauerhaft(ministries);
  lauf.spenden = zahl(lauf.spenden);
  dauerhaft.segen = zahl(dauerhaft.segen);
  dauerhaft.prestige = Math.floor(zahl(dauerhaft.prestige));
  dauerhaft.korbZuletzt = zahl(dauerhaft.korbZuletzt); // Kollekten-Korb (ab 0.8.0-2)
  dauerhaft.karrenZuletzt = zahl(dauerhaft.karrenZuletzt); // Bibel-Karren (ab 0.15.0)
  dauerhaft.pfarrerNaechster = zahl(dauerhaft.pfarrerNaechster); // Pfarrer auf der Straße (ab 0.29.0); alte Spielstände = 0
  dauerhaft.pfarrerUnterwegs = zahl(dauerhaft.pfarrerUnterwegs);
  dauerhaft.tempoStart = zahl(dauerhaft.tempoStart); // Tempo-Knopf (ab 0.17.0)
  dauerhaft.evaStart = zahl(dauerhaft.evaStart); // Evas Tempo zum Antippen (ab 0.21.0); alte Spielstände ohne Wert = 0
  dauerhaft.geistZuletzt = zahl(dauerhaft.geistZuletzt); // ab 1.0.0: Pfingstfeuer (Heiliger Geist), 0 = bereit
  dauerhaft.jesusZuletzt = zahl(dauerhaft.jesusZuletzt); // Jesus' Wunder (ab 0.53.0); alte Spielstände = 0 (bereit)
  // ab 0.32.0 (Ruth „Ähren sammeln“): Vorrat gehört zum Durchlauf, Ende der Abklingzeit (ms) bleibt; alte Spielstände = 0
  lauf.ruthVorrat = zahl(lauf.ruthVorrat);
  dauerhaft.ruthBereitAb = zahl(dauerhaft.ruthBereitAb);
  // ab 0.57.0: Isaaks Brunnen gehören zum Durchlauf, Jakobs nächster Dienst (true = Rahel) bleibt; alte Spielstände = 0 / Lea
  lauf.brunnen = Math.floor(zahl(lauf.brunnen));
  dauerhaft.jakobRahel = dauerhaft.jakobRahel === true;
  dauerhaft.zeiten = zeitenPruefen(dauerhaft.zeiten); // Prestige-Zeiten (ab 0.23.0); alte Spielstände = unvollständig
  dauerhaft.questNr = Math.floor(zahl(dauerhaft.questNr)); // nächste Quest im Wechsel (ab 0.19.0)
  // ab 0.32.0: gekaufte Silbertruhen seit der letzten Episch-Garantie (0–9); alte Spielstände = 0
  dauerhaft.epischZaehler = Math.min(Math.floor(zahl(dauerhaft.epischZaehler)), Math.max(0, (TRUHEN.find((t) => t.epischGarantieJede)?.epischGarantieJede || 1) - 1));
  // ab 0.53.0: gekaufte Goldtruhen seit der letzten Legendär-Garantie (0–9); alte Spielstände = 0
  dauerhaft.legendaerZaehler = Math.min(Math.floor(zahl(dauerhaft.legendaerZaehler)), Math.max(0, (TRUHEN.find((t) => t.legendaerGarantieJede)?.legendaerGarantieJede || 1) - 1));
  // ab 0.67.0: abgeholte Meilenstein-Truhen (Prestige-Nummern); alte Spielstände = [] → verpasste im Prestige-Fenster abholen
  dauerhaft.meilensteinTruhen = Array.isArray(dauerhaft.meilensteinTruhen)
    ? [...new Set(dauerhaft.meilensteinTruhen.filter((n) => REGELN.meilensteinTruhen.some((m) => m.prestige === n)))].sort((a, b) => a - b) : [];
  // ab 0.32.0 (Mose): Tag (JJJJ-MM-TT, Gerätezeit), an dem zuletzt Manna eingesammelt wurde; alte Spielstände = ''
  dauerhaft.mannaTag = typeof dauerhaft.mannaTag === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(dauerhaft.mannaTag) ? dauerhaft.mannaTag : '';
  // ab 0.32.0 (Paulus): laufende/abholbereite Missionsreise { start } oder null; alte Spielstände = null (Paulus ist da)
  dauerhaft.paulusReise = istObjekt(dauerhaft.paulusReise) && zahl(dauerhaft.paulusReise.start) > 0 ? { start: zahl(dauerhaft.paulusReise.start) } : null;
  // ab 0.35.1: Platzkosten nach der Änderung der Karten-Level neu gerechnet? (spiel.js → kostenNachrechnen; alte Stände = 0)
  dauerhaft.kostenStand = Math.max(0, Math.floor(zahl(dauerhaft.kostenStand)));
  dauerhaft.auswahlSortierung = sortierungLesen(dauerhaft.auswahlSortierung); // ab 0.49.0; alte Stände = Standard
  dauerhaft.vorlagen = vorlagenLesen(dauerhaft.vorlagen); // ab 1.4.0: Vorlagen auf „Neuer Durchlauf“; alte Stände = []
  dauerhaft.profilKarte = profilKartePruefen(dauerhaft.profilKarte); // ab 0.82.0: Profil-Karte gestalten; alte Stände = Standard
  // ab 0.24.0: abgeholte Event-Rangliste-Belohnungen { <event-id>: true }; alte Spielstände ohne = {}
  if (!dauerhaft.eventBelohnungen || typeof dauerhaft.eventBelohnungen !== 'object' || Array.isArray(dauerhaft.eventBelohnungen)) dauerhaft.eventBelohnungen = {};
  { const o = Number(dauerhaft.karrenOrt); dauerhaft.karrenOrt = Number.isFinite(o) && o >= 0 && o < 1 ? o : 0.5; }
  // Segen nach Zeit (ab 0.9.0-6, König David): Start des laufenden Countdowns pro Charakter
  const altZeit = dauerhaft.zeitSegen && typeof dauerhaft.zeitSegen === 'object' ? dauerhaft.zeitSegen : {};
  dauerhaft.zeitSegen = {};
  for (const [id, t] of Object.entries(altZeit)) if (zahl(t) > 0) dauerhaft.zeitSegen[id] = zahl(t);
  const alt = istObjekt(lauf.ministries) ? lauf.ministries : {}; // ab 0.22.1: falscher Typ (z. B. Text) ließ den Start abstürzen
  // Spielstände vor Version 5 (bis 0.7.x) bekamen den Mitarbeiter beim Laden; das bleibt für sie so
  const altesFormat = (Number(dauerhaft.version) || 1) < VERSION;
  dauerhaft.karten = istObjekt(dauerhaft.karten) ? dauerhaft.karten : {};
  dauerhaft.mitarbeiter = istObjekt(dauerhaft.mitarbeiter) ? dauerhaft.mitarbeiter : {};
  lauf.plaetze = plaetzePruefen(lauf, ministries, dauerhaft);
  lauf.ministries = {};
  lauf.plaetze.forEach((id, i) => {
    const l = alt[id] || leererEintrag(i);
    lauf.ministries[id] = { stufe: zahl(l.stufe), fortschritt: zahl(l.fortschritt), automatisch: l.automatisch === true };
    if (Number.isFinite(l.autoBasis) && l.autoBasis > 0) lauf.ministries[id].autoBasis = l.autoBasis; // ab 0.48.0
    if (i === 0 && lauf.ministries[id].stufe < 1) lauf.ministries[id].stufe = 1;
  });
  // ab 1.0.0 (Jahwe „Es werde …“): erschaffenes Ministry (nicht auf den 7 Plätzen) behalten
  if (typeof lauf.schoepfung === 'string' && ministries.some((m) => m.id === lauf.schoepfung) && !lauf.plaetze.includes(lauf.schoepfung)) {
    const l = alt[lauf.schoepfung] || {};
    lauf.ministries[lauf.schoepfung] = { stufe: zahl(l.stufe), fortschritt: zahl(l.fortschritt), automatisch: l.automatisch === true };
    if (Number.isFinite(l.autoBasis) && l.autoBasis > 0) lauf.ministries[lauf.schoepfung].autoBasis = l.autoBasis;
    if (!(Number.isFinite(lauf.schoepfungKosten) && lauf.schoepfungKosten >= 1)) delete lauf.schoepfungKosten; // ab 1.5.2; fehlt = Faktor 1
  } else { delete lauf.schoepfung; delete lauf.schoepfungKosten; }
  for (const m of ministries) {
    const gebaut = (lauf.ministries[m.id]?.stufe || 0) > 0;
    const k = istObjekt(dauerhaft.karten[m.id]) ? dauerhaft.karten[m.id] : leerDauer.karten[m.id];
    // altes Format (ausstattung/tempo) wird in ein Level umgerechnet
    const level = k.level !== undefined ? zahl(k.level) : 1 + zahl(k.ausstattung) + zahl(k.tempo);
    dauerhaft.karten[m.id] = {
      level: Math.min(Math.max(level, 1), REGELN.ministryMaxLevel),
      frei: k.frei === true || gebaut, // Ministry-Karte freigeschaltet (bleibt bei Prestige)
      anzahl: Math.floor(zahl(k.anzahl)), // gesammelte Karten fürs nächste Level (ab 0.8.0)
    };
    // Bis 0.15.x kam der Mitarbeiter mit dem Bauen. Ab 0.16.0 (Lukas) muss man ihn als Karte ziehen;
    // wer ihn schon hat, behält ihn. Ein neuer Spielstand startet mit dem Mitarbeiter von Platz 1 (laden).
    const ma = mitarbeiterFuer(m.id);
    if (altesFormat && ma && gebaut && !dauerhaft.mitarbeiter[ma.id]) {
      dauerhaft.mitarbeiter[ma.id] = { level: REGELN.mitarbeiterStartLevel, anzahl: 0 };
    }
  }
  for (const id of Object.keys(dauerhaft.mitarbeiter)) {
    const alt = dauerhaft.mitarbeiter[id] || {};
    const level = zahl(alt.level);
    dauerhaft.mitarbeiter[id] = {
      level: Math.min(Math.max(level, 1), REGELN.mitarbeiterMaxLevel),
      anzahl: Math.floor(zahl(alt.anzahl)),
    };
  }
  // Erfolge (ab 0.5.0): Zähler und eingesammelte Stufen.
  // Alte Spielstände hatten keinen Boni-Zähler: dann zählen die Boni des laufenden Durchlaufs.
  if (!dauerhaft.zaehler || typeof dauerhaft.zaehler !== 'object') {
    dauerhaft.zaehler = { boni: lauf.plaetze.reduce((s, id) => s + boniBis(lauf.ministries[id].stufe), 0) };
  }
  dauerhaft.zaehler.boni = Math.floor(zahl(dauerhaft.zaehler.boni));
  // ab 0.33.0: Erfolge „Abgeschlossene Quests“ und „Events in den Top 10“ – alte Spielstände starten bei 0
  dauerhaft.zaehler.quests = Math.floor(zahl(dauerhaft.zaehler.quests));
  dauerhaft.zaehler.eventTop10 = Math.floor(zahl(dauerhaft.zaehler.eventTop10));
  const alteErfolge = dauerhaft.erfolge && typeof dauerhaft.erfolge === 'object' ? dauerhaft.erfolge : {};
  // ab 0.77.1: Vogel-Erfolg halbiert – eingesammelte alte Stufen einmalig in neue umrechnen (neue Stufen bis zur
  // Artenzahl der letzten eingesammelten alten Stufe), sonst gälten neue Stufen als eingesammelt, ohne erreicht zu sein
  if (!dauerhaft.voegelStufen078) {
    const alt = ERFOLGE.voegelStufenBis077;
    const n = Math.min(Math.floor(zahl(alteErfolge.voegel)), alt.length);
    const neu = ERFOLGE.liste.find((e) => e.id === 'voegel').stufen;
    alteErfolge.voegel = n > 0 ? neu.filter((ziel) => ziel <= alt[n - 1]).length : 0;
    dauerhaft.voegelStufen078 = true;
  }
  dauerhaft.erfolge = {};
  for (const e of [...ERFOLGE.liste, ERFOLGE.gesamt]) {
    dauerhaft.erfolge[e.id] = Math.min(Math.floor(zahl(alteErfolge[e.id])), e.stufen.length);
  }
  // Kostenfaktor pro Platz (ab 0.19.0, wird beim Prestige gesetzt). Fehlt er (neuer Spielstand oder
  // Durchlauf von vor 0.19.0), gilt 1 – der laufende Durchlauf wird nicht nachträglich teurer.
  const altKosten = Array.isArray(lauf.kosten) ? lauf.kosten : [];
  lauf.kosten = lauf.plaetze.map((_, i) => { const k = Number(altKosten[i]); return Number.isFinite(k) && k >= 1 ? k : 1; });
  // AUTO-Schwierigkeit pro Platz (ab 0.23.0, wird beim Prestige gezogen). Fehlt sie (alter Durchlauf), ist alles leicht.
  const altAuto = Array.isArray(lauf.autoSchwierigkeit) ? lauf.autoSchwierigkeit : [];
  lauf.autoSchwierigkeit = lauf.plaetze.map((_, i) => (Object.prototype.hasOwnProperty.call(REGELN.autoSekunden, altAuto[i]) ? altAuto[i] : 'leicht'));
  loginSerieErgaenzen(dauerhaft); // Login-Serie (ab 0.58.0); alte Spielstände = noch keine Serie
  raetselErgaenzen(dauerhaft); // ab 1.12.0: Jünger-Rätsel; gleicht die Karte der Jüngerschaftsschule ab (alte Stände = 0 gelöst)
  himmelfahrtErgaenzen(dauerhaft); // ab 1.15.0: Minispiel Himmelfahrt; alte Stände = noch kein Bestwert
  passErgaenzen(lauf, dauerhaft); // Pass „Die gute Rase“ (ab 0.23.0); alte Spielstände ohne Pass = noch keiner
  geschenkeErgaenzen(dauerhaft); // Geschenke per Meldung (ab 0.62.1); alte Spielstände = noch keine
  codesErgaenzen(dauerhaft); // Bonus-Codes per QR (ab 0.93.0); alte Spielstände = noch keine
  werbenErgaenzen(dauerhaft); // Freunde einladen (ab 1.19.0); alte Spielstände = nicht eingeladen
  // ab 0.97.0: abgeholte Koop-Wochen ('JJJJ-MM-TT', js/logik/koopwoche.js); alte Spielstände = noch keine
  for (const f of ['koopWochen', 'koopWochenVersuch']) {
    dauerhaft[f] = (Array.isArray(dauerhaft[f]) ? dauerhaft[f] : []).filter((w) => typeof w === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(w)).slice(-20);
  }
  koopBelohntErgaenzen(dauerhaft); // Koop-Siege mit Belohnung (ab 0.88.0); alte Spielstände = noch keine
  kartenshopErgaenzen(dauerhaft); // Karten-Shop (ab 0.25.0); alte Spielstände ohne = null, Angebot kommt beim Öffnen des Shops
  tradeErgaenzen(dauerhaft); // Trades (ab 0.32.0); alte Spielstände ohne = nichts geplant, kein Angebot
  dauerhaft.voegel = voegelPruefen(dauerhaft.voegel); // entdeckte Vogelarten (ab 0.33.0); alte Spielstände ohne = noch keine
  dauerhaft.voegelDatum = voegelDatumPruefen(dauerhaft.voegelDatum); // ab 0.63.0: Tag der Entdeckung; alte = ohne Datum
  // ab 0.35.0: Prüfungen des Durchlaufs und Zustand der Seite „Neuer Durchlauf“; alte Spielstände = keine Prüfungen, Seite zu
  lauf.pruefungen = pruefungenPruefen(lauf.pruefungen);
  { const a = istObjekt(lauf.auswahl) ? lauf.auswahl : {};
    lauf.auswahl = { offen: a.offen === true, gewuerfelt: Math.floor(zahl(a.gewuerfelt)), gestrichen: Math.floor(zahl(a.gestrichen)) };
    if (zahl(a.gefallen) >= 1) lauf.auswahl.gefallen = Math.floor(zahl(a.gefallen)); } // ab 1.5.2: Josuas gefallene Mauern überleben das Neuladen
  // ab 0.38.0: gewählte Charaktere des Durchlaufs; alte Spielstände = null (alle spielen mit bis zum nächsten Prestige)
  lauf.charaktere = charaktereLesen(lauf.charaktere);
  lauf.version = VERSION;
  dauerhaft.version = VERSION;
}

// Liest einen Eintrag. Ergebnis: { wert } oder { kaputt: true } (da, aber nicht lesbar) oder null (leer).
function roh(speicher, schluessel) {
  let text;
  try { text = speicher.getItem(schluessel); } catch { return null; }
  if (!text) return null;
  try { return { wert: JSON.parse(text) }; } catch { return { kaputt: true }; }
}

function lesen(speicher, schluessel) {
  const r = roh(speicher, schluessel);
  return r && !r.kaputt ? r.wert : null;
}

const istObjekt = (w) => !!w && typeof w === 'object' && !Array.isArray(w);

// true = geschrieben, false = Speicher voll oder gesperrt (Spiel läuft trotzdem weiter)
function schreiben(speicher, schluessel, wert) {
  try {
    speicher.setItem(schluessel, JSON.stringify(wert));
    return true;
  } catch {
    return false;
  }
}

// Ab 0.16.0 (Lukas): Wer neu anfängt, hat nur den Mitarbeiter des Ministrys auf Platz 1.
export function startMitarbeiter(lauf, dauerhaft) {
  const ma = mitarbeiterFuer(lauf.plaetze[0]);
  if (ma && !dauerhaft.mitarbeiter[ma.id]) dauerhaft.mitarbeiter[ma.id] = { level: REGELN.mitarbeiterStartLevel, anzahl: 0 };
}

// Ist ein Teil des Spielstands kaputt (nicht lesbar oder kein Objekt), wird die Sicherungskopie
// genommen statt neu anzufangen (ab 0.7.0). wiederhergestellt = true, wenn das passiert ist.
export function laden(ministries, speicher = lokal()) {
  const l = roh(speicher, SCHLUESSEL.lauf);
  const d = roh(speicher, SCHLUESSEL.dauerhaft);
  const kaputt = (r) => r && (r.kaputt || !istObjekt(r.wert));
  let lauf = l && !kaputt(l) ? l.wert : null;
  let dauerhaft = d && !kaputt(d) ? d.wert : null;
  let zuletzt = Number(lesen(speicher, SCHLUESSEL.zuletzt)) || null;
  let wiederhergestellt = false;
  if (kaputt(l) || kaputt(d) || (!dauerhaft && lauf) || (!lauf && dauerhaft)) {
    const s = lesen(speicher, SCHLUESSEL.sicherung);
    if (istObjekt(s) && istObjekt(s.dauerhaft)) {
      // ab 0.36.0 (Aufräum-Analyse B8): Lauf und Dauerhaft nur paarweise aus der Sicherung. Vorher kam ein bis zu 60 s
      // alter Lauf zum aktuellen Daueranteil (z. B. Prestige doppelt möglich).
      lauf = istObjekt(s.lauf) ? s.lauf : null;
      dauerhaft = s.dauerhaft;
      zuletzt = Math.max(zuletzt || 0, Number(s.zuletzt) || 0) || null; // nie rückwärts (B5): keine Zeit doppelt
      wiederhergestellt = true;
    }
  }
  let neuesSpiel = !lauf && !dauerhaft;
  dauerhaft = dauerhaft || neuDauerhaft(ministries);
  lauf = lauf || neuerLauf(verfuegbareMinistries(ministries, dauerhaft));
  try {
    ergaenzen(lauf, dauerhaft, ministries);
  } catch {
    // ab 0.22.1 (Sicherheits-Check): ein Spielstand, der lesbar, aber innen kaputt ist (z. B. manipuliert),
    // darf das Spiel nicht dauerhaft weiß lassen. Kaputten Stand aufheben, dann Sicherung, sonst neu anfangen.
    schreiben(speicher, SCHLUESSEL.kaputt, { lauf: l?.wert ?? null, dauerhaft: d?.wert ?? null });
    const s = lesen(speicher, SCHLUESSEL.sicherung);
    try {
      if (!istObjekt(s) || !istObjekt(s.dauerhaft) || !istObjekt(s.lauf)) throw new Error('keine Sicherung');
      lauf = s.lauf; dauerhaft = s.dauerhaft; zuletzt = Number(s.zuletzt) || zuletzt;
      ergaenzen(lauf, dauerhaft, ministries);
      wiederhergestellt = true;
    } catch {
      dauerhaft = neuDauerhaft(ministries);
      lauf = neuerLauf(verfuegbareMinistries(ministries, dauerhaft));
      ergaenzen(lauf, dauerhaft, ministries);
      neuesSpiel = true; zuletzt = null;
    }
  }
  if (neuesSpiel) lauf.autoSchwierigkeit = autoSchwierigkeitZiehen(lauf.plaetze.length); // ab 0.23.0: neues Spiel zieht wie ein Prestige
  if (neuesSpiel) startMitarbeiter(lauf, dauerhaft);
  return { lauf, dauerhaft, zuletzt, wiederhergestellt };
}

// Ab 0.40.3 (Stabilitäts-Check): Lauf und Dauerhaft gehören zusammen. Vorher wurden beide immer geschrieben – klappte nur
// einer (Speicher voll), lag z. B. ein neuer Lauf nach Prestige neben einem alten Daueranteil. Jetzt: erst Lauf, dann
// Dauerhaft; scheitert Dauerhaft, kommt der alte Lauf zurück (er passte vorher, also passt er wieder) – das alte Paar bleibt.
// Klappt nicht einmal das, wird der Lauf entfernt, dann nimmt laden() das Paar aus der Sicherung.
// Bei vollem Speicher wird einmal Platz geschaffen (aufgehobener kaputter Stand) und erneut versucht.
function paarSchreiben(speicher, zustand) {
  const versuch = () => {
    let alt = null;
    try { alt = speicher.getItem(SCHLUESSEL.lauf); } catch { return false; }
    if (!schreiben(speicher, SCHLUESSEL.lauf, zustand.lauf)) return false;
    if (schreiben(speicher, SCHLUESSEL.dauerhaft, zustand.dauerhaft)) return true;
    try {
      if (alt === null) speicher.removeItem(SCHLUESSEL.lauf);
      else speicher.setItem(SCHLUESSEL.lauf, alt);
    } catch {
      try { speicher.removeItem(SCHLUESSEL.lauf); } catch { /* gesperrt */ }
    }
    return false;
  };
  if (versuch()) return true;
  try {
    if (!speicher || speicher.getItem(SCHLUESSEL.kaputt) === null) return false;
    speicher.removeItem(SCHLUESSEL.kaputt);
  } catch {
    return false;
  }
  return versuch();
}

// Sicherungskopie höchstens alle REGELN.sicherungAlleSek (und beim ersten Speichern nach dem Start)
const letzteSicherung = new WeakMap(); // pro Speicher (in den Tests gibt es mehrere)
// Ab 0.36.0 (Aufräum-Analyse B5): Der Zeitstempel geht nie rückwärts. Vorher brachte „Uhr vor → Ertrag holen → Uhr zurück“
// beliebig oft den vollen Offline-Ertrag; jetzt läuft nach dem Zurückstellen erst wieder etwas, wenn die Zeit den Stempel überholt.
export function speichern(zustand, jetztEcht, speicher = lokal()) {
  const jetzt = Math.max(jetztEcht, Number(zustand.zuletzt) || 0);
  const ok = paarSchreiben(speicher, zustand) && schreiben(speicher, SCHLUESSEL.zuletzt, jetzt);
  zustand.zuletzt = jetzt;
  const zuletztGesichert = letzteSicherung.get(speicher) ?? -Infinity;
  // ab 1.5.2: Takt und Kalendertag nach der echten Uhr. Vorher blieb `jetzt` nach „Uhr vor und wieder zurück“ auf dem
  // Zukunfts-Stempel stehen – bis die Zeit ihn einholte, gab es keine neue Sicherungskopie.
  if (ok && speicher && Math.abs(jetztEcht - zuletztGesichert) >= REGELN.sicherungAlleSek * 1000) {
    if (schreiben(speicher, SCHLUESSEL.sicherung, { lauf: zustand.lauf, dauerhaft: zustand.dauerhaft, zuletzt: jetzt })) {
      letzteSicherung.set(speicher, jetztEcht);
    }
  }
  if (ok && speicher) tagesSicherung(speicher, zustand, jetztEcht);
  return !!ok;
}

// Ab 0.54.0 (Stabilitäts-Update, Wunsch Lukas 06.12.2026): Tagessicherungen. idlechurch_sicherung ist höchstens 60 s alt –
// ein Stand, der lesbar, aber falsch ist (z. B. falsch übernommen), hat sie nach einer Minute überschrieben.
// Deshalb wird beim ersten Speichern jedes Kalendertags (Gerätezeit) der Stand zusätzlich aufgehoben, für
// REGELN.tagesSicherungen Tage. Die Kopie mit dem meisten Prestige bleibt, solange sie mehr Prestige hat als der
// jetzige Stand (Prestige sinkt im Spiel nie). Zurückholen über die Hilfsseite rettung/ (js/logik/rettung.js).
const letzterTag = new WeakMap(); // pro Speicher: Tag, der schon gesichert ist (spart das Lesen bei jedem Speichern)
export function tagVon(ms) {
  const d = new Date(ms);
  const zwei = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${zwei(d.getMonth() + 1)}-${zwei(d.getDate())}`;
}
function tagesSicherung(speicher, zustand, jetzt) {
  const tag = tagVon(jetzt);
  if (letzterTag.get(speicher) === tag) return;
  const alt = lesen(speicher, SCHLUESSEL.tage);
  const liste = (Array.isArray(alt) ? alt : []).filter((e) => istObjekt(e) && typeof e.tag === 'string' && istObjekt(e.dauerhaft) && istObjekt(e.lauf));
  if (liste.some((e) => e.tag === tag)) { letzterTag.set(speicher, tag); return; }
  liste.push({ tag, lauf: zustand.lauf, dauerhaft: zustand.dauerhaft, zuletzt: jetzt });
  const max = Math.max(1, REGELN.tagesSicherungen);
  while (liste.length > max) {
    const jetztPrestige = prestigeZahl(zustand.dauerhaft);
    let beste = -1; // geschützt: ältere Kopie mit dem meisten Prestige, wenn es mehr ist als jetzt
    liste.forEach((e, i) => { if (i < liste.length - 1 && prestigeZahl(e.dauerhaft) > jetztPrestige && (beste < 0 || prestigeZahl(e.dauerhaft) >= prestigeZahl(liste[beste].dauerhaft))) beste = i; });
    liste.splice(beste === 0 ? 1 : 0, 1);
  }
  // Speicher voll: lieber weniger Tage als gar keine Sicherung von heute
  while (liste.length && !schreiben(speicher, SCHLUESSEL.tage, liste)) liste.shift();
  if (liste.length) letzterTag.set(speicher, tag);
}

// Meldung "Willkommen zurück" übers Neuladen bei einem Update retten.
// sessionStorage: gilt nur für diese Sitzung der App, nicht dauerhaft.
export function meldungMerken(meldung, speicher = sitzung()) {
  if (!speicher || !meldung || !(meldung.verdient > 0)) return;
  schreiben(speicher, SCHLUESSEL.meldung, { verdient: meldung.verdient, sek: zahl(meldung.sek) });
}

export function meldungHolen(speicher = sitzung()) {
  if (!speicher) return null;
  const m = lesen(speicher, SCHLUESSEL.meldung);
  try { speicher.removeItem(SCHLUESSEL.meldung); } catch { /* egal */ }
  if (!m || !(zahl(m.verdient) > 0)) return null;
  return { verdient: m.verdient, sek: zahl(m.sek) };
}

// ab 0.21.0 (Wunsch Lukas): Spielstand aus dem Konto übernehmen. Der bisherige Stand wird vorher gesichert
// (idlechurch_vor_wolke und idlechurch_sicherung). Danach lädt main.js die Seite neu, laden() liest den neuen Stand.
// stand = { lauf, dauerhaft, zuletzt }. → true, wenn geschrieben
// ab 0.52.1: gewaehlt = Spieler hat den Konto-Stand selbst ausgesucht → Kopie gilt als geprüft (nicht zurückholen)
export function standUebernehmen(stand, alt, speicher = lokal(), gewaehlt = false) {
  if (!istObjekt(stand) || !istObjekt(stand.dauerhaft) || !istObjekt(stand.lauf)) return false;
  if (alt && istObjekt(alt.dauerhaft)) {
    const kopie = { lauf: alt.lauf, dauerhaft: alt.dauerhaft, zuletzt: alt.zuletzt || null, geprueft: gewaehlt === true };
    // ab 0.52.1 (Hotfix, Meldung Till67): eine ungeprüfte Kopie mit mehr Prestige nicht durch eine schlechtere ersetzen
    const bisher = lesen(speicher, SCHLUESSEL.vorWolke);
    const behalten = istObjekt(bisher) && istObjekt(bisher.dauerhaft) && !bisher.geprueft
      && prestigeZahl(bisher.dauerhaft) > prestigeZahl(alt.dauerhaft);
    if (!behalten) schreiben(speicher, SCHLUESSEL.vorWolke, kopie);
    schreiben(speicher, SCHLUESSEL.sicherung, kopie);
  }
  // ab 0.33.0: entdeckte Vogelarten beider Stände zusammenführen (eine Entdeckung soll nie verloren gehen)
  const dauerhaft = alt && istObjekt(alt.dauerhaft) && (Array.isArray(alt.dauerhaft.voegel) || Array.isArray(stand.dauerhaft.voegel))
    ? { ...stand.dauerhaft, voegel: voegelVereinigen(stand.dauerhaft.voegel, alt.dauerhaft.voegel),
      voegelDatum: voegelDatumVereinigen(stand.dauerhaft.voegelDatum, alt.dauerhaft.voegelDatum) } : stand.dauerhaft;
  // ab 0.69.0 (Stabilitäts-Check Claude): Lauf + Dauerhaft paarweise (scheitert eins, bleibt der alte Lauf) – vorher konnte
  // bei vollem Speicher ein neuer Lauf neben dem alten Dauerhaft-Teil liegen
  if (!paarSchreiben(speicher, { lauf: stand.lauf, dauerhaft })) return false;
  // ab 0.24.0: Event-Spielstände aus dem Konto mit übernehmen (nur bekannte Events, nur Objekte)
  // ab 1.13.0 (Stabilitäts-Check): erst nach dem Hauptstand – scheitert der, bleiben auch die Event-Stände, wie sie waren
  if (istObjekt(stand.events)) for (const e of EVENTS) if (istObjekt(stand.events[e.id])) schreiben(speicher, EVENT_PRAEFIX + e.id, stand.events[e.id]);
  return !!schreiben(speicher, SCHLUESSEL.zuletzt, Number(stand.zuletzt) || Date.now());
}

const prestigeZahl = (d) => (Number.isFinite(Number(d?.prestige)) ? Number(d.prestige) : 0);

// ab 0.52.1 (Hotfix, Meldung Till67): Wurde ein Stand mit weniger Prestige aus dem Konto übernommen (z. B. fremder Stand
// eines anderen Handys), liegt der eigene in idlechurch_vor_wolke. Prestige sinkt im Spiel nie → einmalig zurückholen;
// der jetzige Stand wird zur (geprüften) Kopie. Danach entscheidet der Abgleich mit dem Konto (fragt bei weniger Prestige).
// Vor laden() aufrufen. → true, wenn zurückgeholt
export function vorWolkeZurueckholen(speicher = lokal()) {
  if (!speicher) return false;
  const k = lesen(speicher, SCHLUESSEL.vorWolke);
  if (!istObjekt(k) || k.geprueft || !istObjekt(k.dauerhaft) || !istObjekt(k.lauf)) return false;
  const jetzt = lesen(speicher, SCHLUESSEL.dauerhaft);
  if (prestigeZahl(k.dauerhaft) <= prestigeZahl(istObjekt(jetzt) ? jetzt : null)) {
    schreiben(speicher, SCHLUESSEL.vorWolke, { ...k, geprueft: true });
    return false;
  }
  const lauf = lesen(speicher, SCHLUESSEL.lauf);
  const zuletzt = Number(lesen(speicher, SCHLUESSEL.zuletzt)) || 0;
  if (istObjekt(jetzt)) schreiben(speicher, SCHLUESSEL.vorWolke, { lauf, dauerhaft: jetzt, zuletzt: zuletzt || null, geprueft: true });
  else schreiben(speicher, SCHLUESSEL.vorWolke, { ...k, geprueft: true });
  const ok = schreiben(speicher, SCHLUESSEL.lauf, k.lauf) & schreiben(speicher, SCHLUESSEL.dauerhaft, k.dauerhaft)
    & schreiben(speicher, SCHLUESSEL.zuletzt, Math.max(zuletzt, Number(k.zuletzt) || 0) || Date.now()); // nie rückwärts (B5)
  return !!ok;
}

// ---------- Events (ab 0.24.0, Wunsch Lukas: Event-Spielstand MUSS ins Konto) ----------
// Jeder Event-Lauf hat einen eigenen Schlüssel (idlechurch_event_<id>). Fürs Konto werden alle vorhandenen
// Event-Stände als stand.events = { <id>: stand } mitgeschickt und beim Übernehmen zurückgeschrieben.
export const EVENT_PRAEFIX = 'idlechurch_event_';
export function eventStaendeLesen(speicher = lokal()) {
  const alle = {};
  for (const e of EVENTS) {
    const w = lesen(speicher, EVENT_PRAEFIX + e.id);
    if (istObjekt(w)) alle[e.id] = w;
  }
  return alle;
}
// ab 0.72.0: dauerhaft des normalen Spiels aus dem Event-Lauf heraus ändern (Party-Vögel auf der 48h-Map werden im
// normalen Spiel entdeckt). aendern(dauerhaft) → true = geändert, dann wird geschrieben. Rückgabe: geschrieben?
export function hauptDauerhaftAendern(aendern, speicher = lokal()) {
  const d = lesen(speicher, SCHLUESSEL.dauerhaft);
  if (!istObjekt(d) || !aendern(d)) return false;
  return !!schreiben(speicher, SCHLUESSEL.dauerhaft, d);
}

// Roher Stand des normalen Spiels (für das Konto aus dem Event-Lauf heraus; dort wird das Spiel nicht geladen)
export function hauptStandRoh(speicher = lokal()) {
  return { lauf: lesen(speicher, SCHLUESSEL.lauf), dauerhaft: lesen(speicher, SCHLUESSEL.dauerhaft), zuletzt: Number(lesen(speicher, SCHLUESSEL.zuletzt)) || null };
}
