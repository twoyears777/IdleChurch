// ANSICHT: Spielwelt, Charaktere auf dem Marktplatz und im Dorfrand (Paulus, Mose, Ruth, Eva) (ab 0.36.0 aus welt.js ausgelagert, Aufräumen C1). Keine eigenen Texte, Farben oder Spielwerte.

import { SYMBOLE } from '../../../design/aussehen.js';
import { PAULUS_BLASE } from '../../../design/szenen.js';
import { evaStatus, evaWerte } from '../../logik/eva.js';
import { jesusStatus, jesusWerte, jesusLevel } from '../../logik/jesus.js'; // ab 0.53.0
import { geistStatus } from '../../logik/geist.js'; // ab 1.0.0
import { paulusStatus, paulusWerte } from '../../logik/paulus.js';
import { ruthStatus } from '../../logik/ruth.js';
import { mannaBereit } from '../../logik/mose.js';
import { MOSE_DORF } from '../../../design/dorfrand.js';
import { ASSETS, bild } from '../../../design/assets.js';
import { zahl, setzen, esc, faktor } from '../format.js';
import { el, schalten } from '../dom.js';
import { T, dekoLeben } from './hilfen.js';

// Paulus auf dem Marktplatz (ab 0.32.0, Wunsch Lukas): da → Antippen öffnet eine kleine Frage (Ja/Nein, kein versehentliches
// Losschicken); unterwegs → Figur weg, an seinem Platz ein Schild mit Restzeit (Antippen öffnet seine Karte);
// zurück → Figur mit hüpfendem Hinweis, Antippen holt die Belohnung. Dazu ab und zu seine Sprechblase (design/szenen.js → PAULUS_BLASE).
// Aussehen in elemente.css („Paulus“). Blase und Frage werden seitlich verschoben, damit sie ganz im Bildschirm bleiben.
export function paulusBauen(ma, platz, figur, bereich, aktionen) {
  platz.classList.add('paulus-platz');
  const hinweis = el('button', 'paulus-hinweis', SYMBOLE.segen);
  const schild = el('button', 'paulus-schild', `<span class="paulus-schild-symbol">${SYMBOLE.uhr}</span><span class="paulus-zeit"></span>`);
  const frage = el('div', 'paulus-frage', `<p class="paulus-frage-text"></p><span class="paulus-frage-knoepfe">`
    + `<button class="paulus-ja">${esc(T.paulusJa)}</button><button class="paulus-nein">${esc(T.paulusNein)}</button></span>`);
  schalten(frage, 'hidden', true);
  platz.append(hinweis, schild, frage);
  const p = { ma, platz, bereich, frage, schild, hinweis, zeit: schild.querySelector('.paulus-zeit'), phase: null, reiseSek: 0, blase: null };
  const zu = () => { frage.hidden = true; paulusVorn(p); };
  const antippen = () => {
    if (p.phase === 'da') {
      if (!frage.hidden) { zu(); return; }
      blaseWeg(p);
      setzen(frage.querySelector('.paulus-frage-text'), T.paulusFrage(p.reiseSek / 3600));
      schalten(frage, 'hidden', false);
      paulusVorn(p);
      imBildschirm(frage);
    } else if (p.phase === 'zurueck') aktionen.paulusAbholen(ma, figur);
    else aktionen.charakterOeffnen(ma);
  };
  figur.addEventListener('click', antippen);
  hinweis.addEventListener('click', antippen);
  schild.addEventListener('click', () => aktionen.charakterOeffnen(ma));
  frage.querySelector('.paulus-ja').addEventListener('click', (e) => { e.stopPropagation(); zu(); aktionen.paulusLosschicken(); });
  frage.querySelector('.paulus-nein').addEventListener('click', (e) => { e.stopPropagation(); zu(); });
  paulusBlasePlanen(p);
  return p;
}

// Marktplatz nach vorne (über die Ministries), solange Blase oder Frage offen ist
function paulusVorn(p) {
  const offen = !p.frage.hidden || !!p.blase;
  p.platz.classList.toggle('vorn', offen);
  p.bereich.classList.toggle('paulus-spricht', offen);
}

// Element seitlich so verschieben, dass es ganz im Bildschirm bleibt (Abstand PAULUS_BLASE.rand)
function imBildschirm(e) {
  e.style.translate = 'none';
  const r = e.getBoundingClientRect();
  const breite = document.documentElement.clientWidth || globalThis.innerWidth || 0;
  const rand = PAULUS_BLASE.rand;
  const dx = r.left < rand ? rand - r.left : r.right > breite - rand ? breite - rand - r.right : 0;
  e.style.translate = `${Math.round(dx)}px 0`;
}

function blaseWeg(p) {
  if (!p.blase) return;
  p.blase.remove();
  p.blase = null;
  paulusVorn(p);
}

// Sprechblase ab und zu (nur wenn Paulus da und zu sehen ist, die Frage zu ist und die App im Vordergrund läuft).
// Ein Zeitgeber für die ganze App; beim Neubau der Welt wird er neu gestellt.
let paulusZeitgeber = null;
function paulusBlasePlanen(p) {
  clearTimeout(paulusZeitgeber);
  const B = PAULUS_BLASE;
  paulusZeitgeber = setTimeout(() => {
    if (!p.platz.isConnected) return;
    if (!document.hidden && p.phase === 'da' && !p.platz.hidden && p.frage.hidden && !p.blase) {
      const b = el('span', 'paulus-blase');
      setzen(b, T.paulusBlase);
      b.style.width = B.breite + 'px';
      b.style.setProperty('--blase-ms', B.sichtbarMs + 'ms');
      p.platz.appendChild(b);
      p.blase = b;
      paulusVorn(p);
      imBildschirm(b);
      setTimeout(() => { if (p.blase === b) blaseWeg(p); }, B.sichtbarMs);
    }
    paulusBlasePlanen(p);
  }, (B.abstandMinSek + Math.random() * (B.abstandMaxSek - B.abstandMinSek)) * 1000);
}

export function paulusZeigen(b, zustand, jetzt) {
  const p = b.paulus;
  const st = paulusStatus(zustand, jetzt);
  p.reiseSek = paulusWerte(zustand.dauerhaft.mitarbeiter[b.ma.id]?.level || 1, b.ma).reiseSek;
  if (p.phase !== st.phase) {
    p.phase = st.phase;
    b.platz.dataset.phase = st.phase;
    if (st.phase !== 'da') { p.frage.hidden = true; blaseWeg(p); paulusVorn(p); }
    if (st.phase === 'da') b.figur.setAttribute('aria-label', T.paulusDa(b.ma.name));
    if (st.phase === 'zurueck') { b.figur.setAttribute('aria-label', T.paulusZurueck(b.ma.name)); p.hinweis.setAttribute('aria-label', T.paulusZurueck(b.ma.name)); }
  }
  if (st.phase === 'unterwegs') {
    setzen(p.zeit, T.paulusUhr(st.rest));
    p.schild.setAttribute('aria-label', T.paulusUnterwegs(b.ma.name, st.rest));
  }
}

// Figur im Dorfrand oben (ab 0.32.0): fp = { seite, rand, fuss } aus design/dorfrand.js → figuren (Mitte der Füße in px)
export function dorfHinstellen(platz, fp, breite) {
  platz.classList.add('dorf-platz');
  platz.style.left = Math.round(fp.seite === 'rechts' ? breite - fp.rand : fp.rand) + 'px';
  platz.style.top = fp.fuss + 'px';
}

// Mose im Dorfrand (ab 0.32.0, Wunsch Lukas): neben ihm der brennende Dornbusch (Busch-Bild + flackernde Flammen wie die
// Deko-Bewegung), von 4 bis 12 Uhr Manna zum Antippen (hüpft wie Davids Blase). Nach dem Einsammeln seine Sprechblase
// (moseBlase, aus main.js). Stellen in design/dorfrand.js → MOSE_DORF, Aussehen in elemente.css („Mose“).
export function moseBauen(ma, platz, aktionen) {
  const P = MOSE_DORF;
  platz.classList.add('mose-platz');
  const busch = el('span', 'deko dornbusch', bild(ASSETS.deko('dornbusch.webp'), ''));
  busch.style.width = P.busch.breite + 'px';
  busch.style.left = `calc(50% + ${P.busch.dx - P.busch.breite / 2}px)`;
  busch.style.bottom = (-P.busch.unten) + 'px';
  dekoLeben(busch, P.busch.anim);
  const manna = el('button', 'manna', bild(ASSETS.deko('manna.webp'), ''));
  manna.style.setProperty('--manna-breite', P.manna.breite + 'px');
  manna.style.left = `calc(50% + ${P.manna.dx}px)`;
  manna.style.bottom = (-P.manna.unten) + 'px';
  manna.setAttribute('aria-label', T.mannaEinsammeln(ma.name));
  schalten(manna, 'hidden', true);
  manna.addEventListener('click', () => aktionen.mannaEinsammeln(manna));
  platz.prepend(busch);
  platz.append(manna);
  return { manna, platz, bereit: null };
}

export function moseZeigen(b, zustand, jetzt) {
  const bereit = mannaBereit(zustand, jetzt);
  if (b.mose.bereit === bereit) return;
  b.mose.bereit = bereit;
  schalten(b.mose.manna, 'hidden', !bereit);
}

// Sprechblase über Mose nach dem Einsammeln (Vers wörtlich, mehrzeilig, MOSE_DORF.blase.sichtbarMs lang)
export function moseBlase(ansichten) {
  const b = (ansichten.bereich || []).find((x) => x.mose);
  if (!b || b.platz.hidden) return;
  b.platz.querySelector('.mose-blase')?.remove();
  const e = el('span', 'mose-blase');
  setzen(e, T.moseBlase);
  e.style.width = MOSE_DORF.blase.breite + 'px';
  e.style.setProperty('--blase-ms', MOSE_DORF.blase.sichtbarMs + 'ms');
  b.platz.appendChild(e);
  b.platz.classList.add('vorn');
  // ganz im Bildschirm und links von den festen Knöpfen am rechten Rand (Pass, Event): seitlich verschieben
  const B = MOSE_DORF.blase;
  const breite = document.documentElement.clientWidth || globalThis.innerWidth || 0;
  const r = b.platz.getBoundingClientRect();
  const mitte = r.left + r.width / 2;
  const links = Math.max(B.randLinks, Math.min(mitte - B.breite / 2, breite - B.randRechts - B.breite));
  e.style.translate = Math.round(links - (mitte - B.breite / 2)) + 'px';
  setTimeout(() => { e.remove(); b.platz.classList.remove('vorn'); }, MOSE_DORF.blase.sichtbarMs);
}

// Ruth im Dorfrand (ab 0.32.0, Wunsch Lukas): über ihr ein Schild mit dem Vorrat (antippbar wie die Figur),
// während der Abklingzeit eine Uhr mit Ring wie bei Eva. Phase als data-phase (Aussehen in elemente.css, „Ruth“).
export function ruthBauen(ma, platz, figur, aktionen) {
  platz.classList.add('ruth-platz');
  const schild = el('button', 'zs-blase zs-spenden ruth-vorrat', `<span class="zs-symbol">${SYMBOLE.spenden}</span><span class="zs-zahl"></span>`);
  schalten(schild, 'hidden', true);
  schild.addEventListener('click', () => aktionen.ruthAntippen(ma, figur));
  const uhr = el('span', 'eva-uhr ruth-uhr', `<svg class="eva-ring" viewBox="0 0 20 20" aria-hidden="true"><circle class="eva-ring-hg" cx="10" cy="10" r="7.5"/><circle class="eva-ring-vg" cx="10" cy="10" r="7.5" pathLength="100"/></svg><span class="eva-zeit"></span>`);
  platz.append(schild, uhr);
  return { schild, zahl: schild.querySelector('.zs-zahl'), zeit: uhr.querySelector('.eva-zeit'), phase: null, vorrat: null };
}

export function ruthZeigen(b, zustand, jetzt) {
  const r = b.ruth;
  const st = ruthStatus(zustand, jetzt);
  if (r.phase !== st.phase) { r.phase = st.phase; b.platz.dataset.phase = st.phase; }
  const voll = st.phase === 'sammelt' && st.vorrat > 0;
  schalten(r.schild, 'hidden', !voll);
  if (voll && r.vorrat !== st.vorrat) {
    r.vorrat = st.vorrat;
    const betrag = zahl(st.vorrat);
    setzen(r.zahl, T.ruthVorrat(betrag));
    r.schild.setAttribute('aria-label', T.ruthAbholen(b.ma.name, betrag));
    b.figur.setAttribute('aria-label', T.ruthAbholen(b.ma.name, betrag));
  } else if (st.phase === 'sammelt' && !voll) b.figur.setAttribute('aria-label', T.ruthSammelt(b.ma.name));
  if (st.phase === 'abklingen') {
    r.vorrat = null;
    setzen(r.zeit, T.ruthUhr(st.rest));
    b.platz.style.setProperty('--eva-anteil', String(Math.round(st.anteil * 1000) / 1000));
    b.figur.setAttribute('aria-label', T.ruthAbklingen(b.ma.name, st.rest));
  }
}

// Eva auf dem Marktplatz (ab 0.21.0): Phase als data-phase (Aussehen in elemente.css), Restzeit und Ring-Anteil
export function evaZeigen(b, zustand, jetzt) {
  const st = evaStatus(zustand, jetzt);
  if (b.eva.phase !== st.phase) {
    b.eva.phase = st.phase;
    b.platz.dataset.phase = st.phase;
  }
  if (st.phase === 'aktiv' || st.phase === 'abklingen') {
    setzen(b.eva.zeit, T.evaUhr(st.rest));
    // aktiv: Ring läuft leer; Abklingen: Ring füllt sich
    b.platz.style.setProperty('--eva-anteil', String(Math.round((st.phase === 'aktiv' ? 1 - st.anteil : st.anteil) * 1000) / 1000));
    b.figur.setAttribute('aria-label', st.phase === 'aktiv' ? T.evaAktiv(b.ma.name, st.rest) : T.evaAbklingen(b.ma.name, st.rest));
  } else if (st.phase === 'bereit') {
    b.figur.setAttribute('aria-label', T.evaBereit(b.ma.name, faktor(evaWerte(zustand.dauerhaft.mitarbeiter[b.ma.id]?.level || 1, b.ma).faktor)));
  }
}

// Jesus auf dem Marktplatz (ab 0.53.0): wie Eva, nur Phasen bereit/abklingen (Aussehen über .eva-platz[data-phase])
export function jesusZeigen(b, zustand, jetzt) {
  const st = jesusStatus(zustand, jetzt);
  if (b.jesus.phase !== st.phase) {
    b.jesus.phase = st.phase;
    b.platz.dataset.phase = st.phase;
  }
  if (st.phase === 'abklingen') {
    setzen(b.jesus.zeit, T.evaUhr(st.rest));
    b.platz.style.setProperty('--eva-anteil', String(Math.round(st.anteil * 1000) / 1000));
    b.figur.setAttribute('aria-label', T.jesusAbklingen(b.ma.name, st.rest));
  } else if (st.phase === 'bereit') {
    b.figur.setAttribute('aria-label', T.jesusBereit(b.ma.name, jesusWerte(jesusLevel(zustand) || 1).wunderSek / 60));
  }
}

// Heiliger Geist (ab 1.0.0): wie Jesus; während die Flamme brennt, gilt er als „brennt“ (kein Hinweis, keine Uhr)
export function geistZeigen(b, zustand, jetzt) {
  const st = geistStatus(zustand, jetzt);
  if (b.geist.phase !== st.phase) {
    b.geist.phase = st.phase;
    b.platz.dataset.phase = st.phase;
  }
  if (st.phase === 'abklingen') {
    setzen(b.geist.zeit, T.evaUhr(st.rest));
    b.platz.style.setProperty('--eva-anteil', String(Math.round(st.anteil * 1000) / 1000));
    b.figur.setAttribute('aria-label', T.geistAbklingen(b.ma.name, st.rest));
  } else if (st.phase === 'bereit') {
    b.figur.setAttribute('aria-label', T.geistBereit(b.ma.name));
  }
}
