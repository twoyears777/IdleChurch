// ANSICHT: Match-Spiel mit Freunden (ab 1.26.0) – Name und Code eintippen, Wartebereich, Ergebnis der Runde. Ablauf: js/matchfreunde.js, Texte: js/inhalte/texte/match.js → freunde.
// Eigene Tastatur, weil die vom Handy nicht zur Bühne passt: Die Bühne liegt immer quer, auch wenn das Handy hochkant gehalten wird.
import { TEXTE } from '../inhalte/texte.js';
import { ASSETS } from '../../design/assets.js';
import { MATCH_BILD } from '../../design/match.js';
import { MATCH_NETZ } from '../inhalte/matchnetz.js';
import { menueZeigen, figurKarten } from './matchmenue.js';
import { esc } from './format.js';

const T = TEXTE.match, F = T.freunde, A = ASSETS.match;
const knopf = (name, text, klasse = '') => `<button class="mt-knopf ${klasse}" data-${name}>${esc(text)}</button>`;

export function freundeZeigen(b, { name, hinweis }, { oeffnen, code, umbenennen, zurueck }) {
  b.hud.hidden = true;
  menueZeigen(b, `<div class="mt-kasten"><h1>${esc(F.knopf)}</h1><p>${esc(F.info)}</p>
    ${hinweis ? `<p class="mt-warnung" role="alert">${esc(hinweis)}</p>` : ''}
    <button class="mt-name" data-umbenennen><span>${esc(F.name)}</span><b>${esc(name)}</b><i>${esc(F.aendern)}</i></button>
    <div class="mt-knoepfe">${knopf('oeffnen', F.oeffnen)}${knopf('code', F.code, 'freunde')}${knopf('zurueck', F.zurueck, 'leise')}</div></div>`, 'hinweis', { oeffnen, code, umbenennen, zurueck });
}

// frage = 'name' | 'code'. fertig(text) bei „Fertig“, beim Code auch von selbst nach dem letzten Zeichen
const REIHEN = ['1234567890', 'QWERTZUIOPÜ', 'ASDFGHJKLÖÄ', 'YXCVBNMß'];
let tippen = null; // für die echte Tastatur am Computer
window.addEventListener('keydown', (e) => { if (!tippen || e.ctrlKey || e.metaKey || e.altKey) return; if (tippen(e.key)) { e.preventDefault(); e.stopImmediatePropagation(); } }, true);
export function tastaturZeigen(b, { frage, text }, { fertig, zurueck }) {
  b.hud.hidden = true;
  const istCode = frage === 'code', lang = istCode ? MATCH_NETZ.codeLang : MATCH_NETZ.nameLang, erlaubt = (z) => (istCode ? MATCH_NETZ.codeZeichen.includes(z) : true);
  const taste = (z) => `<button data-taste="${z}"${erlaubt(z) ? '' : ' disabled'}>${z}</button>`;
  menueZeigen(b, `<div class="mt-tippen"><div class="mt-eingabe"><button class="mt-knopf leise" data-zurueck>${esc(F.zurueck)}</button><span class="mt-feld${istCode ? ' code' : ''}" data-feld aria-live="polite"></span>${knopf('fertig', F.fertig)}</div>
    <div class="mt-tasten">${REIHEN.map((r, i) => `<div>${[...r].map(taste).join('')}${i === 3 ? (istCode ? '' : `<button class="breit" data-taste=" " aria-label="${esc(F.leer)}">${MATCH_BILD.tasten.leer}</button>`) + `<button class="breit" data-weg aria-label="${esc(F.loeschen)}">${MATCH_BILD.tasten.loeschen}</button>` : ''}</div>`).join('')}</div></div>`, 'hinweis', { zurueck: () => { tippen = null; zurueck(); }, fertig: () => ab(), taste: (z) => dazu(z), weg: () => weg() }, '[data-taste]');
  const feld = b.ebene.querySelector('[data-feld]'), ok = b.ebene.querySelector('[data-fertig]');
  const malen = () => {
    const leer = !text;
    feld.classList.toggle('leer', leer);
    if (istCode) feld.innerHTML = Array.from({ length: lang }, (_, i) => `<i${i === text.length ? ' class="hier"' : ''}>${esc(text[i] || '')}</i>`).join(''); else feld.textContent = text || F.nameFrage;
    ok.disabled = istCode ? text.length !== lang : !text.trim();
  };
  const dazu = (z) => {
    if (text.length >= lang || !erlaubt(z.toUpperCase()) || (z === ' ' && (!text || text.endsWith(' ')))) return;
    text += istCode ? z.toUpperCase() : z === 'ß' || (text && !text.endsWith(' ')) ? z.toLowerCase() : z.toUpperCase(); malen(); // Anfangsbuchstaben groß, von selbst
    if (istCode && text.length === lang) ab();
  };
  const weg = () => { text = text.slice(0, -1); malen(); };
  const ab = () => { if (ok.disabled) return; tippen = null; fertig(text.trim()); };
  tippen = (z) => { if (z === 'Backspace') weg(); else if (z === 'Enter' && document.activeElement?.tagName !== 'BUTTON') ab(); else if (/^[a-zäöüß0-9 ]$/i.test(z) && !(z === ' ' && istCode)) dazu(z); else return false; return true; };
  malen();
}

// Wartebereich. lage vom Server: { sitze: [{ name, figur, da, ms }], du, wirt }
let raumTun = {};
export function raumZeigen(b, { code, lage, figuren, figur, plaetze, kopiert, verbunden }, tun) { // tun = { teilen, waehlen, los, verlassen }
  const wirt = lage.sitze[lage.wirt], ms = (s) => (s.da ? (s.ms ? F.ms(s.ms) : '') : F.weg), sitz = (_, i) => {
    const s = lage.sitze[i]; if (!s) return `<span class="mt-sitz frei"><i></i><b>${esc(F.frei)}</b></span>`;
    return `<span class="mt-sitz${i === lage.du ? ' du' : ''}${s.da ? '' : ' fort'}"><i style="background-image:url(${A(s.figur)})"></i><b>${esc(s.name)}</b><em>${esc(ms(s))}</em></span>`;
  };
  const teile = {
    links: `<p class="mt-klein">${esc(F.raum)}</p><h1 class="mt-code">${esc(code)}</h1>
      <div class="mt-knoepfe">${knopf('teilen', kopiert ? F.kopiert : F.teilen, 'freunde')}</div>
      ${lage.wirt === lage.du ? `<div class="mt-knoepfe">${startKnopf('los', T.los, verbunden)}${knopf('verlassen', F.verlassen, 'leise')}</div>` : `<p>${esc(verbunden ? F.warten(wirt?.name || '') : F.wiederVerbinden)}</p><div class="mt-knoepfe">${knopf('verlassen', F.verlassen, 'leise')}</div>`}`,
    sitze: Array.from({ length: plaetze }, sitz).join(''),
    karten: figurKarten(figuren, figur),
    kurz: `${esc(T.figuren[figur].angriff)}<br>${esc(T.figuren[figur].spezial)}`,
  };
  raumTun = tun; b.hud.hidden = true;
  // Nur austauschen, was sich geändert hat: Sonst wäre „Los geht’s“ weg, während der Daumen darauf liegt, nur weil jemand die Figur wechselt
  const alt = b.ebene.querySelector('.raum');
  if (alt) {
    for (const [name, html] of Object.entries(teile)) if (alt.teile[name] !== html) { const e = alt.querySelector(`[data-teil="${name}"]`), fokus = e.contains(document.activeElement); e.innerHTML = html; if (fokus) (e.querySelector('.an') || e.querySelector('button'))?.focus({ preventScroll: true }); }
    alt.teile = teile; return;
  }
  menueZeigen(b, `<div class="mt-start raum"><div class="mt-links" data-teil="links">${teile.links}</div><div class="mt-wahl"><div class="mt-sitze" data-teil="sitze">${teile.sitze}</div><div class="mt-karten" data-teil="karten">${teile.karten}</div><p class="mt-kurz" data-teil="kurz">${teile.kurz}</p></div></div>`, 'start', {});
  const neu = b.ebene.querySelector('.raum'); neu.teile = teile;
  neu.addEventListener('click', (e) => { const k = e.target.closest('button'); if (k && !k.disabled) for (const [name, tu] of Object.entries(raumTun)) if (name in k.dataset) tu(k.dataset[name]); });
}
const startKnopf = (name, text, verbunden) => (verbunden ? knopf(name, text) : knopf(name, F.wiederVerbinden).replace('<button ', '<button disabled '));

// Ergebnis: alle vier Plätze. reihen = [{ platz, name, figur, ko, du }]
export function freundeEndeZeigen(b, { reihen, startest, wirt, verbunden }, { nochmal, raum, verlassen }) {
  b.hud.hidden = true;
  const erster = reihen.find((r) => r.platz === 1), sieg = !!erster?.du;
  menueZeigen(b, `<div class="mt-kasten ende${sieg ? ' sieg' : ''}"><h1>${esc(sieg ? T.sieg : erster ? F.gewinnt(erster.name) : F.zu.ende)}</h1>
    <ol class="mt-ergebnis">${reihen.map((r) => `<li class="${r.du ? 'du' : ''}"><b>${r.platz}</b><i style="background-image:url(${A(r.figur)})"></i><span>${esc(r.name)}</span><em>${esc(F.erledigt(r.ko))}</em></li>`).join('')}</ol>
    ${startest ? '' : `<p>${esc(verbunden ? F.warten(wirt) : F.wiederVerbinden)}</p>`}
    <div class="mt-knoepfe">${startest ? startKnopf('nochmal', T.nochmal, verbunden) : ''}${knopf('raum', F.zumRaum, startest ? 'leise' : '')}${knopf('verlassen', F.verlassen, 'leise')}</div></div>`, 'ende', { nochmal, raum, verlassen });
}

export function freundePauseZeigen(b, { weiter, verlassen }) {
  menueZeigen(b, `<div class="mt-kasten"><h1>${esc(F.laeuftWeiter)}</h1><div class="mt-knoepfe">${knopf('weiter', T.weiter)}${knopf('verlassen', F.verlassen, 'leise')}</div></div>`, 'pause', { weiter, verlassen });
}
