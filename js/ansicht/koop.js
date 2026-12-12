// ANSICHT: Koop-Multiplayer (ab 0.88.0, Wunsch Lukas). Knopf im Spiel (links unter der Login-Serie), Koop-Fenster im Spiel
// (einladen, annehmen, warten, Sieg, Rangliste) und Kopf/Leiste/Fenster der Koop-Kirche (js/koop.js).
// Keine eigenen Texte, Farben oder Spielwerte. Klicks gehen als aktionen.koop(aktion, wert, element) an den Aufrufer.
import { TEXTE } from '../inhalte/texte.js';
import { KOOP } from '../inhalte/koop.js';
import { charakterFuer } from '../inhalte/mitarbeiter/index.js';
import { SYMBOLE, mitarbeiterAussehen } from '../../design/aussehen.js';
import { EVENT_SYMBOLE } from '../../design/eventwelt.js';
import { ASSETS, bild } from '../../design/assets.js'; // ab 0.97.0: Bild-Kacheln der Wochen-Belohnung
import { esc, zahl, setzen, prozent, stoppuhr } from './format.js';
import { htmlAbgleichen } from './abgleich.js';
import { schalten } from './dom.js';
import { koopBauStand, koopZielAnteil, koopWartenRest, koopLaufzeit, koopWochenEnde } from '../logik/koop.js';

const T = () => TEXTE.koop;

// ---------- Knopf im Spiel ----------
export function koopKnopfBauen(beiTippen) {
  const k = document.createElement('button');
  k.className = 'koop-knopf';
  k.hidden = true;
  k.innerHTML = `<span class="koop-knopf-bild">${SYMBOLE.koop}</span><span class="koop-punkt" hidden></span>`;
  k.setAttribute('aria-label', T().knopf);
  k.addEventListener('click', beiTippen);
  document.body.appendChild(k);
  return k;
}
export function koopKnopfZeigen(k, sichtbar, punkt) {
  schalten(k, 'hidden', !sichtbar);
  const p = k.querySelector('.koop-punkt');
  if (p.hidden === punkt) {
    schalten(p, 'hidden', !punkt);
    k.setAttribute('aria-label', punkt ? T().neu : T().knopf);
  }
}

// ---------- Fenster (wie im Event-Lauf: eigenes kleines Blatt) ----------
let offen = null; // { art, daten, hg, blatt, html, aktionen }
export function koopFensterArt() { return offen?.art || null; }
export function koopFensterDaten() { return offen?.daten || null; } // ab 0.91.0: Chat-Daten nachführen
export function koopSchliessen() {
  if (!offen) return;
  const beiZu = offen.daten?.beiZu;
  offen.hg.remove(); offen.blatt.remove(); offen = null;
  beiZu?.();
}
function fenster(ebene, art, daten, aktionen) {
  koopSchliessen();
  const hg = document.createElement('div');
  hg.className = 'hintergrund';
  hg.addEventListener('click', koopSchliessen);
  const blatt = document.createElement('div');
  blatt.className = 'blatt koop-blatt';
  blatt.dataset.art = 'koop-' + art;
  blatt.addEventListener('click', (e) => {
    if (e.target.closest('.schliessen')) return koopSchliessen();
    const c = e.target.closest('[data-koop-charakter]');
    if (c) return aktionen.koop('charakter', c.dataset.koopCharakter, c);
    const l = e.target.closest('[data-koop-liste]'); // ab 0.97.0: Diese Woche | Bestzeit
    if (l) return aktionen.koop('liste', l.dataset.koopListe);
    const a = e.target.closest('[data-koop]');
    if (a && !a.disabled) return aktionen.koop(a.dataset.koop, a.dataset.wert || null, a);
  });
  blatt.addEventListener('submit', (e) => { // Eingabetaste im Namensfeld = Einladen, im Chat-Feld = Senden (ab 0.91.0)
    e.preventDefault();
    const art = e.target.dataset.koopAbsenden || 'einladen';
    if (art === 'einladen') document.activeElement?.blur?.(); // im Chat bleibt die Tastatur offen
    aktionen.koop(art, null, e.target);
  });
  ebene.append(hg, blatt);
  offen = { art, daten, hg, blatt, html: '', aktionen };
  koopFensterAktualisieren();
}
export function koopFensterOeffnen(ebene, aktionen, daten) { fenster(ebene, 'menue', daten, aktionen); }
export function koopInfoOeffnen(ebene, aktionen) { fenster(ebene, 'info', {}, aktionen); }
export function koopAufgebenOeffnen(ebene, aktionen, daten) { fenster(ebene, 'aufgeben', daten, aktionen); }
export function koopEndeOeffnen(ebene, aktionen, daten) { fenster(ebene, 'ende', daten, aktionen); }
export function koopRanglisteOeffnen(ebene, aktionen, daten) { fenster(ebene, 'rangliste', daten, aktionen); }
export function koopChatOeffnen(ebene, aktionen, daten) { fenster(ebene, 'chat', daten, aktionen); }

// Chat-Eingabe (ab 0.91.0): Text lesen / setzen
export function koopChatFeld() { return offen?.art === 'chat' ? offen.blatt.querySelector('input[name="chat"]') : null; }

// Formularwerte (Spitzname) aus dem Fenster
export function koopName(el) {
  const form = el?.closest?.('form') || offen?.blatt.querySelector('form');
  return form ? String(new FormData(form).get('name') || '').trim() : '';
}

export function koopFensterAktualisieren(jetzt = Date.now()) {
  if (!offen) return;
  const d = offen.daten;
  const html = offen.art === 'menue' ? menueHtml(d, jetzt)
    : offen.art === 'info' ? infoHtml()
      : offen.art === 'aufgeben' ? aufgebenHtml(d)
        : offen.art === 'rangliste' ? ranglisteHtml(d)
          : offen.art === 'chat' ? chatHtml(d)
            : endeHtml(d);
  if (html === offen.html) return;
  offen.html = html; htmlAbgleichen(offen.blatt, html);
  if (offen.art === 'chat') { const l = offen.blatt.querySelector('.koop-chat-liste'); if (l) l.scrollTop = l.scrollHeight; }
}

function kopfHtml(titel, symbol = SYMBOLE.koop) {
  return `<div class="karte-kopf koop-kopf"><span class="koop-kopf-symbol">${symbol}</span><h2 class="karte-titel">${esc(titel)}</h2>
    <button class="schliessen" aria-label="${esc(T().schliessen)}">${SYMBOLE.schliessen}</button></div>`;
}
const knopf = (aktion, text, mehr = '', klasse = 'segen-knopf breit-knopf') =>
  `<button class="${klasse}" data-koop="${aktion}" ${mehr}>${esc(text)}</button>`;
const leiserKnopf = (aktion, text, mehr = '') => knopf(aktion, text, mehr, 'koop-leise');

function charakterChip(c, gewaehlt = null) {
  const a = mitarbeiterAussehen(c.id);
  const name = charakterFuer(c.id)?.name || c.id;
  const bild = a.portraet || `<span class="tcg-emoji">${a.bild}</span>`;
  const inhalt = `<span class="koop-chip-bild">${bild}</span><span class="koop-chip-name">${esc(name)}</span>
    <span class="koop-chip-level">${esc(TEXTE.welt.figurLevel(c.level))}</span>`;
  if (gewaehlt === null) return `<span class="koop-chip">${inhalt}</span>`;
  return `<button class="koop-chip${gewaehlt ? ' gewaehlt' : ''}" data-koop-charakter="${esc(c.id)}" aria-pressed="${gewaehlt}">${inhalt}</button>`;
}

// Auswahl der mitgebrachten Charaktere: d.wahl = [{ id, level }] (die man hat), d.auswahl = gewählte ids
function auswahlHtml(d) {
  const max = KOOP.charaktereJeSpieler;
  if (!d.wahl.length) return `<p class="koop-text leise">${esc(T().keineCharaktere)}</p>`;
  return `<p class="koop-label">${esc(T().charaktereLabel(max))} <span class="koop-zaehler">${esc(T().gewaehlt(d.auswahl.length, max))}</span></p>
    <div class="koop-chips">${d.wahl.map((c) => charakterChip(c, d.auswahl.includes(c.id))).join('')}</div>`;
}

// d = { status: 'laedt'|'fertig'|'fehler', partie (geprüft) | null, warten (ms), jetzt (Server-ms), empfangen (Gerät-ms),
//       wahl, auswahl, meldung, sendet }
function menueHtml(d, jetzt) {
  const t = T();
  const kopf = kopfHtml(t.titel);
  if (d.status === 'laedt' && !d.geladen) return `${kopf}<p class="koop-text">${esc(t.laedt)}</p>`;
  if (d.status === 'fehler' && !d.geladen) return `${kopf}<p class="koop-text">${esc(t.fehler)}</p>${knopf('nochmal', t.nochmal)}`;
  const p = d.partie;
  const aus = d.sendet ? 'disabled' : '';
  const meldung = d.meldung ? `<p class="koop-meldung">${esc(d.meldung)}</p>` : '';
  let inhalt;
  if (!p) {
    const rest = koopWartenRest(d.warten, d.jetzt + (jetzt - d.empfangen));
    if (rest > 0) {
      inhalt = `<p class="koop-text">${esc(t.intro)}</p><div class="koop-warten">${SYMBOLE.uhr}<b>${esc(t.warten(Math.ceil(rest / 60000)))}</b></div>
        <p class="koop-text leise">${esc(t.wartenText)}</p>`;
    } else {
      inhalt = `<p class="koop-text">${esc(t.intro)}</p>
        <form class="koop-form" data-koop-form>
          <label class="koop-label" for="koop-name">${esc(t.nameLabel)}</label>
          <input id="koop-name" name="name" type="text" maxlength="16" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="${esc(t.namePlatzhalter)}">
        </form>
        ${auswahlHtml(d)}${meldung}${knopf('einladen', d.sendet ? t.sendet : t.einladen, aus)}`;
    }
  } else if (p.status === 'eingeladen' && p.ich === 'a') {
    inhalt = `<h3 class="koop-gross">${esc(t.wartetAuf(p.partner))}</h3><p class="koop-text">${esc(t.wartetText)}</p>
      ${meldung}${leiserKnopf('aufgeben', t.zurueckziehen, aus)}`;
  } else if (p.status === 'eingeladen') {
    const mit = p.charakterePartner.length ? `<div class="koop-chips">${p.charakterePartner.map((c) => charakterChip(c)).join('')}</div>`
      : `<p class="koop-text leise">${esc(t.nichts)}</p>`;
    inhalt = `<h3 class="koop-gross">${esc(t.einladung(p.partner))}</h3><p class="koop-text">${esc(t.einladungText)}</p>
      <p class="koop-label">${esc(t.bringtMit(p.partner))}</p>${mit}
      ${auswahlHtml(d)}${meldung}
      <div class="koop-zwei">${knopf('annehmen', d.sendet ? t.sendet : t.annehmen, aus)}${leiserKnopf('aufgeben', t.ablehnen, aus)}</div>`;
  } else if (p.status === 'laufend') {
    const bauen = p.bauPartner.some((b, i) => b && !p.bauIch[i] && p.stufen[i] === 0);
    inhalt = `<h3 class="koop-gross">${esc(t.laeuft(p.partner))}</h3>${zielHtml(p)}
      ${bauen ? `<p class="koop-meldung">${esc(t.partnerWillBauen(p.partner))}</p>` : ''}
      ${d.chatNeu ? `<p class="koop-meldung">${esc(t.chatNeuMenue(p.partner))}</p>` : ''}${meldung}${knopf('kirche', t.zurKirche)}`;
  } else if (p.status === 'gewonnen') {
    inhalt = `<div class="koop-sieg">${SYMBOLE.rangliste}</div><h3 class="koop-gross">${esc(t.gewonnen)}</h3>
      <p class="koop-text">${esc(t.gewonnenText(p.partner))}</p>${zeitHtml(p)}<p class="koop-text"><b>${esc(t.belohnung(KOOP.belohnung.segen))}</b></p>
      ${meldung}${p.belohnt ? knopf('ok', t.ok) : knopf('abholen', d.sendet ? t.sendet : t.abholen, aus)}`;
  } else {
    const text = p.status === 'aufgegeben' ? t.aufgegebenPartner(p.partner)
      : p.status === 'abgelehnt' ? t.abgelehnt(p.partner) : t.zurueckgezogen(p.partner);
    inhalt = `<h3 class="koop-gross">${esc(text)}</h3>${knopf('gesehen', t.ok)}`;
  }
  return `${kopf}<div class="koop-inhalt">${inhalt}</div>`; // Rangliste ab 0.89.1 als Tab in der normalen Rangliste
}

// Laufzeit (ab 0.96.0): beim Sieg „Eure Zeit: …“
function zeitHtml(p) {
  return p.gestartet && p.ende ? `<p class="koop-text koop-zeit"><b>${esc(T().gewonnenZeit(stoppuhr(koopLaufzeit(p, Date.now()))))}</b></p>` : '';
}

function zielHtml(p) {
  const stufe = p.stufen[KOOP.zielPlatz - 1] || 0;
  return `<div class="koop-ziel-zeile"><span>${esc(T().ziel(stufe, KOOP.zielStufe))}</span>${p.gestartet ? `<span>${esc(T().uhr(stoppuhr(koopLaufzeit(p, Date.now()))))}</span>` : ''}
    <span class="koop-balken"><i style="width:${prozent(koopZielAnteil(p), 1)}%"></i></span></div>`;
}

// Koop-Rangliste. Ab 0.89.1 auch als Tab „Koop“ in der normalen Rangliste (js/ansicht/karten/rangliste.js).
// Ab 0.96.0 Bestzeiten (Wunsch Lukas): Team „A & B“ + schnellste Zeit auf Karte 2, eigenes Team hervorgehoben
// ab 0.97.0: d = { art: 'woche' | 'bestzeit', woche: { status, liste, bis }, bestzeit: { status, liste } } – Unter-Reiter
// „Diese Woche | Bestzeit“; alte Form { status, liste } = nur Bestzeit
export function koopListeHtml(d) {
  if (!d?.art) return zeitenListeHtml(d, T().bestzeitLeer);
  const t = T();
  const reiter = `<div class="koop-listen" role="tablist">${['woche', 'bestzeit'].map((a) => `<button class="koop-listen-knopf${a === d.art ? ' aktiv' : ''}"
    role="tab" aria-selected="${a === d.art}" data-koop-liste="${a}">${esc(t.listen[a])}</button>`).join('')}</div>`;
  if (d.art === 'bestzeit') return reiter + zeitenListeHtml(d.bestzeit, t.bestzeitLeer);
  const w = d.woche;
  const jetzt = Date.now(); // ab 0.97.1: Ende steht immer da (auch beim Laden/ohne Verbindung)
  const rest = Math.max(0, (w?.bis || koopWochenEnde(jetzt)) - jetzt);
  const endet = rest > 0 ? `<p class="koop-woche-ende">${esc(t.wocheEndet(Math.floor(rest / 864e5), Math.floor(rest % 864e5 / 36e5), Math.floor(rest % 36e5 / 6e4)))}</p>` : '';
  return reiter + endet + zeitenListeHtml(w, t.wocheLeer) + wochenBelohnungHtml();
}

function zeitenListeHtml(d, leer) {
  const R = TEXTE.rangliste, t = T();
  if (!d || d.status === 'laedt') return `<p class="rangliste-hinweis">${esc(R.laedt)}</p>`;
  if (d.status === 'fehler') return `<p class="rangliste-hinweis">${esc(R.fehler)}</p>`;
  if (!d.liste.length) return `<p class="rangliste-hinweis">${esc(leer)}</p>`;
  return `<div class="rangliste-kopf"><span>${esc(R.name)}</span><span>${esc(t.zeit)}</span></div>
    <ol class="rangliste-liste">${d.liste.map((e) => `<li class="zeile rang-zeile${e.ich ? ' ich' : ''}${e.platz <= 3 ? ' oben' + e.platz : ''}">
      <span class="rang-platz">${esc(R.platz(e.platz))}</span>
      <div class="z-text"><b>${esc(t.team(e.team[0], e.team[1]))}</b></div>
      <span class="sz-wert">${esc(stoppuhr(e.ms))}</span></li>`).join('')}</ol>`;
}

// Belohnungen der Woche (KOOP.wochenBelohnungen), ab 0.97.0 im Stil von Saison-Belohnungen (Wunsch Lukas „genretypisch“):
// Platz 1–3 als Zeilen mit Medaille und Bild-Kacheln (×Anzahl), Platz 4–10 als kompaktes Raster mit Segen
const MEDAILLE = ['gold', 'silber', 'bronze'];
function kachel(bildHtml, zahlText, klasse = '') {
  return `<span class="kw-kachel ${klasse}"><span class="kw-kachel-bild">${bildHtml}</span><b class="kw-zahl">${esc(zahlText)}</b></span>`;
}
function wochenBelohnungHtml() {
  const t = T();
  const oben = KOOP.wochenBelohnungen.filter((b) => b.bis <= 3).map((b, i) => {
    const kacheln = [
      b.silber ? kachel(bild(ASSETS.truhen('silber'), ''), t.wocheMal(b.silber), 'kw-truhe') : '',
      b.episch ? kachel(`${bild(ASSETS.karte('charakter', 'episch'), '')}<i class="kw-frage">?</i>`, t.wocheMal(b.episch), 'kw-episch') : '',
      kachel(SYMBOLE.segen, zahl(b.segen), 'kw-segen'),
    ].join('');
    return `<li class="kw-zeile kw-${MEDAILLE[i]}"><span class="kw-medaille">${bild(ASSETS.erfolge.medaille(MEDAILLE[i]), esc(String(i + 1)))}<b>${i + 1}</b></span>
      <span class="kw-kacheln">${kacheln}</span></li>`;
  }).join('');
  const rest = KOOP.wochenBelohnungen.filter((b) => b.bis > 3)
    .map((b) => `<li><b>${esc(t.wocheRang(b.bis))}</b><span>${SYMBOLE.segen}${esc(zahl(b.segen))}</span></li>`).join('');
  return `<div class="koop-woche-preise"><h3>${esc(t.wocheBelohnungTitel)}</h3><ol class="kw-oben">${oben}</ol>
    <ol class="kw-rest">${rest}</ol><p>${esc(t.wocheBelohnungHinweis)}</p><p class="kw-legende">${esc(t.wocheLegende)}</p></div>`;
}

// Rangliste-Fenster in der Koop-Kirche (Knopf in der Leiste)
function ranglisteHtml(d) {
  return `${kopfHtml(T().rangliste, SYMBOLE.rangliste)}${koopListeHtml(d)}`;
}

function infoHtml() {
  const t = T();
  return `${kopfHtml(t.infoTitel)}<ul class="koop-punkte">${t.infoPunkte(KOOP.zielStufe, KOOP.belohnung.segen).map((x) => `<li>${esc(x)}</li>`).join('')}</ul>
    ${knopf('schliessen', t.ok)}`;
}

function aufgebenHtml(d) {
  const t = T();
  return `${kopfHtml(t.aufgebenFrage)}<p class="koop-text">${esc(t.aufgebenText(d.partner))}</p>
    <div class="koop-zwei">${knopf('schliessen', t.aufgebenNein)}${leiserKnopf('aufgebenJa', t.aufgebenJa, d.sendet ? 'disabled' : '')}</div>`;
}

// Ende in der Koop-Kirche: d = { titel, text, knopf }
function endeHtml(d) {
  return `${kopfHtml(d.titel)}<p class="koop-text">${esc(d.text)}</p>${knopf('zurueckSpiel', d.knopf)}`;
}

// ---------- Koop-Chat (ab 0.91.0, Wunsch Lukas) ----------
// Online-Zeile: da = true (Partner gerade in der Koop-Kirche) | false | null (keine Live-Verbindung → unbekannt)
function onlineHtml(name, da) {
  const t = T();
  if (da === null) return '';
  return `<p class="koop-online${da ? ' da' : ''}"><i></i>${esc(da ? t.partnerDa(name) : t.partnerWeg(name))}</p>`;
}

// d = { partner, da, status: 'laedt'|'fertig'|'fehler', nachrichten: [{ id, ich, text }], unterwegs: [text], meldung, sendet }
function chatHtml(d) {
  const t = T();
  const liste = d.status === 'laedt' && !d.nachrichten.length ? `<p class="koop-chat-leer">${esc(t.laedt)}</p>`
    : d.status === 'fehler' && !d.nachrichten.length ? `<p class="koop-chat-leer">${esc(t.fehler)}</p>`
      : !d.nachrichten.length && !d.unterwegs.length ? `<p class="koop-chat-leer">${esc(t.chatLeer(d.partner))}</p>`
        : d.nachrichten.map((n) => `<p class="koop-chat-nachricht${n.ich ? ' ich' : ''}">${esc(n.text)}</p>`).join('')
          + d.unterwegs.map((x) => `<p class="koop-chat-nachricht ich unterwegs">${esc(x)}</p>`).join('');
  const schnell = t.chatSchnell.map((x, i) => `<button class="koop-chat-schnell" data-koop="senden" data-wert="${i}">${esc(x)}</button>`).join('');
  return `${kopfHtml(t.chatTitel(d.partner), SYMBOLE.feedback)}${onlineHtml(d.partner, d.da)}
    <div class="koop-chat-liste">${liste}</div>
    <div class="koop-chat-schnellzeile">${schnell}</div>
    <form class="koop-chat-form" data-koop-absenden="senden">
      <input name="chat" type="text" maxlength="${KOOP.chatMaxZeichen}" autocomplete="off" enterkeyhint="send" placeholder="${esc(t.chatPlatzhalter)}" aria-label="${esc(t.chatPlatzhalter)}">
      <button type="submit" class="segen-knopf koop-chat-senden">${esc(t.chatSenden)}</button>
    </form>${d.meldung ? `<p class="koop-meldung">${esc(d.meldung)}</p>` : ''}`;
}

// Sprechblase oben: neue Nachricht des Partners, solange das Chat-Fenster zu ist (Tippen öffnet den Chat)
let blase = null;
export function koopBlaseZeigen(name, text, beiTippen) {
  blase?.remove();
  const b = document.createElement('button');
  b.className = 'koop-blase';
  b.innerHTML = `<b>${esc(name)}</b><span>${esc(text)}</span>`;
  b.addEventListener('click', () => { b.remove(); beiTippen(); });
  document.body.appendChild(b);
  blase = b;
  setTimeout(() => { if (blase === b) { b.remove(); blase = null; } }, KOOP.chatBlaseSek * 1000);
}
export function koopBlaseWeg() { blase?.remove(); blase = null; }

// ---------- Koop-Kirche: Kopf, Leiste, Ziel ----------
export function koopRahmenBauen(kopf, leiste, aktionen) {
  const t = T();
  kopf.innerHTML = `
    <button class="event-zurueck" data-kopf="zurueck"><span class="ez-pfeil">${SYMBOLE.zurueck}</span><span class="ez-text">${esc(t.zurueckSpiel)}</span></button>
    <button class="waehrung spenden koop-konto" aria-label="${esc(t.konto)}">
      <span class="w-symbol">${SYMBOLE.spenden}</span>
      <div class="w-text"><span class="w-wert" data-wert="konto">0</span><span class="w-name"><i class="koop-da" hidden></i><span class="koop-mit"></span><span class="w-pro-sek"></span></span></div>
    </button>`;
  kopf.querySelector('[data-kopf="zurueck"]').addEventListener('click', aktionen.zurueck);
  const knoepfe = [['info', EVENT_SYMBOLE.info, aktionen.infoOeffnen], ['chat', SYMBOLE.feedback, aktionen.chatOeffnen],
    ['rangliste', SYMBOLE.rangliste, aktionen.ranglisteOeffnen], ['aufgeben', SYMBOLE.schliessen, aktionen.aufgebenOeffnen]];
  leiste.innerHTML = knoepfe.map(([k, sym]) => `<button class="leiste-knopf haupt" data-leiste="${k}"><span>${sym}</span><small>${esc(t.leiste[k])}</small>${k === 'chat' ? '<i class="koop-punkt koop-chat-punkt" hidden></i>' : ''}</button>`).join('');
  leiste.addEventListener('click', (e) => {
    const k = e.target.closest('[data-leiste]');
    knoepfe.find((x) => x[0] === k?.dataset.leiste)?.[2]();
  });
  const ziel = document.createElement('div');
  ziel.className = 'koop-ziel';
  ziel.innerHTML = `<span class="koop-ziel-text"></span><span class="koop-balken"><i></i></span><span class="koop-uhr" hidden></span><span class="koop-offline" hidden>${esc(t.offline)}</span>`;
  document.body.appendChild(ziel);
  return {
    konto: kopf.querySelector('[data-wert="konto"]'), proSek: kopf.querySelector('.w-pro-sek'), mit: kopf.querySelector('.koop-mit'),
    da: kopf.querySelector('.koop-da'), chatPunkt: leiste.querySelector('.koop-chat-punkt'), chatKnopf: leiste.querySelector('[data-leiste="chat"]'),
    zielText: ziel.querySelector('.koop-ziel-text'), zielBalken: ziel.querySelector('.koop-balken i'), offline: ziel.querySelector('.koop-offline'),
    uhr: ziel.querySelector('.koop-uhr'), // ab 0.96.0
  };
}

// live = { da: true|false|null (Partner online, null = unbekannt), chatNeu: boolean } (ab 0.91.0)
export function koopRahmenAktualisieren(r, partie, spenden, offline, live = { da: null, chatNeu: false }) {
  const t = T();
  schalten(r.da, 'hidden', live.da === null);
  r.da.classList.toggle('an', live.da === true);
  const daText = live.da === null ? '' : live.da ? t.partnerDa(partie.partner) : t.partnerWeg(partie.partner);
  if (r.da.title !== daText) { r.da.title = daText; r.da.setAttribute('aria-label', daText); }
  schalten(r.chatPunkt, 'hidden', !live.chatNeu);
  const chatText = live.chatNeu ? t.chatNeuKnopf : t.leiste.chat;
  if (r.chatKnopf.getAttribute('aria-label') !== chatText) r.chatKnopf.setAttribute('aria-label', chatText);
  setzen(r.konto, zahl(spenden));
  setzen(r.proSek, partie.rate > 0 ? ' ' + TEXTE.proSekunde(zahl(partie.rate)) : '');
  setzen(r.mit, t.mit(partie.partner));
  setzen(r.zielText, t.zielKurz(KOOP.zielPlatz, KOOP.zielStufe));
  const breite = prozent(koopZielAnteil(partie), 1) + '%';
  if (r.zielBalken.style.width !== breite) r.zielBalken.style.width = breite;
  schalten(r.offline, 'hidden', !offline);
  // ab 0.96.0: Laufzeit seit dem Annehmen (Bestzeiten-Rangliste)
  schalten(r.uhr, 'hidden', !partie.gestartet);
  if (partie.gestartet) setzen(r.uhr, t.uhr(stoppuhr(koopLaufzeit(partie, Date.now()))));
}

// Bau-Knöpfe nach dem gemeinsamen Bau-Stand beschriften (nach weltAktualisieren, jedes Bild):
// ich habe getippt → „Warte …“ (grau), Partner hat getippt → „<Name> wartet!“ (leuchtet), beide → „Bauen!“
export function koopBauKnoepfe(ansichten, ministries, partie, spenden, beschaeftigt) {
  const t = T();
  ministries.forEach((m, i) => {
    const a = ansichten.get(m.id);
    if (!a) return;
    const stand = koopBauStand(partie, i);
    if (stand === 'gebaut') return;
    const oben = stand === 'ich' ? t.bauenIch : stand === 'partner' ? t.bauenPartner(partie.partner) : stand === 'beide' ? t.bauenBeide : TEXTE.welt.bauen;
    setzen(a.bauen.oben, oben);
    const zu = beschaeftigt || stand === 'ich' || (stand === 'beide' && spenden < m.freischaltKosten) || (stand === 'offen' && spenden < m.freischaltKosten);
    schalten(a.bauen, 'disabled', zu);
    a.bauen.classList.toggle('koop-partner', stand === 'partner' || stand === 'beide');
  });
}
