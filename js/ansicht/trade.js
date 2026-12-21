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
import { el, schalten } from './dom.js';

const T = TEXTE.trades;

const klemmen = (x, min, max) => Math.max(min, Math.min(max, x));

// orte = [{ von, x, oben, bild }] (x = Mitte über der Figur, oben = Oberkante des Bilds, beides in px der Welt; bild = Element der Figur).
// Rückgabe: Zustand der Trade-Ansicht oder null (z. B. im Event-Lauf ohne Trade-Aktionen).
export function tradeBauen(container, breite, orte, aktionen) {
  if (!aktionen?.tradeAnnehmen || !orte.length) return null;
  const ebene = el('div', 'trade-ebene');
  // ab 0.44.0-3: kleine Blase ohne festen Zipfel; der Zipfel (eigenes Bild) zeigt je nach Lage auf die Figur
  if (ASSETS.tradeSprechblase && ASSETS.tradeSprechblaseZipfel) {
    ebene.classList.add('mit-zipfel');
    ebene.style.setProperty('--trade-sprechblase-bild', `url("${new URL(ASSETS.tradeSprechblase, document.baseURI).href}")`);
    ebene.style.setProperty('--trade-blase-zipfel', M.blaseZipfel + 'px');
    ebene.style.setProperty('--trade-sprechblase-zipfel', `url("${new URL(ASSETS.tradeSprechblaseZipfel, document.baseURI).href}")`);
  }
  const t = { ebene, breite, aktionen, plaetze: new Map(), fenster: null, schluessel: null, meldung: null, meldungBis: 0 };
  for (const o of orte) {
    const blase = el('button', 'trade-blase', `<span class="trade-blase-text"></span>`);
    schalten(blase, 'hidden', true);
    blase.style.top = o.oben + 'px';
    const antippen = () => {
      if (blase.hidden || blase.classList.contains('meldung')) return;
      if (t.fenster) fensterZu(t); else fensterAuf(t, o);
    };
    blase.addEventListener('click', antippen);
    // ab 0.42.0 (Feedback Lukas): auch die Figur selbst (Opa / Kind mit Drachen) öffnet den Tausch
    if (o.bild) o.bild.addEventListener('click', antippen);
    ebene.appendChild(blase);
    const q = { ort: o, blase, text: blase.querySelector('.trade-blase-text'), gelegt: false };
    blase.style.width = M.blaseBreite + 'px';
    lageSetzen(t, q, LAGEN[0]);
    t.plaetze.set(o.von, q);
  }
  container.appendChild(ebene);
  return t;
}

// ab 0.42.0 (Feedback Lukas): Die Blase verdeckte Knöpfe der Ministries (z. B. MAX). Sie bleibt groß, sucht sich aber
// einen freien Platz: über der Figur, neben ihr (rechts/links, auf Kopfhöhe), seitlich versetzt darüber oder darunter
// (Zipfel zeigt dann nach oben). dx = Versatz als Anteil der Blasenbreite; seite = neben dem Bild; unten = unter dem Bild.
const LAGEN = [{ dx: 0 }, { seite: 1 }, { seite: -1 }, { dx: 0.4 }, { dx: -0.4 },
  { dx: 0, unten: true }, { dx: 0.4, unten: true }, { dx: -0.4, unten: true }];

function lageSetzen(t, q, lage) {
  const o = q.ort, w = M.blaseBreite, bw = o.bild?.offsetWidth || 0, bh = o.bild?.offsetHeight || 0;
  const z = t.ebene.classList.contains('mit-zipfel') ? M.blaseZipfel : 0; // Platz für den Zipfel neben der Figur
  const links = lage.seite ? (lage.seite > 0 ? o.x + bw / 2 + z : o.x - bw / 2 - w - z) : o.x - w / 2 + (lage.dx || 0) * w;
  const l = klemmen(links, M.rand / 2, t.breite - M.rand / 2 - w);
  const oben = lage.unten ? o.oben + bh : lage.seite ? o.oben + bh * M.blaseSeiteHoehe : o.oben;
  q.blase.style.left = l + 'px';
  q.blase.style.top = oben + 'px';
  q.blase.classList.toggle('unten', !!lage.unten);
  q.blase.classList.toggle('seite', !!lage.seite);
  if (z) zipfelSetzen(q, lage, l, bh);
  // ab 0.44.0-3: „neben der Figur“ taugt nicht, wenn der Bildschirmrand die Blase auf die Figur schiebt
  return !lage.seite || Math.abs(l - links) < 1;
}

// ab 0.44.0-3 (Feedback Lukas): Der Zipfel sitzt an der Seite der Blase, die zur Figur zeigt, und neigt sich zu ihrem Kopf
// (bzw. bei „unter der Figur“ zur Mitte). Koordinaten relativ zur Blase; Ergebnis als CSS-Variablen fürs ::after.
function zipfelSetzen(q, lage, links, bh) {
  const b = q.blase, w = M.blaseBreite, h = b.offsetHeight;
  if (!h) return; // noch versteckt – beim nächsten Legen
  const o = q.ort, kasten = b.offsetTop - (lage.unten ? 0 : h); // Oberkante der Blase in der Welt (ohne Wippen)
  const ziel = { x: o.x - links, y: o.oben + bh * (lage.unten ? M.blaseZielUnten : M.blaseZielOben) - kasten };
  // n = Richtung aus der Blase heraus; (x, y) = Mitte des Zipfelfußes, um blaseZipfelUeber in die Blase hinein (deckt die Kontur ab)
  let n, x, y;
  if (lage.seite) {
    n = lage.seite > 0 ? [-1, 0] : [1, 0];
    x = lage.seite > 0 ? 0 : w;
    y = h / 2;
  } else {
    n = lage.unten ? [0, -1] : [0, 1];
    x = klemmen(ziel.x, M.blaseZipfelRand, w - M.blaseZipfelRand);
    y = lage.unten ? 0 : h;
  }
  x -= n[0] * M.blaseZipfelUeber;
  y -= n[1] * M.blaseZipfelUeber;
  const grad = (dx, dy) => (Math.atan2(dx, -dy) * 180) / Math.PI; // 0° = nach oben, im Uhrzeigersinn
  const gerade = grad(n[0], n[1]);
  let abw = grad(ziel.x - x, ziel.y - y) - gerade;
  abw = ((abw + 540) % 360) - 180;
  b.style.setProperty('--zipfel-x', x.toFixed(1) + 'px');
  b.style.setProperty('--zipfel-y', y.toFixed(1) + 'px');
  b.style.setProperty('--zipfel-winkel', (gerade + klemmen(abw, -M.blaseZipfelWinkel, M.blaseZipfelWinkel)).toFixed(1) + 'deg');
}

const ueberlappt = (a, b) => a.left < b.right && b.left < a.right && a.top < b.bottom && b.top < a.bottom;

// ab 1.15.3 (Feedback #26): auch dem Bibel-Karren ausweichen – die Blase lag über ihm, er war nicht antippbar
function blaseLegen(t, q) {
  const knoepfe = [...(t.ebene.parentElement?.querySelectorAll('.kauf-knopf, .schild, .stufe-zeile, .ring, .ertrag-pille, .karren:not([hidden])') || [])]
    .map((k) => k.getBoundingClientRect()).filter((r) => r.width && r.height);
  const e = t.ebene.getBoundingClientRect();
  for (const lage of LAGEN) {
    if (!lageSetzen(t, q, lage)) continue;
    // ohne Animation gerechnet (die Blase fliegt gerade ein und wippt): Oberkante = top, bei „über der Figur“ eine Höhe höher
    const b = q.blase, h = b.offsetHeight, links = e.left + b.offsetLeft, oben = e.top + b.offsetTop - (lage.unten ? 0 : h);
    const r = { left: links, right: links + b.offsetWidth, top: oben - M.blaseLuft, bottom: oben + h + M.blaseLuft }; // Luft fürs Wippen
    if (!knoepfe.some((k) => ueberlappt(r, k))) return;
  }
  lageSetzen(t, q, LAGEN[0]); // nirgends ganz frei: wie bisher über der Figur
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
  if (!t.fenster) return; // ab 0.60.0: wird bei jedem Bild aufgerufen – ohne offenes Fenster nichts anfassen (Leistungs-Check)
  t.fenster.remove();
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
    schalten(q.blase, 'hidden', !zeigen);
    q.ort.bild?.classList.toggle('trade-figur', zeigen && !meldung); // Figur antippbar, solange sie etwas anbietet
    if (!zeigen) { q.gelegt = false; continue; }
    q.blase.classList.toggle('meldung', !!meldung);
    setzen(q.text, meldung || T.blase);
    // Platz suchen, sobald die Blase erscheint (dann stehen die Knöpfe); Kauf-Knöpfe können später dazukommen → ab und zu neu
    if (!q.gelegt || jetzt - q.gelegt > ANIMATION.tradeBlaseLegenMs) {
      blaseLegen(t, q);
      q.gelegt = q.ort.bild?.offsetHeight ? jetzt : 0; // Bild der Figur noch nicht geladen → gleich nochmal
    }
    const label = meldung || T.blaseLabel(T.wer[von] || von);
    if (q.blase.getAttribute('aria-label') !== label) q.blase.setAttribute('aria-label', label); // ab 0.60.0: nur bei Änderung
  }
  if (!s) { fensterZu(t); return; }
  if (!t.fenster) return;
  const schluessel = `${s.angebot.art}|${s.angebot.bis}`;
  if (t.schluessel !== schluessel) { t.schluessel = schluessel; fensterFuellen(t, zustand, s); }
  setzen(t.teile.rest, T.rest(s.rest));
  schalten(t.teile.ja, 'disabled', !s.leistbar);
  setzen(t.teile.ja, s.leistbar ? T.annehmen : T.zuWenig);
  for (const b of t.teile.betraege) {
    const segen = b.dataset.art === 'segen';
    const seite = s.angebot.geben.segen && segen ? s.angebot.geben : s.angebot.bekommen;
    betragSetzen(b, segen ? SYMBOLE.segen : SYMBOLE.spenden, zahl(segen ? seite.segen : s.spenden));
  }
}
