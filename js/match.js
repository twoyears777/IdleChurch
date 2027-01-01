// ARCHITEKTUR: Match-Spiel in der Wüste (ab 1.26.0, Wunsch Lukas 26.12.2026) – eigener Modus wie die Koop-Kirche:
// js/start.js lädt diese Datei statt js/main.js, solange localStorage idlechurch_modus = 'match' ist und der Schalter 'match' an ist.
// Das Hauptspiel ist dabei nicht geladen (Speicher auf dem iPhone); der Spielstand der Kirche wird hier weder gelesen noch geschrieben.
// Du gegen Bots, eine Karte, vier Figuren, keine Belohnung. Regeln: js/logik/match.js, Werte: js/inhalte/match.js.
// Mit Freunden: js/matchfreunde.js (Raum) und js/logik/matchgast.js (liefert dieselbe Runde, nur gerechnet vom Server). Hier heißt das runde.gast.
import { TEXTE } from './inhalte/texte.js';
import { MATCH } from './inhalte/match.js';
import { REGELN } from './inhalte/regeln.js';
import { ASSETS } from '../design/assets.js';
import { MATCH_BILD, MATCH_BEDIENUNG } from '../design/match.js';
import { matchNeu, matchSchritt, matchBot, matchBotKoennen, matchBesetzung, richtungVon, sturmRadius, finale, voraus, LEER } from './logik/match.js';
import { freundeEinrichten } from './matchfreunde.js';
import { kontoLaden } from './logik/konto.js';
import { matchStandLesen, matchStandSchreiben, matchRundeZaehlen, matchRundeLaeuft, matchAbbruchZaehlen, nameSauber } from './logik/matchstand.js';
import { finalePostMelden } from './logik/finalepost.js'; // ab 1.41.0
import { matchBildEinrichten } from './ansicht/match.js';
import {
  matchBuehneBauen, matchBuehneMessen, matchHudStart, matchHudZeigen, matchWackeln, matchAnsage, matchHinweis, matchStartZeigen, matchEndeZeigen, matchPauseZeigen, matchMenueZu, matchNetzZeigen, matchBeendenBei, spezialMitte,
} from './ansicht/matchmenue.js';
import { zurueckTasteEinrichten } from './system/zuruecktaste.js';
import { adresseSetzen, adresseWieder } from './system/matchnetz.js';
import { rundeMelden, matchDatenAn } from './system/matchmeldung.js';
import { rundenKennung } from './logik/matchmeldung.js';
import { steuerungEinrichten, winkelGlaetten } from './system/matchsteuerung.js';
import { bildSchleife } from './system/schleife.js';
import { tempoWaechter } from './logik/matchtempo.js';
import { fehlerMelden, tabMelden } from './ansicht/meldung.js';
import { tabWache } from './system/tabs.js';
import { startBeobachten, startGelungen } from './system/startwache.js';
import { updatesEinrichten, aktuelleVersion } from './system/update.js';
import { absturzEinrichten } from './system/absturz.js';
import { nutzungLaden } from './logik/nutzung.js';
import { bildschirmEinrichten } from './system/bildschirm.js';
import { kompatibilitaetEinrichten } from './ansicht/kompat.js';
import { klangEinrichten, spielen } from './system/klang.js';
import { SOUNDS } from '../design/klang.js';
import { vergessen, merken, gemerkt } from './logik/ablage.js';

const MODUS = 'idlechurch_modus';
const BILDER = ['fels0', 'fels1', 'busch0', 'busch1', 'halme0', 'halme1', 'mauer0', 'mauer1', 'mauer2', 'turm0', 'turm1', 'turm2', 'truemmer0', 'truemmer1', 'palme', 'zelt', 'saeule', 'manna', 'sturm0', 'sturm1', 'hering', 'krug', 'brunnen', 'boden'];
const NETZE = [...Object.keys(MATCH.figuren), 'welle']; // 3D-Modelle
const HILFE_RUNDEN = 2; // so viele Runden lang stehen die Bedien-Hinweise am Anfang da
const T = TEXTE.match;
const allein = 'allein' in document.documentElement.dataset; // eigene Testseite (server/match): ohne Kirche, ohne Meldungen an die Datenbank, ohne Update-Prüfung
const ebene = document.getElementById('ebene');
kompatibilitaetEinrichten();
const klang = klangEinrichten({ sounds: Object.keys(SOUNDS).filter((n) => n === 'tipp' || n.startsWith('match')) }); // nur die eigenen Klänge laden: Mehr hat die Gästeseite nicht
globalThis.__idlechurchGestartet = true;
document.documentElement.dataset.match = 'an';
document.title = T.titel;

const buehne = matchBuehneBauen(document.body, { an: klang.tonAn, umschalten: () => klang.tonUmschalten('matchTreffer') });
const ruhig = matchMedia('(prefers-reduced-motion: reduce)').matches;
let lage = matchBuehneMessen(buehne);
let stand = matchStandLesen();
if (stand.offen) { stand = matchAbbruchZaehlen(stand); matchStandSchreiben(stand); } // letztes Mal mitten in der Runde gegangen
if (!stand.name && !allein) stand = { ...stand, name: nameSauber(kontoLaden()?.benutzername) }; // mit Freunden heißt du wie dein Konto, änderbar
let malen = null; // Zeichner, sobald die Bilder da sind
let runde = null; // { z, alt, koennen, rest, schluss, gezeigt, pause, anlauf, zeit, namen, … }
let wartend = []; // getippte Schüsse, die noch auf die kurze Pause zwischen zwei Angriffen warten: { spezial, tippen, ziel, weit }
let beendet = false;
let zielWinkel = null; // geglättete Richtung des rechten Daumens, solange er zieht

function zurKirche() {
  if (beendet) return;
  beendet = true;
  vergessen(MODUS); startGelungen(); adresseSetzen(null);
  malen?.aufraeumen();
  location.reload();
}
tabWache(() => {
  beendet = true; runde = null; if (!allein) { tabMelden(ebene, () => location.reload()); return; }
  freunde.auflegen(); matchHinweis(buehne, T.freunde.zu.ersetzt, () => location.reload(), null, T.freunde.neuLaden); // Link ein zweites Mal angetippt: Der neue Tab bekommt deinen Platz
});

const LADEN_MS = { ausweg: 4000, schluss: 25000 }; // so lange lädt es, bis ein Knopf zurück zur Kirche dasteht, und bis wir aufgeben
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
  beiSchuss: schussNehmen,
  beiTaste: () => zurueckGehen(),
});
const richtung = (dx, dy) => richtungVon(dx, dy / MATCH_BILD.schraeg); // Daumen auf dem Bildschirm → Richtung auf dem Boden
// Beim Zielen zittert jeder Daumen etwas: Angezeigt und geschossen wird mit der geglätteten Richtung, sonst flöge es anders, als man es sieht
function zielRichtung(dx, dy, dt) { zielWinkel = winkelGlaetten(zielWinkel, Math.atan2(dy / MATCH_BILD.schraeg, dx), dt); return richtungVon(Math.cos(zielWinkel), Math.sin(zielWinkel)); }
const zielWeite = (dx, dy) => Math.min(15, Math.max(1, Math.round((Math.sqrt(dx * dx + dy * dy) - MATCH_BEDIENUNG.zielenAb) / (MATCH_BEDIENUNG.radius - MATCH_BEDIENUNG.zielenAb) * 15))); // wer im Bogen wirft: weiter gezogen = weiter geworfen, 1…15

// Loslassen = schießen. Jedes Tippen zählt, solange ein Schuss da ist: Kommt es in der kurzen Pause nach einem Angriff, fliegt er direkt danach. Sonst wackelt der Knopf.
function schussNehmen(s) {
  const p = runde?.z.p[0];
  if (!p || (runde.pause && !runde.gast) || p.platz || runde.z.ende) return;
  const gleich = p.vorrat < MATCH.angriffe && (MATCH.ladenSek - p.laden / MATCH.takt) * 1000 < MATCH_BEDIENUNG.merkenMs; // der nächste ist so gut wie geladen
  const geht = !runde.anlauf && (s.spezial ? p.spezial >= MATCH.spezial.treffer : p.vorrat + (gleich ? 1 : 0) > schuesseWarten());
  if (geht) wartend.push({ spezial: s.spezial, tippen: s.tippen, ziel: s.tippen ? 0 : zielRichtung(s.dx, s.dy, 0), weit: s.tippen ? 0 : zielWeite(s.dx, s.dy) }); else matchWackeln(buehne, s.spezial);
}
const schuesseWarten = () => wartend.filter((s) => !s.spezial).length;

// ---------- Menüs ----------
function startZeigen(gewechselt = false) {
  runde = null;
  matchStartZeigen(buehne, { figur: stand.figur, stand, figuren: Object.keys(MATCH.figuren), bots: MATCH.figurenAnzahl - 1, gewechselt, daten: matchDatenAn(), rueckweg: freunde.rueckweg }, {
    los: () => { spielen('tipp'); rundeStarten(); },
    waehlen: (id) => { spielen('tipp'); stand = { ...stand, figur: id }; matchStandSchreiben(stand); startZeigen(true); },
    kirche: zurKirche, freunde: freunde.start, rueckweg: freunde.zurueckInRaum,
  });
}
function pausieren() {
  if (!runde || runde.pause || runde.gezeigt) return;
  if (runde.gast) { runde.pause = true; steuerung.leeren(); wartend = []; freunde.pause(() => { if (runde) runde.pause = false; }); return; } // mit Freunden hält nichts an, es ist nur das Menü offen
  runde.pause = true; steuerung.leeren(); wartend = [];
  matchPauseZeigen(buehne, { weiter: weiterspielen, kirche: zurKirche });
}
// Am Anfang und nach der Pause erst 3, 2, 1: So liegen die Daumen schon, bevor es losgeht
function weiterspielen() {
  if (!runde?.pause || runde.gast) return;
  spielen('tipp'); matchMenueZu(buehne); steuerung.leeren(); document.activeElement?.blur?.(); // sonst löst die Leertaste den Pause-Knopf noch einmal aus
  runde.pause = false; runde.anlauf = 3 * MATCH_BILD.dauer.anlaufMs;
}
// Zurück-Taste und Esc (ab 1.29.0): schließt, was offen ist, mitten in der Runde kommt die Pause. → false = hier ist nichts zu schließen
function zurueckGehen() {
  const zu = buehne.ebene.querySelector('[data-hilfezu]') || buehne.ebene.querySelector('[data-weiter], [data-zurueck]');
  if (zu) zu.click(); else if (runde && !runde.gezeigt) pausieren(); else return false;
  return true;
}
zurueckTasteEinrichten(() => {
  if (beendet) return false;
  if (zurueckGehen() || buehne.ebene.querySelector('[data-verlassen], [data-anders]')) return true; // aus dem Raum geht es nur mit dem Knopf
  if (runde) { startZeigen(); return true; } // Ergebnis gegen Bots
  if (allein) adresseWieder(); else zurKirche(); // sonst stünde nach „Verlassen“ und Zurück der alte Raum wieder in der Adresse
  return false;
});
buehne.pause.addEventListener('click', pausieren);
buehne.pause.addEventListener('pointerup', (e) => { if (e.pointerType === 'touch') pausieren(); }); // liegt der andere Daumen noch auf dem Laufkreis, kommt vom Handy kein „click“

// ---------- Runde ----------
function rundeStarten() {
  const z = matchNeu(Date.now() & 0x7fffffff, matchBesetzung(stand.figur));
  const namen = [...T.bots]; // jede Runde andere Bot-Namen
  for (let i = namen.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [namen[i], namen[j]] = [namen[j], namen[i]]; }
  rundeAnfangen({ z, koennen: matchBotKoennen(z, stand.koennen), anlauf: 3 * MATCH_BILD.dauer.anlaufMs, namen: [T.du, ...namen] });
}
function rundeAnfangen(was) {
  runde = { gast: null, alt: merkenStand(was.z), rest: 0, schluss: 0, gezeigt: false, pause: false, zeit: 0, bereit: false, los: false, sturm: false, finale: false, vor: null, schau: 0, ...was };
  steuerung.leeren(); wartend = []; grafikWeg = 0; grafikHinweis = false;
  malen.neu(was.z); schaerfeStellen(tempo.neueRunde());
  matchHudStart(buehne, was.z.p[0].art);
}
const freunde = freundeEinrichten({
  buehne, stand: () => stand, aendern: (teil) => { stand = { ...stand, ...teil }; matchStandSchreiben(stand); }, zurueck: () => startZeigen(),
  rundeBeginnen: (gast, namen) => { document.activeElement?.blur?.(); const sek = gast.tick / MATCH.takt; rundeAnfangen({ z: gast.z, gast, anlauf: 1, namen, los: sek > 2, sturm: sek > MATCH.sturm.abSek + 2 }); }, rundeWeg: () => { runde = null; },
});
matchBeendenBei(buehne, freunde.beenden);
const merkenStand = (z) => ({ p: z.p.map((p) => ({ x: p.x, y: p.y, verdeckt: p.verdeckt })), g: new Map(z.g.map((g) => [g.id, { x: g.x, y: g.y }])) });

function laufEingabe() {
  const l = steuerung.stand.lauf, e = { ...LEER };
  if (l) {
    const weit = Math.sqrt(l.dx * l.dx + l.dy * l.dy);
    if (weit > MATCH_BEDIENUNG.ruhe) { e.lauf = Math.min(7, Math.max(2, Math.round(weit / MATCH_BEDIENUNG.voll * 7))); e.richtung = richtung(l.dx, l.dy); }
  }
  return e;
}
function eingabe(z) {
  const p = z.p[0], e = laufEingabe();
  const fest = p.haft > z.t && MATCH.figuren[p.art].spezial === 'griff'; // festgehalten kann Jakob nicht springen: Der Sprung kommt, sobald er frei ist
  const s = (!fest && wartend.find((w) => w.spezial)) || (p.vorrat > 0 && !p.pause ? wartend.find((w) => !w.spezial) : null);
  if (s) { wartend.splice(wartend.indexOf(s), 1); e[s.spezial ? 'spezial' : 'feuer'] = s.tippen ? 2 : 1; e.ziel = s.ziel; e.weit = s.weit; }
  return e;
}

const SCHUSSKLANG = { mose: 'matchWelle', paulus: 'matchHering', jakob: 'matchGriff', isaak: 'matchKrug' };
const nah = (z, e) => { const p = z.p[0]; return (e.x - p.x) * (e.x - p.x) + (e.y - p.y) * (e.y - p.y) < 49; };
function toene(z) {
  if (runde.gezeigt) return; // Ende-Menü ist da: Die anderen spielen dahinter still zu Ende
  for (const e of z.ereignisse) {
    malen.ereignis(e);
    if (e.art === 'schuss' && e.i === 0) spielen(SCHUSSKLANG[e.figur]);
    else if (e.art === 'landet' && nah(z, e)) spielen('matchPlatsch');
    else if (e.art === 'griff' && (e.i === 0 || e.von === 0)) { spielen('matchGepackt'); if (e.i === 0) matchAnsage('gefahr', T.gepackt, 'sturm', 900); }
    else if (e.art === 'treffer' && (e.i === 0 || e.von === 0)) spielen(e.i === 0 ? 'matchGetroffen' : 'matchTreffer');
    else if (e.art === 'weht' && e.i === 0) spielen('matchGetroffen');
    else if (e.art === 'manna' && e.i === 0) spielen('matchManna');
    else if (e.art === 'spezial' && e.i === 0) spielen('matchSpezial');
    else if (e.art === 'posaune') {
      const faellt = e.n >= MATCH.posaunen.anzahl; spielen(faellt ? 'matchMauerfall' : 'matchPosaune');
      if (faellt) matchAnsage('sturm', T.mauerfall, 'kampf', 1700); else if (e.n === 1 && gespielt() < HILFE_RUNDEN + 3) matchAnsage('hinweis', T.posaunen, 'posaune', 2400);
    }
    else if (e.art === 'ko') {
      if (e.i === 0) runde.von = e.von;
      spielen('matchKo'); const wer = runde.namen[e.i], von = runde.namen[e.von];
      if (e.i === 0) { if (z.p[0].platz > 1) matchAnsage('gefahr', e.von < 0 ? T.koDuSturm : T.koDu(von), 'sturm'); } else if (!z.ende) matchAnsage('ko', e.von === 0 ? T.koVonDir(wer) : e.von < 0 ? T.koSturm(wer) : T.ko(von, wer));
    }
  }
}

// Wer mit wem gespielt hat (ab 1.28.0): Runde gegen Bots beim „Los!“ und am Ende melden. Bleibt das Ende aus, war es ein Abbruch
function alleinMelden(fertig = false) {
  const { z } = runde; runde.kennung = runde.kennung || rundenKennung();
  rundeMelden({ kennung: runde.kennung, art: 'bots', plaetze: z.p.map((p, i) => (i ? { bot: i, figur: p.art } : { name: stand.name, figur: p.art })) }, fertig ? { sek: z.t / MATCH.takt, plaetze: z.p } : null);
}
const gespielt = () => stand.runden + stand.online;
function ansagen(z) {
  const sek = z.t / MATCH.takt, p = z.p[0], neuling = gespielt() < HILFE_RUNDEN + 3;
  if (!runde.los) {
    runde.los = true; matchAnsage('sturm', T.kampf, 'kampf', 900); spielen('matchLos');
    stand = runde.gast ? { ...stand, online: stand.online + 1 } : matchRundeLaeuft(stand); matchStandSchreiben(stand); // ab jetzt zählt die Runde, auch wenn man mittendrin geht
    if (!runde.gast) alleinMelden(); // mit Freunden meldet js/matchfreunde.js
  }
  if (!runde.sturm && sek >= MATCH.sturm.abSek) { runde.sturm = true; matchAnsage('sturm', T.sturm, 'sturm'); }
  if (p.platz) return;
  if (!runde.finale && finale(z)) runde.finale = z.t + MATCH.takt; // eine Sekunde später: erst steht da, wer gerade erledigt wurde
  if (runde.finale > 0 && z.t >= runde.finale) { runde.finale = -1; matchAnsage('sturm', T.finale, 'kampf', 1600); spielen('matchLos'); }
  if (p.imSturm && sturmRadius(z) > 1) matchAnsage('gefahr', T.imSturm, 'sturm', 400);
  if (neuling && p.leben === 1 && z.t < p.schutz) matchAnsage('gefahr', T.letztesLeben, 'sturm', 900);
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
    if (!runde.schluss) { // gezählt wird sofort: Wer jetzt noch schnell zur Kirche geht, behält seinen Sieg
      stand = matchRundeZaehlen(stand, ich.platz); matchStandSchreiben(stand); alleinMelden(true); runde.koGemeldet = ich.ko;
      if (ich.platz === 1) finalePostMelden({ sieg: true }); // ab 1.41.0: Finale der Rainbow-Karte
      runde.schluss = MATCH_BILD.dauer.endeNachMs / 1000; if (ich.platz === 1) { malen.konfetti(); spielen('matchSieg'); } steuerung.leeren(); wartend = [];
    }
    runde.schluss -= dt;
    if (runde.schluss <= 0) {
      runde.gezeigt = true; if (ich.ko !== runde.koGemeldet) alleinMelden(true); // sein letzter Schuss hat nach ihm noch einen erledigt
      matchEndeZeigen(buehne, { platz: ich.platz, von: z.p.length, ko: ich.ko, treffer: ich.treffer, sek: runde.dabei, stand }, {
        nochmal: () => { spielen('tipp'); rundeStarten(); }, waehlen: () => { spielen('tipp'); startZeigen(true); }, kirche: zurKirche,
      });
    }
  } else if (!ich.platz) runde.dabei = Math.round(z.t / MATCH.takt);
}

// Mit Freunden: Der Server rechnet, runde.gast macht daraus den Stand. Wer raus ist, schaut den anderen bis zum Schluss zu
function rundeOnline(dt, dtEcht) {
  const { z, gast } = runde;
  runde.rest = gast.schritt(dtEcht * 1000, eingabe, performance.now(), () => { runde.alt = merkenStand(z); }, () => {
    runde.alt.p.forEach((a, i) => { if (a.verdeckt && !z.p[i].verdeckt) { a.x = z.p[i].x; a.y = z.p[i].y; } }); // kommt aus dem Busch: steht gleich da, statt vom letzten Ort herzurutschen
    toene(z);
  });
  runde.anlauf = Math.max(0, -gast.tick) / MATCH.takt * 1000;
  if (runde.anlauf) return;
  if (!z.ende) ansagen(z);
  const ich = z.p[0];
  if (ich.platz && !runde.raus) { runde.raus = true; steuerung.leeren(); wartend = []; if (ich.platz === 1) { malen.konfetti(); spielen('matchSieg'); } }
  if (ich.platz > 1 && !z.ende && (!runde.schau || z.p[runde.schau].platz)) { // erst dem, der dich erledigt hat, dann irgendeinem, der noch lebt
    runde.schauAb = runde.schauAb || z.t + MATCH.takt; const wer = runde.von > 0 && !z.p[runde.von].platz ? runde.von : z.p.findIndex((p, i) => i && !p.platz);
    if (z.t >= runde.schauAb && wer > 0) { runde.schau = wer; runde.von = 0; }
  }
  const seit = freunde.ergebnisSeit, vorbei = z.ende || (seit !== null && performance.now() - seit > 3000);
  if (vorbei && !runde.gezeigt) {
    runde.schluss = runde.schluss || (seit === -Infinity ? dt : MATCH_BILD.dauer.endeNachMs / 1000); runde.schluss -= dt; // -Infinity: jemand hat auf „Runde beenden“ getippt
    if (runde.schluss <= 0 && seit !== null) { runde.gezeigt = true; freunde.ende(); }
  }
}

const LUECKE_SEK = 2; let letzte = performance.now(), pauseBild = 0;
const SCHAERFE = 'idlechurch_match_schaerfe', tempo = tempoWaechter({ ...MATCH_BILD.tempo, stufen: MATCH_BILD.schaerfe.length }, Number(gemerkt(SCHAERFE))); // schwache Handys zeichnen gröber statt zu ruckeln
let schaerfeGemerkt = tempo.stufe; // gilt erst, wenn der Wächter sie behält: Das kommt später als der Wechsel selbst
function schaerfeStellen(stufe) { if (stufe !== null) malen.schaerfe(stufe); if (tempo.stufe === schaerfeGemerkt) return; schaerfeGemerkt = tempo.stufe; if (schaerfeGemerkt) merken(SCHAERFE, String(schaerfeGemerkt)); else vergessen(SCHAERFE); }
// Der Grafikspeicher ist weg (iPhone im Hintergrund) und kommt nicht wieder: Allein steht die Runde, nach GRAFIK_MS gibt es „Neu laden“. Sonst liefe sie weiter, und man sähe nur Sand
const GRAFIK_MS = 3000; let grafikWeg = 0, grafikHinweis = false;
function grafikPruefen(jetzt) {
  if (!malen.verloren) {
    grafikWeg = 0; if (!grafikHinweis) return;
    grafikHinweis = false; if (runde.gezeigt) return;
    buehne.hud.hidden = false; // der Hinweis hat die Anzeige ausgeblendet
    if (runde.gast) { runde.pause = false; matchMenueZu(buehne); } else matchPauseZeigen(buehne, { weiter: weiterspielen, kirche: zurKirche });
    return;
  }
  grafikWeg = grafikWeg || jetzt; if (!runde.gast) pausieren();
  if (!grafikHinweis && !runde.gezeigt && jetzt - grafikWeg > GRAFIK_MS) { grafikHinweis = true; matchHinweis(buehne, TEXTE.fehler.text, () => location.reload(), null, TEXTE.fehler.knopf); }
}
function schritt(jetzt) {
  const dtEcht = Math.max(0, (jetzt - letzte) / 1000), dt = Math.min(dtEcht, 0.1);
  letzte = jetzt;
  if (!runde || !malen || document.hidden || beendet) return;
  grafikPruefen(jetzt); if (dtEcht > LUECKE_SEK && !runde.gast) pausieren(); // so lange stand alles still, und keiner hat „Hintergrund“ gemeldet (kommt auf dem iPhone vor)
  if (runde.gast) rundeOnline(dt, dtEcht);
  if (!runde) return;
  if (runde.anlauf && (runde.gast || !runde.pause)) {
    const zahl = Math.ceil(runde.anlauf / (runde.gast ? 1000 : MATCH_BILD.dauer.anlaufMs));
    matchAnsage('zahl', String(zahl), 'kampf', 200);
    if (!runde.gast && !runde.pause) runde.anlauf = Math.max(0, runde.anlauf - dt * 1000);
  } else if (!runde.pause && !runde.gast) rundeWeiter(dt);
  if (!runde) return;
  const laeuft = (!runde.pause || !!runde.gast) && !runde.anlauf;
  if (laeuft) { runde.zeit += dt; schaerfeStellen(tempo.bild(dtEcht * 1000)); }
  const s = steuerung.stand.ziel, z = runde.z;
  const ziel = s && s.zieht && Math.sqrt(s.dx * s.dx + s.dy * s.dy) > MATCH_BEDIENUNG.zielenAb ? { richtung: zielRichtung(s.dx, s.dy, dt), weit: zielWeite(s.dx, s.dy), spezial: s.spezial } : null;
  if (!ziel) zielWinkel = null;
  if (laeuft) runde.vor = z.p[0].platz || z.ende ? null : voraus(z, 0, laufEingabe()); // du reagierst sofort auf den Daumen, statt einen Rechenschritt (33 ms) später
  if (runde.pause && !runde.gast && jetzt < pauseBild) return; // Bild steht: viermal je Sekunde reicht (Akku)
  pauseBild = jetzt + 250;
  malen.zeichnen(z, runde.alt, Math.min(1, runde.rest), laeuft ? dt : 0, runde.zeit, ziel, runde.gast ? runde.namen : T.du, runde.vor, runde.schau);
  if (!runde.gezeigt) matchHudZeigen(buehne, z, steuerung.stand, gespielt() < HILFE_RUNDEN + (runde.gast ? 1 : 0) && z.t < MATCH_BILD.dauer.hilfeMs / 1000 * MATCH.takt && !z.p[0].platz, malen.unterKnopf, schuesseWarten(), !!runde.anlauf);
  if (runde.gast && !runde.gezeigt) matchNetzZeigen(buehne, freunde.netz, runde.schau ? T.freunde.zuschauen(runde.namen[runde.schau]) : '', !!runde.schau && !runde.pause && freunde.nurBots);
}

// ---------- Drumherum ----------
function messen() {
  const vorher = lage;
  lage = matchBuehneMessen(buehne);
  malen?.messen(lage.breite, lage.hoehe); pauseBild = 0;
  if (lage.gedreht !== vorher.gedreht) { steuerung.leeren(); if (!runde?.gast) pausieren(); } // Handy gedreht: kurz anhalten statt blind weiterzulaufen
  else if (Math.abs(lage.breite - vorher.breite) + Math.abs(lage.hoehe - vorher.hoehe) > 80) steuerung.leeren();
}
window.addEventListener('resize', messen);
window.addEventListener('orientationchange', () => setTimeout(messen, 250));
document.addEventListener('visibilitychange', () => { letzte = performance.now(); if (runde?.gast) { steuerung.leeren(); freunde.wach(); } else if (document.hidden) pausieren(); });
const aktionen = {};
const absturz = allein ? { melden() {} } : absturzEinrichten({ aktionen, version: aktuelleVersion, ansicht: () => (runde ? 'match:runde' : 'match'), darf: () => nutzungLaden().an });
bildschirmEinrichten();
if (!allein) updatesEinrichten(() => {}, () => !runde);

const menueSteht = startBeobachten(); // js/system/startwache.js
function bilderHolen() {
  matchHinweis(buehne, T.laedt, null);
  let schluss = null; const ausweg = setTimeout(() => matchHinweis(buehne, T.laedt, zurKirche), LADEN_MS.ausweg), zuLang = new Promise((_, f) => { schluss = setTimeout(() => f(new Error('Laden dauert zu lange')), LADEN_MS.schluss); });
  const fertig = () => { clearTimeout(ausweg); clearTimeout(schluss); };
  // Fehlt nur die Schrift, wird trotzdem gespielt
  Promise.race([zuLang, Promise.all([Promise.all(BILDER.map(laden)), Promise.all(NETZE.map(netzLaden)), Promise.resolve(document.fonts?.load?.('20px "Lilita One"')).catch(() => null)])]).then(([bilder, netze]) => {
    fertig();
    if (beendet) return;
    malen = matchBildEinrichten(buehne.leinwand, Object.fromEntries(bilder), Object.fromEntries(netze), ruhig, () => { if (!runde?.gast) pausieren(); });
    malen.schaerfe(tempo.stufe); messen(); if (!freunde.ausLink()) startZeigen();
    menueSteht();
    bildSchleife(schritt, { melden: (f) => absturz.melden(f, 'match'), hinweisAb: REGELN.fehlerHinweisAbBildern, beiHaenger: () => { if (runde && !runde.gast) runde.pause = true; if (allein) matchHinweis(buehne, TEXTE.fehler.text, () => location.reload(), null, TEXTE.fehler.knopf); else fehlerMelden(ebene, zurKirche); }, beiFehler: (jetzt) => { letzte = jetzt; } });
  }).catch((fehler) => { fertig(); console.error(fehler); if (String(fehler?.message).startsWith('WebGL')) matchHinweis(buehne, T.ohneGrafik, zurKirche); else matchHinweis(buehne, T.fehlt, zurKirche, () => { spielen('tipp'); bilderHolen(); }); });
}
bilderHolen();
