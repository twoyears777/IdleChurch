// ANSICHT: Ministry-Karte, Charakter-Karte (Mitarbeiter), Karten-Sammlung,
// Spenden-Übersicht, Prestige, Shop und neue Karten (Belohnung) als Fenster von unten.
// Keine eigenen Texte, Farben oder Spielwerte.
import { TEXTE } from '../inhalte/texte.js';
import { REGELN } from '../inhalte/regeln.js';
import { MINISTRIES } from '../inhalte/ministries/index.js';
import { ALLE_CHARAKTERE, mitarbeiterFuer, charakterFuer } from '../inhalte/mitarbeiter/index.js';
import { aussehenFuer, mitarbeiterAussehen, seltenheitAussehen, kartenRahmen, kartenRahmenErsatz, kartenBildMinistry, kartenBildCharakter, kartenFullart, SYMBOLE, erfolgAussehen, medailleFuer, medailleBild, truheBild, shopAussehen, KARTEN_STAPEL, SHOP_CHANCE_MAX , PRUEFUNG_SYMBOLE } from '../../design/aussehen.js';
import { ANIMATION } from '../../design/aussehen.js';
import { TRUHEN, KOLLEKTEN_KORB } from '../inhalte/truhen.js';
import { kannTruheKaufen, korbBereit, korbWartezeit, shopTruhen, epischGarantieIn } from '../logik/truhen.js';
import { eventVonCharakter, imTopf } from '../logik/events.js';
import { kartenshopAngebot, kartenshopRestSek, kartenshopRerollPreis } from '../logik/kartenshop.js'; // Karten-Shop (ab 0.25.0)
import { KARTENSHOP } from '../inhalte/kartenshop.js'; // nur der Startpreis für den Hinweis unter dem Reroll-Knopf (ab 0.33.0)
import { truheFuer, truhenVerteilung } from '../logik/truhen.js'; // Bestätigungsfenster vor dem Truhenkauf (ab 0.32.0)
import { sammelbareKarten } from '../logik/karten.js'; // ab 0.32.0

// Abzeichen der Event-Charaktere (ab 0.24.0): Text aus texte.js → events.<id>.abzeichen, sonst leer
function eventAbzeichen(ma) {
  const e = eventVonCharakter(ma);
  return e?.abzeichen ? TEXTE.events[e.id]?.abzeichen || '' : '';
}
import { kartenStand, kartenSumme, ministryFortschritt } from '../logik/karten.js';
import { alleErfolgStaende, erfolgStand, erfolgStufen, erfolgFuer } from '../logik/erfolge.js';
import { gebaeudeSvg } from '../../design/gebaeude.js';
import { bild, ASSETS } from '../../design/assets.js';
import { mitarbeiterBoni, mitarbeiterNaechstesBringt, kartenBoni, levelRahmen, ministryLookStufe, alleMinistriesFaktor, platzFaktor } from '../logik/formeln.js';
import { ertrag, ertragSek, gesamtFaktor, geschwindigkeitGesamt, mitarbeiterLevel, spendenProSekunde, ministryKarteFrei,
  kannPrestige, prestigeFortschritt, prestigeSegen, karteVerbesserbar, mitarbeiterVerbesserbar } from '../logik/spiel.js';
import { aktiveMinistries, anzahlPlaetze, ministryFuer, verfuegbareMinistries } from '../logik/plaetze.js';
import { zeitSegenRest } from '../logik/zeitsegen.js';
import { evaWerte, evaStatus } from '../logik/eva.js';
import { mannaWerte, mannaStatus } from '../logik/mose.js'; // ab 0.32.0, Mose
import { paulusWerte, paulusStatus } from '../logik/paulus.js'; // ab 0.32.0
import { alleOhneAktiv, alleWirkung, offlineAnteil, verschiedeneKarten, sammlungProzent, sammlungFaktorFuer } from '../logik/spiel.js';
import { ruthWerte, ruthStatus } from '../logik/ruth.js'; // ab 0.32.0
import { josuaWerte, josuaNaechsteStufe, josuaStufeAuf, josuaLevel, josuaRest, JOSUA } from '../logik/josua.js'; // ab 0.32.0; josuaRest ab 0.35.0
// ab 0.35.0: Seite „Neuer Durchlauf“, Prüfungen und Gaben
import { pruefungFuer, pruefungenPruefen, gabeFuer, gabeStaerke, gabeAktiv, aktiveGaben, gleichtAus, auswahlTauschen, prestigeKartenPlus } from '../logik/pruefungen.js';
import { auswahlEmpfehlung } from '../logik/spiel.js';
import { zahl, faktor, faktorKurz, esc, dauer as zeitText } from './format.js';
import { htmlAbgleichen } from './abgleich.js';
import { minutenSeit, NAME_MAX } from '../logik/konto.js';
import { profilZustand } from '../logik/spielerprofil.js';
import { aktiverPass, passFortschritt, passRest, stufeStatus, passTempoFaktor, passTempoRest } from '../logik/pass.js';
import { ansichtLaden, ansichtSpeichern, sortierungWaehlen, kategorieUmschalten, kartenSortieren, SORTIERUNGEN, FILTER, filterUmschalten, charakterAufFeld } from '../logik/sammlung.js';

let sammlungAnsicht = null; // Sortierung und Auf/Zu der Kartenübersicht (ab 0.10.0-8), beim ersten Öffnen geladen
let passBlaseOffen = false; // ab 0.23.0: Sprechblase „So bekommst du Pass-XP“ am Fortschrittsbalken
let neuigkeitenOffen = false; // ab 0.21.0: Neuigkeiten in den Einstellungen auf/zu (beim Öffnen des Fensters zu)
let letzterZustand = null;  // damit Sortieren/Zuklappen sofort neu zeichnen kann
let offen = null; // { art: 'ministry'|'charakter'|'sammlung'|'spenden'|'prestige'|'erfolge'|'shop'|'belohnung', daten, verlauf, blatt, hg, html }
// Woher die nächste Karte geöffnet wird (für den Zurück-Knopf). Wird nur gesetzt,
// wenn man aus einem offenen Fenster heraus eine andere Karte öffnet.
let verlaufFuerNaechstes = [];

function weiterOeffnen(aktion, ...werte) {
  verlaufFuerNaechstes = [...offen.verlauf, { art: offen.art, daten: offen.daten }];
  aktion(...werte);
}

function zurueckGehen(aktionen) {
  const verlauf = [...offen.verlauf];
  const ziel = verlauf.pop();
  if (!ziel) return;
  verlaufFuerNaechstes = verlauf;
  if (ziel.art === 'sammlung') aktionen.sammlungOeffnen(ziel.daten); // ab 0.21.0: daten = 'ministry' | 'charakter' | null
  else if (ziel.art === 'spenden') aktionen.spendenOeffnen();
  else if (ziel.art === 'ministry') aktionen.ministryOeffnen(ziel.daten);
  else if (ziel.art === 'charakter') aktionen.charakterOeffnen(ziel.daten);
  else if (ziel.art === 'erfolge') aktionen.erfolgeOeffnen();
  else if (ziel.art === 'rangliste') aktionen.ranglisteOeffnen();
}

// Knopf oben links, nur wenn die Karte aus einem anderen Fenster geöffnet wurde
function zurueckKnopf() {
  const ziel = offen && offen.verlauf[offen.verlauf.length - 1];
  if (!ziel) return '';
  const name = ziel.art === 'sammlung' ? sammlungTitel(ziel.daten)
    : ziel.art === 'spenden' ? TEXTE.spendenUebersicht.titel
      : ziel.art === 'erfolge' ? TEXTE.erfolge.titel
        : ziel.art === 'rangliste' ? TEXTE.rangliste.titel : ziel.daten.name;
  return `<button class="zurueck" data-zurueck>${SYMBOLE.zurueck} ${esc(TEXTE.navigation.zurueckZu(name))}</button>`;
}

// Art des offenen Fensters (ab 0.23.0, z. B. damit „Danke!“ nur das Feedback-Fenster schließt)
export function offeneArt() { return offen?.art || null; }

export function schliessen() {
  entfernen();
  verlaufZurueck();
}
function entfernen() {
  truheFrageSchliessen(); // ab 0.32.0
  if (!offen) return;
  offen.hg.remove();
  offen.blatt.remove();
  offen = null;
}

// Ab 0.36.0 (Aufräum-Analyse B7, Android): Ein offenes Fenster steht als Eintrag im Browser-Verlauf. Die Zurück-Geste
// schließt dann das Fenster statt die App. Wechsel zwischen Fenstern legen keinen neuen Eintrag an.
let verlaufAktiv = false;
let popIgnorieren = false;
function verlaufMerken() {
  if (verlaufAktiv) return;
  try { history.pushState({ idlechurchFenster: true }, ''); verlaufAktiv = true; } catch { /* z. B. in Tests */ }
}
function verlaufZurueck() {
  if (!verlaufAktiv) return;
  setTimeout(() => { // erst danach: wird gleich ein neues Fenster geöffnet, bleibt der Eintrag
    if (offen || !verlaufAktiv) return;
    verlaufAktiv = false;
    popIgnorieren = true;
    try { history.back(); } catch { popIgnorieren = false; }
  }, 0);
}
if (typeof window !== 'undefined') {
  window.addEventListener('popstate', () => {
    if (popIgnorieren) { popIgnorieren = false; return; }
    if (!verlaufAktiv) return;
    verlaufAktiv = false;
    entfernen();
  });
}

function fenster(ebene, art, daten, farbe, aktionen) {
  const verlauf = verlaufFuerNaechstes;
  verlaufFuerNaechstes = [];
  entfernen();
  verlaufMerken();
  const hg = document.createElement('div');
  hg.className = 'hintergrund';
  if (art !== 'auswahl') hg.addEventListener('click', schliessen); // ab 0.35.0: „Neuer Durchlauf“ schließt nur über „Los geht's!“
  const blatt = document.createElement('div');
  blatt.className = 'blatt';
  blatt.dataset.art = art; // ab 0.11.0-5: Fenster können eigenes Aussehen haben (z. B. Shop)
  blatt.style.setProperty('--farbe', farbe);
  blatt.addEventListener('click', (e) => {
    if (e.target.closest('.schliessen')) return schliessen();
    if (e.target.closest('[data-zurueck]')) return zurueckGehen(aktionen);
    const hoch = e.target.closest('[data-aufsteigen]');
    if (hoch && !hoch.disabled) {
      if (art === 'ministry') aktionen.karteAufsteigen(daten);
      else if (art === 'charakter') aktionen.mitarbeiterAufsteigen(daten);
    }
    const er = e.target.closest('[data-erfolg-einsammeln]');
    if (er && !er.disabled) return aktionen.erfolgEinsammeln(er.dataset.erfolgEinsammeln);
    const ed = e.target.closest('[data-erfolg-details]');
    if (ed) return weiterOeffnen(aktionen.erfolgOeffnen, ed.dataset.erfolgDetails);
    if (art === 'auswahl' && auswahlKlick(e, aktionen)) return; // ab 0.35.0: Seite „Neuer Durchlauf“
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
    const ps = e.target.closest('[data-pass-stufe]'); // Pass (ab 0.23.0): erreichte Stufe abholen
    if (ps && !ps.disabled) return aktionen.passAbholen(Number(ps.dataset.passStufe), ps);
    if (e.target.closest('[data-pass-balken]')) { passBlaseOffen = !passBlaseOffen; return letzterZustand && kartenAktualisieren(letzterZustand); }
    if (e.target.closest('[data-zu-einstellungen]')) return weiterOeffnen(aktionen.einstellungenOeffnen);
    const pf = e.target.closest('[data-profil]'); // Profil-Karte (ab 0.34.0): Spieler in der Rangliste antippen
    if (pf) return weiterOeffnen(aktionen.profilOeffnen, pf.dataset.profil, pf.classList.contains('ich'));
    const ko = e.target.closest('[data-konto-knopf]'); // Konto (ab 0.21.0)
    if (ko && !ko.disabled) return aktionen.kontoAktion(ko.dataset.kontoKnopf, kontoWerte(ko));
    if (e.target.closest('[data-nutzung-schalter]')) return aktionen.nutzungUmschalten(); // Nutzungsdaten (ab 0.25.0)
    if (e.target.closest('[data-neuigkeiten]')) { neuigkeitenOffen = !neuigkeitenOffen; return letzterZustand && kartenAktualisieren(letzterZustand); }
    const so = e.target.closest('[data-sortieren]');
    if (so) return sammlungAnsichtAendern(sortierungWaehlen(sammlungAnsicht, so.dataset.sortieren));
    const fi = e.target.closest('[data-filter]');
    if (fi) return sammlungAnsichtAendern(filterUmschalten(sammlungAnsicht, fi.dataset.filter));
    const kl = e.target.closest('[data-klappen]');
    if (kl) return sammlungAnsichtAendern(kategorieUmschalten(sammlungAnsicht, kl.dataset.klappen));
    const mk = e.target.closest('[data-karte-ministry]');
    if (mk) weiterOeffnen(aktionen.ministryOeffnen, MINISTRIES.find((m) => m.id === mk.dataset.karteMinistry));
    const gk = e.target.closest('[data-gross-art]'); // Belohnungs-Fenster (ab 0.23.0): Karte antippen = groß in die Mitte
    if (gk) return karteGrossZeigen(letzterZustand, gk.dataset.grossArt, gk.dataset.grossId);
    const ck = e.target.closest('[data-karte-charakter]');
    if (ck) weiterOeffnen(aktionen.charakterOeffnen, charakterFuer(ck.dataset.karteCharakter));
  });
  // Konto (ab 0.21.0): Eingabetaste im Formular = Hauptaktion (data-konto). Ersetzt das Spitzname-Feld von 0.12.0.
  blatt.addEventListener('submit', (e) => {
    const form = e.target.closest('[data-konto]');
    if (!form) return;
    e.preventDefault();
    document.activeElement?.blur?.(); // Tastatur zu
    aktionen.kontoAktion(form.dataset.konto, kontoWerte(form));
  });
  ebene.append(hg, blatt);
  offen = { art, daten, verlauf, hg, blatt, html: '' };
}

export function ministryKarteOeffnen(ebene, ministry, zustand, aktionen) {
  fenster(ebene, 'ministry', ministry, aussehenFuer(ministry.id).dach, aktionen);
  kartenAktualisieren(zustand);
}

export function charakterKarteOeffnen(ebene, mitarbeiter, zustand, aktionen) {
  fenster(ebene, 'charakter', mitarbeiter, mitarbeiterAussehen(mitarbeiter.id).farbe, aktionen);
  kartenAktualisieren(zustand);
}

// bereich (ab 0.21.0, Wunsch Lukas): 'ministry' = nur Ministry-Karten, 'charakter' = nur Charakter-Karten, sonst beide
export function sammlungOeffnen(ebene, zustand, aktionen, bereich = null) {
  fenster(ebene, 'sammlung', bereich === 'ministry' || bereich === 'charakter' ? bereich : null, '', aktionen);
  kartenAktualisieren(zustand);
}

function sammlungTitel(bereich) {
  const T = TEXTE.sammlung;
  return bereich === 'ministry' ? T.ministryKarten : bereich === 'charakter' ? T.charakterKarten : T.titel;
}

export function spendenOeffnen(ebene, zustand, aktionen) {
  fenster(ebene, 'spenden', null, '', aktionen);
  kartenAktualisieren(zustand);
}

export function shopOeffnen(ebene, zustand, aktionen) {
  fenster(ebene, 'shop', null, '', aktionen);
  kartenAktualisieren(zustand);
}

// Neue Karten zeigen (nach einer Truhe oder einem Prestige).
// daten = { titel, truhe (id oder null), karten: [{ art, id, anzahl }], spenden, segen (Kollekten-Korb) }
export function belohnungOeffnen(ebene, zustand, aktionen, daten) {
  fenster(ebene, 'belohnung', daten, '', aktionen);
  kartenAktualisieren(zustand);
}

// Ein Erfolg mit allen Stufen (ab 0.9.0-4); daten = id des Erfolgs
export function erfolgOeffnen(ebene, zustand, aktionen, id) {
  if (!erfolgFuer(id)) return;
  fenster(ebene, 'erfolg', id, '', aktionen);
  kartenAktualisieren(zustand);
}

export function erfolgeOeffnen(ebene, zustand, aktionen) {
  fenster(ebene, 'erfolge', null, '', aktionen);
  kartenAktualisieren(zustand);
}

// Medaille: Farbe/Bild je nach Rang, Symbol des Erfolgs in der Mitte, Stufe als Band
function medaille(stand, gross = false) {
  const art = medailleFuer(stand.erreicht, stand.stufenGesamt);
  const bildUrl = medailleBild(art);
  return `<div class="medaille m-${art} ${gross ? 'gross' : ''}">${bildUrl ? bild(bildUrl, '', 'md-bild') : ''}
      <span class="md-symbol">${erfolgAussehen(stand.erfolg.id).symbol}</span>
      <span class="md-stufe" aria-label="${esc(TEXTE.erfolge.stufe(stand.erreicht, stand.stufenGesamt))}">${esc(TEXTE.erfolge.stufeBand(stand.erreicht, stand.stufenGesamt))}</span></div>`;
}

// ab 0.33.0: kleines Karten-Schild an der Ecke des Belohnungs-Knopfs, Rand in der Farbe der Seltenheit
function karteSchild(seltenheit) {
  if (!seltenheit) return '';
  return `<span class="ek-karte" data-seltenheit="${esc(seltenheit)}" role="img"
    aria-label="${esc(TEXTE.erfolge.karteBelohnung(TEXTE.seltenheit[seltenheit] || ''))}">${SYMBOLE.karte}</span>`;
}

function erfolgKnopf(stand) {
  const T = TEXTE.erfolge;
  const karte = karteSchild(stand.naechsteKarte);
  if (stand.offen > 0) {
    return `<button class="erfolg-knopf bereit" data-erfolg-einsammeln="${esc(stand.erfolg.id)}">
      <small>${esc(T.einsammeln)}</small><b>${SYMBOLE.segen} ${zahl(stand.naechsteBelohnung)}</b>${karte}</button>`;
  }
  if (stand.fertig) return `<div class="erfolg-knopf fertig"><b>${SYMBOLE.fertig}</b></div>`;
  return `<div class="erfolg-knopf" aria-label="${esc(T.belohnung)}"><small>${esc(T.belohnung)}</small><b>${SYMBOLE.segen} ${zahl(stand.naechsteBelohnung)}</b>${karte}</div>`;
}

function erfolgZeile(stand, rang = false) {
  const T = TEXTE.erfolge;
  const id = stand.erfolg.id;
  const name = rang ? T.rang : T[id].name;
  const fortschritt = stand.fertig ? T.fertig : T.fortschritt(zahl(stand.wert), zahl(stand.ziel));
  return `<div class="erfolg ${rang ? 'erfolg-rang' : ''} ${stand.offen > 0 ? 'offen' : ''}" data-erfolg-details="${esc(id)}" role="button" aria-label="${esc(T.details(name))}">
      ${medaille(stand, rang)}
      <div class="erfolg-text">
        <div class="erfolg-name"><b>${esc(name)}</b></div>
        <div class="erfolg-balken"><div style="width:${Math.round(stand.anteil * 100)}%"></div><span>${esc(fortschritt)}</span></div>
      </div>
      ${erfolgKnopf(stand)}</div>`;
}

function erfolgName(id) {
  return id === 'rang' ? TEXTE.erfolge.rang : TEXTE.erfolge[id].name;
}

// Eine Stufe im Detail-Fenster: Nummer als kleine Medaille, Ziel, Balken bzw. Status, Belohnung
function stufeZeile(st, gesamt, erfolgId) {
  const T = TEXTE.erfolge;
  const art = medailleFuer(st.status === 'gesperrt' || st.status === 'aktuell' ? 0 : st.nr, gesamt);
  const mitte = st.status === 'aktuell'
    ? `<div class="erfolg-balken"><div style="width:${Math.round(st.anteil * 100)}%"></div><span>${esc(T.fortschritt(zahl(st.wert), zahl(st.ziel)))}</span></div>`
    : `<small>${esc(st.status === 'gesperrt' ? T.gesperrt : st.status === 'eingesammelt' ? T.eingesammelt : T.geschafft)}</small>`;
  const rechts = st.naechsteBereit
    ? `<button class="erfolg-knopf bereit" data-erfolg-einsammeln="${esc(erfolgId)}"><small>${esc(T.einsammeln)}</small><b>${SYMBOLE.segen} ${zahl(st.segen)}</b></button>`
    : st.status === 'eingesammelt'
      ? `<div class="erfolg-knopf fertig" aria-label="${esc(T.eingesammelt)}"><small>${SYMBOLE.fertig}</small><b>${SYMBOLE.segen} ${zahl(st.segen)}</b></div>`
      : `<div class="erfolg-knopf" aria-label="${esc(T.belohnung)}"><small>${esc(T.belohnung)}</small><b>${SYMBOLE.segen} ${zahl(st.segen)}</b></div>`;
  // ab 0.33.0: Stufen mit Karte bekommen ein Schild mit Seltenheit (Symbol + Name) und einen farbigen Rand
  const kartenZeile = st.karte
    ? `<span class="stufe-karte" data-seltenheit="${esc(st.karte)}"><i>${seltenheitAussehen(st.karte).symbol}</i>${esc(T.karteBelohnung(TEXTE.seltenheit[st.karte] || ''))}</span>` : '';
  return `<div class="stufe s-${st.status}" ${st.karte ? `data-karte="${esc(st.karte)}"` : ''}>
      <span class="stufe-nr medaille klein m-${art}"><span class="md-symbol">${zahl(st.nr)}</span></span>
      <div class="erfolg-text"><div class="erfolg-name"><b>${esc(T.stufeNr(st.nr))}</b><span class="stufe-ziel">${zahl(st.ziel)}</span></div>${kartenZeile}${mitte}</div>
      ${rechts}</div>`;
}

function erfolgDetailHtml(id, zustand) {
  const T = TEXTE.erfolge;
  const erfolg = erfolgFuer(id);
  const stand = erfolgStand(zustand, erfolg);
  const stufen = erfolgStufen(zustand, erfolg).map((st) => ({ ...st, wert: stand.wert }));
  const fortschritt = stand.fertig ? T.fertig : T.fortschritt(zahl(stand.wert), zahl(stand.ziel));
  return `
    <div class="karte-kopf">${zurueckKnopf()}<h2 class="karte-titel">${esc(erfolgName(id))}</h2>
      <button class="schliessen" aria-label="${esc(T.schliessen)}">${SYMBOLE.schliessen}</button></div>
    <div class="erfolg-detail-kopf">${medaille(stand, true)}
      <div class="erfolg-text"><div class="karte-unter">${esc(id === 'rang' ? T.rangZaehlt : T[id].zaehlt)}</div>
        <div class="erfolg-balken"><div style="width:${Math.round(stand.anteil * 100)}%"></div><span>${esc(fortschritt)}</span></div></div></div>
    <h3 class="abschnitt">${esc(T.stufenKopf(stand.erreicht, stand.stufenGesamt))}</h3>
    <div class="stufen-liste">${stufen.map((st) => stufeZeile(st, stand.stufenGesamt, id)).join('')}</div>`;
}

function erfolgeHtml(zustand) {
  const T = TEXTE.erfolge;
  const staende = alleErfolgStaende(zustand);
  const rang = staende.find((s) => s.erfolg.id === 'rang');
  const rest = staende.filter((s) => s !== rang);
  return `
    <div class="karte-kopf"><h2 class="karte-titel">${SYMBOLE.erfolge} ${esc(T.titel)}</h2>
      <button class="schliessen" aria-label="${esc(T.schliessen)}">${SYMBOLE.schliessen}</button></div>
    <div class="erfolge-tafel">${erfolgZeile(rang, true)}</div>
    <div class="erfolge-liste">${rest.map((s) => erfolgZeile(s)).join('')}</div>`;
}

// Rangliste (ab 0.12.0, Wunsch Lukas): nur Name und Prestige.
// daten = { status: 'laedt' | 'fehler' | 'fertig', liste: [{ platz, spitzname, prestige, ich }], hatName }
// Die Liste kommt später aus dem Netz; main.js ändert daten und ruft kartenAktualisieren.
export function ranglisteOeffnen(ebene, zustand, aktionen, daten) {
  fenster(ebene, 'rangliste', daten, '', aktionen);
  kartenAktualisieren(zustand);
}

function ranglisteHtml(daten) {
  const T = TEXTE.rangliste;
  let inhalt;
  if (daten.status === 'laedt') inhalt = `<p class="rangliste-hinweis">${esc(T.laedt)}</p>`;
  else if (daten.status === 'fehler') inhalt = `<p class="rangliste-hinweis">${esc(T.fehler)}</p>`;
  else if (!daten.liste.length) inhalt = `<p class="rangliste-hinweis">${esc(T.leer)}</p>`;
  else {
    let vorher = 0;
    inhalt = `<div class="rangliste-kopf"><span>${esc(T.name)}</span><span>${esc(T.prestige)}</span></div>
      <ol class="rangliste-liste">${daten.liste.map((e, i) => {
        const luecke = i > 0 && e.ich && e.platz > vorher + 1 ? ' luecke' : ''; // eigener Platz weiter unten
        vorher = e.platz;
        return `<li class="zeile rang-zeile${e.ich ? ' ich' : ''}${e.platz <= 3 ? ' oben' + e.platz : ''}${luecke}" data-profil="${esc(e.spitzname)}">
          <span class="rang-platz">${esc(T.platz(e.platz))}</span>
          <div class="z-text"><b>${esc(e.ich ? T.du(e.spitzname) : e.spitzname)}</b></div>
          <span class="sz-wert">${SYMBOLE.prestige} ${zahl(e.prestige)}</span><span class="rang-weiter" aria-hidden="true">${SYMBOLE.weiter}</span></li>`;
      }).join('')}</ol>`;
  }
  const ohneName = daten.hatName ? '' : `<div class="zeile rang-ohne-name"><div class="z-text"><b>${esc(T.ohneName)}</b></div></div>
    <button class="segen-knopf breit-knopf" data-zu-einstellungen>${esc(T.zuEinstellungen)}</button>`;
  return `
    ${zurueckKnopf()}
    <div class="karte-kopf"><h2 class="karte-titel">${SYMBOLE.rangliste} ${esc(T.titel)}</h2>
      <button class="schliessen" aria-label="${esc(T.schliessen)}">${SYMBOLE.schliessen}</button></div>
    ${ohneName}
    ${inhalt}`;
}

// Profil-Karte (ab 0.34.0, Wunsch Lukas): Spieler in der Rangliste antippen (auch sich selbst). Kompakt:
// Platz, drei Statistiken, die besten Karten klein und nicht antippbar. Aufbereitung in js/logik/spielerprofil.js.
// daten = { name, ich, status: 'laedt' | 'fehler' | 'fertig', profil } – main.js ändert daten und ruft kartenAktualisieren.
export function profilOeffnen(ebene, zustand, aktionen, daten) {
  fenster(ebene, 'profil', daten, '', aktionen);
  kartenAktualisieren(zustand);
}

function profilHtml(daten) {
  const T = TEXTE.profil;
  const p = daten.profil;
  let inhalt;
  if (daten.status === 'laedt') inhalt = `<p class="rangliste-hinweis">${esc(T.laedt)}</p>`;
  else if (daten.status === 'fehler' || !p) inhalt = `<p class="rangliste-hinweis">${esc(T.fehler)}</p>`;
  else {
    const fremd = profilZustand(p); // nur die gezeigten Karten des anderen Spielers, nie der eigene Stand
    const wert = (symbol, n, name) => `<div class="profil-wert"><span class="pw-symbol">${symbol}</span><b>${zahl(n)}</b><small>${esc(name)}</small></div>`;
    const karten = p.beste.length
      ? `<div class="profil-karten" data-anzahl="${p.beste.length}">${p.beste.map((k) => `<div class="profil-karte">${kleineKarteHtml(fremd, k.art, k.id)}<b class="pk-level">${esc(TEXTE.sammlung.level(k.level))}</b></div>`).join('')}</div>`
      : `<p class="rangliste-hinweis">${esc(T.keineKarten)}</p>`;
    inhalt = `<p class="profil-platz">${esc(daten.ich ? T.platzDu(p.platz) : T.platz(p.platz))}</p>
      <div class="profil-werte">${wert(SYMBOLE.prestige, p.prestige, T.prestige)}${wert(SYMBOLE.ministries, p.stufen, T.stufen)}${wert(SYMBOLE.charaktere, p.charaktere, T.charaktere)}</div>
      <h3 class="profil-titel">${esc(T.besteKarten)}</h3>
      ${karten}`;
  }
  return `
    ${zurueckKnopf()}
    <div class="karte-kopf"><h2 class="karte-titel">${SYMBOLE.rangliste} ${esc(p?.name || daten.name)}</h2>
      <button class="schliessen" aria-label="${esc(TEXTE.rangliste.schliessen)}">${SYMBOLE.schliessen}</button></div>
    ${inhalt}`;
}

// Einstellungen (ab 0.12.0, Wunsch Lukas). Ab 0.21.0: Konto statt Spitzname (Name in der Rangliste = Benutzername).
// daten = { konto } – konto = ansicht aus js/system/wolke.js (wird dort geändert, alle 0,25 s neu gezeichnet)
export function einstellungenOeffnen(ebene, zustand, aktionen, daten) {
  neuigkeitenOffen = false;
  fenster(ebene, 'einstellungen', daten, '', aktionen);
  kartenAktualisieren(zustand);
}

function einstellungenHtml(daten) {
  const T = TEXTE.einstellungen;
  return `
    ${zurueckKnopf()}
    <div class="karte-kopf"><h2 class="karte-titel">${SYMBOLE.einstellungen} ${esc(T.titel)}</h2>
      <button class="schliessen" aria-label="${esc(T.schliessen)}">${SYMBOLE.schliessen}</button></div>
    ${kontoHtml(daten.konto)}
    ${nutzungHtml(daten.nutzungAn)}
    ${neuigkeitenHtml(daten.version)}`;
}

// Schalter „Nutzungsdaten teilen“ (ab 0.25.0, Auftrag Lukas): anonyme Nutzungsdaten, Standard an. an = () => true/false
function nutzungHtml(an) {
  if (!an) return '';
  const T = TEXTE.einstellungen;
  const ein = an();
  return `<div class="zeile nutzung-zeile"><div class="z-text"><b>${esc(T.nutzungsdaten)}</b></div>
    <button type="button" class="schalter${ein ? ' an' : ''}" role="switch" aria-checked="${ein}" aria-label="${esc(T.nutzungsdaten)}" data-nutzung-schalter><i></i></button></div>`;
}

// Werte aller Felder im Formular des Knopfs (Konto, ab 0.21.0)
function kontoWerte(el) {
  const form = el.closest('form');
  return form ? Object.fromEntries(new FormData(form)) : {};
}

// Konto (ab 0.21.0, Wunsch Lukas): einloggen per E-Mail-Code oder Benutzername + Passwort, danach Sync-Status.
// k = { angemeldet, benutzername, gesichert, status, frage, schritt, meldung, laedt, email, name }
function kontoHtml(k) {
  if (!k) return '';
  const T = TEXTE.konto;
  const aus = k.laedt ? ' disabled' : '';
  const knopf = (aktion, text, extra = '') => `<button type="button" class="segen-knopf${extra}" data-konto-knopf="${aktion}"${aus}>${esc(text)}</button>`;
  const zurueck = knopf('zurueck', T.zurueck, ' konto-zurueck');
  const feld = (name, typ, wert, platzhalter, mehr = '') => `<input class="spitzname-feld" name="${name}" type="${typ}" value="${esc(wert)}"
    placeholder="${esc(platzhalter)}" autocapitalize="off" autocorrect="off" spellcheck="false" ${mehr}>`;
  const text = k.laedt ? T.laedt : k.meldung === 'code_gesendet' ? T.codeText(k.email) : (T.meldungen[k.meldung] || '');
  const fehler = !k.laedt && k.meldung && k.meldung !== 'code_gesendet';
  const meldung = `<span class="einstellung-meldung${fehler ? ' fehler' : ''}" aria-live="polite">${esc(text)}</span>`;
  const kopf = `<b class="konto-titel">${SYMBOLE.konto} ${esc(T.titel)}</b>`;
  let inhalt;
  if (k.angemeldet && k.frage) {
    const stand = (art, titel, z) => `<div class="zeile konto-stand"><div class="z-text"><b>${esc(titel)}</b>
      <span>${esc(T.uebersicht(zahl(z.prestige), zahl(z.karten), zahl(z.segen)))}</span></div>${knopf(art, T.behalten)}</div>`;
    inhalt = `<b>${esc(T.frageTitel)}</b><span class="konto-text">${esc(T.frageText)}</span>
      ${stand('behalten-lokal', T.dieses, k.frage.lokal)}${stand('behalten-wolke', T.imKonto, k.frage.wolke)}`;
  } else if (k.angemeldet) {
    const min = k.gesichert ? minutenSeit(Date.now(), k.gesichert) : -1;
    const status = k.status === 'speichert' ? T.speichert : k.status === 'offline' ? T.offline
      : k.status === 'fehler' ? T.fehlerStatus : min < 0 ? T.nochNicht : min < 1 ? T.gespeichertJetzt : T.gespeichertVor(min);
    inhalt = `<div class="konto-zeile"><div class="z-text"><b>${esc(T.angemeldetAls(k.benutzername))}</b><span>${esc(status)}</span></div>
      ${knopf('abmelden', T.abmelden)}</div>`;
  } else if (k.schritt === 'email') {
    inhalt = `<form class="konto-form" data-konto="code-senden"><span class="konto-text">${esc(T.emailText)}</span>
      <label><span class="konto-label">${esc(T.email)}</span>${feld('email', 'email', k.email, T.emailPlatzhalter, 'autocomplete="email" inputmode="email" enterkeyhint="send"')}</label>
      <div class="konto-knoepfe">${zurueck}${knopf('code-senden', T.codeSenden)}</div></form>`;
  } else if (k.schritt === 'code') {
    inhalt = `<form class="konto-form" data-konto="code-pruefen">
      <label><span class="konto-label">${esc(T.code)}</span>${feld('code', 'text', '', T.codePlatzhalter, 'autocomplete="one-time-code" inputmode="numeric" maxlength="10" enterkeyhint="go"')}</label>
      <div class="konto-knoepfe">${zurueck}${knopf('code-pruefen', T.einloggen)}</div></form>`;
  } else if (k.schritt === 'emailName') {
    inhalt = `<form class="konto-form" data-konto="email-name">
      <label><span class="konto-label">${esc(T.benutzername)}</span><span class="konto-text">${esc(T.benutzernameText)}</span>
        ${feld('name', 'text', k.name, T.benutzernamePlatzhalter, `autocomplete="username" maxlength="${NAME_MAX}" enterkeyhint="done"`)}</label>
      <div class="konto-knoepfe">${zurueck}${knopf('email-name', T.kontoErstellen)}</div></form>`;
  } else if (k.schritt === 'passwort') {
    inhalt = `<form class="konto-form" data-konto="anmelden">
      <label><span class="konto-label">${esc(T.benutzername)}</span>${feld('name', 'text', k.name, T.benutzernamePlatzhalter, `autocomplete="username" maxlength="${NAME_MAX}"`)}</label>
      <label><span class="konto-label">${esc(T.passwort)}</span>${feld('passwort', 'password', '', T.passwortPlatzhalter, 'autocomplete="current-password" enterkeyhint="go"')}</label>
      <div class="konto-knoepfe">${zurueck}${knopf('registrieren', T.registrieren)}${knopf('anmelden', T.einloggen)}</div></form>`;
  } else {
    inhalt = `<span class="konto-text konto-einladung">${esc(T.einladung)}</span>
      <div class="konto-knoepfe">${REGELN.emailLogin ? knopf('weg-email', T.mitEmail) : ''}${knopf('weg-passwort', T.mitPasswort)}</div>`;
  }
  return `<div class="zeile einstellung konto-bereich">${kopf}${inhalt}${meldung}</div>`;
}

// Neuigkeiten (ab 0.21.0, Wunsch Lukas): aufklappbar, neueste Version oben, pro Version wenige kurze Punkte
// ab 0.22.0 (Wunsch Lukas): ganz oben „Aktuelle Version: …“ (version kommt aus js/system/update.js über main.js; ohne Wert keine Zeile)
function neuigkeitenHtml(aktuell) {
  const N = TEXTE.neuigkeiten;
  const zu = !neuigkeitenOffen;
  const aktuelleZeile = aktuell ? `<div class="zeile neu-version"><div class="z-text"><b>${esc(N.aktuelleVersion(aktuell))}</b></div></div>` : '';
  const liste = aktuelleZeile + N.versionen.map((v) => `<div class="zeile neu-version"><div class="z-text"><b>${esc(N.version(v.version))}</b>
      ${v.punkte.map((p) => `<span class="nv-punkt">${esc(p)}</span>`).join('')}</div></div>`).join('');
  return `<button class="sammlung-kopf klapp-kopf ${zu ? 'zu' : ''}" data-neuigkeiten aria-expanded="${!zu}" aria-label="${esc(`${N.titel}, ${zu ? N.aufklappen : N.zuklappen}`)}">
      <span class="kopf-titel"><i class="klapp-pfeil">${zu ? SYMBOLE.zugeklappt : SYMBOLE.aufgeklappt}</i>${esc(N.titel)}</span></button>
    <div class="neuigkeiten-liste" ${zu ? 'hidden' : ''}>${liste}</div>`;
}

export function prestigeOeffnen(ebene, zustand, aktionen) {
  fenster(ebene, 'prestige', null, '', aktionen);
  kartenAktualisieren(zustand);
}

// ---------- Neuer Durchlauf (ab 0.35.0, Wunsch Lukas): Ministries nach dem Prestige selbst wählen ----------
// Öffnet main.js, solange lauf.auswahl.offen ist (nach der Prestige-Belohnung, auch nach dem Neuladen). Kein Schließen-Knopf:
// die Seite geht nur über „Los geht's!“ zu. Zwei Ministries antippen = tauschen (js/logik/pruefungen.js → auswahlTauschen).
let auswahlPlan = null; // ids Platz 1, 2, … (noch nicht übernommen)
let auswahlMarkiert = null; // zuerst angetipptes Ministry
let auswahlFuer = null; // Prestige-Nr., zu der der Plan gehört (öffnet ein anderes Fenster dazwischen, bleibt der Plan)

export function auswahlOeffnen(ebene, zustand, aktionen) {
  if (auswahlFuer !== zustand.dauerhaft.prestige) auswahlPlan = [...(zustand.lauf.plaetze || [])];
  auswahlFuer = zustand.dauerhaft.prestige;
  auswahlMarkiert = null;
  fenster(ebene, 'auswahl', null, '', aktionen);
  kartenAktualisieren(zustand);
}

// Plan, der zur aktuellen Auswahl passt (sonst die Plätze aus dem Spielstand)
function auswahlPlanFuer(zustand) {
  const topf = verfuegbareMinistries(MINISTRIES, zustand.dauerhaft).map((m) => m.id);
  const n = anzahlPlaetze(verfuegbareMinistries(MINISTRIES, zustand.dauerhaft));
  const ok = Array.isArray(auswahlPlan) && auswahlPlan.length === n && new Set(auswahlPlan).size === n && auswahlPlan.every((id) => topf.includes(id));
  if (!ok) auswahlPlan = [...(zustand.lauf.plaetze || [])];
  return { plan: auswahlPlan, topf };
}

function auswahlKlick(e, aktionen) {
  const z = letzterZustand;
  if (!z) return false;
  const { plan, topf } = auswahlPlanFuer(z);
  const zeile = e.target.closest('[data-auswahl-id]');
  if (zeile) {
    const id = zeile.dataset.auswahlId;
    if (!auswahlMarkiert) auswahlMarkiert = id;
    else if (auswahlMarkiert === id) auswahlMarkiert = null;
    else { auswahlPlan = auswahlTauschen(plan, topf, auswahlMarkiert, id); auswahlMarkiert = null; }
    kartenAktualisieren(z);
    return true;
  }
  if (e.target.closest('[data-auswahl-empfohlen]')) {
    auswahlPlan = auswahlEmpfehlung(z, MINISTRIES);
    auswahlMarkiert = null;
    kartenAktualisieren(z);
    return true;
  }
  const wu = e.target.closest('[data-pruefung-wuerfeln]');
  if (wu && !wu.disabled) { aktionen.pruefungWuerfeln(Number(wu.dataset.pruefungWuerfeln)); return true; }
  const st = e.target.closest('[data-pruefung-streichen]');
  if (st && !st.disabled) { aktionen.pruefungStreichen(Number(st.dataset.pruefungStreichen)); return true; }
  if (e.target.closest('[data-auswahl-los]')) { aktionen.auswahlBestaetigen([...plan]); return true; }
  return false;
}

// Eine Prüfung als Zeile; knoepfe = Josua-Knöpfe (neu würfeln/streichen) oder ''
function pruefungZeile(id, plan, knoepfe = '') {
  const T = TEXTE.pruefungen;
  const p = pruefungFuer(id);
  if (!p) return '';
  const gegen = MINISTRIES.find((m) => m.id === p.gegen);
  const dabei = plan ? plan.includes(p.gegen) : false;
  const gegenText = gegen ? `<span class="pruefung-gegen${dabei ? ' dabei' : ''}">${dabei ? SYMBOLE.fertig + ' ' : ''}${esc(T.gegen(gegen.name))}</span>` : '';
  return `<div class="zeile pruefung-zeile"><span class="z-symbol">${PRUEFUNG_SYMBOLE[p.art] || ''}</span>
    <div class="z-text"><b>${esc(T.namen[id] || id)}</b><span>${esc(T.wirkung(p))}</span>${plan ? gegenText : ''}</div>${knoepfe}</div>`;
}

// Gabe eines Ministrys als kurzer Text (Stärke auf dem aktuellen Karten-Level)
function gabeText(zustand, id) {
  const g = gabeFuer(id);
  return g ? TEXTE.pruefungen.gabe(g, gabeStaerke(g, zustand.dauerhaft.karten[id]?.level)) : '';
}

function auswahlHtml(zustand) {
  const T = TEXTE.pruefungen;
  const { plan, topf } = auswahlPlanFuer(zustand);
  const ids = pruefungenPruefen(zustand.lauf.pruefungen);
  const josua = JOSUA && josuaLevel(zustand) > 0;
  const rest = josua ? josuaRest(zustand) : { neuWuerfeln: 0, streichen: 0 };
  const knoepfe = (i) => (josua ? `<span class="pruefung-knoepfe">
      <button class="pruefung-knopf" data-pruefung-wuerfeln="${i}" ${rest.neuWuerfeln > 0 ? '' : 'disabled'}>${SYMBOLE.reroll} ${esc(T.wuerfeln)}</button>
      ${josuaWerte(josuaLevel(zustand)).streichen ? `<button class="pruefung-knopf" data-pruefung-streichen="${i}" ${rest.streichen > 0 ? '' : 'disabled'}>${SYMBOLE.schliessen} ${esc(T.streichen)}</button>` : ''}</span>` : '');
  const pruefungen = ids.length ? ids.map((id, i) => pruefungZeile(id, plan, knoepfe(i))).join('')
    : `<p class="auswahl-hinweis">${esc(T.keine)}</p>`;
  const josuaZeile = josua && ids.length ? `<p class="auswahl-hinweis">${esc(T.josuaRest(JOSUA.name, rest.neuWuerfeln, josuaWerte(josuaLevel(zustand)).streichen ? rest.streichen : 0))}</p>` : '';
  const zeile = (id, nr) => {
    const m = MINISTRIES.find((x) => x.id === id);
    if (!m) return '';
    const a = aussehenFuer(id);
    const level = zustand.dauerhaft.karten[id]?.level || 1;
    const aus = gleichtAus(id, ids).map((pid) => T.namen[pid] || pid);
    const markiert = auswahlMarkiert === id;
    return `<button class="zeile auswahl-zeile${markiert ? ' markiert' : ''}${aus.length ? ' gleicht' : ''}${nr ? '' : ' reserve'}" style="--farbe:${a.dach}"
        data-auswahl-id="${esc(id)}" aria-pressed="${markiert}">
      <span class="auswahl-platz">${nr ? esc(String(nr)) : '–'}</span>
      <span class="auswahl-bild">${gebaeudeSvg(a, true, ministryLookStufe(level)?.datei ?? null)}</span>
      <div class="z-text"><b>${esc(m.name)} <small>${esc(TEXTE.sammlung.level(level))}</small></b><span>${esc(gabeText(zustand, id))}</span>
        ${aus.length ? `<span class="auswahl-gleicht">${SYMBOLE.fertig} ${esc(T.gleichtAus(aus.join(', ')))}</span>` : ''}</div></button>`;
  };
  // Platz 1 steht in der Spielwelt unten – deshalb hier auch unten (höchster Platz oben)
  const plaetze = plan.map((id, i) => ({ id, nr: i + 1 })).reverse().map((e) => zeile(e.id, e.nr)).join('');
  const reserve = topf.filter((id) => !plan.includes(id));
  const markiertName = auswahlMarkiert ? MINISTRIES.find((m) => m.id === auswahlMarkiert)?.name : '';
  return `
    <div class="karte-kopf"><h2 class="karte-titel">${SYMBOLE.prestige} ${esc(T.titel)}</h2></div>
    <div class="karte-unter">${esc(TEXTE.prestige.bisher(zustand.dauerhaft.prestige))}</div>
    <h3 class="abschnitt">${esc(T.pruefungenTitel)}</h3>
    ${pruefungen}${josuaZeile}
    <div class="auswahl-kopf"><h3 class="abschnitt">${esc(T.plaetzeTitel)}</h3>
      <button class="auswahl-empfohlen" data-auswahl-empfohlen>${esc(T.empfohlen)}</button></div>
    <p class="auswahl-hinweis" aria-live="polite">${esc(markiertName ? T.gewaehlt(markiertName) : T.erklaerung)}</p>
    <div class="auswahl-liste">${plaetze}</div>
    ${reserve.length ? `<h3 class="abschnitt">${esc(T.reserveTitel)}</h3><div class="auswahl-liste">${reserve.map((id) => zeile(id, 0)).join('')}</div>` : ''}
    <button class="segen-knopf prestige-knopf auswahl-los" data-auswahl-los>${esc(T.los)}</button>`;
}

// Im laufenden Durchlauf (Prestige-Fenster): Prüfungen und Gaben, die gerade wirken
function laufPruefungenHtml(zustand) {
  const T = TEXTE.pruefungen;
  const ids = pruefungenPruefen(zustand.lauf.pruefungen);
  const gaben = aktiveGaben(zustand);
  const gabenHtml = gaben.length ? gaben.map((g) => {
    const m = MINISTRIES.find((x) => x.id === g.id);
    return `<div class="zeile pruefung-zeile gabe-zeile"><span class="z-symbol">${PRUEFUNG_SYMBOLE[g.gabe.art] || ''}</span>
      <div class="z-text"><b>${esc(m?.name || g.id)}</b><span>${esc(T.gabe(g.gabe, g.staerke))}</span></div></div>`;
  }).join('') : `<p class="auswahl-hinweis">${esc(T.keineGaben)}</p>`;
  return `<h3 class="abschnitt">${esc(T.pruefungenTitel)}</h3>
    ${ids.length ? ids.map((id) => pruefungZeile(id, null)).join('') : `<p class="auswahl-hinweis">${esc(T.keine)}</p>`}
    <h3 class="abschnitt">${esc(T.gabenTitel)}</h3>${gabenHtml}`;
}

function prestigeHtml(zustand) {
  const T = TEXTE.prestige;
  const geht = kannPrestige(zustand);
  const f = prestigeFortschritt(zustand);
  const knopf = geht
    ? `<button class="segen-knopf prestige-knopf" data-prestige>${esc(T.knopf)}</button>`
    : `<div class="zeile"><div class="z-text"><b>${esc(T.bedingung(f.platz, f.ziel))}</b></div>
        <span class="sz-wert">${zahl(Math.min(f.stufe, f.ziel))}/${zahl(f.ziel)}</span></div>`;
  return `
    <div class="karte-kopf"><h2 class="karte-titel">${SYMBOLE.prestige} ${esc(T.titel)}</h2>
      <button class="schliessen" aria-label="${esc(T.schliessen)}">${SYMBOLE.schliessen}</button></div>
    <div class="karte-unter">${esc(T.bisher(zustand.dauerhaft.prestige))}</div>
    <p class="prestige-text">${esc(T.text(anzahlPlaetze()))}</p>
    <div class="zeile"><span class="z-symbol">${SYMBOLE.segen}</span>
      <div class="z-text"><b>${esc(T.bekommst)}</b></div>
      <span class="sz-wert">${SYMBOLE.segen} +${zahl(prestigeSegen(zustand))}</span></div>
    <div class="zeile"><span class="z-symbol">${SYMBOLE.karten}</span>
      <div class="z-text"><b>${esc(T.bekommst)}</b></div>
      <span class="sz-wert">${esc(T.karten(REGELN.prestigeKarten + prestigeKartenPlus(zustand)))}</span></div>
    <div class="zeile"><span class="z-symbol">${SYMBOLE.zuruecksetzen}</span>
      <div class="z-text"><b>${esc(T.zurueckgesetzt)}</b><span>${esc(T.zurueckgesetztWas)}</span></div></div>
    <div class="zeile"><span class="z-symbol">${SYMBOLE.karten}</span>
      <div class="z-text"><b>${esc(T.bleibt)}</b><span>${esc(T.bleibtWas)}</span></div></div>
    ${knopf}
    ${laufPruefungenHtml(zustand)}`;
}

function spendenHtml(zustand) {
  const T = TEXTE.spendenUebersicht;
  const { summe, liste } = spendenProSekunde(zustand, aktiveMinistries(zustand));
  const zeilen = liste.map((e) => {
    const a = aussehenFuer(e.ministry.id);
    const prozent = Math.round(e.anteil * 100);
    return `<button class="zeile spenden-zeile" style="--farbe:${a.dach}" data-karte-ministry="${esc(e.ministry.id)}">
      ${a.symbol ? `<span class="z-symbol">${a.symbol}</span>` : ''}
      <div class="z-text"><b>${esc(e.ministry.name)}</b><span>${esc(T.stufe(e.stufe))} · ${esc(T.anteil(prozent))}</span>
        <span class="sz-platz">${esc(T.platzBonus(faktorKurz(platzFaktor(e.ministry.nr))))}</span>
        <div class="balken"><div style="width:${prozent}%"></div></div></div>
      <span class="sz-wert">${SYMBOLE.spenden} ${esc(TEXTE.proSekunde(zahl(e.proSek)))}</span></button>`;
  }).join('');
  return `
    <div class="karte-kopf"><h2 class="karte-titel">${SYMBOLE.spenden} ${esc(T.titel)}</h2>
      <button class="schliessen" aria-label="${esc(T.schliessen)}">${SYMBOLE.schliessen}</button></div>
    <div class="spenden-summe"><span>${esc(T.gesamt)}</span><b>${SYMBOLE.spenden} ${esc(TEXTE.proSekunde(zahl(summe)))}</b></div>
    ${liste.length ? zeilen : `<div class="zeile"><div class="z-text"><b>${esc(T.leer)}</b></div></div>`}`;
}

// Kleines Abzeichen in der Ecke: genug Karten fürs nächste Level
function abzeichen() {
  return `<span class="sk-abzeichen" role="img" aria-label="${esc(TEXTE.sammlung.verbesserbar)}">${SYMBOLE.verbesserbar}</span>`;
}

// Bild-Rahmen (falls es für Art und Stufe einen gibt): Klasse und Stil für die Karte
function rahmenAttr(rahmenArt, stufe) {
  const rahmen = rahmenArt ? kartenRahmen(rahmenArt, stufe) : null;
  // ab 0.13.0 als CSS-Variable --rahmen-bild (Bild auf ::before, Maske des Level-Rahmens auf ::after).
  // Absolute Adresse, sonst würde die Variable den Pfad relativ zur CSS-Datei auflösen.
  if (!rahmen) return { klasse: '', stil: '' };
  const adresse = new URL(rahmen, document.baseURI).href;
  // ab 0.20.0: geliehener Rahmen (Ultra Selten, bis der Canva-Rahmen da ist) bekommt .rahmen-ersatz zum Umfärben
  const ersatz = kartenRahmenErsatz(rahmenArt, stufe) ? ' rahmen-ersatz' : '';
  return { klasse: ' mit-rahmen' + ersatz, stil: `;--rahmen-bild:url('${esc(adresse)}')` };
}

// Kleiner Kartenbalken unter einer Karte in der Übersicht (ab 0.8.0)
function miniBalken(stand) {
  if (!stand) return '';
  const T = TEXTE.sammlung;
  const text = stand.hoechstes ? T.kartenMax(stand.anzahl) : T.karten(stand.anzahl, stand.noetig);
  return `<span class="sk-karten ${stand.voll ? 'voll' : ''} ${stand.hoechstes ? 'max' : ''}">
    <span class="skk-balken"><i style="width:${Math.round(stand.anteil * 100)}%"></i></span><b>${esc(text)}</b></span>`;
}

// k = { daten, art, farbe, bildHtml, name, level, seltenheit, rahmenArt, stand, plus, nr }
// plus = Anzahl neuer Karten (Belohnung), nr = Reihenfolge fürs Aufdecken
function miniKarte(k) {
  const stufe = k.seltenheit || 'gewoehnlich';
  const r = rahmenAttr(k.rahmenArt, stufe);
  const aufdecken = k.nr !== undefined ? ` aufdecken" style="--i:${k.nr}` : '';
  // ab 0.16.0: neu freigeschaltete Karte groß mit Lichtstrahlen und Banner „Neue Karte!“
  const neu = k.neu && k.nr !== undefined && !k.abzeichenNeu; // ab 0.22.0: in der Belohnung nur Abzeichen, die große Karte kommt als Overlay
  return `<div class="sk-zelle${neu ? ' neu-karte' : ''}${aufdecken}">${neu ? `<span class="neu-strahlen" aria-hidden="true"></span><span class="neu-banner">${esc(TEXTE.belohnung.neueKarte)}</span>` : ''}<button class="sammel-karte tcg-mini ${k.art} selten-${esc(stufe)} lr-${levelRahmen(k.level)}${r.klasse}" data-seltenheit="${esc(stufe)}" style="--farbe:${k.farbe}${r.stil}" ${k.daten}>${k.fullart || ''}
    ${k.stand?.voll ? abzeichen() : ''}${k.plus ? `<span class="sk-plus">${esc(TEXTE.belohnung.plus(k.plus))}</span>` : ''}${k.neu && !neu ? `<span class="sk-neu">${esc(TEXTE.belohnung.neu)}</span>` : ''}
    <span class="sk-name">${esc(k.name)}</span><span class="sk-bild">${k.bildHtml}</span>
    <span class="sk-fuss"><span class="sk-info">${esc(TEXTE.sammlung.level(k.level))}</span>
      <span class="tcg-selten"><i>${seltenheitAussehen(stufe).symbol}</i></span></span></button>${miniBalken(k.stand)}</div>`;
}

// Kleine Ministry- bzw. Charakter-Karte mit aktuellem Stand
function ministryMini(zustand, m, extra = {}) {
  const a = aussehenFuer(m.id);
  const k = zustand.dauerhaft.karten[m.id];
  const mitRahmen = !!kartenRahmen('ministry', m.seltenheit || 'gewoehnlich');
  return miniKarte({
    daten: `data-karte-ministry="${esc(m.id)}"`, art: 'ministry-karte', farbe: a.dach,
    bildHtml: mitRahmen ? kartenBildMinistry(m.id, gebaeudeSvg(a, true, ministryLookStufe(k.level || 1)?.datei ?? null)) : a.symbol,
    name: m.name, level: k.level || 1, seltenheit: m.seltenheit, rahmenArt: 'ministry',
    stand: kartenStand(zustand, 'ministry', m.id), ...extra,
  });
}

function charakterMini(zustand, ma, extra = {}) {
  const a = mitarbeiterAussehen(ma.id);
  const stufe = ma.seltenheit || 'gewoehnlich';
  return miniKarte({
    daten: `data-karte-charakter="${esc(ma.id)}"`, art: 'charakter', farbe: a.farbe,
    bildHtml: kartenRahmen('charakter', stufe) ? kartenBildCharakter(ma.id, ma.ministry, stufe) : a.bild,
    name: ma.name, level: zustand.dauerhaft.mitarbeiter[ma.id]?.level || 1, seltenheit: ma.seltenheit, rahmenArt: 'charakter',
    fullart: stufe === 'episch' ? kartenFullart(ma.id) : '', // ab 0.32.0
    stand: kartenStand(zustand, 'charakter', ma.id), ...extra,
  });
}

// Trades (ab 0.32.0): kleine Karte wie im Karten-Shop, ohne Balken und nicht antippbar (js/ansicht/trade.js)
export function kleineKarteHtml(zustand, art, id) {
  const extra = { daten: 'tabindex="-1"', stand: null };
  if (art === 'ministry') { const m = MINISTRIES.find((x) => x.id === id); return m ? ministryMini(zustand, m, extra) : ''; }
  const ma = charakterFuer(id);
  return ma ? charakterMini(zustand, ma, extra) : '';
}

// Gerüst einer Sammelkarte: Kopf, Bildfenster, Typ-Zeile, Effekte, Fußzeile
// abzeichen (ab 0.24.0): kleines Abzeichen oben auf der Karte, z. B. „Weihnachten 2026“ bei Event-Charakteren
// fullart (ab 0.32.0, epische Karten): Bild-Ebene über die ganze Karte hinter Rahmen und Text (design/aussehen.js → kartenFullart)
function tcgKarte({ art, klasse, name, level, bildHtml, typ, effekte, nr, gesamt, seltenheit, rahmenArt = null, abzeichen = '', faehigkeit = '', fullart = '' }) {
  const stufe = seltenheit || 'gewoehnlich';
  const r = rahmenAttr(rahmenArt, stufe);
  return `<div class="tcg-karte ${klasse} selten-${esc(stufe)} lr-${levelRahmen(level)}${r.klasse}" data-seltenheit="${esc(stufe)}" ${r.stil ? `style="${r.stil.slice(1)}"` : ''}>${fullart}${abzeichen ? `<span class="tcg-abzeichen">${esc(abzeichen)}</span>` : ''}<div class="tcg-innen">
    <div class="tcg-kopf"><div class="tcg-kopf-text"><span class="tcg-art">${esc(art)}</span>
      <h2 class="tcg-name">${esc(name)}</h2></div>
      <span class="tcg-level"><small>${esc(TEXTE.tcg.levelKurz)}</small>${level}</span></div>
    <div class="tcg-bild">${bildHtml}</div>
    <div class="tcg-typ">${typ}</div>
    <div class="tcg-effekte">${faehigkeit ? `<div class="tcg-faehigkeit${faehigkeit.length > 26 ? ' lang' : ''}">${esc(faehigkeit)}</div>` : ''}${effekte}</div>
    <div class="tcg-fuss"><span>${esc(TEXTE.tcg.nummer(nr, gesamt))}</span>
      <span class="tcg-selten"><i>${seltenheitAussehen(stufe).symbol}</i>${esc(TEXTE.seltenheit[stufe] || '')}</span></div>
  </div></div>`;
}

// Werte-Tabelle auf den Karten (ab 0.18.0, Wunsch Lukas): Bezeichnung links, Wert rechts, immer gleiche Zeilen
// je Kartenart. zeilen = [[Bezeichnung (Text), Wert (HTML)], …]. Aussehen in design/elemente.css (.tcg-tabelle).
function tabelle(zeilen) {
  return `<div class="tcg-tabelle" role="table">${zeilen.map(([name, wert]) =>
    `<div class="tt-zeile" role="row"><span class="tt-name" role="cell">${esc(name)}</span><span class="tt-wert" role="cell">${wert}</span></div>`).join('')}</div>`;
}

function effekt(symbol, titel, unter, wert, extra = '') {
  return `<div class="tcg-effekt"><span class="te-symbol">${symbol}</span>
    <div class="te-text"><b>${esc(titel)}</b>${unter ? `<span>${esc(unter)}</span>` : ''}${extra}</div>
    ${wert ? `<span class="te-wert">${wert}</span>` : ''}</div>`;
}

function blattKopf(schliessenText) {
  return `<div class="blatt-kopf">${zurueckKnopf()}<button class="schliessen" aria-label="${esc(schliessenText)}">${SYMBOLE.schliessen}</button></div>`;
}

function sammlungAnsichtAendern(neu) {
  sammlungAnsicht = neu;
  ansichtSpeichern(neu);
  if (letzterZustand) kartenAktualisieren(letzterZustand);
}

// Sortier-Knöpfe (ab 0.10.0-8): aktiver Knopf mit Pfeil; nochmal antippen dreht die Richtung um
function sortierLeiste(ansicht) {
  const T = TEXTE.sammlung;
  const knoepfe = SORTIERUNGEN.map((s) => {
    const aktiv = ansicht.sortierung === s;
    const pfeil = aktiv ? `<i class="sort-pfeil">${ansicht.richtung === 'ab' ? SYMBOLE.sortierenAb : SYMBOLE.sortierenAuf}</i>` : '';
    const label = aktiv ? `${T.sortierung[s]}, ${T.richtung[ansicht.richtung]}` : T.sortierung[s];
    return `<button class="sort-knopf ${aktiv ? 'aktiv' : ''}" data-sortieren="${s}" aria-pressed="${aktiv}" aria-label="${esc(label)}">${esc(T.sortierung[s])}${pfeil}</button>`;
  }).join('');
  // Filter (ab 0.19.2): einzeln an/aus, aktiv gelb wie die Sortierung
  const filter = FILTER.map((f) => {
    const an = ansicht.filter[f];
    return `<button class="sort-knopf ${an ? 'aktiv' : ''}" data-filter="${f}" aria-pressed="${an}">${esc(T.filter[f])}</button>`;
  }).join('');
  return `<div class="sortier-leiste"><span class="sort-titel">${esc(T.sortieren)}</span>${knoepfe}</div>
    <div class="sortier-leiste"><span class="sort-titel">${esc(T.filtern)}</span>${filter}</div>`;
}

// Eine Kategorie: Überschrift zum Auf-/Zuklappen, darunter die sortierten Karten
function kategorieHtml(kategorie, titel, zaehler, kartenHtml, zu) {
  const T = TEXTE.sammlung;
  return `<button class="sammlung-kopf klapp-kopf ${zu ? 'zu' : ''}" data-klappen="${kategorie}" aria-expanded="${!zu}" aria-label="${esc(`${titel}, ${zu ? T.aufklappen : T.zuklappen}`)}">
      <span class="kopf-titel"><i class="klapp-pfeil">${zu ? SYMBOLE.zugeklappt : SYMBOLE.aufgeklappt}</i>${esc(titel)}</span><span class="zaehler">${esc(zaehler)}</span></button>
    <div class="raster" ${zu ? 'hidden' : ''}>${kartenHtml}</div>`;
}

function sammlungHtml(zustand) {
  const T = TEXTE.sammlung;
  if (!sammlungAnsicht) sammlungAnsicht = ansichtLaden();
  const a = sammlungAnsicht;
  const aktiveIds = zustand.lauf.plaetze || []; // ab 0.19.2: Filter „Aktuell live“
  // Karten, die man noch nicht hat, erscheinen gar nicht (ab 0.10.0); der Zähler zeigt weiter frei/gesamt
  const ministries = kartenSortieren(MINISTRIES
    .map((m, i) => ({ m, nr: i + 1, level: zustand.dauerhaft.karten[m.id]?.level || 1, seltenheit: m.seltenheit }))
    .filter((e) => ministryKarteFrei(zustand, e.m.id))
    .filter((e) => !a.filter.verbesserbar || karteVerbesserbar(zustand, e.m))
    .filter((e) => !a.filter.live || aktiveIds.includes(e.m.id)), a.sortierung, a.richtung);
  const leute = kartenSortieren(ALLE_CHARAKTERE
    .map((ma, i) => ({ ma, nr: i + 1, level: zustand.dauerhaft.mitarbeiter[ma.id]?.level || 1, seltenheit: ma.seltenheit }))
    .filter((e) => zustand.dauerhaft.mitarbeiter[e.ma.id])
    .filter((e) => !a.filter.verbesserbar || mitarbeiterVerbesserbar(zustand, e.ma.id))
    .filter((e) => !a.filter.live || charakterAufFeld(e.ma, aktiveIds)), a.sortierung, a.richtung);
  const mKarten = ministries.map((e) => ministryMini(zustand, e.m)).join('');
  const cKarten = leute.map((e) => charakterMini(zustand, e.ma)).join('');
  // ab 0.21.0: aus dem Knopf „Ministries“ bzw. „Charaktere“ nur der eine Bereich (immer offen, Anzahl unter dem Titel)
  const bereich = offen?.daten === 'ministry' || offen?.daten === 'charakter' ? offen.daten : null;
  if (bereich) {
    const ministry = bereich === 'ministry';
    return `
    <div class="karte-kopf"><h2 class="karte-titel">${ministry ? SYMBOLE.ministries : SYMBOLE.charaktere} ${esc(sammlungTitel(bereich))}</h2>
      <button class="schliessen" aria-label="${esc(T.schliessen)}">${SYMBOLE.schliessen}</button></div>
    <div class="karte-unter">${esc(ministry ? T.anzahl(ministries.length, MINISTRIES.length) : T.anzahl(leute.length, ALLE_CHARAKTERE.length))}</div>
    ${sortierLeiste(a)}
    <div class="raster">${ministry ? mKarten : cKarten}</div>`;
  }
  return `
    <div class="karte-kopf"><h2 class="karte-titel">${SYMBOLE.karten} ${esc(T.titel)}</h2>
      <button class="schliessen" aria-label="${esc(T.schliessen)}">${SYMBOLE.schliessen}</button></div>
    ${sortierLeiste(a)}
    ${kategorieHtml('ministry', T.ministryKarten, T.anzahl(ministries.length, MINISTRIES.length), mKarten, a.zu.ministry)}
    ${kategorieHtml('charakter', T.charakterKarten, T.anzahl(leute.length, ALLE_CHARAKTERE.length), cKarten, a.zu.charakter)}`;
}

// Kartenbalken direkt unter der großen Karte (ab 0.8.0): „x/x Karten für das nächste Level“.
// Voll: der Balken leuchtet, man kann aufsteigen und trotzdem weiter sammeln.
function kartenLeiste(stand) {
  if (!stand || stand.hoechstes) return '';
  return `<div class="karten-leiste ${stand.voll ? 'voll' : ''}"><span class="kl-symbol">${SYMBOLE.karten}</span>
    <div class="kl-balken"><i style="width:${Math.round(stand.anteil * 100)}%"></i>
      <b>${esc(TEXTE.level.kartenFortschritt(stand.anzahl, stand.noetig))}</b></div></div>`;
}

// Fortschrittsbalken unten in der Ministry-Karte (ab 0.22.0, Wunsch Lukas): „Neuer Look und Rahmen“ bis Lv. 10,
// danach bis zum nächsten Rahmen; ganz am Ende voll. Rahmenbild assets/ui/fortschritt-balken.webp optional (sonst CSS).
function fortschrittBalken(f) {
  if (!f) return '';
  const T = TEXTE.karte;
  const text = f.art === 'look' ? T.fortschrittLook : f.art === 'rahmen' ? T.fortschrittRahmen : T.fortschrittFertig;
  return `<div class="tcg-fortschritt ${f.art === 'fertig' ? 'fertig' : ''}"><div class="tf-balken">${bild(ASSETS.fortschrittBalken, '', 'tf-rahmen')}`
    + `<span class="tf-innen"><i style="width:${Math.round(f.anteil * 100)}%"></i><b>${esc(text)}</b>`
    + `${f.ziel ? `<em>${esc(T.fortschrittZiel(f.ziel))}</em>` : ''}</span></div></div>`;
}

// Eine Zeile "Nächstes Level": was es bringt, Knopf aktiv, sobald genug Karten da sind
function levelZeile(naechstesLevel, bringt, stand) {
  const L = TEXTE.level;
  if (!stand || stand.hoechstes || !bringt) {
    return `<div class="zeile"><span class="z-symbol">${SYMBOLE.level}</span>
      <div class="z-text"><b>${esc(L.hoechstes)}</b>${stand ? `<span>${esc(L.kartenGesammelt(stand.anzahl))}</span>` : ''}</div></div>`;
  }
  const teile = [];
  if (bringt.ertrag && bringt.ertrag !== 1) teile.push(L.ertrag(faktor(bringt.ertrag)));
  if (bringt.geschwindigkeit && bringt.geschwindigkeit !== 1) teile.push(L.geschwindigkeit(faktor(bringt.geschwindigkeit)));
  if (bringt.alle) teile.push(L.alle(faktor(bringt.alle)));
  if (bringt.ein) teile.push(L.einMinistry(bringt.ein.name, faktor(bringt.ein.faktor))); // ab 0.15.0, Lazarus
  if (bringt.einTempo) teile.push(L.einTempo(bringt.einTempo.name, faktor(bringt.einTempo.faktor))); // ab 0.20.0, Adam/Jona/Gideon/Elia
  if (bringt.alleTempo) teile.push(L.alleTempo(faktor(bringt.alleTempo))); // ab 0.20.0, Ester
  if (bringt.manna) teile.push(L.manna(bringt.manna.segen, bringt.manna.spendenMinuten, bringt.manna.karten)); // ab 0.32.0, Mose
  if (bringt.eva) teile.push(L.eva(bringt.eva.dauerSek / 60, faktor(bringt.eva.faktor))); // ab 0.21.0, Eva
  if (bringt.paulus) teile.push(L.paulus(Math.round(bringt.paulus.rabatt * 100), bringt.paulus.reiseSek / 60)); // ab 0.32.0, Paulus
  if (bringt.ohne) teile.push(L.ohne(bringt.ohne.name, faktor(bringt.ohne.faktor))); // ab 0.21.0, Stephanus
  if (bringt.salomo) teile.push(L.salomo(faktor(bringt.salomo))); // ab 0.32.0, Salomo
  if (bringt.ruth) teile.push(L.ruth(faktor(bringt.ruth.faktor), bringt.ruth.abklingSek / 60)); // ab 0.32.0, Ruth
  if (bringt.text) teile.push(bringt.text); // ab 0.32.0, Josua (fertiger Text)
  if (bringt.verstaerkt) teile.push(L.verstaerkt(bringt.verstaerkt.name, faktor(bringt.verstaerkt.plus))); // ab 0.24.0, Josef
  if (bringt.offline) teile.push(L.offline(faktor(bringt.offline))); // ab 0.24.0, Hirte
  if (bringt.zeitSegen) teile.push(L.zeitSegen(bringt.zeitSegen.segen, bringt.zeitSegen.minuten)); // ab 0.9.0-6
  if (bringt.zeitKarten) teile.push(L.zeitKarten(bringt.zeitKarten.karten, bringt.zeitKarten.minuten)); // ab 0.10.0-4
  if (bringt.zeitSpenden) teile.push(L.zeitSpenden(bringt.zeitSpenden.hochrechnung, bringt.zeitSpenden.minuten)); // ab 0.18.0
  const symbol = bringt.symbol || (bringt.zeitSpenden ? SYMBOLE.spenden : bringt.zeitSegen || bringt.manna ? SYMBOLE.segen : bringt.zeitKarten ? SYMBOLE.karte : (bringt.ertrag && bringt.ertrag !== 1) || bringt.alle || bringt.ein || bringt.ohne || bringt.verstaerkt || bringt.offline || bringt.paulus || bringt.salomo || bringt.ruth ? SYMBOLE.ertrag : SYMBOLE.tempo); // ab 0.32.0: bringt.symbol (Josua)
  return `<div class="zeile ${stand.voll ? 'level-bereit' : ''}">${symbol ? `<span class="z-symbol">${symbol}</span>` : ''}
    <div class="z-text"><b>${esc(L.bringt(naechstesLevel))}</b><span>${esc(teile.join(' · '))}</span></div>
    <button class="segen-knopf aufsteigen-knopf" data-aufsteigen ${stand.voll ? '' : 'disabled'}>${esc(L.aufsteigen)}</button></div>
    <p class="karten-woher">${esc(bringt.woher || L.kartenWoher)}</p>`;
}

function ministryHtml(m, zustand) {
  const T = TEXTE.karte;
  const imLauf = !!zustand.lauf.ministries[m.id] && m.nr;
  const l = zustand.lauf.ministries[m.id] || { stufe: 0, automatisch: false };
  const k = zustand.dauerhaft.karten[m.id];
  const stufe = Math.max(l.stufe, 1);

  const kLevel = k.level || 1;
  // ab 0.35.1 (Wunsch Lukas): ein Karten-Level verbessert nur noch die Gabe
  const gabe = gabeFuer(m.id);
  const P = TEXTE.pruefungen;
  const naechstesKL = gabe ? { text: P.gabeNaechstes(P.gabeKurz(gabe, gabeStaerke(gabe, kLevel)), P.gabeKurz(gabe, gabeStaerke(gabe, kLevel + 1))),
    symbol: PRUEFUNG_SYMBOLE[gabe.art] || SYMBOLE.level } : null;
  const stand = kartenStand(zustand, 'ministry', m.id);
  const levelHtml = levelZeile(kLevel + 1, naechstesKL, stand);

  const a = aussehenFuer(m.id);
  const kb = kartenBoni(m, kLevel);
  const boniTeile = gabe ? [P.gabeKurz(gabe, gabeStaerke(gabe, kLevel))] : [];
  if (kb.ertrag !== 1) boniTeile.push(T.bonusSpenden(faktor(kb.ertrag)));
  if (kb.geschwindigkeit !== 1) boniTeile.push(T.bonusTempo(faktor(kb.geschwindigkeit)));
  // Ab 0.7.0 ohne Stufe auf der Karte (Wunsch Lukas): die Stufe steht nur in der Spielwelt.
  // Ab 0.18.0 (Wunsch Lukas): immer dieselbe Tabelle mit 4 Zeilen; nicht im Durchlauf → „–“ (Annahme Claude).
  const leer = esc(T.leer);
  const effekte = tabelle([
    [T.tabelleSpendenProDurchlauf, imLauf
      ? `<span class="te-faktor">${esc(T.gesamtbonus(faktorKurz(gesamtFaktor(zustand, m, stufe))))}</span> ${zahl(ertrag(zustand, m, stufe))}` : leer],
    [T.tabelleGeschwindigkeit, imLauf ? esc(T.faktor(faktor(geschwindigkeitGesamt(zustand, m)))) : leer], // ab 0.20.0 mit Geschwindigkeits-Charakteren
    [T.tabelleProSekunde, imLauf ? zahl(ertragSek(zustand, m, stufe)) : leer],
    [T.tabelleKartenBonus, esc(boniTeile.length ? boniTeile.join(' · ') : T.keinBonus)],
  ]) + fortschrittBalken(ministryFortschritt(zustand, m.id));
  const lookDatei = ministryLookStufe(kLevel)?.datei ?? null; // ab 0.22.0
  const mitRahmen = !!kartenRahmen('ministry', m.seltenheit || 'gewoehnlich');
  // Mit Bild-Rahmen ist das Banner schmal: dort ohne „Ministry ·“
  // Ab 0.9.0-5 ohne Platz auf der Karte (Wunsch Lukas): der Platz-Bonus steht in der Spenden-Übersicht.
  const typTeile = mitRahmen ? [] : [esc(TEXTE.tcg.ministry)];
  if (!imLauf) typTeile.push(esc(T.nichtImLauf));
  else if (!(l.stufe > 0)) typTeile.push(esc(TEXTE.welt.nochNichtGebaut));
  // Das Band im Kartenrahmen soll nicht leer bleiben: dann steht dort „Ministry“
  if (!typTeile.length) typTeile.push(esc(TEXTE.tcg.ministry));
  const typ = typTeile.join(' · ');
  const karte = tcgKarte({
    art: TEXTE.tcg.ministry, klasse: 'tcg-ministry', name: m.name, level: kLevel,
    bildHtml: mitRahmen ? kartenBildMinistry(m.id, gebaeudeSvg(a, true, lookDatei)) : gebaeudeSvg(a, true, lookDatei), typ, effekte,
    nr: MINISTRIES.findIndex((x) => x.id === m.id) + 1, gesamt: MINISTRIES.length, seltenheit: m.seltenheit,
    rahmenArt: 'ministry',
  });

  // ab 0.35.0: Gabe des Ministrys (wirkt, solange es im Durchlauf gebaut ist)
  const gabeHtml = gabe ? `<div class="zeile pruefung-zeile gabe-box"><span class="z-symbol">${PRUEFUNG_SYMBOLE[gabe.art] || ''}</span>
      <div class="z-text"><b>${esc(TEXTE.pruefungen.gabeTitel)}</b><span>${esc(gabeText(zustand, m.id))}</span>
      ${['quests', 'prestigeKarten', 'bonusSegen'].includes(gabe.art) ? `<span>${esc(TEXTE.pruefungen.gabeKomma)}</span>` : ''}
      <span class="pruefung-gegen${gabeAktiv(zustand, m.id) ? ' dabei' : ''}">${esc(gabeAktiv(zustand, m.id) ? TEXTE.pruefungen.gabeAktiv : imLauf ? TEXTE.pruefungen.gabeWartet : TEXTE.pruefungen.gabeHinweis)}</span></div></div>` : '';
  return `${blattKopf(T.schliessen)}
    ${karte}
    ${gabeHtml}
    ${kartenLeiste(stand)}
    <h3 class="abschnitt">${esc(TEXTE.level.naechstes)}</h3>${levelHtml}`;
}

// Schildchen auf der Charakter-Karte: zu welchem Ministry der Mitarbeiter gehört (antippbar)
function ministrySchild(ministry) {
  const a = aussehenFuer(ministry.id);
  return `<button class="ministry-schild" style="--farbe:${a.dach}" data-karte-ministry="${esc(ministry.id)}"
      aria-label="${esc(TEXTE.charakter.zumMinistry(ministry.name))}">
      ${a.symbol ? `<span class="ms-symbol">${a.symbol}</span>` : ''}<span class="ms-name">${esc(ministry.name)}</span><span class="pfeil">${SYMBOLE.weiter}</span></button>`;
}

// Besonderer Charakter ohne Ministry (ab 0.8.0-3, z. B. Maria): wirkt auf alle Ministries
function besondersHtml(ma, zustand) {
  const T = TEXTE.charakter;
  const stufe = ma.seltenheit || 'gewoehnlich';
  const level = zustand.dauerhaft.mitarbeiter[ma.id]?.level || REGELN.mitarbeiterStartLevel;
  const woher = ma.event ? TEXTE.level.kartenWoherEvent(ma.name, imTopf(ma)) // ab 0.24.0, Event-Charaktere
    : stufe === 'episch' ? TEXTE.level.kartenWoherEpisch(ma.name) // ab 0.32.0
    : stufe === 'ultraSelten' ? TEXTE.level.kartenWoherUltraSelten(ma.name) // ab 0.20.0
    : stufe === 'sehrSelten' ? TEXTE.level.kartenWoherSehrSelten(ma.name)
    : stufe === 'gewoehnlich' ? TEXTE.level.kartenWoherGewoehnlich : TEXTE.level.kartenWoherSelten(ma.name);
  let effekte, typ, bringt, extra = '';
  if (ma.zeitSpenden) {
    // Spenden nach Zeit (ab 0.18.0, Timotheus)
    const w = (lv) => ma.zeitSpenden[Math.min(lv, ma.zeitSpenden.length) - 1];
    const jetzt = w(level);
    effekte = tabelle([[T.zeitSpendenWirkung, esc(T.zeitSpendenWert(jetzt.hochrechnung, jetzt.minuten))]]);
    typ = `<b class="alle-schild">${esc(T.spendenBringer)}</b>`;
    bringt = level < REGELN.mitarbeiterMaxLevel ? { zeitSpenden: w(level + 1), woher } : null;
    const rest = zeitSegenRest(zustand, ma, Date.now());
    extra = `<p class="zeit-segen-stand">${esc(T.zeitSpendenErklaerung)}</p>`;
    if (rest !== null) {
      extra += `<p class="zeit-segen-stand ${rest === 0 ? 'bereit' : ''}">${SYMBOLE.spenden} ${esc(rest === 0 ? T.zeitSpendenIstBereit : T.zeitSpendenNaechster(rest))}</p>`;
    }
  } else if (ma.zeitSegen) {
    // Segen nach Zeit (ab 0.9.0-6, König David)
    const w = (lv) => ma.zeitSegen[Math.min(lv, ma.zeitSegen.length) - 1];
    const jetzt = w(level);
    effekte = tabelle([[T.zeitSegenWirkung, esc(T.zeitSegenWert(jetzt.segen, jetzt.minuten))]]);
    typ = `<b class="alle-schild">${esc(T.segenBringer)}</b>`;
    bringt = level < REGELN.mitarbeiterMaxLevel ? { zeitSegen: w(level + 1), woher } : null;
    const rest = zeitSegenRest(zustand, ma, Date.now());
    if (rest !== null) {
      extra = `<p class="zeit-segen-stand ${rest === 0 ? 'bereit' : ''}">${SYMBOLE.segen} ${esc(rest === 0 ? T.zeitSegenIstBereit : T.zeitSegenNaechster(rest))}</p>`;
    }
  } else if (ma.zeitKarten) {
    // Karten nach Zeit (ab 0.10.0-4, Daniel)
    const w = (lv) => ma.zeitKarten[Math.min(lv, ma.zeitKarten.length) - 1];
    const jetzt = w(level);
    const selten = !!ma.kartenSeltenheit; // ab 0.15.0: Abraham bringt seltene Karten
    effekte = tabelle([[selten ? T.zeitKartenWirkungSelten : T.zeitKartenWirkung, esc(T.zeitKartenWert(jetzt.karten, jetzt.minuten))]]);
    typ = `<b class="alle-schild">${esc(T.kartenBringer)}</b>`;
    bringt = level < REGELN.mitarbeiterMaxLevel ? { zeitKarten: w(level + 1), woher } : null;
    const rest = zeitSegenRest(zustand, ma, Date.now());
    extra = `<p class="zeit-segen-stand">${esc(selten ? T.zeitKartenAusAllenSelten : T.zeitKartenAusAllen)}</p>`;
    if (rest !== null) {
      extra += `<p class="zeit-segen-stand ${rest === 0 ? 'bereit' : ''}">${SYMBOLE.karte} ${esc(rest === 0 ? T.zeitKartenIstBereit : T.zeitKartenNaechster(rest))}</p>`;
    }
  } else if (ma.ministryBonus) {
    // Bonus auf ein Ministry (ab 0.15.0, Lazarus → Lobpreisgottesdienst)
    const ministry = MINISTRIES.find((m) => m.id === ma.ministryBonus.ministry);
    const jetzt = alleMinistriesFaktor(ma.ministryBonus, level);
    effekte = tabelle([[ministry ? T.einWirkungFuer(ministry.name) : T.einWirkung, esc(T.faktor(faktor(jetzt)))]]);
    typ = `${esc(T.zustaendig)} ${ministry ? ministrySchild(ministry) : ''}`;
    bringt = level < REGELN.mitarbeiterMaxLevel ? { ein: { name: ministry?.name || '', faktor: alleMinistriesFaktor(ma.ministryBonus, level + 1) }, woher } : null;
    if (ministry) extra = `<p class="zeit-segen-stand">${esc(T.nurInRotation(ministry.name))}</p>`;
  } else if (ma.geschwindigkeitBonus) {
    // Geschwindigkeit eines Ministrys (ab 0.20.0, Adam, Jona, Gideon, Elia) – wie Lazarus, nur Tempo statt Spenden
    const ministry = MINISTRIES.find((m) => m.id === ma.geschwindigkeitBonus.ministry);
    const jetzt = alleMinistriesFaktor(ma.geschwindigkeitBonus, level);
    effekte = tabelle([[ministry ? T.tempoWirkungFuer(ministry.name) : T.tabelleGeschwindigkeit, esc(T.faktor(faktor(jetzt)))]]);
    typ = `${esc(T.zustaendig)} ${ministry ? ministrySchild(ministry) : ''}`;
    bringt = level < REGELN.mitarbeiterMaxLevel ? { einTempo: { name: ministry?.name || '', faktor: alleMinistriesFaktor(ma.geschwindigkeitBonus, level + 1) }, woher } : null;
    if (ministry) extra = `<p class="zeit-segen-stand">${esc(T.nurInRotation(ministry.name))}</p>`;
  } else if (ma.alleGeschwindigkeit) {
    // Geschwindigkeit aller Ministries (ab 0.20.0, Ester) – wie Maria, nur Tempo statt Spenden
    const jetzt = alleMinistriesFaktor(ma.alleGeschwindigkeit, level);
    effekte = tabelle([[T.alleTempoWirkung, esc(T.faktor(faktor(jetzt)))]]);
    typ = `${esc(T.zustaendig)} <b class="alle-schild">${esc(T.alleMinistries)}</b>`;
    bringt = level < REGELN.mitarbeiterMaxLevel ? { alleTempo: alleMinistriesFaktor(ma.alleGeschwindigkeit, level + 1), woher } : null;
  } else if (ma.mariaBonus) {
    // Verstärkt einen anderen Charakter (ab 0.24.0, Josef → Maria)
    const ziel = ALLE_CHARAKTERE.find((c) => c.id === ma.mariaBonus.charakter);
    const plus = (lv) => Math.round((ma.mariaBonus.start + ma.mariaBonus.proLevel * (lv - 1)) * 100) / 100;
    effekte = tabelle([[T.verstaerktWirkung(ziel?.name || ''), esc(T.plus(faktor(plus(level))))]]);
    typ = `<b class="alle-schild">${esc(T.verstaerktBringer(ziel?.name || ''))}</b>`;
    bringt = level < REGELN.mitarbeiterMaxLevel ? { verstaerkt: { name: ziel?.name || '', plus: plus(level + 1) }, woher } : null;
    if (ziel && !zustand.dauerhaft.mitarbeiter[ziel.id]) extra = `<p class="zeit-segen-stand">${esc(T.verstaerktFehlt(ziel.name))}</p>`;
  } else if (ma.offlineBonus) {
    // Offline-Belohnung (ab 0.24.0, Hirte)
    const jetzt = alleMinistriesFaktor(ma.offlineBonus, level);
    effekte = tabelle([[T.offlineWirkung, esc(T.faktor(faktor(jetzt)))], [T.offlineAnteil, esc(T.prozent(Math.round(offlineAnteil(zustand) * 100)))]]);
    typ = `<b class="alle-schild">${esc(T.offlineBringer)}</b>`;
    bringt = level < REGELN.mitarbeiterMaxLevel ? { offline: alleMinistriesFaktor(ma.offlineBonus, level + 1), woher } : null;
  } else if (ma.evaBoost) {
    // Tempo zum Antippen (ab 0.21.0, Eva): Dauer, Faktor, Abklingzeit; darunter der aktuelle Stand
    const w = evaWerte(level, ma);
    effekte = tabelle([
      [T.evaDauer, esc(T.evaDauerWert(w.dauerSek / 60))],
      [T.evaFaktor, esc(T.faktor(faktor(w.faktor)))],
      [T.evaAbklingzeit, esc(T.evaDauerWert(w.abklingSek / 60))],
    ]);
    typ = `<b class="alle-schild">${esc(T.evaBringer)}</b>`;
    bringt = level < REGELN.mitarbeiterMaxLevel ? { eva: evaWerte(level + 1, ma), woher } : null;
    extra = `<p class="zeit-segen-stand">${esc(T.evaErklaerung(ma.name))}</p>`;
    const st = evaStatus(zustand, Date.now());
    if (st.phase !== 'fehlt') {
      const text = st.phase === 'bereit' ? T.evaIstBereit : st.phase === 'aktiv' ? T.evaLaeuft(st.rest) : T.evaWiederBereit(st.rest);
      extra += `<p class="zeit-segen-stand ${st.phase === 'bereit' ? 'bereit' : ''}">${SYMBOLE.tempo || ''} ${esc(text)}</p>`;
    }
  } else if (ma.paulusMission) {
    // Mission (ab 0.32.0, Paulus): Baukosten-Rabatt und Missionsreise je Level, darunter der aktuelle Stand
    const w = paulusWerte(level, ma);
    const m = ma.paulusMission;
    effekte = tabelle([
      [T.paulusRabatt, esc(T.paulusRabattWert(Math.round(w.rabatt * 100)))],
      [T.paulusReise, esc(T.paulusReiseWert(w.reiseSek / 60))],
      [T.paulusBelohnung, esc(T.paulusBelohnungWert(m.segenMin, m.segenMax))],
      [T.paulusEpisch, esc(T.paulusEpischWert(faktor(m.epischChance * 100)))],
    ]);
    typ = `<b class="alle-schild">${esc(T.paulusBringer)}</b>`;
    bringt = level < REGELN.mitarbeiterMaxLevel ? { paulus: paulusWerte(level + 1, ma), woher } : null;
    extra = `<p class="zeit-segen-stand">${esc(T.paulusErklaerung(ma.name))}</p>`;
    const st = paulusStatus(zustand, Date.now());
    if (st.phase !== 'fehlt') {
      const text = st.phase === 'da' ? T.paulusIstDa : st.phase === 'unterwegs' ? T.paulusIstUnterwegs(st.rest) : T.paulusIstZurueck(ma.name);
      extra += `<p class="zeit-segen-stand ${st.phase === 'unterwegs' ? '' : 'bereit'}">${esc(text)}</p>`;
    }
  } else if (ma.manna) {
    // Manna am Morgen (ab 0.32.0, Mose): Mengen je Paket, darunter Erklärung und heutiger Stand
    const w = mannaWerte(level, ma);
    effekte = tabelle([
      [T.mannaSegen, esc(T.mannaSpanne(w.segen[0], w.segen[1]))],
      [T.mannaSpenden, esc(T.mannaSpendenWert(w.spendenMinuten[0], w.spendenMinuten[1]))],
      [T.mannaKarten, esc(T.mannaSpanne(w.karten[0], w.karten[1]))],
    ]);
    typ = `<b class="alle-schild">${esc(T.mannaBringer)}</b>`;
    bringt = level < REGELN.mitarbeiterMaxLevel ? { manna: mannaWerte(level + 1, ma), woher } : null;
    extra = `<p class="zeit-segen-stand">${esc(T.mannaErklaerung(ma.manna.abStunde, ma.manna.bisStunde))}</p>`;
    const st = mannaStatus(zustand, Date.now());
    if (st.phase !== 'fehlt') {
      const text = st.phase === 'bereit' ? T.mannaIstBereit : st.phase === 'abgeholt' ? T.mannaAbgeholt : st.phase === 'frueh' ? T.mannaFrueh(ma.manna.abStunde) : T.mannaVorbei;
      extra += `<p class="zeit-segen-stand ${st.phase === 'bereit' ? 'bereit' : ''}">${SYMBOLE.segen} ${esc(text)}</p>`;
    }
  } else if (ma.sammlungBonus) {
    // Spenden aller Ministries nach der Anzahl verschiedener Karten (ab 0.32.0, Salomo)
    const anzahl = verschiedeneKarten(zustand.dauerhaft);
    effekte = tabelle([
      [T.salomoProKarte, esc(T.salomoProKarteWert(faktor(sammlungProzent(ma, level))))],
      [T.salomoKarten, zahl(anzahl)],
      [T.salomoWirkung, esc(T.faktor(faktor(sammlungFaktorFuer(ma, level, anzahl))))],
    ]);
    typ = `<b class="alle-schild">${esc(T.salomoBringer)}</b>`;
    bringt = level < REGELN.mitarbeiterMaxLevel ? { salomo: sammlungProzent(ma, level + 1), woher } : null;
    extra = `<p class="zeit-segen-stand">${esc(T.salomoErklaerung)}</p>`;
  } else if (ma.ruthSammeln) {
    // Ähren sammeln (ab 0.32.0, Ruth): Faktor und Abklingzeit; darunter Vorrat und Stand
    const w = ruthWerte(level, ma);
    effekte = tabelle([
      [T.ruthFaktor, esc(T.ruthFaktorWert(faktor(w.faktor)))],
      [T.ruthAbklingzeit, esc(T.ruthAbklingWert(w.abklingSek / 60))],
    ]);
    typ = `<b class="alle-schild">${esc(T.ruthBringer)}</b>`;
    bringt = level < REGELN.mitarbeiterMaxLevel ? { ruth: ruthWerte(level + 1, ma), woher } : null;
    extra = `<p class="zeit-segen-stand">${esc(T.ruthErklaerung(ma.name))}</p>`;
    const st = ruthStatus(zustand, Date.now());
    if (st.phase !== 'fehlt') {
      extra += `<p class="zeit-segen-stand">${SYMBOLE.spenden} ${esc(T.ruthVorrat(zahl(st.vorrat)))}</p>`;
      extra += `<p class="zeit-segen-stand ${st.phase === 'sammelt' ? 'bereit' : ''}">${esc(st.phase === 'sammelt' ? T.ruthIstBereit(ma.name) : T.ruthWiederBereit(st.rest))}</p>`;
    }
  } else if (ma.josuaStufen) {
    // Ministries beim Prestige wählen (ab 0.32.0, Josua): Tabelle je Stufe; bringt ein Level nichts, Hinweis auf den nächsten Bonus
    const w = josuaWerte(level, ma);
    effekte = tabelle([
      [T.josuaWuerfeln, esc(T.josuaWuerfelnWert(w.neuWuerfeln))],
      [T.josuaStreichen, esc(w.streichen ? T.josuaStreichenWert(w.streichen) : T.nein)],
    ]);
    typ = `<b class="alle-schild">${esc(T.josuaBringer)}</b>`;
    const neu = josuaStufeAuf(level + 1, ma);
    const naechste = josuaNaechsteStufe(level, ma);
    const stufeText = (s) => T.josuaStufe(s.neuWuerfeln || 0, s.streichen || 0);
    const hinweis = !neu && naechste ? T.josuaNaechster(naechste.abLevel, stufeText(naechste)) : '';
    bringt = level < REGELN.mitarbeiterMaxLevel
      ? { text: neu ? stufeText(neu) : [T.josuaKeinBonus, hinweis].filter(Boolean).join(' · '), symbol: SYMBOLE.level, woher } : null;
    extra = `<p class="zeit-segen-stand">${esc(T.josuaErklaerung)}</p>`;
  } else if (ma.alleOhne) {
    // Spenden aller Ministries ohne ein bestimmtes Ministry im Durchlauf (ab 0.21.0, Stephanus)
    const ohne = MINISTRIES.find((m) => m.id === ma.alleOhne.ohne);
    const jetzt = alleMinistriesFaktor(ma.alleOhne, level);
    const aktiv = alleOhneAktiv(zustand, ma);
    effekte = tabelle([[T.ohneWirkung, esc(T.faktor(faktor(jetzt)))], [T.ohneAktiv, esc(aktiv ? T.ja : T.nein)]]);
    typ = `${esc(T.zustaendig)} <b class="alle-schild">${esc(T.alleMinistries)}</b>`;
    bringt = level < REGELN.mitarbeiterMaxLevel ? { ohne: { name: ohne?.name || '', faktor: alleMinistriesFaktor(ma.alleOhne, level + 1) }, woher } : null;
    if (ohne) extra = `<p class="zeit-segen-stand ${aktiv ? 'bereit' : ''}">${esc(T.ohneBedingung(ohne.name))}</p>`;
  } else {
    const jetzt = alleMinistriesFaktor(alleWirkung(zustand, ma), level);
    effekte = tabelle([[T.alleWirkung, esc(T.faktor(faktor(jetzt)))]]);
    typ = `${esc(T.zustaendig)} <b class="alle-schild">${esc(T.alleMinistries)}</b>`;
    bringt = level < REGELN.mitarbeiterMaxLevel ? { alle: alleMinistriesFaktor(alleWirkung(zustand, ma), level + 1), woher } : null;
  }
  const stand = kartenStand(zustand, 'charakter', ma.id);
  const mitRahmen = !!kartenRahmen('charakter', stufe);
  const karte = tcgKarte({
    art: TEXTE.tcg.mitarbeiter, klasse: 'tcg-charakter', name: ma.name, level,
    bildHtml: mitRahmen ? kartenBildCharakter(ma.id, null, stufe) : `<span class="tcg-emoji">${mitarbeiterAussehen(ma.id).bild}</span>`,
    typ: `${mitRahmen ? '' : `${esc(TEXTE.tcg.mitarbeiter)} · `}${typ}`,
    effekte,
    nr: ALLE_CHARAKTERE.findIndex((x) => x.id === ma.id) + 1, gesamt: ALLE_CHARAKTERE.length, seltenheit: ma.seltenheit,
    rahmenArt: 'charakter', abzeichen: eventAbzeichen(ma), faehigkeit: TEXTE.faehigkeiten?.[ma.id] || '',
    fullart: stufe === 'episch' ? kartenFullart(ma.id) : '', // ab 0.32.0
  });
  return `${blattKopf(T.schliessen)}
    ${karte}
    ${extra}
    ${kartenLeiste(stand)}
    <h3 class="abschnitt">${esc(TEXTE.level.naechstes)}</h3>${levelZeile(level + 1, bringt, stand)}`;
}

function charakterHtml(ma, zustand) {
  if (!ma.ministry) return besondersHtml(ma, zustand);
  const T = TEXTE.charakter;
  const a = mitarbeiterAussehen(ma.id);
  const ministry = MINISTRIES.find((m) => m.id === ma.ministry);
  const level = mitarbeiterLevel(zustand, ma.ministry) || REGELN.mitarbeiterStartLevel;
  const jetzt = mitarbeiterBoni(level);
  const bringt = mitarbeiterNaechstesBringt(level);
  const stand = kartenStand(zustand, 'charakter', ma.id);
  const ausblick = `<h3 class="abschnitt">${esc(TEXTE.level.naechstes)}</h3>`
    + levelZeile(level + 1, bringt, stand);
  const mitRahmen = !!kartenRahmen('charakter', ma.seltenheit || 'gewoehnlich');
  const effekte = tabelle([
    [T.tabelleErtrag, esc(T.faktor(faktor(jetzt.ertrag)))],
    [T.tabelleGeschwindigkeit, esc(T.faktor(faktor(jetzt.geschwindigkeit)))],
  ]);
  const karte = tcgKarte({
    art: TEXTE.tcg.mitarbeiter, klasse: 'tcg-charakter', name: ma.name, level,
    bildHtml: mitRahmen ? kartenBildCharakter(ma.id, ma.ministry, ma.seltenheit) : `<span class="tcg-emoji">${a.bild}</span>`,
    // Mit Bild-Rahmen ist das Banner schmal: dort ohne „Mitarbeiter ·“, damit der Ministry-Name Platz hat
    typ: `${mitRahmen ? '' : `${esc(TEXTE.tcg.mitarbeiter)} · `}${esc(T.zustaendig)} ${ministry ? ministrySchild(ministry) : ''}`,
    effekte, nr: ALLE_CHARAKTERE.findIndex((x) => x.id === ma.id) + 1, gesamt: ALLE_CHARAKTERE.length, seltenheit: ma.seltenheit,
    rahmenArt: 'charakter', faehigkeit: TEXTE.faehigkeiten?.[ma.id] || '',
  });
  return `${blattKopf(T.schliessen)}
    ${karte}
    ${kartenLeiste(stand)}
    ${ausblick}`;
}

// Shop (ab 0.11.0-5, neues Design nach Skizze): ein farbiges Panel pro Truhe,
// links große Truhe mit Preis-Sticker, rechts Name und Symbolzeilen.
function panelStil(id) {
  const a = shopAussehen(id);
  return `--panel:${a.panel};--panel-info:${a.info};--panel-bild:${a.bild}`;
}

function shopChip(symbol, text) {
  return `<span class="shop-chip">${symbol}<span>${esc(text)}</span></span>`;
}

// „Chance auf:“ mit den seltenen Charakteren; „NEU!“, wenn man sie noch nicht hat
// stufen (ab 0.15.0): welche Seltenheiten die Truhe bringen kann; die seltensten zuerst (ab 0.20.0 Silbertruhe: Elia, Ester, Abraham).
function chanceAuf(zustand, stufen = ['selten']) {
  const T = TEXTE.shop;
  const selten = [...stufen].reverse().flatMap((st) => ALLE_CHARAKTERE.filter((c) => c.seltenheit === st));
  if (!selten.length) return '';
  // ab 0.15.1 (Hotfix, Wunsch Lukas): nie eine zweite Reihe – passen nicht alle, die ersten und dahinter „…“
  const max = SHOP_CHANCE_MAX;
  const zuViele = selten.length > max;
  const minis = (zuViele ? selten.slice(0, max - 1) : selten).map((c) => {
    const neu = !zustand.dauerhaft.mitarbeiter[c.id];
    const a = mitarbeiterAussehen(c.id);
    return `<span class="shop-mini"><span class="shop-mini-bild">${a.portraet || `<span class="tcg-emoji">${a.bild}</span>`}</span>${neu ? `<span class="shop-neu">${esc(T.neu)}</span>` : ''}</span>`;
  }).join('') + (zuViele ? `<span class="shop-mehr" aria-hidden="true">${esc(T.chanceMehr)}</span>` : '');
  return `<span class="shop-chance"><span class="shop-chance-text">${esc(T.chanceAuf)}</span><span class="shop-minis">${minis}</span></span>`;
}

// Kollekten-Korb: gratis, einmal pro Stunde (ab 0.8.0-2)
function korbHtml(zustand) {
  const K = KOLLEKTEN_KORB;
  const T = TEXTE.shop;
  const jetzt = Date.now();
  const bereit = korbBereit(zustand, jetzt);
  const knopf = bereit
    ? esc(T.abholen)
    : `<small>${esc(T.korb.wartet)}</small> ${esc(zeitText(Math.ceil(korbWartezeit(zustand, jetzt))))}`;
  return `<div class="shop-panel" style="${panelStil(K.id)}">
      <span class="shop-bild">${truheBild(K.id)}<span class="shop-preis gratis"><b>${esc(T.korb.gratis)}</b></span></span>
      <span class="shop-rechts"><span class="shop-name">${esc(T.korb.name)}</span>
        <span class="shop-info">
          <span class="shop-zeile">${shopChip(KARTEN_STAPEL, T.karten(K.karten))}${shopChip(SYMBOLE.segen, T.segenSpanne(K.segenMin, K.segenMax))}</span>
          <button class="shop-knopf korb-knopf" data-korb ${bereit ? '' : 'disabled'}>${knopf}</button>
        </span></span></div>`;
}

// Ab 0.32.0 (Wunsch Lukas „ganz minimal ein Counter“): kleiner Zähler bis zur garantierten epischen Karte (nur Silbertruhe)
function epischZaehlerHtml(zustand, t) {
  const n = epischGarantieIn(zustand, t);
  if (n === null) return '';
  const T = TEXTE.shop;
  const anteil = (t.epischGarantieJede - n) / t.epischGarantieJede;
  return `<span class="shop-episch" title="${esc(T.epischHilfe(n))}"><span class="shop-episch-balken" aria-hidden="true"><i style="width:${Math.round(anteil * 100)}%"></i></span>${esc(T.epischIn(n))}</span>`;
}

function truheHtml(zustand, t) {
  const T = TEXTE.shop;
  const a = shopAussehen(t.id);
  const kann = kannTruheKaufen(zustand, t);
  // ab 0.32.0: Tippen öffnet erst das Bestätigungsfenster – auch bei zu wenig Segen (dort ist „Kaufen“ ausgegraut).
  // Gesperrt nur, wenn es gar keine Karten zu ziehen gibt.
  const leer = !sammelbareKarten(zustand).length;
  const spenden = t.spendenChance ? shopChip(SYMBOLE.spenden, T.spendenChance(Math.round(t.spendenChance * 100))) : '';
  return `<button class="shop-panel shop-truhe${!kann && !leer ? ' zu-teuer' : ''}" style="${panelStil(t.id)}" data-truhe="${esc(t.id)}" ${leer ? 'disabled' : ''}
      aria-label="${esc(`${T.kaufen}: ${T.truhen[t.id]?.name || t.id}`)}">
      <span class="shop-bild">${truheBild(t.id)}<span class="shop-preis">${SYMBOLE.segen}<b>${zahl(t.preisSegen)}</b></span></span>
      <span class="shop-rechts"><span class="shop-name">${esc(T.truhen[t.id]?.name || t.id)}</span>${epischZaehlerHtml(zustand, t)}
        <span class="shop-info">
          <span class="shop-zeile">${shopChip(KARTEN_STAPEL, T.karten(t.karten))}</span>
          ${spenden ? `<span class="shop-zeile">${spenden}</span>` : ''}
          ${a.vorschau && t.selteneChance ? chanceAuf(zustand, ['selten', ...(t.sehrSelteneChance ? ['sehrSelten'] : []), ...(t.ultraSelteneChance ? ['ultraSelten'] : []), ...(t.epischeChance ? ['episch'] : [])]) : ''}
        </span></span></button>`;
}

// ---------- Bestätigungsfenster vor dem Truhenkauf (ab 0.32.0, Wunsch Lukas) ----------
// Liegt über dem Shop (eigene Ebene, damit das Neuzeichnen des Shops es nicht stört). Zeigt Truhe, Kartenzahl, Preis und
// die erwartete Verteilung der Karten nach Seltenheit (logik/truhen.js → truhenVerteilung). Erst „Kaufen“ kauft.
let truheFrage = null; // { id, el, html, aktionen }

// Anteil als Text: ab 1 % mit höchstens einer Nachkommastelle, darunter 2 gültige Stellen („0,05“) – nie „0“ oder „100“ für
// etwas, das nur möglich bzw. nicht sicher ist.
function anteilText(a) {
  if (a >= 1) return '100';
  const p = a * 100;
  const text = p >= 1
    ? Math.min(99.9, Math.round(p * 10) / 10).toLocaleString('de-DE', { maximumFractionDigits: 1 })
    : p.toLocaleString('de-DE', { maximumSignificantDigits: 2 });
  return text;
}

function truheFrageHtml(zustand, t) {
  const T = TEXTE.shop;
  const B = T.bestaetigung;
  const kann = kannTruheKaufen(zustand, t);
  const name = T.truhen[t.id]?.name || t.id;
  const zeilen = truhenVerteilung(zustand, t).map((e) => `<li class="tf-zeile" data-stufe="${esc(e.stufe)}">
        <span class="tf-stufe">${esc(TEXTE.seltenheit[e.stufe] || e.stufe)}</span>
        <b class="tf-anteil">${esc(B.anteil(anteilText(e.anteil)))}</b></li>`).join('');
  return `<div class="tf-tafel" style="${panelStil(t.id)}">
      ${SYMBOLE.truheBestaetigung}
      <h2 class="shop-titel tf-titel">${esc(B.titel)}</h2>
      <div class="tf-kopf">
        <span class="shop-bild">${truheBild(t.id)}<span class="shop-preis">${SYMBOLE.segen}<b>${zahl(t.preisSegen)}</b></span></span>
        <span class="tf-rechts"><span class="shop-name">${esc(name)}</span>
          <span class="shop-zeile">${shopChip(KARTEN_STAPEL, T.karten(t.karten))}</span></span>
      </div>
      <div class="tf-inhalt">
        <span class="shop-chip tf-drin">${esc(B.drin)}</span>
        <ul class="tf-liste">${zeilen}</ul>
        <small class="tf-hinweis">${esc(B.hinweis)}</small>
      </div>
      <div class="tf-knoepfe">
        <button class="shop-knopf tf-abbrechen" data-tf-abbrechen>${esc(B.abbrechen)}</button>
        <button class="shop-knopf tf-kaufen" data-tf-kaufen ${kann ? '' : 'disabled'} aria-label="${esc(`${B.kaufen}: ${name}`)}">${esc(B.kaufen)}</button>
      </div>
      ${kann ? '' : `<span class="tf-zu-wenig">${esc(B.zuWenig)}</span>`}
    </div>`;
}

function truheFrageOeffnen(id, aktionen) {
  const t = truheFuer(id);
  if (!t || !letzterZustand) return;
  truheFrageSchliessen();
  const el = document.createElement('div');
  el.className = 'truhe-frage';
  el.setAttribute('role', 'dialog');
  el.setAttribute('aria-modal', 'true');
  el.setAttribute('aria-label', TEXTE.shop.bestaetigung.titel);
  el.addEventListener('click', (e) => {
    const kaufen = e.target.closest('[data-tf-kaufen]');
    if (kaufen) {
      if (kaufen.disabled) return;
      truheFrageSchliessen();
      return aktionen.truheKaufen(id); // bisherige Kauf-Aktion (Belohnung, Animation) unverändert
    }
    if (e.target.closest('[data-tf-abbrechen]') || !e.target.closest('.tf-tafel')) truheFrageSchliessen();
  });
  document.body.appendChild(el);
  truheFrage = { id, el, html: '', aktionen };
  truheFrageAktualisieren(letzterZustand);
}

function truheFrageSchliessen() {
  if (!truheFrage) return;
  truheFrage.el.remove();
  truheFrage = null;
}

function truheFrageAktualisieren(zustand) {
  if (!truheFrage) return;
  const t = truheFuer(truheFrage.id);
  if (!t) return truheFrageSchliessen(); // z. B. Event vorbei
  const html = truheFrageHtml(zustand, t);
  if (html === truheFrage.html) return;
  htmlAbgleichen(truheFrage.el, html); // fehlende Bilder (z. B. Hintergrund) nicht erneut anfragen
  truheFrage.html = html;
}

// Karten-Shop (ab 0.25.0, Wunsch Lukas): 3 Karten ab Selten einzeln für Segen, neues Angebot alle 4 Stunden.
// Je Feld: kleine Karte (Bild, Name, Level), Seltenheit, Fortschritt zum nächsten Level, Anzahl verfügbar, Preis als Kaufknopf.
function kartenshopFeld(zustand, f, i) {
  const T = TEXTE.shop.kartenshop;
  if (!f) return `<div class="ks-feld leer"><span class="ks-leer">${esc(T.ausverkauft)}</span></div>`;
  const extra = { daten: '', ...(f.neu ? { stand: null, neu: true } : {}) };
  let karte = '';
  let name = f.id;
  if (f.art === 'ministry') {
    const m = MINISTRIES.find((x) => x.id === f.id);
    name = m.name;
    karte = ministryMini(zustand, m, extra);
  } else {
    const ma = charakterFuer(f.id);
    name = ma.name;
    karte = charakterMini(zustand, ma, extra);
  }
  return `<div class="ks-feld" data-stufe="${esc(f.stufe)}">
      <span class="ks-stueck">${esc(T.stueck(f.rest))}</span>
      ${karte}
      <span class="ks-selten">${esc(TEXTE.seltenheit[f.stufe] || '')}</span>
      <button class="ks-kaufen" data-kartenshop="${i}" ${f.kann ? '' : 'disabled'} aria-label="${esc(T.kaufen(name))}">${SYMBOLE.segen}<b>${zahl(f.preis)}</b></button>
    </div>`;
}

// Reroll (ab 0.33.0): kurze Wechsel-Animation der drei Felder. Die Ansicht merkt sich nur, wann sie läuft; die zwei Namen (a/b)
// wechseln je Reroll, damit auch ein zweiter Reroll direkt danach die Animation neu startet.
const WECHSEL_MS = 800;
let kartenshopWechsel = { bis: 0, nr: 0 };
export function kartenshopWechselZeigen() { kartenshopWechsel = { bis: Date.now() + WECHSEL_MS, nr: kartenshopWechsel.nr + 1 }; }

function kartenshopHtml(zustand) {
  const T = TEXTE.shop.kartenshop;
  const jetzt = Date.now();
  const felder = kartenshopAngebot(zustand, jetzt);
  const preis = kartenshopRerollPreis(zustand, jetzt);
  const wechsel = jetzt < kartenshopWechsel.bis ? (kartenshopWechsel.nr % 2 ? 'a' : 'b') : '';
  return `<div class="shop-panel kartenshop" style="${panelStil('karten')}">
      <span class="shop-name">${esc(T.titel)}</span>
      <div class="ks-felder" data-wechsel="${wechsel}">${felder.map((f, i) => kartenshopFeld(zustand, f, i)).join('')}</div>
      <span class="ks-timer">${esc(T.neuIn(zeitText(Math.ceil(kartenshopRestSek(jetzt)))))}</span>
      <button class="ks-reroll" data-kartenshop-reroll ${zustand.dauerhaft.segen >= preis ? '' : 'disabled'} aria-label="${esc(T.rerollKnopf(zahl(preis)))}">${SYMBOLE.reroll}<span class="ks-reroll-text">${esc(T.reroll)}</span>${SYMBOLE.segen}<b>${zahl(preis)}</b></button>
      <span class="ks-hinweis">${esc(T.rerollHinweis(zahl(KARTENSHOP.reroll.startSegen)))}</span>
    </div>`;
}

function shopHtml(zustand) {
  const T = TEXTE.shop;
  return `
    <div class="shop-kopf"><h2 class="shop-titel">${esc(T.titel)}</h2>
      <span class="shop-konto" aria-label="${esc(T.kontoSegen)}">${SYMBOLE.segen}<b>${zahl(zustand.dauerhaft.segen)}</b></span>
      <button class="schliessen" aria-label="${esc(T.schliessen)}">${SYMBOLE.schliessen}</button></div>
    ${korbHtml(zustand)}
    ${kartenshopHtml(zustand)}
    ${shopTruhen().map((t) => truheHtml(zustand, t)).join('')}`; // ab 0.24.0 mit Event-Truhe
}

// ---------- Feedback (ab 0.23.0, Wunsch Lukas) ----------
// daten = { status: 'bereit' | 'sendet' | 'fehler' | 'zu_oft' }. Das Formular bleibt beim Abgleich stehen (Eingabe bleibt erhalten),
// gelesen wird erst beim Senden (FormData wie beim Konto).
export function feedbackOeffnen(ebene, zustand, aktionen, daten) {
  fenster(ebene, 'feedback', daten, '', aktionen);
  kartenAktualisieren(zustand);
}

function feedbackHtml(daten) {
  const T = TEXTE.feedback;
  const sendet = daten.status === 'sendet';
  const meldung = daten.status === 'fehler' ? T.fehler : daten.status === 'zu_oft' ? T.zuOft : '';
  return `<div class="shop-kopf"><h2 class="shop-titel">${esc(T.titel)}</h2>
      <button class="schliessen" aria-label="${esc(T.schliessen)}">${SYMBOLE.schliessen}</button></div>
    <form class="feedback-form" data-feedback>
      <div class="feedback-art">
        <label><input type="radio" name="art" value="bug" checked><span>${esc(T.bug)}</span></label>
        <label><input type="radio" name="art" value="wunsch"><span>${esc(T.wunsch)}</span></label>
      </div>
      <textarea name="text" maxlength="${REGELN.feedbackMaxZeichen}" placeholder="${esc(T.platzhalter)}" rows="5"></textarea>
      ${meldung ? `<p class="feedback-meldung">${esc(meldung)}</p>` : ''}
      <button type="button" class="segen-knopf prestige-knopf" data-feedback-senden ${sendet ? 'disabled' : ''}>${esc(sendet ? T.sendet : T.senden)}</button>
    </form>`;
}

// ---------- Pass „Die gute Rase“ (ab 0.23.0, Wunsch Lukas) ----------
export function passOeffnen(ebene, zustand, aktionen) {
  passBlaseOffen = false;
  fenster(ebene, 'pass', null, '', aktionen);
  kartenAktualisieren(zustand);
}

function passBelohnung(b) {
  const T = TEXTE.pass;
  if (b.art === 'segen') return { bild: SYMBOLE.segen, text: T.segen(b.menge) };
  if (b.art === 'spenden') return { bild: SYMBOLE.spenden, text: T.spenden(b.minuten) };
  if (b.art === 'tempo') return { bild: SYMBOLE.tempoKnopf, text: T.tempo(b.faktor, b.minuten) };
  if (b.art === 'truhe') return { bild: truheBild(b.truhe), text: T.truhe(TEXTE.shop.truhen[b.truhe]?.name || b.truhe) };
  const c = charakterFuer(b.charakter);
  const a = mitarbeiterAussehen(b.charakter);
  return { bild: a.portraet || `<span class="tcg-emoji">${a.bild}</span>`, text: T.karte(c?.name || b.charakter, b.anzahl), seltenheit: c?.seltenheit || 'gewoehnlich' };
}

function passHtml(zustand) {
  const T = TEXTE.pass;
  const jetzt = Date.now();
  const a = aktiverPass(zustand, jetzt);
  const kopf = `<div class="pass-kopf"><span class="pass-banner">${SYMBOLE.passBanner}<h2 class="pass-titel">${esc(T.titel)}</h2></span>
      <button class="schliessen" aria-label="${esc(T.schliessen)}">${SYMBOLE.schliessen}</button></div>`;
  if (!a) return kopf;
  const f = passFortschritt(a.pass, a.stand);
  const rest = passRest(zustand, jetzt);
  const tage = Math.floor(rest / 86400);
  const std = Math.floor((rest % 86400) / 3600);
  const tempoRest = passTempoRest(zustand, jetzt);
  const blase = passBlaseOffen
    ? `<span class="pass-blase"><b>${esc(T.quellenTitel)}</b>${T.quellen(a.pass.xp).map((z) => `<span>${esc(z)}</span>`).join('')}</span>` : '';
  const stufen = a.pass.stufen.map((b, i) => {
    const st = stufeStatus(a.pass, a.stand, i);
    const bel = passBelohnung(b);
    const knopf = st === 'bereit' ? esc(T.abholen) : st === 'abgeholt' ? esc(T.abgeholt) : '';
    // ab 0.26.0 (Wunsch Lukas): Belohnungsbahn – Felder im Zickzack links/rechts, Raute mit Nummer auf der Schiene in der Mitte
    const marke = st === 'gesperrt' ? `<span class="pass-marke">${SYMBOLE.passSchloss}</span>`
      : st === 'abgeholt' ? `<span class="pass-marke">${SYMBOLE.passHaken}</span>` : '';
    return `<div class="pass-zeile" data-seite="${i % 2 ? 'rechts' : 'links'}" data-status="${st}">
      <span class="pass-raute">${SYMBOLE.passRaute}<span class="pass-nr">${i + 1}</span></span>
      <button class="pass-stufe" data-status="${st}" ${bel.seltenheit ? `data-seltenheit="${esc(bel.seltenheit)}"` : ''} data-pass-stufe="${i}" ${st === 'bereit' ? '' : 'disabled'}
        aria-label="${esc(`${T.stufe(i + 1)}: ${bel.text}`)}">
        ${SYMBOLE.passFeld}
        <span class="pass-belohnung-bild">${bel.bild}</span>
        <span class="pass-belohnung-text">${esc(bel.text)}</span>
        ${knopf && st === 'bereit' ? `<span class="pass-status">${knopf}</span>` : ''}${marke}</button></div>`;
  }).join('');
  return `${kopf}
    <div class="pass-endet">${SYMBOLE.uhr}<span>${esc(T.endetIn(tage, std))}</span></div>
    <button class="pass-fortschritt" data-pass-balken aria-expanded="${passBlaseOffen}">
      <span class="pass-stufe-jetzt">${esc(T.stufe(f.stufe))}</span>
      <span class="pass-balken"><i style="width:${(f.anteil * 100).toFixed(1)}%"></i>
        <span class="pass-balken-text">${esc(f.fertig ? T.alles : T.stand(zahl(Math.floor(f.xp)), zahl(f.noetig)))}</span></span>
      ${blase}
    </button>
    ${tempoRest > 0 ? `<div class="pass-tempo-zeile">${SYMBOLE.tempoKnopf}<span>${esc(T.tempoLaeuft(passTempoFaktor(zustand, jetzt), tempoRest))}</span></div>` : ''}
    <div class="pass-liste">${stufen}</div>`;
}

function belohnungHtml(daten, zustand) {
  const T = TEXTE.belohnung;
  const karten = daten.karten.map((k, i) => {
    const extra = { plus: k.anzahl, nr: i, daten: `data-gross-art="${esc(k.art)}" data-gross-id="${esc(k.id)}"`, neu: k.neu, abzeichenNeu: true };
    if (k.art === 'ministry') {
      const m = MINISTRIES.find((x) => x.id === k.id);
      return m ? ministryMini(zustand, m, extra) : '';
    }
    const ma = charakterFuer(k.id);
    return ma && zustand.dauerhaft.mitarbeiter[ma.id] ? charakterMini(zustand, ma, extra) : '';
  }).join('');
  const segen = daten.segen > 0
    ? `<div class="zeile aufdecken" style="--i:${daten.karten.length}"><span class="z-symbol">${SYMBOLE.segen}</span>
        <div class="z-text"><b>${esc(T.segen)}</b></div><span class="sz-wert">${SYMBOLE.segen} +${zahl(daten.segen)}</span></div>`
    : '';
  const spenden = daten.spenden > 0
    ? `<div class="zeile aufdecken" style="--i:${daten.karten.length}"><span class="z-symbol">${SYMBOLE.spenden}</span>
        <div class="z-text"><b>${esc(T.spenden)}</b></div><span class="sz-wert">${SYMBOLE.spenden} +${zahl(daten.spenden)}</span></div>`
    : '';
  return `
    <div class="karte-kopf"><h2 class="karte-titel">${esc(daten.titel)}</h2>
      <button class="schliessen" aria-label="${esc(T.schliessen)}">${SYMBOLE.schliessen}</button></div>
    ${daten.truhe ? `<div class="truhe-offen">${truheBild(daten.truhe)}</div>` : ''}
    ${daten.manna ? `<div class="truhe-offen manna-offen">${bild(ASSETS.deko('manna.webp'), '')}</div>` : ''}
    ${daten.karten.length || !(daten.segen > 0 || daten.spenden > 0) ? `<div class="karte-unter belohnung-zahl">${esc(T.karten(kartenSumme(daten.karten)))}</div>` : ''}
    <div class="raster belohnung-raster">${karten}</div>
    ${segen}
    ${spenden}
    <button class="segen-knopf prestige-knopf" data-belohnung-ok>${esc(T.knopf)}</button>`;
}

// Level-Up-Animation (ab 0.20.0, Wunsch Lukas): die Karte leuchtet kurz auf und hüpft, dahinter drehen sich Strahlen,
// Funken fliegen heraus und der Schriftzug „LEVEL x!“ poppt auf. Liegt als eigene Ebene (fixed) über der Karte, damit
// der Abgleich des Fensters (abgleich.js) sie nicht entfernt; sie räumt sich selbst nach ANIMATION.levelHochMs weg.
const FUNKEN = 10;
export function levelHochZeigen(level) {
  if (!offen) return;
  const karte = offen.blatt.querySelector('.tcg-karte');
  if (!karte) return;
  const r = karte.getBoundingClientRect();
  document.querySelectorAll('.level-hoch').forEach((e) => e.remove());
  const f = document.createElement('div');
  f.className = 'level-hoch';
  f.setAttribute('aria-hidden', 'true');
  f.style.left = (r.left + r.width / 2) + 'px';
  // liegt die Karte teilweise außerhalb des Bildschirms (Fenster gescrollt), Mitte des sichtbaren Teils nehmen
  const oben = Math.max(r.top, 0);
  const unten = Math.min(r.bottom, window.innerHeight);
  f.style.top = ((unten > oben ? (oben + unten) / 2 : r.top + r.height / 2)) + 'px';
  f.style.setProperty('--breite', r.width + 'px');
  f.style.setProperty('--dauer', ANIMATION.levelHochMs + 'ms');
  let funken = '';
  for (let i = 0; i < FUNKEN; i++) {
    const w = (360 / FUNKEN) * i + (i % 2 ? 9 : -9);
    funken += `<i style="--w:${w.toFixed(0)}deg;--d:${(0.15 + (i % 3) * 0.06).toFixed(2)}s;--w2:${(r.width * (i % 2 ? 0.62 : 0.5)).toFixed(0)}px"></i>`;
  }
  f.innerHTML = `<span class="lh-strahlen"></span><span class="lh-schein"></span><span class="lh-funken">${funken}</span>
    <b class="lh-text">${esc(TEXTE.level.levelHoch(level))}</b>`;
  document.body.appendChild(f);
  if (karte.animate && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
    karte.animate([
      { transform: 'scale(1)', filter: 'brightness(1)' },
      { transform: 'scale(1.07)', filter: 'brightness(1.45)', offset: 0.25 },
      { transform: 'scale(.98)', filter: 'brightness(1.1)', offset: 0.5 },
      { transform: 'scale(1)', filter: 'brightness(1)' },
    ], { duration: 900, easing: 'ease-out' });
  }
  setTimeout(() => f.remove(), ANIMATION.levelHochMs);
}

// Prestige-Animation (ab 0.21.0, Wunsch Lukas): Strahlen drehen sich, Symbol wächst und dreht sich, Funken, goldenes Aufblenden.
// Beim Höhepunkt (prestigeWechselMs) läuft aktion(), also der echte Neustart, hinter dem Schein; danach blendet alles aus.
// Die Logik bleibt unverändert, die Animation liegt nur darüber. Ein zweiter Aufruf während der Animation wird ignoriert.
export function prestigeAnimieren(aktion) {
  if (document.querySelector('.prestige-anim')) return;
  const f = document.createElement('div');
  f.className = 'prestige-anim';
  f.setAttribute('aria-hidden', 'true');
  f.style.setProperty('--dauer', ANIMATION.prestigeMs + 'ms');
  let funken = '';
  for (let i = 0; i < 28; i++) {
    const w = (360 / 28) * i + (i % 2 ? 5 : -5);
    funken += `<i style="--w:${w.toFixed(0)}deg;--d:${(0.25 + (i % 5) * 0.07).toFixed(2)}s;--w2:${130 + (i % 4) * 45}px"></i>`;
  }
  f.innerHTML = `<span class="pa-strahlen"></span><span class="pa-schein"></span><span class="pa-funken">${funken}</span>
    <span class="pa-symbol">${SYMBOLE.prestige}</span><b class="pa-text">${esc(TEXTE.level.prestigeAnim)}</b><span class="pa-blitz"></span>`;
  document.body.appendChild(f);
  setTimeout(() => { try { aktion(); } catch (e) { console.error(e); } }, ANIMATION.prestigeWechselMs);
  setTimeout(() => f.remove(), ANIMATION.prestigeMs);
}

// Neue Karte groß in der Mitte (ab 0.22.0, Wunsch Lukas): „Eine neue Karte soll einmal groß in der Mitte auftauchen und dort
// stehen bleiben … Dort kann man sie wegklicken.“ Gilt für alle Wege (Truhe, Quest-Truhe, Korb, Prestige, Daniel/Abraham).
// Liegt als eigene Ebene (fixed) über allem, damit der Abgleich der Fenster (abgleich.js) sie nicht entfernt.
// Mehrere neue Karten kommen nacheinander: Tippen = nächste, nach der letzten schließt es. Die Spielschleife läuft weiter.
// verzoegerungMs: so lange warten (z. B. bis das Aufdecken in der Belohnung fertig ist).
const neueKarteSchlange = [];
let neueKarteAktiv = false;
export function neueKartenZeigen(zustand, karten, verzoegerungMs = 0) {
  for (const k of karten || []) {
    if (k && k.neu && !neueKarteSchlange.some((x) => x.art === k.art && x.id === k.id)) neueKarteSchlange.push({ art: k.art, id: k.id });
  }
  if (neueKarteAktiv || !neueKarteSchlange.length) return;
  neueKarteAktiv = true;
  setTimeout(() => neueKarteNaechste(zustand), verzoegerungMs);
}

// Belohnungs-Fenster (ab 0.23.0, Wunsch Lukas): erhaltene Karte antippen = groß in der Mitte, ohne Banner; erneut tippen schließt.
// Das Belohnungs-Fenster bleibt dahinter offen.
function karteGrossZeigen(zustand, art, id) {
  if (!zustand || document.querySelector('.neue-karte-gross')) return;
  let karte = null;
  try {
    const m = art === 'ministry' ? ministryFuer(zustand, id) : null;
    const ma = art === 'ministry' ? null : charakterFuer(id);
    const html = m ? ministryHtml(m, zustand) : ma ? charakterHtml(ma, zustand) : '';
    const t = document.createElement('template');
    t.innerHTML = html;
    karte = t.content.querySelector('.tcg-karte');
  } catch (e) { console.error(e); }
  if (!karte) return;
  const f = document.createElement('div');
  f.className = 'neue-karte-gross nkg-antippen';
  f.setAttribute('role', 'dialog');
  f.setAttribute('aria-modal', 'true');
  f.innerHTML = `<div class="nkg-buehne"><div class="nkg-karte">${karte.outerHTML}</div></div>`;
  const start = Date.now();
  f.addEventListener('click', () => { if (Date.now() - start > 250) f.remove(); });
  document.body.appendChild(f);
}

function neueKarteNaechste(zustand) {
  document.querySelectorAll('.neue-karte-gross').forEach((e) => e.remove());
  const n = neueKarteSchlange.shift();
  if (!n) { neueKarteAktiv = false; return; }
  let karte = null;
  try {
    const m = n.art === 'ministry' ? ministryFuer(zustand, n.id) : null;
    const ma = n.art === 'ministry' ? null : charakterFuer(n.id);
    const html = m ? ministryHtml(m, zustand) : ma ? charakterHtml(ma, zustand) : '';
    const t = document.createElement('template');
    t.innerHTML = html;
    karte = t.content.querySelector('.tcg-karte');
  } catch (e) { console.error(e); }
  if (!karte) { neueKarteNaechste(zustand); return; }
  const f = document.createElement('div');
  f.className = 'neue-karte-gross';
  f.setAttribute('role', 'dialog');
  f.setAttribute('aria-modal', 'true');
  f.setAttribute('aria-label', TEXTE.belohnung.neueKarte);
  f.innerHTML = `<div class="nkg-buehne"><span class="neu-strahlen" aria-hidden="true"></span>
      <span class="neu-banner">${esc(TEXTE.belohnung.neueKarte)}</span>
      <div class="nkg-karte">${karte.outerHTML}</div></div>
    <span class="nkg-blitz" aria-hidden="true"></span>
    <p class="nkg-weiter">${esc(TEXTE.belohnung.neueKarteWeiter)}</p>`;
  const start = Date.now();
  // kurze Sperre, damit der Tipp, der die Karte ausgelöst hat, sie nicht gleich wieder wegwischt
  f.addEventListener('click', () => { if (Date.now() - start > 600) neueKarteNaechste(zustand); });
  document.body.appendChild(f);
}

export function kartenAktualisieren(zustand) {
  letzterZustand = zustand;
  truheFrageAktualisieren(zustand); // ab 0.32.0
  if (!offen) return;
  const html = offen.art === 'ministry' ? ministryHtml(offen.daten, zustand)
    : offen.art === 'charakter' ? charakterHtml(offen.daten, zustand)
      : offen.art === 'spenden' ? spendenHtml(zustand)
        : offen.art === 'prestige' ? prestigeHtml(zustand)
          : offen.art === 'erfolge' ? erfolgeHtml(zustand)
          : offen.art === 'erfolg' ? erfolgDetailHtml(offen.daten, zustand)
          : offen.art === 'shop' ? shopHtml(zustand)
          : offen.art === 'belohnung' ? belohnungHtml(offen.daten, zustand)
          : offen.art === 'pass' ? passHtml(zustand)
          : offen.art === 'feedback' ? feedbackHtml(offen.daten)
          : offen.art === 'rangliste' ? ranglisteHtml(offen.daten)
          : offen.art === 'profil' ? profilHtml(offen.daten)
          : offen.art === 'einstellungen' ? einstellungenHtml(offen.daten)
          : offen.art === 'auswahl' ? auswahlHtml(zustand)
          : sammlungHtml(zustand);
  if (html !== offen.html) {
    offen.html = html;
    // nur Unterschiede übernehmen, damit Bilder nicht ständig neu geladen werden (ab 0.7.0)
    htmlAbgleichen(offen.blatt, html);
  }
}
