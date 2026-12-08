// ANSICHT: Truhen-Show (ab 0.41.0, Wunsch Lukas „richtig geile Animationen, Dopaminkicks beim Truhen öffnen“).
// Nur für gekaufte Truhen im Shop (nicht Korb, Prestige, Event-Belohnung – Entscheidung Lukas).
// Ablauf: (Aufwertung: gekaufte Truhe wird zur besseren) → Truhe ANIMATION.truheTipps × antippen, das Licht in den Ritzen
// hat die Farbe der besten Karte darin (ehrlich, keine Täuschung) → Truhe platzt auf → Karten einzeln aufdecken
// (aufsteigend nach Seltenheit, das Beste zum Schluss; seltene zittern vorher) → fertig(). „Überspringen“ geht immer.
// Die Logik (Ziehen, Gutschreiben) ist vorher schon gelaufen; das hier zeigt nur das Ergebnis.
// Keine eigenen Texte, Farben oder Spielwerte.
import { TEXTE } from '../../inhalte/texte.js';
import { MINISTRIES } from '../../inhalte/ministries/index.js';
import { charakterFuer } from '../../inhalte/mitarbeiter/index.js';
import { truheBild, ANIMATION, SELTENHEIT_AUSSEHEN } from '../../../design/aussehen.js';
import { ministryFuer } from '../../logik/plaetze.js';
import { esc } from '../format.js';
import { spielen } from '../../system/klang.js'; // Sounds (ab 0.59.0)
import { charakterHtml, ministryHtml } from './kartendetail.js';

const ruhig = () => typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
const steine = (stufe) => (SELTENHEIT_AUSSEHEN[stufe] || SELTENHEIT_AUSSEHEN.gewoehnlich).steine;

function stufeVon(k) {
  const x = k.art === 'ministry' ? MINISTRIES.find((m) => m.id === k.id) : charakterFuer(k.id);
  return x?.seltenheit || 'gewoehnlich';
}

function vibrieren(muster) {
  try { if (muster && navigator.vibrate) navigator.vibrate(muster); } catch { /* iPhone/alte Browser: nichts */ }
}

function grosseKarte(zustand, k) {
  try {
    const m = k.art === 'ministry' ? ministryFuer(zustand, k.id) || MINISTRIES.find((x) => x.id === k.id) : null;
    const ma = k.art === 'ministry' ? null : charakterFuer(k.id);
    const html = m ? ministryHtml(m, zustand) : ma ? charakterHtml(ma, zustand) : '';
    const t = document.createElement('template');
    t.innerHTML = html;
    return t.content.querySelector('.tcg-karte')?.outerHTML || '';
  } catch (e) { console.error(e); return ''; }
}

function funken(n, weit) {
  let h = '';
  for (let i = 0; i < n; i++) {
    const w = (360 / n) * i + ((i * 37) % 17) - 8;
    h += `<i style="--w:${w.toFixed(0)}deg;--weit:${(weit * (0.55 + ((i * 7) % 5) / 10)).toFixed(0)}px;--d:${((i % 4) * 0.04).toFixed(2)}s"></i>`;
  }
  return `<span class="ts-funken" aria-hidden="true">${h}</span>`;
}

// daten = { truhe: gekaufte id, aufgewertet: id der besseren oder null, karten: [{ art, id, anzahl, neu }] }
// fertig(ganzGesehen) wird genau einmal aufgerufen: true = alle Karten aufgedeckt, false = übersprungen
export function truhenShowZeigen(zustand, daten, fertig) {
  const T = TEXTE.belohnung.show;
  const karten = (daten.karten || []).map((k) => ({ ...k, stufe: stufeVon(k) }))
    .sort((a, b) => steine(a.stufe) - steine(b.stufe) || (a.neu ? 1 : 0) - (b.neu ? 1 : 0));
  const beste = karten.length ? karten[karten.length - 1].stufe : 'gewoehnlich';
  const endId = daten.aufgewertet || daten.truhe;
  document.querySelectorAll('.truhen-show').forEach((e) => e.remove());
  spielen('truhe'); // ab 0.59.0

  const f = document.createElement('div');
  f.className = `truhen-show licht-${beste}`;
  f.setAttribute('role', 'dialog');
  f.setAttribute('aria-modal', 'true');
  f.setAttribute('aria-label', T.label);
  f.innerHTML = `<div class="ts-buehne"></div>
    <p class="ts-hinweis"></p>
    <button class="ts-ueberspringen" type="button">${esc(T.ueberspringen)}</button>`;
  const buehne = f.querySelector('.ts-buehne');
  const hinweis = f.querySelector('.ts-hinweis');
  let phase = 'start';
  let sperre = false;
  let tipps = 0;
  let nr = -1;
  let vorbei = false;
  const timer = [];
  const spaeter = (fn, ms) => timer.push(setTimeout(fn, ruhig() ? Math.min(ms, ANIMATION.ruhigMaxMs) : ms));

  function ende(ganz) {
    if (vorbei) return;
    vorbei = true;
    timer.forEach(clearTimeout);
    f.classList.add('ts-weg');
    setTimeout(() => f.remove(), ANIMATION.truheShowWegMs);
    try { fertig(ganz); } catch (e) { console.error(e); }
  }

  function hinweisSetzen(text) {
    hinweis.textContent = text || '';
    hinweis.classList.remove('ts-hinweis-neu');
    void hinweis.offsetWidth; // Animation neu starten
    hinweis.classList.add('ts-hinweis-neu');
  }

  function truheZeigen(id, klasse = '') {
    buehne.innerHTML = `<div class="ts-truhe ${klasse}"><span class="ts-licht" aria-hidden="true"></span>
      <span class="ts-strahlen" aria-hidden="true"></span><div class="ts-truhe-bild">${truheBild(id)}</div></div>`;
  }

  function aufwertungZeigen() {
    phase = 'aufwertung';
    sperre = true;
    truheZeigen(daten.truhe, 'ts-aufwerten');
    hinweisSetzen('');
    spaeter(() => {
      truheZeigen(endId, 'ts-aufgewertet');
      buehne.insertAdjacentHTML('beforeend', `<b class="ts-ausruf ts-ausruf-aufwertung">${esc(T.aufwertung)}</b>${funken(ANIMATION.karteFunken, 150)}`);
      hinweisSetzen(T.jetzt(TEXTE.shop.truhen[endId]?.name || endId));
      vibrieren([30, 40, 60]);
      spaeter(() => { sperre = false; phase = 'tippen'; }, ANIMATION.truheAufwertungPauseMs);
    }, ANIMATION.truheAufwertungMs);
  }

  function tippenStart() {
    phase = 'tippen';
    truheZeigen(endId, 'ts-wartet');
    hinweisSetzen(T.tippen);
  }

  function truheTippen() {
    if (!buehne.querySelector('.ts-wartet')) truheZeigen(endId, 'ts-wartet');
    tipps++;
    const t = buehne.querySelector('.ts-truhe');
    t.classList.remove('ts-wackeln');
    void t.offsetWidth;
    t.classList.add('ts-wackeln');
    t.style.setProperty('--tipp', String(tipps));
    vibrieren(10 * tipps);
    if (tipps < ANIMATION.truheTipps) {
      hinweisSetzen(tipps === ANIMATION.truheTipps - 1 ? T.gleich : T.fester);
      return;
    }
    phase = 'auf';
    sperre = true;
    hinweisSetzen('');
    t.classList.add('ts-auf');
    t.insertAdjacentHTML('beforeend', funken(ANIMATION.truheFunken, 180));
    f.insertAdjacentHTML('beforeend', '<span class="ts-blitz" aria-hidden="true"></span>');
    if (steine(beste) >= 2) f.classList.add('ts-beben');
    vibrieren(ANIMATION.vibration[steine(beste)] || 20);
    spaeter(() => { sperre = false; naechsteKarte(); }, ANIMATION.truheAufMs);
  }

  function naechsteKarte() {
    f.classList.remove('ts-beben', 'ts-episch');
    f.querySelectorAll('.ts-blitz').forEach((e) => e.remove());
    nr++;
    if (nr >= karten.length) return ende(true);
    phase = 'rueckseite';
    const k = karten[nr];
    buehne.innerHTML = `<span class="ts-zaehler">${esc(T.zaehler(nr + 1, karten.length))}</span>
      <div class="ts-stapel" style="--rest:${Math.min(karten.length - nr - 1, 4)}">
        <div class="ts-rueckseite rs-${esc(k.stufe)}"><span class="rs-kreuz" aria-hidden="true"></span></div>
      </div>`;
    hinweisSetzen(T.weiter);
  }

  function aufdecken() {
    const k = karten[nr];
    const s = steine(k.stufe);
    sperre = true;
    phase = 'spannung';
    const r = buehne.querySelector('.ts-rueckseite');
    hinweisSetzen('');
    const warten = ANIMATION.karteSpannungMs[s] || 0;
    if (warten) { r.classList.add('ts-spannung'); vibrieren(10); }
    spaeter(() => {
      r.classList.add('ts-dreht');
      spaeter(() => {
        phase = 'offen';
        const ausruf = T.ausruf[k.stufe];
        buehne.innerHTML = `<span class="ts-zaehler">${esc(T.zaehler(nr + 1, karten.length))}</span>
          <div class="ts-offen st-${s}">${s ? '<span class="ts-strahlen" aria-hidden="true"></span>' : ''}
            <div class="ts-karte">${grosseKarte(zustand, k)}</div>
            ${k.neu ? `<span class="neu-banner ts-neu">${esc(TEXTE.belohnung.neueKarte)}</span>` : ''}
            ${k.anzahl > 1 ? `<b class="ts-mal">${esc(T.mal(k.anzahl))}</b>` : ''}
            ${ausruf ? `<b class="ts-ausruf ts-ausruf-${esc(k.stufe)}">${esc(ausruf)}</b>` : ''}
            ${s ? funken(ANIMATION.karteFunken, 120 + s * 30) : ''}
          </div>`;
        if (s >= 3) f.classList.add('ts-episch');
        if (s >= 5) f.classList.add('ts-legendaer'); // ab 0.53.0
        if (s >= 2) { f.classList.add('ts-beben'); f.insertAdjacentHTML('beforeend', '<span class="ts-blitz" aria-hidden="true"></span>'); }
        vibrieren(ANIMATION.vibration[s]);
        hinweisSetzen(T.weiter);
        spaeter(() => { sperre = false; }, ANIMATION.kartePauseMs[s] ?? 250);
      }, ANIMATION.karteDrehenMs / 2);
    }, warten);
  }

  f.addEventListener('click', (e) => {
    if (e.target.closest('.ts-ueberspringen')) { e.stopPropagation(); ende(false); return; }
    if (sperre || vorbei) return;
    if (phase === 'aufwertung') return;
    if (phase === 'tippen') truheTippen();
    else if (phase === 'rueckseite') aufdecken();
    else if (phase === 'offen') naechsteKarte();
  });

  document.body.appendChild(f);
  f.querySelector('.ts-ueberspringen').focus?.({ preventScroll: true });
  if (!karten.length) { ende(true); return; }
  if (daten.aufgewertet) aufwertungZeigen();
  else tippenStart();
}
