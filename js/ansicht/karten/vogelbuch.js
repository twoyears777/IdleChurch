// ANSICHT: Vogelkunde-Buch (ab 0.63.0, Wunsch Lukas). Öffnet sich statt der Stufenliste, wenn man den Erfolg
// „Entdeckte Vogelarten“ antippt: Einband → Inhalt (alle Arten, fehlende als graue Silhouette) → je Art ein Steckbrief
// → Belohnungen (Stufen des Erfolgs). Blättern mit Pfeilen, Wischen oder über das Inhaltsverzeichnis.
// Ab 0.64.0 (Wunsch Lukas) auch das Buch eines anderen Spielers aus dem Profil (Z.buchFremd = { name, voegel, voegelDatum }):
// nur anschauen, ohne Belohnungsseite.
// Keine eigenen Texte (TEXTE.vogelbuch, TEXTE.voegel), Farben (design/elemente-19-vogelbuch.css) oder Spielwerte.
import { TEXTE } from '../../inhalte/texte.js';
import { VOEGEL } from '../../inhalte/voegel.js';
import { ASSETS, bild } from '../../../design/assets.js';
import { SYMBOLE } from '../../../design/aussehen.js';
import { VOGELBUCH } from '../../../design/voegel.js';
import {
  buchReihenfolge, vogelKapitel, vogelSeltenheit, istEntdeckt, entdecktAm, entdeckteVoegel, istEventVogel, VOGEL_ANZAHL,
} from '../../logik/voegel.js';
import { erfolgStand, erfolgFuer } from '../../logik/erfolge.js';
import { erfolgStufenHtml } from './erfolge.js';
import { zurueckKnopf } from './hilfen.js';
import { esc, prozent } from '../format.js';
import { Z } from './zustand.js';
import { spielen } from '../../system/klang.js';

const ARTEN = () => buchReihenfolge(VOEGEL.arten);
// Seiten: 0 Einband, 1 Inhalt, 2 … 1+n Steckbriefe, letzte = Belohnungen (nur im eigenen Buch)
const seitenAnzahl = () => ARTEN().length + (Z.buchFremd ? 2 : 3);
// Wessen Vögel? Eigenes Buch: der eigene Spielstand; fremdes Buch: nur die geprüften Profil-Daten
const stand = (zustand) => Z.buchFremd || zustand.dauerhaft;

function seiteAus(n) {
  return Math.max(0, Math.min(seitenAnzahl() - 1, Math.round(Number(n) || 0)));
}

// Blättern (richtung ±1) oder zu einer Seite springen; danach neu zeichnen und die Seite „umblättern“ lassen
export function buchGehe(ziel, neuZeichnen) {
  const alt = seiteAus(Z.buchSeite);
  const neu = seiteAus(ziel);
  if (neu === alt) return;
  Z.buchSeite = neu;
  spielen('blaettern');
  neuZeichnen();
  const blatt = document.querySelector('.vogelbuch .vb-blatt');
  if (blatt) blatt.scrollTop = 0; // neue Seite beginnt oben
  if (!blatt || globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;
  blatt.classList.remove('vb-vor', 'vb-zurueck');
  void blatt.offsetWidth; // Animation neu starten
  blatt.classList.add(neu > alt ? 'vb-vor' : 'vb-zurueck');
}

export function buchKlick(e, neuZeichnen) {
  const b = e.target.closest('[data-buch-blaettern]');
  if (b) { buchGehe(seiteAus(Z.buchSeite) + Number(b.dataset.buchBlaettern), neuZeichnen); return true; }
  const s = e.target.closest('[data-buch-seite]');
  if (s) { buchGehe(Number(s.dataset.buchSeite), neuZeichnen); return true; }
  const v = e.target.closest('[data-buch-vogel]');
  if (v) { buchGehe(2 + ARTEN().findIndex((a) => a.id === v.dataset.buchVogel), neuZeichnen); return true; }
  return false;
}

// Wischen nach links/rechts blättert (nur im Buch; nach unten ziehen schließt weiter das Fenster, js/ansicht/karten/ziehen.js)
export function buchWischen(blatt, neuZeichnen) {
  let start = null;
  blatt.addEventListener('touchstart', (e) => {
    start = e.touches.length === 1 && e.target.closest('.vogelbuch') ? { x: e.touches[0].clientX, y: e.touches[0].clientY } : null;
  }, { passive: true });
  blatt.addEventListener('touchend', (e) => {
    if (!start) return;
    const t = e.changedTouches[0];
    const dx = t.clientX - start.x, dy = t.clientY - start.y;
    start = null;
    if (Math.abs(dx) < VOGELBUCH.wischPx || Math.abs(dx) < Math.abs(dy) * 1.5) return;
    buchGehe(seiteAus(Z.buchSeite) + (dx < 0 ? 1 : -1), neuZeichnen);
  }, { passive: true });
}

// absolute Adresse: die Variable wird in design/…css benutzt, eine relative Adresse zeigte dann in den Ordner design/
function papierUrl() {
  try { return new URL(ASSETS.vogelbuch.seite, document.baseURI).href; } catch { return ASSETS.vogelbuch.seite; }
}

function vogelBild(id, klasse = '') {
  return bild(ASSETS.vogel(id), '', `vb-vogel ${klasse}`);
}

function datum(ms) {
  try { return new Date(ms).toLocaleDateString('de-DE', { day: '2-digit', month: '2-digit', year: 'numeric' }); } catch { return ''; }
}

function einband(zustand) {
  const T = TEXTE.vogelbuch;
  const n = entdeckteVoegel(stand(zustand));
  return `<button class="vb-einband" data-buch-seite="1" aria-label="${esc(T.aufschlagen)}">
      ${bild(ASSETS.vogelbuch.einband, '', 'vb-einband-bild')}
      <span class="vb-schild"><b class="vb-titel">${esc(T.titel)}</b><small>${esc(T.untertitel)}</small></span>
      <span class="vb-band" aria-hidden="true"></span>
      <span class="vb-einband-stand">${esc(T.fortschritt(n, VOGEL_ANZAHL))}</span>
      <span class="vb-aufschlagen">${esc(T.aufschlagen)} ${SYMBOLE.blaetternWeiter}</span>
    </button>`;
}

function inhalt(zustand) {
  const T = TEXTE.vogelbuch;
  const d = stand(zustand);
  const n = entdeckteVoegel(d);
  const fremd = Boolean(Z.buchFremd);
  const offen = !fremd && erfolgStand(zustand, erfolgFuer('voegel')).offen > 0;
  const arten = ARTEN();
  const kapitel = VOEGEL.kapitel.map((k) => {
    const liste = arten.filter((a) => vogelKapitel(a) === k);
    if (!liste.length) return '';
    const hinweis = T.kapitelHinweis[k] ? `<p class="vb-hinweis">${esc(T.kapitelHinweis[k])}</p>` : '';
    const kacheln = liste.map((a) => {
      const da = istEntdeckt(d, a.id);
      return `<button class="vb-kachel ${da ? 'da' : 'fehlt'}" data-buch-vogel="${esc(a.id)}">
        <span class="vb-kachel-bild">${vogelBild(a.id)}</span>
        <small>${esc(da ? TEXTE.voegel.arten[a.id].name : T.unbekannt)}</small></button>`;
    }).join('');
    const gefunden = liste.filter((a) => istEntdeckt(d, a.id)).length;
    return `<h3 class="vb-kapitel" data-kapitel="${esc(k)}">${esc(T.kapitel[k])}<span>${gefunden}/${liste.length}</span></h3>${hinweis}
      <div class="vb-kacheln">${kacheln}</div>`;
  }).join('');
  return `<h2 class="vb-ueberschrift">${esc(T.inhalt)}</h2>
    <div class="vb-stand"><div class="vb-balken"><div style="width:${prozent(n / VOGEL_ANZAHL)}%"></div></div>
      <span>${esc(T.fortschritt(n, VOGEL_ANZAHL))}</span></div>
    ${kapitel}
    ${fremd ? '' : `<button class="vb-zu-belohnungen ${offen ? 'offen' : ''}" data-buch-seite="${seitenAnzahl() - 1}">${esc(T.belohnungen)} ${SYMBOLE.blaetternWeiter}</button>`}
    ${bild(ASSETS.vogelbuch.feder, '', 'vb-deko vb-feder')}`;
}

function steckbrief(art, zustand) {
  const T = TEXTE.vogelbuch;
  const F = T.felder;
  const d = stand(zustand);
  const da = istEntdeckt(d, art.id);
  const kapitel = `<p class="vb-kapitel-klein">${esc(T.kapitel[vogelKapitel(art)])}</p>`;
  const foto = `<div class="vb-foto ${da ? '' : 'fehlt'}"><span class="vb-foto-grund">${vogelBild(art.id)}</span></div>`;
  if (!da) {
    return `${kapitel}<h2 class="vb-name">${esc(T.unbekannt)}</h2>${foto}
      <p class="vb-unbekannt">${esc(Z.buchFremd ? T.unbekanntFremd(Z.buchFremd.name) : vogelKapitel(art) === 'party' ? T.unbekanntParty : istEventVogel(art) ? T.unbekanntEvent : T.unbekanntText)}</p>
      ${bild(ASSETS.vogelbuch.lupe, '', 'vb-deko vb-lupe')}`;
  }
  const [latein, groesse, lebensraum] = TEXTE.voegel.steckbrief[art.id] || ['', '', ''];
  const am = entdecktAm(d, art.id);
  const zeile = (name, wert, klasse = '') => `<div class="vb-zeile ${klasse}"><span>${esc(name)}</span><b>${esc(wert)}</b></div>`;
  return `${kapitel}<h2 class="vb-name">${esc(TEXTE.voegel.arten[art.id].name)}</h2>${foto}
    ${bild(ASSETS.vogelbuch.siegel, '', 'vb-deko vb-siegel')}
    <div class="vb-tabelle">
      ${zeile(F.latein, latein, 'latein')}${zeile(F.groesse, groesse)}${zeile(F.lebensraum, lebensraum)}
      ${zeile(F.seltenheit, T.seltenheit[vogelSeltenheit(art)], `selten-${vogelSeltenheit(art)}`)}
      ${zeile(F.entdeckt, am ? datum(am) : T.ohneDatum)}
    </div>
    <div class="vb-fakt"><b>${esc(F.fakt)}</b><p>${esc(TEXTE.voegel.arten[art.id].fakt)}</p></div>`;
}

function belohnungen(zustand) {
  const T = TEXTE.vogelbuch;
  return `<h2 class="vb-ueberschrift">${esc(T.belohnungen)}</h2><p class="vb-hinweis">${esc(T.belohnungenUnter)}</p>
    <div class="vb-stufen">${erfolgStufenHtml('voegel', zustand)}</div>`;
}

export function vogelbuchHtml(zustand) {
  const T = TEXTE.vogelbuch;
  const seite = seiteAus(Z.buchSeite);
  const gesamt = seitenAnzahl();
  const arten = ARTEN();
  const fremd = Boolean(Z.buchFremd);
  const name = fremd ? T.von(Z.buchFremd.name) : TEXTE.erfolge.voegel.name;
  const kopf = `<div class="karte-kopf">${zurueckKnopf()}<h2 class="karte-titel">${esc(name)}</h2>
      <button class="schliessen" aria-label="${esc(T.schliessen)}">${SYMBOLE.schliessen}</button></div>`;
  if (seite === 0) return `${kopf}<div class="vogelbuch zu">${einband(zustand)}</div>`;
  const innen = seite === 1 ? inhalt(zustand)
    : !fremd && seite === gesamt - 1 ? belohnungen(zustand)
      : steckbrief(arten[seite - 2], zustand);
  const art = seite >= 2 && seite < 2 + arten.length ? arten[seite - 2] : null;
  return `${kopf}<div class="vogelbuch auf">
      <div class="vb-blatt ${art && istEventVogel(art) ? vogelKapitel(art) : ''}" data-seite="${seite}"
        style="--vb-papier:url('${papierUrl()}')">${innen}</div>
      <div class="vb-leiste">
        <button class="vb-pfeil" data-buch-blaettern="-1" aria-label="${esc(T.zurueck)}">${SYMBOLE.blaetternZurueck}</button>
        <button class="vb-seitenzahl" data-buch-seite="1" aria-label="${esc(T.zumInhalt)}">${esc(T.seite(seite, gesamt - 1))}</button>
        <button class="vb-pfeil" data-buch-blaettern="1" aria-label="${esc(T.weiter)}" ${seite === gesamt - 1 ? 'disabled' : ''}>${SYMBOLE.blaetternWeiter}</button>
      </div></div>`;
}
