// ANSICHT: Booster-Pack-Show (ab 0.75.0, Wunsch Lukas: Danke-Meldung mit Booster-Pack, „cool animiert“; Ablauf Vorschlag Claude,
// von Lukas bestätigt). Ablauf: Pack schwebt und glänzt → über die Oberkante wischen oder ANIMATION.boosterTipps × antippen
// → Lasche reißt ab (Funken, Blitz) → 5 Karten steigen aus dem Pack und fächern sich verdeckt auf (die Rückseite leuchtet in
// der Farbe ihrer Seltenheit, ehrlich wie bei den Truhen) → jede Karte einzeln antippen: groß in der Mitte, zittert je nach
// Seltenheit, dreht sich um (Episch: Bildschirm dunkel, Strahlen, Goldregen) → zurück in den Fächer, offen.
// „Alle aufdecken“ dreht den Rest im Fächer um. Danach „Weiter“ → fertig().
// Die Logik (Ziehen, Gutschreiben, Speichern) ist vorher schon gelaufen; das hier zeigt nur das Ergebnis.
// Nutzt die Effekte der Truhen-Show (ts-*), eigene Teile bs-* in design/elemente-17f-booster.css.
// Keine eigenen Texte, Farben oder Spielwerte.
import { TEXTE } from '../../inhalte/texte.js';
import { MINISTRIES } from '../../inhalte/ministries/index.js';
import { charakterFuer } from '../../inhalte/mitarbeiter/index.js';
import { boosterBild, ANIMATION, SELTENHEIT_AUSSEHEN } from '../../../design/aussehen.js';
import { ministryFuer } from '../../logik/plaetze.js';
import { esc } from '../format.js';
import { spielen } from '../../system/klang.js';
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

function goldregen(n) {
  let h = '';
  for (let i = 0; i < n; i++) {
    h += `<i style="--x:${((i * 61) % 100)}%;--d:${((i * 0.073) % 1.4).toFixed(2)}s;--t:${(1.6 + ((i * 13) % 9) / 10).toFixed(1)}s;--g:${(6 + (i % 4) * 2)}px"></i>`;
  }
  return `<span class="bs-goldregen" aria-hidden="true">${h}</span>`;
}

// Gezackte Riss-Linie als clip-path: oben = Lasche, unten = Körper (passen genau ineinander)
function zackenPunkte() {
  const p = [];
  for (let i = 0; i <= ANIMATION.boosterZacken; i++) p.push(`${((100 / ANIMATION.boosterZacken) * i).toFixed(2)}% ${(ANIMATION.boosterRissProzent + (i % 2 ? 1.6 : -1.2)).toFixed(2)}%`);
  return p;
}
function laschenPfad() { return `polygon(0% 0%, 100% 0%, ${zackenPunkte().reverse().join(', ')})`; }
function koerperPfad() { return `polygon(${zackenPunkte().join(', ')}, 100% 100%, 0% 100%)`; }

// daten = { booster: id, gezogen: [{ art, id }] (einzeln), karten: [{ art, id, anzahl, neu }] (zusammengefasst) }
// fertig(ganzGesehen) wird genau einmal aufgerufen: true = alle Karten aufgedeckt
export function boosterShowZeigen(zustand, daten, fertig) {
  const T = TEXTE.booster;
  const S = TEXTE.belohnung.show;
  // „Neu!“ nur an der ersten Karte eines neu freigeschalteten Eintrags
  const neuOffen = new Set((daten.karten || []).filter((k) => k.neu).map((k) => `${k.art}:${k.id}`));
  const karten = (daten.gezogen || []).map((k) => {
    const schluessel = `${k.art}:${k.id}`;
    const neu = neuOffen.delete(schluessel);
    return { ...k, neu, stufe: stufeVon(k), offen: false };
  });
  const beste = karten.reduce((b, k) => (steine(k.stufe) > steine(b) ? k.stufe : b), 'gewoehnlich');
  document.querySelectorAll('.booster-show').forEach((e) => e.remove());

  const f = document.createElement('div');
  f.className = `truhen-show booster-show licht-${beste}`;
  f.setAttribute('role', 'dialog');
  f.setAttribute('aria-modal', 'true');
  f.setAttribute('aria-label', T.label);
  const bildUrl = esc(boosterBild(daten.booster));
  f.innerHTML = `<div class="bs-buehne">
      <div class="bs-pack bs-schwebt">
        <span class="ts-licht" aria-hidden="true"></span>
        <span class="ts-strahlen" aria-hidden="true"></span>
        <div class="bs-karten-im-pack" aria-hidden="true">${karten.map((k, i) =>
          `<span class="bs-steigt rs-${esc(k.stufe)}" style="--i:${i}"><span class="ts-rueckseite rs-${esc(k.stufe)}"></span></span>`).join('')}</div>
        <div class="bs-koerper" style="clip-path:${koerperPfad()}"><img src="${bildUrl}" alt="" draggable="false"><span class="bs-glanz"></span></div>
        <div class="bs-lasche" style="clip-path:${laschenPfad()}"><img src="${bildUrl}" alt="" draggable="false"></div>
        <span class="bs-riss-hinweis" style="top:${ANIMATION.boosterRissProzent}%" aria-hidden="true"><i></i></span>
      </div>
    </div>
    <div class="bs-faecher" hidden></div>
    <p class="ts-hinweis"></p>
    <div class="bs-knoepfe"><button class="bs-alle" type="button" hidden>${esc(T.alle)}</button><button class="bs-weiter" type="button" hidden>${esc(T.weiter)}</button></div>
    <div class="bs-gross" hidden></div>`;
  const buehne = f.querySelector('.bs-buehne');
  const pack = f.querySelector('.bs-pack');
  const faecher = f.querySelector('.bs-faecher');
  const hinweis = f.querySelector('.ts-hinweis');
  const knopfAlle = f.querySelector('.bs-alle');
  const knopfWeiter = f.querySelector('.bs-weiter');
  const gross = f.querySelector('.bs-gross');
  let phase = 'reissen';
  let sperre = false;
  let tipps = 0;
  let vorbei = false;
  let aktiv = -1; // Karte, die gerade groß gezeigt wird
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
    void hinweis.offsetWidth;
    if (text) hinweis.classList.add('ts-hinweis-neu');
  }

  // ---------- 1. Aufreißen ----------
  function antippen() {
    tipps++;
    pack.classList.remove('bs-ruck');
    void pack.offsetWidth;
    pack.classList.add('bs-ruck');
    pack.style.setProperty('--tipp', String(tipps));
    vibrieren(12 * tipps);
    if (tipps < ANIMATION.boosterTipps) {
      pack.classList.add('bs-angerissen');
      spielen('tipp');
      hinweisSetzen(T.fester);
      return;
    }
    aufreissen();
  }

  function aufreissen() {
    if (phase !== 'reissen') return;
    phase = 'auf';
    sperre = true;
    hinweisSetzen('');
    pack.classList.remove('bs-schwebt', 'bs-angerissen');
    pack.classList.add('bs-auf');
    pack.insertAdjacentHTML('beforeend', `<span class="bs-riss-funken" style="top:${ANIMATION.boosterRissProzent}%">${funken(ANIMATION.truheFunken, 140)}</span>`);
    f.insertAdjacentHTML('beforeend', '<span class="ts-blitz" aria-hidden="true"></span>');
    spielen('boosterReissen');
    vibrieren([20, 30, 50]);
    spaeter(rausSteigen, ANIMATION.boosterReissMs);
  }

  // ---------- 2. Karten steigen raus und fächern sich auf ----------
  function rausSteigen() {
    pack.classList.add('bs-raus');
    spielen('boosterFaecher');
    spaeter(faecherZeigen, ANIMATION.boosterFaecherMs);
  }

  function faecherHtml(k, i) {
    const s = steine(k.stufe);
    return `<button type="button" class="bs-karte st-${s}${k.offen ? ' bs-offen' : ''}" data-nr="${i}"
        style="--i:${i};--r:${((i - (karten.length - 1) / 2) * 9).toFixed(1)}deg" aria-label="${esc(T.karten)}">
      <span class="bs-innen">
        <span class="bs-seite bs-hinten"><span class="ts-rueckseite rs-${esc(k.stufe)}"><span class="rs-kreuz" aria-hidden="true"></span></span></span>
        <span class="bs-seite bs-vorne"><span class="bs-mini">${k.offen ? grosseKarte(zustand, k) : ''}</span>
          ${k.neu ? `<b class="bs-neu">${esc(TEXTE.belohnung.neu)}</b>` : ''}</span>
      </span>
    </button>`;
  }

  function faecherZeigen() {
    phase = 'faecher';
    buehne.hidden = true;
    faecher.hidden = false;
    faecher.innerHTML = karten.map(faecherHtml).join('');
    faecher.classList.add('bs-rein');
    knopfAlle.hidden = false;
    hinweisSetzen(T.karten);
    spaeter(() => { sperre = false; faecher.classList.remove('bs-rein'); }, 600);
  }

  function karteImFaecherOeffnen(i) {
    const el = faecher.querySelector(`.bs-karte[data-nr="${i}"]`);
    if (!el) return;
    const k = karten[i];
    k.offen = true;
    el.querySelector('.bs-mini').innerHTML = grosseKarte(zustand, k);
    el.classList.add('bs-offen');
  }

  function fertigPruefen() {
    if (karten.some((k) => !k.offen)) { hinweisSetzen(T.karten); return; }
    phase = 'fertig';
    knopfAlle.hidden = true;
    knopfWeiter.hidden = false;
    hinweisSetzen('');
  }

  // ---------- 3. Eine Karte groß aufdecken ----------
  function aufdecken(i) {
    const k = karten[i];
    if (!k || k.offen) return;
    const s = steine(k.stufe);
    aktiv = i;
    sperre = true;
    phase = 'spannung';
    faecher.querySelector(`.bs-karte[data-nr="${i}"]`)?.classList.add('bs-gewaehlt');
    gross.hidden = false;
    gross.className = `bs-gross st-${s} licht-${esc(k.stufe)}`;
    gross.innerHTML = `<div class="bs-gross-karte">${s >= 3 ? `<span class="bs-vorahnung rs-${esc(k.stufe)}" aria-hidden="true"></span>` : ''}
      <span class="ts-rueckseite rs-${esc(k.stufe)} bs-gross-hinten"><span class="rs-kreuz" aria-hidden="true"></span></span></div>`;
    hinweisSetzen('');
    const warten = ANIMATION.karteSpannungMs[s] || 0;
    const r = gross.querySelector('.ts-rueckseite');
    if (warten) { r.classList.add('ts-spannung'); vibrieren(10); }
    if (s >= 4) f.classList.add('ts-episch', 'bs-dunkel'); // Episch: Bildschirm wird dunkel, bevor sie sich dreht
    spaeter(() => {
      r.classList.add('ts-dreht');
      spielen(s >= 4 ? 'boosterEpisch' : 'boosterDrehen');
      spaeter(() => {
        phase = 'offen';
        const ausruf = S.ausruf[k.stufe];
        gross.innerHTML = `<div class="ts-offen st-${s}">${s ? '<span class="ts-strahlen" aria-hidden="true"></span>' : ''}
            <div class="ts-karte">${grosseKarte(zustand, k)}</div>
            ${k.neu ? `<span class="neu-banner ts-neu">${esc(TEXTE.belohnung.neueKarte)}</span>` : ''}
            ${ausruf ? `<b class="ts-ausruf ts-ausruf-${esc(k.stufe)}">${esc(ausruf)}</b>` : ''}
            ${s ? funken(ANIMATION.karteFunken, 120 + s * 30) : ''}
          </div>${s >= 4 ? goldregen(ANIMATION.boosterGoldregen) : ''}`;
        if (s >= 3) f.classList.add('ts-episch');
        if (s >= 2) { f.classList.add('ts-beben'); f.insertAdjacentHTML('beforeend', '<span class="ts-blitz" aria-hidden="true"></span>'); }
        vibrieren(ANIMATION.vibration[s]);
        karteImFaecherOeffnen(i);
        hinweisSetzen(TEXTE.belohnung.neueKarteWeiter);
        spaeter(() => { sperre = false; }, ANIMATION.kartePauseMs[s] ?? 250);
      }, ANIMATION.karteDrehenMs / 2);
    }, warten);
  }

  function grossZu() {
    f.classList.remove('ts-beben', 'ts-episch', 'bs-dunkel');
    f.querySelectorAll(':scope > .ts-blitz').forEach((e) => e.remove());
    gross.classList.add('bs-gross-weg');
    faecher.querySelector(`.bs-karte[data-nr="${aktiv}"]`)?.classList.remove('bs-gewaehlt');
    aktiv = -1;
    phase = 'faecher';
    sperre = true;
    spaeter(() => { gross.hidden = true; gross.innerHTML = ''; sperre = false; fertigPruefen(); }, 200);
  }

  // ---------- 4. Alle aufdecken ----------
  function alleAufdecken() {
    if (sperre || phase !== 'faecher') return;
    sperre = true;
    knopfAlle.hidden = true;
    hinweisSetzen('');
    const rest = karten.map((k, i) => (k.offen ? -1 : i)).filter((i) => i >= 0);
    rest.forEach((i, n) => spaeter(() => {
      karteImFaecherOeffnen(i);
      const s = steine(karten[i].stufe);
      spielen(s >= 4 ? 'boosterEpisch' : 'boosterDrehen');
      vibrieren(ANIMATION.vibration[s]);
      if (s >= 2) {
        const el = faecher.querySelector(`.bs-karte[data-nr="${i}"]`);
        el?.insertAdjacentHTML('beforeend', funken(ANIMATION.karteFunken, 70 + s * 15));
        f.classList.remove('ts-beben'); void f.offsetWidth; f.classList.add('ts-beben');
      }
    }, n * ANIMATION.boosterAlleMs));
    spaeter(() => { sperre = false; f.classList.remove('ts-beben'); fertigPruefen(); }, rest.length * ANIMATION.boosterAlleMs + 400);
  }

  // ---------- Bedienung ----------
  let wischX = null;
  pack.addEventListener('pointerdown', (e) => {
    if (phase !== 'reissen') return;
    const r = pack.getBoundingClientRect();
    if (e.clientY - r.top < r.height * 0.5) wischX = e.clientX;
  });
  pack.addEventListener('pointermove', (e) => {
    if (phase !== 'reissen' || wischX === null) return;
    if (Math.abs(e.clientX - wischX) >= ANIMATION.boosterWischPx) { wischX = null; aufreissen(); }
  });
  const wischEnde = () => { wischX = null; };
  pack.addEventListener('pointerup', wischEnde);
  pack.addEventListener('pointercancel', wischEnde);

  f.addEventListener('click', (e) => {
    if (vorbei) return;
    if (e.target.closest('.bs-weiter')) { e.stopPropagation(); if (phase === 'fertig') ende(true); return; }
    if (e.target.closest('.bs-alle')) { e.stopPropagation(); alleAufdecken(); return; }
    if (sperre) return;
    if (phase === 'reissen') { antippen(); return; }
    if (phase === 'offen') { grossZu(); return; }
    if (phase === 'faecher') {
      const k = e.target.closest('.bs-karte');
      if (k && !k.classList.contains('bs-offen')) aufdecken(Number(k.dataset.nr));
    }
  });

  document.body.appendChild(f);
  if (!karten.length) { ende(true); return; }
  hinweisSetzen(T.reissen);
}
