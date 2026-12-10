// ARCHITEKTUR: Koop-Kirche (ab 0.88.0, Wunsch Lukas) – die gemeinsame Karte zweier Spieler.
// Wird von js/start.js statt js/main.js geladen, solange localStorage idlechurch_modus = 'koop' ist (Knopf „Zur Koop-Kirche“).
// Der Stand kommt nur vom Server (werkzeuge/sql/supabase-0.88.0-koop.sql): gemeinsames Konto, Stufen, Bau-Haken.
// Kaufen und Bauen gehen an den Server, der Kontostand läuft dazwischen mit den Spenden pro Sekunde weiter.
// Abgleich alle KOOP.abgleichSek Sekunden und beim Zurückkommen. Hier wird nichts gespeichert; das Hauptspiel bleibt unberührt.
import { TEXTE } from './inhalte/texte.js';
import { KOOP } from './inhalte/koop.js';
import { REGELN } from './inhalte/regeln.js';
import { ANIMATION, SYMBOLE } from '../design/aussehen.js';
import { bildSchleife, drossel, breiteBeobachten, scrollAnteilBehalten } from './system/schleife.js';
import { zeitVergeht } from './logik/spiel.js';
import { boniBis } from './logik/formeln.js';
import { kontoLaden } from './logik/konto.js';
import { partiePruefen, koopMinistries, koopZustand, koopStandSetzen, koopSpenden, koopKaufAnzahl } from './logik/koop.js';
import { koopLesen, koopKaufen, koopBauen, koopAufgeben, koopRanglisteLesen } from './system/koop.js';
import { weltBauen, weltAktualisieren, fliegen, auszahlungFliegen } from './ansicht/welt.js';
import {
  koopRahmenBauen, koopRahmenAktualisieren, koopBauKnoepfe, koopInfoOeffnen, koopAufgebenOeffnen, koopEndeOeffnen,
  koopRanglisteOeffnen, koopFensterAktualisieren, koopFensterArt, koopSchliessen,
} from './ansicht/koop.js';
import { fehlerMelden, hinweisZeigen } from './ansicht/meldung.js';
import { updatesEinrichten } from './system/update.js';
import { bildschirmEinrichten } from './system/bildschirm.js';
import { kompatibilitaetEinrichten } from './ansicht/kompat.js';
import { klangEinrichten, spielen } from './system/klang.js';

const MODUS = 'idlechurch_modus';
const welt = document.getElementById('welt');
const inhalt = document.getElementById('welt-inhalt');
const ebene = document.getElementById('ebene');
kompatibilitaetEinrichten();
klangEinrichten();
globalThis.__idlechurchGestartet = true;
document.documentElement.dataset.koop = 'an';
const T = TEXTE.koop;
const token = kontoLaden()?.token || null;

let partie = null; // geprüfter Server-Stand
let empfangen = 0; // Gerätezeit der letzten Antwort
let zustand = null;
let ministries = [];
let ansichten = null;
let rahmen = null;
let offline = false;
let beschaeftigt = false; // Kauf/Bau unterwegs
let beendet = false;

function zurueckZumSpiel() {
  if (beendet) return;
  beendet = true;
  try { localStorage.removeItem(MODUS); } catch { /* egal */ }
  location.reload();
}
const spenden = () => koopSpenden(partie, empfangen, Date.now());
const hinweis = (text) => hinweisZeigen(ebene, SYMBOLE.koop, text, '', null);

const ranglisteDaten = { status: 'laedt', liste: [] };
const aktionen = {
  zurueck: zurueckZumSpiel,
  infoOeffnen() { koopInfoOeffnen(ebene, aktionen); },
  ranglisteOeffnen() {
    ranglisteDaten.status = 'laedt';
    koopRanglisteOeffnen(ebene, aktionen, ranglisteDaten);
    koopRanglisteLesen(token, KOOP.ranglisteAnzahl)
      .then((liste) => { ranglisteDaten.status = 'fertig'; ranglisteDaten.liste = liste; })
      .catch(() => { ranglisteDaten.status = 'fehler'; })
      .finally(() => koopFensterAktualisieren());
  },
  aufgebenOeffnen() { if (partie) koopAufgebenOeffnen(ebene, aktionen, { partner: partie.partner, sendet: false }); },
  koop(art) {
    if (art === 'schliessen') return koopSchliessen();
    if (art === 'zurueckSpiel') return zurueckZumSpiel();
    if (art === 'aufgebenJa' && partie) {
      koopAufgeben(token, partie.id).then((r) => { if (r?.ok || r?.fehler === 'status') zurueckZumSpiel(); else hinweis(T.fehlerCodes[r?.fehler] || T.fehler); })
        .catch(() => hinweis(T.fehler));
    }
  },
  kaufen(m, anzahl) {
    const i = ministries.indexOf(m);
    if (i < 0 || beschaeftigt || !partie || partie.status !== 'laufend') return;
    const stufe = partie.stufen[i];
    const n = koopKaufAnzahl(m, stufe, spenden(), anzahl);
    if (!n) return;
    beschaeftigt = true;
    koopKaufen(token, partie.id, i + 1, stufe, n).then((r) => {
      if (r?.ok) {
        spielen('kaufen');
        if (boniBis(stufe + n) > boniBis(stufe)) fliegen(ansichten, m.id, TEXTE.flug.bonus);
      } else if (r?.fehler === 'veraltet') hinweis(T.fehlerCodes.veraltet);
      antwort(r);
    }).catch(() => { offline = true; }).finally(() => { beschaeftigt = false; anzeigen(); });
  },
  bauen(m) {
    const i = ministries.indexOf(m);
    if (i < 0 || beschaeftigt || !partie || partie.status !== 'laufend') return;
    beschaeftigt = true;
    koopBauen(token, partie.id, i + 1).then((r) => {
      if (r?.gebaut) spielen('bauen');
      else if (r?.ok && partie.bauPartner[i] && !r.gebaut) hinweis(T.fehlerCodes.zu_wenig);
      antwort(r);
    }).catch(() => { offline = true; }).finally(() => { beschaeftigt = false; anzeigen(); });
  },
  // alles läuft von selbst – diese Aktionen der Welt gibt es im Koop nicht
  einsammeln() {}, automatisieren() {}, tempoStarten() {}, ministryOeffnen() {}, charakterOeffnen() {}, karrenEinsammeln() {},
  vogelEntdecken() { return { neu: false, anzahl: 0, gesamt: 0 }; },
};

// Neuer Server-Stand
function antwort(r) {
  if (!r) return;
  offline = false;
  const p = partiePruefen(r.partie);
  if (p) partieSetzen(p);
}
function partieSetzen(p) {
  if (!p || (partie && p.id !== partie.id)) return zurueckZumSpiel();
  const erstes = !partie;
  partie = p;
  empfangen = Date.now();
  if (erstes) {
    ministries = koopMinistries(p);
    zustand = koopZustand(p);
    rahmen = koopRahmenBauen(document.getElementById('kopf'), document.getElementById('leiste'), aktionen);
    ansichten = weltBauen(inhalt, welt, ministries, aktionen, weltOptionen);
    bildSchleife(schritt, {
      hinweisAb: REGELN.fehlerHinweisAbBildern,
      beiHaenger: () => fehlerMelden(ebene, () => location.reload()),
      beiFehler: (jetzt) => { letzte = jetzt; },
    });
  } else koopStandSetzen(zustand, p, spenden());
  if (p.status === 'laufend') return;
  // Partie zu Ende (Sieg oder der Partner hat aufgegeben): Hinweis, dann zurück ins Spiel (Belohnung gibt es dort)
  if (p.status === 'aufgegeben' && p.aufgegebenIch) return zurueckZumSpiel();
  if (koopFensterArt() === 'ende') return;
  const sieg = p.status === 'gewonnen';
  if (sieg) spielen('belohnung');
  koopEndeOeffnen(ebene, aktionen, {
    titel: sieg ? T.gewonnen : T.titel,
    text: sieg ? T.gewonnenLauf : p.status === 'aufgegeben' ? T.aufgegebenPartner(p.partner) : T.fehlerCodes.partie,
    knopf: T.zurueckSpiel, beiZu: zurueckZumSpiel,
  });
}

const weltOptionen = { marktplatz: false, ohneTiere: true, zentrieren: 125, karrenDa: () => false, karrenOrt: () => 0 };

// ---------- Abgleich mit dem Server ----------
let abgleichLaeuft = false;
let abgleichZuletzt = 0;
function abgleichen() {
  if (abgleichLaeuft || beendet) return;
  abgleichLaeuft = true; abgleichZuletzt = Date.now();
  koopLesen(token).then((r) => {
    if (!r || r.fehler) return zurueckZumSpiel();
    offline = false;
    const p = partiePruefen(r.partie);
    if (!p) return partie ? partieSetzen(null) : zurueckZumSpiel();
    if (!partie && p.status !== 'laufend') return zurueckZumSpiel();
    partieSetzen(p);
  }).catch(() => {
    offline = true;
    if (!partie) fehlerMelden(ebene, () => location.reload(), { ...TEXTE.fehler, text: T.fehler });
  }).finally(() => { abgleichLaeuft = false; });
}

function anzeigen() {
  if (!partie) return;
  const s = spenden();
  zustand.lauf.spenden = s;
  weltAktualisieren(ansichten, zustand, ministries);
  koopBauKnoepfe(ansichten, ministries, partie, s, beschaeftigt);
  koopRahmenAktualisieren(rahmen, partie, s, offline);
}

// ---------- Spielschleife: Ringe laufen lassen (Anzeige), Geld kommt vom Server ----------
let letzte = performance.now();
let seitFenster = 0;
const anzeigeFaellig = drossel(ANIMATION.anzeigeAbstandMs);
function schritt(jetzt) {
  const dt = Math.max(0, Math.min((jetzt - letzte) / 1000, 1));
  letzte = jetzt;
  if (partie.status === 'laufend') {
    zustand.lauf.spenden = 0;
    const { ausgezahlt } = zeitVergeht(zustand, ministries, dt);
    for (const a of ausgezahlt) auszahlungFliegen(ansichten, a.id, a.betrag, jetzt);
  }
  if (anzeigeFaellig(jetzt)) anzeigen();
  seitFenster += dt;
  if (seitFenster > 0.25) { seitFenster = 0; if (koopFensterArt()) koopFensterAktualisieren(); }
  if (Date.now() - abgleichZuletzt > KOOP.abgleichSek * 1000) abgleichen();
}

document.addEventListener('visibilitychange', () => {
  if (!document.hidden) { letzte = performance.now(); abgleichen(); }
});
bildschirmEinrichten();
updatesEinrichten(() => {}, null, () => !ebene.querySelector(':scope > :not(.fehler-meldung)'));
breiteBeobachten(() => {
  if (!partie) return;
  scrollAnteilBehalten(welt, () => { ansichten = weltBauen(inhalt, welt, ministries, aktionen, weltOptionen); anzeigen(); });
});

if (!token) zurueckZumSpiel();
else abgleichen();
