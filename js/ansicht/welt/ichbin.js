// ANSICHT: „ICH BIN“ in der Spielwelt (ab 1.41.0): das Licht auf dem Marktplatz (Weg zur Karte, später die Fähigkeit), Flammen auf allen
// Ministries und Restzeit während „Drei in eins“, danach der Regenbogen bis zum Prestige. Logik: js/logik/ichbin.js.
// Keine eigenen Texte, Farben oder Spielwerte.
import { TEXTE } from '../../inhalte/texte.js';
import { ICHBIN_BILDER, ichbinLichtSvg } from '../../../design/ichbin.js';
import { MARKTPLATZ } from '../../../design/marktplatz.js';
import { SYMBOLE } from '../../../design/aussehen.js';
import { ichbinPhase, ichbinLichter, ichbinWirkung, ichbinFlammeAn } from '../../logik/ichbin.js';
import { el, schalten } from '../dom.js';
import { setzen } from '../format.js';

export function ichbinBauen(ansichten, welt, aktionen) {
  const teile = { aktionen, welt, signatur: null, wirkung: null, licht: null, bogen: null, uhr: null };
  if (ansichten.marktplatz) {
    const licht = el('button', 'ib-licht', ichbinLichtSvg);
    const p = MARKTPLATZ.ichbin;
    licht.type = 'button'; licht.hidden = true;
    licht.style.left = `${p.x * 100}%`; licht.style.top = `${p.y * 100}%`; licht.style.zIndex = String(Math.round(p.y * 100));
    licht.addEventListener('click', () => aktionen.ichbinAntippen?.());
    ansichten.marktplatz.appendChild(licht);
    teile.licht = licht;
  }
  for (const e of document.querySelectorAll('.ib-uhr, .ib-regenbogen')) e.remove(); // die Welt wird neu gebaut
  ansichten.ichbin = teile;
}

function flammeBauen(a, id, aktionen) {
  const f = el('button', 'pfingst-flamme ib-flamme', SYMBOLE.flamme);
  f.type = 'button';
  f.setAttribute('aria-label', TEXTE.ichbin.flamme);
  f.addEventListener('click', (e) => { e.stopPropagation(); aktionen.ichbinFlamme?.(id); });
  a.box.appendChild(f);
  return f;
}

// pro Bild
export function ichbinZeigen(ansichten, zustand, jetzt, ministries) {
  const t = ansichten.ichbin;
  if (!t?.licht) return;
  const phase = ichbinPhase(zustand), w = ichbinWirkung(zustand, jetzt), T = TEXTE.ichbin;
  const brennt = phase === 'da' ? [] : ichbinLichter(zustand).filter((l) => l.brennt).map((l) => l.id);
  const signatur = [phase, w.phase, ...brennt].join('|');
  if (t.signatur !== signatur) {
    t.signatur = signatur;
    const zu = ['aus', 'verborgen'].includes(phase);
    t.licht.hidden = zu;
    t.licht.className = `ib-licht ${phase} w-${w.phase}${brennt.map((id) => ` an-${id}`).join('')}`;
    if (!zu) t.licht.setAttribute('aria-label', T.lichtKnopf[phase]);
  }
  if (t.wirkung !== w.phase) {
    t.wirkung = w.phase;
    document.body.classList.toggle('drei-in-eins', w.phase === 'aktiv');
    const bogen = w.phase === 'aktiv' || w.phase === 'regenbogen';
    if (bogen && !t.bogen) {
      t.bogen = el('span', 'ib-regenbogen', `<img src="${ICHBIN_BILDER.bogen}" alt="" decoding="async">`);
      t.bogen.setAttribute('aria-hidden', 'true');
      t.welt.querySelector('.weg')?.after(t.bogen); // über dem Weg, hinter allem anderen
    } else if (!bogen && t.bogen) { t.bogen.remove(); t.bogen = null; }
    if (w.phase === 'aktiv') document.body.appendChild(t.uhr = el('span', 'ib-uhr', '<i></i><b></b>'));
    else { t.uhr?.remove(); t.uhr = null; }
  }
  if (t.uhr) { setzen(t.uhr.querySelector('b'), T.uhr(Math.ceil(w.rest))); t.uhr.style.setProperty('--anteil', w.anteil.toFixed(2)); }
  for (const m of ministries) {
    const a = ansichten.get(m.id);
    if (!a || (!a.ibFlamme && w.phase !== 'aktiv')) continue;
    if (w.phase !== 'aktiv') { a.ibFlamme.remove(); a.ibFlamme = null; continue; }
    a.ibFlamme = a.ibFlamme || flammeBauen(a, m.id, t.aktionen);
    schalten(a.ibFlamme, 'hidden', !(zustand.lauf.ministries[m.id]?.stufe > 0));
    const an = ichbinFlammeAn(zustand, m.id, jetzt);
    if (a.ibFlamme.classList.contains('erloschen') === an) a.ibFlamme.classList.toggle('erloschen', !an);
  }
}

// Marktplatz-Licht in die Bildmitte holen
export function ichbinHinscrollen(ansichten) {
  const l = ansichten.ichbin?.licht, w = ansichten.ichbin?.welt;
  if (!l || !w || l.hidden) return;
  const r = w.getBoundingClientRect(), e = l.getBoundingClientRect();
  w.scrollTo({ top: Math.max(0, e.top + e.height / 2 - r.top + w.scrollTop - w.clientHeight / 2), behavior: 'auto' });
}
