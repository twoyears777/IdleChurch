// Balancing über viele Prestiges (ab 0.19.0): wie lange dauert jeder Durchlauf, wenn die Karten mitwachsen?
// Spielt mit der echten Spiellogik: Karten aus Prestige, Boni, Kollekten-Korb, Truhen (Eisentruhe, sobald 30 Segen da sind),
// Daniel/Abraham, Segen aus Karren/David, Spenden von Timotheus, Level-up sofort, Kosten pro Platz nach der Kartenstärke
// (REGELN.kostenStaerkeHochzahl). Kaufen wie in simulation.mjs (immer das Lohnendste). Tempo-Knopf ab 0.73.0 (siehe unten).
// Annahmen Claude: Viel-Spieler 16 Sitzungen à 10 min (7–22 Uhr), Wenig-Spieler 3 × 5 min; abgeholt wird bei jeder Sitzung.
// Ab 0.23.1: Quests (3 gleichzeitig, Quest-Truhe sofort geöffnet), Pass-XP (echte Logik, Belohnungen werden NICHT abgeholt
// = vorsichtig) und Takt: Ø aktive Sekunden pro Kauf + längste aktive Lücke ohne Kauf je Durchlauf.
// Ab 0.33.0 (Balancing-Chat, Auftrag Lukas): Segen-Haushalt je Quelle/Tag. Neu gespielt werden Pfarrer (wird in jeder Sitzung
// angetippt, sobald er kommt), Erfolge, Mose (Manna), Paulus (Reise sofort wieder starten) und Ruth (Vorrat abholen), soweit
// der Spieler die Karten hat. Nicht gespielt: Karten-Shop, Event. 4. Angabe = Truhe, die gekauft wird (eisen/silber …).
// Ab 0.73.0 (Balancing-Chat, Go Lukas 09.12.2026): Quests wie im echten Spiel. Die vier Quest-Arten aus 0.68.0 (Pfarrer, Vögel,
// Tempo, Kollekten-Korb) wurden nie gezählt → sie blieben liegen und blockierten alle drei Quest-Plätze (Sim: 3 Quest-Truhen
// pro Tag, live ca. 16 pro Spielstunde). Jetzt: Korb und Pfarrer zählen, der Spieler tippt ca. 1 Vogel pro Minute an
// (Annahme Claude; es kommen ca. 70 pro Stunde) und drückt den Tempo-Knopf, sobald er bereit ist (echte Wirkung ×3).
// OHNE_TEMPO=1 npm run sim:prestige rechnet ohne Tempo-Knopf (dann bleibt die Tempo-Quest liegen, wie vor 0.73.0).
// Ab 1.25.2: fertiger Spieler mit eigener Aufstellung statt „Empfohlen“ (so fiel auf, dass hohe Prestiges in 2–3 h gingen):
//   AUFSTELLUNG=datei.json SPIELER=name NUR=profi,profi-mittel npm run sim:prestige -- 5 1     (WAHL=empfohlen zum Vergleich)
//   Datei: { "name": { "p": Prestige, "r": gelöste Rätsel, "ma": { id: Level }, "k": { id: Level }, "pl": [7 Ministries], "ch": [5 Charaktere], "ichbin": true } }
// Aufruf: npm run sim:prestige            (40 Prestiges, 3 Durchgänge mit unterschiedlichem Kartenglück)
//         npm run sim:prestige -- 80 5    (80 Prestiges, 5 Durchgänge)
//         npm run sim:prestige -- 60 3 0.85   (andere Hochzahl ausprobieren)
//         npm run sim:prestige -- 40 3 0 silber   (0 = Hochzahl aus regeln.js; Silbertruhen statt Eisentruhen kaufen)
import { readFileSync } from 'node:fs';
import './live-schalter.mjs'; // ab 1.5.2: zuerst – Schalter wie auf dem Server
import { MINISTRIES as ALLE } from '../js/inhalte/ministries/index.js';
import { REGELN } from '../js/inhalte/regeln.js';
import { TRUHEN } from '../js/inhalte/truhen.js';
import { BESONDERE, MITARBEITER } from '../js/inhalte/mitarbeiter/index.js';
import { aktiveMinistries, verfuegbareMinistries } from '../js/logik/plaetze.js';
import * as S from '../js/logik/spiel.js';
import { neuerLauf, neuDauerhaft, ergaenzen, startMitarbeiter } from '../js/logik/speicher.js';
import { preis } from '../js/logik/formeln.js';
import { kartenSumme } from '../js/logik/karten.js';
import { korbAbholen, kannTruheKaufen, truheKaufen } from '../js/logik/truhen.js';
import { zeitSegenPruefen, zeitSegenAbholen, zeitKartenAbholen, zeitSpendenAbholen, ZEIT_SEGEN_CHARAKTERE } from '../js/logik/zeitsegen.js';
import { karrenEinsammeln } from '../js/logik/karren.js';
import { questSichern, questZaehlen, questPruefen, questFertig, questTruheOeffnen } from '../js/logik/quests.js';
import { passSichern, passXp, passFortschritt, passFuer } from '../js/logik/pass.js';
import { AKTUELLER_PASS } from '../js/inhalte/pass.js';
import { pfarrerFaellig, pfarrerLosgehen, pfarrerAntippen } from '../js/logik/pfarrer.js';
import { ALLE_ERFOLGE, erfolgEinsammeln } from '../js/logik/erfolge.js';
import { mannaEinsammeln } from '../js/logik/mose.js';
import { paulusLosschicken, paulusAbholen } from '../js/logik/paulus.js';
import { ruthSammeln, ruthAbholen } from '../js/logik/ruth.js';
import { tempoStarten, tempoFaktor } from '../js/logik/tempo.js';
import { rueckenwindStarten, rueckenwindFaktor } from '../js/logik/rueckenwind.js'; // ab 1.32.1: fliegt, sobald er kann (Karte ist offen)
import { ichbinPhase, ichbinZaehlen, ichbinFinaleZaehlen, ichbinVereinen, ichbinWirkung, ichbinStarten, ichbinTempoPlus } from '../js/logik/ichbin.js'; // ab 1.41.0
import { ICHBIN } from '../js/inhalte/ichbin.js';
import { schoepfungAktiv } from '../js/logik/jahwe.js';
import { epischeKarte, kartenGeben } from '../js/logik/karten.js';
import { truheGeschenkt } from '../js/logik/truhen.js';
import { jesusWunder } from '../js/logik/jesus.js';
import { schoepfungPruefen } from '../js/logik/jahwe.js';
import { geistStatus, pfingstfeuerStarten, flammeAntippen, flamme, feuerZuruecksetzen, trefferErtrag } from '../js/logik/geist.js';
// ab 1.8.0 (Balancing-Prüfung, Go Lukas 17.12.2026): dritter Spielertyp „profi“ = Viel-Spieler, der zusätzlich jede Woche
// Epische und Silbertruhen aus Events/Koop-Ranglisten bekommt (live: 8–12 Teilnehmer je Event, Top 3 bekommen 6 Epische),
// Gold-/Silbertruhen statt Eisen kauft (Gold zuerst, solange eine übrige Epische da ist) und Jesus (Wunder sobald bereit),
// Jahwe (Erschaffen zu Beginn jedes Durchlaufs) und den Geist (Pfingstfeuer, jede Flamme angetippt) nutzt.
// Mengen = Annahme Claude, änderbar: PROFI_EPISCH=4 PROFI_SILBER=2 npm run sim:prestige
const PROFI_EPISCH = Number(process.env.PROFI_EPISCH ?? 4);
const PROFI_SILBER = Number(process.env.PROFI_SILBER ?? 2);
// Ab 1.41.0: Rainbow-Karte „ICH BIN“ im Profil „profi“, nur mit MIT=ichbin: Lichter zählen echt mit, Finale gleich danach geschafft,
// „Drei in eins“ ICHBIN_NACH Stunden nach dem Prestige (Annahme Claude: 6) mit ICHBIN_TIPPS Tipps (Annahme Claude: 60).
const ICHBIN_NACH = Number(process.env.ICHBIN_NACH ?? 6), ICHBIN_TIPPS = Number(process.env.ICHBIN_TIPPS ?? 60);
const NUR = process.env.NUR || ''; // z. B. NUR=profi
// ab 1.8.0: SIM_JSON=datei schreibt die Kennzahlen zusätzlich als JSON (für npm run balancing:check)
const JSON_AUS = {};

const MIT_TEMPO = process.env.OHNE_TEMPO !== '1';

const [ANZAHL = 40, DURCHGAENGE = 3, HOCHZAHL] = process.argv.slice(2, 5).map(Number);
const TRUHE_ID = process.argv[5] || 'eisen';
if (HOCHZAHL) REGELN.kostenStaerkeHochzahl = HOCHZAHL;
// CHARAKTER_HOCHZAHL=0.5 npm run sim:prestige probiert eine andere Dämpfung der Charaktere in den Platzkosten (ab 1.5.1).
if (process.env.CHARAKTER_HOCHZAHL) REGELN.kostenCharakterHochzahl = Number(process.env.CHARAKTER_HOCHZAHL);
if (process.env.AUFSTELLUNG_KOSTEN) { const [frei, hochzahl, max] = process.env.AUFSTELLUNG_KOSTEN.split(',').map(Number); REGELN.kostenAufstellung = { frei, hochzahl, max }; } // ab 1.25.2: AUFSTELLUNG_KOSTEN=3,1,6 (3,0,1 = aus)
if (process.env.KARTEN_LEVEL) REGELN.kostenKartenLevelProLevel = Number(process.env.KARTEN_LEVEL); // ab 1.6.0: KARTEN_LEVEL=0.03 = Stufen +3 % je Karten-Level
if (process.env.ERSTER_LAUF) REGELN.ersterLaufKostenFaktor = Number(process.env.ERSTER_LAUF); // zum Ausprobieren: ERSTER_LAUF=0.1 npm run sim:prestige

// Pfingstfeuer (ab 1.23.0): ganze Kette auf einmal. Reaktion samt Kamerafahrt = Lognormal um GEIST_REAKTION Sekunden
// (Annahme Claude: schneller Spieler 0,8 s, normal 1,2 s, langsam 1,8 s). Rückgabe: Treffer
const GEIST_REAKTION = Number(process.env.GEIST_REAKTION ?? 0.8);
function feuerKette(z, M, jetzt, zufall) {
  let t = jetzt, treffer = 0, f = flamme(t);
  while (f) {
    const g = Math.sqrt(-2 * Math.log(1 - zufall())) * Math.cos(2 * Math.PI * zufall());
    t += GEIST_REAKTION * 1000 * Math.exp(0.25 * g);
    const r = flammeAntippen(z, M, f.id, t, zufall);
    if (!r) break;
    ichbinZaehlen(z, 'flammen');
    treffer++; f = r.flamme;
  }
  feuerZuruecksetzen();
  return treffer;
}

function rng(seed) { return () => { seed |= 0; seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
const CHARAKTERE = [...MITARBEITER, ...BESONDERE];
const DECK = process.env.AUFSTELLUNG ? JSON.parse(readFileSync(process.env.AUFSTELLUNG, 'utf8'))[process.env.SPIELER] : null;
const EISEN = TRUHEN.find((t) => t.id === TRUHE_ID) || TRUHEN.find((t) => t.id === 'eisen'); // die Truhe, die gekauft wird

// ab 1.8.0 (Balancing-Prüfung, Vorschlag Claude): Kartenlevel im Blick – Ø/höchstes Level der Ministry-Karten (freigeschaltet)
// und der Charakter-Karten (im Besitz), dazu Anzahl Charaktere je Seltenheit.
const KARTEN_TAGE = [7, 14, 30, 60];
const SELTEN_VON = Object.fromEntries(CHARAKTERE.map((c) => [c.id, c.seltenheit || 'gewoehnlich']));
function kartenStandSim(d) {
  const ml = Object.values(d.karten).filter((k) => k.frei).map((k) => k.level || 1);
  const cl = Object.entries(d.mitarbeiter).map(([id, m]) => ({ id, lv: m.level || 1 }));
  const je = {}; for (const c of cl) je[SELTEN_VON[c.id]] = (je[SELTEN_VON[c.id]] || 0) + 1;
  const mittel = (a) => a.length ? a.reduce((x, y) => x + y, 0) / a.length : 0;
  return { mMittel: mittel(ml), mMax: Math.max(0, ...ml), mAnz: ml.length, cMittel: mittel(cl.map((c) => c.lv)), cMax: Math.max(0, ...cl.map((c) => c.lv)), cAnz: cl.length, je };
}

function spielen(plan, seed, profi = false) {
  const zufall = rng(seed);
  Math.random = zufall; // ab 0.60.0: auch Spielcode ohne zufall-Parameter (z. B. plaetze.js) nutzt den Startwert → Läufe wiederholbar
  const d = neuDauerhaft(ALLE);
  const z = { lauf: neuerLauf(verfuegbareMinistries(ALLE, d)), dauerhaft: d };
  ergaenzen(z.lauf, z.dauerhaft, ALLE);
  startMitarbeiter(z.lauf, z.dauerhaft);
  // ab 1.25.2: fertiger Spieler mit eigener Aufstellung (AUFSTELLUNG=datei.json, SPIELER=name), siehe Kopf der Datei
  const waehlen = () => (DECK?.pl && process.env.WAHL !== 'empfohlen'
    ? S.auswahlBestaetigen(z, ALLE, DECK.pl, DECK.ch) : S.auswahlBestaetigen(z, ALLE, S.auswahlEmpfehlung(z, ALLE)));
  if (DECK) {
    d.prestige = DECK.p; d.kostenStand = 5;
    for (const [id, level] of Object.entries(DECK.ma)) d.mitarbeiter[id] = { ...(d.mitarbeiter[id] || {}), level, anzahl: 0 };
    for (const [id, level] of Object.entries(DECK.k)) d.karten[id] = { ...(d.karten[id] || {}), level, frei: true, anzahl: 0 };
    d.raetsel = { geloest: DECK.r || 0 };
    if (DECK.ichbin) d.ichbin = { da: 1 }; // ab 1.41.0: hat die Rainbow-Karte schon
    ergaenzen(z.lauf, d, ALLE);
    z.lauf = neuerLauf(verfuegbareMinistries(ALLE, d)); ergaenzen(z.lauf, d, ALLE);
    z.lauf.auswahl = { offen: true, gewuerfelt: 0, gestrichen: 0 };
    if (!waehlen()) throw new Error('Aufstellung abgelehnt');
    if (seed === 1) console.log(`Aufstellung ${z.lauf.plaetze.join(', ')} | ${z.lauf.charaktere.join(', ')} | Kosten ${z.lauf.kosten.map((x) => x.toFixed(1)).join(' ')} | Stärke ${S.aufstellungStaerke(z, ALLE).toFixed(1)} → × ${z.lauf.kostenAufstellung.toFixed(2)}`);
  }
  let M = aktiveMinistries(z);
  const BASIS = Date.UTC(2026, 0, 1);
  let t = 0, start = 0, karten = 0;
  const laeufe = [];
  const passTage = [];
  let kaeufe = 0, aktiv = 0, luecke = 0, maxLuecke = 0;
  const zaehle = (l) => { karten += kartenSumme(l || []); };
  const quellen = {};
  // Segen-Haushalt (ab 0.33.0): jede Änderung am Segen wird der Quelle bzw. Senke zugerechnet.
  const segenEin = {}, segenAus = {};
  const seg = (q, f) => {
    const v = z.dauerhaft.segen; const r = f(); const diff = z.dauerhaft.segen - v;
    if (diff > 0) segenEin[q] = (segenEin[q] || 0) + diff; else if (diff < 0) segenAus[q] = (segenAus[q] || 0) - diff;
    return r;
  };
  const xp = (q, n = 1) => { quellen[q] = (quellen[q] || 0) + passXp(z, q, n, BASIS + t * 1000); };
  passSichern(z, BASIS);
  questSichern(z, zufall);
  const GOLD = TRUHEN.find((x) => x.id === 'gold'), SILBER = TRUHEN.find((x) => x.id === 'silber');
  const extra = { wunder: 0, feuer: 0, schoepfung: 0, gold: 0, silber: 0 };
  const erschaffen = () => { if (profi && schoepfungPruefen(z, verfuegbareMinistries(ALLE, z.dauerhaft), zufall, ALLE)) { extra.schoepfung++; M = aktiveMinistries(z); } };
  feuerZuruecksetzen();
  function quests() {
    questPruefen(z);
    for (let i = 0; i < 3; i++) if (questFertig(z, i)) { const r = seg('quests', () => questTruheOeffnen(z, i, zufall)); if (r) zaehle(r.karten); xp('questTruhe'); questPruefen(z); }
  }
  function epischeAbgebbarSim() {
    const ids = Object.entries(z.dauerhaft.mitarbeiter).filter(([id, m]) => SELTEN_VON[id] === 'episch' && Math.floor(m.anzahl || 0) >= 1).map(([id]) => id);
    return ids[0] || null;
  }
  function nebenbei() {
    const jetzt = BASIS + t * 1000;
    zeitSegenPruefen(z, jetzt);
    const korb = seg('korb', () => korbAbholen(z, jetzt, zufall)); if (korb) { zaehle(korb.karten); xp('korb'); questZaehlen(z, 'truhen'); questZaehlen(z, 'kollekte'); }
    if (seg('karren', () => karrenEinsammeln(z, jetzt, zufall)) > 0) questZaehlen(z, 'karren');
    for (const c of ZEIT_SEGEN_CHARAKTERE) {
      if (c.zeitSegen) seg(c.id, () => zeitSegenAbholen(z, c, jetzt));
      else if (c.zeitKarten) zaehle(zeitKartenAbholen(z, c, jetzt, zufall));
      else if (c.zeitSpenden) zeitSpendenAbholen(z, c, jetzt, M);
    }
    // ab 0.57.0: Karten leveln kostet Segen → erst leveln, dann mit dem Rest Truhen kaufen, danach nochmal leveln
    const leveln = () => {
      let weiter = true;
      while (weiter) {
        weiter = false;
        for (const m of ALLE) if (seg('kartenlevel', () => S.karteAufsteigen(z, m))) { weiter = true; xp('karteVerbessert'); questZaehlen(z, 'ministryLevel'); }
        for (const c of CHARAKTERE) if (seg('kartenlevel', () => S.mitarbeiterAufsteigen(z, c.id))) { weiter = true; xp('karteVerbessert'); questZaehlen(z, 'charakterLevel'); }
      }
    };
    if (profi) { // Gold vor dem Leveln (sonst ist keine Epische übrig), dann Silber; Eisen nie
      let epi;
      while (kannTruheKaufen(z, GOLD) && (epi = epischeAbgebbarSim())) { zaehle(seg('truhen', () => truheKaufen(z, GOLD, zufall, null, epi)).karten); extra.gold++; xp('truhe'); questZaehlen(z, 'truhen'); }
    }
    leveln();
    if (profi) while (kannTruheKaufen(z, SILBER)) { zaehle(seg('truhen', () => truheKaufen(z, SILBER, zufall)).karten); extra.silber++; xp('truhe'); questZaehlen(z, 'truhen'); }
    while (!profi && kannTruheKaufen(z, EISEN)) { zaehle(seg('truhen', () => truheKaufen(z, EISEN, zufall)).karten); xp('truhe'); questZaehlen(z, 'truhen'); }
    leveln();
    quests();
    for (const e of ALLE_ERFOLGE) seg('erfolge', () => erfolgEinsammeln(z, e.id));
    const manna = seg('mose', () => mannaEinsammeln(z, jetzt, zufall)); if (manna?.karten) zaehle(manna.karten);
    const reise = seg('paulus', () => paulusAbholen(z, jetzt, zufall)); if (reise) zaehle(reise.karten);
    paulusLosschicken(z, jetzt);
    ruthAbholen(z, jetzt);
  }
  // ab 1.41.0: „ICH BIN“ (nur mit MIT=ichbin)
  let alleDreiTag = null;
  function ichbinSim(jetzt) {
    const phase = ichbinPhase(z);
    if (phase === 'aus' || phase === 'verborgen') return;
    alleDreiTag ??= t / 86400;
    if (phase === 'finale') ichbinFinaleZaehlen(z, { siege: ICHBIN.finale.siege });
    if (phase === 'bereit') { ichbinVereinen(z, jetzt); extra.ichbinTag = t / 86400; extra.ichbinTageWeg = t / 86400 - alleDreiTag; extra.ichbinPrestige = laeufe.length; }
    if (ichbinWirkung(z, jetzt).phase === 'bereit' && t - start >= ICHBIN_NACH * 3600 && ichbinStarten(z, jetzt)) {
      extra.ichbinEinsatz = (extra.ichbinEinsatz || 0) + 1;
      trefferErtrag(z, M, ICHBIN_TIPPS * ICHBIN.wirkung.tippSek);
    }
  }
  // Pfarrer: kommt er während einer Sitzung, wird er angetippt (Annahme Claude: aktive Spieler verpassen ihn nicht).
  function pfarrer() {
    const jetzt = BASIS + t * 1000;
    if (pfarrerFaellig(z, jetzt)) { pfarrerLosgehen(z, jetzt); if (seg('pfarrer', () => pfarrerAntippen(z, jetzt + 20000)) > 0) questZaehlen(z, 'pfarrer'); }
  }
  function kaufen() {
    for (let r = 0; r < 60; r++) {
      let best = null;
      for (const m of M) {
        if (S.kannAutomatisieren(z, m)) S.automatisieren(z, m);
        const l = z.lauf.ministries[m.id];
        const ps = (st) => S.ertrag(z, m, st) / S.dauer(z, m);
        if (l.stufe === 0) { const c = m.freischaltKosten, w = c / ps(1); if (!best || w < best.w) best = { w, c, f: () => S.bauen(z, m) }; continue; }
        const c = preis(m, l.stufe, 1), w = c / (ps(l.stufe + 1) - ps(l.stufe));
        if (!best || w < best.w) best = { w, c, f: () => { const k = seg('stufen', () => S.stufenKaufen(z, m, 1, zufall)); karten += k.karten; questZaehlen(z, 'stufen', k.gekauft); if (k.boni > 0) xp('bonus', k.boni); } };
      }
      if (best && best.c <= z.lauf.spenden) { best.f(); kaeufe++; luecke = 0; } else break;
      if (S.kannPrestige(z)) return true;
    }
    return false;
  }
  const pass = passFuer(AKTUELLER_PASS);
  const kartenTage = {}; // ab 1.8.0 (Balancing-Prüfung): Kartenlevel nach Tag
  for (let tag = 0; tag < 2000 && laeufe.length < ANZAHL; tag++) {
    if (tag <= pass.dauerTage) passTage.push(passFortschritt(pass, z.dauerhaft.paesse[pass.id]).stufe);
    if (KARTEN_TAGE.includes(tag)) kartenTage[tag] = kartenStandSim(z.dauerhaft);
    if (profi && tag > 0 && tag % 7 === 0) { // Wochen-Extras aus Event-/Koop-Ranglisten
      const liste = []; for (let i = 0; i < PROFI_EPISCH; i++) { const id = epischeKarte(z, zufall); if (id) liste.push({ art: 'charakter', id }); }
      zaehle(kartenGeben(z, liste));
      for (let i = 0; i < PROFI_SILBER; i++) zaehle(truheGeschenkt(z, 'silber', zufall)?.karten);
    }
    if (tag === 0) erschaffen();
    for (const [beginn, dauer] of plan) {
      const ziel = tag * 86400 + beginn;
      if (ziel > t) { S.nachholen(z, M, 1, 1 + (ziel - t) * 1000); t = ziel; }
      nebenbei();
      for (let s = 0; s < dauer && laeufe.length < ANZAHL; s += 0.5) {
        const jetzt = BASIS + t * 1000;
        if (MIT_TEMPO && tempoStarten(z, jetzt)) questZaehlen(z, 'tempo');
        if (profi) {
          if (jesusWunder(z, M, jetzt)) { extra.wunder++; ichbinZaehlen(z, 'wunder'); }
          ichbinSim(jetzt);
          if (geistStatus(z, jetzt).phase === 'bereit' && (feuerZuruecksetzen(), pfingstfeuerStarten(z, M, jetzt, zufall))) { extra.feuer++; extra.treffer = (extra.treffer || 0) + feuerKette(z, M, jetzt, zufall); }
        }
        rueckenwindStarten(z, jetzt);
        S.zeitVergeht(z, M, 0.5, (MIT_TEMPO ? tempoFaktor(z, jetzt) : 1) * rueckenwindFaktor(z, jetzt) + ichbinTempoPlus(z, jetzt)); t += 0.5; aktiv += 0.5; luecke += 0.5; maxLuecke = Math.max(maxLuecke, luecke);
        for (const m of M) { const b = S.einsammeln(z, m); if (b > 0 && !z.lauf.ministries[m.id].automatisch) ruthSammeln(z, b, BASIS + t * 1000); }
        if (s % 60 === 0 && s > 0) questZaehlen(z, 'voegel');
        if (s % 30 === 0) { quests(); pfarrer(); }
        if (kaufen()) {
          const mitSchoepfung = schoepfungAktiv(z) && z.lauf.ministries[z.lauf.schoepfung].stufe > 0;
          zaehle(seg('prestige', () => S.prestige(z, ALLE, zufall)).karten); xp('prestige');
          if (mitSchoepfung) ichbinZaehlen(z, 'prestiges');
          if (S.auswahlOffen(z)) waehlen(); // 0.35.0: Spieler nimmt „Empfohlen“
          if (DECK) console.log(`Lauf ${seed} ${((t - start) / 3600).toFixed(1)}`); laeufe.push({ sek: t - start, karten, takt: aktiv / Math.max(1, kaeufe), maxLuecke });
          start = t; karten = 0; kaeufe = 0; aktiv = 0; luecke = 0; maxLuecke = 0; M = aktiveMinistries(z);
          feuerZuruecksetzen(); erschaffen();
          questSichern(z, zufall);
          nebenbei();
        }
      }
      if (laeufe.length >= ANZAHL) break;
    }
  }
  while (passTage.length <= pass.dauerTage) passTage.push(passFortschritt(pass, z.dauerhaft.paesse[pass.id]).stufe);
  kartenTage.ende = kartenStandSim(z.dauerhaft);
  return { laeufe, passTage, quellen, segenEin, segenAus, tage: t / 86400, karten: z.dauerhaft, kartenTage, extra };
}

const zeit = (s) => s < 3600 ? `${Math.round(s / 60)} min` : s < 86400 ? `${(s / 3600).toFixed(1)} h` : `${(s / 86400).toFixed(1)} Tage`;
const viel = Array.from({ length: 16 }, (_, h) => [(7 + h) * 3600, 600]);
const mittel = [8, 11, 13, 16, 19, 22].map((h) => [h * 3600, 300]); // ab 1.25.2: 6 × 5 min, nur mit NUR=profi-mittel
const wenig = [[8 * 3600, 300], [13 * 3600, 300], [20 * 3600, 300]];
const pass = passFuer(AKTUELLER_PASS);
const bloecke = [[1, 1], [2, 5], [6, 10], [11, 20], [21, 30], [31, 45], [46, 60], [61, 80], [81, 100], [101, 150]].filter(([a]) => a <= ANZAHL);
console.log(`Hochzahl ${REGELN.kostenStaerkeHochzahl}, ${ANZAHL} Prestiges, ${DURCHGAENGE} Durchgänge`);
for (const [name, plan, profi] of [['viel', viel], ['wenig', wenig], ['profi', viel, true], ['profi-mittel', mittel, true]].filter(([n]) => (NUR ? NUR.split(',').includes(n) : n !== 'profi-mittel'))) {
  const ergebnisse = Array.from({ length: DURCHGAENGE }, (_, i) => spielen(plan, i + 1 + Number(process.env.SEED || 0), profi));
  const alle = ergebnisse.map((e) => e.laeufe);
  console.log(name + (profi ? ` (+${PROFI_EPISCH} Epische, +${PROFI_SILBER} Silbertruhen je Woche; Gold/Silber statt Eisen; Jesus/Jahwe/Geist)` : ''));
  for (const [von, bis] of bloecke) {
    const w = alle.flatMap((l) => l.slice(von - 1, bis)); if (!w.length) continue;
    const takt = w.reduce((a, x) => a + x.takt, 0) / w.length, luecke = w.reduce((a, x) => a + x.maxLuecke, 0) / w.length;
    const sek = w.map((x) => x.sek).sort((a, b) => a - b);
    const mittel = sek.reduce((a, b) => a + b, 0) / sek.length;
    const k = Math.round(w.reduce((a, x) => a + x.karten, 0) / w.length);
    console.log(`  Prestige ${String(von).padStart(3)}–${String(bis).padEnd(3)}  Ø ${zeit(mittel).padEnd(9)} (10–90 %: ${zeit(sek[Math.floor(sek.length * 0.1)])} bis ${zeit(sek[Math.floor(sek.length * 0.9)])}), Ø ${k} Karten, Takt ${Math.round(takt)} s/Kauf, längste Lücke ${zeit(luecke)}`);
  }
  const tage = alle.map((l) => l.reduce((a, x) => a + x.sek, 0) / 86400);
  console.log(`  ${ANZAHL} Prestiges in Ø ${(tage.reduce((a, b) => a + b) / tage.length).toFixed(0)} Tagen`);
  const passTag = (tg) => (ergebnisse.reduce((a, e) => a + e.passTage[tg], 0) / ergebnisse.length).toFixed(1);
  const q = {}; for (const e of ergebnisse) for (const [k, v] of Object.entries(e.quellen)) q[k] = (q[k] || 0) + v / ergebnisse.length / pass.dauerTage;
  const proTag = (feld) => { const o = {}; for (const e of ergebnisse) for (const [k, v] of Object.entries(e[feld])) o[k] = (o[k] || 0) + v / e.tage / ergebnisse.length; return o; };
  const zeile = (o) => Object.entries(o).sort((a, b) => b[1] - a[1]).map(([k, v]) => `${k} ${v >= 10 ? Math.round(v) : v.toFixed(1)}`).join(' | ');
  const ein = proTag('segenEin'), aus = proTag('segenAus');
  const summe = (o) => Math.round(Object.values(o).reduce((a, b) => a + b, 0));
  console.log(`  Segen pro Tag: ${summe(ein)} verdient (${zeile(ein)})`);
  console.log(`  Segen pro Tag: ${summe(aus)} ausgegeben (${zeile(aus)}) – gekauft wird: ${EISEN.id}`);
  console.log(`  Pass-XP pro Tag: ${Object.entries(q).map(([k, v]) => `${k} ${Math.round(v)}`).join(' | ')}`);
  console.log(`  Pass-Stufe nach Tag: ${[1, 3, 5, 7, 10, 12, 14].map((tg) => `${tg}: ${passTag(tg)}`).join(' | ')}`);
  const J = JSON_AUS[name] = { bloecke: {}, tage: 0, segenEin: summe(ein), segenAus: summe(aus), passTag: {}, karten: {} };
  J.tage = tage.reduce((a, b) => a + b) / tage.length;
  for (const tg of [7, 10, 12, 14]) J.passTag[tg] = Number(passTag(tg));
  for (const [von, bis] of bloecke) { const w = alle.flatMap((l) => l.slice(von - 1, bis)); if (w.length) J.bloecke[`${von}-${bis}`] = w.reduce((a, x) => a + x.sek, 0) / w.length / 3600; }
  const kt = (tg) => { const st = ergebnisse.map((e) => e.kartenTage[tg]).filter(Boolean); if (!st.length) return null;
    const m = (f) => (st.reduce((a, x) => a + x[f], 0) / st.length);
    const je = {}; for (const x of st) for (const [k, v] of Object.entries(x.je)) je[k] = (je[k] || 0) + v / st.length;
    J.karten[tg] = { ministry: m('mMittel'), charakter: m('cMittel'), episch: je.episch || 0, legendaer: je.legendaer || 0 };
    return `${tg === 'ende' ? 'Ende' : 'Tag ' + tg}: Ministry Ø Lv. ${m('mMittel').toFixed(1)} (max ${m('mMax').toFixed(0)}, ${m('mAnz').toFixed(0)} frei), Charaktere Ø Lv. ${m('cMittel').toFixed(1)} (max ${m('cMax').toFixed(0)}, ${m('cAnz').toFixed(0)} Stück: ${Object.entries(je).map(([k, v]) => `${k} ${v.toFixed(1)}`).join(', ')})`; };
  for (const tg of [...KARTEN_TAGE, 'ende']) { const z = kt(tg); if (z) console.log(`  Karten ${z}`); }
  if (profi) { const x = {}; for (const e of ergebnisse) for (const [k, v] of Object.entries(e.extra)) x[k] = (x[k] || 0) + v / ergebnisse.length;
    console.log(`  Profi gesamt: ${Object.entries(x).map(([k, v]) => `${k} ${Math.round(v)}`).join(' | ')}`); }
}
if (process.env.SIM_JSON) { const fs = await import('node:fs'); fs.writeFileSync(process.env.SIM_JSON, JSON.stringify(JSON_AUS, null, 1)); }
