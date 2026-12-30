// ANSICHT: Event-Lauf (ab 0.24.0, Weihnachts-Event) – Kopfzeile, Leiste, Quests, Tempo-Knopf, Fenster (Kalender, Eventseite,
// Rangliste, Geschenk), Deko-Bereich und Schneefall. Setzt nur zusammen: Texte aus texte.js → events.<id>, Bilder/Plätze aus
// design/eventwelt.js, Regeln aus js/logik/eventlauf.js. Aussehen in design/elemente.css (Abschnitt „Event-Lauf“).
import { TEXTE } from '../inhalte/texte.js';
import { eventTexte } from './eventtexte.js';
import { SYMBOLE, QUEST_SYMBOLE, ANIMATION } from '../../design/aussehen.js';
import { EVENT_WELT, EVENT_SYMBOLE, eventDekoBild } from '../../design/eventwelt.js';
import { questFertig, questAnteil } from '../logik/quests.js';
import { questPause, SELBST_SPIELEN } from '../logik/archequests.js'; // ab 1.25.0
import { MINISPIEL_ARTEN } from '../logik/minispiele.js'; // ab 1.33.0
import { tempoStatus } from '../logik/tempo.js';
import { tuerZustand, tuerInhalt, nachholenPreis, kalenderBereit } from '../logik/eventlauf.js';
import { charakterFuer } from '../inhalte/mitarbeiter/index.js';
import { zeitMs } from '../logik/events.js';
import { ASSETS, bild } from '../../design/assets.js';
import { zahl, setzen, esc, prozent, restZeit } from './format.js';
import { htmlAbgleichen } from './abgleich.js';
import { schalten } from './dom.js'; // ab 0.60.0
import { unterFensterVerbergen, unterFensterZeigen } from './welt/sicht.js'; // ab 1.18.0

const T = (event) => eventTexte(event); // ab 0.66.0: mit Zeiten, auch für wiederholte Events

// ---------- Kopfzeile, Leiste, Quests, Tempo ----------
export function eventRahmenBauen(kopf, leiste, aktionen, event) {
  const E = T(event);
  // ab 0.24.1 (Wunsch Lukas): oben links ein Knopf „Zurück zum Spiel“ statt des Symbols in der Leiste
  kopf.innerHTML = `
    <button class="event-zurueck" data-kopf="zurueck"><span class="ez-pfeil">${SYMBOLE.zurueck}</span><span class="ez-text">${esc(E.zurueckSpiel)}</span></button>
    <button class="waehrung spenden sterne" aria-label="${esc(E.sterne)}">
      <span class="w-symbol">${SYMBOLE.spenden}</span>
      <div class="w-text"><span class="w-wert" data-wert="sterne">0</span><span class="w-name"><span class="w-pro-sek"></span></span></div>
    </button>`;
  kopf.querySelector('[data-kopf="zurueck"]').addEventListener('click', aktionen.zurueck);
  const knoepfe = [
    event.kalender ? ['kalender', EVENT_SYMBOLE.kalender, aktionen.kalenderOeffnen] : null, // ab 0.50.0: nur mit Kalender
    ['info', EVENT_SYMBOLE.info, aktionen.infoOeffnen],
    ['rangliste', SYMBOLE.rangliste, aktionen.ranglisteOeffnen],
  ].filter(Boolean);
  leiste.innerHTML = knoepfe.map(([k, sym]) => `<button class="leiste-knopf haupt" data-leiste="${k}"><span>${sym}</span><small>${esc(E.leiste[k])}</small></button>`).join('');
  leiste.addEventListener('click', (e) => {
    const k = e.target.closest('[data-leiste]');
    const eintrag = k && knoepfe.find((x) => x[0] === k.dataset.leiste);
    if (eintrag) eintrag[2]();
  });
  const tempo = document.createElement('button');
  tempo.className = 'tempo-knopf';
  tempo.dataset.phase = 'bereit';
  tempo.innerHTML = `<span class="tempo-bild">${SYMBOLE.tempoKnopf}</span>
    <svg class="tempo-ring" viewBox="0 0 40 40" aria-hidden="true"><circle class="tempo-ring-vg" cx="20" cy="20" r="18" pathLength="100"/></svg>
    <span class="tempo-faktor">${esc(TEXTE.tempo.faktorLabel)}</span><span class="tempo-zeit"></span>`;
  tempo.setAttribute('aria-label', TEXTE.tempo.knopf);
  tempo.addEventListener('click', aktionen.tempoStarten);
  document.body.appendChild(tempo);
  // ab 0.51.0 (Wunsch Lukas: „48h-Countdown“): Uhr unter den Quests, nur bei Events mit countdown: true
  let uhr = null;
  if (event.countdown) {
    uhr = document.createElement('div');
    uhr.className = 'ev-uhr';
    uhr.innerHTML = `<span class="ev-uhr-symbol">${SYMBOLE.uhr}</span><span class="ev-uhr-text"></span>`;
    document.body.appendChild(uhr);
  }
  const questLeiste = document.createElement('div');
  questLeiste.className = 'quests';
  const quests = [0, 1, 2].map((i) => {
    const q = document.createElement('button');
    q.className = 'quest';
    q.innerHTML = `<span class="quest-titel"></span>
      <span class="quest-unten"><span class="quest-symbol"></span><span class="quest-balken"><i></i><span class="quest-stand"></span></span></span>
      <span class="quest-truhe">${EVENT_SYMBOLE.geschenk}</span>`;
    q.addEventListener('click', () => aktionen.questTruheOeffnen(i));
    questLeiste.appendChild(q);
    return { knopf: q, art: null, symbol: q.querySelector('.quest-symbol'), titel: q.querySelector('.quest-titel'),
      fuellung: q.querySelector('.quest-balken i'), stand: q.querySelector('.quest-stand') };
  });
  document.body.appendChild(questLeiste);
  return {
    event, quests, tempo, tempoZeit: tempo.querySelector('.tempo-zeit'),
    sterne: kopf.querySelector('[data-wert="sterne"]'), proSek: kopf.querySelector('.w-pro-sek'),
    kalenderKnopf: leiste.querySelector('[data-leiste="kalender"]'),
    uhrText: uhr?.querySelector('.ev-uhr-text') || null,
  };
}

// Countdown bis zum Ende (vor dem echten Start, also in der Testphase: bis zum Start), Format Std:Min:Sek
function countdownText(event, jetzt = Date.now()) {
  const C = T(event).countdown;
  const start = zeitMs(event.start), vorStart = jetzt < start;
  const sek = Math.max(0, Math.floor(((vorStart ? start : zeitMs(event.ende)) - jetzt) / 1000));
  const zz = (n) => String(n).padStart(2, '0');
  const t = `${Math.floor(sek / 3600)}:${zz(Math.floor(sek / 60) % 60)}:${zz(sek % 60)}`;
  return vorStart ? C.bald(t) : C.laeuft(t);
}

const QUEST_SYMBOL_EVENT = { schlitten: () => SYMBOLE.karren, geschenke: () => QUEST_SYMBOLE.truhen,
  paare: (e) => bild(ASSETS.eventUi(e.bilder, 'quest-paare'), ''), laternen: (e) => bild(ASSETS.eventUi(e.bilder, 'quest-laterne'), ''), // ab 1.25.0 (Arche Noah)
  stapeln: (e) => bild(ASSETS.eventUi(e.bilder, 'quest-stapeln'), ''), // ab 1.31.0 (Turmbau zu Babel)
  fangen: (e) => bild(ASSETS.eventUi(e.bilder, 'quest-fangen'), '') }; // ab 1.32.0 (Turmbau zu Babel, statt Wimmelbild)
// ab 1.33.0: die sechs Minispiele der Events David, Speisung und Jona, Bild ui/quest-<art>.webp des Events
for (const art of MINISPIEL_ARTEN) QUEST_SYMBOL_EVENT[art] = (e) => bild(ASSETS.eventUi(e.bilder, 'quest-' + art), '');
const QUEST_ZUM_TIPPEN = SELBST_SPIELEN; // ab 1.25.0: antippen startet die Quest (js/event.js → questTippen); beim Elefanten nur mit Kisten

const restUhr = (ms) => `${Math.floor(ms / 60000)}:${String(Math.floor(ms / 1000) % 60).padStart(2, '0')}`;

export function eventRahmenAktualisieren(r, stand, proSek, jetzt = Date.now()) {
  const E = T(r.event);
  setzen(r.sterne, zahl(stand.lauf.spenden));
  setzen(r.proSek, proSek > 0 ? ' ' + TEXTE.proSekunde(zahl(proSek)) : '');
  if (r.uhrText) setzen(r.uhrText, countdownText(r.event, jetzt));
  r.kalenderKnopf?.classList.toggle('hinweis', kalenderBereit(stand, r.event, jetzt));
  r.quests.forEach((el, i) => {
    const q = stand.lauf.quests?.[i];
    if (!q) return;
    if (el.art !== q.art) {
      el.art = q.art;
      el.symbol.innerHTML = (QUEST_SYMBOL_EVENT[q.art]?.(r.event) ?? QUEST_SYMBOLE[q.art]) || '';
      setzen(el.titel, E.quests.titel[q.art] || '');
    }
    const fertig = questFertig(stand, i);
    el.knopf.classList.toggle('fertig', fertig);
    const pause = questPause(q, jetzt); // ab 1.25.0: ruht kurz nach dem Abholen
    const spielbar = !fertig && !pause && (QUEST_ZUM_TIPPEN.includes(q.art) || (q.art === 'schlitten' && !!r.event.elefantKisten));
    schalten(el.knopf, 'disabled', !fertig && !spielbar);
    el.knopf.classList.toggle('spielbar', spielbar);
    el.knopf.classList.toggle('pause', pause > 0);
    const breite = prozent(questAnteil(stand, i), 1) + '%';
    if (el.fuellung.style.width !== breite) el.fuellung.style.width = breite;
    const text = pause ? E.quests.pause(restUhr(pause)) : TEXTE.quests.stand(zahl(Math.floor(q.stand)), zahl(q.ziel));
    setzen(el.stand, fertig ? TEXTE.quests.fertig : text);
    const label = fertig ? TEXTE.quests.oeffnen : `${E.quests.titel[q.art]} ${text}`;
    if (el.knopf.getAttribute('aria-label') !== label) el.knopf.setAttribute('aria-label', label);
  });
  const s = tempoStatus(stand, jetzt);
  if (r.tempo.dataset.phase !== s.phase) { r.tempo.dataset.phase = s.phase; r.tempo.disabled = s.phase !== 'bereit'; }
  setzen(r.tempoZeit, s.phase === 'bereit' ? '' : TEXTE.tempo.rest(s.rest));
  if (s.phase !== 'bereit') r.tempo.style.setProperty('--tempo-anteil', (s.phase === 'aktiv' ? 1 - s.anteil : s.anteil).toFixed(3));
}

// ---------- Deko-Bereich unten und Schneefall ----------
export function eventBereichBauen(event) {
  const W = EVENT_WELT[event.bilder];
  return (bereich) => {
    for (const t of W?.teile || []) {
      const e = document.createElement('span');
      e.className = 'markt-deko event-deko ' + t.bild;
      e.innerHTML = eventDekoBild(t.bild);
      e.style.width = t.breite + 'px';
      if (t.rechts !== undefined) { e.style.left = 'auto'; e.style.right = t.rechts + 'px'; e.style.transform = 'translate(0, -100%)'; } // fester Abstand zum rechten Rand
      else if (t.links !== undefined) e.style.left = t.links + 'px'; // ab 0.25.0: Mitte in px vom linken Rand
      else e.style.left = (t.x * 100) + '%';
      // ab 0.25.0: unten = Unterkante in px über dem Bereichsboden (sonst y als Anteil von oben)
      e.style.top = t.unten !== undefined ? `calc(100% - ${t.unten}px)` : (t.y * 100) + '%';
      e.style.zIndex = String(t.unten !== undefined ? Math.max(1, 100 - Math.round(t.unten / 3)) : Math.round(t.y * 100));
      bereich.appendChild(e);
    }
  };
}

export function schneeBauen(event) {
  const n = EVENT_WELT[event.bilder]?.schneeflocken || 0;
  if (!n) return;
  const schnee = document.createElement('div');
  schnee.className = 'schneefall';
  schnee.setAttribute('aria-hidden', 'true');
  for (let i = 0; i < n; i++) {
    const f = document.createElement('i');
    f.style.setProperty('--x', (Math.random() * 100).toFixed(1) + '%');
    const F = EVENT_WELT[event.bilder].flocke;
    const zwischen = ([a, b]) => a + Math.random() * (b - a);
    f.style.setProperty('--dauer', zwischen(F.dauerSek).toFixed(1) + 's');
    f.style.setProperty('--verzoegerung', (-zwischen(F.dauerSek)).toFixed(1) + 's');
    f.style.setProperty('--groesse', zwischen(F.groesse).toFixed(1));
    f.style.setProperty('--wehen', zwischen(F.wehen).toFixed(0));
    if (F.farben) f.style.setProperty('--farbe', F.farben[i % F.farben.length]); // ab 0.50.0: Konfetti (Rave Night)
    schnee.appendChild(f);
  }
  document.body.appendChild(schnee);
}

// ---------- Fenster ----------
let offen = null; // { art, daten, blatt, hg, html }
export function eventFensterArt() { return offen?.art || null; }
export function eventSchliessen() {
  if (!offen) return;
  offen.hg.remove(); offen.blatt.remove(); offen = null;
  weltRuhe(false);
}
// ab 1.18.0 (Stabilität/Performance, wie im Hauptspiel seit 0.56.0/1.16.1/1.17.1): Solange ein Event-Fenster (Kalender, Info,
// Rangliste) offen ist, steht die Event-Welt still (body.fenster-auf, elemente-15-animationen.css) und was unter dem Fenster
// liegt, wird nicht gezeichnet (sicht.js). Vorher liefen Welt, Schnee und Schleier unter dem Fenster voll weiter.
function weltRuhe(an, blatt) {
  if (typeof document === 'undefined') return;
  document.body.classList.toggle('fenster-auf', an);
  if (an) unterFensterVerbergen(blatt); else unterFensterZeigen();
}
function fenster(ebene, art, daten, aktionen) {
  eventSchliessen();
  const hg = document.createElement('div');
  hg.className = 'hintergrund';
  hg.addEventListener('click', eventSchliessen);
  const blatt = document.createElement('div');
  blatt.className = 'blatt event-blatt';
  blatt.dataset.art = 'event-' + art;
  blatt.addEventListener('click', (e) => {
    if (e.target.closest('.schliessen') || e.target.closest('[data-ok]')) return eventSchliessen();
    const tuer = e.target.closest('[data-tuer]');
    if (tuer && !tuer.disabled) return aktionen.tuerOeffnen(Number(tuer.dataset.tuer));
    if (e.target.closest('[data-abholen]')) return aktionen.belohnungAbholen?.();
    if (e.target.closest('[data-zu-einstellungen]')) return aktionen.zurueck();
  });
  ebene.append(hg, blatt);
  offen = { art, daten, hg, blatt, html: '' };
  weltRuhe(true, blatt);
}
// Fenster-Kopf im Menü-Stil (Holzleiste, Titel mit Kontur); mitBanner = Event-Banner hinter dem Titel
function kopfHtml(symbol, titel, mitBanner = false) {
  const t = `<h2 class="ev-titel">${esc(titel)}</h2>`;
  return `<div class="ev-kopf">${mitBanner ? `<span class="ev-banner">${EVENT_SYMBOLE.banner}${t}</span>` : `<span class="ev-symbol">${symbol}</span>${t}`}
    <button class="schliessen" aria-label="${esc(TEXTE.rangliste.schliessen)}">${SYMBOLE.schliessen}</button></div>`;
}

export function kalenderOeffnen(ebene, aktionen) { fenster(ebene, 'kalender', null, aktionen); }
export function infoOeffnen(ebene, aktionen) { fenster(ebene, 'info', null, aktionen); }
export function eventRanglisteOeffnen(ebene, aktionen, daten) { fenster(ebene, 'rangliste', daten, aktionen); }
// Quest-Geschenk öffnen (Hotfix 0.26.1, Wunsch Lukas): kein Fenster mehr, sondern Animation wie bei der Quest-Truhe –
// das Geschenk springt auf der Quest-Karte auf, die Sterne fliegen zum Sterne-Zähler oben, der kurz pulsiert.
export function geschenkZumKonto(r, i, betrag) {
  const q = r.quests[i]?.knopf;
  if (!q || !(betrag > 0)) return;
  const start = (q.querySelector('.quest-truhe') || q).getBoundingClientRect();
  const kasten = r.sterne.closest('.waehrung');
  const ziel = (kasten.querySelector('.w-symbol') || kasten).getBoundingClientRect();
  const x = start.left + start.width / 2, y = start.top + start.height / 2;
  const pop = document.createElement('div');
  pop.className = 'geschenk-pop';
  pop.innerHTML = EVENT_SYMBOLE.geschenk;
  pop.style.setProperty('--x', x + 'px');
  pop.style.setProperty('--y', y + 'px');
  pop.style.setProperty('--dauer', ANIMATION.geschenkAufMs + 'ms');
  document.body.appendChild(pop);
  setTimeout(() => pop.remove(), ANIMATION.geschenkAufMs);
  setTimeout(() => {
    const f = document.createElement('div');
    f.className = 'segen-flieger sterne-flieger';
    f.innerHTML = `<span class="sf-symbol">${SYMBOLE.spenden}</span><span class="sf-zahl">+${esc(zahl(betrag))}</span>`;
    f.style.setProperty('--x', x + 'px');
    f.style.setProperty('--y', y + 'px');
    f.style.setProperty('--dx', (ziel.left + ziel.width / 2 - x) + 'px');
    f.style.setProperty('--dy', (ziel.top + ziel.height / 2 - y) + 'px');
    f.style.setProperty('--dauer', ANIMATION.segenZumKontoMs + 'ms');
    document.body.appendChild(f);
    setTimeout(() => {
      f.remove();
      kasten.classList.remove('puls');
      void kasten.offsetWidth; // Animation neu starten
      kasten.classList.add('puls');
    }, ANIMATION.segenZumKontoMs);
  }, ANIMATION.geschenkFlugNachMs);
}

// Geschenk/Belohnung: daten = { titel, zeilen: [text] }
export function geschenkOeffnen(ebene, aktionen, daten) { fenster(ebene, 'geschenk', daten, aktionen); }
// Rangliste-Belohnung im normalen Spiel: daten = { event, platz, staffel, status }
export function eventBelohnungOeffnen(ebene, aktionen, daten) { fenster(ebene, 'belohnung', daten, aktionen); }

function kalenderHtml(stand, event, ministries, jetzt) {
  const E = T(event).kalender;
  const preis = nachholenPreis(stand, event, ministries);
  const tueren = event.kalender.tuerchen.map((_, i) => {
    const n = i + 1;
    const z = tuerZustand(stand, event, n, jetzt);
    let innen = `<b class="tuer-nr">${n}</b>`;
    if (z === 'offen') {
      const t = tuerInhalt(stand, event, ministries, n);
      innen += `<span class="tuer-inhalt">${t.karte ? SYMBOLE.karte : t.segen ? SYMBOLE.segen : SYMBOLE.spenden}</span>`;
    } else if (z === 'verpasst') innen += `<span class="tuer-preis">${SYMBOLE.spenden}${esc(E.nachholen(zahl(preis)))}</span>`;
    const kann = z === 'heute' || (z === 'verpasst' && stand.lauf.spenden >= preis);
    return `<button class="tuer ${z}${n === event.kalender.tuerchen.length ? ' letzte' : ''}" data-tuer="${n}" ${kann ? '' : 'disabled'}
      aria-label="${esc(E.geoeffnet(n))}">${innen}</button>`;
  }).join('');
  return `${kopfHtml(EVENT_SYMBOLE.kalender, E.titel)}
    <div class="kalender-gitter">${tueren}</div>`; // ab 0.24.1 (Wunsch Lukas): keine Texte im Kalender
}

// Eventseite (ab 0.24.1, Wunsch Lukas: „wie eine Event-Seite aus einem Game, in meinem Design“): Banner, Countdown,
// Erklärung auf dunklem Holz, Belohnungs-Staffeln als Panels mit Pokal und den möglichen Top-Karten
const PLATZ_SYMBOL = ['platz1', 'platz2', 'platz3', 'medaille', 'geschenk'];
function miniKarte(id, anzahl = '') {
  const c = charakterFuer(id);
  if (!c) return '';
  return `<span class="ev-mini selten-${esc(c.seltenheit || 'gewoehnlich')}"><span class="ev-mini-bild">${bild(ASSETS.mitarbeiter(id), '')}</span>
    ${anzahl ? `<b class="ev-mini-zahl">${esc(anzahl)}</b>` : ''}<small class="ev-mini-name">${esc(c.name)}</small></span>`;
}
function zufallKarten(seltenheit, text) {
  return `<span class="ev-zufall"><span class="ev-mini ev-verdeckt selten-${esc(seltenheit)}"><b>?</b></span><span class="ev-zufall-text">${esc(text)}</span></span>`;
}
function staffelnHtml(event) {
  const I = T(event).info;
  let von = 1;
  return `<div class="ev-staffeln">${event.belohnungen.map((b, i) => {
    const karten = [
      // ultra seltene: eine davon zufällig – als Gruppe mit einer Zahl
      // ab 0.98.2 (Wunsch Lukas): verdeckte Karte + „n zufällige … Karten“ statt aller möglichen Charaktere (sah aus wie „diese Karten n-mal“)
      b.ultra ? zufallKarten('ultraSelten', I.ultra(b.ultra)) : '',
      // ab 0.83.0: zufällige epische Karten – als Gruppe aller epischen Charaktere mit einer Zahl
      b.episch ? zufallKarten('episch', I.episch(b.episch)) : '',
      ...(b.je ? event.charaktere.map((id) => miniKarte(id, I.mal(b.je))) : []),
      ...Object.entries(b.karten || {}).map(([id, n]) => miniKarte(id, I.mal(n))), // ab 0.50.0: feste Karten
    ].join('');
    const z = `<div class="ev-staffel" data-platz="${i}">
      <span class="ev-pokal">${EVENT_SYMBOLE[PLATZ_SYMBOL[i]] || EVENT_SYMBOLE.geschenk}</span>
      <div class="ev-staffel-inhalt"><b class="ev-platz">${esc(I.platz(von, b.bis))}</b>
        <span class="ev-segen">${SYMBOLE.segen}<b>${esc(zahl(b.segen))}</b></span>
        <span class="ev-karten">${karten}</span></div></div>`;
    von = (b.bis ?? von) + 1;
    return z;
  }).join('')}</div>`;
}

function infoHtml(event, jetzt = Date.now()) {
  const I = T(event).info;
  const rest = restZeit(zeitMs(event.ranglisteEnde) - jetzt);
  return `${kopfHtml(null, I.titel, true)}
    <div class="ev-countdown">${SYMBOLE.uhr}<span>${esc(I.endetIn(rest.tage, rest.stunden))}</span></div>
    <div class="ev-text">${I.absaetze.map((a) => `<p>${esc(a)}</p>`).join('')}</div>
    <h3 class="ev-zwischen">${esc(I.belohnungenTitel)}</h3>
    ${staffelnHtml(event)}
    <p class="ev-fuss">${esc(I.nurLogin)} ${esc(I.ende)}</p>`;
}

function ranglisteHtml(event, daten) {
  const R = TEXTE.rangliste, E = T(event).rangliste;
  let inhalt;
  if (daten.status === 'laedt') inhalt = `<p class="rangliste-hinweis">${esc(R.laedt)}</p>`;
  else if (daten.status === 'fehler') inhalt = `<p class="rangliste-hinweis">${esc(R.fehler)}</p>`;
  else if (!daten.liste.length) inhalt = `<p class="rangliste-hinweis">${esc(R.leer)}</p>`;
  else {
    inhalt = `<div class="rangliste-kopf"><span>${esc(R.name)}</span><span>${esc(E.sterne)}</span></div>
      <ol class="rangliste-liste">${daten.liste.map((e) => `<li class="zeile rang-zeile${e.ich ? ' ich' : ''}${e.platz <= 3 ? ' oben' + e.platz : ''}">
        <span class="rang-platz">${esc(R.platz(e.platz))}</span>
        <div class="z-text"><b>${esc(e.ich ? R.du(e.spitzname) : e.spitzname)}</b></div>
        <span class="sz-wert">${SYMBOLE.spenden} ${zahl(e.sterne)}</span></li>`).join('')}</ol>`;
  }
  const ohne = daten.hatName ? '' : `<div class="zeile rang-ohne-name"><div class="z-text"><b>${esc(R.ohneName)}</b></div></div>`;
  const vorbei = daten.vorbei ? `<p class="event-hinweis">${esc(E.vorbei)}</p>` : '';
  return `${kopfHtml(SYMBOLE.rangliste, E.titel)}${vorbei}${ohne}${inhalt}`;
}

function geschenkHtml(daten) {
  return `<div class="event-geschenk">
    <span class="geschenk-gross truhe-offen">${daten.symbol || EVENT_SYMBOLE.geschenk}</span>
    <h2 class="karte-titel">${esc(daten.titel)}</h2>
    ${daten.zeilen.map((z) => `<p class="event-text">${esc(z)}</p>`).join('')}
    <button class="segen-knopf breit-knopf" data-ok>${esc(daten.ok)}</button></div>`;
}

function belohnungHtml(daten) {
  const B = T(daten.event).belohnung, I = T(daten.event).info, s = daten.staffel;
  const teile = [I.segen(zahl(s.segen)), s.ultra ? I.ultra(s.ultra) : '', s.episch && I.episch ? I.episch(s.episch) : '', s.je ? I.je(s.je) : '',
    ...Object.entries(s.karten || {}).map(([id, n]) => (I.karte ? I.karte(n, charakterFuer(id)?.name || id) : ''))].filter(Boolean); // ab 0.83.0
  return `<div class="event-geschenk">
    <span class="geschenk-gross">${SYMBOLE.rangliste}</span>
    <h2 class="karte-titel">${esc(B.titel)}</h2>
    <p class="event-text">${esc(B.text(daten.platz))}</p>
    ${teile.map((t) => `<p class="event-text"><b>${esc(t)}</b></p>`).join('')}
    ${daten.status === 'fehler' ? `<p class="event-hinweis">${esc(B.fehler)}</p>` : ''}
    <button class="segen-knopf breit-knopf" data-abholen ${daten.status === 'laedt' ? 'disabled' : ''}>${esc(B.abholen)}</button></div>`;
}

// Offenes Fenster neu zeichnen (aus der Spielschleife, ca. 4× pro Sekunde)
export function eventFensterAktualisieren(stand, event, ministries, jetzt = Date.now()) {
  if (!offen) return;
  const html = offen.art === 'kalender' ? kalenderHtml(stand, event, ministries, jetzt)
    : offen.art === 'info' ? infoHtml(event, jetzt)
      : offen.art === 'rangliste' ? ranglisteHtml(event, offen.daten)
        : offen.art === 'belohnung' ? belohnungHtml(offen.daten)
          : geschenkHtml(offen.daten);
  if (html !== offen.html) { offen.html = html; htmlAbgleichen(offen.blatt, html); }
}

// Zeilen für das Geschenk-Fenster eines Kalender-Türchens
export function tuerZeilen(event, inhalt) {
  const K = T(event).kalender;
  return [
    inhalt.sterne ? K.sterne(zahl(inhalt.sterne)) : '',
    inhalt.segen ? K.segen(zahl(inhalt.segen)) : '',
    inhalt.karte ? K.karte(charakterFuer(inhalt.karte)?.name || '') : '',
    inhalt.segen || inhalt.karte ? K.fuersSpiel : '',
  ].filter(Boolean);
}
