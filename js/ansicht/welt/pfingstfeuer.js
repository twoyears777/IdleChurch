// ANSICHT: Pfingstfeuer des Heiligen Geistes (ab 1.0.0, Wunsch Lukas, Idee Claude G2). Eine Flamme (ein Knopf je Welt) steht
// auf dem Ministry, auf dem sie gerade brennt; Antippen lässt sie weiterspringen (js/logik/geist.js). Liegt sie außerhalb des
// Bildschirms, zeigt der Hinweis-Pfeil hin (hinweis.js, Ziel 'flamme'). Keine eigenen Texte, Farben oder Spielwerte.
import { SYMBOLE, ANIMATION } from '../../../design/aussehen.js';
import { flamme } from '../../logik/geist.js';
import { el, schalten } from '../dom.js';
import { setzen } from '../format.js';
import { T } from './hilfen.js';

export function feuerBauen(aktionen) {
  const knopf = el('button', 'pfingst-flamme', `${SYMBOLE.flamme}<span class="pfingst-zahl"></span>`);
  knopf.type = 'button';
  knopf.hidden = true;
  knopf.addEventListener('click', (e) => { e.stopPropagation(); if (knopf.dataset.id) aktionen.flammeAntippen?.(knopf.dataset.id); });
  return { knopf, zahl: knopf.querySelector('.pfingst-zahl'), id: null, nr: null };
}

// pro Bild: Flamme an das richtige Ministry hängen, Restzeit als CSS-Variable (Flamme wird kleiner)
export function feuerZeigen(ansichten, jetzt) {
  const f = ansichten.feuer;
  if (!f) return;
  const fl = flamme(jetzt);
  const a = fl ? ansichten.get(fl.id) : null;
  // ab 1.23.0: erloschene Flamme bleibt kurz unsichtbar liegen und fängt den zu späten Tipp ab (sonst öffnet er das Ministry)
  if (!a) {
    if (f.id) { f.id = null; f.knopf.dataset.id = ''; f.wegAb = jetzt + ANIMATION.flammeNachMs; f.knopf.classList.add('erloschen'); }
    if (!f.knopf.hidden && jetzt >= (f.wegAb || 0)) f.knopf.hidden = true;
    return;
  }
  schalten(f.knopf, 'hidden', false);
  const neu = f.id !== fl.id;
  if (neu || f.knopf.parentNode !== a.box) {
    f.id = fl.id;
    f.knopf.dataset.id = fl.id;
    a.box.appendChild(f.knopf);
    f.knopf.classList.remove('springt', 'erloschen');
    void f.knopf.offsetWidth;
    f.knopf.classList.add('springt');
  }
  if (f.nr !== fl.nr || neu) {
    f.nr = fl.nr;
    f.dauer = Math.max(1, fl.bis - jetzt);
    setzen(f.zahl, `${fl.nr}/${fl.max}`);
    f.knopf.setAttribute('aria-label', T.flamme(fl.nr, fl.max));
  }
  f.knopf.style.setProperty('--flamme-rest', String(Math.round(Math.max(0, Math.min(1, (fl.bis - jetzt) / f.dauer)) * 100) / 100));
}

// Kamerafahrt zur Flamme (nach dem Entzünden und jedem Sprung). Ab 1.23.0 mit eigener, kurzer Fahrt statt 'smooth' (dort bestimmt
// der Browser die Dauer): höchstens ein fester Anteil der Brenndauer, damit bei kurzen Flammen Zeit zum Tippen bleibt.
let fahrt = 0;
export function flammeHinscrollen(ansichten, id, brenntMs = Infinity) {
  const a = ansichten.get(id);
  const w = ansichten.hinweis?.welt;
  if (!a || !w) return;
  const r = w.getBoundingClientRect();
  const e = a.box.getBoundingClientRect();
  const y = e.top + e.height / 2 - r.top + w.scrollTop;
  const ziel = Math.min(Math.max(y - w.clientHeight / 2, 0), Math.max(0, w.scrollHeight - w.clientHeight));
  const ruhig = !!globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  cancelAnimationFrame(fahrt);
  const von = w.scrollTop;
  const dauer = Math.min(ANIMATION.flammeFahrtMs, brenntMs * ANIMATION.flammeFahrtAnteil);
  if (ruhig || dauer < 30 || Math.abs(ziel - von) < 2) { w.scrollTop = ziel; return; }
  const start = performance.now();
  const bild = (t) => {
    const p = Math.min(1, Math.max(0, (t - start) / dauer));
    w.scrollTop = von + (ziel - von) * (1 - Math.pow(1 - p, 3));
    if (p < 1) fahrt = requestAnimationFrame(bild);
  };
  fahrt = requestAnimationFrame(bild);
}
