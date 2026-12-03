// ANSICHT: Shop: Kollekten-Korb, Karten-Shop, Truhen und Bestätigungsfenster vor dem Kauf.
// Keine eigenen Texte, Farben oder Spielwerte.
import { TEXTE } from '../../inhalte/texte.js';
import { MINISTRIES } from '../../inhalte/ministries/index.js';
import { ALLE_CHARAKTERE, charakterFuer } from '../../inhalte/mitarbeiter/index.js';
import { mitarbeiterAussehen, SYMBOLE, truheBild, shopAussehen, KARTEN_STAPEL, SHOP_CHANCE_MAX } from '../../../design/aussehen.js';
import { KOLLEKTEN_KORB } from '../../inhalte/truhen.js';
import { kannTruheKaufen, korbBereit, korbWartezeit, shopTruhen, epischGarantieIn, truheFuer, truhenVerteilung } from '../../logik/truhen.js';
import { kartenshopAngebot, kartenshopRestSek, kartenshopRerollPreis } from '../../logik/kartenshop.js';
import { KARTENSHOP } from '../../inhalte/kartenshop.js';
import { sammelbareKarten } from '../../logik/karten.js';
import { zahl, esc, dauer as zeitText } from '../format.js';
import { htmlAbgleichen } from '../abgleich.js';
import { fenster, kartenAktualisieren } from './fenster.js';
import { charakterMini, ministryMini } from './minikarten.js';
import { Z } from './zustand.js';

export function shopOeffnen(ebene, zustand, aktionen) {
  fenster(ebene, 'shop', null, '', aktionen);
  kartenAktualisieren(zustand);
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

export function truheFrageOeffnen(id, aktionen) {
  const t = truheFuer(id);
  if (!t || !Z.letzterZustand) return;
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
  truheFrageAktualisieren(Z.letzterZustand);
}

export function truheFrageSchliessen() {
  if (!truheFrage) return;
  truheFrage.el.remove();
  truheFrage = null;
}

export function truheFrageAktualisieren(zustand) {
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

export function shopHtml(zustand) {
  const T = TEXTE.shop;
  return `
    <div class="shop-kopf"><h2 class="shop-titel">${esc(T.titel)}</h2>
      <span class="shop-konto" aria-label="${esc(T.kontoSegen)}">${SYMBOLE.segen}<b>${zahl(zustand.dauerhaft.segen)}</b></span>
      <button class="schliessen" aria-label="${esc(T.schliessen)}">${SYMBOLE.schliessen}</button></div>
    ${korbHtml(zustand)}
    ${kartenshopHtml(zustand)}
    ${shopTruhen().map((t) => truheHtml(zustand, t)).join('')}`; // ab 0.24.0 mit Event-Truhe
}
