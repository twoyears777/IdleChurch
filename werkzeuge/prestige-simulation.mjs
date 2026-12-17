// Balancing über viele Prestiges (ab 0.19.0): wie lange dauert jeder Durchlauf, wenn die Karten mitwachsen?
// Spielt mit der echten Spiellogik: Karten aus Prestige, Boni, Kollekten-Korb, Truhen (Eisentruhe, sobald 30 Segen da sind),
// Daniel/Abraham, Segen aus Karren/David, Spenden von Timotheus, Level-up sofort, Kosten pro Platz nach der Kartenstärke
// (REGELN.kostenStaerkeHochzahl). Kaufen wie in simulation.mjs (immer das Lohnendste). Tempo-Knopf ab 0.73.0 (siehe unten).
// Annahmen Claude: Viel-Spieler 16 Sitzungen à 10 min (7–22 Uhr), Wenig-Spieler 3 × 5 min; abgeholt wird bei jeder Sitzung.
// Ab 0.23.1: Quests (3 gleichzeitig, Quest-Truhe sofort geöffnet), Pass-XP (echte Logik, Belohnungen werden NICHT abgeholt
// = vorsichtig) und Takt: Ø aktive Sekunden pro Kauf + längste aktive Lücke ohne Kauf je Durchlauf.
// Ab 0.33.0 (Balancing-Chat, Auftrag Lukas): Segen-Haushalt je Quelle/Tag. Neu gespielt werden Pfarrer (wird in jeder Sitzung
// angetippt, sobald er kommt), Erfolge, Mose (Manna), Paulus (Reise sofort wieder starten) und Ruth (Vorrat abholen), soweit
// der Spieler die Karten hat. Nicht gespielt: Karten-Shop, Trades, Event. 4. Angabe = Truhe, die gekauft wird (eisen/silber …).
// Ab 0.73.0 (Balancing-Chat, Go Lukas 09.12.2026): Quests wie im echten Spiel. Die vier Quest-Arten aus 0.68.0 (Pfarrer, Vögel,
// Tempo, Kollekten-Korb) wurden nie gezählt → sie blieben liegen und blockierten alle drei Quest-Plätze (Sim: 3 Quest-Truhen
// pro Tag, live ca. 16 pro Spielstunde). Jetzt: Korb und Pfarrer zählen, der Spieler tippt ca. 1 Vogel pro Minute an
// (Annahme Claude; es kommen ca. 70 pro Stunde) und drückt den Tempo-Knopf, sobald er bereit ist (echte Wirkung ×3).
// OHNE_TEMPO=1 npm run sim:prestige rechnet ohne Tempo-Knopf (dann bleibt die Tempo-Quest liegen, wie vor 0.73.0).
// Aufruf: npm run sim:prestige            (40 Prestiges, 3 Durchgänge mit unterschiedlichem Kartenglück)
//         npm run sim:prestige -- 80 5    (80 Prestiges, 5 Durchgänge)
//         npm run sim:prestige -- 60 3 0.85   (andere Hochzahl ausprobieren)
//         npm run sim:prestige -- 40 3 0 silber   (0 = Hochzahl aus regeln.js; Silbertruhen statt Eisentruhen kaufen)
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

const MIT_TEMPO = process.env.OHNE_TEMPO !== '1';

const [ANZAHL = 40, DURCHGAENGE = 3, HOCHZAHL] = process.argv.slice(2, 5).map(Number);
const TRUHE_ID = process.argv[5] || 'eisen';
if (HOCHZAHL) REGELN.kostenStaerkeHochzahl = HOCHZAHL;
// CHARAKTER_HOCHZAHL=0.5 npm run sim:prestige probiert eine andere Dämpfung der Charaktere in den Platzkosten (ab 1.5.1).
if (process.env.CHARAKTER_HOCHZAHL) REGELN.kostenCharakterHochzahl = Number(process.env.CHARAKTER_HOCHZAHL);
if (process.env.KARTEN_LEVEL) REGELN.kostenKartenLevelProLevel = Number(process.env.KARTEN_LEVEL); // ab 1.6.0: KARTEN_LEVEL=0.03 = Stufen +3 % je Karten-Level
if (process.env.ERSTER_LAUF) REGELN.ersterLaufKostenFaktor = Number(process.env.ERSTER_LAUF); // zum Ausprobieren: ERSTER_LAUF=0.1 npm run sim:prestige

function rng(seed) { return () => { seed |= 0; seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
const CHARAKTERE = [...MITARBEITER, ...BESONDERE];
const EISEN = TRUHEN.find((t) => t.id === TRUHE_ID) || TRUHEN.find((t) => t.id === 'eisen'); // die Truhe, die gekauft wird

// ab 1.7.0 (Balancing-Prüfung, Vorschlag Claude): Kartenlevel im Blick – Ø/höchstes Level der Ministry-Karten (freigeschaltet)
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

function spielen(plan, seed) {
  const zufall = rng(seed);
  Math.random = zufall; // ab 0.60.0: auch Spielcode ohne zufall-Parameter (z. B. plaetze.js) nutzt den Startwert → Läufe wiederholbar
  const d = neuDauerhaft(ALLE);
  const z = { lauf: neuerLauf(verfuegbareMinistries(ALLE, d)), dauerhaft: d };
  ergaenzen(z.lauf, z.dauerhaft, ALLE);
  startMitarbeiter(z.lauf, z.dauerhaft);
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
  function quests() {
    questPruefen(z);
    for (let i = 0; i < 3; i++) if (questFertig(z, i)) { const r = seg('quests', () => questTruheOeffnen(z, i, zufall)); if (r) zaehle(r.karten); xp('questTruhe'); questPruefen(z); }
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
    leveln();
    while (kannTruheKaufen(z, EISEN)) { zaehle(seg('truhen', () => truheKaufen(z, EISEN, zufall)).karten); xp('truhe'); questZaehlen(z, 'truhen'); }
    leveln();
    quests();
    for (const e of ALLE_ERFOLGE) seg('erfolge', () => erfolgEinsammeln(z, e.id));
    const manna = seg('mose', () => mannaEinsammeln(z, jetzt, zufall)); if (manna?.karten) zaehle(manna.karten);
    const reise = seg('paulus', () => paulusAbholen(z, jetzt, zufall)); if (reise) zaehle(reise.karten);
    paulusLosschicken(z, jetzt);
    ruthAbholen(z, jetzt);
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
  const kartenTage = {}; // ab 1.7.0 (Balancing-Prüfung): Kartenlevel nach Tag
  for (let tag = 0; tag < 2000 && laeufe.length < ANZAHL; tag++) {
    if (tag <= pass.dauerTage) passTage.push(passFortschritt(pass, z.dauerhaft.paesse[pass.id]).stufe);
    if (KARTEN_TAGE.includes(tag)) kartenTage[tag] = kartenStandSim(z.dauerhaft);
    for (const [beginn, dauer] of plan) {
      const ziel = tag * 86400 + beginn;
      if (ziel > t) { S.nachholen(z, M, 1, 1 + (ziel - t) * 1000); t = ziel; }
      nebenbei();
      for (let s = 0; s < dauer && laeufe.length < ANZAHL; s += 0.5) {
        const jetzt = BASIS + t * 1000;
        if (MIT_TEMPO && tempoStarten(z, jetzt)) questZaehlen(z, 'tempo');
        S.zeitVergeht(z, M, 0.5, MIT_TEMPO ? tempoFaktor(z, jetzt) : 1); t += 0.5; aktiv += 0.5; luecke += 0.5; maxLuecke = Math.max(maxLuecke, luecke);
        for (const m of M) { const b = S.einsammeln(z, m); if (b > 0 && !z.lauf.ministries[m.id].automatisch) ruthSammeln(z, b, BASIS + t * 1000); }
        if (s % 60 === 0 && s > 0) questZaehlen(z, 'voegel');
        if (s % 30 === 0) { quests(); pfarrer(); }
        if (kaufen()) {
          zaehle(seg('prestige', () => S.prestige(z, ALLE, zufall)).karten); xp('prestige');
          if (S.auswahlOffen(z)) S.auswahlBestaetigen(z, ALLE, S.auswahlEmpfehlung(z, ALLE)); // 0.35.0: Spieler nimmt „Empfohlen“
          laeufe.push({ sek: t - start, karten, takt: aktiv / Math.max(1, kaeufe), maxLuecke });
          start = t; karten = 0; kaeufe = 0; aktiv = 0; luecke = 0; maxLuecke = 0; M = aktiveMinistries(z);
          questSichern(z, zufall);
          nebenbei();
        }
      }
      if (laeufe.length >= ANZAHL) break;
    }
  }
  while (passTage.length <= pass.dauerTage) passTage.push(passFortschritt(pass, z.dauerhaft.paesse[pass.id]).stufe);
  kartenTage.ende = kartenStandSim(z.dauerhaft);
  return { laeufe, passTage, quellen, segenEin, segenAus, tage: t / 86400, karten: z.dauerhaft, kartenTage };
}

const zeit = (s) => s < 3600 ? `${Math.round(s / 60)} min` : s < 86400 ? `${(s / 3600).toFixed(1)} h` : `${(s / 86400).toFixed(1)} Tage`;
const viel = Array.from({ length: 16 }, (_, h) => [(7 + h) * 3600, 600]);
const wenig = [[8 * 3600, 300], [13 * 3600, 300], [20 * 3600, 300]];
const pass = passFuer(AKTUELLER_PASS);
const bloecke = [[1, 1], [2, 5], [6, 10], [11, 20], [21, 30], [31, 45], [46, 60], [61, 80], [81, 100], [101, 150]].filter(([a]) => a <= ANZAHL);
console.log(`Hochzahl ${REGELN.kostenStaerkeHochzahl}, ${ANZAHL} Prestiges, ${DURCHGAENGE} Durchgänge`);
for (const [name, plan] of [['viel', viel], ['wenig', wenig]]) {
  const ergebnisse = Array.from({ length: DURCHGAENGE }, (_, i) => spielen(plan, i + 1));
  const alle = ergebnisse.map((e) => e.laeufe);
  console.log(name);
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
  const kt = (tg) => { const st = ergebnisse.map((e) => e.kartenTage[tg]).filter(Boolean); if (!st.length) return null;
    const m = (f) => (st.reduce((a, x) => a + x[f], 0) / st.length);
    const je = {}; for (const x of st) for (const [k, v] of Object.entries(x.je)) je[k] = (je[k] || 0) + v / st.length;
    return `${tg === 'ende' ? 'Ende' : 'Tag ' + tg}: Ministry Ø Lv. ${m('mMittel').toFixed(1)} (max ${m('mMax').toFixed(0)}, ${m('mAnz').toFixed(0)} frei), Charaktere Ø Lv. ${m('cMittel').toFixed(1)} (max ${m('cMax').toFixed(0)}, ${m('cAnz').toFixed(0)} Stück: ${Object.entries(je).map(([k, v]) => `${k} ${v.toFixed(1)}`).join(', ')})`; };
  for (const tg of [...KARTEN_TAGE, 'ende']) { const z = kt(tg); if (z) console.log(`  Karten ${z}`); }
}
