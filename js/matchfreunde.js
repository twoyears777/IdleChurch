// ARCHITEKTUR: Match-Spiel mit Freunden (ab 1.26.0, Go Lukas 27.12.2026) – Ablauf vom Knopf „Mit Freunden“ über den Raum bis zum Ergebnis. Gehört zu js/match.js, das die Runde zeichnet und bedient.
// Der Server steht in js/inhalte/matchnetz.js. Nur seine eigene Seite sagt mit <html data-match-server="">, dass es derselbe ist wie sie selbst.
import { TEXTE } from './inhalte/texte.js';
import { MATCH } from './inhalte/match.js';
import { MATCH_NETZ as N } from './inhalte/matchnetz.js';
import { gastNeu } from './logik/matchgast.js';
import { matchNetzEinrichten, adresseRaum, adresseSetzen as adresse, rueckweg } from './system/matchnetz.js';
import { freundeZeigen, tastaturZeigen, raumZeigen, freundeEndeZeigen, freundePauseZeigen } from './ansicht/matchfreunde.js';
import { rundeMelden, matchDatenAn } from './system/matchmeldung.js';
import { rundenKennung } from './logik/matchmeldung.js';
import { finalePostMelden } from './logik/finalepost.js'; // ab 1.41.0
import { ICHBIN } from './inhalte/ichbin.js';
import { matchHinweis, matchMenueZu } from './ansicht/matchmenue.js';
import { spielen } from './system/klang.js';
import { neuesteLaden } from './system/update.js';

const T = TEXTE.match, F = T.freunde, FIGUREN = Object.keys(MATCH.figuren);

// stand() / aendern(teil) = gespeicherter Stand, rundeBeginnen(gast, namen) und rundeWeg() = js/match.js, zurueck() = Startseite
export function freundeEinrichten({ buehne, stand, aendern, rundeBeginnen, rundeWeg, zurueck }) {
  const server = document.documentElement.dataset.matchServer ?? N.server;
  let lage = null, wo = null, spiel = null, ergebnis = null, status = '', kopiert = '', vorgang = 0, neuDa = false; // wo = 'raum' | 'runde' | 'ende' | null, spiel = { nr, gast, namen, plaetze, da }, neuDa = Server hat schon den neuen Stand, das Ergebnis steht noch da
  const netz = matchNetzEinrichten({
    server,
    beiStatus(s) {
      const anders = s !== status; status = s;
      if (s !== 'da') { spiel?.gast.unterbrochen(performance.now()); if (!lage && (anders || s === 'verbindet')) matchHinweis(buehne, s === 'gleich' ? F.gleich : F.verbindet, tipp(abbrechen), null, F.zurueck); }
      if (anders && lage) { if (wo === 'raum') raum(); else if (wo === 'ende') ende(); } // Knöpfe sperren, solange die Leitung weg ist
    },
    beiLage(neu) {
      const vorher = lage; lage = neu;
      if (neu.runde && (neu.runde.nr !== spiel?.nr || neu.du !== spiel.platz || ergebnis)) { // eine neue Runde oder nach einem langen Funkloch auf einem anderen Platz zurück: Sobald das erste Bild da ist, geht es los
        ergebnis = null; const nr = neu.du, gast = gastNeu(nr, neu.runde.plaetze, (b) => netz.senden(b));
        spiel = { nr: neu.runde.nr, platz: nr, gast, da: false, namen: null };
      }
      if (neu.runde) { spiel.plaetze = neu.runde.plaetze; const namen = spiel.plaetze.map((p, i) => (i === spiel.platz ? T.du : p.bot === undefined ? p.name : T.bots[p.bot % T.bots.length])), sortiert = [namen[spiel.platz], ...namen.filter((_, i) => i !== spiel.platz)]; if (spiel.namen) spiel.namen.splice(0, 4, ...sortiert); else spiel.namen = sortiert; }
      if (!neu.runde && wo === 'runde' && !ergebnis) { wo = spiel = null; rundeWeg(); } // Runde ist weg und kein Ergebnis da (Server neu gestartet): zurück in den Raum statt festzuhängen
      if (!neu.runde && wo !== 'runde' && (wo !== 'ende' || vorher?.wirt !== neu.wirt || vorher?.du !== neu.du || vorher?.wartung !== neu.wartung)) { if (wo === 'ende') ende(); else raum(); } // wer noch das Ergebnis ansieht, bleibt da
    },
    beiBild(b) {
      if (!spiel || !spiel.gast.bild(b, performance.now()) || spiel.da) return;
      spiel.da = true; wo = 'runde'; melden(); rundeBeginnen(spiel.gast, spiel.namen);
    },
    beiEnde(e) { if (spiel?.nr === e.nr && !e.abbruch && !ergebnis) { // kommt nach jedem Verbinden noch einmal
      ergebnis = { ...e, an: e.gleich ? -Infinity : performance.now() }; if (spiel.da) melden(e.plaetze); } },
    beiZu(grund) {
      const war = wo, code = adresseRaum(), name = Object.keys(N.zu).find((k) => N.zu[k] === grund) || grund;
      if (name === 'version' && ergebnis && spiel.da && wo !== 'raum') { neuDa = true; if (wo === 'ende') ende(); return; } // Update gleich nach der Runde: erst das Ergebnis, neu laden kann jeder, wenn er so weit ist (ende)
      weg(); if (war === 'runde') rundeWeg();
      if (name === 'version') { adresse(code); matchHinweis(buehne, F.zu.version, tipp(neuLaden), null, F.neuLaden); } // der Raum bleibt in der Adresse: Nach dem Neuladen geht es dort weiter
      else if (name === 'netz' && code) { adresse(code); matchHinweis(buehne, F.zu.netz, tipp(abbrechen), tipp(() => hinein(code)), F.zurueck); } else start(F.zu[name] || F.zu.ende);
    },
  });
  // Wer mit wem gespielt hat (ab 1.28.0): beim ersten Bild und mit dem Ergebnis
  const melden = (plaetze = null) => {
    // ab 1.41.0 (Finale der Rainbow-Karte): fertige Runde mit genug echten Leuten, gewinnen muss man nicht
    if (plaetze && spiel.plaetze.filter((p) => p.bot === undefined).length >= ICHBIN.finale.leute) finalePostMelden({ dritt: true });
    rundeMelden({ kennung: rundenKennung(netz.code, spiel.nr), art: 'freunde', ich: spiel.platz, plaetze: spiel.plaetze }, plaetze && { sek: spiel.gast.z.t / MATCH.takt, plaetze });
  };
  const weg = () => { lage = null; spiel = null; ergebnis = null; wo = null; neuDa = false; adresse(null); };
  const neuLaden = () => { matchHinweis(buehne, T.laedt, null); neuesteLaden(); };
  const tipp = (tun) => (...a) => { spielen('tipp'); tun(...a); };

  function start(hinweis = '') {
    if (!stand().name) { nameFragen(() => start(hinweis), zurueck); return; }
    freundeZeigen(buehne, { name: stand().name, hinweis }, { oeffnen: tipp(oeffnen), code: tipp(() => codeFragen()), umbenennen: tipp(() => nameFragen(start, start)), zurueck: tipp(zurueck) });
  }
  const nameFragen = (dann, sonst) => tastaturZeigen(buehne, { frage: 'name', text: stand().name }, { fertig: tipp((name) => { aendern({ name }); dann(); }), zurueck: tipp(() => sonst()) });
  const codeFragen = () => tastaturZeigen(buehne, { frage: 'code', text: '' }, { fertig: tipp(hinein), zurueck: tipp(() => start()) });
  async function oeffnen() {
    const dies = ++vorgang; matchHinweis(buehne, F.verbindet, tipp(abbrechen), null, F.zurueck);
    try { const code = await netz.neuerRaum(); if (dies === vorgang) hinein(code); } catch (f) { console.warn(f); if (dies === vorgang) start(F.zu[f.grund] || F.zu.netz); }
  }
  function hinein(code) { weg(); adresse(code); netz.verbinden(code, () => ({ name: stand().name, figur: stand().figur, daten: matchDatenAn() })); }
  function abbrechen() { vorgang++; netz.raus(); weg(); start(); }
  function verlassen() {
    const ich = spiel?.gast.z.p[0]; if (wo === 'runde' && !ergebnis && ich?.platz) melden(spiel.plaetze.map((_, i) => (i === spiel.platz ? ich : null))); // schon ausgeschieden: Dein Platz steht fest, auch wenn die anderen noch spielen
    netz.raus(); const war = wo; weg(); if (war === 'runde') rundeWeg(); zurueck();
  }

  function raum() {
    wo = 'raum';
    raumZeigen(buehne, { code: netz.code, lage, figuren: FIGUREN, figur: lage.sitze[lage.du]?.figur || stand().figur, plaetze: MATCH.figurenAnzahl, kopiert, verbunden: status === 'da' }, {
      teilen: tipp(teilen), waehlen: tipp((figur) => { aendern({ figur }); netz.senden({ art: 'figur', figur }); }), los: tipp(los), verlassen: tipp(verlassen),
    });
  }
  const los = () => netz.senden({ art: 'los' });
  // Der Link führt auf die Seite des Servers: Dort kann jeder mitspielen, ohne Konto. In der App tippt man den Code ein (Links öffnen auf dem iPhone nie die App)
  async function teilen() {
    const url = (server || location.origin) + '/?raum=' + netz.code;
    if (navigator.share) { try { await navigator.share({ title: T.titel, text: F.teilenText(netz.code), url }); return; } catch (f) { if (f?.name === 'AbortError') return; } }
    try { await navigator.clipboard.writeText(url); kopiert = F.kopiert; } catch { kopiert = F.teilenCode; } // geht hier beides nicht: Der Code steht daneben
    if (wo === 'raum') raum(); setTimeout(() => { kopiert = ''; if (wo === 'raum') raum(); }, 2000);
  }
  // Runde vorbei: Ergebnis. Der Raum bleibt offen, wer ihn eröffnet hat, startet die nächste
  function ende() {
    wo = 'ende';
    const reihen = spiel.plaetze.map((p, i) => ({ ...(ergebnis?.plaetze[i] || {}), name: p.bot === undefined ? p.name : T.bots[p.bot % T.bots.length], figur: p.figur, du: i === spiel.platz })).filter((r) => r.platz).sort((a, b) => a.platz - b.platz);
    freundeEndeZeigen(buehne, { reihen, startest: lage.wirt === lage.du, wirt: lage.sitze[lage.wirt]?.name || '', verbunden: status === 'da', neuDa, wartung: !!lage.wartung }, { neuladen: tipp(neuLaden), nochmal: tipp(los), raum: tipp(raum), verlassen: tipp(verlassen) });
  }

  return {
    start: tipp(() => start()),
    // Die App ging mitten im Raum zu (ab 1.29.0): Code, solange der Platz noch frei gehalten wird, sonst null
    get rueckweg() { return rueckweg(); },
    zurueckInRaum: tipp(() => { const code = rueckweg(); if (code) hinein(code); else start(F.zu.fehlt); }),
    // Nur noch Bots kämpfen: Wer raus ist, darf die Runde beenden
    get nurBots() { return wo === 'runde' && status === 'da' && !ergebnis && !!lage?.runde?.nurBots; },
    beenden: tipp(() => netz.senden({ art: 'beenden' })),
    // Über einen Link gekommen? Dann gleich in den Raum. → true, wenn ja
    ausLink() { const code = adresseRaum(); if (!code) return false; if (stand().name) hinein(code); else nameFragen(() => hinein(code), () => { adresse(null); zurueck(); }); return true; },
    ende, pause(weiter) { freundePauseZeigen(buehne, { weiter: tipp(() => { matchMenueZu(buehne); weiter(); }), verlassen: tipp(verlassen) }); },
    auflegen: () => netz.auflegen(),
    wach() { spiel?.gast.unterbrochen(performance.now()); },
    get ergebnisSeit() { return ergebnis?.an ?? null; },
    // Schild oben: '' = alles gut
    get netz() { return ergebnis ? '' : status !== 'da' || netz.still > 1000 ? F.wiederVerbinden : netz.ms > N.langsamMs ? F.langsam : ''; },
  };
}
