// ANSICHT: Spielwelt, Hinweis-Pfeil zu Abholbarem (ab 0.36.0 aus welt.js ausgelagert, Aufräumen C1). Keine eigenen Texte, Farben oder Spielwerte.

import { SYMBOLE } from '../../../design/aussehen.js';
import { abholbareCharaktere, hinweisLage } from '../../logik/hinweise.js';
import { HINWEIS_PFEIL } from '../../../design/aussehen.js';
import { el } from '../dom.js';
import { T } from './hilfen.js';

// ---------- Hinweis-Pfeil (ab 0.33.0, Wunsch Lukas) ----------
// Hat ein Charakter etwas zum Abholen (js/logik/hinweise.js) oder steht der Bibel-Karren (im Event der Schlitten) da und liegt
// das Ziel nicht in der Mitte der Spielwelt, zeigt oben bzw. unten ein wippender Pfeil dorthin; Antippen scrollt weich hin.
// Liegt es in der Mitte, blendet der Pfeil aus und das Ziel leuchtet und pulsiert (.hinweis-ziel). Je Richtung ein Pfeil zum
// nächsten Ziel. Werte design/aussehen.js → HINWEIS_PFEIL, Aussehen elemente.css „0.33.0 Hinweis-Pfeil“.
// Ohne Layout-Thrashing: gemessen wird nur, wenn sich die Ziele (oder die Größe) ändern; beim Scrollen wird nur scrollTop
// im Scroll-Ereignis gelesen (Layout ist dort frisch) und höchstens einmal pro Bild (requestAnimationFrame) geschrieben.
let pfeile = null;       // die beiden Pfeil-Knöpfe (fest am Bildschirm, einmal pro Seite)
let hinweisAktiv = null; // Zustand der aktuellen Welt (weltBauen legt ihn neu an)

function bewegungAus() {
  return !!globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
}

function pfeileBauen() {
  if (pfeile) return pfeile;
  const H = HINWEIS_PFEIL;
  const machen = (richtung) => {
    const b = el('button', 'hinweis-pfeil hinweis-' + richtung, `<span class="hinweis-pfeil-wippe">${SYMBOLE.hinweisPfeil}</span>`);
    b.type = 'button';
    b.setAttribute('aria-label', richtung === 'oben' ? T.hinweisPfeilOben : T.hinweisPfeilUnten);
    b.setAttribute('aria-hidden', 'true');
    b.tabIndex = -1;
    b.style.setProperty('--hp-groesse', H.groesse + 'px');
    b.style.setProperty('--hp-abstand', H.abstand + 'px');
    b.style.setProperty('--hp-wippen-ms', H.wippenMs + 'ms');
    b.style.setProperty('--hp-einblenden-ms', H.einblendenMs + 'ms');
    b.ziel = null;
    b.addEventListener('click', () => {
      const h = hinweisAktiv;
      if (!h || b.ziel == null) return;
      h.welt.scrollTo({ top: b.ziel, behavior: bewegungAus() ? 'auto' : 'smooth' });
    });
    document.body.appendChild(b);
    return b;
  };
  pfeile = { oben: machen('oben'), unten: machen('unten') };
  return pfeile;
}

export function hinweisBauen(welt) {
  pfeileBauen();
  const H = HINWEIS_PFEIL;
  // Puls-Werte für die Ziele in der Welt (CSS-Variablen erben nach unten)
  welt.style.setProperty('--hp-puls-ms', H.pulsMs + 'ms');
  welt.style.setProperty('--hp-puls', String(H.puls));
  welt.style.setProperty('--hp-puls-karren', String(H.pulsKarren));
  const h = { welt, signatur: null, ziele: [], mitte: [], leuchten: new Set(), scroll: 0, hoehe: 0, oben: 0, max: 0, links: 0, breite: 0, messen: true, geplant: 0 };
  if (!welt.hinweisZuhoerer) {
    welt.hinweisZuhoerer = true;
    welt.addEventListener('scroll', () => {
      const a = hinweisAktiv;
      if (!a || a.welt !== welt) return;
      a.scroll = welt.scrollTop;
      hinweisPlanen(a);
    }, { passive: true });
    globalThis.addEventListener?.('resize', () => {
      if (!hinweisAktiv) return;
      hinweisAktiv.messen = true;
      hinweisPlanen(hinweisAktiv);
    });
  }
  hinweisAktiv = h;
  pfeilSetzen(pfeile.oben, null, h, 0, 0);
  pfeilSetzen(pfeile.unten, null, h, 0, 0);
  return h;
}

// ab 0.56.0 (Feedback #12, Variante a Lukas): weich zu einem Ziel der Welt scrollen (z. B. 'karren' beim Antippen der Karren-Quest).
// Gleiche Ziel-Mitte wie beim Pfeil (unter dem Quest-Streifen). Rückgabe: true, wenn das Ziel gerade in der Welt steht.
export function hinweisHinscrollen(id) {
  const h = hinweisAktiv;
  const z = h?.ziele.find((x) => x.id === id);
  if (!z || !z.el.isConnected) return false;
  const w = h.welt;
  const r = w.getBoundingClientRect();
  const e = z.el.getBoundingClientRect();
  if (!e.height) return false;
  const q = document.querySelector('.quests')?.getBoundingClientRect();
  const oben = q && q.height ? Math.min(w.clientHeight / 2, Math.max(0, q.bottom - r.top)) : 0;
  const y = e.top + e.height / 2 - r.top + w.scrollTop;
  const ziel = Math.min(Math.max(y - (oben + (w.clientHeight - oben) / 2), 0), Math.max(0, w.scrollHeight - w.clientHeight));
  w.scrollTo({ top: ziel, behavior: bewegungAus() ? 'auto' : 'smooth' });
  return true;
}

// Aus der Spielschleife (jedes Bild): nur die Ziele bestimmen; gemessen/geschrieben wird erst, wenn sie sich ändern
export function hinweisAktualisieren(ansichten, zustand, jetzt) {
  const h = ansichten.hinweis;
  if (!h || h !== hinweisAktiv) return;
  const ziele = [];
  if (ansichten.bereich?.length) {
    const ids = abholbareCharaktere(zustand, jetzt);
    if (ids.length) for (const b of ansichten.bereich) if (ids.includes(b.ma.id) && !b.platz.hidden) ziele.push({ id: b.ma.id, el: b.figur });
  }
  if (ansichten.karren && !ansichten.karren.hidden) ziele.push({ id: 'karren', el: ansichten.karren });
  if (ansichten.feuer?.id && !ansichten.feuer.knopf.hidden) ziele.push({ id: 'flamme', el: ansichten.feuer.knopf }); // ab 1.0.0: Pfingstfeuer
  const signatur = ziele.map((z) => z.id).join('|') + '#' + (ansichten.karrenStelle ?? '') + '#' + (ansichten.feuer?.id ?? '');
  if (signatur === h.signatur) return;
  h.signatur = signatur;
  h.ziele = ziele;
  // nicht mehr abholbar (z. B. gerade abgeholt): Leuchten sofort aus
  for (const e of [...h.leuchten]) {
    if (ziele.some((z) => z.el === e)) continue;
    e.classList.remove('hinweis-ziel');
    h.leuchten.delete(e);
  }
  h.mitte = h.mitte.filter((id) => ziele.some((z) => z.id === id));
  h.messen = true;
  h.nachmessen = 0;
  hinweisPlanen(h);
}

function hinweisPlanen(h) {
  if (h.geplant) return;
  h.geplant = requestAnimationFrame(() => {
    h.geplant = 0;
    if (h === hinweisAktiv) hinweisAnwenden(h);
  });
}

function hinweisAnwenden(h) {
  const H = HINWEIS_PFEIL;
  if (h.messen) {
    h.messen = false;
    const w = h.welt;
    const r = w.getBoundingClientRect();
    h.scroll = w.scrollTop;
    h.hoehe = w.clientHeight;
    h.max = Math.max(0, w.scrollHeight - h.hoehe);
    h.links = r.left;
    h.breite = r.width;
    // oben verdecken die Quests einen Streifen der Welt: die „Mitte“ zählt erst darunter
    const q = document.querySelector('.quests')?.getBoundingClientRect();
    h.oben = q && q.height ? Math.min(h.hoehe / 2, Math.max(0, q.bottom - r.top)) : 0;
    let fehlt = false;
    for (const z of h.ziele) {
      const e = z.el.getBoundingClientRect();
      z.y = e.height ? e.top + e.height / 2 - r.top + h.scroll : NaN;
      z.x = e.left + e.width / 2 - r.left;
      if (!e.height) fehlt = true;
    }
    // Bild noch nicht geladen (z. B. Karren ohne Höhe): gleich noch einmal messen, höchstens H.nachmessenMax-mal
    if (fehlt && (h.nachmessen = (h.nachmessen || 0) + 1) <= H.nachmessenMax) {
      h.messen = true;
      setTimeout(() => hinweisPlanen(h), H.nachmessenMs);
    } else if (!fehlt) h.nachmessen = 0;
  }
  const lage = hinweisLage(h.ziele, { scroll: h.scroll, hoehe: h.hoehe, oben: h.oben, max: h.max, mitteAnteil: H.mitteAnteil, hysterese: H.hysterese, vorher: h.mitte });
  h.mitte = lage.mitte;
  for (const z of h.ziele) {
    const an = lage.mitte.includes(z.id);
    if (an === h.leuchten.has(z.el)) continue;
    z.el.classList.toggle('hinweis-ziel', an);
    if (an) h.leuchten.add(z.el); else h.leuchten.delete(z.el);
  }
  pfeilSetzen(pfeile.oben, lage.oben, h, H.randOben, H.randOben);
  pfeilSetzen(pfeile.unten, lage.unten, h, H.randUntenLinks, H.randUntenRechts);
}

// Pfeil ein-/ausblenden; waagerecht über dem Ziel, aber nie auf den Knöpfen am Rand (randLinks/randRechts = Abstand der Mitte)
function pfeilSetzen(b, ziel, h, randLinks, randRechts) {
  const an = !!ziel;
  if (an) {
    const z = h.ziele.find((x) => x.id === ziel.id);
    const x = Math.round(h.links + Math.min(Math.max(Number.isFinite(z?.x) ? z.x : h.breite / 2, randLinks), Math.max(randLinks, h.breite - randRechts)));
    if (b.xVorher !== x) { b.xVorher = x; b.style.left = x + 'px'; }
    b.ziel = ziel.scroll;
  } else b.ziel = null;
  if (b.anVorher === an) return;
  b.anVorher = an;
  b.classList.toggle('sichtbar', an);
  b.setAttribute('aria-hidden', an ? 'false' : 'true');
  b.tabIndex = an ? 0 : -1;
}
