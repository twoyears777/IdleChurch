// ANSICHT: Belohnungs-Fenster, neue Karten groß in der Mitte, Level-Up- und Prestige-Animation.
// Keine eigenen Texte, Farben oder Spielwerte.
import { TEXTE } from '../../inhalte/texte.js';
import { MINISTRIES } from '../../inhalte/ministries/index.js';
import { charakterFuer } from '../../inhalte/mitarbeiter/index.js';
import { SYMBOLE, truheBild, ANIMATION } from '../../../design/aussehen.js';
import { kartenSumme } from '../../logik/karten.js';
import { bild, ASSETS } from '../../../design/assets.js';
import { ministryFuer } from '../../logik/plaetze.js';
import { zahl, esc } from '../format.js';
import { fenster, kartenAktualisieren } from './fenster.js';
import { spielen } from '../../system/klang.js'; // Sounds (ab 0.59.0)
import { charakterMini, ministryMini } from './minikarten.js';
import { charakterHtml, ministryHtml } from './kartendetail.js';
import { Z } from './zustand.js';

// Neue Karten zeigen (nach einer Truhe oder einem Prestige).
// daten = { titel, truhe (id oder null), karten: [{ art, id, anzahl }], spenden, segen (Kollekten-Korb) }
export function belohnungOeffnen(ebene, zustand, aktionen, daten) {
  spielen(daten.truhe && !daten.nachShow ? 'truhe' : 'belohnung'); // Truhe/Korb ohne Truhen-Show: Truhen-Sound (ab 0.59.2)
  fenster(ebene, 'belohnung', daten, '', aktionen);
  kartenAktualisieren(zustand);
}

export function belohnungHtml(daten, zustand) {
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
    ${daten.ausShop // ab 1.26.0 (Feedback #29): Truhe aus dem Shop – „Super!“ oder „Grrr“, beide schließen nur
    ? `<div class="belohnung-knoepfe"><button class="segen-knopf prestige-knopf" data-belohnung-ok>${esc(T.knopf)}</button>
      <button class="segen-knopf prestige-knopf" data-belohnung-ok>${esc(T.knopfGrrr)}</button></div>`
    : `<button class="segen-knopf prestige-knopf" data-belohnung-ok>${esc(T.knopf)}</button>`}`;
}

// Level-Up-Animation (ab 0.20.0, Wunsch Lukas): die Karte leuchtet kurz auf und hüpft, dahinter drehen sich Strahlen,
// Funken fliegen heraus und der Schriftzug „LEVEL x!“ poppt auf. Liegt als eigene Ebene (fixed) über der Karte, damit
// der Abgleich des Fensters (abgleich.js) sie nicht entfernt; sie räumt sich selbst nach ANIMATION.levelHochMs weg.
const FUNKEN = 10;

export function levelHochZeigen(level) {
  if (!Z.offen) return;
  const karte = Z.offen.blatt.querySelector('.tcg-karte');
  if (!karte) return;
  const r = karte.getBoundingClientRect();
  document.querySelectorAll('.level-hoch').forEach((e) => e.remove());
  spielen('levelHoch');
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
    // ab 1.20.1 (Hotfix iPhone-Abstürze): nur noch hüpfen – der Helligkeits-Filter auf der ganzen Karte (samt Schimmer-/Misch-Ebenen)
    // musste bei jedem Bild neu gerechnet werden; das Aufleuchten übernimmt der Schein dahinter (.lh-schein)
    karte.animate([
      { transform: 'scale(1)' },
      { transform: 'scale(1.07)', offset: 0.25 },
      { transform: 'scale(.98)', offset: 0.5 },
      { transform: 'scale(1)' },
    ], { duration: 900, easing: 'ease-out' });
  }
  setTimeout(() => f.remove(), ANIMATION.levelHochMs);
}

// Prestige-Animation (ab 0.21.0, Wunsch Lukas): Strahlen drehen sich, Symbol wächst und dreht sich, Funken, goldenes Aufblenden.
// Beim Höhepunkt (prestigeWechselMs) läuft aktion(), also der echte Neustart, hinter dem Schein; danach blendet alles aus.
// Die Logik bleibt unverändert, die Animation liegt nur darüber. Ein zweiter Aufruf während der Animation wird ignoriert.
export function prestigeAnimieren(aktion) {
  if (document.querySelector('.prestige-anim')) return;
  spielen('prestige');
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
export function karteGrossZeigen(zustand, art, id) {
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
  spielen('neueKarte');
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
