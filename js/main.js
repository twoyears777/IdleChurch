// ARCHITEKTUR: Start und Spielschleife. Verbindet Logik, Inhalte und Ansicht.
import { MINISTRIES } from './inhalte/ministries/index.js';
import { REGELN } from './inhalte/regeln.js';
import { bildSchleife, nacheinander, drossel, breiteBeobachten, scrollAnteilBehalten } from './system/schleife.js';
import { TEXTE } from './inhalte/texte.js';
import { kopienNachUebernahme } from './logik/rettung.js';
import { gemerkt, merken, vergessen } from './logik/ablage.js';
import { laden, speichern, meldungMerken, meldungHolen, standUebernehmen, eventStaendeLesen, vorWolkeZurueckholen } from './logik/speicher.js';
import {
  zeitVergeht, nachholen, einsammeln, bauen, stufenKaufen, automatisieren, karteAufsteigen, mitarbeiterAufsteigen,
  meldungZeigen, spendenProSekunde, prestige, kannPrestige, auswahlOffen, auswahlBestaetigen, pruefungNeuWuerfeln, pruefungStreichen, pruefungMauern, // ab 0.35.0; Mauern ab 0.88.1
  kostenNachrechnen, autoPreiseFestschreiben,
  schoepfungKostenSetzen, // ab 1.5.2
} from './logik/spiel.js';
import { aktiveMinistries, ministryFuer, verfuegbareMinistries } from './logik/plaetze.js';
import { schalterCharaktereAnwenden, dreieinigkeitPruefen, dreieinigkeitGeschafft } from './logik/dreieinigkeit.js'; // ab 1.0.0
import { ichbinAn, ichbinPhase, ichbinZaehlen, ichbinFinaleZaehlen, ichbinVereinen, ichbinStarten, ichbinTempoPlus, ichbinTippen, ichbinWirkung } from './logik/ichbin.js'; // ab 1.41.0: Rainbow-Karte
import { finalePostLesen, finalePostLeeren } from './logik/finalepost.js';
import { ichbinOeffnen, ichbinShowZeigen } from './ansicht/karten.js';
import { ichbinHinscrollen } from './ansicht/welt.js';
import { ichbinLichtSvg } from '../design/ichbin.js';
import { DREIEINIGKEIT } from './inhalte/dreieinigkeit.js';
import { ladebild, ladebildSetzen } from './system/ladebild.js'; // ab 1.0.0: Ladebildschirm-Belohnung
import { schoepfungPruefen, schoepfungAktiv } from './logik/jahwe.js'; // ab 1.0.0: Jahwe „Es werde …“
import { pfingstfeuerStarten, flammeAntippen, feuerZuruecksetzen, trefferErtrag } from './logik/geist.js'; // ab 1.0.0: Heiliger Geist „Pfingstfeuer“
import { rahmenBauen, rahmenAktualisieren, segenZumKonto, karteZurLeiste } from './ansicht/rahmen.js';
import { weltBauen, weltAktualisieren, ueberflugZeigen, flammeHinscrollen, fliegen, auszahlungFliegen, karrenAbfahren, flugBei, moseBlase, hinweisHinscrollen } from './ansicht/welt.js';
import { profilGestaltenOeffnen } from './ansicht/karten.js'; // ab 0.82.0
import { raetselOeffnen, raetselFertigZeigen, raetselWeiter } from './ansicht/karten/raetsel.js'; // ab 1.12.0
import { himmelfahrtOeffnen, himmelfahrtLaufen, himmelfahrtKnopfBauen, himmelfahrtKnopfZeigen } from './ansicht/karten/himmelfahrt.js'; // ab 1.15.0
import { tempelOeffnen, tempelLaufen, tempelKnopfBauen } from './ansicht/karten/tempel.js'; // ab 1.44.0
import { tempelAn, laufAbschliessen as tempelAbschliessen, punkteVormerken, punkteOffen, punkteAntwort } from './logik/tempel.js'; // ab 1.44.0
import { TEMPEL } from './inhalte/tempel.js'; // ab 1.44.0
import { himmelfahrtAn, laufAbschliessen, hoeheVormerken, hoeheOffen, hoeheAntwort } from './logik/himmelfahrt.js'; // ab 1.15.0
import { HIMMELFAHRT } from './inhalte/himmelfahrt.js'; // ab 1.15.0
import { heiligenachtOeffnen, heiligenachtKnopfBauen, heiligenachtKnopfZeigen, grussLeinwand } from './ansicht/karten/heiligenacht.js'; // ab 1.24.0
import { matchKnopfBauen, matchKnopfZeigen } from './ansicht/matchknopf.js'; // ab 1.26.0: Match-Spiel (Schalter 'match')
import { heiligenachtLaeuft, heiligenachtOffen, geschenkAuspacken, rittGeschafft, truheDazu, figurenDa, begruessungFaellig, begruesst } from './logik/heiligenacht.js'; // ab 1.24.0
import { sternrittLaufen } from './ansicht/karten/sternritt.js'; // ab 1.24.0: Minispiel „Dem Stern nach“
import { HEILIGENACHT } from './inhalte/heiligenacht.js'; // ab 1.24.0
import { karteMalen, karteTeilen } from './system/gruss.js'; // ab 1.24.0
import { tempelMelden, tempelRanglisteLesen } from './system/rangliste.js'; // ab 1.44.0
import { himmelfahrtMelden, himmelfahrtRanglisteLesen } from './system/rangliste.js'; // ab 1.15.0
import { raetselAn, feldTippen, raetselLeeren, aktuellesRaetsel, raetselPruefen, raetselAbschliessen } from './logik/raetsel.js'; // ab 1.12.0
import { auswahlOeffnen, ministryKarteOeffnen, charakterKarteOeffnen, sammlungOeffnen, spendenOeffnen, prestigeOeffnen, erfolgeOeffnen, erfolgOeffnen, shopOeffnen, belohnungOeffnen, neueKartenZeigen, ranglisteOeffnen, profilOeffnen, einstellungenOeffnen, passOeffnen, loginSerieOeffnen, feedbackOeffnen, spielideeOeffnen, offeneArt, kartenAktualisieren, schliessen, levelHochZeigen, prestigeAnimieren, kartenshopWechselZeigen, truhenShowZeigen, boosterShowZeigen } from './ansicht/karten.js';
import { kippenStarten } from './ansicht/karten/kippen.js'; // ab 0.53.0
import { sortierungSetzen } from './logik/charakterauswahl.js'; // ab 0.49.0
import { vorlageSpeichern, vorlageUmbenennen, vorlageLoeschen } from './logik/vorlagen.js'; // ab 1.4.0
import { charakterMeldungFaellig } from './logik/charaktermeldung.js'; // ab 1.4.2
import { charakterKarteNur } from './ansicht/karten/kartendetail.js'; // ab 1.4.2
import { truheFuer, truheKaufen, korbAbholen } from './logik/truhen.js';
import { meilensteinAbholen } from './logik/meilensteine.js'; // ab 0.67.0
import { kartenshopSichern, kartenshopKaufen, kartenshopRerollen } from './logik/kartenshop.js'; // Karten-Shop (ab 0.25.0)
import { zeitSegenPruefen, zeitSegenAbholen, zeitKartenAbholen, zeitSpendenAbholen, brunnenGraben } from './logik/zeitsegen.js';
import { jakobAbholen } from './logik/jakob.js'; // ab 0.57.0
import { brunnenProzent } from './logik/isaak.js'; // ab 0.57.0
import { aktivesLevel } from './logik/charakterauswahl.js'; // ab 0.57.0
import { karrenEinsammeln } from './logik/karren.js';
import { pfarrerFaellig, pfarrerLosgehen, pfarrerAntippen } from './logik/pfarrer.js'; // ab 0.29.0
import { tempoStarten, tempoFaktor } from './logik/tempo.js';
import { evaStarten, evaFaktor } from './logik/eva.js';
import { rueckenwindStarten, rueckenwindFaktor } from './logik/rueckenwind.js'; // ab 1.32.1: Missionsflieger
import { jesusWunder } from './logik/jesus.js'; // ab 0.53.0
import { ruthSammeln, ruthAbholen } from './logik/ruth.js'; // ab 0.32.0
import { paulusLosschicken, paulusAbholen } from './logik/paulus.js'; // ab 0.32.0
import { mannaEinsammeln } from './logik/mose.js'; // ab 0.32.0
import { vogelEntdecken, entdeckteVoegel, VOGEL_ANZAHL } from './logik/voegel.js'; // Vogel-Update (ab 0.33.0)
import { VOEGEL } from './inhalte/voegel.js';
import { kartenSumme } from './logik/karten.js';
import { questSichern, questZaehlen, questPruefen, questTruheOeffnen } from './logik/quests.js';
import { passSichern, passXp, passAbholen, passTempoFaktor, passBonusAbholen } from './logik/pass.js';
import { loginSerieAbholen } from './logik/loginserie.js'; // ab 0.58.0
import { offlineMelden, hinweisZeigen, neuigkeitenMelden, charakterMelden, fehlerMelden, tabMelden, speicherVollMelden, persoenlicheMeldungZeigen } from './ansicht/meldung.js';
import { tabWache } from './system/tabs.js'; // ab 0.36.0 (B12)
import { brotNachRueckkehr } from './ansicht/szenen.js';
import { alleErfolgStaende, erfolgAbholen } from './logik/erfolge.js';
import { erfolgAussehen, ANIMATION, SYMBOLE } from '../design/aussehen.js';
import { zahl, faktor } from './ansicht/format.js';
import { weltRuht } from './ansicht/dom.js'; // ab 1.32.1
import { updatesEinrichten, aktuelleVersion, neuigkeitenPruefen } from './system/update.js';
import { bildschirmEinrichten } from './system/bildschirm.js';
import { hochformatHinweis } from './ansicht/hochformat.js';
import { bilderVorladen } from './system/vorladen.js';
import { vorladePfade, ASSETS, bild } from '../design/assets.js';
import { eventDekoPfade } from '../design/eventwelt.js'; // ab 0.33.0: Winter-Deko der Event-Karte vorladen
import { TRUHEN, KOLLEKTEN_KORB } from './inhalte/truhen.js';
import { ALLE_CHARAKTERE } from './inhalte/mitarbeiter/index.js';
import { profilLaden } from './logik/profil.js';
import { zeitenStarten, zeitAktiv, zeitenAbschliessen } from './logik/zeiten.js';
import { lesenKonten, prestigeZeitMelden, profilLesen } from './system/rangliste.js';
import { profilAufbereiten } from './logik/spielerprofil.js';
import { gespielteEvents, hintergrundWaehlen, karteUmschalten, vogelWaehlen } from './logik/profilkarte.js'; // ab 0.82.0
import { feedbackSenden, spielideeSenden } from './system/konto.js';
import { spielideeHinweisEinrichten } from './ansicht/spielidee.js'; // ab 1.43.0
import { absturzEinrichten, anMelder, netzOderMelden } from './system/absturz.js'; // ab 1.17.0: Absturz-Melder
import { raetselVorbereiten } from './system/raetselhelfer.js'; // ab 1.17.0: Rätsel im Web Worker
import { geraetInfo } from './system/geraet.js'; // ab 0.38.0: Geräte-Infos bei Bug-Meldungen
import { wolkeEinrichten, wolkeMeldungHolen } from './system/wolke.js';
import { nutzungEinrichten } from './system/nutzung.js'; // Nutzungsdaten (ab 0.25.0)
import { teilenEinrichten } from './system/teilen.js'; // ab 0.84.0: Spiel teilen
import { werbenEinrichten } from './system/werben.js'; // ab 1.19.0: Freunde einladen
import {
  eingetragen as werbenEingetragen, eintragVersuchMerken, eintragAbgelehnt, eintragNachholen, abholVersuchMerken, abholNachholen,
  abholenGutschreiben, werbenVersuchOffen, karteFaellig, karteVersuchMerken, karteAntwort, karteGeben, karteGemerkt, werbenLink,
} from './logik/werben.js';
import { werbenOeffnen } from './ansicht/karten/werben.js';
import { scannen } from './system/scanner.js'; // ab 0.93.0: QR-Code scannen
import { scannerZeigen } from './ansicht/scanner.js';
import { codeAusText, codeAusSuche, ohneCode, codeEinloesen } from './logik/codes.js';
import { hostArt, dankFaellig } from './logik/umzug.js';
import { neuMerker as umzugNeuMerker, neuMerkerErgaenzen as umzugNeuMerkerErgaenzen } from './system/umzug.js';
import { schalterEinrichten } from './system/schalter.js'; // ab 0.79.0: Schalter auf dem Server (Notfall)
import { schalterAn, ministryAn, freigabenSetzen } from './logik/schalter.js'; // freigabenSetzen ab 0.87.0: Spezial-Tester
import { koopMenueEinrichten, KOOP_MODUS } from './koopmenue.js'; // ab 0.88.0: Koop-Multiplayer
import { koopRanglisteLesen, koopWocheLesen } from './system/koop.js'; // ab 0.89.1: Koop-Rangliste als Tab
import { KOOP } from './inhalte/koop.js';
import { feuerwerkEinrichten } from './ansicht/feuerwerk.js'; // ab 1.36.2: Silvester-Feuerwerk
import { tageszeitEinrichten } from './ansicht/tageszeit.js'; // ab 0.80.0: Tag-Nacht-Rhythmus
import { serverzeitEinrichten } from './system/serverzeit.js'; // ab 0.78.0: Uhrzeit vom Server (Nacht-/Dämmerungsvögel)
import { klangEinrichten, spielen } from './system/klang.js'; // Musik und Sounds (ab 0.59.0)
// ab 0.24.0: Events (Weihnachts-Event) – Knopf in den Event-Lauf, Geschenke aus dem Kalender, Rangliste-Belohnung
import { EVENTS } from './inhalte/events/index.js';
import { laufendeEvents, laufendesEvent, angekuendigteEvents, belohnungZeit, staffelFuer, eventStandLoeschbar, testerSetzen } from './logik/events.js';
import { testerAbfragen, testerMerken, freigabenMerken } from './system/tester.js'; // ab 0.47.0, Freigaben ab 0.87.0
import { eventStandRoh, eventStandRohSpeichern, eventGeschenkeUebernehmen, eventLoeschen, belohnungAbgeholt, belohnungGeben, belohnungVersuchMerken, belohnungNurMarkieren, belohnungAntwort } from './logik/eventlauf.js';
import { eventBelohnungPruefen, eventBelohnungAbholen, persoenlicheMeldungHolen, persoenlicheMeldungGesehen, meldungEinloesen, meldungAntworten } from './system/rangliste.js';
import { hatGeschenk, geschenkErhalten, geschenkGeben } from './logik/geschenk.js'; // ab 0.62.1: Geschenke per Meldung
import { hatBooster, boosterOeffnen, boosterVersuchMerken, boosterVersuchOffen, boosterAntwort } from './logik/booster.js'; // ab 0.75.0: Booster-Pack per Meldung
import { eventBelohnungOeffnen, eventFensterAktualisieren, eventFensterArt, eventSchliessen } from './ansicht/event.js';
import { eventTexte } from './ansicht/eventtexte.js'; // ab 0.66.0: Event-Texte mit Zeiten (auch wiederholte Events)
import { spielZufall, spaeterZufall } from './logik/zufall.js'; // ab 0.58.2, spaeterZufall ab 0.69.0
import { kompatibilitaetEinrichten } from './ansicht/kompat.js'; // ab 0.40.3: Ersatz für ältere Browser
import { einstiegSchritt, einstiegOhneQuests, einstiegBeenden, einstiegMeilensteine } from './logik/einstieg.js'; // ab 1.35.0: Einstieg neue Spieler
import { einstiegEinrichten } from './ansicht/einstieg.js'; // ab 1.35.0
import { einstiegZaehlerEinrichten } from './system/einstieg.js'; // ab 1.35.0

// MINISTRIES = ganze Sammlung; gespielt wird mit den Ministries auf den Plätzen des Laufs.
vorWolkeZurueckholen(); // ab 0.52.1 (Hotfix, Meldung Till67): eigenen Stand nach falscher Übernahme zurückholen
schalterCharaktereAnwenden(); // ab 1.0.0: Jahwe/Heiliger Geist nur bei Schalter 'dreieinigkeit'
const zustand = laden(MINISTRIES);
kostenNachrechnen(zustand, MINISTRIES); // ab 0.35.1: einmal nach der Änderung der Karten-Level
autoPreiseFestschreiben(zustand); // ab 0.48.0: AUTO-Preis bereits gebauter Ministries festschreiben
const lokalZeitStart = zustand.zuletzt; // letztes Speichern vor diesem Start (für den Abgleich mit dem Konto, ab 0.21.0)
const aktive = () => aktiveMinistries(zustand);
const welt = document.getElementById('welt');
const inhalt = document.getElementById('welt-inhalt');
const ebene = document.getElementById('ebene');
kompatibilitaetEinrichten(); // ab 0.40.3: vor dem ersten Zeichnen
globalThis.__idlechurchGestartet = true; // ab 0.40.3: ab hier kein Hinweis „Gerät zu alt“ mehr (js/system/altgeraet.js)

let ranglisteDaten = null; // Daten des Rangliste-Fensters (ab 0.89.1: für die Tabs)
let heiligenachtDaten = null; // ab 1.24.0: { phase: 'krippe' | 'geschenk' | 'auftritt' | 'gruss', … }
let himmelfahrtDaten = null; // ab 1.15.0: Daten des Himmelfahrt-Fensters ({ phase, ergebnis, rangliste, angemeldet })
function himmelfahrtRanglisteLaden(daten) {
  daten.rangliste.status = 'laedt';
  himmelfahrtRanglisteLesen(wolke.token(), HIMMELFAHRT.ranglisteAnzahl)
    .then((liste) => { daten.rangliste = { status: 'fertig', liste }; })
    .catch(netzOderMelden('himmelfahrt', () => { daten.rangliste = { status: 'fehler', liste: [] }; }))
    .finally(() => { if (daten === himmelfahrtDaten) kartenAktualisieren(zustand); });
}
// noch nicht bestätigte Höhe an die Rangliste senden (nach einem Lauf, beim Öffnen des Fensters und beim Start)
function himmelfahrtSenden() {
  const hoehe = hoeheOffen(zustand);
  if (!hoehe || !wolke.angemeldet()) return Promise.resolve();
  return himmelfahrtMelden(wolke.token(), hoehe).then((r) => { hoeheAntwort(zustand, hoehe, r); sichern(); });
}
// ab 1.44.0: Minispiel Salomos Tempel, gleicher Ablauf wie Himmelfahrt
let tempelDaten = null; // { phase, ergebnis, rangliste, angemeldet }
function tempelRanglisteLaden(daten) {
  daten.rangliste.status = 'laedt';
  tempelRanglisteLesen(wolke.token(), TEMPEL.ranglisteAnzahl)
    .then((liste) => { daten.rangliste = { status: 'fertig', liste }; })
    .catch(netzOderMelden('tempel', () => { daten.rangliste = { status: 'fehler', liste: [] }; }))
    .finally(() => { if (daten === tempelDaten) kartenAktualisieren(zustand); });
}
function tempelSenden() {
  const punkte = punkteOffen(zustand);
  if (!punkte || !wolke.angemeldet()) return Promise.resolve();
  return tempelMelden(wolke.token(), punkte).then((r) => { punkteAntwort(zustand, punkte, r); sichern(); });
}
let spielideeOffen = null; // Daten des Fensters „Dein eigenes Mini-Spiel“ (ab 1.43.0)
let feedbackOffen = null; // Daten des Feedback-Fensters (ab 0.23.0)
let uebernimmt = false; // Stand aus dem Konto wird gerade übernommen: nichts mehr speichern, Seite lädt neu
// ab 0.36.0 (B12): Spiel in einem anderen Tab geöffnet → hier nichts mehr speichern, Hinweis zeigen
let tabPausiert = false; // dann auch nicht fürs Update neu laden (sonst würde dieser Tab wieder der neueste)
tabWache(() => { uebernimmt = true; tabPausiert = true; wolke.pausieren(); tabMelden(ebene, () => location.reload()); });
let speichernFehlschlaege = 0; // ab 0.40.3 (Stabilitäts-Check): vorher wurde ein Scheitern still übergangen
function sichernJetzt() {
  clearTimeout(sichernUhr); sichernUhr = 0;
  if (uebernimmt) return;
  sichernZuletzt = performance.now();
  if (speichern(zustand, Date.now())) speichernFehlschlaege = 0;
  else if (++speichernFehlschlaege === REGELN.speicherVollHinweisAb) speicherVollMelden(ebene);
  wolke.geaendert(); // ab 0.21.0: höchstens alle 60 s ins Konto
}
// ab 1.17.0 (Performance-Update B6): höchstens 1× pro ANIMATION.sichernAbstandMs schreiben. Der erste Aufruf schreibt sofort,
// weitere kurz danach (z. B. Gedrückt-halten-Kaufen, bis 20×/s) werden zu einem Schreiben am Ende zusammengefasst.
// Beim Weggehen (visibilitychange/pagehide – auch vor jedem Neuladen/Seitenwechsel) wird sofort geschrieben.
let sichernUhr = 0;
let sichernZuletzt = -Infinity;
function sichern() {
  if (uebernimmt) return;
  const warten = sichernZuletzt + ANIMATION.sichernAbstandMs - performance.now();
  if (warten <= 0) sichernJetzt();
  else if (!sichernUhr) sichernUhr = setTimeout(sichernJetzt, warten);
}

// ---------- Konto und Rangliste (ab 0.21.0, Wunsch Lukas) ----------
// Login in den Einstellungen; der Spielstand wird geräteübergreifend gesichert (js/system/wolke.js).
// In der Rangliste steht nur, wer eingeloggt ist (Name = Benutzername, Prestige aus dem gesicherten Stand).
// Der alte Spitzname (Profil ab 0.12.0) dient nur noch als Vorschlag für den Benutzernamen.
const wolke = wolkeEinrichten({
  stand: () => ({ lauf: zustand.lauf, dauerhaft: zustand.dauerhaft, zuletzt: zustand.zuletzt, events: eventStaendeLesen() }), // events ab 0.24.0
  uebernehmen(stand, gewaehlt = false, admin = false) {
    uebernimmt = true;
    if (standUebernehmen(stand, { lauf: zustand.lauf, dauerhaft: zustand.dauerhaft, zuletzt: zustand.zuletzt }, undefined, gewaehlt)) {
      kopienNachUebernahme(gewaehlt, admin);
      location.reload(); return true;
    }
    uebernimmt = false;
    return false; // ab 0.69.0: wolke.js gibt dann das Hochladen wieder frei
  },
  neuZeichnen: () => kartenAktualisieren(zustand),
  spitzname: profilLaden().spitzname,
  // ab 0.84.0: neues Konto nach geteiltem Link zählen; ab 1.19.0: Feld „Eingeladen von“ beim Server eintragen
  beiRegistriert: (w, token) => { teilen.kontoErstellt(); werbenNachRegistrieren(w?.werber, token, w?.name); },
});

// ab 0.23.0: Echtzeit und aktive Zeit seit dem letzten Prestige an Supabase (Balancing). Fehler werden still geschluckt.
// ab 0.56.0 (Variante A, Lukas): nur noch die Zeiten, ohne Geräte-Kennung und Spitzname
function prestigeZeitSenden() {
  try {
    const z = zeitenAbschliessen(zustand.dauerhaft, Date.now());
    const version = aktuelleVersion();
    if (!z || !version) return;
    prestigeZeitMelden(z.nummer, z.echtzeitH, z.aktivH, version);
  } catch (f) { anMelder(f, 'prestigezeit'); }
}
zeitenStarten(zustand.dauerhaft, Date.now());

const klang = klangEinrichten(); // ab 0.59.0: Musik/Sounds, beide standardmäßig aus

const aktionen = {
  // ab 0.69.0: immer das frische Ministry (Preise/Werte wie in der Anzeige), nicht das beim Weltbau gemerkte –
  // sonst kostet z. B. nach der Gabe des Kirchenchors eine Stufe mehr, als der Knopf zeigt (Code-Check Claude)
  einsammeln(alt) {
    const m = ministryFuer(zustand, alt.id) || alt;
    const betrag = einsammeln(zustand, m);
    if (betrag > 0) ruthSammeln(zustand, betrag, Date.now()); // ab 0.32.0: Ruth sammelt mit (nur von Hand eingesammelt)
    if (betrag > 0) { fliegen(ansichten, m.id, '+' + zahl(betrag)); spielen('einsammeln'); anzeigen(); }
  },
  // Ruth (ab 0.32.0, Wunsch Lukas): Antippen zahlt ihren Vorrat aus (Betrag fliegt über ihr hoch), dann Abklingzeit.
  // Nichts auszuzahlen oder Abklingzeit läuft: ihre Karte öffnet sich.
  ruthAntippen(ma, von) {
    const betrag = ruthAbholen(zustand, Date.now());
    if (!(betrag > 0)) { aktionen.charakterOeffnen(ma); return; }
    flugBei(von, '+' + zahl(betrag)); spielen('einsammeln');
    kartenAktualisieren(zustand); anzeigen(); sichern();
  },
  kaufen(alt, anzahl) {
    const m = ministryFuer(zustand, alt.id) || alt; // ab 0.69.0: frisch (siehe einsammeln)
    const r = stufenKaufen(zustand, m, anzahl, spaeterZufall(zustand)); // ab 0.69.0: fester Zufall pro Spielstand
    if (!r.gekauft) return;
    spielen('kaufen');
    questZaehlen(zustand, 'stufen', r.gekauft); // Quest „Baue Ministries aus“ (ab 0.19.0)
    if (r.boni > 0) passXp(zustand, 'bonus', r.boni); // Pass-XP (ab 0.23.0), pro Durchlauf gedeckelt
    if (r.boni > 0) fliegen(ansichten, m.id, TEXTE.flug.bonus);
    if (r.segen > 0) segenZumKonto(rahmen, zustand, ansichten.get(m.id)?.box, r.segen); // fliegt zum Segen-Konto (ab 0.9.0)
    if (r.karten > 0) setTimeout(() => fliegen(ansichten, m.id, TEXTE.flug.karte(r.karten), 'karte'), ANIMATION.karteFlugNachBonusMs);
    anzeigen(); sichern();
  },
  // ab 0.32.0: frisches Ministry (Baupreis mit Paulus-Rabatt wie in der Anzeige), nicht das beim Weltbau gemerkte
  // ab 0.35.0: questSichern, weil die Gabe der Kinderkirche mit dem Bau eine Quest dazugibt
  bauen(m) { if (bauen(zustand, ministryFuer(zustand, m.id))) { spielen('bauen'); questSichern(zustand); anzeigen(); sichern(); } },
  // Tempo-Knopf (ab 0.17.0): alle Ministries 1 Minute lang REGELN.tempoFaktor-mal so schnell, danach Abklingzeit
  tempoStarten() {
    if (!tempoStarten(zustand, Date.now())) return;
    spielen('tempo');
    questZaehlen(zustand, 'tempo'); // Quest „Aktiviere den Tempoboost“ (ab 0.68.0)
    for (const m of aktive()) if (zustand.lauf.ministries[m.id]?.stufe > 0) fliegen(ansichten, m.id, TEXTE.flug.tempo);
    anzeigen(); sichern();
  },
  // Eva antippen (ab 0.21.0, Wunsch Lukas): bereit → Tempo für alle Ministries starten; sonst ihre Karte öffnen
  evaAntippen(ma) {
    const jetzt = Date.now();
    if (!evaStarten(zustand, jetzt)) { aktionen.charakterOeffnen(ma); return; }
    spielen('faehigkeit');
    questZaehlen(zustand, 'tempo'); // Evas Tempo zählt für „Aktiviere den Tempoboost“ (ab 0.68.0, Vorschlag Claude)
    const text = TEXTE.flug.eva(faktor(evaFaktor(zustand, jetzt)));
    for (const m of aktive()) if (zustand.lauf.ministries[m.id]?.stufe > 0) fliegen(ansichten, m.id, text);
    anzeigen(); sichern();
  },
  // Jesus (ab 0.53.0, Wunsch Lukas): bereit → Wunder (Zeit vorspulen); sonst seine Karte öffnen
  jesusAntippen(ma) {
    const r = jesusWunder(zustand, aktive(), Date.now());
    if (!r) { aktionen.charakterOeffnen(ma); return; }
    ichbinGezaehlt('wunder'); // ab 1.41.0
    spielen('faehigkeit');
    const text = TEXTE.flug.wunder(r.sek / 60);
    for (const m of aktive()) if (zustand.lauf.ministries[m.id]?.stufe > 0) fliegen(ansichten, m.id, text);
    kartenAktualisieren(zustand); anzeigen(); sichern();
  },
  // Heiliger Geist (ab 1.0.0, Wunsch Lukas, Idee Claude G2): bereit → Pfingstfeuer auf einem gebauten Ministry; sonst Karte
  geistAntippen(ma) {
    const f = pfingstfeuerStarten(zustand, aktive(), Date.now(), Math.random);
    if (!f) { aktionen.charakterOeffnen(ma); return; }
    spielen('faehigkeit');
    fliegen(ansichten, f.id, TEXTE.flug.pfingstfeuer);
    flammeHinscrollen(ansichten, f.id);
    anzeigen(); sichern();
  },
  // Brennende Flamme antippen (ab 1.23.0): Treffer → Ertrag sofort, Flamme springt weiter; Kette voll → erlischt sie
  flammeAntippen(id) {
    const r = flammeAntippen(zustand, aktive(), id, Date.now(), Math.random);
    if (!r) return;
    ichbinGezaehlt('flammen'); // ab 1.41.0
    spielen('einsammeln');
    const wo = r.flamme?.id ?? id; // Betrag dort zeigen, wohin die Kamera fährt
    fliegen(ansichten, wo, TEXTE.flug.flammeTreffer(zahl(r.betrag)));
    if (r.flamme) flammeHinscrollen(ansichten, wo, r.flamme.bis - Date.now());
    anzeigen();
    if (!r.flamme) sichern();
  },
  // „ICH BIN“ (ab 1.41.0, Wunsch Lukas): Licht auf dem Marktplatz – vereinen, „Drei in eins“ auslösen oder die Karte zeigen
  ichbinOeffnen() { ichbinOeffnen(ebene, zustand, aktionen); },
  ichbinAntippen() {
    if (ichbinVereinen(zustand, Date.now())) {
      sichern(); spielen('faehigkeit');
      ichbinShowZeigen(ebene, () => { anzeigen(); aktionen.ichbinOeffnen(); });
      return;
    }
    if (ichbinWirkung(zustand, Date.now()).phase === 'bereit') aktionen.ichbinStarten(); else aktionen.ichbinOeffnen();
  },
  ichbinStarten() {
    if (!ichbinStarten(zustand, Date.now())) return;
    schliessen(); spielen('faehigkeit'); anzeigen(); sichern();
  },
  ichbinFlamme(id) {
    const sek = ichbinTippen(zustand, id, Date.now());
    if (!sek) return;
    spielen('einsammeln');
    fliegen(ansichten, id, TEXTE.flug.flammeTreffer(zahl(trefferErtrag(zustand, aktive(), sek))));
    anzeigen();
  },
  ichbinZumLicht() { schliessen(); ichbinHinscrollen(ansichten); },
  ichbinDesert() { modusWechseln('match'); },
  // Paulus (ab 0.32.0, Wunsch Lukas): nach der Bestätigung in der Spielwelt auf Missionsreise schicken
  paulusLosschicken() {
    if (paulusLosschicken(zustand, Date.now())) { spielen('faehigkeit'); kartenAktualisieren(zustand); anzeigen(); sichern(); }
  },
  // Paulus ist zurück: Belohnung abholen – Segen fliegt zum Konto bzw. epische Karte zur Leiste (neu: groß in der Mitte)
  paulusAbholen(ma, von) {
    const r = paulusAbholen(zustand, Date.now(), spielZufall(zustand));
    if (!r) return;
    if (r.segen > 0) segenZumKonto(rahmen, zustand, von, r.segen);
    if (r.karten.length) {
      karteZurLeiste(rahmen, von, kartenSumme(r.karten));
      neueKartenZeigen(zustand, r.karten, ANIMATION.karteZurLeisteMs);
    }
    kartenAktualisieren(zustand); anzeigen(); sichern();
  },
  // Mose (ab 0.32.0, Wunsch Lukas): Manna antippen (4–12 Uhr, einmal am Tag) → Belohnung im Truhen-Stil;
  // ist das Fenster zu, spricht Mose seinen Vers (Sprechblase, moseBlaseWartet in schritt())
  mannaEinsammeln() {
    const r = mannaEinsammeln(zustand, Date.now(), spielZufall(zustand));
    if (!r) return;
    belohnungOeffnen(ebene, zustand, aktionen, { titel: TEXTE.belohnung.manna, truhe: null, manna: true, karten: r.karten, spenden: r.spenden, segen: r.segen });
    neueKartenZeigen(zustand, r.karten, ANIMATION.neueKarteNachBelohnungMs);
    moseBlaseWartet = true;
    kartenAktualisieren(zustand); anzeigen(); sichern();
  },
  automatisieren(m) {
    if (!automatisieren(zustand, ministryFuer(zustand, m.id) || m)) return; // ab 0.69.0: frisch
    anzeigen(); sichern();
  },
  ministryOeffnen(m) { if (m) ministryKarteOeffnen(ebene, ministryFuer(zustand, m.id), zustand, aktionen); },
  prestigeOeffnen() { prestigeOeffnen(ebene, zustand, aktionen); },
  // ab 0.21.0: erst die Prestige-Animation, beim Höhepunkt läuft der eigentliche Neustart (prestigeAusfuehren)
  // ab 0.35.0: danach öffnet sich die Seite „Neuer Durchlauf“ (Schleife unten, sobald kein Fenster mehr offen ist)
  prestige() {
    if (!kannPrestige(zustand)) return;
    prestigeAnimieren(() => aktionen.prestigeAusfuehren());
  },
  prestigeAusfuehren() {
    const mitSchoepfung = schoepfungAktiv(zustand) && zustand.lauf.ministries[zustand.lauf.schoepfung].stufe > 0; // vor dem Zurücksetzen
    const r = prestige(zustand, MINISTRIES, spielZufall(zustand)); // ab 0.58.2: fester Zufall pro Spielstand
    if (!r) return;
    if (mitSchoepfung) ichbinGezaehlt('prestiges'); // ab 1.41.0
    feuerZuruecksetzen(); // ab 1.5.2: Pfingstfeuer gehört zum alten Durchlauf
    prestigeZeitSenden(); // ab 0.23.0: Zeiten fürs Balancing, unsichtbar
    questSichern(zustand); // neuer Lauf = neue Quests (Lukas, ab 0.19.0)
    passXp(zustand, 'prestige'); // Pass-XP (ab 0.23.0)
    schliessen();
    ansichten = weltBauen(inhalt, welt, aktive(), aktionen);
    anzeigen(); sichern();
    const erstes = aktive()[0];
    if (erstes) setTimeout(() => fliegen(ansichten, erstes.id, TEXTE.flug.segen(r.segen), 'segen'), ANIMATION.segenFlugNachPrestigeMs);
    // ab 0.67.0 (Wunsch Lukas): Meilenstein erreicht → geschenkte Truhe gleich mit öffnen, Karten im selben Belohnungs-Fenster
    const m = meilensteinAbholen(zustand, zustand.dauerhaft.prestige, spielZufall(zustand));
    if (m) sichern();
    const karten = m ? [...r.karten, ...m.karten] : r.karten;
    if (karten.length) {
      belohnungOeffnen(ebene, zustand, aktionen, { titel: m ? TEXTE.belohnung.prestigeMitTruhe(TEXTE.shop.truhen[m.truhe]?.name || m.truhe) : TEXTE.belohnung.prestige,
        truhe: m ? m.truhe : null, karten, spenden: m ? m.spenden : 0 });
    }
    // ab 0.22.0: große neue Karte, wenn die Prestige-Animation ausgeblendet hat (läuft noch bis prestigeMs)
    neueKartenZeigen(zustand, karten, ANIMATION.prestigeMs - ANIMATION.prestigeWechselMs + ANIMATION.neueKarteNachBelohnungMs);
  },
  // ab 0.67.0 (Wunsch Lukas): verpasste Meilenstein-Truhe im Prestige-Fenster abholen (geschenkt, zählt nicht für Quest/Pass – Vorschlag Claude)
  meilensteinAbholen(nr) {
    const m = meilensteinAbholen(zustand, nr, spielZufall(zustand));
    if (!m) return;
    anzeigen(); sichern();
    const name = TEXTE.shop.truhen[m.truhe]?.name || m.truhe;
    truhenShowZeigen(zustand, { truhe: m.truhe, aufgewertet: null, karten: m.karten }, (ganz) => {
      belohnungOeffnen(ebene, zustand, aktionen, { titel: TEXTE.belohnung.truhe(name), truhe: m.truhe, karten: m.karten, spenden: m.spenden, nachShow: true });
      if (!ganz) neueKartenZeigen(zustand, m.karten, ANIMATION.neueKarteNachBelohnungMs);
    });
  },
  // Seite „Neuer Durchlauf“ (ab 0.35.0, Wunsch Lukas): eigene Auswahl übernehmen, Welt neu bauen
  auswahlBestaetigen(ids, charaktere) { // ab 0.38.0 mit den gewählten Charakteren
    if (!auswahlBestaetigen(zustand, MINISTRIES, ids, charaktere)) { kartenAktualisieren(zustand); return; }
    questSichern(zustand); // Gabe der Kinderkirche / Prüfung „Nur 1 Quest“ gleich berücksichtigen
    schliessen();
    ansichten = weltBauen(inhalt, welt, aktive(), aktionen);
    anzeigen(); sichern();
  },
  // Josua (ab 0.35.0): Prüfung neu würfeln / streichen
  pruefungWuerfeln(i) { if (pruefungNeuWuerfeln(zustand, MINISTRIES, i, spielZufall(zustand))) { kartenAktualisieren(zustand); sichern(); } },
  pruefungStreichen(i) { if (pruefungStreichen(zustand, i)) { kartenAktualisieren(zustand); sichern(); } },
  pruefungMauern(i) { if (pruefungMauern(zustand, i)) { kartenAktualisieren(zustand); anzeigen(); sichern(); } }, // ab 0.88.1, Josua
  // Event-Knopf (ab 0.24.0, Wunsch Lukas): wechselt in den Event-Lauf (eigener Spielstand, js/event.js)
  // ab 0.50.0: je laufendem Event ein Knopf (Wunsch Lukas: Rave Night parallel zu Weihnachten)
  // Angekündigte Events (ankuendigungAb): Knopf mit Schild „bald“, Tippen zeigt nur den Start-Hinweis
  eventSichtbar() {
    const knopf = (e, bald) => ({ id: e.id, bilder: e.bilder, name: eventTexte(e)?.knopf || e.id, bald: bald ? eventTexte(e)?.bald?.schild || '' : '' });
    const mitUhr = (e) => { // ab 0.51.0 (Wunsch Lukas: Countdown): Schild „noch 47:12“ am Knopf laufender Events mit countdown
      const k = knopf(e, false);
      if (e.countdown && eventTexte(e)?.countdown) {
        const min = Math.max(0, Math.floor((Date.parse(e.ende) - Date.now()) / 60000));
        k.bald = eventTexte(e).countdown.knopf(`${Math.floor(min / 60)}:${String(min % 60).padStart(2, '0')}`);
      }
      return k;
    };
    return [...laufendeEvents().map(mitUhr), ...angekuendigteEvents().map((e) => knopf(e, true))];
  },
  eventOeffnen(id) {
    const bald = angekuendigteEvents().find((x) => x.id === id);
    if (bald) { const B = eventTexte(bald).bald; persoenlicheMeldungZeigen(ebene, { titel: B.titel, text: B.text, knopf: B.knopf }); return; }
    const e = laufendesEvent(id);
    if (!e) return;
    sichernJetzt(); wolke.hintergrund(); // ab 1.17.0: sofort (danach speichert nichts mehr)
    try { localStorage.setItem('idlechurch_modus', e.id); } catch { return; }
    uebernimmt = true; // nichts mehr speichern, Seite lädt neu
    location.reload();
  },
  // Rangliste-Belohnung (ab 0.24.0): beim Server abholen (je Konto einmal), dann gutschreiben
  belohnungAbholen() {
    const d = eventBelohnungDaten;
    if (!d || d.status === 'laedt') return;
    d.status = 'laedt';
    const versucht = belohnungVersuchMerken(zustand, d.event); sichernJetzt(); // ab 0.35.2: vor dem Abholen merken (siehe eventlauf.js)
    eventBelohnungAbholen(wolke.token(), d.event.id)
      .then((r) => {
        const art = belohnungAntwort(zustand, d.event, r, versucht); // ab 1.13.0: nur ein Versuch von früher zählt
        if (art === 'fehler') { d.status = 'fehler'; return; }
        if (art === 'markieren') { belohnungNurMarkieren(zustand, d.event); eventSchliessen(); eventBelohnungDaten = null; anzeigen(); sichern(); return; }
        // ab 1.8.0 (Balancing-Prüfung): kommt nach der Server-Antwort, also außerhalb der gemessenen Aktion → eigene Quelle
        const g = nutzung.messen('eventrangliste', () => belohnungGeben(zustand, d.event, d.staffel, Math.random, d.platz)); // Platz zählt für den Erfolg „Events in den Top 10“ (ab 0.33.0)
        eventSchliessen(); eventBelohnungDaten = null;
        if (g) {
          belohnungOeffnen(ebene, zustand, aktionen, { titel: eventTexte(d.event).belohnung.abgeholt, truhe: null, karten: g.karten, spenden: 0, segen: g.segen });
          neueKartenZeigen(zustand, g.karten, ANIMATION.neueKarteNachBelohnungMs);
        }
        anzeigen(); sichern();
      })
      .catch(netzOderMelden('eventrangliste', () => { d.status = 'fehler'; }));
  },
  ranglisteOeffnen() {
    const daten = { status: 'laedt', liste: [], hatName: wolke.angemeldet() }; // hatName = eingeloggt (ab 0.21.0)
    // ab 0.89.1: Tab „Koop“ (Koop-Rangliste, vorher im Koop-Fenster) nur mit Schalter multiplayer
    Object.assign(daten, { koopAn: schalterAn('multiplayer'), reiter: 'prestige', koop: null });
    ranglisteDaten = daten;
    ranglisteOeffnen(ebene, zustand, aktionen, daten);
    lesenKonten(wolke.token(), REGELN.ranglisteAnzahl)
      .then((liste) => { daten.status = 'fertig'; daten.liste = liste; })
      .catch(netzOderMelden('rangliste', () => { daten.status = 'fehler'; }))
      .finally(() => kartenAktualisieren(zustand));
  },
  ranglisteReiter(reiter) { // ab 0.89.1: Tabs Prestige | Koop
    const daten = ranglisteDaten;
    if (!daten || !daten.koopAn || (reiter !== 'prestige' && reiter !== 'koop')) return;
    daten.reiter = reiter;
    if (reiter === 'koop' && !daten.koop) return aktionen.koopListe('woche');
    kartenAktualisieren(zustand);
  },
  koopListe(art) { // ab 0.97.0: im Tab „Koop“ Diese Woche | Bestzeit (je erst beim Antippen geladen)
    const daten = ranglisteDaten;
    if (!daten || !daten.koopAn || (art !== 'woche' && art !== 'bestzeit')) return;
    daten.koop = daten.koop || { art, woche: null, bestzeit: null };
    daten.koop.art = art;
    const k = daten.koop;
    if (!k[art] || k[art].status === 'fehler') {
      k[art] = { status: 'laedt', liste: [] };
      const lesen = art === 'woche' ? koopWocheLesen : koopRanglisteLesen;
      lesen(wolke.token(), KOOP.ranglisteAnzahl)
        .then((r) => { k[art] = art === 'woche' ? { status: 'fertig', ...r } : { status: 'fertig', liste: r }; })
        .catch(netzOderMelden('koopliste', () => { k[art] = { status: 'fehler', liste: [] }; }))
        .finally(() => kartenAktualisieren(zustand));
    }
    kartenAktualisieren(zustand);
  },
  profilOeffnen(name, ich) { // Profil-Karte (ab 0.34.0): Spieler in der Rangliste antippen
    const gestaltet = schalterAn('profilkarte'); // ab 0.82.0: Profil-Karte gestalten (erst 'tester')
    const daten = { name, ich: ich === true, status: 'laedt', profil: null, gestalten: gestaltet };
    profilOeffnen(ebene, zustand, aktionen, daten);
    // die eigene Karte zeigt die Auswahl von diesem Gerät sofort (der Server kennt sie erst nach dem Speichern in der Wolke)
    const eigen = daten.ich ? { eigeneKarte: zustand.dauerhaft.profilKarte, eigeneVoegel: zustand.dauerhaft.voegel } : {};
    profilLesen(name)
      .then((roh) => { daten.profil = profilAufbereiten(roh, { gestaltet, ...eigen }); daten.status = daten.profil ? 'fertig' : 'fehler'; })
      .catch(netzOderMelden('profil', () => { daten.status = 'fehler'; }))
      .finally(() => kartenAktualisieren(zustand));
  },
  // ab 0.82.0 (Wunsch Lukas 10.12.2026): eigene Profil-Karte gestalten
  // ab 1.12.0 (Wunsch Lukas 20.12.2026): Jünger-Rätsel der Jüngerschaftsschule (Schalter 'juengerschule')
  raetselOeffnen() { if (raetselAn()) raetselOeffnen(ebene, zustand, aktionen); },
  // ab 1.15.0 (Wunsch Lukas 21.12.2026): Minispiel Himmelfahrt (Schalter 'himmelfahrt'), Bestwert lokal + Online-Rangliste
  // ab 1.24.0 (Wunsch Lukas 24.12.2026): Weihnachtsaktion „Die Heilige Nacht“ (Schalter 'heiligenacht', 24.–26.12.)
  heiligenachtOeffnen() {
    if (!heiligenachtLaeuft()) return;
    begruesst(zustand);
    heiligenachtDaten = { phase: 'krippe', neu: [] };
    heiligenachtOeffnen(ebene, zustand, aktionen, heiligenachtDaten);
    sichern();
  },
  heiligenachtGeschenk(id) {
    Object.assign(heiligenachtDaten, { phase: 'geschenk', id, tipps: 0, offen: false });
    kartenAktualisieren(zustand);
  },
  // Paket antippen: beim letzten Mal wird sofort gutgeschrieben und gesichert, erst danach läuft die Animation
  heiligenachtTippen() {
    const d = heiligenachtDaten;
    if (d.phase !== 'geschenk' || d.offen) return;
    d.tipps += 1;
    if (d.tipps < HEILIGENACHT.tippsBisOffen) { spielen('boosterReissen'); kartenAktualisieren(zustand); return; }
    const r = geschenkAuspacken(zustand, d.id);
    if (!r) { aktionen.heiligenachtWeiter(); return; }
    sichernJetzt();
    d.offen = true; d.ergebnis = r;
    spielen('boosterEpisch');
    kartenAktualisieren(zustand);
    setTimeout(() => { if (d === heiligenachtDaten && d.offen) { d.offen = false; d.phase = 'auftritt'; kartenAktualisieren(zustand); anzeigen(); } }, ANIMATION.geschenkSpringtMs);
  },
  // Weg der Weisen: Etappe im Minispiel reiten. versuche = Fehlversuche am Stück (geben Trost-Leben)
  heiligenachtWeiser(id) {
    const d = heiligenachtDaten;
    if (d.phase === 'ritt') return;
    Object.assign(d, { phase: 'ritt', versuche: d.id === id ? d.versuche || 0 : 0, id, neu: [] });
    sternrittLaufen(zustand, d, {
      ton: spielen,
      fehlt: () => { d.phase = 'krippe'; kartenAktualisieren(zustand); hinweisZeigen(ebene, SYMBOLE.offline, TEXTE.heiligenacht.ritt.fehlt, TEXTE.heiligenacht.ritt.fehltText, null); },
      fertig: (lauf) => {
        const r = rittGeschafft(zustand, lauf);
        if (r) { sichernJetzt(); Object.assign(d, { phase: 'auftritt', ergebnis: r, versuche: 0 }); }
        else if (lauf.geschafft) d.phase = 'krippe'; // Aktion währenddessen zu Ende gegangen
        else Object.assign(d, { phase: 'rast', versuche: (d.versuche || 0) + 1 });
        kartenAktualisieren(zustand); anzeigen();
      },
    });
  },
  heiligenachtWeiter() {
    const d = heiligenachtDaten;
    Object.assign(d, { phase: 'krippe', neu: d.phase === 'auftritt' ? d.ergebnis.figuren : [], datei: null, fehler: false });
    if (d.neu.length) spielen('segen');
    kartenAktualisieren(zustand);
  },
  heiligenachtGruss() {
    const d = heiligenachtDaten, T = TEXTE.heiligenacht;
    Object.assign(d, { phase: 'gruss', datei: null, fehler: false });
    kartenAktualisieren(zustand);
    karteMalen(grussLeinwand(), figurenDa(zustand), { gross: T.karteGross, klein: T.karteKlein })
      .then((datei) => { d.datei = datei; }, () => { d.fehler = true; })
      .finally(() => { if (d === heiligenachtDaten) kartenAktualisieren(zustand); });
  },
  // Der persönliche Einladungslink steckt im Gruß (Schalter 'werben'), sonst der normale Teilen-Link
  heiligenachtSenden() {
    const T = TEXTE.heiligenacht;
    if (!heiligenachtDaten.datei) return;
    karteTeilen(heiligenachtDaten.datei, T.grussNachricht(werbenLink(schalterAn('werben') && wolke.angemeldet() ? wolke.ansicht.benutzername : '')),
      () => hinweisZeigen(ebene, SYMBOLE.teilen, T.grussGespeichert, T.grussGespeichertText, null));
  },
  tempelOeffnen() {
    if (!tempelAn()) return;
    tempelDaten = { phase: 'start', ergebnis: null, rangliste: { status: 'laedt', liste: [] }, angemeldet: wolke.angemeldet() };
    tempelOeffnen(ebene, zustand, aktionen, tempelDaten);
    const daten = tempelDaten;
    tempelSenden().then(() => tempelRanglisteLaden(daten));
  },
  tempelStart() {
    const daten = tempelDaten;
    if (!tempelAn() || !daten || daten.phase === 'lauf') return;
    const werten = (lauf) => {
      daten.ergebnis = tempelAbschliessen(zustand, lauf);
      if (wolke.angemeldet()) punkteVormerken(zustand, daten.ergebnis.punkte);
      sichern();
    };
    tempelLaufen(zustand, daten, Math.floor(Math.random() * 2 ** 32), {
      fertig(lauf) {
        werten(lauf);
        daten.phase = 'ende';
        spielen('faehigkeit');
        kartenAktualisieren(zustand);
        tempelSenden().then(() => tempelRanglisteLaden(daten)); // erst melden, dann lesen
      },
      abbruch(lauf) { if (lauf.punkte > 0) { werten(lauf); tempelSenden(); } }, // Fenster mitten im Lauf zu: Punkte zählen trotzdem
      ereignis(r) { if (r.teil) spielen('levelHoch'); else if (r.reihen) spielen('segen'); else if (r.gelegt) spielen('rittSprung'); },
    });
  },
  tempelUebersicht() {
    if (!tempelDaten || tempelDaten.phase === 'lauf') return;
    tempelDaten.phase = 'start';
    kartenAktualisieren(zustand);
  },
  himmelfahrtOeffnen() {
    if (!himmelfahrtAn()) return;
    himmelfahrtDaten = { phase: 'start', ergebnis: null, rangliste: { status: 'laedt', liste: [] }, angemeldet: wolke.angemeldet() };
    himmelfahrtOeffnen(ebene, zustand, aktionen, himmelfahrtDaten);
    const daten = himmelfahrtDaten;
    himmelfahrtSenden().then(() => himmelfahrtRanglisteLaden(daten));
  },
  himmelfahrtStart() {
    const daten = himmelfahrtDaten;
    if (!himmelfahrtAn() || !daten || daten.phase === 'lauf') return;
    himmelfahrtLaufen(zustand, daten, Math.floor(Math.random() * 2 ** 32), (lauf) => {
      daten.ergebnis = laufAbschliessen(zustand, lauf);
      daten.phase = 'ende';
      spielen('faehigkeit');
      if (wolke.angemeldet()) hoeheVormerken(zustand, daten.ergebnis.hoehe);
      sichern();
      kartenAktualisieren(zustand);
      // erst melden, dann lesen – so steht der neue Wert schon in der Liste
      himmelfahrtSenden().then(() => himmelfahrtRanglisteLaden(daten));
    }, (r) => { if (r.gesammelt.length) spielen('einsammeln'); });
  },
  himmelfahrtUebersicht() {
    if (!himmelfahrtDaten || himmelfahrtDaten.phase === 'lauf') return;
    himmelfahrtDaten.phase = 'start';
    kartenAktualisieren(zustand);
  },
  raetselFeld(i) {
    if (!raetselAn() || !feldTippen(zustand, i)) return;
    const r = aktuellesRaetsel(zustand);
    if (raetselPruefen(r).geloest) {
      const ergebnis = raetselAbschliessen(zustand);
      if (ergebnis) {
        raetselFertigZeigen(r, ergebnis); spielen('faehigkeit');
        // ab 1.14.0: nächstes (schwereres) Rätsel schon während „Geschafft“ erzeugen, nicht erst beim Tipp auf Weiter
        raetselVorbereiten(zustand); // ab 1.17.0 (B5): im Web Worker, ruckelt nicht mehr
      }
    }
    kartenAktualisieren(zustand); sichern();
  },
  raetselLeeren() { raetselLeeren(zustand); kartenAktualisieren(zustand); sichern(); },
  raetselWeiter() { raetselWeiter(); kartenAktualisieren(zustand); },
  profilGestaltenOeffnen() {
    if (!schalterAn('profilkarte')) return;
    profilGestaltenOeffnen(ebene, zustand, aktionen, { gespielt: gespielteEvents(zustand.dauerhaft, eventStaendeLesen()) });
  },
  profilKarteAendern(was, id, art) {
    const d = zustand.dauerhaft;
    const geaendert = was === 'hintergrund' ? hintergrundWaehlen(d, id, gespielteEvents(d, eventStaendeLesen()))
      : was === 'karte' ? karteUmschalten(d, art, id)
        : was === 'vogel' ? vogelWaehlen(d, id) : false;
    if (!geaendert) return;
    sichern();
    kartenAktualisieren(zustand);
  },
  einstellungenOeffnen() { einstellungenOeffnen(ebene, zustand, aktionen, { konto: wolke.ansicht, version: aktuelleVersion(), nutzungAn: nutzung.an, klangAn: klang.an, ladeDreiAn: dreieinigkeitGeschafft(zustand) ? () => ladebild() === DREIEINIGKEIT.ladebildschirm : null, teilen: schalterAn('teilen'), qrcode: schalterAn('qrcode'), werben: { an: schalterAn('werben'), name: werben.gemerkt() } }); },
  // ab 1.19.0 (Wunsch Lukas): Freunde einladen – Fenster, Link teilen, Segen abholen, Werber nachtragen
  werbenOeffnen() {
    if (!schalterAn('werben')) return;
    werben.ansicht.meldung = null; werben.ansicht.vorschlag = werben.gemerkt();
    werbenOeffnen(ebene, zustand, aktionen, { konto: wolke.ansicht, werben: werben.ansicht });
    werben.laden().then((stand) => { kartenAktualisieren(zustand); werbenNachholen(stand); werbenKartePruefen(); });
  },
  werbenTeilen() {
    const T = TEXTE.einstellungen;
    werben.teilen(wolke.ansicht.benutzername, T.teilenText, (ok) => hinweisZeigen(ebene, SYMBOLE.teilen, ok ? T.teilenKopiert : T.teilenGehtNicht, ok ? T.teilenKopiertText : T.teilenGehtNichtText, null));
  },
  werbenAbholen() {
    const a = werben.ansicht;
    if (a.arbeitet) return;
    a.arbeitet = true; a.meldung = null;
    const konto = wolke.ansicht.benutzername;
    let segen = 0;
    // erst den frischen Stand holen: daran erkennt das Spiel später, ob eine Antwort verloren ging
    werben.laden().then((stand) => {
      if (!stand) return { fehler: 'offline' };
      segen = abholNachholen(zustand, stand, konto);
      abholVersuchMerken(zustand, stand, konto);
      sichernJetzt();
      return werben.abholen();
    }).then((r) => {
      a.arbeitet = false;
      if (r?.ok) segen += abholenGutschreiben(zustand, r.prestiges);
      else a.meldung = r?.fehler || 'fehler';
      sichernJetzt(); anzeigen(); // der Server hat es schon als abgeholt gemerkt
      if (r?.ok) werben.laden().then(() => kartenAktualisieren(zustand));
      if (segen > 0) werbenSegenZeigen(segen);
      else kartenAktualisieren(zustand);
    });
  },
  werbenEintragen(name) {
    const a = werben.ansicht;
    const n = String(name ?? '').trim();
    if (a.arbeitet || !n) return;
    a.arbeitet = true; a.meldung = null; a.vorschlag = n;
    const versucht = eintragVersuchMerken(zustand, wolke.ansicht.benutzername);
    sichernJetzt();
    werben.eintragen(n, zustand.dauerhaft.prestige).then((r) => {
      a.arbeitet = false;
      if (!r?.ok) {
        eintragAbgelehnt(zustand, r, versucht); sichern();
        a.meldung = r?.fehler || 'fehler'; kartenAktualisieren(zustand);
        if (r?.fehler === 'schon') werben.laden().then(werbenNachholen);
        return;
      }
      werbenWillkommen(r.werber || n);
    });
  },
  // ab 0.84.0 (Wunsch Lukas): Spiel teilen – Teilen-Menü, sonst Link kopieren (Hinweis)
  spielTeilen() {
    const T = TEXTE.einstellungen;
    teilen.teilen((ok) => hinweisZeigen(ebene, SYMBOLE.teilen, ok ? T.teilenKopiert : T.teilenGehtNicht, ok ? T.teilenKopiertText : T.teilenGehtNichtText, null));
  },
  // ab 0.93.0 (Wunsch Lukas): QR-Code scannen (Einstellungen) → Bonus-Code einlösen
  qrScannen() {
    if (!schalterAn('qrcode')) return;
    let stopp = () => {};
    const ui = scannerZeigen(ebene, () => stopp());
    stopp = scannen(ui.video, (text) => { ui.weg(); codeVerarbeiten(codeAusText(text)); }, () => {
      ui.weg();
      hinweisZeigen(ebene, SYMBOLE.segen, TEXTE.codes.keineKamera, TEXTE.codes.keineKameraText, null);
    });
  },
  ladebildUmschalten() { ladebildSetzen(ladebild() === DREIEINIGKEIT.ladebildschirm ? '' : DREIEINIGKEIT.ladebildschirm); kartenAktualisieren(zustand); }, // ab 1.0.0
  musikUmschalten() { klang.musikUmschalten(); kartenAktualisieren(zustand); }, // ab 0.59.0
  soundsUmschalten() { klang.soundsUmschalten(); kartenAktualisieren(zustand); }, // ab 0.59.0
  nutzungUmschalten() { nutzung.umschalten(); kartenAktualisieren(zustand); }, // Schalter „Nutzungsdaten teilen“ (ab 0.25.0)
  kontoAktion(name, werte) { wolke.aktion(name, werte); }, // Knöpfe/Formulare im Konto-Bereich (ab 0.21.0)
  shopOeffnen() {
    if (kartenshopSichern(zustand, Date.now(), spaeterZufall(zustand))) sichern(); // Karten-Shop (ab 0.25.0): Angebot des Zeitblocks würfeln/merken
    shopOeffnen(ebene, zustand, aktionen);
  },
  // Karten-Shop (ab 0.25.0): 1 Karte kaufen. Zählt nicht für die Quest „Öffne Truhen“ (Lukas). Shop bleibt offen.
  kartenshopKaufen(i) {
    const r = kartenshopKaufen(zustand, i, Date.now(), undefined, spaeterZufall(zustand)); // ab 0.69.0: fester Zufall
    if (r) spielen('shopKaufen');
    if (r) neueKartenZeigen(zustand, r.karten); // „Neue Karte!“, falls die Karte neu ist
    kartenAktualisieren(zustand); anzeigen(); sichern();
  },
  // ab 0.49.0 (Wunsch Lukas): Sortierung auf „Neuer Durchlauf“ dauerhaft merken
  auswahlSortieren(liste, art) { if (sortierungSetzen(zustand, liste, art)) sichern(); kartenAktualisieren(zustand); },
  // ab 1.4.0 (Wunsch Lukas): Vorlagen auf „Neuer Durchlauf“ (Ministries + Charaktere); true = gespeichert
  vorlageSpeichern(name, ministries, charaktere, i) { const ok = vorlageSpeichern(zustand, name, ministries, charaktere, i); if (ok) sichern(); kartenAktualisieren(zustand); return ok; },
  vorlageUmbenennen(i, name) { const ok = vorlageUmbenennen(zustand, i, name); if (ok) sichern(); kartenAktualisieren(zustand); return ok; },
  vorlageLoeschen(i) { const ok = vorlageLoeschen(zustand, i); if (ok) sichern(); kartenAktualisieren(zustand); return ok; },
  // Karten-Shop (ab 0.33.0, Wunsch Lukas): alle 3 Felder gegen Segen neu würfeln
  kartenshopRerollen() {
    if (kartenshopRerollen(zustand, Date.now(), spielZufall(zustand))) { spielen('neuWuerfeln'); kartenshopWechselZeigen(); }
    kartenAktualisieren(zustand); anzeigen(); sichern();
  },
  truheKaufen(id, epischId = null) {
    const truhe = truheFuer(id);
    // ab 0.41.0: eigener Wurf für die Aufwertung; ab 0.53.0: epischId = abgegebene epische Karte (Goldtruhe)
    // ab 0.58.2 (Wunsch Lukas): fester Zufall pro Spielstand – alte Sicherung zurückholen und neu öffnen gibt dasselbe
    const zufall = spielZufall(zustand);
    const r = truheKaufen(zustand, truhe, zufall, zufall(), epischId);
    if (!r) return;
    questZaehlen(zustand, 'truhen');
    passXp(zustand, 'truhe'); // Pass-XP (ab 0.23.0)
    anzeigen(); sichern();
    const endId = r.aufgewertet || id;
    const name = TEXTE.shop.truhen[endId]?.name || endId;
    // ab 0.41.0 (Wunsch Lukas): erst die Truhen-Show, danach die Übersicht wie bisher.
    // Große „Neue Karte!“ nur, wenn übersprungen – sonst wurde jede Karte schon groß gezeigt.
    truhenShowZeigen(zustand, { truhe: id, aufgewertet: r.aufgewertet, karten: r.karten }, (ganz) => {
      belohnungOeffnen(ebene, zustand, aktionen, { titel: TEXTE.belohnung.truhe(name), truhe: endId, karten: r.karten, spenden: r.spenden, nachShow: true, ausShop: true });
      if (!ganz) neueKartenZeigen(zustand, r.karten, ANIMATION.neueKarteNachBelohnungMs);
    });
  },
  korbAbholen() {
    const r = korbAbholen(zustand, Date.now(), spielZufall(zustand));
    if (!r) return;
    questZaehlen(zustand, 'truhen'); // der stündliche Korb zählt mit (Lukas)
    questZaehlen(zustand, 'kollekte'); // Quest „Sammel den Kollektenkorb ein“ (ab 0.68.0)
    passXp(zustand, 'korb'); // Pass-XP (ab 0.23.0)
    belohnungOeffnen(ebene, zustand, aktionen, { titel: TEXTE.belohnung.truhe(TEXTE.shop.korb.name), truhe: 'korb', karten: r.karten, spenden: 0, segen: r.segen });
    neueKartenZeigen(zustand, r.karten, ANIMATION.neueKarteNachBelohnungMs); // ab 0.22.0
    anzeigen(); sichern();
  },
  sammlungOeffnen(bereich) { sammlungOeffnen(ebene, zustand, aktionen, bereich); }, // bereich ab 0.21.0: 'ministry' | 'charakter'
  erfolgeOeffnen() { erfolgeOeffnen(ebene, zustand, aktionen); },
  erfolgOeffnen(id) { erfolgOeffnen(ebene, zustand, aktionen, id); },
  erfolgEinsammeln(id) {
    const r = erfolgAbholen(zustand, id, spielZufall(zustand));
    if (!r) return;
    // ab 0.33.0: Stufen mit Karte zeigen das Belohnungs-Fenster (Karte + Segen) und „Neue Karte!“
    if (r.karten.length) {
      belohnungOeffnen(ebene, zustand, aktionen, { titel: TEXTE.erfolge.karteBelohnungTitel(r.nr), truhe: null, karten: r.karten, spenden: 0, segen: r.segen });
      neueKartenZeigen(zustand, r.karten, ANIMATION.neueKarteNachBelohnungMs);
    } else spielen('belohnung'); // ab 0.59.0
    kartenAktualisieren(zustand); anzeigen(); sichern();
  },
  spendenOeffnen() { spendenOeffnen(ebene, zustand, aktionen); },
  charakterOeffnen(ma) { if (ma) charakterKarteOeffnen(ebene, ma, zustand, aktionen); },
  // König David (ab 0.9.0-6): Segen über dem Kopf antippen → fliegt zum Konto, neuer Countdown
  zeitSegenEinsammeln(ma, von) {
    const segen = zeitSegenAbholen(zustand, ma, Date.now());
    if (segen > 0) { segenZumKonto(rahmen, zustand, von, segen); kartenAktualisieren(zustand); anzeigen(); sichern(); }
  },
  // Timotheus (ab 0.18.0): Spenden über dem Kopf antippen → Betrag fliegt über dem ersten Ministry hoch, neuer Countdown
  zeitSpendenEinsammeln(ma) {
    const betrag = zeitSpendenAbholen(zustand, ma, Date.now(), aktive());
    const erstes = aktive().find((m) => zustand.lauf.ministries[m.id]?.stufe > 0);
    if (betrag > 0 && erstes) { fliegen(ansichten, erstes.id, '+' + zahl(betrag)); spielen('belohnung'); }
    kartenAktualisieren(zustand); anzeigen(); sichern();
  },
  // Isaak (ab 0.57.0): fertigen Brunnen antippen → Bonus fliegt über dem ersten Ministry hoch, neuer Countdown
  brunnenGraben(ma) {
    const nr = brunnenGraben(zustand, ma, Date.now());
    if (!nr) return;
    spielen('brunnen');
    const p = faktor(brunnenProzent(zustand, aktivesLevel(zustand, ma.id), ma) * (nr === ma.rehobot ? 2 : 1));
    const erstes = aktive().find((m) => zustand.lauf.ministries[m.id]?.stufe > 0);
    if (erstes) fliegen(ansichten, erstes.id, nr === ma.rehobot ? TEXTE.welt.brunnenRehobot(p) : TEXTE.welt.brunnenFertig(nr, p));
    kartenAktualisieren(zustand); anzeigen(); sichern();
  },
  // Jakob (ab 0.57.0): Belohnung über dem Kopf antippen → Fenster „Lea“ bzw. „Rahel“ mit Segen und Karten, neuer Dienst
  dienstEinsammeln(ma) {
    const r = jakobAbholen(zustand, ma, Date.now(), spielZufall(zustand));
    if (!r) return;
    const W = TEXTE.welt;
    belohnungOeffnen(ebene, zustand, aktionen, { titel: r.rahel ? W.dienstRahelTitel : W.dienstLeaTitel, truhe: null, karten: r.karten, spenden: 0, segen: r.segen });
    if (r.karten.length) neueKartenZeigen(zustand, r.karten, ANIMATION.neueKarteNachBelohnungMs);
    kartenAktualisieren(zustand); anzeigen(); sichern();
  },
  // Bibel-Karren (ab 0.15.0): Karren auf dem Weg antippen → Segen fliegt zum Konto, Karren verschwindet
  karrenEinsammeln(von) {
    const ort = von.getBoundingClientRect(); // vor dem Ausblenden merken, von dort fliegt der Segen los
    const segen = karrenEinsammeln(zustand, Date.now());
    if (segen > 0) questZaehlen(zustand, 'karren');
    if (segen > 0) { karrenAbfahren(von); spielen('einsammeln'); segenZumKonto(rahmen, zustand, { getBoundingClientRect: () => ort }, segen); kartenAktualisieren(zustand); anzeigen(); sichern(); }
  },
  // Pfarrer auf der Straße (ab 0.29.0): die Ansicht fragt, ob er losgehen darf, meldet den Start und das Antippen
  pfarrerFaellig() { return pfarrerFaellig(zustand, Date.now()); },
  pfarrerLos() { pfarrerLosgehen(zustand, Date.now()); sichern(); },
  pfarrerAntippen(von) {
    const segen = pfarrerAntippen(zustand, Date.now());
    if (segen > 0) questZaehlen(zustand, 'pfarrer'); // Quest „Sammel Segen vom Pfarrer“ (ab 0.68.0)
    if (segen > 0) { segenZumKonto(rahmen, zustand, von, segen); kartenAktualisieren(zustand); anzeigen(); sichern(); }
    return segen;
  },
  // Vogel-Update (ab 0.33.0, Wunsch Lukas): Vogel angetippt – erstes Mal = Art entdeckt (Erfolg „Entdeckte Vogelarten“).
  // Rückgabe für die Sprechblase: { neu, anzahl, gesamt }
  vogelEntdecken(id, zaehlen = true) {
    const neu = vogelEntdecken(zustand.dauerhaft, id, Date.now()); // ab 0.63.0 mit Tag (Vogelkunde-Buch)
    const quest = zaehlen && questZaehlen(zustand, 'voegel'); // ab 0.69.0: derselbe Vogel zählt nur einmal // Quest „Tippe Vögel an“ (ab 0.68.0): jeder Vogel zählt
    if (quest && !neu) { anzeigen(); sichern(); }
    if (neu) spielen('vogel');
    if (neu) { kartenAktualisieren(zustand); anzeigen(); sichern(); }
    return { neu, anzahl: entdeckteVoegel(zustand.dauerhaft), gesamt: VOGEL_ANZAHL };
  },
  // Daniel (ab 0.10.0-4): Karte über dem Kopf antippen → fliegt zum Karten-Knopf, neuer Countdown.
  // Wird dabei eine Karte neu freigeschaltet, erscheint sie groß in der Mitte (ab 0.22.0; vorher Hinweis oben).
  zeitKartenEinsammeln(ma, von) {
    const karten = zeitKartenAbholen(zustand, ma, Date.now(), spielZufall(zustand));
    if (!karten.length) return;
    karteZurLeiste(rahmen, von, kartenSumme(karten));
    // ab 0.22.0 (Wunsch Lukas): statt des Hinweises oben kommt die neue Karte groß in die Mitte, sobald die Karte unten angekommen ist
    neueKartenZeigen(zustand, karten, ANIMATION.karteZurLeisteMs);
    kartenAktualisieren(zustand); anzeigen(); sichern();
  },
  // Quest-Truhe (ab 0.19.0): geschaffte Quest antippen → Truhe öffnet sich, nächste Quest
  questTruheOeffnen(i) { // ab 0.19.3: i = welche der 3 Quests
    const r = questTruheOeffnen(zustand, i, spielZufall(zustand));
    if (!r) {
      // ab 0.56.0 (Feedback #12, Variante a Lukas): Karren-Quest antippen scrollt zum Karren; ist er unterwegs, kurzer Hinweis
      if (zustand.lauf.quests?.[i]?.art === 'karren' && !hinweisHinscrollen('karren')) {
        hinweisZeigen(ebene, SYMBOLE.karren, TEXTE.quests.karrenUnterwegs, TEXTE.quests.karrenUnterwegsText, null);
      }
      return;
    }
    passXp(zustand, 'questTruhe'); // Pass-XP (ab 0.23.0)
    const weiser = truheDazu(zustand); // ab 1.24.0: Weg der Weisen
    belohnungOeffnen(ebene, zustand, aktionen, { titel: TEXTE.quests.belohnung, truhe: 'holz', karten: r.karten, spenden: r.spenden, segen: r.segen });
    neueKartenZeigen(zustand, r.karten, ANIMATION.neueKarteNachBelohnungMs); // ab 0.22.0
    if (weiser) hinweisZeigen(ebene, bild(ASSETS.heiligenacht(weiser + '-klein'), ''), TEXTE.heiligenacht.hinweisDa, TEXTE.heiligenacht.hinweisDaText, () => aktionen.heiligenachtOeffnen());
    anzeigen(); sichern();
  },
  // Feedback-Button (ab 0.23.0, Wunsch Lukas): nur eingeloggt; Bug/Wunsch + kurzer Text → Supabase (idlechurch_feedback)
  feedbackSichtbar: () => wolke.angemeldet(),
  feedbackOeffnen() { if (wolke.angemeldet()) feedbackOeffnen(ebene, zustand, aktionen, (feedbackOffen = { status: 'bereit' })); },
  feedbackSenden(werte) {
    const daten = offeneArt() === 'feedback' ? feedbackOffen : null;
    const text = String(werte.text || '').trim().slice(0, REGELN.feedbackMaxZeichen);
    if (!daten || !text || !['bug', 'wunsch'].includes(werte.art)) return;
    daten.status = 'sendet'; kartenAktualisieren(zustand);
    feedbackSenden(wolke.token(), werte.art, text, aktuelleVersion() || '', werte.art === 'bug' ? geraetInfo() : '') // ab 0.38.0: Gerät nur bei Bugs
      .then((r) => {
        if (r?.ok) { if (offeneArt() === 'feedback') schliessen(); hinweisZeigen(ebene, SYMBOLE.feedback, TEXTE.feedback.danke, '', null); }
        else daten.status = r?.fehler === 'zu_oft' ? 'zu_oft' : 'fehler';
      })
      .catch(netzOderMelden('feedback', () => { daten.status = 'fehler'; }))
      .finally(() => kartenAktualisieren(zustand));
  },
  // Minispiel-Idee (ab 1.43.0, Wunsch Lukas): Knopf für alle nach der Anleitung, abschicken nur mit Konto (sonst wüsste niemand, wem die Segen gehören)
  spielideeSichtbar: () => schalterAn('spielidee') && !(schalterAn('einstieg') && einstiegSchritt(zustand)),
  spielideeOeffnen() {
    spielideeHinweisFertig();
    spielideeOeffnen(ebene, zustand, aktionen, (spielideeOffen = { angemeldet: wolke.angemeldet(), status: 'bereit' }));
  },
  spielideeSenden(werte) {
    const daten = offeneArt() === 'spielidee' ? spielideeOffen : null;
    const text = String(werte.text || '').trim().slice(0, REGELN.spielidee.maxZeichen);
    if (!daten || !text || daten.status === 'sendet') return;
    daten.status = 'sendet'; kartenAktualisieren(zustand);
    spielideeSenden(wolke.token(), text, !!werte.name, aktuelleVersion() || '')
      .then((r) => {
        if (r?.ok) {
          if (offeneArt() === 'spielidee' && spielideeOffen === daten) schliessen();
          hinweisZeigen(ebene, SYMBOLE.spielidee, TEXTE.spielidee.danke, TEXTE.spielidee.dankeText, null);
        } else daten.status = r?.fehler === 'zu_oft' ? 'zu_oft' : 'fehler';
      })
      .catch(netzOderMelden('spielidee', () => { daten.status = 'fehler'; }))
      .finally(() => kartenAktualisieren(zustand));
  },
  // Pass „Die gute Rase“ (ab 0.23.0, Wunsch Lukas): Symbol rechts unter den Quests öffnet das Fenster
  passOeffnen() { passSichern(zustand, Date.now()); passOeffnen(ebene, zustand, aktionen); },
  // erreichte Stufe abholen: Truhen und Karten im Belohnungs-Fenster, Segen fliegt zum Konto, Spenden/Tempo über den Ministries
  passAbholen(i, von) {
    const r = passAbholen(zustand, i, Date.now(), spielZufall(zustand));
    if (!r) return;
    if (r.karten.length || r.truhe) {
      belohnungOeffnen(ebene, zustand, aktionen, { titel: TEXTE.pass.belohnung(i + 1), truhe: r.truhe, karten: r.karten, spenden: r.spenden, segen: r.segen });
      neueKartenZeigen(zustand, r.karten, ANIMATION.neueKarteNachBelohnungMs);
    } else { spielen('belohnung'); if (r.segen > 0) segenZumKonto(rahmen, zustand, von, r.segen); } // Sound ab 0.59.0
    const erstes = aktive().find((m) => zustand.lauf.ministries[m.id]?.stufe > 0);
    if (r.art === 'spenden' && r.spenden > 0 && erstes) fliegen(ansichten, erstes.id, '+' + zahl(r.spenden));
    if (r.tempo) for (const m of aktive()) if (zustand.lauf.ministries[m.id]?.stufe > 0) fliegen(ansichten, m.id, TEXTE.pass.flug(r.tempo.faktor));
    kartenAktualisieren(zustand); anzeigen(); sichern();
  },
  // ab 0.80.0 (Wunsch Lukas): alle offenen Bonusstufen des Passes abholen – Segen fliegt zum Konto
  passBonusAbholen(von) {
    const r = passBonusAbholen(zustand, Date.now());
    if (!r) return;
    spielen('belohnung');
    if (r.segen > 0) segenZumKonto(rahmen, zustand, von, r.segen);
    kartenAktualisieren(zustand); anzeigen(); sichern();
  },
  // Login-Serie (ab 0.58.0, Wunsch Lukas): Knopf links unter dem Feedback öffnet das Fenster
  loginSerieOeffnen() { loginSerieOeffnen(ebene, zustand, aktionen); },
  // heutigen Tag abholen: wie beim Pass – Truhen/Karten im Belohnungs-Fenster, sonst Segen zum Konto bzw. Spenden über dem Ministry
  loginSerieAbholen(von) {
    const r = loginSerieAbholen(zustand, Date.now(), spielZufall(zustand));
    if (!r) return;
    if (r.karten.length || r.truhe) {
      belohnungOeffnen(ebene, zustand, aktionen, { titel: TEXTE.loginSerie.belohnung(r.tag + 1), truhe: r.truhe, karten: r.karten, spenden: r.spenden, segen: r.segen });
      neueKartenZeigen(zustand, r.karten, ANIMATION.neueKarteNachBelohnungMs);
    } else { spielen('belohnung'); if (r.segen > 0) segenZumKonto(rahmen, zustand, von, r.segen); } // Sound ab 0.59.0
    const erstes = aktive().find((m) => zustand.lauf.ministries[m.id]?.stufe > 0);
    if (r.arten.includes('spenden') && r.spenden > 0 && erstes && !r.truhe) fliegen(ansichten, erstes.id, '+' + zahl(r.spenden));
    if (r.tempo) for (const m of aktive()) if (zustand.lauf.ministries[m.id]?.stufe > 0) fliegen(ansichten, m.id, TEXTE.pass.flug(r.tempo.faktor));
    kartenAktualisieren(zustand); anzeigen(); sichern();
  },
  // ab 0.20.0: Level-Up-Animation auf der Karte (Wunsch Lukas)
  karteAufsteigen(m) { if (karteAufsteigen(zustand, m)) { questZaehlen(zustand, 'ministryLevel'); passXp(zustand, 'karteVerbessert'); kartenAktualisieren(zustand); levelHochZeigen(zustand.dauerhaft.karten[m.id]?.level); anzeigen(); sichern(); } },
  mitarbeiterAufsteigen(ma) { if (mitarbeiterAufsteigen(zustand, ma.id)) { questZaehlen(zustand, 'charakterLevel'); passXp(zustand, 'karteVerbessert'); kartenAktualisieren(zustand); levelHochZeigen(zustand.dauerhaft.mitarbeiter[ma.id]?.level); anzeigen(); sichern(); } },
};
// ab 0.25.0 (Auftrag Lukas): jede Aktion wird für die anonymen Nutzungsdaten gemessen (Quellen/Senken der Währungen)
const nutzung = nutzungEinrichten(zustand, aktionen, aktuelleVersion);
// ab 1.17.0 (Performance-/Stabilitäts-Update, Go Lukas): Abstürze, Fehler und Hänger anonym melden (nur mit Nutzungsdaten an)
const absturz = absturzEinrichten({ aktionen, version: aktuelleVersion, ansicht: offeneArt, darf: nutzung.an });
setTimeout(() => { if (raetselAn()) raetselVorbereiten(zustand); }, 4000); // ab 1.17.0 (B5): erstes Rätsel vorab im Web Worker
const teilen = teilenEinrichten({ nutzungAn: nutzung.an }); // ab 0.84.0: Spiel teilen (anonym gezählt)
// ab 1.35.0 (Wunsch Lukas 31.12.2026): Einstieg neuer Spieler – Anleitung im ersten Durchlauf (Schalter 'einstieg') und anonyme
// Zähler, wie weit neue Spieler kommen (Tabelle idlechurch_einstieg). Gezählt wird auch bei ausgeschaltetem Schalter (Vergleich).
const einstiegAnzeige = einstiegEinrichten();
const einstiegZaehler = einstiegZaehlerEinrichten({ nutzungAn: nutzung.an });
function einstiegAktualisieren() {
  const neu = einstiegMeilensteine(zustand, Date.now());
  if (neu.length) { einstiegZaehler.melden(neu); sichern(); }
  const schritt = schalterAn('einstieg') ? einstiegSchritt(zustand) : null;
  if (!schritt) { einstiegAnzeige.zeigen(null); return; }
  const [m1, m2] = aktive();
  const a1 = m1 && ansichten.get(m1.id);
  const a2 = m2 && ansichten.get(m2.id);
  const ziele = { muenze: a1?.ring, stufe: a1?.eins, bauen: a2?.bauen, auto: a1?.auto, quest: document.querySelector('.quests') };
  einstiegAnzeige.zeigen({
    schritt, text: TEXTE.einstieg.schritte[schritt](m1?.name || '', m2?.name || ''), ziel: ziele[schritt] || null,
    mitKnopf: schritt === 'ziel', ohneQuests: einstiegOhneQuests(zustand),
    beiKnopf: () => { if (einstiegBeenden(zustand)) { sichern(); einstiegAktualisieren(); } },
  });
}
// ab 1.19.0 (Wunsch Lukas): Freunde einladen. Der Server lässt jede Belohnung nur einmal zu, das Spiel schreibt sie gut.
const werben = werbenEinrichten({ an: () => schalterAn('werben'), token: () => (wolke.angemeldet() ? wolke.token() : null) });
// Freund: Werber ist eingetragen → Startbonus sofort speichern, dann das Belohnungsfenster
function werbenWillkommen(werber) {
  werben.vergessen();
  const segen = werbenEingetragen(zustand, werber);
  if (!segen) return;
  sichernJetzt(); anzeigen();
  werben.laden();
  belohnungOeffnen(ebene, zustand, aktionen, { titel: TEXTE.werben.willkommenTitel, truhe: null, karten: [], spenden: 0, segen });
}
function werbenSegenZeigen(segen) {
  belohnungOeffnen(ebene, zustand, aktionen, { titel: TEXTE.werben.abgeholtTitel, truhe: null, karten: [], spenden: 0, segen });
}
// Belohnungen nachholen, deren Server-Antwort verloren ging. stand = frisch geladen (werben.laden) oder null
function werbenNachholen(stand) {
  if (!stand || werben.ansicht.arbeitet) return;
  const konto = wolke.ansicht.benutzername;
  const werber = eintragNachholen(zustand, stand, konto);
  if (werber) werbenWillkommen(werber);
  const segen = abholNachholen(zustand, stand, konto);
  if (segen > 0) { sichernJetzt(); anzeigen(); werbenSegenZeigen(segen); }
}
// gleich nach dem Konto-Erstellen (js/system/wolke.js → beiRegistriert): Name aus dem Feld „Eingeladen von“
function werbenNachRegistrieren(name, token, konto) {
  const n = String(name ?? '').trim();
  if (!n || !token || !schalterAn('werben')) return;
  const versucht = eintragVersuchMerken(zustand, konto);
  sichernJetzt();
  werben.eintragen(n, zustand.dauerhaft.prestige, token).then((r) => {
    if (r?.ok) return werbenWillkommen(r.werber || n);
    eintragAbgelehnt(zustand, r, versucht); sichern();
    const T = TEXTE.werben; // Name passt nicht o. Ä.: leiser Hinweis, nachtragen geht im Fenster
    hinweisZeigen(ebene, SYMBOLE.teilen, T.nichtEingetragenTitel, T.nichtEingetragenText, null);
  });
}
// Freund: epische Karte nach 10 Prestiges (beim Start und beim Öffnen des Fensters; der Server prüft und merkt es)
let werbenKarteLaeuft = false;
function werbenKartePruefen() {
  if (werbenKarteLaeuft || !schalterAn('werben') || !wolke.angemeldet() || !karteFaellig(zustand)) return;
  werbenKarteLaeuft = true;
  const versucht = karteVersuchMerken(zustand);
  sichernJetzt();
  werben.karte().then((r) => {
    werbenKarteLaeuft = false;
    const art = karteAntwort(zustand, r, versucht);
    if (art === 'markieren') karteGemerkt(zustand);
    if (art !== 'geben') { sichern(); return; } // zu früh (Stand noch nicht im Konto) oder offline: beim nächsten Mal
    const karten = karteGeben(zustand, spielZufall(zustand));
    sichernJetzt(); anzeigen();
    if (werben.ansicht.stand?.von) werben.ansicht.stand.von.karte = true;
    if (karten.length) belohnungOeffnen(ebene, zustand, aktionen, { titel: TEXTE.werben.karteTitel, truhe: null, karten, spenden: 0 });
  });
}
setTimeout(() => {
  werbenKartePruefen();
  if (werbenVersuchOffen(zustand) && schalterAn('werben')) werben.laden().then(werbenNachholen);
  if (himmelfahrtAn()) himmelfahrtSenden();
  if (tempelAn()) tempelSenden(); // ab 1.44.0
}, ANIMATION.werbenKarteNachStartMs);
// ab 0.93.0 (Wunsch Lukas): Bonus-Code einlösen – aus dem Scanner oder aus dem Link (?code=…, Kamera-App → Browser)
function codeVerarbeiten(id) {
  const T = TEXTE.codes;
  const r = id ? codeEinloesen(zustand, id, Date.now()) : { fehler: 'unbekannt' };
  if (r.ok) {
    sichern();
    belohnungOeffnen(ebene, zustand, aktionen, { titel: T.eingeloest, truhe: null, karten: [], spenden: 0, segen: r.segen });
    anzeigen();
    return;
  }
  hinweisZeigen(ebene, SYMBOLE.segen, T[r.fehler], T[r.fehler + 'Text'], null);
}
try {
  const linkCode = codeAusSuche(location.search);
  if (linkCode) {
    history.replaceState(history.state, '', location.pathname + ohneCode(location.search) + location.hash);
    // nach dem Start (Fenster/Hinweise beim Laden zuerst); Schalter 'qrcode' kommt evtl. erst vom Server → ein paar Mal nachsehen
    let versuche = 0;
    const versuchen = () => {
      if (schalterAn('qrcode')) codeVerarbeiten(linkCode);
      else if (++versuche < ANIMATION.codeVersuche) setTimeout(versuchen, ANIMATION.codeNachStartMs);
    };
    setTimeout(versuchen, ANIMATION.codeNachStartMs);
  }
} catch { /* Code darf das Spiel nie stören */ }
// ab 1.9.2 (Wunsch Lukas 18.12.2026): Dankeschön-Segen nach dem Umzug auf idlechurch.de (einmal pro Spielstand)
try {
  if (hostArt(location.hostname) === 'neu') {
    setTimeout(() => {
      try {
        const segen = dankFaellig(umzugNeuMerker(), zustand.dauerhaft);
        if (!segen) return;
        zustand.dauerhaft.segen = (Number(zustand.dauerhaft.segen) || 0) + segen;
        zustand.dauerhaft.umzugDank = true;
        umzugNeuMerkerErgaenzen({ dank: true });
        sichernJetzt(); // ab 1.18.0: sofort – der Merker ist schon gesetzt, die Drossel (1 s) könnte den Segen sonst bei einem Absturz verlieren
        belohnungOeffnen(ebene, zustand, aktionen, { titel: TEXTE.umzug.dankTitel, truhe: null, karten: [], spenden: 0, segen });
        anzeigen();
      } catch (f) { anMelder(f, 'umzugdank'); } // Dankeschön darf das Spiel nie stören
    }, ANIMATION.codeNachStartMs);
  }
} catch (f) { anMelder(f, 'umzugdank'); }
serverzeitEinrichten();
schalterEinrichten(); // ab 0.79.0
for (const k of ['idlechurch_gespraech', 'idlechurch_gespraech_an']) vergessen(k); // ab 1.40.0: Reste der KI-Sprechblasen
feuerwerkEinrichten({ an: () => schalterAn('feuerwerk') }); // ab 1.36.2 (Wunsch Lukas): Silvester-Feuerwerk über der Map
tageszeitEinrichten(); // ab 0.80.0 (Wunsch Lukas): Welt in Dämmerung/Nacht gefärbt

// ---------- Events (ab 0.24.0) ----------
// Geschenke aus dem Adventskalender (Segen, Event-Charakter-Karten) aus dem Event-Stand übernehmen.
// Nach dem Ende eines Events wird sein Stand danach gelöscht (übrige Sterne verfallen, Lukas).
function eventGeschenkePruefen() {
  for (const e of EVENTS) {
    const roh = eventStandRoh(e.id);
    if (!roh) continue;
    const g = eventGeschenkeUebernehmen(zustand, roh);
    // ab 0.35.2: erst lange nach dem Ende löschen (vorher löschte eine falsch gestellte Uhr den Stand)
    if (eventStandLoeschbar(e, Date.now(), REGELN.eventStandBehaltenTage)) eventLoeschen(e.id);
    else if (g) eventStandRohSpeichern(e.id, roh);
    if (g) {
      sichernJetzt(); // ab 1.18.0: sofort – der Event-Stand ist schon ohne die Geschenke gespeichert
      belohnungOeffnen(ebene, zustand, aktionen, { titel: eventTexte(e).geschenkeAusEvent, truhe: null, karten: g.karten, spenden: 0, segen: g.segen });
      neueKartenZeigen(zustand, g.karten, ANIMATION.neueKarteNachBelohnungMs);
    }
  }
}
// Booster-Pack beim Server einlösen (je Konto nur einmal), dann Karten ziehen + speichern, aufreißen (Show), Belohnung.
// Der Versuch wird vorher gemerkt: Bleibt die Antwort aus, holt persoenlicheMeldungPruefen das Pack beim nächsten Mal nach.
function boosterEinloesen(token, m) {
  const versucht = boosterVersuchMerken(zustand, m);
  sichernJetzt();
  meldungEinloesen(token, m.id).then((e) => {
    persoenlicheMeldungOffen = false;
    const b = boosterAntwort(zustand, e, versucht) ? boosterOeffnen(zustand, m, spielZufall(zustand)) : null;
    if (!b) { sichern(); return; }
    sichernJetzt(); anzeigen(); // sofort – der Server hat das Pack schon als eingelöst gemerkt
    boosterShowZeigen(zustand, b, (ganz) => {
      belohnungOeffnen(ebene, zustand, aktionen, { titel: TEXTE.booster.belohnungTitel, truhe: null, karten: b.karten, spenden: 0, nachShow: true });
      if (!ganz) neueKartenZeigen(zustand, b.karten, ANIMATION.neueKarteNachBelohnungMs);
    });
  }).catch(netzOderMelden('booster', () => { persoenlicheMeldungOffen = false; }));
}
// Rangliste-Belohnung: nach der Auswertung bis zum Event-Ende, nur eingeloggt; der Server liefert den Platz
// ab 0.40.4 (Wunsch Lukas): Meldung vom Server an diesen Spieler (nur eingeloggt), höchstens eine gleichzeitig
let persoenlicheMeldungOffen = false;
function persoenlicheMeldungPruefen() {
  if (persoenlicheMeldungOffen || !wolke.angemeldet()) return;
  persoenlicheMeldungOffen = true;
  const token = wolke.token();
  const pack = boosterVersuchOffen(zustand);
  if (pack) { boosterEinloesen(token, pack); return; }
  persoenlicheMeldungHolen(token).then((m) => {
    if (!m || m.fehler || m.keine || !m.id || !m.titel || !m.text) { persoenlicheMeldungOffen = false; return; }
    if (m.art === 'update') m.version = aktuelleVersion(); // ab 0.92.0: Versions-Plakette im Update-Fenster
    // ab 0.62.1: Geschenk schon bekommen (das „gesehen“ kam nicht beim Server an) – nur noch als gesehen markieren
    if ((hatGeschenk(m) || hatBooster(m)) && geschenkErhalten(zustand, m.id)) { persoenlicheMeldungOffen = false; persoenlicheMeldungGesehen(token, m.id); return; }
    // ab 0.75.0 (Wunsch Lukas): Meldung mit Booster-Pack
    if (hatBooster(m)) { persoenlicheMeldungZeigen(ebene, m, () => boosterEinloesen(token, m)); return; }
    // ab 0.76.0 (Wunsch Lukas): Ja/Nein-Frage – Antwort an den Server (setzt dort auch „gesehen“)
    if (m.frage === true) {
      persoenlicheMeldungZeigen(ebene, m, (antwort) => {
        persoenlicheMeldungOffen = false;
        if (antwort === 'ja' || antwort === 'nein') meldungAntworten(token, m.id, antwort);
      });
      return;
    }
    persoenlicheMeldungZeigen(ebene, m, () => {
      persoenlicheMeldungOffen = false;
      // ab 0.62.1: Segen/Karten aus der Meldung gutschreiben, erst speichern, dann beim Server als gesehen markieren
      const g = geschenkGeben(zustand, m);
      if (g) sichernJetzt(); // ab 1.18.0: wirklich erst speichern (sichern() wartet seit 1.17.0 bis zu 1 s)
      if (g && (g.segen > 0 || g.karten.length)) { // ab 1.1.0: nur Abklingzeit zurückgesetzt → kein Belohnungsfenster
        anzeigen();
        belohnungOeffnen(ebene, zustand, aktionen, { titel: TEXTE.persoenlicheMeldung.geschenkTitel, truhe: null, karten: g.karten, spenden: 0, segen: g.segen });
      } else if (g) anzeigen();
      persoenlicheMeldungGesehen(token, m.id);
    });
  }).catch(netzOderMelden('meldung', () => { persoenlicheMeldungOffen = false; }));
}

// ab 0.47.0 (Wunsch Lukas): Ist dieses Konto Tester? (Event schon ab testStart.) Antwort merken für den nächsten Start.
function testerPruefen() {
  if (!wolke.angemeldet()) { testerMerken(false); testerSetzen(false); freigabenMerken([]); freigabenSetzen([]); return; }
  testerAbfragen(wolke.token()).then((r) => {
    if (r === null) return; // keine verwertbare Antwort: alles lassen
    testerMerken(r.tester); testerSetzen(r.tester);
    freigabenMerken(r.freigaben); freigabenSetzen(r.freigaben); // ab 0.87.0: Spezial-Tester (gilt ab dem nächsten Neuzeichnen)
  }).catch(netzOderMelden('tester'));
}

let eventBelohnungDaten = null;
const eventOhnePlatz = new Set(); // ab 1.5.2: in dieser Sitzung schon geprüft, kein Platz in der Rangliste
function eventBelohnungPruefen_() {
  // ab 0.50.0: mehrere Events; ab 1.5.2: ein Event ohne Platz blockiert die Belohnung der anderen nicht mehr
  const e = EVENTS.find((x) => belohnungZeit(x) && !belohnungAbgeholt(zustand, x) && !eventOhnePlatz.has(x.id));
  if (!e || !wolke.angemeldet() || eventBelohnungDaten) return;
  eventBelohnungPruefen(wolke.token(), e.id).then((r) => {
    const staffel = staffelFuer(e, r?.platz);
    // kein Platz: gleich das nächste Event prüfen. Ab 1.34.0 auch bei „nicht_dabei“ (Event nicht gespielt) und anderen festen Server-Antworten,
    // sonst blockiert ein nicht gespieltes Event die Belohnung des nächsten bis zu seinem Abholende (Prüfung 30.12.2026). „sitzung“ bleibt offen (neu anmelden).
    if (r && ((r.fehler && r.fehler !== 'sitzung') || (!r.fehler && !staffel))) { eventOhnePlatz.add(e.id); eventBelohnungPruefen_(); return; }
    if (!staffel || eventBelohnungDaten) return;
    if (r.abgeholt) { zustand.dauerhaft.eventBelohnungen[e.id] = true; sichern(); return; } // auf einem anderen Gerät abgeholt
    eventBelohnungDaten = { event: e, platz: r.platz, staffel, status: 'bereit' };
    eventBelohnungOeffnen(ebene, aktionen, eventBelohnungDaten);
    eventFensterAktualisieren(zustand, e, []);
  }).catch(netzOderMelden('eventbelohnung'));
}

zeitSegenPruefen(zustand, Date.now()); // ab 0.9.0-6
passSichern(zustand, Date.now()); // Pass „Die gute Rase“ (ab 0.23.0): Countdown startet beim ersten Start mit 0.23.0
questSichern(zustand); // ab 0.19.0 Quests (ab 0.19.3 immer drei)
const rahmen = rahmenBauen(document.getElementById('kopf'), document.getElementById('leiste'), aktionen);
let ansichten = weltBauen(inhalt, welt, aktive(), aktionen);

// ab 1.16.0 (Wunsch Lukas): Himmelfahrt-Knopf auf der Startseite (Platz des Koop-Knopfs)
const himmelfahrtKnopf = himmelfahrtKnopfBauen(() => aktionen.himmelfahrtOeffnen());
const tempelKnopf = tempelKnopfBauen(() => aktionen.tempelOeffnen()); // ab 1.44.0: selber Platz, ersetzt Himmelfahrt

const heiligenachtKnopf = heiligenachtKnopfBauen(() => aktionen.heiligenachtOeffnen()); // ab 1.24.0
const matchKnopf = matchKnopfBauen(() => modusWechseln('match')); // ab 1.26.0: eigener Modus (js/match.js)

// ---------- Koop-Multiplayer (ab 0.88.0, Wunsch Lukas): Knopf, Fenster, Wechsel in die Koop-Kirche, Sieg-Belohnung ----------
const koop = koopMenueEinrichten({
  ebene, zustand: () => zustand, token: () => wolke.token(), angemeldet: () => wolke.angemeldet(), sichern: sichernJetzt, // ab 1.17.0: sofort (vor dem Abholen gemerkt)
  zufall: () => spielZufall(zustand),
  messen: (quelle, fn) => nutzung.messen(quelle, fn), // ab 1.8.0 (Balancing-Prüfung): Koop-Belohnungen eigene Quelle statt „sonstiges“
  belohnungZeigen(b) { // 1 Pack + Segen (js/logik/koopbelohnung.js): erst das Pack aufreißen, dann das Belohnungsfenster
    anzeigen();
    boosterShowZeigen(zustand, b, (ganz) => {
      belohnungOeffnen(ebene, zustand, aktionen, { titel: TEXTE.koop.belohnungTitel, truhe: null, karten: b.karten, spenden: 0, segen: b.segen, nachShow: true });
      if (!ganz) neueKartenZeigen(zustand, b.karten, ANIMATION.neueKarteNachBelohnungMs);
    });
  },
  fensterOffen: () => !!offeneArt() || !!offeneMeldung, // ab 0.97.0 (Offline-Meldung zählt mit)
  wocheZeigen(b) { // ab 0.97.0: Koop-Wochenbelohnung (js/logik/koopwoche.js) – Truhen sind schon geöffnet, alles in einem Fenster
    anzeigen();
    belohnungOeffnen(ebene, zustand, aktionen, { titel: TEXTE.koop.wocheBelohnungFenster(b.platz), truhe: b.truhen > 0 ? 'silber' : null,
      karten: b.karten, spenden: b.spenden, segen: b.segen });
    neueKartenZeigen(zustand, b.karten, ANIMATION.neueKarteNachBelohnungMs);
  },
  wechseln: () => modusWechseln(KOOP_MODUS),
});
// Koop-Kirche oder Match-Spiel (ab 1.26.0 gemeinsam): Stand sichern, Modus merken, Seite neu laden – js/start.js lädt dann den Modus
function modusWechseln(modus) {
  sichernJetzt(); wolke.hintergrund(); // ab 1.17.0: sofort (danach speichert nichts mehr)
  try { localStorage.setItem('idlechurch_modus', modus); } catch { return; }
  uebernimmt = true; // nichts mehr speichern, Seite lädt neu (wie beim Event)
  location.reload();
}

// ---------- Weggelegt: verpasste Zeit nachholen ----------
// offeneMeldung: die gerade angezeigte Meldung. Lädt die App wegen eines Updates neu,
// wird sie gemerkt und danach wieder gezeigt (sonst wäre sie einfach weg).
let offeneMeldung = null;
function melden(verdient, sek) {
  if (verdient <= 0) return;
  if (offeneMeldung) { verdient += offeneMeldung.verdient; sek += offeneMeldung.sek; }
  offeneMeldung = { verdient, sek };
  // ab 0.27.0: nach dem Schließen läuft auf dem Marktplatz die Brot-Szene „12 Körbe“ (js/ansicht/szenen.js)
  offlineMelden(ebene, verdient, sek, () => { offeneMeldung = null; brotNachRueckkehr(ansichten, sek); });
}
// Ab 0.17.0 (Lukas: Timer liefen nach dem Schließen nicht weiter): nachgeholt wird ab dem letzten Bild der
// Spielschleife (tickZuletzt) oder dem letzten Speichern, je nachdem, was später war – so wird nichts doppelt gezählt.
let tickZuletzt = 0;
function zurueck() {
  const jetztMs = Date.now();
  const ab = Math.max(zustand.zuletzt || 0, tickZuletzt) || null;
  tickZuletzt = jetztMs;
  const { verdient, sek } = nutzung.messen('offline', () => nachholen(zustand, aktive(), ab, jetztMs)); // Nutzungsdaten (ab 0.25.0)
  sichern();
  // Kurz weg (unter REGELN.offlineMeldungAbSekunden): keine Meldung, Spenden sind schon gutgeschrieben.
  // Ist noch eine Meldung offen, wird sie trotzdem weiter hochgezählt.
  if (offeneMeldung || meldungZeigen(verdient, sek)) melden(verdient, sek);
  else {
    if (verdient > 0) anzeigen();
    brotNachRueckkehr(ansichten, sek); // ab 0.27.1 (Hotfix): Brot-Szene auch ohne Offline-Meldung (ohne AUTO kein Ertrag → keine Meldung)
  }
}
const gerettet = meldungHolen();
if (gerettet) melden(gerettet.verdient, gerettet.sek);
zurueck();
kippenStarten(); // ab 0.53.0: legendäre Karten kippen beim Berühren
wolke.start(lokalZeitStart); // ab 0.21.0: neuerer Stand im Konto (anderes Gerät)? → übernehmen
nutzung.messen('event', eventGeschenkePruefen); // ab 0.24.0; gemessen ab 0.25.0
setTimeout(eventBelohnungPruefen_, ANIMATION.eventBelohnungNachStartMs); // ab 0.24.0, nach dem Abgleich mit dem Konto
setTimeout(persoenlicheMeldungPruefen, ANIMATION.eventBelohnungNachStartMs); // ab 0.40.4
setTimeout(testerPruefen, ANIMATION.eventBelohnungNachStartMs); // ab 0.47.0
// ab 1.0.0: Meldung mit schalter erst, wenn dieser Schalter an ist (Tester-Stand kommt später → dreieinigkeitSchritt prüft erneut)
let neuigkeitenGeprueft = false;
function neuigkeitenVersuchen() {
  const N = TEXTE.neuigkeitenMeldung;
  if (neuigkeitenGeprueft || !schalterAn('neuigkeiten') || (N.schalter && !schalterAn(N.schalter))) return;
  neuigkeitenGeprueft = true;
  neuigkeitenPruefen(N.id, (merken) => neuigkeitenMelden(ebene, merken)); // ab 0.40.1, nur nach Lukas' Freigabe
}
neuigkeitenVersuchen();
// ab 1.4.2 (Wunsch Lukas): Fenster „Neuer Charakter – zeitlich begrenzt“ (TEXTE.charakterMeldung), nur solange sein Event läuft,
// pro Gerät einmal. Wartet, bis die Welt steht und nichts anderes offen ist (Schalter-Stand vom Server kann später kommen →
// dreieinigkeitSchritt prüft erneut).
let charakterMeldungGeprueft = false;
const charakterMeldungAb = Date.now() + ANIMATION.eventBelohnungNachStartMs * 2;
function charakterMeldungVersuchen() {
  const M = TEXTE.charakterMeldung;
  if (charakterMeldungGeprueft || !M?.id || Date.now() < charakterMeldungAb || !schalterAn('neuigkeiten')) return;
  if (offeneArt() || auswahlOffen(zustand) || ebene.querySelector('.meldung, .hintergrund, .ma, .ia, .ib-show')) return;
  const f = charakterMeldungFaellig(M);
  if (!f) return;
  charakterMeldungGeprueft = true;
  neuigkeitenPruefen(M.id, (merken) => charakterMelden(ebene, f, charakterKarteNur(f.charakter, zustand), merken, () => aktionen.shopOeffnen()),
    'idlechurch_charaktermeldung_gesehen');
}
// ab 1.28.0 (Wunsch Lukas): Ankündigung „Neuer Modus: DESERT“, sobald der Schalter 'match' für dieses Gerät an ist, einmal. Neue Spieler ohne Spielstand bekommen sie nicht
let ankuendigungGeprueft = false, desertGezeigt = false;
function ankuendigungVersuchen() {
  const frei = () => !offeneArt() && !auswahlOffen(zustand) && !ebene.querySelector('.meldung, .hintergrund, .ma, .ia, .ib-show');
  if (ankuendigungGeprueft || Date.now() < charakterMeldungAb || !schalterAn('match') || !frei()) return;
  ankuendigungGeprueft = true;
  neuigkeitenPruefen(TEXTE.match.ankuendigung.id, async (merken) => {
    desertGezeigt = true;
    const { ankuendigungZeigen } = await import('./ansicht/matchankuendigung.js'); // erst laden, wenn sie gebraucht wird
    // ab 1.29.0: Ihre Bilder laden bis zu 4 s. Ist inzwischen etwas anderes offen, wartet sie, bis es wieder zu ist
    ankuendigungGeprueft = await ankuendigungZeigen(ebene, { frei, los: () => { merken(); modusWechseln('match'); }, zu: () => { merken(); matchKnopfZeigen(matchKnopf, true, true); } });
  }, 'idlechurch_desert_gesehen');
}
// ab 1.42.0 (Wunsch Lukas): Ankündigung der Rainbow-Karte, sobald der Schalter 'ichbin' für dieses Gerät an ist, einmal. Kam in dieser
// Sitzung schon die von DESERT, erst beim nächsten Öffnen (nicht zwei hintereinander)
let ichbinAnkuendigungGeprueft = false, ichbinGezeigt = false;
function ichbinAnkuendigungVersuchen() {
  const frei = () => !offeneArt() && !auswahlOffen(zustand) && !ebene.querySelector('.meldung, .hintergrund, .ma, .ia, .ib-show');
  if (ichbinAnkuendigungGeprueft || desertGezeigt || Date.now() < charakterMeldungAb || !ichbinAn() || !schalterAn('neuigkeiten') || !frei()) return;
  ichbinAnkuendigungGeprueft = true;
  neuigkeitenPruefen(TEXTE.ichbin.ankuendigung.id, async (merken) => {
    ichbinGezeigt = true;
    const { ichbinAnkuendigungZeigen } = await import('./ansicht/ichbinankuendigung.js'); // erst laden, wenn sie gebraucht wird
    const alleDrei = ichbinPhase(zustand) !== 'verborgen';
    ichbinAnkuendigungGeprueft = await ichbinAnkuendigungZeigen(ebene, { frei, alleDrei, zu: merken,
      los: () => { merken(); if (alleDrei) aktionen.ichbinOeffnen(); else aktionen.sammlungOeffnen('charakter'); } });
  }, 'idlechurch_ichbin_gesehen');
}
// ab 1.43.0 (Wunsch Lukas): einmal je Gerät eine Sprechblase, die auf den Knopf „Minispiel-Idee“ zeigt. Erst ab dem 1. Prestige
// (Neue haben genug zu lesen) und nicht in einer Sitzung, in der schon eine große Ankündigung kam
const SPIELIDEE_GESEHEN = 'idlechurch_spielidee_gesehen';
let spielideeGesehen = !!gemerkt(SPIELIDEE_GESEHEN);
const spielideeHinweis = spielideeHinweisEinrichten({ oeffnen: () => aktionen.spielideeOeffnen(), ok: () => spielideeHinweisFertig() });
function spielideeHinweisFertig() {
  spielideeGesehen = true; merken(SPIELIDEE_GESEHEN, '1'); spielideeHinweis.zeigen(false);
}
function spielideeHinweisVersuchen() {
  spielideeHinweis.zeigen(!spielideeGesehen && !desertGezeigt && !ichbinGezeigt && Date.now() >= charakterMeldungAb
    && zustand.dauerhaft.prestige > 0 && aktionen.spielideeSichtbar());
}
// ab 1.24.0: Die Heilige Nacht öffnet sich genau einmal von selbst (Geschenk an Heiligabend), wenn sonst nichts offen ist
function heiligenachtVersuchen() {
  if (Date.now() < charakterMeldungAb || !begruessungFaellig(zustand)) return;
  if (offeneArt() || auswahlOffen(zustand) || ebene.querySelector('.meldung, .hintergrund, .ma, .ia, .ib-show')) return;
  aktionen.heiligenachtOeffnen();
}
// ab 0.42.0 (Feedback Lukas, weißes Feld beim Start): Hinweis erst, wenn die Welt steht, nicht mitten im Aufbau nach dem Neuladen
{ // ab 0.56.0: nach dem Zurückholen einer Sicherung eigener Hinweis; ab 0.61.0 (Wunsch Lukas) Abgleich mit dem Konto ohne Hinweis
  const m = wolkeMeldungHolen();
  const T = TEXTE.konto;
  if (m === 'zurueck') setTimeout(() => hinweisZeigen(ebene, SYMBOLE.konto, T.zurueckgeholtTitel, T.zurueckgeholtText, null, 'toast-update'), ANIMATION.kontoHinweisNachStartMs);
}

// ---------- Dreieinigkeit (ab 1.0.0, Wunsch Lukas) ----------
// Schalter 'dreieinigkeit' (auch Tester-Stand, der später kommt) → Jahwe/Heiliger Geist ein- oder ausblenden; Jahwe erschafft
// sein Ministry (nach Karten-Erhalt, Prestige, Auswahl, Schalter); alle drei Legendären → Belohnung des Mini-Events.
function dreieinigkeitSchritt() {
  const neu = schalterCharaktereAnwenden();
  const erschaffen = !auswahlOffen(zustand) && schoepfungPruefen(zustand, verfuegbareMinistries(MINISTRIES, zustand.dauerhaft), spaeterZufall(zustand), MINISTRIES.filter(ministryAn));
  if (erschaffen) schoepfungKostenSetzen(zustand, MINISTRIES); // ab 1.5.2: Kostenfaktor wie ein Platz
  // ab 1.18.0: Scroll-Stelle behalten (wie beim Drehen) – vorher sprang die Welt nach unten, wenn der Schalter umschaltete
  // oder Jahwe sein Ministry erschuf
  if (neu || erschaffen) { scrollAnteilBehalten(welt, () => { ansichten = weltBauen(inhalt, welt, aktive(), aktionen); }); anzeigen(); sichern(); }
  if (dreieinigkeitPruefen(zustand)) { sichern(); dreieinigkeitGeschafftZeigen(); }
  neuigkeitenVersuchen();
  ankuendigungVersuchen(); // ab 1.28.0, vor den anderen: Wo sie steht, warten die
  ichbinAnkuendigungVersuchen(); // ab 1.42.0
  spielideeHinweisVersuchen(); // ab 1.43.0, nach den Ankündigungen
  charakterMeldungVersuchen(); // ab 1.4.2
  heiligenachtVersuchen(); // ab 1.24.0
}
// ---------- Rainbow-Karte „ICH BIN“ (ab 1.41.0, Wunsch Lukas) ----------
function ichbinGezaehlt(feld) {
  const licht = ichbinZaehlen(zustand, feld);
  if (!licht) return;
  const T = TEXTE.ichbin, alle = ichbinPhase(zustand) !== 'lichter';
  sichern();
  hinweisZeigen(ebene, ichbinLichtSvg, alle ? T.alleTitel : T.brenntTitel, alle ? T.alleText : T.brenntText(T.lichter[licht].name), aktionen.ichbinOeffnen);
}
// Runden aus DESERT abholen: einmal nach dem Start und nach dem Zurückkommen, sobald der Schalter bekannt ist. Was vor dem Finale war, zählt nicht
let ichbinPostGeholt = false;
function ichbinPostHolen() {
  if (ichbinPostGeholt || !ichbinAn()) return;
  ichbinPostGeholt = true;
  const post = finalePostLesen();
  if (!post) return;
  const neu = ichbinFinaleZaehlen(zustand, post);
  finalePostLeeren();
  if (!neu) return;
  sichern();
  const T = TEXTE.ichbin;
  if (ichbinPhase(zustand) === 'bereit') hinweisZeigen(ebene, ichbinLichtSvg, T.bereitTitel, T.bereitHinweis, aktionen.ichbinZumLicht);
}
function dreieinigkeitGeschafftZeigen() {
  const T = TEXTE.dreieinigkeit;
  persoenlicheMeldungZeigen(ebene, { titel: T.geschafftTitel, text: T.geschafftText, knopf: T.geschafftKnopf });
}

// ---------- Anzeige ----------
function anzeigen() {
  const proSek = spendenProSekunde(zustand, aktive()).summe; // nur automatisierte Ministries
  questPruefen(zustand); // Zuwachs bei Segen/Spenden für die Quest (ab 0.19.0)
  rahmenAktualisieren(rahmen, zustand, proSek);
  weltAktualisieren(ansichten, zustand, aktive());
  koop.aktualisieren(); // ab 0.88.0
  heiligenachtKnopfZeigen(heiligenachtKnopf, heiligenachtLaeuft(), heiligenachtOffen(zustand)); // ab 1.24.0
  matchKnopfZeigen(matchKnopf, schalterAn('match')); // ab 1.26.0
  const koopKnopfDa = schalterAn('multiplayer') && wolke.angemeldet();
  himmelfahrtKnopfZeigen(himmelfahrtKnopf, himmelfahrtAn() && !tempelAn(), koopKnopfDa); // ab 1.16.0
  himmelfahrtKnopfZeigen(tempelKnopf, tempelAn(), koopKnopfDa); // ab 1.44.0
}

// ---------- Erfolge: Hinweis, sobald eine neue Stufe geschafft ist ----------
// Gemerkt wird, wie viele Stufen je Erfolg erreicht sind (beim Start ohne Hinweis).
const erfolgeErreicht = () => Object.fromEntries(alleErfolgStaende(zustand).map((s) => [s.erfolg.id, s.erreicht]));
let erfolgeVorher = erfolgeErreicht();
function erfolgePruefen() {
  const jetzt = erfolgeErreicht();
  for (const s of alleErfolgStaende(zustand)) {
    if (s.erreicht > (erfolgeVorher[s.erfolg.id] ?? 0)) {
      const T = TEXTE.erfolge;
      const name = s.erfolg.id === 'rang' ? T.rang : T[s.erfolg.id].name;
      hinweisZeigen(ebene, erfolgAussehen(s.erfolg.id).symbol, T.erreicht, `${name} · ${T.stufe(s.erreicht, s.stufenGesamt)}`, aktionen.erfolgeOeffnen);
      break; // mehrere gleichzeitig (z. B. mit Sammler-Rang): der erste reicht, der Punkt an der Leiste zeigt den Rest
    }
  }
  erfolgeVorher = jetzt;
}

// Bilder der Kartenübersicht, des Shops und der Karten im Leerlauf vorladen (ab 0.20.0, Wunsch Lukas)
// ab 0.22.0 (Wunsch Lukas): Bilder der Kartenübersicht mit Vorrang und parallel, der Rest danach
requestAnimationFrame(() => requestAnimationFrame(() => {
  const { vorrang, rest } = vorladePfade({
    ministries: MINISTRIES.filter(ministryAn).map((m) => m.id), charaktere: ALLE_CHARAKTERE.map((c) => c.id),
    truhen: [...TRUHEN.map((t) => t.id), KOLLEKTEN_KORB.id], seltenheiten: REGELN.seltenheiten,
    looks: REGELN.ministryLook.map((l) => l.datei), // ab 0.22.0: Gebäude im neuen Look (ohne Vorrang)
    voegel: VOEGEL.arten.map((a) => a.id), // ab 0.33.0: Vogelarten
    flieger: schalterAn('neueministries'), // ab 1.32.1
    eventDeko: laufendeEvents().flatMap((e) => eventDekoPfade(e.bilder)), // ab 0.33.0: Winter-Deko der Event-Karte
  });
  bilderVorladen(rest, vorrang);
}));

// ---------- Spielschleife ----------
let letzte = performance.now();
let seitKarte = 0;
let seitSpeichern = 0;
let erfolgeTakt = 0;

// ab 1.32.1 (Gabe „Rückenwind“): Der Missionsflieger startet von selbst, aber nur, wenn man die Karte gerade sieht. Sobald er in der
// Bildmitte ist (anflugSek), laufen alle Ministries schneller.
const UEBER_DER_KARTE = '.ib-show, .meldung, .neue-karte-gross, .truhen-show, .prestige-anim'; // verdecken die Karte, ohne dass body.fenster-auf steht
function rueckenwindSchritt() {
  if (weltRuht() || document.querySelector(UEBER_DER_KARTE) || !rueckenwindStarten(zustand, Date.now())) return;
  ueberflugZeigen();
  sichern();
  setTimeout(() => {
    if (weltRuht()) return; // Fenster offen: die Zahlen sieht niemand
    const x = rueckenwindFaktor(zustand, Date.now());
    if (x > 1) for (const m of aktive()) if (zustand.lauf.ministries[m.id]?.stufe > 0) fliegen(ansichten, m.id, TEXTE.flug.rueckenwind(faktor(x)));
  }, REGELN.rueckenwind.anflugSek * 1000 + 50);
}

let moseBlaseWartet = false; // ab 0.32.0: Sprechblase von Mose, sobald das Belohnungsfenster zu ist
const anzeigeFaellig = drossel(ANIMATION.anzeigeAbstandMs); // ab 0.36.0 (L3)
const anzeigeFensterFaellig = drossel(ANIMATION.anzeigeAbstandFensterMs); // ab 0.40.3: Fenster offen → seltener
function schritt(jetzt) {
  // Ab 0.17.0: Lücke nach echter Uhrzeit prüfen. iOS meldet das Zurückkommen in die Homebildschirm-App nicht
  // immer (kein visibilitychange) – dann holt die Spielschleife die verpasste Zeit selbst nach, bevor gespeichert wird.
  const jetztMs = Date.now();
  if (tickZuletzt && jetztMs - tickZuletzt > REGELN.lueckeNachholenAbSek * 1000) {
    letzte = jetzt;
    wolke.vordergrund(zustand.zuletzt); // ab 0.21.0: auch hier den Stand im Konto prüfen
    zurueck();
    return;
  }
  tickZuletzt = jetztMs;
  const dt = Math.max(0, Math.min((jetzt - letzte) / 1000, 1)); // größere Lücken holt zurueck() nach
  letzte = jetzt;
  // ab 0.17.0 mit Tempo-Knopf; ab 0.21.0 × Evas Tempo (Annahme Claude: beide multiplizieren sich)
  const { ausgezahlt } = zeitVergeht(zustand, aktive(), dt, tempoFaktor(zustand, jetztMs) * evaFaktor(zustand, jetztMs) * passTempoFaktor(zustand, jetztMs) * rueckenwindFaktor(zustand, jetztMs) + ichbinTempoPlus(zustand, jetztMs)); // ab 1.41.0 + „Drei in eins“, ab 0.23.0 × Pass-Tempo, ab 1.32.1 × Rückenwind
  for (const a of ausgezahlt) auszahlungFliegen(ansichten, a.id, a.betrag, jetzt);
  zeitAktiv(zustand.dauerhaft, dt); // aktive Zeit nur hier (Seite sichtbar, ab 0.23.0)
  // ab 1.17.0 (Stabilitäts-Update C11): ein Fehler beim Zeichnen hält Rechnen, Schritte und Speichern nicht mehr auf –
  // er wird erst am Ende weitergereicht (bildSchleife zählt ihn, Absturz-Melder meldet ihn)
  let anzeigeFehler = null;
  if (anzeigeFaellig(jetzt) && (!offeneArt() || anzeigeFensterFaellig(jetzt))) { try { anzeigen(); } catch (f) { anzeigeFehler = f; } }

  seitKarte += dt;
  if (seitKarte > 0.25) {
    seitKarte = 0;
    // ab 1.13.0 (Stabilitäts-Check): jeder Schritt für sich – wirft einer, laufen die anderen weiter (vorher blieben
    // alle Schritte danach für immer aus, z. B. Erfolge und „Neuer Durchlauf“, ohne jede Meldung)
    nacheinander([
      () => dreieinigkeitSchritt(), // ab 1.0.0
      () => ichbinPostHolen(), // ab 1.41.0
      () => { if (zeitSegenPruefen(zustand, Date.now())) sichern(); }, // Countdown für neu freigeschaltete Charaktere (ab 0.9.0-6)
      () => { if (passSichern(zustand, Date.now())) { sichern(); anzeigen(); } }, // Pass abgelaufen → Symbol weg (ab 0.23.0)
      () => { if (offeneArt() === 'shop' && kartenshopSichern(zustand, Date.now(), spaeterZufall(zustand))) sichern(); }, // Karten-Shop: neues Angebot alle 4 h (ab 0.25.0)
      () => { if (auswahlOffen(zustand) && !offeneArt()) auswahlOeffnen(ebene, zustand, aktionen); }, // ab 0.35.0: „Neuer Durchlauf“ (auch nach dem Neuladen)
      () => { if (moseBlaseWartet && !offeneArt()) { moseBlaseWartet = false; moseBlase(ansichten); } }, // ab 0.32.0: Mose spricht nach dem Manna
      () => rueckenwindSchritt(), // ab 1.32.1: Missionsflieger
      () => einstiegAktualisieren(), // ab 1.35.0: Einstieg neue Spieler
      () => kartenAktualisieren(zustand),
      () => { if (++erfolgeTakt % 4 === 0) erfolgePruefen(); }, // ab 1.17.0 (Performance-Update B7): 1× pro Sekunde reicht
      () => { if (eventFensterArt() && eventBelohnungDaten) eventFensterAktualisieren(zustand, eventBelohnungDaten.event, []); }, // ab 0.24.0
    ]);
  }
  seitSpeichern += dt;
  if (seitSpeichern > REGELN.speichernAlleSek) { seitSpeichern = 0; sichern(); }
  if (anzeigeFehler) throw anzeigeFehler;
}
// ab 0.36.0 (B11): hängt das Spiel dauerhaft, Hinweis mit „Neu laden“ (vorher nur eine Zeile in der Konsole)
bildSchleife(schritt, {
  hinweisAb: REGELN.fehlerHinweisAbBildern,
  beiHaenger: () => fehlerMelden(ebene, () => { sichernJetzt(); location.reload(); }),
  beiFehler: (jetzt) => { letzte = jetzt; },
  melden: (fehler) => absturz.melden(fehler, 'schleife'), // ab 1.17.0
});

// ---------- App weg / wieder da ----------
document.addEventListener('visibilitychange', () => {
  if (document.hidden) {
    sichernJetzt();
    wolke.hintergrund(); // ab 0.21.0: sofort ins Konto
  } else {
    wolke.vordergrund(zustand.zuletzt); // vor zurueck(), das neu speichert
    zurueck();
    ichbinPostGeholt = false; // ab 1.41.0
    letzte = performance.now();
    setTimeout(eventBelohnungPruefen_, ANIMATION.eventBelohnungNachStartMs); // ab 0.24.0
    setTimeout(persoenlicheMeldungPruefen, ANIMATION.eventBelohnungNachStartMs); // ab 0.40.4
    setTimeout(testerPruefen, ANIMATION.eventBelohnungNachStartMs); // ab 0.47.0
    koop.pruefen(); // ab 0.88.0: Koop-Stand beim nächsten Anzeigen neu holen
  }
});
window.addEventListener('pagehide', sichernJetzt);

// ---------- Automatische Updates (Homebildschirm-App) ----------
bildschirmEinrichten();
hochformatHinweis(); // ab 1.39.2: Handy quer = „Bitte drehen“
// ab 0.89.0 (Wunsch Lukas): keine Meldung „Spiel aktualisiert“ mehr, Updates gelten ab dem nächsten Öffnen
updatesEinrichten(() => { sichernJetzt(); meldungMerken(offeneMeldung); },
  () => !tabPausiert && !ebene.querySelector(':scope > :not(.fehler-meldung)')); // ab 0.36.0 (B6), ab 0.89.0 beim Weggehen geprüft: nicht neu laden, wenn ein Fenster offen war (Fehler-Hinweis zählt nicht)

// ab 0.36.0 (Aufräum-Analyse B14): Scroll-Stelle behalten (vorher sprang die Welt nach dem Drehen ganz nach unten)
breiteBeobachten(() => scrollAnteilBehalten(welt, () => {
  ansichten = weltBauen(inhalt, welt, aktive(), aktionen);
  anzeigen();
}));
