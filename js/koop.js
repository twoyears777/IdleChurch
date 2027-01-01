// ARCHITEKTUR: Koop-Kirche (ab 0.88.0, Wunsch Lukas) – die gemeinsame Karte zweier Spieler.
// Wird von js/start.js statt js/main.js geladen, solange localStorage idlechurch_modus = 'koop' ist (Knopf „Zur Koop-Kirche“).
// Der Stand kommt nur vom Server (werkzeuge/sql/supabase-0.88.0-koop.sql): gemeinsames Konto, Stufen, Bau-Haken.
// Kaufen und Bauen gehen an den Server, der Kontostand läuft dazwischen mit den Spenden pro Sekunde weiter.
// Abgleich alle KOOP.abgleichSek Sekunden und beim Zurückkommen. Hier wird nichts gespeichert; das Hauptspiel bleibt unberührt.
// Ab 0.91.0 (Wunsch Lukas: Latenz): Live-Verbindung (js/system/koopkanal.js) meldet jede Änderung sofort, dann nur noch alle
// KOOP.abgleichLiveSek zur Sicherheit. Käufe/Bau-Tipps erscheinen sofort (koopVorab), der Server bestätigt nacheinander im
// Hintergrund (auftraege). Dazu Online-Anzeige (Presence) und Chat (letzte 30 Nachrichten, Sprechblase).
import { TEXTE } from './inhalte/texte.js';
import { KOOP } from './inhalte/koop.js';
import { REGELN } from './inhalte/regeln.js';
import { ANIMATION, SYMBOLE } from '../design/aussehen.js';
import { bildSchleife, drossel, breiteBeobachten, scrollAnteilBehalten } from './system/schleife.js';
import { zeitVergeht } from './logik/spiel.js';
import { boniBis } from './logik/formeln.js';
import { kontoLaden } from './logik/konto.js';
import {
  partiePruefen, koopMinistries, koopZustand, koopStandSetzen, koopSpenden, koopKaufAnzahl, koopVorab, koopChatText, koopChatPruefen,
  koopBauenErlaubt, koopLaufzeit,
} from './logik/koop.js';
import {
  koopLesen, koopKaufen, koopBauen, koopAufgeben, koopRanglisteLesen, koopWocheLesen, koopChatLesen, koopSchreiben, koopChatGelesen, koopChatGelesenSetzen,
  koopBonus, koopZeitenLaden, koopZeitenSpeichern,
} from './system/koop.js';
import { zeitSegenPruefen, zeitSegenBereit, zeitSegenWert } from './logik/zeitsegen.js';
import { aktivesLevel } from './logik/charakterauswahl.js';
import { zufallsKartenAusAllen, selteneKartenAusAllen, kartenGeben } from './logik/karten.js';
import { hauptDauerhaftAendern, hauptStandRoh } from './logik/speicher.js';
import { zahl, stoppuhr } from './ansicht/format.js';
import { koopKanalStarten } from './system/koopkanal.js';
import { weltBauen, weltAktualisieren, fliegen, auszahlungFliegen } from './ansicht/welt.js';
import {
  koopRahmenBauen, koopRahmenAktualisieren, koopBauKnoepfe, koopInfoOeffnen, koopAufgebenOeffnen, koopEndeOeffnen,
  koopRanglisteOeffnen, koopFensterAktualisieren, koopFensterArt, koopSchliessen, koopChatOeffnen, koopChatFeld, koopFensterDaten, koopBlaseZeigen, koopBlaseWeg,
} from './ansicht/koop.js';
import { fehlerMelden, hinweisZeigen, tabMelden } from './ansicht/meldung.js';
import { tabWache } from './system/tabs.js'; // ab 1.5.2
import { updatesEinrichten } from './system/update.js';
import { bildschirmEinrichten } from './system/bildschirm.js';
import { hochformatHinweis } from './ansicht/hochformat.js';
import { kompatibilitaetEinrichten } from './ansicht/kompat.js';
import { klangEinrichten, spielen } from './system/klang.js';
import { vergessen } from './logik/ablage.js';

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

let server = null; // geprüfter Server-Stand
let serverEmpfangen = 0; // Gerätezeit der letzten Server-Antwort
let partie = null; // angezeigter Stand = Server-Stand + Aufträge, die noch unterwegs sind (koopVorab)
let empfangen = 0; // Gerätezeit, zu der partie.spenden galt
let auftraege = []; // [{ art: 'kauf'|'bau', i, n, nochmal }] – werden nacheinander an den Server geschickt
let unterwegs = null; // Auftrag, der gerade beim Server ist
let nachholen = false; // Abgleich, sobald alle Aufträge durch sind
let kanal = null; // Live-Verbindung (ab 0.91.0)
let partnerDa = null; // true/false, null = unbekannt (keine Live-Verbindung)
let zustand = null;
let ministries = [];
let ansichten = null;
let rahmen = null;
let offline = false;
let beendet = false;
// ab 1.5.2: Koop-Seite meldet sich wie Hauptspiel und Event bei den anderen Tabs. Öffnet danach ein neuerer Tab, hört dieser
// auf (keine Belohnung mehr in den Spielstand schreiben, den der andere Tab im Speicher hat).
let tabWeg = false;
tabWache(() => { tabWeg = true; beendet = true; kanal?.beenden(); kanal = null; tabMelden(ebene, () => location.reload()); });
// Chat (ab 0.91.0)
const chat = { status: 'fertig', nachrichten: [], unterwegs: [], meldung: '', laeuft: false, nochmal: false, gelesen: 0 };

function zurueckZumSpiel() {
  if (beendet) return;
  beendet = true;
  vergessen(MODUS);
  kanal?.beenden();
  location.reload();
}
const spenden = () => koopSpenden(partie, empfangen, Date.now());
const hinweis = (text) => hinweisZeigen(ebene, SYMBOLE.koop, text, '', null);

// ab 0.97.0: Unter-Reiter „Diese Woche | Bestzeit“ (beide erst beim Antippen geladen)
const ranglisteDaten = { art: 'woche', woche: null, bestzeit: null };
function koopListeLaden(art) {
  ranglisteDaten.art = art;
  const lesen = art === 'woche' ? koopWocheLesen : koopRanglisteLesen;
  ranglisteDaten[art] = { status: 'laedt', liste: [] };
  koopFensterAktualisieren();
  lesen(token, KOOP.ranglisteAnzahl)
    .then((r) => { ranglisteDaten[art] = art === 'woche' ? { status: 'fertig', ...r } : { status: 'fertig', liste: r }; })
    .catch(() => { ranglisteDaten[art] = { status: 'fehler', liste: [] }; })
    .finally(() => koopFensterAktualisieren());
}
const aktionen = {
  zurueck: zurueckZumSpiel,
  infoOeffnen() { koopInfoOeffnen(ebene, aktionen); },
  ranglisteOeffnen() {
    koopRanglisteOeffnen(ebene, aktionen, ranglisteDaten);
    koopListeLaden('woche');
  },
  aufgebenOeffnen() { if (partie) koopAufgebenOeffnen(ebene, aktionen, { partner: partie.partner, sendet: false }); },
  koop(art, wert) {
    if (art === 'schliessen') return koopSchliessen();
    if (art === 'liste') { // ab 0.97.0
      if (wert !== 'woche' && wert !== 'bestzeit') return;
      if (!ranglisteDaten[wert] || ranglisteDaten[wert].status === 'fehler') return koopListeLaden(wert);
      ranglisteDaten.art = wert; return koopFensterAktualisieren();
    }
    if (art === 'zurueckSpiel') return zurueckZumSpiel();
    if (art === 'senden') return chatSenden(wert);
    if (art === 'aufgebenJa' && partie) {
      koopAufgeben(token, partie.id).then((r) => { if (r?.ok || r?.fehler === 'status') zurueckZumSpiel(); else hinweis(T.fehlerCodes[r?.fehler] || T.fehler); })
        .catch(() => hinweis(T.fehler));
    }
  },
  // ab 0.91.0: sofort anzeigen, Server bestätigt im Hintergrund (senden)
  kaufen(m, anzahl) {
    const i = ministries.indexOf(m);
    if (i < 0 || !partie || partie.status !== 'laufend') return;
    const stufe = partie.stufen[i];
    const n = koopKaufAnzahl(m, stufe, spenden(), anzahl);
    if (!n) return;
    auftraege.push({ art: 'kauf', i, n });
    neuRechnen();
    spielen('kaufen');
    if (boniBis(stufe + n) > boniBis(stufe)) fliegen(ansichten, m.id, TEXTE.flug.bonus);
    anzeigen(); senden();
  },
  bauen(m) {
    const i = ministries.indexOf(m);
    if (i < 0 || !partie || partie.status !== 'laufend' || !koopBauenErlaubt(partie, i)) return;
    if (auftraege.some((a) => a.art === 'bau' && a.i === i)) return; // schon unterwegs
    auftraege.push({ art: 'bau', i });
    neuRechnen();
    if (partie.stufen[i] > 0) spielen('bauen');
    anzeigen(); senden();
  },
  chatOeffnen() {
    if (!partie) return;
    chat.meldung = '';
    koopBlaseWeg();
    koopChatOeffnen(ebene, aktionen, chatDaten());
    gelesenSetzen();
    chatLaden();
  },
  // alles läuft von selbst – diese Aktionen der Welt gibt es im Koop nicht
  einsammeln() {}, automatisieren() {}, tempoStarten() {}, ministryOeffnen() {}, charakterOeffnen() {}, karrenEinsammeln() {},
  // ab 0.91.0 (Wunsch Lukas): Charaktere auf der Koop-Karte mit eigenen Countern (koopZeiten). Segen und Karten landen im
  // Hauptspiel, Timotheus' Spenden auf dem gemeinsamen Konto. Spezial-Aktionen (Eva, Jesus, Ruth, Paulus, Mose, Isaak,
  // Jakob) gibt es im Koop nicht – die Figuren stehen da, ihr Dauer-Bonus steckt schon in den Spenden pro Sekunde.
  zeitSegenEinsammeln(ma) { bonusEinsammeln(ma, 'segen'); },
  zeitKartenEinsammeln(ma) { bonusEinsammeln(ma, 'karten'); },
  zeitSpendenEinsammeln(ma) { bonusEinsammeln(ma, 'spenden'); },
  evaAntippen() { hinweis(T.bonusNichtDa); }, jesusAntippen() { hinweis(T.bonusNichtDa); }, geistAntippen() { hinweis(T.bonusNichtDa); }, flammeAntippen() {}, ichbinAntippen() { hinweis(T.bonusNichtDa); }, ichbinFlamme() {}, ruthAntippen() { hinweis(T.bonusNichtDa); },
  paulusLosschicken() { hinweis(T.bonusNichtDa); }, paulusAbholen() {}, mannaEinsammeln() {}, dienstEinsammeln() {}, brunnenGraben() {},
  vogelEntdecken() { return { neu: false, anzahl: 0, gesamt: 0 }; },
};

// ---------- Aufträge (Kaufen/Bauen) nacheinander an den Server ----------
// Angezeigter Stand = Server-Stand + alle Aufträge, die noch nicht bestätigt sind. Passt einer nicht mehr (Partner war
// schneller, Konto reicht nicht), fällt er weg.
function neuRechnen() {
  if (!server) return;
  if (!auftraege.length) { partie = server; empfangen = serverEmpfangen; }
  else {
    const r = koopVorab(server, koopSpenden(server, serverEmpfangen, Date.now()), auftraege, ministries);
    partie = r.partie; empfangen = Date.now();
    const weg = r.weg.filter((a) => a !== unterwegs);
    if (weg.length) {
      auftraege = auftraege.filter((a) => !weg.includes(a));
      hinweis(weg.some((a) => a.nochmal) ? T.fehlerCodes.veraltet : T.fehlerCodes.zu_wenig);
    }
  }
  if (zustand) koopStandSetzen(zustand, partie, spenden());
}

function senden() {
  if (unterwegs || beendet || !server) return;
  const a = auftraege[0];
  if (!a) { if (nachholen) { nachholen = false; abgleichen(); } return; }
  unterwegs = a;
  const anfrage = a.art === 'kauf' ? koopKaufen(token, server.id, a.i + 1, server.stufen[a.i], a.n) : koopBauen(token, server.id, a.i + 1);
  anfrage.then((r) => {
    auftraege = auftraege.filter((x) => x !== a);
    if (!r) return;
    offline = false;
    // Partner hat dieselbe Stufe gerade gekauft: einmal mit dem neuen Stand nochmal versuchen (wenn das Konto noch reicht)
    if (r.fehler === 'veraltet' && a.art === 'kauf' && !a.nochmal) { a.nochmal = true; auftraege.unshift(a); }
    else if (r.fehler && r.fehler !== 'veraltet') hinweis(T.fehlerCodes[r.fehler] || T.fehler);
    const p = partiePruefen(r.partie);
    if (p) serverSetzen(p); else neuRechnen();
  }).catch(() => {
    offline = true; nachholen = true; // ob der Server ihn noch gebucht hat, zeigt der nächste Abgleich
    auftraege = auftraege.filter((x) => x !== a);
    neuRechnen();
  }).finally(() => { unterwegs = null; anzeigen(); senden(); });
}

// Neuer Server-Stand
function serverSetzen(p) {
  if (!p || (partie && p.id !== partie.id)) return zurueckZumSpiel();
  if (server && p.status === server.status && p.stand < server.stand) return; // ältere Antwort
  const erstes = !partie;
  server = p; serverEmpfangen = Date.now();
  neuRechnen();
  if (p.chatId > (chat.nachrichten[chat.nachrichten.length - 1]?.id || 0) || p.chatPartner > chat.gelesen) chatLaden();
  if (erstes) {
    chat.gelesen = koopChatGelesen(p.id);
    // ab 0.96.0: Karte 2 hat feste, neutrale Gebäude mit eigenen Namen (TEXTE.koop.gebaeude)
    ministries = koopMinistries(p).map((m, i) => (p.karte === 2 && T.gebaeude[i] ? { ...m, name: T.gebaeude[i] } : m));
    zustand = koopZustand(p);
    zustand.dauerhaft.zeitSegen = koopZeitenLaden(p.id); // eigene Counter je Partie (ab 0.91.0)
    rahmen = koopRahmenBauen(document.getElementById('kopf'), document.getElementById('leiste'), aktionen);
    ansichten = weltBauen(inhalt, welt, ministries, aktionen, weltOptionen);
    bildSchleife(schritt, {
      hinweisAb: REGELN.fehlerHinweisAbBildern,
      beiHaenger: () => fehlerMelden(ebene, () => location.reload()),
      beiFehler: (jetzt) => { letzte = jetzt; },
    });
  }
  if (p.status === 'laufend') return liveStarten(p);
  kanal?.beenden(); kanal = null; partnerDa = null;
  // Partie zu Ende (Sieg oder der Partner hat aufgegeben): Hinweis, dann zurück ins Spiel (Belohnung gibt es dort)
  if (p.status === 'aufgegeben' && p.aufgegebenIch) return zurueckZumSpiel();
  if (koopFensterArt() === 'ende') return;
  const sieg = p.status === 'gewonnen';
  if (sieg) spielen('belohnung');
  koopEndeOeffnen(ebene, aktionen, {
    titel: sieg ? T.gewonnen : T.titel,
    text: sieg ? (p.gestartet && p.ende ? `${T.gewonnenLauf} ${T.gewonnenZeit(stoppuhr(koopLaufzeit(p, Date.now())))}` : T.gewonnenLauf) : p.status === 'aufgegeben' ? T.aufgegebenPartner(p.partner) : T.fehlerCodes.partie,
    knopf: T.zurueckSpiel, beiZu: zurueckZumSpiel,
  });
}

// ab 0.91.0: Marktplatz mit den mitgebrachten Charakteren (Wunsch Lukas)
const weltOptionen = { ohneTiere: true, zentrieren: 125, karrenDa: () => false, karrenOrt: () => 0 };

// ---------- Abgleich mit dem Server ----------
let abgleichLaeuft = false;
let abgleichZuletzt = 0;
let abgleichNochmal = false;
function abgleichen() {
  if (beendet) return;
  if (abgleichLaeuft) { abgleichNochmal = true; return; }
  if (auftraege.length) { nachholen = true; return; } // die Antworten der Aufträge bringen den Stand mit
  abgleichLaeuft = true; abgleichZuletzt = Date.now();
  koopLesen(token).then((r) => {
    if (!r || r.fehler) return zurueckZumSpiel();
    offline = false;
    const p = partiePruefen(r.partie);
    if (!p) return partie ? serverSetzen(null) : zurueckZumSpiel();
    if (!partie && p.status !== 'laufend') return zurueckZumSpiel();
    if (auftraege.length) { nachholen = true; return; } // inzwischen getippt: Stand könnte den Auftrag schon enthalten
    serverSetzen(p);
  }).catch(() => {
    offline = true;
    // ab 1.13.0 (Stabilitäts-Check): ohne Netz beim Start zurück ins Hauptspiel statt „Neu laden“ – vorher war das Spiel
    // gesperrt, bis das Netz wieder da war (kein Offline-Ertrag). Die Partie bleibt auf dem Server.
    if (!partie) zurueckZumSpiel();
  }).finally(() => {
    abgleichLaeuft = false;
    if (abgleichNochmal) { abgleichNochmal = false; abgleichen(); }
  });
}

// ---------- Live-Verbindung (ab 0.91.0) ----------
function liveStarten(p) {
  if (kanal || !p.kanal || beendet) return;
  kanal = koopKanalStarten({
    kanal: p.kanal, ich: p.ich, neuMs: KOOP.liveNeuSek * 1000,
    beiSignal: (art) => { if (art === 'chat') chatLaden(); else abgleichen(); if (art === 'verbunden') chatLaden(); },
    beiOnline: (seiten) => { partnerDa = kanal?.verbunden ? seiten.has(p.ich === 'a' ? 'b' : 'a') : null; chatFenster(); },
    beiVerbunden: (an) => { if (!an) partnerDa = null; chatFenster(); },
  });
}

// ---------- Chat (ab 0.91.0) ----------
const chatDaten = () => ({ partner: partie?.partner || '', da: partnerDa, ...chat });
function chatFenster() {
  if (koopFensterArt() !== 'chat') return;
  Object.assign(koopFensterDaten(), chatDaten());
  koopFensterAktualisieren();
}
function gelesenSetzen() {
  const id = Math.max(server?.chatPartner || 0, ...chat.nachrichten.filter((n) => !n.ich).map((n) => n.id));
  if (server && id > chat.gelesen) { chat.gelesen = id; koopChatGelesenSetzen(server.id, id); }
}
function chatLaden() {
  if (!server || beendet) return;
  if (chat.laeuft) { chat.nochmal = true; return; }
  chat.laeuft = true;
  if (!chat.nachrichten.length) chat.status = 'laedt';
  koopChatLesen(token, server.id).then((r) => {
    if (!r?.ok) { chat.status = 'fehler'; return; }
    chat.nachrichten = koopChatPruefen(r.nachrichten);
    chat.status = 'fertig';
    const neu = chat.nachrichten.filter((n) => !n.ich && n.id > chat.gelesen).pop();
    if (koopFensterArt() === 'chat') gelesenSetzen();
    else if (neu && neu.id > (chat.blaseId || 0)) { chat.blaseId = neu.id; koopBlaseZeigen(partie.partner, neu.text, aktionen.chatOeffnen); }
  }).catch(() => { chat.status = 'fehler'; })
    .finally(() => {
      chat.laeuft = false; chatFenster();
      if (chat.nochmal) { chat.nochmal = false; chatLaden(); }
    });
}
function chatSenden(wert) {
  if (!server || server.status !== 'laufend') return;
  const feld = koopChatFeld();
  const schnell = wert !== null && wert !== undefined;
  const text = koopChatText(schnell ? T.chatSchnell[Number(wert)] : feld?.value);
  if (!text) return;
  if (!schnell && feld) feld.value = '';
  chat.unterwegs.push(text); chat.meldung = ''; chatFenster();
  koopSchreiben(token, server.id, text).then((r) => {
    if (!r?.ok) {
      chat.meldung = T.fehlerCodes[r?.fehler] && r?.fehler !== 'wert' ? T.fehlerCodes[r.fehler] : T.chatFehler;
      if (!schnell && feld && !feld.value) feld.value = text;
    }
  }).catch(() => {
    chat.meldung = T.chatFehler;
    if (!schnell && feld && !feld.value) feld.value = text;
  }).finally(() => {
    chat.unterwegs = chat.unterwegs.filter((x, i) => i !== chat.unterwegs.indexOf(text));
    chatLaden();
  });
}

function anzeigen() {
  if (!partie) return;
  const s = spenden();
  zustand.lauf.spenden = s;
  weltAktualisieren(ansichten, zustand, ministries);
  koopBauKnoepfe(ansichten, ministries, partie, s, false);
  const chatNeu = koopFensterArt() !== 'chat' && Math.max(server?.chatPartner || 0, ...chat.nachrichten.filter((n) => !n.ich).map((n) => n.id)) > chat.gelesen;
  koopRahmenAktualisieren(rahmen, partie, s, offline, { da: partnerDa, chatNeu });
}

// ---------- Charaktere: eigene Counter (ab 0.91.0) ----------
function zeitenSichern() { if (server) koopZeitenSpeichern(server.id, zustand.dauerhaft.zeitSegen); }
let bonusLaeuft = false;
function bonusEinsammeln(ma, art) {
  if (!server || server.status !== 'laufend' || bonusLaeuft || tabWeg) return;
  const jetzt = Date.now();
  if (!zeitSegenBereit(zustand, ma, jetzt)) return;
  const wert = zeitSegenWert(ma, aktivesLevel(zustand, ma.id));
  const erstes = ministries.find((m, i) => partie.stufen[i] > 0) || ministries[0];
  if (art === 'spenden') {
    bonusLaeuft = true;
    koopBonus(token, server.id, wert.hochrechnung).then((r) => {
      if (r?.ok) {
        zustand.dauerhaft.zeitSegen[ma.id] = Date.now(); zeitenSichern();
        fliegen(ansichten, erstes.id, '+' + zahl(Number(r.betrag) || 0)); spielen('belohnung');
      } else if (r?.fehler === 'zu_schnell') { zustand.dauerhaft.zeitSegen[ma.id] = Date.now(); zeitenSichern(); hinweis(T.fehlerCodes.zu_schnell); }
      else hinweis(T.fehlerCodes[r?.fehler] || T.fehler);
      const p = partiePruefen(r?.partie);
      if (p) serverSetzen(p);
    }).catch(() => { offline = true; hinweis(T.fehler); }).finally(() => { bonusLaeuft = false; anzeigen(); });
    return;
  }
  // Segen/Karten: direkt in den Spielstand des Hauptspiels (wie die Vögel im Event-Lauf)
  let n = 0;
  try {
    const roh = hauptStandRoh();
    const geschrieben = hauptDauerhaftAendern((d) => {
      if (art === 'segen') { n = Math.max(0, Math.floor(wert.segen || 0)); d.segen = (Number(d.segen) || 0) + n; return n > 0; }
      const z = { lauf: roh.lauf && typeof roh.lauf === 'object' ? roh.lauf : {}, dauerhaft: d };
      const gezogen = ma.kartenSeltenheit ? selteneKartenAusAllen(z, wert.karten, Math.random, ma.kartenSeltenheit) : zufallsKartenAusAllen(z, wert.karten);
      n = kartenGeben(z, gezogen, { freischalten: true }).reduce((a, k) => a + (k.anzahl || 1), 0);
      return n > 0;
    });
    if (!geschrieben) n = 0; // ab 1.13.0 (Stabilitäts-Check): Speichern gescheitert → nichts als bekommen anzeigen
  } catch { n = 0; }
  if (!n) return hinweis(T.fehler);
  zustand.dauerhaft.zeitSegen[ma.id] = jetzt; zeitenSichern();
  spielen('belohnung');
  hinweis(art === 'segen' ? T.bonusSegen(n) : T.bonusKarten(n));
  anzeigen();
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
  if (zeitSegenPruefen(zustand, Date.now())) zeitenSichern(); // Counter starten (ab 0.91.0)
  if (anzeigeFaellig(jetzt)) anzeigen();
  seitFenster += dt;
  if (seitFenster > 0.25) { seitFenster = 0; if (koopFensterArt()) koopFensterAktualisieren(); }
  if (Date.now() - abgleichZuletzt > (kanal?.verbunden ? KOOP.abgleichLiveSek : KOOP.abgleichSek) * 1000) abgleichen();
}

document.addEventListener('visibilitychange', () => {
  if (!document.hidden) { letzte = performance.now(); abgleichen(); }
});
bildschirmEinrichten();
hochformatHinweis(); // ab 1.39.2: Handy quer = „Bitte drehen“
updatesEinrichten(() => {}, null, () => !ebene.querySelector(':scope > :not(.fehler-meldung)'));
breiteBeobachten(() => {
  if (!partie) return;
  scrollAnteilBehalten(welt, () => { ansichten = weltBauen(inhalt, welt, ministries, aktionen, weltOptionen); anzeigen(); });
});

if (!token) zurueckZumSpiel();
else abgleichen();
