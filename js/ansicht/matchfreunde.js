// ANSICHT: Match-Spiel mit Freunden (ab 1.26.0) – Name und Code eintippen, Wartebereich, Ergebnis der Runde. Ablauf: js/matchfreunde.js, Texte: js/inhalte/texte/match.js → freunde.
// Eigene Tastatur, weil die vom Handy nicht zur Bühne passt: Die Bühne liegt immer quer, auch wenn das Handy hochkant gehalten wird.
import { TEXTE } from '../inhalte/texte.js';
import { ASSETS } from '../../design/assets.js';
import { MATCH_BILD } from '../../design/match.js';
import { MATCH_NETZ } from '../inhalte/matchnetz.js';
import { menueZeigen, figurKarten, zeichen, rundKnopf, tonKnopf, pausenKopf, heldBild, matchHilfe, datenHinweis } from './matchmenue.js';
import { esc } from './format.js';

const T = TEXTE.match, F = T.freunde, A = ASSETS.match;
const knopf = (name, text, klasse = '') => `<button class="mt-knopf ${klasse}" data-${name}>${esc(text)}</button>`;

export function freundeZeigen(b, { name, hinweis }, { oeffnen, code, umbenennen, zurueck }) {
  b.hud.hidden = true;
  const wahl = (tun, bild, text, info, klasse) => `<button class="mt-wahlknopf ${klasse}" data-${tun}><i>${bild}</i><b>${esc(text)}</b><span>${esc(info)}</span></button>`;
  menueZeigen(b, `<div class="mt-tafel"><div class="mt-tafelkopf">${rundKnopf('zurueck', zeichen('zurueck'), F.zurueck)}<h1>${esc(F.knopf)}</h1><button class="mt-name" data-umbenennen aria-label="${esc(`${F.name}: ${name}. ${F.aendern}`)}"><span>${esc(F.name)}</span><b>${esc(name)}</b></button></div>
    <div class="mt-wahlen">${wahl('oeffnen', zeichen('plus'), F.oeffnen, F.oeffnenInfo, 'haupt')}${wahl('code', '#', F.code, F.codeInfo, 'freunde')}</div>
    ${hinweis ? `<p class="mt-warnung" role="alert">${esc(hinweis)}</p>` : `<p>${esc(F.info)}</p>`}</div>`, 'hinweis', { oeffnen, code, umbenennen, zurueck }, '[data-oeffnen]');
}

// frage = 'name' | 'code'. fertig(text) bei „Fertig“, beim Code auch von selbst nach dem letzten Zeichen
const REIHEN = ['1234567890', 'QWERTZUIOPÜ', 'ASDFGHJKLÖÄ', 'YXCVBNMß'];
let tippen = null; // für die echte Tastatur am Computer
window.addEventListener('keydown', (e) => { if (!tippen || e.ctrlKey || e.metaKey || e.altKey) return; if (tippen(e.key)) { e.preventDefault(); e.stopImmediatePropagation(); } }, true);
export function tastaturZeigen(b, { frage, text }, { fertig, zurueck }) {
  b.hud.hidden = true;
  const istCode = frage === 'code', lang = istCode ? MATCH_NETZ.codeLang : MATCH_NETZ.nameLang, erlaubt = (z) => (istCode ? MATCH_NETZ.codeZeichen.includes(z) : true);
  const taste = (z) => `<button data-taste="${z}"${erlaubt(z) ? '' : ' disabled'}>${z}</button>`;
  menueZeigen(b, `<div class="mt-tippen"><div class="mt-eingabe">${rundKnopf('zurueck', zeichen('zurueck'), F.zurueck)}<span class="mt-feld${istCode ? ' code' : ''}" data-feld aria-live="polite" aria-label="${esc(istCode ? F.codeFrage : F.nameFrage)}"></span>${knopf('fertig', F.fertig, 'haupt')}</div>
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

// Wartebereich. lage vom Server: { sitze: [{ name, figur, da, ms }], du, wirt, wartung }
let raumTun = {};
export function raumZeigen(b, { code, lage, figuren, figur, plaetze, kopiert, verbunden }, tun) { // tun = { teilen, waehlen, los, verlassen }
  const wirt = lage.sitze[lage.wirt], ms = (s) => (s.da ? (s.ms ? F.ms(s.ms) : '') : F.weg), sitz = (_, i) => {
    const s = lage.sitze[i]; if (!s) return `<button class="mt-sitz frei" data-teilen><i>${zeichen('plus')}</i><b>${esc(F.einladen)}</b><em>${esc(F.frei)}</em></button>`; // freier Platz: antippen = Link schicken
    return `<span class="mt-sitz${i === lage.du ? ' du' : ''}${s.da ? '' : ' fort'}">${i === lage.wirt ? zeichen('krone') : ''}${heldBild(s.figur)}<b>${esc(s.name)}</b><em>${esc(ms(s))}</em></span>`;
  };
  const teile = {
    kopf: `${rundKnopf('verlassen', zeichen('zurueck'), F.verlassen)}<span class="mt-schild"><span>${esc(F.raum)}</span><b class="mt-code">${esc(code)}</b></span><button class="mt-knopf freunde" data-teilen>${zeichen('teilen')}${esc(kopiert || F.teilen)}</button>${tonKnopf('ganzrechts')}${rundKnopf('hilfe', '<b>?</b>', T.hilfe.knopf)}`,
    tun: lage.wartung ? `<p>${esc(F.wartung)}</p>` : lage.wirt === lage.du ? startKnopf('los', T.los, verbunden) : `<p>${esc(verbunden ? F.warten(wirt?.name || '') : F.wiederVerbinden)}</p>`,
    sitze: Array.from({ length: plaetze }, sitz).join(''),
    daten: datenHinweis(lage.daten),
    karten: figurKarten(figuren, figur),
    kurz: `${esc(T.figuren[figur].angriff)}<br>${esc(T.figuren[figur].spezial)}`,
  };
  raumTun = { ...tun, hilfe: () => matchHilfe(b) }; b.hud.hidden = true;
  // Nur austauschen, was sich geändert hat: Sonst wäre „Los geht’s“ weg, während der Daumen darauf liegt, nur weil jemand die Figur wechselt
  const alt = b.ebene.querySelector('.raum');
  if (alt) {
    for (const [name, html] of Object.entries(teile)) if (alt.teile[name] !== html) { const e = alt.querySelector(`[data-teil="${name}"]`), fokus = e.contains(document.activeElement); e.innerHTML = html; if (fokus) (e.querySelector('.an') || e.querySelector('button'))?.focus({ preventScroll: true }); }
    alt.teile = teile; return;
  }
  menueZeigen(b, `<div class="raum"><div class="mt-raumkopf" data-teil="kopf">${teile.kopf}</div><div class="mt-sitze" data-teil="sitze">${teile.sitze}</div><div class="mt-raumfuss"><div class="mt-karten" role="group" aria-label="${esc(T.figurWahl)}" data-teil="karten">${teile.karten}</div><p class="mt-kurz" data-teil="kurz">${teile.kurz}</p><div class="mt-raumtun" data-teil="tun">${teile.tun}</div></div><div data-teil="daten">${teile.daten}</div></div>`, 'start', {}, '.mt-knopf.haupt');
  const neu = b.ebene.querySelector('.raum'); neu.teile = teile;
  neu.addEventListener('click', (e) => { const k = e.target.closest('button'); if (k && !k.disabled) for (const [name, tu] of Object.entries(raumTun)) if (name in k.dataset) tu(k.dataset[name]); });
}
const startKnopf = (name, text, verbunden) => (verbunden ? knopf(name, text, 'haupt') : knopf(name, F.wiederVerbinden, 'haupt').replace('<button ', '<button disabled '));

// Ergebnis: alle vier Plätze. reihen = [{ platz, name, figur, ko, du }]
export function freundeEndeZeigen(b, { reihen, startest, wirt, verbunden, neuDa, wartung }, { neuladen, nochmal, raum, verlassen }) { // neuDa = der Server ist schon neuer als diese Seite, wartung = es startet gerade nichts
  b.hud.hidden = true; const halt = neuDa ? F.zu.version : wartung ? F.wartung : ''; startest = startest && !halt;
  const erster = reihen.find((r) => r.platz === 1), sieg = !!erster?.du;
  menueZeigen(b, `<div class="mt-schluss${sieg ? ' sieg' : ''}">${erster ? `<div class="mt-held">${heldBild(erster.figur)}</div>` : ''}<div class="mt-schluss-text freunde${halt ? ' halt' : ''}"><h1>${esc(sieg ? T.sieg : erster ? F.gewinnt(erster.name) : F.zu.ende)}</h1>
    <ol class="mt-ergebnis">${reihen.map((r) => `<li class="${r.du ? 'du' : ''}"><b>${r.platz}</b><i style="background-image:url(${A(r.figur)})"></i><span>${esc(r.name)}</span><em>${esc(F.erledigt(r.ko))}</em></li>`).join('')}</ol>
    ${startest ? '' : `<p>${esc(halt || (verbunden ? F.warten(wirt) : F.wiederVerbinden))}</p>`}
    <div class="mt-knoepfe">${rundKnopf('verlassen', zeichen('zurueck'), F.verlassen)}${neuDa ? knopf('neuladen', F.neuLaden, 'haupt') : knopf('raum', F.zumRaum, startest ? 'leise' : 'haupt')}${startest ? startKnopf('nochmal', T.nochmal, verbunden) : ''}</div></div></div>`, 'ende', { neuladen, nochmal, raum, verlassen }, '.mt-knopf.haupt');
}

export function freundePauseZeigen(b, { weiter, verlassen }) {
  menueZeigen(b, `<div class="mt-tafel schmal">${pausenKopf(F.laeuftWeiter)}${knopf('weiter', T.weiter, 'haupt')}${knopf('verlassen', F.verlassen, 'leise')}</div>`, 'pause', { weiter, verlassen });
}
