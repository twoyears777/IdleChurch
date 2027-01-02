// ANSICHT: Fenster-Rahmen von unten (öffnen, schließen, Zurück-Verlauf, Klicks) und Neuzeichnen des offenen Fensters.
// Keine eigenen Texte, Farben oder Spielwerte.
import { MINISTRIES } from '../../inhalte/ministries/index.js';
import { charakterFuer } from '../../inhalte/mitarbeiter/index.js';
import { htmlAbgleichen } from '../abgleich.js';
import { sortierungWaehlen, kategorieUmschalten, filterUmschalten, gruppeUmschalten } from '../../logik/sammlung.js';
import { erfolgDetailHtml, erfolgeHtml } from './erfolge.js';
import { vogelbuchHtml, buchKlick, buchWischen } from './vogelbuch.js'; // ab 0.63.0: Vogelkunde-Buch
import { profilHtml, ranglisteHtml } from './rangliste.js';
import { werbenHtml } from './werben.js'; // ab 1.19.0: Freunde einladen
import { profilGestaltenHtml, profilGestaltenKlick } from './profilkarte.js'; // ab 0.82.0
import { raetselHtml } from './raetsel.js'; // ab 1.12.0
import { tempelHtml } from './tempel.js'; // ab 1.44.0
import { himmelfahrtHtml } from './himmelfahrt.js'; // ab 1.15.0
import { heiligenachtHtml, heiligenachtKlick } from './heiligenacht.js'; // ab 1.24.0
import { ichbinHtml, ichbinKlick } from './ichbin.js'; // ab 1.41.0
import { einstellungenHtml, feedbackHtml, kontoWerte } from './konto.js';
import { spielideeHtml } from '../spielidee.js'; // ab 1.43.0
import { auswahlHtml, auswahlKlick, prestigeHtml, prestigeKlick, vorlageAbschicken } from './prestige.js';
import { spendenHtml } from './spenden.js';
import { uebersichtReiterWaehlen } from './uebersicht.js'; // ab 0.97.0
import { sammlungAnsichtAendern, sammlungHtml, sammlungReiterWaehlen } from './sammlung.js';
import { charakterHtml, ministryHtml } from './kartendetail.js';
import { shopHtml, truheFrageAktualisieren, truheFrageOeffnen, truheFrageSchliessen } from './shop.js';
import { passHtml } from './pass.js';
import { loginSerieHtml } from './loginserie.js'; // ab 0.58.0
import { belohnungHtml, karteGrossZeigen } from './belohnung.js';
import { Z } from './zustand.js';
import { ziehenZumSchliessen } from './ziehen.js';
import { albumReihenfolge, bilderBereit, blaetterNachbar, blaetternStarten } from './blaettern.js'; // ab 1.46.0
import { BLAETTERN, aussehenFuer, mitarbeiterAussehen } from '../../../design/aussehen.js';
import { ministryFuer } from '../../logik/plaetze.js';
import { spielen } from '../../system/klang.js'; // Sounds (ab 0.59.2)
import { unterFensterVerbergen, unterFensterZeigen } from '../welt/sicht.js'; // ab 1.16.1 (Hotfix iPhone-Abstürze)

function weiterOeffnen(aktion, ...werte) {
  Z.verlaufFuerNaechstes = [...Z.offen.verlauf, { art: Z.offen.art, daten: Z.offen.daten, blaettern: Z.offen.blaettern }];
  aktion(...werte);
}

function zurueckGehen(aktionen) {
  const verlauf = [...Z.offen.verlauf];
  const ziel = verlauf.pop();
  if (!ziel) return;
  Z.verlaufFuerNaechstes = verlauf;
  Z.blaetternFuerNaechstes = ziel.blaettern || null; // ab 1.46.0: zurück auf eine Karte aus der Sammlung → weiter wischen
  if (ziel.art === 'sammlung') aktionen.sammlungOeffnen(ziel.daten); // ab 0.21.0: daten = 'ministry' | 'charakter' | null
  else if (ziel.art === 'spenden') aktionen.spendenOeffnen();
  else if (ziel.art === 'ministry') aktionen.ministryOeffnen(ziel.daten);
  else if (ziel.art === 'charakter') aktionen.charakterOeffnen(ziel.daten);
  else if (ziel.art === 'erfolge') aktionen.erfolgeOeffnen();
  else if (ziel.art === 'rangliste') aktionen.ranglisteOeffnen();
  else if (ziel.art === 'profil') aktionen.profilOeffnen(ziel.daten.name, ziel.daten.ich); // ab 0.64.0: aus dem fremden Vogelbuch zurück
}

// Art des offenen Fensters (ab 0.23.0, z. B. damit „Danke!“ nur das Feedback-Fenster schließt)
export function offeneArt() { return Z.offen?.art || null; }

export function schliessen() {
  if (Z.offen) spielen('fensterZu');
  entfernen();
  verlaufZurueck();
}

// wechsel (ab 1.17.3, Stabilität): gleich danach öffnet das nächste Fenster → die Welt bleibt angehalten und versteckt.
// Vorher wurde sie bei jedem Wechsel (Sammlung → Karte → Sammlung) für 260 ms komplett eingeblendet und neu gezeichnet
// (Messung Claude: 178–214 MB Grafikspeicher im Moment des Wechsels statt 82 MB).
function entfernen(wechsel = false) {
  truheFrageSchliessen(); // ab 0.32.0
  if (!Z.offen) return;
  Z.offen.hg.remove();
  Z.offen.blatt.remove();
  Z.offen = null;
  if (!wechsel) weltAnhalten(false);
}

// ab 0.56.0 (Stabilitäts-Wunsch 5, Go Lukas): Solange ein Fenster offen ist, stehen die Animationen der Welt darunter still
// (CSS: body.fenster-auf, elemente-15-animationen.css). Fliegende Vögel (Web-Animationen) werden angehalten und danach
// weitergeflogen – nur die, die hier angehalten wurden (ein angetippter Vogel bleibt stehen).
let angehalten = [];
function weltAnhalten(an, wechsel = false) {
  if (typeof document === 'undefined') return;
  document.body.classList.toggle('fenster-auf', an);
  if (an) unterFensterVerbergen(Z.offen?.blatt, wechsel); else unterFensterZeigen(); // ab 1.16.1; wechsel ab 1.17.3
  if (an) {
    if (angehalten.length) return;
    // ab 1.6.2: auch die Passanten (laufen seit dem Hotfix als Web-Animation; vorher hielt sie das CSS oben an)
    angehalten = (document.getAnimations?.() || []).filter((a) => a.playState === 'running' && (a.effect?.target?.classList?.contains('vogel') || a.id === 'passant-laufen'));
    for (const a of angehalten) a.pause();
  } else {
    // (ein Passant, der inzwischen im Stau vor dem Karren steht, bleibt stehen)
    for (const a of angehalten) if (a.playState === 'paused' && a.effect?.target?.isConnected && !a.effect.target.classList.contains('steht')) a.play();
    angehalten = [];
  }
}

// Ab 0.36.0 (Aufräum-Analyse B7, Android): Ein offenes Fenster steht als Eintrag im Browser-Verlauf. Die Zurück-Geste
// schließt dann das Fenster statt die App. Wechsel zwischen Fenstern legen keinen neuen Eintrag an.
let verlaufAktiv = false;

let popIgnorieren = false;

function verlaufMerken() {
  // ab 1.5.2: läuft gerade ein history.back() (popIgnorieren), nicht pushen – der neue Eintrag würde sofort wieder verlassen
  // und das nächste Schließen ginge eine Seite zu weit zurück (im Browser-Tab: Spiel weg). Der Eintrag kommt im popstate.
  if (verlaufAktiv || popIgnorieren) return;
  try { history.pushState({ idlechurchFenster: true }, ''); verlaufAktiv = true; } catch { /* z. B. in Tests */ }
}

function verlaufZurueck() {
  if (!verlaufAktiv) return;
  setTimeout(() => { // erst danach: wird gleich ein neues Fenster geöffnet, bleibt der Eintrag
    if (Z.offen || !verlaufAktiv) return;
    verlaufAktiv = false;
    popIgnorieren = true;
    try { history.back(); } catch { popIgnorieren = false; }
  }, 0);
}
if (typeof window !== 'undefined') {
  window.addEventListener('popstate', () => {
    if (popIgnorieren) {
      popIgnorieren = false;
      if (Z.offen) verlaufMerken(); // ab 1.5.2: inzwischen ist wieder ein Fenster offen → Eintrag jetzt anlegen
      return;
    }
    if (!verlaufAktiv) return;
    verlaufAktiv = false;
    entfernen();
  });
}

export function fenster(ebene, art, daten, farbe, aktionen) {
  const verlauf = Z.verlaufFuerNaechstes;
  const blaettern = art === 'ministry' || art === 'charakter' ? Z.blaetternFuerNaechstes : null; // ab 1.46.0
  Z.verlaufFuerNaechstes = [];
  Z.blaetternFuerNaechstes = null;
  spielen('fensterAuf');
  const wechsel = !!Z.offen; // ab 1.17.3: Fenster → Fenster, die Welt bleibt versteckt
  entfernen(wechsel);
  verlaufMerken();
  const hg = document.createElement('div');
  hg.className = 'hintergrund';
  if (art !== 'auswahl') hg.addEventListener('click', schliessen); // ab 0.35.0: „Neuer Durchlauf“ schließt nur über „Los geht's!“
  const blatt = document.createElement('div');
  blatt.className = 'blatt';
  blatt.dataset.art = art; // ab 0.11.0-5: Fenster können eigenes Aussehen haben (z. B. Shop)
  // ab 0.63.0: Erfolg „Entdeckte Vogelarten“ = Vogelkunde-Buch; ab 0.64.0 auch das Buch eines anderen Spielers (art 'vogelbuch')
  const buch = (art === 'erfolg' && daten === 'voegel') || art === 'vogelbuch';
  Z.buchFremd = art === 'vogelbuch' ? daten : null;
  if (buch) { blatt.classList.add('mit-vogelbuch'); Z.buchSeite = 0; buchWischen(blatt, neuZeichnen); }
  blatt.style.setProperty('--farbe', farbe);
  blatt.addEventListener('click', (e) => {
    if (e.target.closest('.schliessen')) return schliessen();
    if (e.target.closest('[data-zurueck]')) return zurueckGehen(aktionen);
    if (buch && buchKlick(e, neuZeichnen)) return;
    // ab 0.58.2: Full-Art-Karte antippen blendet die Textfelder aus/ein (Wunsch Lukas, Variante 1)
    const fa = (art === 'charakter' || art === 'ministry') && e.target.closest('.tcg-karte.mit-fullart'); // ministry ab 1.12.0
    if (fa) { fa.classList.toggle('bild-frei'); return; }
    const hoch = e.target.closest('[data-aufsteigen]');
    if (hoch && !hoch.disabled) { // ab 1.46.0 Z.offen.daten: nach dem Wischen ist es eine andere Karte
      if (art === 'ministry') aktionen.karteAufsteigen(Z.offen.daten);
      else if (art === 'charakter') aktionen.mitarbeiterAufsteigen(Z.offen.daten);
    }
    const er = e.target.closest('[data-erfolg-einsammeln]');
    if (er && !er.disabled) return aktionen.erfolgEinsammeln(er.dataset.erfolgEinsammeln);
    const ed = e.target.closest('[data-erfolg-details]');
    if (ed) return weiterOeffnen(aktionen.erfolgOeffnen, ed.dataset.erfolgDetails);
    if (art === 'auswahl' && auswahlKlick(e, aktionen)) return; // ab 0.35.0: Seite „Neuer Durchlauf“
    // ab 1.12.0: Jünger-Rätsel
    const rf = art === 'raetsel' && e.target.closest('[data-raetsel-feld]');
    if (rf && !rf.disabled) return aktionen.raetselFeld(Number(rf.dataset.raetselFeld));
    if (art === 'raetsel' && e.target.closest('[data-raetsel-leeren]')) return aktionen.raetselLeeren();
    if (art === 'raetsel' && e.target.closest('[data-raetsel-weiter]')) return aktionen.raetselWeiter();
    if (e.target.closest('[data-raetsel-oeffnen]')) return weiterOeffnen(aktionen.raetselOeffnen);
    // ab 1.44.0: Minispiel Salomos Tempel
    if (art === 'tempel' && e.target.closest('[data-tp-start]')) return aktionen.tempelStart();
    if (art === 'tempel' && e.target.closest('[data-tp-uebersicht]')) return aktionen.tempelUebersicht();
    // ab 1.15.0: Minispiel Himmelfahrt
    if (art === 'himmelfahrt' && e.target.closest('[data-hf-start]')) return aktionen.himmelfahrtStart();
    if (art === 'himmelfahrt' && e.target.closest('[data-hf-uebersicht]')) return aktionen.himmelfahrtUebersicht();
    if (art === 'heiligenacht' && heiligenachtKlick(e, aktionen)) return; // ab 1.24.0
    if (art === 'ichbin' && ichbinKlick(e, aktionen)) return; // ab 1.41.0: Rainbow-Karte
    if (e.target.closest('[data-ichbin-oeffnen]')) return weiterOeffnen(aktionen.ichbinOeffnen);
    if (art === 'profilgestalten' && profilGestaltenKlick(e, aktionen)) return; // ab 0.82.0: Profil-Karte gestalten
    if (art === 'prestige' && prestigeKlick(e)) return; // ab 0.40.0: „Aktueller Bonus“ auf-/zuklappen
    const ms = e.target.closest('[data-meilenstein]'); // ab 0.67.0: verpasste Meilenstein-Truhe abholen
    if (ms) return aktionen.meilensteinAbholen(Number(ms.dataset.meilenstein));
    const pr = e.target.closest('[data-prestige]');
    if (pr && !pr.disabled) return aktionen.prestige();
    const tr = e.target.closest('[data-truhe]');
    if (tr && !tr.disabled) return truheFrageOeffnen(tr.dataset.truhe, aktionen); // ab 0.32.0: erst bestätigen (Wunsch Lukas)
    const rr = e.target.closest('[data-kartenshop-reroll]'); // Karten-Shop (ab 0.33.0): alle 3 Felder für Segen neu würfeln
    if (rr && !rr.disabled) return aktionen.kartenshopRerollen();
    const ks = e.target.closest('[data-kartenshop]'); // Karten-Shop (ab 0.25.0): eine Karte kaufen
    if (ks && !ks.disabled) return aktionen.kartenshopKaufen(Number(ks.dataset.kartenshop));
    const kb = e.target.closest('[data-korb]');
    if (kb && !kb.disabled) return aktionen.korbAbholen();
    if (e.target.closest('[data-belohnung-ok]')) return schliessen();
    const fs = e.target.closest('[data-feedback-senden]'); // Feedback (ab 0.23.0)
    if (fs && !fs.disabled) return aktionen.feedbackSenden(kontoWerte(fs));
    const si = e.target.closest('[data-spielidee-senden]'); // Minispiel-Idee (ab 1.43.0)
    if (si && !si.disabled) return aktionen.spielideeSenden(kontoWerte(si));
    if (e.target.closest('[data-spielidee-konto]')) return aktionen.einstellungenOeffnen();
    const pb = e.target.closest('[data-pass-bonus]'); // ab 0.80.0: alle offenen Bonusstufen abholen
    if (pb) return aktionen.passBonusAbholen(pb);
    const ps = e.target.closest('[data-pass-stufe]'); // Pass (ab 0.23.0): erreichte Stufe abholen
    if (ps && !ps.disabled) return aktionen.passAbholen(Number(ps.dataset.passStufe), ps);
    const ls = e.target.closest('[data-loginserie-abholen]'); // Login-Serie (ab 0.58.0): heutigen Tag abholen
    if (ls) return aktionen.loginSerieAbholen(ls);
    if (e.target.closest('[data-pass-balken]')) { Z.passBlaseOffen = !Z.passBlaseOffen; return Z.letzterZustand && kartenAktualisieren(Z.letzterZustand); }
    if (e.target.closest('[data-zu-einstellungen]')) return weiterOeffnen(aktionen.einstellungenOeffnen);
    const pf = e.target.closest('[data-profil]'); // Profil-Karte (ab 0.34.0): Spieler in der Rangliste antippen
    if (pf) return weiterOeffnen(aktionen.profilOeffnen, pf.dataset.profil, pf.classList.contains('ich'));
    // ab 0.64.0 (Wunsch Lukas): im Profil das Vogelbuch des Spielers anschauen (nur die geprüften Profil-Daten)
    const pv = art === 'profil' && e.target.closest('[data-profil-vogelbuch]');
    if (pv && daten.profil) return weiterOeffnen(fremdesBuchOeffnen, ebene, aktionen, daten.profil);
    if (art === 'profil' && e.target.closest('[data-profil-gestalten]')) return weiterOeffnen(aktionen.profilGestaltenOeffnen); // ab 0.82.0
    const ko = e.target.closest('[data-konto-knopf]'); // Konto (ab 0.21.0)
    if (ko && !ko.disabled) return aktionen.kontoAktion(ko.dataset.kontoKnopf, kontoWerte(ko));
    if (e.target.closest('[data-nutzung-schalter]')) return aktionen.nutzungUmschalten(); // Nutzungsdaten (ab 0.25.0)
    if (e.target.closest('[data-ladebild-schalter]')) return aktionen.ladebildUmschalten?.(); // ab 1.0.0
    if (e.target.closest('[data-spiel-teilen]')) return aktionen.spielTeilen(); // Spiel teilen (ab 0.84.0)
    if (e.target.closest('[data-werben-oeffnen]')) return aktionen.werbenOeffnen(); // Freunde einladen (ab 1.19.0)
    if (e.target.closest('[data-werben-teilen]')) return aktionen.werbenTeilen();
    const wa = e.target.closest('[data-werben-abholen]');
    if (wa && !wa.disabled) return aktionen.werbenAbholen();
    if (e.target.closest('[data-qr-scannen]')) return aktionen.qrScannen(); // QR-Code scannen (ab 0.93.0)
    if (e.target.closest('[data-musik-schalter]')) return aktionen.musikUmschalten(); // Musik (ab 0.59.0)
    if (e.target.closest('[data-sounds-schalter]')) return aktionen.soundsUmschalten(); // Sounds (ab 0.59.0)
    if (e.target.closest('[data-neuigkeiten]')) { Z.neuigkeitenOffen = !Z.neuigkeitenOffen; return Z.letzterZustand && kartenAktualisieren(Z.letzterZustand); }
    if (e.target.closest('[data-sortieren-auf]')) { Z.sortierenOffen = !Z.sortierenOffen; return Z.letzterZustand && kartenAktualisieren(Z.letzterZustand); }
    const so = e.target.closest('[data-sortieren]');
    if (so) return sammlungAnsichtAendern(sortierungWaehlen(Z.sammlungAnsicht, so.dataset.sortieren));
    const fi = e.target.closest('[data-filter]');
    if (fi) return sammlungAnsichtAendern(filterUmschalten(Z.sammlungAnsicht, fi.dataset.filter));
    const gr = e.target.closest('[data-gruppe]'); // ab 0.38.0: Seltenheits-Gruppe im Album auf-/zuklappen
    if (gr && Z.offen?.art === 'sammlung') return sammlungAnsichtAendern(gruppeUmschalten(Z.sammlungAnsicht, Z.offen.daten === 'charakter' ? 'charakter' : 'ministry', gr.dataset.gruppe));
    const sr = e.target.closest('[data-sammlung-reiter]'); // Sammelalbum (ab 0.37.0): Reiter Ministries | Charaktere
    if (sr) return sammlungReiterWaehlen(sr.dataset.sammlungReiter);
    const rt = e.target.closest('[data-rangliste-reiter]'); // ab 0.89.1: Rangliste-Tabs Prestige | Koop
    if (rt) return aktionen.ranglisteReiter(rt.dataset.ranglisteReiter);
    const kli = e.target.closest('[data-koop-liste]'); // ab 0.97.0: Koop-Tab Diese Woche | Bestzeit
    if (kli) return aktionen.koopListe(kli.dataset.koopListe);
    const ur = e.target.closest('[data-uebersicht-reiter]'); // ab 0.97.0: Übersicht „Dein Durchlauf“, 3 Reiter
    if (ur) return uebersichtReiterWaehlen(ur.dataset.uebersichtReiter);
    const kl = e.target.closest('[data-klappen]');
    if (kl) return sammlungAnsichtAendern(kategorieUmschalten(Z.sammlungAnsicht, kl.dataset.klappen));
    const mk = e.target.closest('[data-karte-ministry]');
    if (mk) { if (art === 'sammlung') Z.blaetternFuerNaechstes = albumReihenfolge(blatt, 'ministry'); weiterOeffnen(aktionen.ministryOeffnen, MINISTRIES.find((m) => m.id === mk.dataset.karteMinistry)); }
    const gk = e.target.closest('[data-gross-art]'); // Belohnungs-Fenster (ab 0.23.0): Karte antippen = groß in die Mitte
    if (gk) return karteGrossZeigen(Z.letzterZustand, gk.dataset.grossArt, gk.dataset.grossId);
    const ck = e.target.closest('[data-karte-charakter]');
    if (ck) { if (art === 'sammlung') Z.blaetternFuerNaechstes = albumReihenfolge(blatt, 'charakter'); weiterOeffnen(aktionen.charakterOeffnen, charakterFuer(ck.dataset.karteCharakter)); }
  });
  // Konto (ab 0.21.0): Eingabetaste im Formular = Hauptaktion (data-konto). Ersetzt das Spitzname-Feld von 0.12.0.
  blatt.addEventListener('submit', (e) => {
    if (art === 'auswahl' && vorlageAbschicken(e, aktionen)) return; // ab 1.4.0: Name einer Vorlage
    const wf = e.target.closest('[data-werben-eintragen]'); // ab 1.19.0: „Wer hat dich eingeladen?“
    if (wf) { e.preventDefault(); document.activeElement?.blur?.(); return aktionen.werbenEintragen(kontoWerte(wf).werber); }
    const form = e.target.closest('[data-konto]');
    if (!form) return;
    e.preventDefault();
    document.activeElement?.blur?.(); // Tastatur zu
    aktionen.kontoAktion(form.dataset.konto, kontoWerte(form));
  });
  ebene.append(hg, blatt);
  if (art !== 'auswahl') ziehenZumSchliessen(blatt, hg, schliessen); // ab 0.42.0 (Feedback Lukas): nach unten ziehen schließt
  Z.offen = { art, daten, verlauf, hg, blatt, html: '', blaettern };
  if (blaettern?.length > 1) {
    blaetternStarten(blatt, { nachbar: (richtung) => blaetterNachbar(Z.offen?.blaettern, Z.offen?.daten.id, richtung), zeigen: andereKarte });
    nachbarnVorladen(blatt);
  }
  weltAnhalten(true, wechsel);
}

// ab 1.46.0: nach dem Wischen die Nachbarkarte im selben Fenster zeigen. Der Inhalt wird ganz ersetzt, damit nichts von der
// alten Karte stehen bleibt (Bilder, angetipptes Full-Art) und ihre Bilder gleich wieder frei sind.
function andereKarte(id) {
  const o = Z.offen, zustand = Z.letzterZustand;
  const ministry = o.art === 'ministry';
  o.daten = ministry ? ministryFuer(zustand, id) : charakterFuer(id);
  o.blatt.style.setProperty('--farbe', ministry ? aussehenFuer(id).dach : mitarbeiterAussehen(id).farbe);
  o.blatt.replaceChildren();
  o.blatt.scrollTop = 0;
  o.html = '';
  spielen('blaettern');
  kartenAktualisieren(zustand);
  nachbarnVorladen(o.blatt);
  return bilderBereit(o.blatt);
}

// nur die Karte davor und danach, und nur laden (nicht entpacken) – schont den Speicher auf dem iPhone
function nachbarnVorladen(blatt) {
  setTimeout(() => {
    const o = Z.offen, zustand = Z.letzterZustand;
    if (!o || o.blatt !== blatt || !zustand) return;
    for (const richtung of [1, -1]) {
      const id = blaetterNachbar(o.blaettern, o.daten.id, richtung);
      if (id === null) continue;
      const t = document.createElement('template');
      t.innerHTML = o.art === 'ministry' ? ministryHtml(ministryFuer(zustand, id), zustand) : charakterHtml(charakterFuer(id), zustand);
      for (const b of t.content.querySelectorAll('.tcg-karte img[src]')) new Image().src = b.getAttribute('src');
    }
  }, BLAETTERN.vorladenMs);
}

function fremdesBuchOeffnen(ebene, aktionen, profil) {
  fenster(ebene, 'vogelbuch', { name: profil.name, voegel: profil.voegel, voegelDatum: profil.voegelDatum }, '', aktionen);
  neuZeichnen();
}

function neuZeichnen() { if (Z.letzterZustand) kartenAktualisieren(Z.letzterZustand); }

export function kartenAktualisieren(zustand) {
  Z.letzterZustand = zustand;
  truheFrageAktualisieren(zustand); // ab 0.32.0
  if (!Z.offen) return;
  const html = Z.offen.art === 'ministry' ? ministryHtml(Z.offen.daten, zustand)
    : Z.offen.art === 'charakter' ? charakterHtml(Z.offen.daten, zustand)
      : Z.offen.art === 'spenden' ? spendenHtml(zustand)
        : Z.offen.art === 'prestige' ? prestigeHtml(zustand)
          : Z.offen.art === 'erfolge' ? erfolgeHtml(zustand)
          : Z.offen.art === 'erfolg' ? (Z.offen.daten === 'voegel' ? vogelbuchHtml(zustand) : erfolgDetailHtml(Z.offen.daten, zustand))
          : Z.offen.art === 'vogelbuch' ? vogelbuchHtml(zustand)
          : Z.offen.art === 'shop' ? shopHtml(zustand)
          : Z.offen.art === 'belohnung' ? belohnungHtml(Z.offen.daten, zustand)
          : Z.offen.art === 'pass' ? passHtml(zustand)
          : Z.offen.art === 'loginserie' ? loginSerieHtml(zustand)
          : Z.offen.art === 'feedback' ? feedbackHtml(Z.offen.daten)
          : Z.offen.art === 'spielidee' ? spielideeHtml(Z.offen.daten) // ab 1.43.0
          : Z.offen.art === 'rangliste' ? ranglisteHtml(Z.offen.daten)
          : Z.offen.art === 'profil' ? profilHtml(Z.offen.daten)
          : Z.offen.art === 'profilgestalten' ? profilGestaltenHtml(zustand, Z.offen.daten)
          : Z.offen.art === 'einstellungen' ? einstellungenHtml(Z.offen.daten)
          : Z.offen.art === 'werben' ? werbenHtml(Z.offen.daten) // ab 1.19.0
          : Z.offen.art === 'auswahl' ? auswahlHtml(zustand)
          : Z.offen.art === 'raetsel' ? raetselHtml(zustand) // ab 1.12.0
          : Z.offen.art === 'tempel' ? tempelHtml(zustand, Z.offen.daten) // ab 1.44.0
          : Z.offen.art === 'himmelfahrt' ? himmelfahrtHtml(zustand, Z.offen.daten) // ab 1.15.0
          : Z.offen.art === 'heiligenacht' ? heiligenachtHtml(zustand, Z.offen.daten) // ab 1.24.0
          : Z.offen.art === 'ichbin' ? ichbinHtml(zustand) // ab 1.41.0
          : sammlungHtml(zustand);
  if (html !== Z.offen.html) {
    Z.offen.html = html;
    // nur Unterschiede übernehmen, damit Bilder nicht ständig neu geladen werden (ab 0.7.0)
    htmlAbgleichen(Z.offen.blatt, html);
  }
}
