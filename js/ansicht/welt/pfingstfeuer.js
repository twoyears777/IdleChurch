// ANSICHT: Pfingstfeuer des Heiligen Geistes (ab 1.0.0, Wunsch Lukas, Idee Claude G2). Eine Flamme (ein Knopf je Welt) steht
// auf dem Ministry, auf dem sie gerade brennt; Antippen lässt sie weiterspringen (js/logik/geist.js). Liegt sie außerhalb des
// Bildschirms, zeigt der Hinweis-Pfeil hin (hinweis.js, Ziel 'flamme'). Keine eigenen Texte, Farben oder Spielwerte.
import { SYMBOLE } from '../../../design/aussehen.js';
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
  schalten(f.knopf, 'hidden', !a);
  if (!a) { f.id = null; f.knopf.dataset.id = ''; return; }
  const neu = f.id !== fl.id;
  if (neu || f.knopf.parentNode !== a.box) {
    f.id = fl.id;
    f.knopf.dataset.id = fl.id;
    a.box.appendChild(f.knopf);
    f.knopf.classList.remove('springt');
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

// Kamerafahrt zur Flamme (nach dem Entzünden und jedem Sprung)
export function flammeHinscrollen(ansichten, id) {
  const a = ansichten.get(id);
  const w = ansichten.hinweis?.welt;
  if (!a || !w) return;
  const r = w.getBoundingClientRect();
  const e = a.box.getBoundingClientRect();
  const y = e.top + e.height / 2 - r.top + w.scrollTop;
  const ziel = Math.min(Math.max(y - w.clientHeight / 2, 0), Math.max(0, w.scrollHeight - w.clientHeight));
  const ruhig = !!globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  w.scrollTo({ top: ziel, behavior: ruhig ? 'auto' : 'smooth' });
}
