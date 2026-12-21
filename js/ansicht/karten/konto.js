// ANSICHT: Einstellungen (Konto, Nutzungsdaten, Neuigkeiten) und Feedback.
// Keine eigenen Texte, Farben oder Spielwerte.
import { TEXTE } from '../../inhalte/texte.js';
import { REGELN } from '../../inhalte/regeln.js';
import { SYMBOLE } from '../../../design/aussehen.js';
import { zahl, esc, datumZeit } from '../format.js';
import { minutenSeit, NAME_MAX } from '../../logik/konto.js';
import { zurueckKnopf } from './hilfen.js';
import { fenster, kartenAktualisieren } from './fenster.js';
import { Z } from './zustand.js';
import { scannenKnopfHtml } from '../scanner.js'; // ab 0.93.0

// Einstellungen (ab 0.12.0, Wunsch Lukas). Ab 0.21.0: Konto statt Spitzname (Name in der Rangliste = Benutzername).
// daten = { konto } – konto = ansicht aus js/system/wolke.js (wird dort geändert, alle 0,25 s neu gezeichnet)
export function einstellungenOeffnen(ebene, zustand, aktionen, daten) {
  Z.neuigkeitenOffen = false;
  fenster(ebene, 'einstellungen', daten, '', aktionen);
  kartenAktualisieren(zustand);
}

export function einstellungenHtml(daten) {
  const T = TEXTE.einstellungen;
  return `
    ${zurueckKnopf()}
    <div class="karte-kopf"><h2 class="karte-titel">${SYMBOLE.einstellungen} ${esc(T.titel)}</h2>
      <button class="schliessen" aria-label="${esc(T.schliessen)}">${SYMBOLE.schliessen}</button></div>
    ${kontoHtml(daten.konto, daten.werben)}
    ${daten.werben?.an ? werbenKnopfHtml() : teilenHtml(daten.teilen)}
    ${daten.qrcode ? scannenKnopfHtml() : ''}
    ${klangHtml(daten.klangAn)}
    ${gespraechHtml(daten.gespraechAn)}
    ${ladebildHtml(daten.ladeDreiAn)}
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

// Knopf „Spiel teilen“ (ab 0.84.0, Wunsch Lukas): zwischen Konto und Musik, nur mit Schalter 'teilen' (daten.teilen)
function teilenHtml(an) {
  if (!an) return '';
  const T = TEXTE.einstellungen;
  return `<button type="button" class="segen-knopf breit-knopf teilen-knopf" data-spiel-teilen>${SYMBOLE.teilen} ${esc(T.teilen)}</button>`;
}

// Knopf „Freunde einladen“ (ab 1.19.0, Wunsch Lukas): steht mit Schalter 'werben' an der Stelle von „Spiel teilen“
function werbenKnopfHtml() {
  return `<button type="button" class="segen-knopf breit-knopf teilen-knopf" data-werben-oeffnen>${SYMBOLE.teilen} ${esc(TEXTE.werben.knopf)}</button>`;
}

// Schalter „Musik“ und „Sounds“ (ab 0.59.0, Wunsch Lukas): Standard aus. an = () => ({ musik, sounds }) aus js/system/klang.js
function klangHtml(an) {
  if (!an) return '';
  const T = TEXTE.einstellungen;
  const e = an();
  const zeile = (text, ein, attr) => `<div class="zeile nutzung-zeile"><div class="z-text"><b>${esc(text)}</b></div>
    <button type="button" class="schalter${ein ? ' an' : ''}" role="switch" aria-checked="${ein}" aria-label="${esc(text)}" ${attr}><i></i></button></div>`;
  return zeile(T.musik, e.musik, 'data-musik-schalter') + zeile(T.sounds, e.sounds, 'data-sounds-schalter');
}

// Schalter „Ladebildschirm Dreieinigkeit“ (ab 1.0.0): nur, wenn die Dreieinigkeit vereint ist. an = () => true/false
function ladebildHtml(an) {
  if (!an) return '';
  const T = TEXTE.dreieinigkeit;
  const ein = an();
  return `<div class="zeile nutzung-zeile"><div class="z-text"><b>${esc(T.ladebildSchalter)}</b><span>${esc(T.ladebildHinweis)}</span></div>
    <button type="button" class="schalter${ein ? ' an' : ''}" role="switch" aria-checked="${ein}" aria-label="${esc(T.ladebildSchalter)}" data-ladebild-schalter><i></i></button></div>`;
}

// Schalter „Sprechende Charaktere“ (ab 0.73.0, Wunsch Lukas): Standard an, wirkt nur eingeloggt (Hinweis darunter)
function gespraechHtml(an) {
  if (!an) return '';
  const T = TEXTE.gespraech;
  const ein = an();
  return `<div class="zeile nutzung-zeile"><div class="z-text"><b>${esc(T.schalter)}</b><span>${esc(T.schalterHinweis)}</span></div>
    <button type="button" class="schalter${ein ? ' an' : ''}" role="switch" aria-checked="${ein}" aria-label="${esc(T.schalter)}" data-gespraech-schalter><i></i></button></div>`;
}

// Werte aller Felder im Formular des Knopfs (Konto, ab 0.21.0)
export function kontoWerte(el) {
  const form = el.closest('form');
  return form ? Object.fromEntries(new FormData(form)) : {};
}

// Konto (ab 0.21.0, Wunsch Lukas): einloggen per Benutzername + Passwort (E-Mail-Code ab 0.36.0 entfernt), danach Sync-Status.
// k = { angemeldet, benutzername, gesichert, status, frage, schritt, meldung, laedt, name }
// werben (ab 1.19.0) = { an, name } – mit Schalter 'werben': freiwilliges Feld „Eingeladen von“ (name = aus dem Link)
function kontoHtml(k, werben = null) {
  if (!k) return '';
  const T = TEXTE.konto;
  const aus = k.laedt ? ' disabled' : '';
  const knopf = (aktion, text, extra = '') => `<button type="button" class="segen-knopf${extra}" data-konto-knopf="${aktion}"${aus}>${esc(text)}</button>`;
  const zurueck = knopf('zurueck', T.zurueck, ' konto-zurueck');
  const feld = (name, typ, wert, platzhalter, mehr = '') => `<input class="spitzname-feld" name="${name}" type="${typ}" value="${esc(wert)}"
    placeholder="${esc(platzhalter)}" autocapitalize="off" autocorrect="off" spellcheck="false" ${mehr}>`;
  const text = k.laedt ? T.laedt : (T.meldungen[k.meldung] || '');
  const fehler = !k.laedt && k.meldung;
  const meldung = `<span class="einstellung-meldung${fehler ? ' fehler' : ''}" aria-live="polite">${esc(text)}</span>`;
  const kopf = `<b class="konto-titel">${SYMBOLE.konto} ${esc(T.titel)}</b>`;
  let inhalt;
  if (k.angemeldet && k.frage) {
    const stand = (art, titel, z) => `<div class="zeile konto-stand"><div class="z-text"><b>${esc(titel)}</b>
      <span>${esc(T.uebersicht(zahl(z.prestige), zahl(z.karten), zahl(z.segen)))}</span></div>${knopf(art, T.behalten)}</div>`;
    inhalt = `<b>${esc(T.frageTitel)}</b><span class="konto-text">${esc(T.frageText)}</span>
      ${stand('behalten-lokal', T.dieses, k.frage.lokal)}${stand('behalten-wolke', T.imKonto, k.frage.wolke)}`;
  } else if (k.angemeldet && k.schritt === 'sicherung-frage' && k.sicherung) {
    // ab 0.56.0 (Wunsch Lukas): Sicherheitsabfrage vor dem Zurückholen
    const s = k.sicherung;
    inhalt = `<b>${esc(T.sicherungFrageTitel)}</b>
      <span class="konto-text">${esc(T.sicherungFrageText(datumZeit(s.erstellt), zahl(s.prestige)))}</span>
      <div class="konto-knoepfe">${knopf('sicherungen', T.zurueck, ' konto-zurueck')}${knopf('sicherung-ja', T.sicherungJa)}</div>`;
  } else if (k.angemeldet && k.schritt === 'sicherungen' && Array.isArray(k.sicherungen)) {
    // ab 0.56.0 (Wunsch Lukas): Liste der Server-Sicherungen (Datum, Prestige), neueste oben
    const zeilen = k.sicherungen.map((s) => `<div class="zeile konto-stand sicherung-zeile"><div class="z-text">
      <b>${esc(datumZeit(s.erstellt))}</b><span>${esc(T.sicherungPrestige(zahl(s.prestige)))}</span></div>${knopf('sicherung-waehlen:' + esc(s.id), T.sicherungWaehlen)}</div>`).join('');
    inhalt = `<b>${esc(T.sicherungenTitel)}</b><span class="konto-text">${esc(k.sicherungen.length ? T.sicherungenText : T.sicherungenLeer)}</span>
      <div class="sicherungen-liste">${zeilen}</div><div class="konto-knoepfe">${zurueck}</div>`;
  } else if (k.angemeldet) {
    const min = k.gesichert ? minutenSeit(Date.now(), k.gesichert) : -1;
    const status = k.status === 'speichert' ? T.speichert : k.status === 'offline' ? T.offline
      : k.status === 'fehler' ? T.fehlerStatus : min < 0 ? T.nochNicht : min < 1 ? T.gespeichertJetzt : T.gespeichertVor(min);
    inhalt = `<div class="konto-zeile"><div class="z-text"><b>${esc(T.angemeldetAls(k.benutzername))}</b><span>${esc(status)}</span></div>
      ${knopf('abmelden', T.abmelden)}</div>
      <div class="konto-knoepfe">${knopf('sicherungen', T.sicherungen, ' konto-zurueck')}</div>`; // ab 0.56.0
  } else if (k.schritt === 'passwort') {
    inhalt = `<form class="konto-form" data-konto="anmelden">
      <label><span class="konto-label">${esc(T.benutzername)}</span>${feld('name', 'text', k.name, T.benutzernamePlatzhalter, `autocomplete="username" maxlength="${NAME_MAX}"`)}</label>
      <label><span class="konto-label">${esc(T.passwort)}</span>${feld('passwort', 'password', '', T.passwortPlatzhalter, 'autocomplete="current-password" enterkeyhint="go"')}</label>
      ${werben?.an ? `<label><span class="konto-label">${esc(TEXTE.werben.feld)}</span>${feld('werber', 'text', werben.name || '', TEXTE.werben.eintragenPlatzhalter, `autocomplete="off" maxlength="${NAME_MAX}"`)}</label>` : ''}
      <div class="konto-knoepfe">${zurueck}${knopf('registrieren', T.registrieren)}${knopf('anmelden', T.einloggen)}</div></form>`;
  } else {
    inhalt = `<span class="konto-text konto-einladung">${esc(T.einladung)}</span>
      <div class="konto-knoepfe">${knopf('weg-passwort', T.mitPasswort)}</div>`;
  }
  return `<div class="zeile einstellung konto-bereich">${kopf}${inhalt}${meldung}</div>`;
}

// Neuigkeiten (ab 0.21.0, Wunsch Lukas): aufklappbar, neueste Version oben, pro Version wenige kurze Punkte
// ab 0.22.0 (Wunsch Lukas): ganz oben „Aktuelle Version: …“ (version kommt aus js/system/update.js über main.js; ohne Wert keine Zeile)
function neuigkeitenHtml(aktuell) {
  const N = TEXTE.neuigkeiten;
  const zu = !Z.neuigkeitenOffen;
  const aktuelleZeile = aktuell ? `<div class="zeile neu-version"><div class="z-text"><b>${esc(N.aktuelleVersion(aktuell))}</b></div></div>` : '';
  const liste = aktuelleZeile + N.versionen.map((v) => `<div class="zeile neu-version"><div class="z-text"><b>${esc(N.version(v.version, v.zeit))}</b>
      ${v.punkte.map((p) => `<span class="nv-punkt">${esc(p)}</span>`).join('')}</div></div>`).join('');
  // ab 0.85.0 (Wunsch Lukas): rechts daneben der Link „Rechtliches“ (eigene Seite, öffnet sich neu, das Spiel läuft weiter)
  return `<div class="neuigkeiten-zeile"><button class="sammlung-kopf klapp-kopf ${zu ? 'zu' : ''}" data-neuigkeiten aria-expanded="${!zu}" aria-label="${esc(`${N.titel}, ${zu ? N.aufklappen : N.zuklappen}`)}">
      <span class="kopf-titel"><i class="klapp-pfeil">${zu ? SYMBOLE.zugeklappt : SYMBOLE.aufgeklappt}</i>${esc(N.titel)}</span></button>
      <a class="rechtliches-link" href="rechtliches/" target="_blank" rel="noopener">${esc(TEXTE.einstellungen.rechtliches)}</a></div>
    <div class="neuigkeiten-liste" ${zu ? 'hidden' : ''}>${liste}</div>`;
}

// ---------- Feedback (ab 0.23.0, Wunsch Lukas) ----------
// daten = { status: 'bereit' | 'sendet' | 'fehler' | 'zu_oft' }. Das Formular bleibt beim Abgleich stehen (Eingabe bleibt erhalten),
// gelesen wird erst beim Senden (FormData wie beim Konto).
export function feedbackOeffnen(ebene, zustand, aktionen, daten) {
  fenster(ebene, 'feedback', daten, '', aktionen);
  kartenAktualisieren(zustand);
}

export function feedbackHtml(daten) {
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
      <p class="feedback-hinweis">${esc(T.geraetHinweis)}</p>
      ${meldung ? `<p class="feedback-meldung">${esc(meldung)}</p>` : ''}
      <button type="button" class="segen-knopf prestige-knopf" data-feedback-senden ${sendet ? 'disabled' : ''}>${esc(sendet ? T.sendet : T.senden)}</button>
    </form>`;
}
