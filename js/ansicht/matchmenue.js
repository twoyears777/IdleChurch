// ANSICHT: Match-Spiel (ab 1.26.0) – Bühne, Anzeige während der Runde (Daumenkreise, Ansagen) und die Menüs davor und danach.
// Texte: js/inhalte/texte/match.js, Aussehen: design/elemente-17t-match.css. Gezeichnet wird in js/ansicht/match.js.
import { TEXTE } from '../inhalte/texte.js';
import { ASSETS } from '../../design/assets.js';
import { MATCH_BILD, MATCH_BEDIENUNG, MATCH_ZEICHEN, MATCH_SPERRE } from '../../design/match.js';
import { tippSperre } from '../logik/tippsperre.js';
import { ansagenReihe, RANG } from '../logik/matchansagen.js';
import { posaunen } from '../logik/match.js';
import { TEILEN } from '../inhalte/teilen.js';
import { esc } from './format.js';

const A = ASSETS.match;
const T = TEXTE.match;
// Nur auf der Seite für Eingeladene (ab 1.26.2): Wer ohne Idle Church mitspielt, findet sonst keinen Datenschutz. In der App steht der Link in den Einstellungen. Neues Fenster, damit der Raum offen bleibt
const RECHT = 'allein' in document.documentElement.dataset ? `<a class="mt-recht" href="${TEILEN.link}rechtliches/#datenschutz" target="_blank" rel="noopener">${esc(TEXTE.einstellungen.rechtliches)}</a>` : '';
// Testphase: Hinweis, dass Runden gemeldet werden (js/system/matchmeldung.js). Klein in der Ecke, auf der Startseite und im Raum
export const datenHinweis = (an) => (an ? `<small class="mt-daten">${esc(T.daten)}</small>` : '');
// Zeichen auf den Knöpfen: Angriff und Spezial je Figur
const ZEICHEN = { mose: ['welle', 'saeule'], paulus: ['hering', 'zelt'], jakob: ['griff', 'fest'], isaak: ['krug', 'brunnen'] };

const amComputer = !!globalThis.matchMedia?.('(hover: hover) and (pointer: fine)').matches; // Maus und Tastatur: andere Hinweise am Anfang
const sperre = tippSperre(MATCH_SPERRE.ende), beendenSperre = tippSperre(MATCH_SPERRE.ende);
let ton = { an: () => false, umschalten() {} };
// Lautsprecher auf der Startseite, im Raum und in der Pause (ab 1.29.0, Go Lukas 28.12.2026). Ein Tipp schaltet alle sichtbaren um
const tonBild = () => (ton.an() ? zeichen('ton') : zeichen('tonAus'));
export const tonKnopf = (klasse = '') => `<button class="mt-rund ${klasse}" data-ton aria-label="${esc(T.ton)}" aria-pressed="${ton.an()}">${tonBild()}</button>`;
export function matchBuehneBauen(eltern, klang = ton) { // klang = { an(), umschalten() }
  ton = klang;
  const e = document.createElement('div');
  e.className = 'mt-buehne';
  e.innerHTML = `<canvas data-mt-bild></canvas>
    <div class="mt-hud" data-mt-hud hidden>
      <div class="mt-oben"><button class="mt-pause" data-mt-pause aria-label="${esc(T.pauseLabel)}"><i></i><i></i></button>
        <span class="mt-uebrig" data-mt-uebrig></span>
        <span class="mt-posaunen" data-mt-posaunen role="img"></span></div>
      <div class="mt-ansage" data-mt-ansage aria-live="polite"></div><div class="mt-netz" data-mt-netz hidden></div><div class="mt-zuschauer" data-mt-zuschauer hidden></div>
      <button class="mt-knopf haupt mt-beenden" data-mt-beenden hidden>${esc(T.freunde.beenden)}</button>
      <div class="mt-stick links" data-mt-links><i></i></div><div class="mt-stick rechts" data-mt-rechts><i><span class="mt-zeichen" data-mt-angriff></span></i><svg class="mt-schuesse" viewBox="-60 -60 120 120" data-mt-schuesse aria-hidden="true"></svg></div>
      <div class="mt-spezial" data-mt-spezial aria-label="${esc(T.spezialLabel)}"><span class="mt-fuellung" data-mt-fuellung></span><span class="mt-zeichen" data-mt-spezialbild></span></div>
      <div class="mt-hilfe links" data-mt-hilfel hidden>${esc(amComputer ? T.hilfeLaufenTasten : T.hilfeLaufen)}</div><div class="mt-hilfe rechts" data-mt-hilfer hidden>${esc(amComputer ? T.hilfeZielenMaus : T.hilfeZielen)}</div>
    </div>
    <div class="mt-ebene" data-match-ebene></div>`;
  eltern.append(e);
  const teil = (n) => e.querySelector(`[data-mt-${n}]`), menues = e.querySelector('[data-match-ebene]');
  // Liegt noch ein anderer Daumen auf dem Bildschirm, kommt vom Handy kein „click“: Dann zählt das Loslassen (ab 1.29.0)
  menues.addEventListener('pointerup', (f) => { const k = f.pointerType === 'touch' && !f.isPrimary && f.target.closest?.('button'); if (k && !k.disabled && k.contains(document.elementFromPoint(f.clientX, f.clientY))) k.click(); });
  // Am Rundenende tippt mancher noch auf Angriff, und genau dort steht „Nochmal“
  menues.addEventListener('click', (f) => { if (sperre.haelt(performance.now())) { f.stopPropagation(); f.preventDefault(); } }, true);
  menues.addEventListener('click', (f) => { if (!f.target.closest('[data-ton]')) return; ton.umschalten(); for (const k of menues.querySelectorAll('[data-ton]')) { k.innerHTML = tonBild(); k.setAttribute('aria-pressed', String(ton.an())); } });
  return { wurzel: e, beenden: teil('beenden'), leinwand: teil('bild'), hud: teil('hud'), ebene: menues, uebrig: teil('uebrig'), posaunen: teil('posaunen'), ansage: teil('ansage'), netz: teil('netz'), zuschauer: teil('zuschauer'),
    links: teil('links'), rechts: teil('rechts'), schuesse: teil('schuesse'), angriff: teil('angriff'), spezial: teil('spezial'), fuellung: teil('fuellung'), spezialbild: teil('spezialbild'), hilfeL: teil('hilfel'), hilfeR: teil('hilfer'), pause: teil('pause') };
}

// Bühne immer quer: Hält das Handy hochkant fest, wird sie um 90 Grad gedreht. → { breite, hoehe, gedreht }
export function matchBuehneMessen(b) {
  const gedreht = innerHeight > innerWidth;
  const luecke = gedreht ? parseFloat(document.documentElement.style.getPropertyValue('--luecke-unten')) || 0 : 0; // js/system/bildschirm.js
  const breite = gedreht ? innerHeight + luecke : innerWidth, hoehe = gedreht ? innerWidth : innerHeight;
  b.wurzel.style.width = `${breite}px`; b.wurzel.style.height = `${hoehe}px`;
  b.wurzel.classList.toggle('gedreht', gedreht);
  b.wurzel.style.transform = gedreht ? `translateX(${hoehe}px) rotate(90deg)` : 'none';
  b.knoepfe = null; // Orte der Knöpfe neu messen
  return { breite, hoehe, gedreht };
}

const setzen = (e, text) => { if (e.textContent !== text) e.textContent = text; };

// Deine Schüsse als Bogen am Angriffsknopf, von links nach rechts über den Daumen: je Schuss ein Stück, das sich beim Nachladen füllt
function schuesseBauen(b, n) {
  const stueck = 180 / n, ort = (grad) => `${(52 * Math.cos(grad * Math.PI / 180)).toFixed(2)} ${(52 * Math.sin(grad * Math.PI / 180)).toFixed(2)}`;
  const pfad = (k, art) => `<path class="${art}" pathLength="100" d="M${ort(180 + k * stueck + 5)}A52 52 0 0 1 ${ort(180 + (k + 1) * stueck - 5)}"/>`;
  b.schuesse.innerHTML = Array.from({ length: n }, (_, k) => pfad(k, 'rand') + pfad(k, 'leer') + pfad(k, 'voll')).join('');
  b.schussTeile = [...b.schuesse.querySelectorAll('.voll')];
}
// frei = Schüsse, die noch keiner getippt hat; der nächste füllt sich in Zwanzigsteln (nicht jedes Bild neu zeichnen)
function schuesseZeigen(b, p, w, wartet, gesperrt) {
  const frei = p.vorrat - wartet, laedt = p.vorrat < w.angriffe ? Math.floor(p.laden / (w.ladenSek * w.takt) * 20) * 5 : 0;
  b.schussTeile.forEach((e, k) => {
    const voll = k < frei ? 100 : k === frei ? laedt : 0, s = `${voll} 200`;
    if (e.dataset.s !== s) { e.dataset.s = s; e.style.strokeDasharray = s; e.classList.toggle('laedt', voll < 100); }
  });
  const leer = gesperrt || frei <= 0; if (b.rechts.classList.contains('leer') !== leer) b.rechts.classList.toggle('leer', leer);
}
// Wie viele Posaunen schon erklungen sind: ein Horn und je Posaune ein Punkt. Nach der letzten verschwindet die Anzeige.
export const HORN = '<svg viewBox="0 0 40 26" aria-hidden="true"><path d="M2 18.5 4.500 23C19 27.500 34 22 38.500 6.500L23.500 2.500C22.500 12 15 17.500 2 18.500Z"/><ellipse class="loch" cx="31" cy="4.500" rx="7.700" ry="2.600" transform="rotate(15 31 4.5)"/></svg>';
function posaunenZeigen(b, z) {
  const n = posaunen(z), von = z.w.posaunen.anzahl, s = `${n}/${von}`, e = b.posaunen;
  if (e.dataset.s === s) return;
  if (e.childElementCount !== von + 1) e.innerHTML = HORN + '<i></i>'.repeat(von);
  e.dataset.s = s; e.setAttribute('aria-label', T.posaunenLabel(n, von)); e.classList.toggle('weg', n >= von);
  [...e.querySelectorAll('i')].forEach((p, k) => p.classList.toggle('an', k < n));
  e.classList.remove('blaest'); if (n) { void e.offsetWidth; e.classList.add('blaest'); }
}
// Gedrückt, aber nichts da: Der Knopf wackelt kurz
export function matchWackeln(b, spezial) { const e = spezial ? b.spezial : b.rechts; e.classList.remove('wackelt'); void e.offsetWidth; e.classList.add('wackelt'); }

export function matchHudStart(b, art) {
  const [a, s] = ZEICHEN[art];
  b.angriff.className = `mt-zeichen ${a}`; b.angriff.style.backgroundImage = `url(${A(a)})`;
  b.spezialbild.className = `mt-zeichen ${s}`; b.spezialbild.style.backgroundImage = `url(${A(s)})`;
  b.rechts.classList.toggle('isaak', art === 'isaak'); b.rechts.classList.remove('wackelt'); b.spezial.classList.remove('wackelt');
  b.netz.hidden = b.zuschauer.hidden = b.beenden.hidden = true; b.hud.classList.remove('schaut');
  reihe.leeren(); b.knoepfe = null; b.hud.hidden = false; b.ebene.innerHTML = ''; b.ebene.classList.remove('an');
}

const reihe = ansagenReihe();
let gezeigt = null;
// art = Aussehen (mt-ansage.<art>), rang = Schlüssel aus RANG: Wichtigeres geht vor (js/logik/matchansagen.js)
export const matchAnsage = (rang, text, art = '', ms = MATCH_BILD.dauer.hinweisMs) => reihe.dazu({ text, art, ms, rang: RANG[rang] }, performance.now());
function ansageZeigen(b) {
  const a = reihe.jetzt(performance.now()), neu = a ? a.text + a.art : null;
  if (neu === gezeigt) return;
  gezeigt = neu;
  b.ansage.className = `mt-ansage ${a ? a.art : ''}`; b.ansage.textContent = a ? a.text : '';
  if (a) { void b.ansage.offsetWidth; b.ansage.classList.add('da'); }
}

// Mit Freunden: kleines Schild bei schlechter Verbindung (netz) und wem man nach dem Ausscheiden zuschaut (wem). '' = nichts
// beenden = nur noch Bots übrig: „Runde beenden“ steht da, wo man eben noch geschossen hat, deshalb die Tipp-Sperre
export function matchBeendenBei(b, tun) {
  const los = () => { if (!b.beenden.hidden && !beendenSperre.haelt(performance.now())) tun(); };
  b.beenden.addEventListener('click', los); b.beenden.addEventListener('pointerup', (e) => { if (e.pointerType === 'touch' && !e.isPrimary) los(); });
}
export function matchNetzZeigen(b, netz, wem, beenden = false) {
  if (b.beenden.hidden === beenden) { b.beenden.hidden = !beenden; if (beenden) beendenSperre.an(performance.now()); }
  for (const [e, text] of [[b.netz, netz], [b.zuschauer, wem]]) { if (e.hidden !== !text) e.hidden = !text; if (text) setzen(e, text); }
  if (b.hud.classList.contains('schaut') !== !!wem) b.hud.classList.toggle('schaut', !!wem);
}
// Jedes Bild: nur schreiben, was sich geändert hat
export function matchHudZeigen(b, z, stand, hilfe, unterKnopf, wartet, gesperrt) { // wartet = getippte Schüsse, die gleich fliegen; gesperrt = 3, 2, 1 läuft noch
  const ich = z.p[0], w = z.w, voll = Math.min(1, ich.spezial / w.spezial.treffer);
  if (b.schussTeile?.length !== w.angriffe) schuesseBauen(b, w.angriffe);
  schuesseZeigen(b, ich, w, wartet, gesperrt);
  setzen(b.uebrig, T.uebrig(z.p.filter((p) => !p.platz || p.platz === 1).length));
  posaunenZeigen(b, z);
  const grad = `${Math.round(voll * 100)}%`;
  if (b.fuellung.style.height !== grad) b.fuellung.style.height = grad;
  if (b.spezial.classList.contains('bereit') !== voll >= 1) b.spezial.classList.toggle('bereit', voll >= 1);
  const drauf = !!stand.ziel?.spezial; if (b.spezial.classList.contains('gedrueckt') !== drauf) b.spezial.classList.toggle('gedrueckt', drauf);
  for (const [e, s] of [[b.links, stand.lauf && !stand.lauf.taste ? stand.lauf : null], [b.rechts, stand.ziel && !stand.ziel.spezial ? stand.ziel : null]]) {
    if (e.classList.contains('an') !== !!s) e.classList.toggle('an', !!s);
    const ort = s ? `translate(${s.x0}px, ${s.y0}px)` : '', knauf = s ? `translate(${Math.max(-MATCH_BEDIENUNG.radius, Math.min(MATCH_BEDIENUNG.radius, s.dx))}px, ${Math.max(-MATCH_BEDIENUNG.radius, Math.min(MATCH_BEDIENUNG.radius, s.dy))}px)` : '';
    if (e.style.transform !== ort) e.style.transform = ort;
    if (e.firstElementChild.style.transform !== knauf) e.firstElementChild.style.transform = knauf;
  }
  if (b.hilfeL.hidden === hilfe) { b.hilfeL.hidden = !hilfe; b.hilfeR.hidden = !hilfe; }
  // Steht jemand unter einem Knopf, wird der Knopf durchsichtig
  if (!b.knoepfe) b.knoepfe = [[b.links, 52, stickMitte], [b.rechts, 52, stickMitte], [b.spezial, 30, spezialMitte]].map(([e, r, mitte]) => [e, r, ...(e === b.spezial ? mitte(b) : mitte(e))]);
  for (const [e, r, x, y] of b.knoepfe) { const s = e === b.links ? stand.lauf : e === b.rechts ? stand.ziel : null, drunter = unterKnopf(z, s && !s.taste ? s.x0 : x, s && !s.taste ? s.y0 : y, r); if (e.classList.contains('drunter') !== drunter) e.classList.toggle('drunter', drunter); }
  ansageZeigen(b);
}

const stickMitte = (e) => { const an = e.classList.contains('an'); e.classList.remove('an'); const ort = [e.offsetLeft, e.offsetTop]; e.classList.toggle('an', an); return ort; };
export const spezialMitte = (b) => [b.spezial.offsetLeft + b.spezial.offsetWidth / 2, b.spezial.offsetTop + b.spezial.offsetHeight / 2];

// ---------- Menüs ----------
let tastatur = false; // zuletzt Tastatur statt Finger oder Maus? Nur dann bekommt ein Knopf den Fokus (sonst stünde am Handy ein Rahmen da)
window.addEventListener('keydown', () => { tastatur = true; }, true);
window.addEventListener('pointerdown', () => { tastatur = false; }, true);
export function menueZeigen(b, html, klasse, knoepfe, zuerst = '.mt-knopf') {
  const frisch = klasse === 'ende' && !b.ebene.matches('.an.ende'); if (klasse !== 'ende') sperre.aus(); else if (frisch) sperre.an(performance.now());
  b.ebene.className = `mt-ebene an ${klasse}${frisch ? ' frisch' : ''}`; b.ebene.innerHTML = html + RECHT;
  const ort = b.ebene.firstElementChild, fokus = () => { if (tastatur && ort?.isConnected) ort.querySelector(zuerst)?.focus({ preventScroll: true }); }; // mit Tastatur geht es beim wichtigsten Knopf weiter
  if (klasse === 'ende') setTimeout(fokus, MATCH_SPERRE.ende.erstMs); else fokus(); // am Rundenende drückt mancher noch die Leertaste zum Schießen: Die soll das Ergebnis nicht gleich wegklicken
  for (const [name, tun] of Object.entries(knoepfe)) for (const k of b.ebene.querySelectorAll(`[data-${name}]`)) k.addEventListener('click', () => tun(k.dataset[name]));
}

// ---------- Bausteine der Menüs (Wunsch Lukas 27.12.2026: aufgebaut wie im Genre üblich) ----------
// Gelb = hier geht es weiter (höchstens ein Knopf je Bildschirm), Blau = mit Freunden, Braun = alles andere. Links oben zurück, rechts unten weiter.
export const zeichen = (name) => `<svg class="mt-svg" viewBox="0 0 24 24" aria-hidden="true"><path d="${MATCH_ZEICHEN[name]}"/></svg>`;
export const rundKnopf = (name, bild, text, klasse = '') => `<button class="mt-rund ${klasse}" data-${name} aria-label="${esc(text)}">${bild}</button>`;
const LOGO = `<img class="mt-logo" src="${A('logo')}" alt="${esc(T.titel)}">`, FRAGE = rundKnopf('hilfe', '<b>?</b>', T.hilfe.knopf);
export const heldBild = (figur) => `<img class="mt-held-bild" src="${A(`${figur}-gross`)}" alt="">`;

export function matchHinweis(b, text, beiKirche, beiNochmal = null, name = T.kirche) { // name = Text auf dem Knopf, wenn er einmal nicht zur Kirche führt
  b.hud.hidden = true;
  menueZeigen(b, `<div class="mt-kasten">${LOGO}<p class="mt-gross">${esc(text)}</p>${beiKirche ? `<div class="mt-knoepfe">${beiNochmal ? `<button class="mt-knopf" data-nochmal>${esc(T.nochmal)}</button>` : ''}<button class="mt-knopf leise" data-${name === T.kirche ? 'kirche' : 'anders'}>${esc(name)}</button></div>` : ''}</div>`, 'hinweis', { kirche: beiKirche, anders: beiKirche, nochmal: beiNochmal });
}

// Regeln in vier Bildern. Liegt über dem Menü, das darunter weiterläuft. dann = null: nur ansehen
export function matchHilfe(b, dann = null) {
  const H = T.hilfe, brot = `<img src="${A('manna')}" alt="">`, e = document.createElement('div'); e.className = 'mt-regeln';
  const feld = (bild, text) => `<li><span>${bild}</span>${esc(text)}</li>`;
  e.innerHTML = `<div class="mt-tafel" role="dialog" aria-label="${esc(H.knopf)}"><div class="mt-tafelkopf"><h1>${esc(H.knopf)}</h1>${rundKnopf('hilfezu', zeichen('zu'), H.zu, 'zu')}</div>
    <ul>${feld(brot + brot + brot, H.leben)}${feld(`${brot}<b>+1</b>`, H.manna)}${feld(`${HORN}<img src="${A('mauer2')}" alt="">`, H.posaune)}${feld(zeichen('krone'), H.sieg)}</ul>
    ${dann ? `<button class="mt-knopf" data-hilfelos>${esc(T.los)}</button>` : ''}</div>`;
  for (const k of b.ebene.children) k.inert = true; // sonst wandert die Tabulatortaste ins Menü dahinter
  const zu = () => { e.remove(); for (const k of b.ebene.children) k.inert = false; }; b.ebene.append(e);
  e.addEventListener('click', (k) => { if (k.target.closest('[data-hilfelos]')) { zu(); dann(); } else if (k.target === e || k.target.closest('[data-hilfezu]')) zu(); });
  if (tastatur) (e.querySelector('.mt-knopf') || e.querySelector('.mt-rund')).focus({ preventScroll: true });
}

export const figurKarten = (figuren, figur) => figuren.map((id) => `<button class="mt-karte${id === figur ? ' an' : ''}" data-waehlen="${id}" aria-pressed="${id === figur}"><img class="mt-figur" src="${A(`${id}-gross`)}" alt=""><b>${esc(T.figuren[id].name)}</b></button>`).join('');
let vorgeladen = null; // die großen Bilder der anderen Figuren, damit beim Umschalten nichts aufblitzt
export function matchStartZeigen(b, { figur, stand, figuren, bots, gewechselt, daten, rueckweg }, { los, waehlen, kirche, freunde, rueckweg: zurueck }) { // freunde = null: kein Server, kein Knopf. rueckweg = Code des Raums, aus dem man geflogen ist
  b.hud.hidden = true;
  vorgeladen = vorgeladen || figuren.map((id) => { const i = new Image(); i.src = A(`${id}-gross`); return i; });
  const kann = [T.figuren[figur].angriff, T.figuren[figur].spezial].map((t, i) => { const [name, was] = t.split(': '); return `<span class="mt-kann ${figur}${i ? ' spezial' : ''}"><i><span class="mt-zeichen ${ZEICHEN[figur][i]}" style="background-image:url(${A(ZEICHEN[figur][i])})"></span></i><span><b>${esc(name)}</b>${esc(was)}</span></span>`; }).join('');
  menueZeigen(b, `<div class="mt-lobby">
    <div class="mt-seite links"><h1 class="mt-marke">${LOGO}<span class="mt-test">${esc(T.test)}</span></h1><div class="mt-karten vier" role="group" aria-label="${esc(T.figurWahl)}">${figurKarten(figuren, figur)}</div></div>
    <div class="mt-held${gewechselt ? ' neu' : ''}">${heldBild(figur)}<b>${esc(T.figuren[figur].name)}</b></div>
    <div class="mt-seite rechts"><div class="mt-leiste">${stand.siege ? `<span class="mt-pokal">${zeichen('pokal')}${esc(T.siege(stand.siege))}</span>` : ''}${tonKnopf()}${FRAGE}${rundKnopf('kirche', zeichen('kirche'), T.kirche)}</div>
      <div class="mt-koennen">${kann}</div>
      <div class="mt-tun">${rueckweg ? `<button class="mt-knopf leise" data-los>${esc(T.spielen)} ${esc(T.gegner(bots))}</button><button class="mt-knopf haupt rueckweg" data-rueckweg>${esc(T.freunde.rueckweg)}<small>${esc(T.freunde.rueckwegInfo)}</small></button></div></div></div>` : `${freunde ? `<button class="mt-knopf freunde" data-freunde>${zeichen('freunde')}${esc(T.freunde.knopf)}</button>` : ''}<button class="mt-knopf haupt" data-los>${esc(T.spielen)}<small>${esc(T.gegner(bots))}</small></button></div></div></div>`}${datenHinweis(daten)}`, 'start',
  { los: stand.runden ? los : () => matchHilfe(b, los), waehlen, kirche, freunde, rueckweg: zurueck, hilfe: () => matchHilfe(b) }, gewechselt ? '.mt-karte.an' : '.mt-knopf.haupt');
}

export const pausenKopf = (titel) => `<div class="mt-pausenkopf"><h1>${esc(titel)}</h1>${tonKnopf()}</div>`;
export function matchPauseZeigen(b, { weiter, kirche }) {
  menueZeigen(b, `<div class="mt-tafel schmal">${pausenKopf(T.pause)}<button class="mt-knopf haupt" data-weiter>${esc(T.weiter)}</button><button class="mt-knopf leise" data-kirche>${zeichen('kirche')}${esc(T.kirche)}</button></div>`, 'pause', { weiter, kirche });
}
export const matchMenueZu = (b) => { b.ebene.className = 'mt-ebene'; b.ebene.innerHTML = ''; };

export function matchEndeZeigen(b, { platz, von, ko, treffer, sek, stand }, { nochmal, waehlen, kirche }) {
  b.hud.hidden = true;
  const wert = (name, w) => `<span class="mt-wert"><b>${esc(String(w))}</b><span>${esc(name)}</span></span>`;
  menueZeigen(b, `<div class="mt-schluss${platz === 1 ? ' sieg' : ''}"><div class="mt-held">${heldBild(stand.figur)}</div><div class="mt-schluss-text"><h1>${esc(platz === 1 ? T.sieg : T.platz(platz, von))}</h1><p>${esc(T.trost[platz] || T.trost.sonst)}</p>
    <div class="mt-werte">${wert(T.werte.ko, ko)}${wert(T.werte.treffer, treffer)}${wert(T.werte.dauer, T.sekunden(sek))}</div>
    <p class="mt-bilanz">${esc(T.bilanz(stand.runden, stand.siege))}</p>
    <div class="mt-knoepfe">${rundKnopf('kirche', zeichen('kirche'), T.kirche)}<button class="mt-knopf leise" data-waehlen>${esc(T.waehlen)}</button><button class="mt-knopf haupt" data-nochmal>${esc(T.nochmal)}</button></div></div></div>`, 'ende', { nochmal, waehlen, kirche }, '.mt-knopf.haupt');
}
