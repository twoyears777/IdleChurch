// ARCHITEKTUR: Start und Spielschleife des Event-Laufs (ab 0.24.0, Wunsch Lukas: Weihnachts-Event als Vorlage).
// Wird von js/start.js statt js/main.js geladen, solange der Spieler im Event-Lauf ist (localStorage idlechurch_modus).
// Nachbau von main.js: dieselbe Spiel-Logik (spiel.js) und Spielwelt (welt.js), aber eigener Spielstand, eigene Ministries,
// Sterne statt Spenden, Schlitten statt Karren, Kalender, Eventseite, Event-Rangliste. Das normale Spiel wird hier nicht geladen.
import { TEXTE } from './inhalte/texte.js';
import { eventTexte } from './ansicht/eventtexte.js'; // ab 0.66.0
import { REGELN } from './inhalte/regeln.js';
import { bildSchleife, drossel, breiteBeobachten, scrollAnteilBehalten } from './system/schleife.js';
import { ANIMATION } from '../design/aussehen.js';
import { laufendesEvent, eventLaeuft, ranglisteOffen, inTestphase } from './logik/events.js';
import {
  eventMinistries, eventLaden, eventSpeichern, eventLoeschen, sterneGezaehlt, schlittenDa, schlittenEinsammeln,
  eventQuestsSichern, eventQuestTruheOeffnen, tuerOeffnen, sterneMeldenAntwort, SPEICHER_PRAEFIX,
} from './logik/eventlauf.js';
import { zeitVergeht, nachholen, einsammeln, bauen, stufenKaufen, automatisieren, meldungZeigen, spendenProSekunde } from './logik/spiel.js';
import { aktiveMinistries } from './logik/plaetze.js';
import { questZaehlen, questPruefen, questFertig } from './logik/quests.js';
import { questPause, gesuchteTiere, paarGefunden, laterneAnzuenden, kisteAbladen, paareAnBord, archeTruheOeffnen } from './logik/archequests.js'; // ab 1.25.0
import { tempoStarten, tempoFaktor } from './logik/tempo.js';
import { kontoLaden } from './logik/konto.js';
import { kopienNachUebernahme } from './logik/rettung.js';
import { standUebernehmen, eventStaendeLesen, hauptStandRoh, hauptDauerhaftAendern } from './logik/speicher.js';
import { vogelEntdecken, entdeckteVoegel, VOGEL_ANZAHL } from './logik/voegel.js'; // ab 0.72.0: Party-Vögel
import { wolkeEinrichten } from './system/wolke.js';
import { weltBauen, weltAktualisieren, fliegen, auszahlungFliegen, karrenAbfahren } from './ansicht/welt.js';
import {
  eventRahmenBauen, eventRahmenAktualisieren, eventBereichBauen, schneeBauen, kalenderOeffnen, infoOeffnen,
  eventRanglisteOeffnen, geschenkOeffnen, geschenkZumKonto, eventFensterAktualisieren, eventFensterArt, tuerZeilen,
} from './ansicht/event.js';
import {
  laternenEinrichten, laternenZeigen, laterneLeuchtet, zurLaterne, zumElefanten, kisteFaellt, archeStandBauen, archeStandZeigen, paarHuepft, kurzHinweis, archeTruheZeigen,
} from './ansicht/archequests.js'; // ab 1.25.0
import { wimmelbildOeffnen, wimmelbildOffen } from './ansicht/wimmelbild.js'; // ab 1.25.0
import { turmOeffnen, turmOffen } from './ansicht/turmstapeln.js'; // ab 1.31.0 (Turmbau zu Babel)
import { fangenOeffnen, fangenOffen } from './ansicht/ziegelfangen.js'; // ab 1.32.0 (Turmbau zu Babel, statt Wimmelbild)
import { ziegelGefangen } from './logik/ziegelfangen.js';
import { etageGeschafft } from './logik/turmstapeln.js'; // ab 1.31.0
import { minispielTreffer } from './logik/minispiele.js'; // ab 1.33.0 (Events David, Speisung, Jona)
import { minispielOffen } from './ansicht/minispiel.js';
import { schleuderOeffnen } from './ansicht/minispiele/schleuder.js';
import { schafeOeffnen } from './ansicht/minispiele/schafe.js';
import { brotOeffnen } from './ansicht/minispiele/brot.js';
import { sattOeffnen } from './ansicht/minispiele/satt.js';
import { ladungOeffnen } from './ansicht/minispiele/ladung.js';
import { tauchenOeffnen } from './ansicht/minispiele/tauchen.js';
import { traumOeffnen } from './ansicht/minispiele/traum.js'; // ab 1.34.0 (Josef in Ägypten)
import { kornOeffnen } from './ansicht/minispiele/korn.js';
import { kruegeOeffnen } from './ansicht/minispiele/kruege.js'; // ab 1.34.0 (Die Hochzeit zu Kana)
import { tanzOeffnen } from './ansicht/minispiele/tanz.js';
import { meerOeffnen } from './ansicht/minispiele/meer.js'; // ab 1.34.0 (Durchs Rote Meer)
import { wolkeOeffnen } from './ansicht/minispiele/wolke.js';
const MINISPIELE = { schleuder: schleuderOeffnen, schafe: schafeOeffnen, brot: brotOeffnen, satt: sattOeffnen, ladung: ladungOeffnen, tauchen: tauchenOeffnen,
  traum: traumOeffnen, korn: kornOeffnen, kruege: kruegeOeffnen, tanz: tanzOeffnen, meer: meerOeffnen, wolke: wolkeOeffnen };
import { offlineMelden, fehlerMelden, tabMelden, speicherVollMelden } from './ansicht/meldung.js';
import { tabWache } from './system/tabs.js'; // ab 0.36.0 (B12)
import { lichterBilder, EVENT_WELT } from '../design/eventwelt.js';
import { zahl } from './ansicht/format.js';
import { eventSterneMelden, eventRanglisteLesen } from './system/rangliste.js';
import { updatesEinrichten, aktuelleVersion } from './system/update.js';
import { absturzEinrichten } from './system/absturz.js'; // ab 1.21.0: Absturz-Melder auch im Event-Lauf
import { nutzungLaden } from './logik/nutzung.js';
import { bildschirmEinrichten } from './system/bildschirm.js';
import { hochformatHinweis } from './ansicht/hochformat.js';
import { kompatibilitaetEinrichten } from './ansicht/kompat.js'; // ab 0.40.3: Ersatz für ältere Browser
import { schalterEinrichten } from './system/schalter.js'; // ab 0.98.3: Server-Stand auch im Event jede Minute neu
import { klangEinrichten, spielen } from './system/klang.js'; // ab 0.59.0: Musik/Sounds wie im Spiel (Schalter in den Einstellungen des Spiels)
import { vergessen } from './logik/ablage.js';

export const MODUS = 'idlechurch_modus';
const event = laufendesEvent(globalThis.__idlechurchEventId); // ab 0.50.0: das betretene Event (js/start.js)
const E = eventTexte(event);
const ministries = eventMinistries(event, E.ministries);
const stand = eventLaden(event, ministries);
const aktive = () => aktiveMinistries(stand, ministries);
const welt = document.getElementById('welt');
const inhalt = document.getElementById('welt-inhalt');
const ebene = document.getElementById('ebene');
kompatibilitaetEinrichten(); // ab 0.40.3: vor dem ersten Zeichnen
klangEinrichten({ musik: EVENT_WELT[event.bilder]?.musik }); // ab 0.90.0: eigene Event-Musik, falls eingetragen
globalThis.__idlechurchGestartet = true; // ab 0.40.3: ab hier kein Hinweis „Gerät zu alt“ mehr (js/system/altgeraet.js)
document.documentElement.dataset.event = event.bilder; // Winter-Aussehen (elemente.css: [data-event="weihnachten"])

let uebernimmt = false; // Stand aus dem Konto wird übernommen: nichts mehr speichern, Seite lädt neu
let speichernFehlschlaege = 0; // ab 0.40.3 (Stabilitäts-Check), wie im Spiel
function sichern() {
  if (uebernimmt) return;
  if (eventSpeichern(event, stand)) speichernFehlschlaege = 0;
  else if (++speichernFehlschlaege === REGELN.speicherVollHinweisAb) speicherVollMelden(ebene);
  wolke?.geaendert();
}
// ab 1.34.0 (Prüfung): Minispiele treffen oft mehrmals pro Sekunde – dann höchstens 1×/s speichern, beim Schließen/Fertig/Verlassen sofort
let sichernUhr = 0;
function sichernBald() { if (!sichernUhr) sichernUhr = setTimeout(sichernJetzt, REGELN.minispielSpeichernMs); }
function sichernJetzt() { clearTimeout(sichernUhr); sichernUhr = 0; sichern(); }
let tabPausiert = false; // dann auch nicht fürs Update neu laden (sonst würde dieser Tab wieder der neueste)
tabWache(() => { uebernimmt = true; tabPausiert = true; wolke.pausieren(); tabMelden(ebene, () => location.reload()); }); // ab 0.36.0 (B12)

// Konto (Wunsch Lukas: Event-Spielstand MUSS ins Konto): derselbe Ablauf wie im Spiel (js/system/wolke.js).
// Hochgeladen wird der Stand des normalen Spiels (unverändert aus dem Gerätespeicher) plus alle Event-Stände.
function gesamtStand() {
  const h = hauptStandRoh();
  return { lauf: h.lauf, dauerhaft: h.dauerhaft, zuletzt: h.zuletzt, events: { ...eventStaendeLesen(), [event.id]: stand } };
}
const lokalZeit = () => Math.max(Number(hauptStandRoh().zuletzt) || 0, Number(stand.zuletzt) || 0);
const lokalZeitStart = lokalZeit();
const wolke = wolkeEinrichten({
  stand: gesamtStand,
  uebernehmen(s, gewaehlt = false, admin = false) {
    uebernimmt = true;
    if (standUebernehmen(s, hauptStandRoh(), undefined, gewaehlt)) { kopienNachUebernahme(gewaehlt, admin); location.reload(); return true; }
    uebernimmt = false;
    return false; // ab 0.69.0: wolke.js gibt dann das Hochladen wieder frei
  },
  neuZeichnen: () => {},
});
function token() { return kontoLaden()?.token || null; }

// Gesammelte Sterne an die Event-Rangliste (nur eingeloggt, nur bis zur Auswertung, höchstens alle 60 s)
let gemeldetUm = 0;
function melden(sofort = false) {
  const t = token();
  if (!t || !ranglisteOffen(event) || stand.event.gesammelt <= stand.event.gemeldet) return;
  if (!sofort && Date.now() - gemeldetUm < REGELN.eventMeldenAlleSek * 1000) return;
  gemeldetUm = Date.now();
  const wert = stand.event.gesammelt;
  eventSterneMelden(t, event.id, Math.floor(wert)).then((r) => sterneMeldenAntwort(stand, wert, r));
}

let beendet = false; // ab 0.54.0: nur einmal (sonst lief das bis zum Neuladen bei jedem Bild: Speichern, Melden, Hochladen)
function zurueckZumSpiel() {
  if (beendet) return;
  beendet = true;
  sichern(); melden(true); wolke.hintergrund();
  vergessen(MODUS);
  location.reload();
}

const aktionen = {
  // ab 0.72.0 (Wunsch Lukas): Party-Vögel auf der 48h-Map – entdeckt wird im normalen Spiel (dauerhaft.voegel:
  // Vogelbuch, Erfolg „Entdeckte Vogelarten“). Rückgabe für die Sprechblase wie im Spiel: { neu, anzahl, gesamt }
  vogelEntdecken(id) {
    let anzahl = entdeckteVoegel(hauptStandRoh().dauerhaft);
    const neu = hauptDauerhaftAendern((d) => {
      const n = vogelEntdecken(d, id, Date.now());
      anzahl = entdeckteVoegel(d);
      return n;
    });
    if (neu) { spielen('vogel'); wolke?.geaendert(); }
    return { neu, anzahl, gesamt: VOGEL_ANZAHL };
  },
  einsammeln(m) {
    const betrag = einsammeln(stand, m);
    if (betrag > 0) { sterneGezaehlt(stand, betrag); fliegen(ansichten, m.id, '+' + zahl(betrag)); spielen('einsammeln'); anzeigen(); }
  },
  kaufen(m, anzahl) {
    const r = stufenKaufen(stand, m, anzahl);
    if (!r.gekauft) return;
    spielen('kaufen');
    questZaehlen(stand, 'stufen', r.gekauft);
    if (r.boni > 0) fliegen(ansichten, m.id, TEXTE.flug.bonus); // Bonus ×2 wie im Spiel, ohne Segen und Karten
    anzeigen(); sichern();
  },
  bauen(m) { if (bauen(stand, m)) { spielen('bauen'); anzeigen(); sichern(); } },
  automatisieren(m) { if (automatisieren(stand, m)) { anzeigen(); sichern(); } },
  tempoStarten() {
    if (!tempoStarten(stand, Date.now())) return;
    for (const m of aktive()) if (stand.lauf.ministries[m.id]?.stufe > 0) fliegen(ansichten, m.id, TEXTE.flug.tempo);
    anzeigen(); sichern();
  },
  ministryOeffnen() { /* im Event-Lauf keine Karten (Lukas) */ },
  charakterOeffnen() {},
  karrenEinsammeln(von) { // Geschenke-Schlitten
    if (event.elefantKisten) { // ab 1.25.0 (Arche Noah): erst Kiste für Kiste abladen, die letzte bringt die Ölzweige
      if (!schlittenDa(stand, event, Date.now())) return;
      const leer = kisteAbladen(stand, event);
      questZaehlen(stand, 'schlitten');
      kisteFaellt(von, leer); spielen(leer ? 'belohnung' : 'bauen');
      if (!leer) { anzeigen(); sichern(); return; }
    }
    const sterne = schlittenEinsammeln(stand, event, ministries, Date.now());
    if (!(sterne > 0)) return;
    if (!event.elefantKisten) questZaehlen(stand, 'schlitten');
    karrenAbfahren(von);
    const erstes = aktive().find((m) => stand.lauf.ministries[m.id]?.stufe > 0);
    if (erstes) fliegen(ansichten, erstes.id, '+' + zahl(sterne));
    anzeigen(); sichern();
  },
  questTruheOeffnen(i) {
    if (!questFertig(stand, i)) { questTippen(stand.lauf.quests?.[i]); return; } // ab 1.25.0: Quest zum Selberspielen starten
    const r = eventQuestTruheOeffnen(stand, event, ministries, i);
    if (!r) return;
    if (event.archeTruhe) paarHuepft(rahmen.quests[i]?.knopf, archeStand); // ab 1.25.0
    geschenkZumKonto(rahmen, i, r.sterne); // Hotfix 0.26.1: Animation statt Fenster (Wunsch Lukas)
    anzeigen(); sichern();
  },
  kalenderOeffnen() { kalenderOeffnen(ebene, aktionen); fensterZeichnen(); },
  tuerOeffnen(n) {
    const r = tuerOeffnen(stand, event, ministries, n);
    if (!r) return;
    questZaehlen(stand, 'geschenke'); // Quest „Öffne Geschenke“ (nur Türchen, nicht die Quest-Geschenke)
    geschenkOeffnen(ebene, aktionen, { titel: E.kalender.geoeffnet(n), zeilen: tuerZeilen(event, r), ok: E.geschenk.ok });
    anzeigen(); sichern(); fensterZeichnen();
  },
  infoOeffnen() { infoOeffnen(ebene, aktionen); fensterZeichnen(); },
  ranglisteOeffnen() {
    melden(true);
    const daten = { status: 'laedt', liste: [], hatName: !!token(), vorbei: !ranglisteOffen(event) && !inTestphase(event) }; // ab 0.47.0: Testphase ist nicht „vorbei“
    eventRanglisteOeffnen(ebene, aktionen, daten);
    fensterZeichnen();
    eventRanglisteLesen(token(), event.id, REGELN.ranglisteAnzahl)
      .then((liste) => { daten.status = 'fertig'; daten.liste = liste; })
      .catch(() => { daten.status = 'fehler'; })
      .finally(fensterZeichnen);
  },
  zurueck: zurueckZumSpiel,
};

// ---------- Quests zum Selberspielen (ab 1.25.0, Arche Noah, Wunsch Lukas) ----------
function questTippen(q) {
  if (!q || questPause(q)) return;
  if (q.art === 'laternen') zurLaterne(welt, stand, event);
  if (q.art === 'schlitten' && event.elefantKisten && !zumElefanten(welt, ansichten.karren)) kurzHinweis(rahmen.quests[stand.lauf.quests.indexOf(q)].knopf, E.elefantWeg);
  if (q.art === 'paare') {
    spielen('fensterAuf');
    wimmelbildOeffnen(ebene, { texte: E.wimmel, alle: event.wimmelTiere, gesucht: gesuchteTiere(q, event), gefunden: [...q.gefunden], saat: q.saat, bilder: event.bilder }, {
      klang: spielen, zu: anzeigen,
      gefunden(tier) { if (paarGefunden(stand, event, tier)) { anzeigen(); sichern(); } },
    }).catch((fehler) => absturz.melden(fehler, 'wimmelbild'));
  }
  if (q.art === 'stapeln') { // ab 1.31.0: Minispiel „Bau den Turm höher“
    spielen('fensterAuf');
    turmOeffnen(ebene, { texte: E.stapeln, event, ziel: q.ziel, bisher: q.stand }, {
      klang: spielen, zu: anzeigen,
      etage(hoehe, faktor) { const r = etageGeschafft(stand, event, ministries, hoehe, faktor); if (r) { anzeigen(); sichern(); } return r; },
    });
  }
  if (q.art === 'fangen') { // ab 1.32.0: Minispiel „Fang die Ziegel“ (statt dem Wimmelbild)
    spielen('fensterAuf');
    fangenOeffnen(ebene, { texte: E.fangen, event, ziel: q.ziel, stand: q.stand }, {
      klang: spielen, zu: anzeigen,
      ziegel(kombo) { const r = ziegelGefangen(stand, event, ministries, kombo); if (r) { anzeigen(); sichern(); } return r; },
    });
  }
  if (MINISPIELE[q.art]) { // ab 1.33.0: die sechs Minispiele der Events David, Speisung und Jona (js/ansicht/minispiele/*.js)
    spielen('fensterAuf');
    MINISPIELE[q.art](ebene, { texte: E[q.art], event, ziel: q.ziel, stand: q.stand }, {
      klang: spielen, zu: () => { sichernJetzt(); anzeigen(); },
      treffer(kombo) { const r = minispielTreffer(stand, event, ministries, q.art, kombo); if (r) { anzeigen(); if (r.fertig) sichernJetzt(); else sichernBald(); } return r; },
    });
  }
}
function laterneTippen(nr, element) {
  const r = laterneAnzuenden(stand, event, ministries, nr);
  if (!r) return;
  spielen('rittStern' + Math.min(5, r.kette)); if (r.fertig) spielen('rittGanz');
  laterneLeuchtet(element, r.sterne, r.kette, E, r.fertig);
  anzeigen(); sichern();
  if (!r.fertig) zurLaterne(welt, stand, event); // gleich zur nächsten dunklen, damit die Kette hält
}
function archeStandTippen() {
  const betrag = archeTruheOeffnen(stand, event, ministries);
  if (betrag > 0) { archeTruheZeigen(ebene, E, betrag, spielen); anzeigen(); sichern(); } else kurzHinweis(archeStand, E.arche.fehlen(Math.max(1, event.archeTruhe.paare - paareAnBord(stand))));
}
function fensterZeichnen() { eventFensterAktualisieren(stand, event, ministries); }

eventQuestsSichern(stand, event, ministries);
const rahmen = eventRahmenBauen(document.getElementById('kopf'), document.getElementById('leiste'), aktionen, event);
const weltOptionen = {
  marktplatz: false, bereichBauen: eventBereichBauen(event), ohneBlumen: true, ohneTiere: true, karrenLabel: E.schlitten,
  // ab 0.33.0 (Wunsch Lukas): Winter-Deko über die ganze Karte, Start mittig auf dem ersten Ministry
  deko: EVENT_WELT[event.bilder]?.deko || [], zentrieren: EVENT_WELT[event.bilder]?.startMitte ?? 125,
  lichter: EVENT_WELT[event.bilder]?.lichter === false ? null : lichterBilder(event.bilder), // ab 0.83.0: Kritzel ohne Lichterketten
  wegBloecke: EVENT_WELT[event.bilder]?.wegBloecke || null, // ab 0.90.0 (Dirt-Kirche): Weg aus Blöcken
  voegelEvent: event, // ab 0.72.0: Party-Vögel nur auf der 48h-Map (js/logik/voegel.js); ab 1.0.0 auf allen Event-Maps (Nacht-/Dämmerungsvögel)
  karrenDa: (s, jetzt) => schlittenDa(s, event, jetzt), karrenOrt: (s) => s.event.schlittenOrt,
};
let ansichten = weltBauen(inhalt, welt, aktive(), aktionen, weltOptionen);
schneeBauen(event);
const archeStand = archeStandBauen(event, E, archeStandTippen); // ab 1.25.0
if (event.laternen) laternenEinrichten(inhalt, laterneTippen);

// ---------- Weggelegt: verpasste Zeit nachholen (wie im Spiel, Offline-Anteil gilt auch hier) ----------
let tickZuletzt = 0;
function zurueckKommen() {
  const jetztMs = Date.now();
  if (!eventLaeuft(event, jetztMs)) return zurueckZumSpiel(); // Event vorbei: zurück ins normale Spiel
  const ab = Math.max(stand.zuletzt || 0, tickZuletzt) || null;
  tickZuletzt = jetztMs;
  const { verdient, sek } = nachholen(stand, aktive(), ab, jetztMs);
  sterneGezaehlt(stand, verdient);
  sichern();
  if (meldungZeigen(verdient, sek)) offlineMelden(ebene, verdient, sek, () => {});
}
zurueckKommen();
wolke.start(lokalZeitStart); // neuerer Stand im Konto (anderes Gerät)? → übernehmen

function anzeigen() {
  const proSek = spendenProSekunde(stand, aktive()).summe;
  questPruefen(stand);
  eventRahmenAktualisieren(rahmen, stand, proSek);
  weltAktualisieren(ansichten, stand, aktive());
  archeStandZeigen(archeStand, stand, event, E); // ab 1.25.0
  if (event.laternen) laternenZeigen(stand, event);
}

// ---------- Spielschleife ----------
let letzte = performance.now();
let seitFenster = 0;
let seitSpeichern = 0;
const anzeigeFaellig = drossel(ANIMATION.anzeigeAbstandMs); // ab 0.36.0 (L3)
function schritt(jetzt) {
  const jetztMs = Date.now();
  if (tickZuletzt && jetztMs - tickZuletzt > REGELN.lueckeNachholenAbSek * 1000) { letzte = jetzt; zurueckKommen(); return; }
  tickZuletzt = jetztMs;
  const dt = Math.max(0, Math.min((jetzt - letzte) / 1000, 1));
  letzte = jetzt;
  const { verdient, ausgezahlt } = zeitVergeht(stand, aktive(), dt, tempoFaktor(stand, jetztMs));
  sterneGezaehlt(stand, verdient);
  for (const a of ausgezahlt) auszahlungFliegen(ansichten, a.id, a.betrag, jetzt);
  if (anzeigeFaellig(jetzt)) anzeigen();
  seitFenster += dt;
  if (seitFenster > 0.25) { seitFenster = 0; if (eventFensterArt()) fensterZeichnen(); }
  seitSpeichern += dt;
  if (seitSpeichern > REGELN.speichernAlleSek) {
    seitSpeichern = 0; sichern(); melden();
    if (!eventLaeuft(event, jetztMs)) zurueckZumSpiel();
  }
}
// ab 1.21.0 (Stabilitäts-Check, Go Lukas): Abstürze, Fehler und Hänger auch im Event-Lauf anonym melden (vorher nur im
// Hauptspiel – ein Absturz im Event hinterließ keine Spur). Nur mit „Nutzungsdaten teilen“, wie im Spiel.
const absturz = absturzEinrichten({
  aktionen, version: aktuelleVersion,
  ansicht: () => `event:${event.bilder}${eventFensterArt() ? '/' + eventFensterArt() : ''}${wimmelbildOffen() ? '/wimmelbild' : ''}${turmOffen() ? '/turm' : ''}${fangenOffen() ? '/fangen' : ''}${minispielOffen() ? '/' + minispielOffen() : ''}`,
  darf: () => nutzungLaden().an,
});
bildSchleife(schritt, { // ab 0.36.0 (B11)
  melden: (fehler) => absturz.melden(fehler, 'event'), // ab 1.21.0
  hinweisAb: REGELN.fehlerHinweisAbBildern,
  beiHaenger: () => fehlerMelden(ebene, () => { sichern(); location.reload(); }),
  beiFehler: (jetzt) => { letzte = jetzt; },
});

document.addEventListener('visibilitychange', () => {
  if (document.hidden) { sichern(); melden(true); wolke.hintergrund(); } else { wolke.vordergrund(lokalZeit()); zurueckKommen(); letzte = performance.now(); }
});
window.addEventListener('pagehide', sichern);

bildschirmEinrichten();
hochformatHinweis(); // ab 1.39.2: Handy quer = „Bitte drehen“
updatesEinrichten(sichern, () => !tabPausiert && !ebene.querySelector(':scope > :not(.fehler-meldung)')); // ab 0.36.0 (B6): nicht neu laden, wenn ein Fenster offen war; ab 0.89.0 ohne Update-Meldung
// ab 0.98.3 (Bug Lukas): Belohnungen/Zeiten aus dem Admin-Panel kamen im Event erst nach dem Wechsel ins Hauptspiel an
schalterEinrichten(fensterZeichnen);

breiteBeobachten(() => scrollAnteilBehalten(welt, () => { // ab 0.36.0 (B14): Scroll-Stelle behalten
  ansichten = weltBauen(inhalt, welt, aktive(), aktionen, weltOptionen);
  anzeigen();
}));

// Aufräumen für Tests/Konsole nicht nötig; Schlüssel für js/start.js
export { SPEICHER_PRAEFIX, eventLoeschen };
