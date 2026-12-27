// ARCHITEKTUR: Match-Spiel in der Wüste (ab 1.26.0, Wunsch Lukas 26.12.2026) – eigener Modus wie die Koop-Kirche:
// js/start.js lädt diese Datei statt js/main.js, solange localStorage idlechurch_modus = 'match' ist und der Schalter 'match' an ist.
// Das Hauptspiel ist dabei nicht geladen (Speicher auf dem iPhone); der Spielstand der Kirche wird hier weder gelesen noch geschrieben.
// Testversion: du gegen Bots, eine Karte, zwei Figuren, keine Belohnung. Regeln: js/logik/match.js, Werte: js/inhalte/match.js.
import { TEXTE } from './inhalte/texte.js';
import { MATCH } from './inhalte/match.js';
import { REGELN } from './inhalte/regeln.js';
import { ASSETS } from '../design/assets.js';
import { MATCH_BILD, MATCH_BEDIENUNG } from '../design/match.js';
import { matchNeu, matchSchritt, matchBot, matchBotKoennen, matchBesetzung, richtungVon, sturmRadius, finale, LEER } from './logik/match.js';
import { matchStandLesen, matchStandSchreiben, matchRundeZaehlen, matchRundeLaeuft, matchAbbruchZaehlen } from './logik/matchstand.js';
import { matchBildEinrichten } from './ansicht/match.js';
import {
  matchBuehneBauen, matchBuehneMessen, matchHudStart, matchHudZeigen, matchAnsage, matchHinweis, matchStartZeigen, matchEndeZeigen, matchPauseZeigen, matchMenueZu, spezialMitte,
} from './ansicht/matchmenue.js';
import { steuerungEinrichten, winkelGlaetten } from './system/matchsteuerung.js';
import { bildSchleife } from './system/schleife.js';
import { fehlerMelden, tabMelden } from './ansicht/meldung.js';
import { tabWache } from './system/tabs.js';
import { updatesEinrichten, aktuelleVersion } from './system/update.js';
import { absturzEinrichten } from './system/absturz.js';
import { nutzungLaden } from './logik/nutzung.js';
import { bildschirmEinrichten } from './system/bildschirm.js';
import { kompatibilitaetEinrichten } from './ansicht/kompat.js';
import { klangEinrichten, spielen } from './system/klang.js';
import { vergessen } from './logik/ablage.js';

const MODUS = 'idlechurch_modus';
const BILDER = ['fels0', 'fels1', 'busch0', 'busch1', 'palme', 'zelt', 'saeule', 'manna', 'sturm0', 'sturm1', 'hering', 'boden'];
const NETZE = ['mose', 'paulus', 'welle']; // 3D-Modelle
const HILFE_RUNDEN = 2; // so viele Runden lang stehen die Bedien-Hinweise am Anfang da
const T = TEXTE.match;
const ebene = document.getElementById('ebene');
kompatibilitaetEinrichten();
klangEinrichten();
globalThis.__idlechurchGestartet = true;
document.documentElement.dataset.match = 'an';
document.title = T.titel;

const buehne = matchBuehneBauen(document.body);
const ruhig = matchMedia('(prefers-reduced-motion: reduce)').matches;
let lage = matchBuehneMessen(buehne);
let stand = matchStandLesen();
if (stand.offen) { stand = matchAbbruchZaehlen(stand); matchStandSchreiben(stand); } // letztes Mal mitten in der Runde gegangen
let malen = null; // Zeichner, sobald die Bilder da sind
let runde = null; // { z, alt, koennen, rest, schluss, gezeigt, pause, anlauf, zeit, namen, … }
let schuss = null; // Tippen/Zielen, das noch auf den nächsten freien Angriff wartet
let beendet = false;
let zielWinkel = null; // geglättete Richtung des rechten Daumens, solange er zieht

function zurKirche() {
  if (beendet) return;
  beendet = true;
  vergessen(MODUS);
  malen?.aufraeumen();
  location.reload();
}
tabWache(() => { beendet = true; runde = null; tabMelden(ebene, () => location.reload()); });

const laden = (name) => new Promise((ok, fehler) => {
  const b = new Image();
  b.onload = () => ok([name, b]);
  b.onerror = () => fehler(new Error('Bild fehlt: ' + name));
  b.src = ASSETS.match(name);
});
const netzLaden = async (name) => {
  const antwort = await fetch(ASSETS.matchNetz(name));
  if (!antwort.ok) throw new Error('Modell fehlt: ' + name);
  return [name, await antwort.arrayBuffer()];
};

const steuerung = steuerungEinrichten(buehne.wurzel, {
  gedreht: () => lage.gedreht,
  spezialMitte: () => spezialMitte(buehne),
  spezialBereit: () => !!runde && runde.z.p[0].spezial >= MATCH.spezial.treffer,
  beiSchuss: (s) => { if (runde && !runde.pause && !runde.anlauf) schuss = { ...s, ziel: s.tippen ? 0 : zielRichtung(s.dx, s.dy, 0), bis: performance.now() + MATCH_BEDIENUNG.merkenMs }; },
  beiTaste: () => (runde?.pause ? weiterspielen() : pausieren()),
});
const richtung = (dx, dy) => richtungVon(dx, dy / MATCH_BILD.schraeg); // Daumen auf dem Bildschirm → Richtung auf dem Boden
// Beim Zielen zittert jeder Daumen etwas: Angezeigt und geschossen wird mit der geglätteten Richtung, sonst flöge es anders, als man es sieht
function zielRichtung(dx, dy, dt) { zielWinkel = winkelGlaetten(zielWinkel, Math.atan2(dy / MATCH_BILD.schraeg, dx), dt); return richtungVon(Math.cos(zielWinkel), Math.sin(zielWinkel)); }

// ---------- Menüs ----------
function startZeigen(gewechselt = false) {
  runde = null;
  matchStartZeigen(buehne, { figur: stand.figur, stand, figuren: Object.keys(MATCH.figuren), bots: MATCH.figurenAnzahl - 1, gewechselt }, {
    los: () => { spielen('tipp'); rundeStarten(); },
    waehlen: (id) => { spielen('tipp'); stand = { ...stand, figur: id }; matchStandSchreiben(stand); startZeigen(true); },
    kirche: zurKirche,
  });
}
function pausieren() {
  if (!runde || runde.pause || runde.gezeigt) return;
  runde.pause = true; steuerung.leeren(); schuss = null;
  matchPauseZeigen(buehne, { weiter: weiterspielen, kirche: zurKirche });
}
// Nach der Pause erst 3, 2, 1: So liegen die Daumen wieder, bevor es weitergeht
function weiterspielen() {
  if (!runde?.pause) return;
  spielen('tipp'); matchMenueZu(buehne); steuerung.leeren();
  runde.pause = false; runde.anlauf = 3 * MATCH_BILD.dauer.anlaufMs;
}
buehne.pause.addEventListener('click', pausieren);

// ---------- Runde ----------
function rundeStarten() {
  const z = matchNeu(Date.now() & 0x7fffffff, matchBesetzung(stand.figur));
  const namen = [...T.bots]; // jede Runde andere Bot-Namen
  for (let i = namen.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [namen[i], namen[j]] = [namen[j], namen[i]]; }
  runde = { z, alt: merkenStand(z), koennen: matchBotKoennen(z, stand.koennen), rest: 0, schluss: 0, gezeigt: false, pause: false, anlauf: 0, zeit: 0, bereit: false, sturm: false, finale: false, riese: false, ruhe: -1, namen: [T.du, ...namen] };
  steuerung.leeren(); schuss = null;
  malen.neu(z);
  matchHudStart(buehne, stand.figur);
}
const merkenStand = (z) => ({ p: z.p.map((p) => ({ x: p.x, y: p.y })), g: new Map(z.g.map((g) => [g.id, { x: g.x, y: g.y }])) });

function eingabe(z) {
  const p = z.p[0], l = steuerung.stand.lauf, e = { ...LEER };
  if (l) {
    const weit = Math.sqrt(l.dx * l.dx + l.dy * l.dy);
    if (weit > MATCH_BEDIENUNG.ruhe) { e.lauf = Math.min(7, Math.max(2, Math.round(weit / MATCH_BEDIENUNG.voll * 7))); e.richtung = richtung(l.dx, l.dy); }
  }
  if (schuss && performance.now() > schuss.bis) schuss = null;
  if (schuss && z.t >= MATCH.ruheSek * MATCH.takt) { // kurz gemerkt, damit ein Tippen in der Pause zwischen zwei Angriffen nicht verloren geht
    const art = schuss.tippen ? 2 : 1, { ziel } = schuss;
    if (schuss.spezial) { if (p.spezial >= MATCH.spezial.treffer) { e.spezial = art; e.ziel = ziel; } schuss = null; } else if (p.vorrat > 0 && !p.pause) { e.feuer = art; e.ziel = ziel; schuss = null; }
  }
  return e;
}

function toene(z) {
  if (runde.gezeigt) return; // Ende-Menü ist da: Die anderen spielen dahinter still zu Ende
  for (const e of z.ereignisse) {
    malen.ereignis(e);
    if (e.art === 'schuss' && e.i === 0) spielen(e.figur === 'mose' ? 'matchWelle' : 'matchHering');
    else if (e.art === 'treffer' && (e.i === 0 || e.von === 0)) spielen(e.i === 0 ? 'matchGetroffen' : 'matchTreffer');
    else if (e.art === 'manna' && e.i === 0) spielen('matchManna');
    else if (e.art === 'spezial' && e.i === 0) spielen('matchSpezial');
    else if (e.art === 'ko') {
      spielen('matchKo'); const wer = runde.namen[e.i], von = runde.namen[e.von];
      if (e.i === 0) matchAnsage('gefahr', e.von < 0 ? T.koDuSturm : T.koDu(von), 'sturm'); else if (!z.ende) matchAnsage('ko', e.von === 0 ? T.koVonDir(wer) : e.von < 0 ? T.koSturm(wer) : T.ko(von, wer));
    }
  }
}

function ansagen(z) {
  const sek = z.t / MATCH.takt, p = z.p[0], neuling = stand.runden < HILFE_RUNDEN + 3;
  const ruhe = Math.ceil(MATCH.ruheSek - sek);
  if (sek < MATCH.ruheSek) { if (ruhe !== runde.ruhe) { runde.ruhe = ruhe; matchAnsage('ruhe', T.ruhe(ruhe), 'ruhe', 1200); } } else if (runde.ruhe) {
    runde.ruhe = 0; matchAnsage('sturm', T.kampf, 'kampf', 900); spielen('matchLos');
    stand = matchRundeLaeuft(stand); matchStandSchreiben(stand); // ab jetzt zählt die Runde, auch wenn man mittendrin geht
  }
  if (!runde.sturm && sek >= MATCH.sturm.abSek) { runde.sturm = true; matchAnsage('sturm', T.sturm, 'sturm'); }
  if (p.platz) return;
  if (!runde.finale && finale(z)) runde.finale = z.t + MATCH.takt; // eine Sekunde später: erst steht da, wer gerade erledigt wurde
  if (runde.finale > 0 && z.t >= runde.finale) { runde.finale = -1; matchAnsage('sturm', T.finale, 'kampf', 1600); spielen('matchLos'); }
  if (p.imSturm && sturmRadius(z) > 1) matchAnsage('gefahr', T.imSturm, 'sturm', 400);
  if (neuling && !p.manna && z.t < p.schutz) matchAnsage('gefahr', T.ohneManna, 'sturm', 900);
  if (neuling && !runde.riese && p.manna > MATCH.manna.faulAb) { runde.riese = true; matchAnsage('hinweis', T.zuViel); }
  const bereit = p.spezial >= MATCH.spezial.treffer;
  if (bereit && !runde.bereit) { spielen('matchBereit'); if (neuling) matchAnsage('hinweis', T.spezialBereit); }
  runde.bereit = bereit;
}

function rundeWeiter(dt) {
  const { z } = runde;
  if (!z.ende) {
    runde.rest = Math.min(runde.rest + dt * MATCH.takt, 4); // nach einem Hänger höchstens vier Schritte nachholen
    while (runde.rest >= 1 && !z.ende) {
      runde.rest--;
      runde.alt = merkenStand(z);
      matchSchritt(z, z.p.map((_, i) => (i ? matchBot(z, i, runde.koennen[i]) : eingabe(z))));
      toene(z);
    }
    ansagen(z);
    if (z.ende) runde.rest = 1;
  }
  const ich = z.p[0];
  if (ich.platz && !runde.gezeigt) {
    if (!runde.schluss) { runde.schluss = MATCH_BILD.dauer.endeNachMs / 1000; if (ich.platz === 1) { malen.konfetti(); spielen('matchSieg'); } steuerung.leeren(); }
    runde.schluss -= dt;
    if (runde.schluss <= 0) {
      runde.gezeigt = true;
      stand = matchRundeZaehlen(stand, ich.platz); matchStandSchreiben(stand);
      matchEndeZeigen(buehne, { platz: ich.platz, von: z.p.length, ko: ich.ko, manna: ich.meist, sek: runde.dabei, stand }, {
        nochmal: () => { spielen('tipp'); rundeStarten(); }, waehlen: () => { spielen('tipp'); startZeigen(true); }, kirche: zurKirche,
      });
    }
  } else if (!ich.platz) runde.dabei = Math.round(z.t / MATCH.takt);
}

let letzte = performance.now();
function schritt(jetzt) {
  const dt = Math.max(0, Math.min((jetzt - letzte) / 1000, 0.1));
  letzte = jetzt;
  if (!runde || !malen || document.hidden || beendet) return;
  if (runde.anlauf) {
    const zahl = Math.ceil(runde.anlauf / MATCH_BILD.dauer.anlaufMs);
    matchAnsage('zahl', String(zahl), 'kampf', 200);
    runde.anlauf = Math.max(0, runde.anlauf - dt * 1000);
  } else if (!runde.pause) rundeWeiter(dt);
  if (!runde) return;
  const laeuft = !runde.pause && !runde.anlauf;
  if (laeuft) runde.zeit += dt;
  const s = steuerung.stand.ziel, z = runde.z;
  const ziel = s && s.zieht && Math.sqrt(s.dx * s.dx + s.dy * s.dy) > MATCH_BEDIENUNG.zielenAb ? { richtung: zielRichtung(s.dx, s.dy, dt), spezial: s.spezial } : null;
  if (!ziel) zielWinkel = null;
  malen.zeichnen(z, runde.alt, Math.min(1, runde.rest), laeuft ? dt : 0, runde.zeit, ziel, T.du);
  if (!runde.gezeigt) matchHudZeigen(buehne, z, steuerung.stand, stand.runden < HILFE_RUNDEN && z.t < MATCH.ruheSek * MATCH.takt && !z.p[0].platz, malen.unterKnopf);
}

// ---------- Drumherum ----------
function messen() {
  const vorher = lage;
  lage = matchBuehneMessen(buehne);
  malen?.messen(lage.breite, lage.hoehe);
  if (lage.gedreht !== vorher.gedreht) { steuerung.leeren(); pausieren(); } // Handy gedreht: kurz anhalten statt blind weiterzulaufen
  else if (Math.abs(lage.breite - vorher.breite) + Math.abs(lage.hoehe - vorher.hoehe) > 80) steuerung.leeren();
}
window.addEventListener('resize', messen);
window.addEventListener('orientationchange', () => setTimeout(messen, 250));
document.addEventListener('visibilitychange', () => { letzte = performance.now(); if (document.hidden) pausieren(); });
const aktionen = {};
const absturz = absturzEinrichten({ aktionen, version: aktuelleVersion, ansicht: () => (runde ? 'match:runde' : 'match'), darf: () => nutzungLaden().an });
bildschirmEinrichten();
updatesEinrichten(() => {}, () => !runde);

function bilderHolen() {
  matchHinweis(buehne, T.laedt, null);
  // Fehlt nur die Schrift, wird trotzdem gespielt
  Promise.all([Promise.all(BILDER.map(laden)), Promise.all(NETZE.map(netzLaden)), Promise.resolve(document.fonts?.load?.('20px "Lilita One"')).catch(() => null)]).then(([bilder, netze]) => {
    if (beendet) return;
    malen = matchBildEinrichten(buehne.leinwand, Object.fromEntries(bilder), Object.fromEntries(netze), ruhig, () => pausieren());
    messen(); startZeigen();
    bildSchleife(schritt, { melden: (f) => absturz.melden(f, 'match'), hinweisAb: REGELN.fehlerHinweisAbBildern, beiHaenger: () => fehlerMelden(ebene, zurKirche), beiFehler: (jetzt) => { letzte = jetzt; } });
  }).catch((fehler) => { console.error(fehler); matchHinweis(buehne, T.fehlt, zurKirche, () => { spielen('tipp'); bilderHolen(); }); });
}
bilderHolen();
