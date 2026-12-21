// ANSICHT: Spielwelt, Vögel (Vogel-Update) (ab 0.36.0 aus welt.js ausgelagert, Aufräumen C1). Keine eigenen Texte, Farben oder Spielwerte.

import { TEXTE } from '../../inhalte/texte.js';
import { VOGEL_FLUG, vogelHtml } from '../../../design/voegel.js';
import { vogelWaehlen, truppGroesse, vogelPauseMs, verfuegbareArten } from '../../logik/voegel.js';
import { serverJetzt } from '../../system/serverzeit.js'; // ab 0.78.0: Nacht-/Dämmerungsvögel
import { ASSETS } from '../../../design/assets.js';
import { esc } from '../format.js';
import { el, weltRuht } from '../dom.js';

// ---------- Vögel (ab 0.33.0, Vogel-Update, Wunsch Lukas) ----------
// Einzelne echte Vogelarten (Stare als kleiner Trupp) fliegen in unregelmäßigen Abständen über den sichtbaren Teil der Welt.
// Antippen → der Vogel hält in der Luft an, über (oder unter) ihm eine Sprechblase mit Name und Funfact; das erste Antippen
// einer Art = entdeckt („NEU!“, aktionen.vogelEntdecken → dauerhaft.voegel). Welche Art und wann: js/logik/voegel.js,
// Häufigkeit: js/inhalte/voegel.js, Größe/Tempo/Flugbild: design/voegel.js, Aussehen: elemente.css „0.33.0 Vögel“.
// Nur ein Zeitgeber und höchstens eine Blase für die ganze App; beim Neubau der Welt wird beides neu gestellt.
// Ohne Bewegung (prefers-reduced-motion) fliegen die Vögel trotzdem (sonst ließe sich nichts entdecken), nur ohne Flügelschlag.
let vogelZeitgeber = null;
let vogelLetzte = null; // id der zuletzt geflogenen Art (dieselbe kommt nicht zweimal hintereinander)
let vogelBlase = null; // offene Sprechblase: { vogel, zu }

// eventKarte (ab 0.72.0): Kurz-Event, dessen Map gebaut wird – dort fliegen nur die Party-Gäste (js/logik/voegel.js)
export function voegelPlanen(welt, ebene, breite, aktionen, erster = false, eventKarte = null) {
  clearTimeout(vogelZeitgeber);
  vogelZeitgeber = setTimeout(() => {
    if (!ebene.isConnected) return;
    // ab 0.54.0: erst die nächste Runde planen – wirft das Losschicken, flogen vorher bis zum Neuaufbau keine Vögel mehr
    voegelPlanen(welt, ebene, breite, aktionen, false, eventKarte);
    if (!weltRuht()) vogelLosschicken(welt, ebene, breite, aktionen, eventKarte);
  }, vogelPauseMs(erster));
}

function vogelLosschicken(welt, ebene, breite, aktionen, eventKarte) {
  // ab 0.63.0: Event-Vögel nur im Event; ab 0.72.0 auf der Kurz-Event-Map nur die Party-Gäste
  const art = vogelWaehlen(Math.random, vogelLetzte, verfuegbareArten(Date.now(), undefined, eventKarte, serverJetzt()));
  const F = VOGEL_FLUG;
  const A = art && F.arten[art.id];
  if (!A || !TEXTE.voegel.arten[art.id]) return;
  vogelLetzte = art.id;
  const zufall = (a, b) => a + Math.random() * (b - a);
  const hoehe = Math.round(A.breite * F.seitenverhaeltnis);
  const w = Math.max(A.breite, F.tippMin), h = Math.max(hoehe, F.tippMin); // Knopf = Tippfläche
  const nachLinks = Math.random() < 0.5;
  const strecke = breite + 2 * w;
  const dauer = zufall(A.flugSek[0], A.flugSek[1]) * 1000 * Math.max(1, breite / F.bezugsBreite);
  const oben = welt.scrollTop + welt.clientHeight * zufall(F.hoeheBereich[0], F.hoeheBereich[1]) - h / 2;
  const steigen = zufall(-F.steigen, F.steigen);
  const [von, bis] = nachLinks ? [breite, -w] : [-w, breite];
  const n = truppGroesse(art);
  for (let i = 0; i < n; i++) {
    const v = el('button', 'vogel' + (nachLinks ? ' nach-links' : ''), vogelHtml(art.id));
    v.type = 'button';
    v.dataset.art = art.id;
    v.dataset.flug = A.flug;
    v.setAttribute('aria-label', TEXTE.voegel.label);
    v.style.width = w + 'px';
    v.style.height = h + 'px';
    v.style.setProperty('--vogel-breite', A.breite + 'px');
    v.style.setProperty('--vogel-hoehe', hoehe + 'px');
    v.style.setProperty('--schlag', A.schlag + 's');
    v.style.setProperty('--nr', i);
    // Trupp: abwechselnd etwas höher/tiefer, die Hinteren starten so viel später, dass sie versatzX px dahinter fliegen
    const versatzY = (i % 2 ? 1 : -1) * Math.ceil(i / 2) * F.trupp.versatzY;
    v.style.top = Math.round(oben + versatzY) + 'px';
    const verzoegerung = i * (F.trupp.versatzX / strecke * dauer + zufall(0, F.trupp.versatzMs));
    v.flug = v.animate(
      [{ transform: `translate(${von}px, 0)` }, { transform: `translate(${bis}px, ${Math.round(steigen)}px)` }],
      { duration: dauer, delay: verzoegerung, easing: 'linear', fill: 'backwards' },
    );
    v.flug.onfinish = () => v.remove();
    // pointerdown statt click: ein fliegendes Ziel ist beim Loslassen schon weitergeflogen (wie beim Pfarrer);
    // click nur für die Tastatur (detail 0)
    v.addEventListener('pointerdown', (e) => { e.preventDefault(); vogelAntippen(v, art.id, welt, ebene, breite, aktionen); });
    v.addEventListener('click', (e) => { if (e.detail === 0) vogelAntippen(v, art.id, welt, ebene, breite, aktionen); });
    ebene.appendChild(v);
  }
}

function vogelAntippen(v, id, welt, ebene, breite, aktionen) {
  const offen = vogelBlase?.vogel === v;
  vogelBlaseZu();
  if (offen || !v.isConnected) return; // zweites Antippen desselben Vogels schließt die Blase
  v.flug?.pause();
  v.classList.add('haelt');
  // ab 0.69.0: für die Quest „Tippe Vögel an“ zählt jeder Vogel nur einmal (vorher: Blase auf/zu = immer wieder)
  const zaehlen = !v.dataset.gezaehlt;
  v.dataset.gezaehlt = '1';
  const r = aktionen?.vogelEntdecken?.(id, zaehlen) || { neu: false };
  const TV = TEXTE.voegel;
  const B = VOGEL_FLUG.blase;
  const mitBild = !!(ASSETS.tradeBlase && ASSETS.tradeZipfel); // Sprechblase in 9 Teilen wie das Trade-Fenster
  const b = el('div', 'vogel-blase' + (mitBild ? ' mit-bild' : '') + (r.neu ? ' neu' : ''), `
    <span class="vogel-blase-kopf"><b class="vogel-blase-name">${esc(TV.arten[id].name)}</b>${r.neu ? `<span class="vogel-neu">${esc(TV.neu)}</span>` : ''}</span>
    <span class="vogel-blase-fakt">${esc(TV.arten[id].fakt)}</span>
    ${r.neu ? `<span class="vogel-blase-zaehler">${esc(TV.entdeckt(r.anzahl, r.gesamt))}</span>` : ''}`);
  b.setAttribute('role', 'status');
  if (mitBild) {
    b.style.setProperty('--vogel-blase-bild', `url("${new URL(ASSETS.tradeBlase, document.baseURI).href}")`);
    b.style.setProperty('--vogel-zipfel-bild', `url("${new URL(ASSETS.tradeZipfel, document.baseURI).href}")`);
  }
  const klemmen = (x, min, max) => Math.max(min, Math.min(max, x));
  const breiteBlase = Math.min(B.breiteMax, breite - 2 * B.rand);
  b.style.width = breiteBlase + 'px';
  b.style.visibility = 'hidden'; // erst messen, dann zeigen
  ebene.appendChild(b);
  // Lage: der Zipfel zeigt auf den Vogel; die Blase bleibt ganz im sichtbaren Teil der Welt (unter den Quests, über der Leiste)
  const er = ebene.getBoundingClientRect();
  const vr = (v.querySelector('.vogel-schlag') || v).getBoundingClientRect();
  const x = vr.left + vr.width / 2 - er.left;
  const links = klemmen(x - breiteBlase / 2, B.rand, breite - B.rand - breiteBlase);
  b.style.left = links + 'px';
  b.style.setProperty('--zipfel-x', klemmen(x - links, B.zipfelRand, breiteBlase - B.zipfelRand) + 'px');
  const hoehe = b.offsetHeight;
  const wr = welt.getBoundingClientRect();
  const quests = document.querySelector('.quests');
  const frei = Math.max(wr.top, quests && !quests.hidden ? quests.getBoundingClientRect().bottom : 0) + B.rand;
  const grenze = wr.bottom - B.rand;
  const platzOben = vr.top - B.zipfel - frei, platzUnten = grenze - (vr.bottom + B.zipfel);
  const unten = platzOben < hoehe && platzUnten > platzOben;
  const obenAmSchirm = klemmen(unten ? vr.bottom + B.zipfel : vr.top - B.zipfel - hoehe, frei, grenze - hoehe);
  b.style.top = Math.round(obenAmSchirm - er.top) + 'px';
  b.classList.toggle('unten', unten);
  b.style.visibility = '';

  const daneben = (e) => { if (!v.contains(e.target)) zu(); }; // Tipp daneben (auch auf die Blase) schließt
  const zeitgeber = setTimeout(() => zu(), B.zeigenMs + (r.neu ? B.neuExtraMs : 0));
  function zu() {
    clearTimeout(zeitgeber);
    document.removeEventListener('pointerdown', daneben, true);
    if (vogelBlase?.vogel === v) vogelBlase = null;
    v.classList.remove('haelt');
    if (v.isConnected) v.flug?.play();
    b.classList.add('zu');
    const weg = () => b.remove();
    if (globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches) weg();
    else { b.addEventListener('animationend', weg, { once: true }); b.addEventListener('animationcancel', weg, { once: true }); }
  }
  document.addEventListener('pointerdown', daneben, true);
  vogelBlase = { vogel: v, zu };
}

export function vogelBlaseZu() {
  vogelBlase?.zu();
  vogelBlase = null;
}

// Zeitgeber der Vögel anhalten (Event-Welt ohne Tiere, aus weltBauen)
export function vogelZeitgeberStoppen() {
  clearTimeout(vogelZeitgeber);
}
