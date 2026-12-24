// ANSICHT: Weihnachtsaktion „Die Heilige Nacht“ (ab 1.24.0, Wunsch Lukas 24.12.2026). Logik: js/logik/heiligenacht.js.
// Ein Fenster mit sechs Seiten: krippe (Szene, Weg der Weisen, Geschenke), geschenk (Paket antippen), auftritt (wer da ist),
// ritt (Minispiel, js/ansicht/karten/sternritt.js), rast (Ritt nicht geschafft), gruss (Weihnachtskarte). Bilder sind fertig gerendert (werkzeuge/heiligenacht/), bewegt wird nur per CSS.
// Keine eigenen Texte (TEXTE.heiligenacht), Farben (design/elemente-17s-heiligenacht.css) oder Spielwerte.
import { TEXTE } from '../../inhalte/texte.js';
import { STERNRITT } from '../../inhalte/sternritt.js';
import { HEILIGENACHT } from '../../inhalte/heiligenacht.js';
import { SYMBOLE } from '../../../design/aussehen.js';
import { ASSETS, bild } from '../../../design/assets.js';
import { HEILIGENACHT_SZENE } from '../../../design/heiligenacht.js';
import {
  FIGUREN_ALLE, figurenDa, geschenkeStand, weiseStand, heiligenachtStand, heiligenachtRestMs, krippeKomplett,
} from '../../logik/heiligenacht.js';
import { zahl, esc } from '../format.js';
import { fenster, kartenAktualisieren } from './fenster.js';
import { sternrittHtml } from './sternritt.js';

const A = ASSETS.heiligenacht;
const lage = ([l, o, b, h]) => `left:${l}%;top:${o}%;width:${b}%;height:${h}%`;

export function heiligenachtOeffnen(ebene, zustand, aktionen, daten) {
  fenster(ebene, 'heiligenacht', daten, '', aktionen);
  kartenAktualisieren(zustand);
}

// Knopf auf der Startseite (rechts unter Pass und Event), mit Zahl, wenn etwas wartet
export function heiligenachtKnopfBauen(beiTippen) {
  const k = document.createElement('button');
  k.className = 'heiligenacht-knopf';
  k.hidden = true;
  k.innerHTML = `<span class="hn-knopf-bild">${bild(A('knopf'), '')}</span><span class="hn-knopf-zahl" hidden></span>`;
  k.setAttribute('aria-label', TEXTE.heiligenacht.titel);
  k.addEventListener('click', beiTippen);
  document.body.appendChild(k);
  return k;
}
export function heiligenachtKnopfZeigen(k, sichtbar, offen) {
  if (k.hidden === sichtbar) k.hidden = !sichtbar;
  const z = k.lastElementChild, text = String(offen);
  if (z.hidden !== !offen) z.hidden = !offen;
  if (offen && z.textContent !== text) z.textContent = text;
}

// Streuung hier ausgerechnet: CSS mod() gibt es erst ab iOS 15.4
const schnee = (n) => `<span class="hn-schnee" aria-hidden="true">${Array.from({ length: n }, (_, i) => `<i style="--l:${(i * 37) % 100}%;--o:${(i * 29) % 90}%;--g:${4 + (i % 3) * 2}px;--d:${7 + (i * 5) % 6}s;--w:${(i * -1.3).toFixed(1)}s"></i>`).join('')}</span>`;

function szeneHtml(zustand, neu) {
  const da = new Set(figurenDa(zustand));
  const figuren = Object.entries(HEILIGENACHT_SZENE.ebenen).filter(([n]) => da.has(n)).map(([n, l]) => {
    const i = neu.indexOf(n);
    return `<span class="hn-figur f-${n}${i >= 0 ? ' neu' : ''}" style="${lage(l)};--i:${Math.max(0, i)}">${bild(A('figur-' + n), '')}</span>`;
  }).join('');
  return `<div class="hn-szene" role="img" aria-label="${esc(TEXTE.heiligenacht.bild)}">
    <div class="hn-bild">${bild(A('hintergrund'), '', 'hn-grund')}
      <span class="hn-stern" style="${lage(HEILIGENACHT_SZENE.stern)}">${bild(A('stern'), '')}</span>${figuren}</div>
    ${schnee(12)}</div>`;
}

const wertungHtml = (n) => `<span class="hn-wertung" aria-label="${n}/3">${[1, 2, 3].map((i) => `<i class="${i <= n ? 'an' : ''}"></i>`).join('')}</span>`;

// Weg der Weisen: drei Etappen, dazwischen je ein Punkt pro Quest-Truhe
function wegHtml(zustand) {
  const T = TEXTE.heiligenacht;
  const truhen = heiligenachtStand(zustand).truhen, weise = weiseStand(zustand);
  const bereit = weise.find((w) => w.zustand === 'bereit'), naechster = weise.find((w) => w.zustand === 'unterwegs');
  let vorher = 0;
  const pfad = weise.map((w, i) => {
    const punkte = Array.from({ length: w.truhen - vorher }, (_, k) => `<i class="hn-punkt${vorher + k < truhen ? ' an' : ''}"></i>`).join('');
    vorher = w.truhen;
    return `${punkte}<button class="hn-weiser ${w.zustand}" data-hn-weiser="${w.id}" aria-label="${esc(T.weiser[w.id])}"${w.zustand === 'unterwegs' ? ' disabled' : ''}>
      <span class="hn-weiser-bild">${bild(A(w.id + '-klein'), '')}</span>${w.zustand === 'da' ? wertungHtml(w.wertung) : `<small>${esc(T.etappe(i + 1))}</small>`}</button>`;
  }).join('');
  return `<section class="hn-weg"><div class="hn-weg-kopf"><b>${esc(T.weg)}</b></div>
    <div class="hn-pfad">${pfad}</div>
    <p>${esc(bereit ? T.wegDa : naechster ? T.wegText(naechster.fehlen) : T.wegFertig)}</p>
    ${bereit ? `<button class="segen-knopf hn-breit" data-hn-weiser="${bereit.id}">${esc(T.losreiten)}</button>` : ''}</section>`;
}

function geschenkeHtml(zustand) {
  const T = TEXTE.heiligenacht;
  return `<div class="hn-geschenke">${geschenkeStand(zustand).map((g) => {
    const unten = g.zustand === 'bereit' ? T.auspacken : g.zustand === 'ausgepackt' ? T.offen : g.tage <= 1 ? T.morgen : T.uebermorgen;
    return `<button class="hn-geschenk ${g.zustand}" data-hn-geschenk="${g.id}"${g.zustand === 'bereit' ? '' : ' disabled'}>
      <b>${esc(T.tag(g.tag))}</b><span class="hn-paket-klein">${bild(A(`paket-${g.paket}-klein`), '')}</span><small>${esc(unten)}</small></button>`;
  }).join('')}</div>`;
}

function krippeHtml(zustand, daten) {
  const T = TEXTE.heiligenacht;
  const da = figurenDa(zustand).length, komplett = krippeKomplett(zustand);
  return `${szeneHtml(zustand, daten.neu || [])}
    <div class="hn-unten"><div class="hn-stand"><b>${esc(komplett ? T.komplett : T.figuren(da, FIGUREN_ALLE))}</b><span>${esc(T.rest(heiligenachtRestMs()))}</span></div>
      ${geschenkeHtml(zustand)}${wegHtml(zustand)}
      <p class="hn-preis">${esc(komplett ? T.hintergrundDa : T.hintergrund)}</p>
      ${da > 0 ? `<button class="segen-knopf hn-breit" data-hn-gruss>${SYMBOLE.teilen} ${esc(T.gruss)}</button>` : ''}</div>`;
}

function geschenkHtml(daten) {
  const T = TEXTE.heiligenacht;
  const g = HEILIGENACHT.geschenke.find((x) => x.id === daten.id);
  const n = daten.tipps;
  // zwei gleiche Animationen im Wechsel (a/b), damit sie bei jedem Tippen neu startet
  return `<button class="hn-buehne tipp-${Math.min(n, HEILIGENACHT.tippsBisOffen)} ${n % 2 ? 'a' : 'b'}${daten.offen ? ' springt' : ''}" data-hn-tippen aria-label="${esc(T.tippen)}">
      ${schnee(10)}<span class="hn-schein"></span>
      <span class="hn-paket"><span class="hn-teil unten">${bild(A(`paket-${g.paket}-unten`), '')}</span><span class="hn-licht"></span><span class="hn-teil deckel">${bild(A(`paket-${g.paket}-deckel`), '')}</span></span>
      <span class="hn-ansage"><b>${esc(T.geschenkTitel[g.id])}</b><small>${esc(n === 0 ? T.tippen : T.tippenNochmal[Math.min(n, T.tippenNochmal.length) - 1])}</small></span></button>`;
}

const lohnHtml = (r) => {
  const teile = [r.segen > 0 ? `<span>${SYMBOLE.segen} +${zahl(r.segen)}</span>` : '', r.spenden > 0 ? `<span>${SYMBOLE.spenden} +${zahl(r.spenden)}</span>` : ''].join('');
  return teile ? `<span class="hn-lohn">${teile}</span>` : '';
};
const konfettiHtml = () => `<span class="hn-konfetti" aria-hidden="true">${Array.from({ length: 18 }, (_, i) => `<i style="--w:${i * 137.5}deg;--weit:${120 + (i % 4) * 26}px"></i>`).join('')}</span>`;

function auftrittHtml(daten) {
  const T = TEXTE.heiligenacht, r = daten.ergebnis;
  const g = HEILIGENACHT.geschenke.find((x) => x.id === daten.id);
  // Ritt: beim ersten Mal kommt der Weise an, danach zählt nur die Wertung
  const t = g || r.neu ? T.auftritt[daten.id] : { titel: T.ritt.geschafft, text: T.ritt.geschafftText[r.wertung - 1] };
  const ritt = g ? '' : `<span class="hn-ritt-stand">${wertungHtml(r.wertung)}<small>${esc(T.ritt.sterne(r.sterne, r.alle))}</small></span>`;
  return `<div class="hn-buehne auftritt">${schnee(10)}<span class="hn-schein"></span>${konfettiHtml()}
      <span class="hn-auftritt${g ? '' : ' einzeln'}">${bild(A('auftritt-' + (g?.auftritt || daten.id)), '')}</span>${ritt}
      <span class="hn-ansage"><b>${esc(t.titel)}</b><small>${esc(t.text)}</small></span>
      ${lohnHtml(r)}
      <button class="segen-knopf hn-breit" data-hn-weiter>${esc(r.figuren.length ? T.weiter : T.ritt.zurueck)}</button>
      ${g || r.neu ? '' : `<button class="hn-zurueck" data-hn-weiser="${daten.id}">${esc(T.ritt.nochmal)}</button>`}</div>`;
}

// Leben aufgebraucht: freundlich, mit einem Leben mehr beim nächsten Versuch
function rastHtml(daten) {
  const T = TEXTE.heiligenacht.ritt;
  return `<div class="hn-buehne rast">${schnee(10)}
      <span class="hn-auftritt einzeln">${bild(A('ritt-zelt'), '')}</span>
      <span class="hn-ansage"><b>${esc(T.rast)}</b><small>${esc(daten.versuche <= STERNRITT.trostLeben ? T.rastText : T.rastTextVoll)}</small></span>
      <button class="segen-knopf hn-breit" data-hn-weiser="${daten.id}">${esc(T.nochmal)}</button>
      <button class="hn-zurueck" data-hn-weiter>${esc(T.zurueck)}</button></div>`;
}

function grussHtml(daten) {
  const T = TEXTE.heiligenacht;
  const flaeche = `<div class="hn-karte${daten.datei ? '' : ' leer'}"><canvas width="${HEILIGENACHT_SZENE.breite}" height="${HEILIGENACHT_SZENE.hoehe}" role="img" aria-label="${esc(T.grussTitel)}"></canvas>
    <span>${esc(daten.datei ? '' : daten.fehler ? T.grussFehler : T.grussLaedt)}</span></div>`;
  return `<div class="hn-unten hn-gruss"><h3>${esc(T.grussTitel)}</h3><p>${esc(T.grussText)}</p>${flaeche}
    <button class="segen-knopf hn-breit" data-hn-senden${daten.datei ? '' : ' disabled'}>${SYMBOLE.teilen} ${esc(T.grussSenden)}</button>
    <button class="hn-zurueck" data-hn-weiter>${esc(T.grussZurueck)}</button></div>`;
}

export function heiligenachtHtml(zustand, daten) {
  const T = TEXTE.heiligenacht;
  const seite = daten.phase === 'geschenk' ? geschenkHtml(daten) : daten.phase === 'auftritt' ? auftrittHtml(daten)
    : daten.phase === 'ritt' ? sternrittHtml(daten) : daten.phase === 'rast' ? rastHtml(daten)
    : daten.phase === 'gruss' ? grussHtml(daten) : krippeHtml(zustand, daten);
  return `<header class="hn-kopf"><h2>${daten.phase === 'ritt' ? '' : esc(T.titel)}</h2><button class="schliessen" aria-label="${esc(T.schliessen)}">${SYMBOLE.schliessen}</button></header>
    <div class="hn-seite s-${daten.phase}" data-seite="${daten.phase}">${seite}</div>`;
}

export const grussLeinwand = () => document.querySelector('.hn-karte canvas');

// Klicks im Fenster (aus fenster.js). Rückgabe: true = erledigt
export function heiligenachtKlick(e, aktionen) {
  const treffer = (s) => e.target.closest(s);
  const g = treffer('[data-hn-geschenk]'), w = treffer('[data-hn-weiser]');
  if (g) { if (!g.disabled) aktionen.heiligenachtGeschenk(g.dataset.hnGeschenk); return true; }
  if (w) { if (!w.disabled) aktionen.heiligenachtWeiser(w.dataset.hnWeiser); return true; }
  if (treffer('[data-hn-tippen]')) { aktionen.heiligenachtTippen(); return true; }
  if (treffer('[data-hn-weiter]')) { aktionen.heiligenachtWeiter(); return true; }
  if (treffer('[data-hn-gruss]')) { aktionen.heiligenachtGruss(); return true; }
  if (treffer('[data-hn-senden]')) { aktionen.heiligenachtSenden(); return true; }
  return false;
}
