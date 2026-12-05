// ANSICHT: Trades in der Spielwelt (ab 0.32.0, Wunsch Lukas). Über dem Opa auf der Bank bzw. dem Kind mit dem Drachen
// (design/deko.js → trade) erscheint bei einem Angebot eine antippbare Sprechblase; Antippen öffnet daneben ein kleines
// Fenster (große Sprechblase, nicht bildschirmfüllend, scrollt mit der Welt) mit „Du gibst“ / „Du bekommst“.
// Was angeboten wird und ob man es sich leisten kann, entscheidet die Logik (js/logik/trades.js); Annehmen/Ablehnen
// laufen über die Aktionen aus main.js. Keine eigenen Texte, Farben oder Spielwerte.
import { TEXTE } from '../inhalte/texte.js';
import { SYMBOLE, ANIMATION, TRADE_MASSE as M } from '../../design/aussehen.js';
import { ASSETS } from '../../design/assets.js';
import { tradeStand, uebrigeKarten } from '../logik/trades.js';
import { kleineKarteHtml } from './karten.js';
import { zahl, setzen, betragSetzen, esc } from './format.js';
import { el } from './dom.js';

const T = TEXTE.trades;

const klemmen = (x, min, max) => Math.max(min, Math.min(max, x));

// orte = [{ von, x, oben, bild }] (x = Mitte über der Figur, oben = Oberkante des Bilds, beides in px der Welt; bild = Element der Figur).
// Rückgabe: Zustand der Trade-Ansicht oder null (z. B. im Event-Lauf ohne Trade-Aktionen).
export function tradeBauen(container, breite, orte, aktionen) {
  if (!aktionen?.tradeAnnehmen || !orte.length) return null;
  const ebene = el('div', 'trade-ebene');
  const t = { ebene, breite, aktionen, plaetze: new Map(), fenster: null, schluessel: null, meldung: null, meldungBis: 0 };
  for (const o of orte) {
    const blase = el('button', 'trade-blase', `<span class="trade-blase-text"></span>`);
    blase.hidden = true;
    blase.style.top = o.oben + 'px';
    const antippen = () => {
      if (blase.hidden || blase.classList.contains('meldung')) return;
      if (t.fenster) fensterZu(t); else fensterAuf(t, o);
    };
    blase.addEventListener('click', antippen);
    // ab 0.42.0 (Feedback Lukas): auch die Figur selbst (Opa / Kind mit Drachen) öffnet den Tausch
    if (o.bild) o.bild.addEventListener('click', antippen);
    ebene.appendChild(blase);
    const q = { ort: o, blase, text: blase.querySelector('.trade-blase-text'), klein: null, schluessel: null, seit: 0 };
    blaseGroesse(t, q, false);
    t.plaetze.set(o.von, q);
  }
  container.appendChild(ebene);
  return t;
}

// ab 0.42.0 (Feedback Lukas, Vorschlag Claude): Die große Blase verdeckte Knöpfe der Ministries darüber. Sie steht nur
// kurz (ANIMATION.tradeBlaseKleinMs) und schrumpft dann zu einem kleinen Zeichen über der Figur.
function blaseGroesse(t, q, klein) {
  if (q.klein === klein) return;
  q.klein = klein;
  const w = klein ? M.blaseKlein : M.blaseBreite;
  q.blase.style.width = w + 'px';
  q.blase.style.left = klemmen(q.ort.x - w / 2, M.rand / 2, t.breite - M.rand / 2 - w) + 'px';
  q.blase.classList.toggle('klein', klein);
}

// Wer gerade in der Welt steht (für die Logik: nur diese bieten an)
export function tradeAnbieter(t) {
  return t ? [...t.plaetze.keys()] : [];
}

function platzFuer(t, von) {
  return t.plaetze.get(von) || t.plaetze.values().next().value;
}

// Eine Seite des Fensters: kleine Karte mit Anzahl und „du hast: n“ oder Betrag mit Symbol
function seiteHtml(zustand, kopf, seite) {
  let inhalt = '';
  if (seite.karte) {
    inhalt = `<div class="trade-karte">${kleineKarteHtml(zustand, seite.karte.art, seite.karte.id)}
      <span class="trade-mal">${esc(T.mal(seite.karte.anzahl))}</span></div>
      <small class="trade-hast">${esc(T.duHast(uebrigeKarten(zustand, seite.karte)))}</small>`;
  } else inhalt = `<div class="trade-betrag" data-art="${seite.segen ? 'segen' : 'spenden'}"></div>`;
  return `<div class="trade-seite"><span class="trade-kopf">${esc(kopf)}</span>${inhalt}</div>`;
}

function fensterAuf(t, o) {
  fensterZu(t);
  const mitBild = !!(ASSETS.tradeBlase && ASSETS.tradeZipfel);
  const f = el('div', 'trade-fenster' + (mitBild ? ' mit-bild' : ''));
  if (mitBild) {
    f.style.setProperty('--trade-blase-bild', `url("${new URL(ASSETS.tradeBlase, document.baseURI).href}")`);
    f.style.setProperty('--trade-zipfel-bild', `url("${new URL(ASSETS.tradeZipfel, document.baseURI).href}")`);
    f.style.setProperty('--trade-zipfel-h', M.zipfel + 'px');
  }
  const w = Math.min(M.fensterMax, t.breite - 2 * M.rand);
  const links = klemmen(o.x - w / 2, M.rand, t.breite - M.rand - w);
  f.style.width = w + 'px';
  f.style.left = links + 'px';
  f.style.top = o.oben + 'px';
  // der Zipfel zeigt auf die Figur, auch wenn das Fenster am Bildschirmrand seitlich verschoben ist
  f.style.setProperty('--trade-zipfel-x', klemmen(o.x - links, M.zipfelRand, w - M.zipfelRand) + 'px');
  t.ebene.appendChild(f); // unsichtbar, bis der Inhalt steht und die Lage entschieden ist (fensterFuellen → .bereit)
  t.fenster = f;
  t.schluessel = null; // Inhalt beim nächsten Abgleich bauen
  t.ort = o;
  t.ebene.classList.add('fenster-offen'); // kleine Blase solange ausblenden
}

// Über der Figur ist nicht immer Platz (ganz oben in der Welt läge das Fenster unter der Quest-Leiste):
// dann hängt es unter der Figur, der Zipfel zeigt nach oben.
function lageWaehlen(t, f) {
  const o = t.ort;
  const leiste = document.querySelector('.quests');
  const frei = (leiste ? leiste.getBoundingClientRect().bottom : 0) + M.rand + M.knopfUeber; // Schließen-Knopf steht oben über
  const obenAmSchirm = t.ebene.getBoundingClientRect().top + o.oben - M.zipfel - f.offsetHeight;
  const unten = obenAmSchirm < frei;
  f.classList.toggle('unten', unten);
  f.style.top = (unten ? o.oben + (o.bild?.offsetHeight || 0) : o.oben) + 'px';
  f.classList.add('bereit');
}

function fensterZu(t) {
  if (t.fenster) t.fenster.remove();
  t.fenster = null;
  t.ebene.classList.remove('fenster-offen');
  t.schluessel = null;
}

function fensterFuellen(t, zustand, s) {
  const a = s.angebot;
  const f = t.fenster;
  f.innerHTML = `
    <button class="trade-zu" aria-label="${esc(T.schliessen)}">${SYMBOLE.schliessen}</button>
    <b class="trade-titel">${esc(T.titel[a.von] || T.titel.opa)}</b>
    <div class="trade-seiten">${seiteHtml(zustand, T.duGibst, a.geben)}${seiteHtml(zustand, T.duBekommst, a.bekommen)}</div>
    <span class="trade-rest"></span>
    <div class="trade-knoepfe">
      <button class="shop-knopf trade-nein">${esc(T.ablehnen)}</button>
      <button class="shop-knopf trade-ja">${esc(T.annehmen)}</button>
    </div>`;
  t.teile = {
    rest: f.querySelector('.trade-rest'), ja: f.querySelector('.trade-ja'),
    betraege: [...f.querySelectorAll('.trade-betrag')],
  };
  f.querySelector('.trade-zu').addEventListener('click', () => fensterZu(t));
  f.querySelector('.trade-nein').addEventListener('click', () => {
    if (t.aktionen.tradeAblehnen()) melden(t, T.schade);
  });
  t.teile.ja.addEventListener('click', () => {
    if (t.aktionen.tradeAnnehmen(t.fenster)) melden(t, T.danke);
  });
  if (!f.classList.contains('bereit')) lageWaehlen(t, f);
  // ganz in den sichtbaren Teil der Welt holen (scrollt nur, wenn nötig)
  requestAnimationFrame(() => f.isConnected && f.scrollIntoView?.({ block: 'nearest', behavior: 'smooth' }));
}

// Kurze Antwort der Figur in der kleinen Blase nach Annehmen/Ablehnen
function melden(t, text) {
  t.meldungVon = t.ort?.von;
  fensterZu(t);
  t.meldung = text;
  t.meldungBis = Date.now() + ANIMATION.tradeMeldungMs;
}

// Jedes Bild aus weltAktualisieren: Blase zeigen/verstecken, Fenster abgleichen
export function tradeAktualisieren(t, zustand) {
  if (!t) return;
  const jetzt = Date.now();
  const s = tradeStand(zustand, jetzt);
  const p = s ? platzFuer(t, s.angebot.von) : null;
  const meldung = t.meldung && jetzt < t.meldungBis ? t.meldung : null;
  if (!meldung) t.meldung = null;
  for (const [von, q] of t.plaetze) {
    const zeigen = meldung ? von === t.meldungVon : q === p;
    q.blase.hidden = !zeigen;
    q.ort.bild?.classList.toggle('trade-figur', zeigen && !meldung); // Figur antippbar, solange sie etwas anbietet
    if (!zeigen) continue;
    q.blase.classList.toggle('meldung', !!meldung);
    const schluessel = s ? `${s.angebot.art}|${s.angebot.bis}` : null;
    if (schluessel !== q.schluessel) { q.schluessel = schluessel; q.seit = jetzt; }
    const klein = !meldung && jetzt - q.seit > ANIMATION.tradeBlaseKleinMs;
    blaseGroesse(t, q, klein);
    setzen(q.text, meldung || (klein ? T.blaseKlein : T.blase));
    q.blase.setAttribute('aria-label', meldung || T.blaseLabel(T.wer[von] || von));
  }
  if (!s) { fensterZu(t); return; }
  if (!t.fenster) return;
  const schluessel = `${s.angebot.art}|${s.angebot.bis}`;
  if (t.schluessel !== schluessel) { t.schluessel = schluessel; fensterFuellen(t, zustand, s); }
  setzen(t.teile.rest, T.rest(s.rest));
  t.teile.ja.disabled = !s.leistbar;
  setzen(t.teile.ja, s.leistbar ? T.annehmen : T.zuWenig);
  for (const b of t.teile.betraege) {
    const segen = b.dataset.art === 'segen';
    const seite = s.angebot.geben.segen && segen ? s.angebot.geben : s.angebot.bekommen;
    betragSetzen(b, segen ? SYMBOLE.segen : SYMBOLE.spenden, zahl(segen ? seite.segen : s.spenden));
  }
}
