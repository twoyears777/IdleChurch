// ANSICHT: Fenster „Freunde einladen“ (ab 1.19.0, Wunsch Lukas 21.12.2026). Keine eigenen Texte, Farben oder Spielwerte.
// daten = { konto (ansicht aus js/system/wolke.js), werben (ansicht aus js/system/werben.js) } – beide werden dort geändert.
import { TEXTE } from '../../inhalte/texte.js';
import { WERBEN } from '../../inhalte/werben.js';
import { SYMBOLE } from '../../../design/aussehen.js';
import { zahl, esc } from '../format.js';
import { NAME_MAX } from '../../logik/konto.js';
import { offenePrestiges, segenFuer, segenJeFreund } from '../../logik/werben.js';
import { zurueckKnopf } from './hilfen.js';
import { fenster, kartenAktualisieren } from './fenster.js';

export function werbenOeffnen(ebene, zustand, aktionen, daten) {
  fenster(ebene, 'werben', daten, '', aktionen);
  kartenAktualisieren(zustand);
}

export function werbenHtml(daten) {
  const T = TEXTE.werben;
  const k = daten.konto;
  const w = daten.werben;
  const s = w.stand;
  const aus = w.arbeitet ? ' disabled' : '';
  // beide Seiten gleich groß nebeneinander (Wunsch Lukas: die 300 Segen genauso sichtbar wie die Karte)
  const seiten = `<div class="werben-seiten">
    <div class="werben-seite"><b>${esc(T.freundTitel)}</b>
      <span>${SYMBOLE.segen} ${esc(T.freundStart(zahl(WERBEN.startbonus)))}</span>
      <span>${SYMBOLE.karte} ${esc(T.freundKarte(WERBEN.prestiges))}</span></div>
    <div class="werben-seite"><b>${esc(T.duTitel)}</b>
      <span>${SYMBOLE.segen} ${esc(T.duSegen(zahl(WERBEN.segenJePrestige)))}</span>
      <span>${SYMBOLE.segen} ${esc(T.duGesamt(zahl(segenJeFreund())))}</span></div></div>`;
  let unten;
  if (!k?.angemeldet) {
    unten = `<div class="zeile werben-text">${esc(T.ohneKonto)}</div>`;
  } else {
    const meldung = w.meldung ? `<span class="einstellung-meldung fehler" aria-live="polite">${esc(T.meldungen[w.meldung] || T.meldungen.fehler)}</span>` : '';
    const teilen = `<div class="zeile werben-text">${esc(T.soGehts)}</div>
      <div class="zeile werben-name"><div class="z-text"><span>${esc(T.deinName)}</span><b>${esc(k.benutzername)}</b></div>
        <button type="button" class="segen-knopf" data-werben-teilen>${SYMBOLE.teilen} ${esc(T.teilen)}</button></div>`;
    let stand;
    if (!s) {
      stand = `<div class="zeile werben-text">${esc(w.fehler ? T.fehler : T.laedt)}</div>`;
    } else {
      const offen = offenePrestiges(s);
      const zeilen = s.freunde.map((f) => `<div class="zeile werben-freund"><div class="z-text"><b>${esc(f.name)}</b>
        <span>${esc(T.stand(f.prestige, WERBEN.prestiges))}</span></div>
        <span class="werben-segen">${SYMBOLE.segen} ${zahl(segenFuer(f.prestige))}</span></div>`).join('');
      const abholen = offen > 0
        ? `<button type="button" class="segen-knopf breit-knopf" data-werben-abholen${aus}>${SYMBOLE.segen} ${esc(T.abholen(zahl(segenFuer(offen))))}</button>` : '';
      const von = s.von ? `<div class="zeile werben-von"><div class="z-text"><b>${esc(T.vonTitel(s.von.name))}</b>
        <span>${esc(s.von.karte ? T.vonFertig : T.vonStand(s.von.prestige, WERBEN.prestiges))}</span></div></div>` : '';
      const eintragen = s.eintragen ? `<form class="konto-form werben-form" data-werben-eintragen>
        <label><span class="konto-label">${esc(T.eintragenTitel)}</span><input class="spitzname-feld" name="werber" type="text" value="${esc(w.vorschlag || '')}"
          placeholder="${esc(T.eintragenPlatzhalter)}" autocapitalize="off" autocorrect="off" spellcheck="false" maxlength="${NAME_MAX}" enterkeyhint="go"></label>
        <div class="konto-knoepfe"><button type="submit" class="segen-knopf"${aus}>${esc(T.eintragenKnopf)}</button></div></form>` : '';
      stand = `<h3 class="abschnitt">${esc(T.freunde)}</h3>
        ${zeilen || `<div class="zeile werben-text">${esc(T.keine)}</div>`}${abholen}${von}${eintragen}`;
    }
    unten = teilen + stand + meldung;
  }
  return `
    ${zurueckKnopf()}
    <div class="karte-kopf"><h2 class="karte-titel">${SYMBOLE.teilen} ${esc(T.titel)}</h2>
      <button class="schliessen" aria-label="${esc(TEXTE.einstellungen.schliessen)}">${SYMBOLE.schliessen}</button></div>
    <div class="zeile werben-text">${esc(T.einleitung)}</div>
    ${seiten}${unten}`;
}
