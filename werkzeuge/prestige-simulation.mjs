// Balancing über viele Prestiges (ab 0.19.0): wie lange dauert jeder Durchlauf, wenn die Karten mitwachsen?
// Spielt mit der echten Spiellogik: Karten aus Prestige, Boni, Kollekten-Korb, Truhen (Eisentruhe, sobald 30 Segen da sind),
// Daniel/Abraham, Segen aus Karren/David, Spenden von Timotheus, Level-up sofort, Kosten pro Platz nach der Kartenstärke
// (REGELN.kostenStaerkeHochzahl). Kaufen wie in simulation.mjs (immer das Lohnendste). Ohne Tempo-Knopf.
// Annahmen Claude: Viel-Spieler 16 Sitzungen à 10 min (7–22 Uhr), Wenig-Spieler 3 × 5 min; abgeholt wird bei jeder Sitzung.
// Ab 0.23.1: Quests (3 gleichzeitig, Quest-Truhe sofort geöffnet), Pass-XP (echte Logik, Belohnungen werden NICHT abgeholt
// = vorsichtig) und Takt: Ø aktive Sekunden pro Kauf + längste aktive Lücke ohne Kauf je Durchlauf.
// Aufruf: npm run sim:prestige            (40 Prestiges, 3 Durchgänge mit unterschiedlichem Kartenglück)
//         npm run sim:prestige -- 80 5    (80 Prestiges, 5 Durchgänge)
//         npm run sim:prestige -- 60 3 0.85   (andere Hochzahl ausprobieren)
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

const [ANZAHL = 40, DURCHGAENGE = 3, HOCHZAHL] = process.argv.slice(2).map(Number);
if (HOCHZAHL) REGELN.kostenStaerkeHochzahl = HOCHZAHL;

function rng(seed) { return () => { seed |= 0; seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
const CHARAKTERE = [...MITARBEITER, ...BESONDERE];
const EISEN = TRUHEN.find((t) => t.id === 'eisen');

function spielen(plan, seed) {
  const zufall = rng(seed);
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
  const xp = (q, n = 1) => { quellen[q] = (quellen[q] || 0) + passXp(z, q, n, BASIS + t * 1000); };
  passSichern(z, BASIS);
  questSichern(z, zufall);
  function quests() {
    questPruefen(z);
    for (let i = 0; i < 3; i++) if (questFertig(z, i)) { const r = questTruheOeffnen(z, i, zufall); if (r) zaehle(r.karten); xp('questTruhe'); questPruefen(z); }
  }
  function nebenbei() {
    const jetzt = BASIS + t * 1000;
    zeitSegenPruefen(z, jetzt);
    const korb = korbAbholen(z, jetzt, zufall); if (korb) { zaehle(korb.karten); xp('korb'); questZaehlen(z, 'truhen'); }
    if (karrenEinsammeln(z, jetzt, zufall) > 0) questZaehlen(z, 'karren');
    for (const c of ZEIT_SEGEN_CHARAKTERE) {
      if (c.zeitSegen) zeitSegenAbholen(z, c, jetzt);
      else if (c.zeitKarten) zaehle(zeitKartenAbholen(z, c, jetzt, zufall));
      else if (c.zeitSpenden) zeitSpendenAbholen(z, c, jetzt, M);
    }
    while (kannTruheKaufen(z, EISEN)) { zaehle(truheKaufen(z, EISEN, zufall).karten); xp('truhe'); questZaehlen(z, 'truhen'); }
    let weiter = true;
    while (weiter) {
      weiter = false;
      for (const m of ALLE) if (S.karteAufsteigen(z, m)) { weiter = true; xp('karteVerbessert'); questZaehlen(z, 'ministryLevel'); }
      for (const c of CHARAKTERE) if (S.mitarbeiterAufsteigen(z, c.id)) { weiter = true; xp('karteVerbessert'); questZaehlen(z, 'charakterLevel'); }
    }
    quests();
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
        if (!best || w < best.w) best = { w, c, f: () => { const k = S.stufenKaufen(z, m, 1, zufall); karten += k.karten; questZaehlen(z, 'stufen', k.gekauft); if (k.boni > 0) xp('bonus', k.boni); } };
      }
      if (best && best.c <= z.lauf.spenden) { best.f(); kaeufe++; luecke = 0; } else break;
      if (S.kannPrestige(z)) return true;
    }
    return false;
  }
  const pass = passFuer(AKTUELLER_PASS);
  for (let tag = 0; tag < 2000 && laeufe.length < ANZAHL; tag++) {
    if (tag <= pass.dauerTage) passTage.push(passFortschritt(pass, z.dauerhaft.paesse[pass.id]).stufe);
    for (const [beginn, dauer] of plan) {
      const ziel = tag * 86400 + beginn;
      if (ziel > t) { S.nachholen(z, M, 1, 1 + (ziel - t) * 1000); t = ziel; }
      nebenbei();
      for (let s = 0; s < dauer && laeufe.length < ANZAHL; s += 0.5) {
        S.zeitVergeht(z, M, 0.5); t += 0.5; aktiv += 0.5; luecke += 0.5; maxLuecke = Math.max(maxLuecke, luecke);
        for (const m of M) S.einsammeln(z, m);
        if (s % 30 === 0) quests();
        if (kaufen()) {
          zaehle(S.prestige(z, ALLE, zufall).karten); xp('prestige');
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
  return { laeufe, passTage, quellen };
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
  console.log(`  Pass-XP pro Tag: ${Object.entries(q).map(([k, v]) => `${k} ${Math.round(v)}`).join(' | ')}`);
  console.log(`  Pass-Stufe nach Tag: ${[1, 3, 5, 7, 10, 12, 14].map((tg) => `${tg}: ${passTag(tg)}`).join(' | ')}`);
}
