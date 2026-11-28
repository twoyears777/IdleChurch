// ANSICHT: die Spielwelt zum Hochscrollen – setzt Inhalte, Design und Logik zusammen.
// Keine eigenen Texte, Farben oder Spielwerte.
import { TEXTE } from '../inhalte/texte.js';
import { mitarbeiterFuer, BESONDERE } from '../inhalte/mitarbeiter/index.js';
import { aussehenFuer, mitarbeiterAussehen, SYMBOLE, KARTE_MASSE as M } from '../../design/aussehen.js';
import { gebaeudeSvg, gebaeudeOben, wegSvg, grasBueschelSvg } from '../../design/gebaeude.js';
import { LEBEN, LEBEN_BILD } from '../../design/leben.js';
import { preis, maxAnzahl, naechsterBonus, vorherigerBonus, levelRahmen } from '../logik/formeln.js';
import { dauer, ertrag, bereit, kannAutomatisieren, mitarbeiterLevel } from '../logik/spiel.js';
import { zahl, setzen, esc } from './format.js';

const RING = 2 * Math.PI * 25;
const T = TEXTE.welt;

function el(tag, klasse, html) {
  const e = document.createElement(tag);
  if (klasse) e.className = klasse;
  if (html !== undefined) e.innerHTML = html;
  return e;
}

function knopf(klasse, oben) {
  const b = el('button', 'kauf-knopf ' + klasse, `<span class="k-oben">${esc(oben)}</span><span class="k-unten"></span>`);
  b.unten = b.querySelector('.k-unten');
  return b;
}

// Grasbüschel abwechselnd links und rechts entlang des Wegs
function grasAmWeg(container) {
  const linie = container.querySelector('.weg-linie');
  const gruppe = container.querySelector('.weg-gras');
  if (!linie || !gruppe || !linie.getTotalLength) return;
  const laenge = linie.getTotalLength();
  const abstand = M.wegBreite / 2 - 4;
  let html = '';
  for (let s = 40, n = 0; s < laenge - 20; s += M.grasAbstand, n++) {
    const a = linie.getPointAtLength(s), b = linie.getPointAtLength(Math.min(laenge, s + 1));
    const dx = b.x - a.x, dy = b.y - a.y, len = Math.hypot(dx, dy) || 1;
    const seite = n % 2 ? 1 : -1;
    const nx = (-dy / len) * seite, ny = (dx / len) * seite;
    html += grasBueschelSvg(a.x + nx * abstand, a.y + ny * abstand + 6, n % 2 ? 1 : -1, n % 3 === 0);
  }
  gruppe.innerHTML = html;
}

export function weltBauen(container, welt, ministries, aktionen) {
  const breite = container.clientWidth || 390;
  // Unten bleibt Platz für die seltenen Charaktere am Weganfang (ab 0.8.0-3, Maria)
  const unten = M.untenFrei + M.weganfangFrei;
  const hoehe = Math.max(welt.clientHeight, ministries.length * M.platzProMinistry + M.obenFrei + unten);
  container.innerHTML = '';
  container.style.height = hoehe + 'px';

  const punkte = ministries.map((m, i) => {
    const links = i % 2 === 0;
    const x = links ? breite * M.randAbstand + M.halbeBreite : breite * (1 - M.randAbstand) - M.halbeBreite;
    const y = hoehe - unten - (i + 1) * M.platzProMinistry;
    return { m, links, x, y };
  });

  // Weg: schlängelt sich zwischen den Gebäuden nach oben
  let vorher = { x: breite / 2, y: hoehe + 20 };
  const pfad = [`M ${vorher.x} ${vorher.y}`];
  for (const p of punkte) {
    const ziel = { x: p.links ? breite * 0.7 : breite * 0.3, y: p.y + M.platzProMinistry * 0.45 };
    const mitteY = (vorher.y + ziel.y) / 2;
    pfad.push(`C ${vorher.x} ${mitteY}, ${ziel.x} ${mitteY}, ${ziel.x} ${ziel.y}`);
    vorher = ziel;
  }
  pfad.push(`C ${vorher.x} ${vorher.y - 120}, ${breite / 2} ${vorher.y - 120}, ${breite / 2} -20`);
  container.insertAdjacentHTML('beforeend', wegSvg(breite, hoehe, pfad.join(' '), M));
  grasAmWeg(container);

  // Deko am Rand
  for (let y = 40, n = 0; y < hoehe - 40; y += M.dekoAbstand, n++) {
    const d = el('span', 'deko', SYMBOLE.deko[n % SYMBOLE.deko.length]);
    d.style.top = y + 'px';
    if (n % 2) d.style.left = (4 + (n * 13) % 16) + 'px';
    else d.style.right = (4 + (n * 17) % 16) + 'px';
    container.appendChild(d);
  }

  // Leben: ziehende Wölkchen und flatternde Schmetterlinge (nur Deko)
  const leben = el('div', 'leben');
  for (const w of LEBEN.wolken) {
    const d = el('div', 'wolke', LEBEN_BILD.wolke);
    d.style.top = w.oben + 'px';
    d.style.setProperty('--groesse', w.groesse);
    d.style.setProperty('--tempo', w.tempo + 's');
    d.style.setProperty('--verzoegerung', w.verzoegerung + 's');
    leben.appendChild(d);
  }
  for (const f of LEBEN.falter) {
    if (f.oben > hoehe - 60) continue;
    const d = el('div', 'falter ' + (f.seite === 'links' ? 'links' : 'rechts'), LEBEN_BILD.falter(f.art));
    d.style.top = f.oben + 'px';
    d.style.setProperty('--tempo', f.tempo + 's');
    d.style.setProperty('--verzoegerung', f.verzoegerung + 's');
    leben.appendChild(d);
  }
  container.appendChild(leben);

  const ansichten = new Map();
  for (const p of punkte) {
    const { m } = p;
    const aussehen = aussehenFuer(m.id);
    const ma = mitarbeiterFuer(m.id);

    const box = el('div', 'ministry');
    box.style.left = p.x + 'px';
    box.style.top = p.y + 'px';

    // obere Reihe: Fortschrittsring, Ertrag
    const reihe = el('div', 'oben-reihe');
    const ring = el('button', 'ring', `
      <svg viewBox="0 0 58 58"><circle class="ring-hg" cx="29" cy="29" r="25"/>
      <circle class="ring-vg" cx="29" cy="29" r="25" stroke-dasharray="${RING}" stroke-dashoffset="${RING}"/></svg>
      <span>${aussehen.symbol}</span>
      <span class="blase" hidden>${esc(T.einsammeln)}</span>
      <span class="auto-marke" hidden>${esc(T.auto)}</span>`);
    ring.addEventListener('click', () => aktionen.einsammeln(m));
    const ertragPille = el('div', 'ertrag-pille');
    reihe.append(ring, ertragPille);

    const gebaeude = el('button', 'gebaeude');
    gebaeude.setAttribute('aria-label', m.name);
    gebaeude.addEventListener('click', () => aktionen.ministryOeffnen(m));
    // Gebäude und Charakter-Figur daneben (ab 0.6.0-5). Die Figur steht zum Weg hin:
    // Ministry links vom Weg → Figur rechts, Ministry rechts vom Weg → Figur links.
    const platz = el('div', 'gebaeude-platz ' + (p.links ? 'figur-rechts' : 'figur-links'));
    platz.append(gebaeude);
    let figur = null, figurLevel = null;
    if (ma) {
      figur = el('button', 'figur', `<span class="figur-level"></span>${mitarbeiterAussehen(ma.id).figur}`);
      figur.setAttribute('aria-label', ma.name);
      figur.hidden = true;
      figur.addEventListener('click', () => aktionen.charakterOeffnen(ma));
      figurLevel = figur.querySelector('.figur-level');
      platz.append(figur);
    }
    const schild = el('div', 'schild');
    schild.textContent = m.name;

    const stufe = el('div', 'stufe-zeile', `<span class="s-stufe"></span>
      <div class="balken"><div></div></div><span class="bis-bonus"></span>`);

    const kauf = el('div', 'kauf');
    const eins = knopf('', T.plusEins);
    const max = knopf('', T.max);
    const auto = knopf('auto', T.auto);
    const bauen = knopf('bauen', T.bauen);
    eins.addEventListener('click', () => aktionen.kaufen(m, 1));
    max.addEventListener('click', () => aktionen.kaufen(m, 'max'));
    auto.addEventListener('click', () => aktionen.automatisieren(m));
    bauen.addEventListener('click', () => aktionen.bauen(m));
    kauf.append(eins, max, auto, bauen);

    box.append(reihe, platz, schild, stufe, kauf);
    container.appendChild(box);

    ansichten.set(m.id, {
      box, ring, ringVg: ring.querySelector('.ring-vg'), blase: ring.querySelector('.blase'),
      autoMarke: ring.querySelector('.auto-marke'), ertragPille, figur, figurLevel, levelVorher: null, gebaeude, aussehen,
      stufeText: stufe.querySelector('.s-stufe'), stufeBalken: stufe.querySelector('.balken > div'),
      bisBonus: stufe.querySelector('.bis-bonus'), stufe,
      eins, max, auto, bauen, gebautVorher: null,
    });
  }

  // Seltene Charaktere ohne Ministry (ab 0.8.0-3, Maria) stehen am Weganfang neben dem Weg
  // (Entscheidung Lukas). Sie erscheinen, sobald man ihre Karte hat.
  ansichten.besondere = BESONDERE.map((ma, i) => {
    const figur = el('button', 'figur figur-besonders', `<span class="figur-schein"></span><span class="figur-level"></span>${mitarbeiterAussehen(ma.id).figur}`);
    figur.setAttribute('aria-label', ma.name);
    figur.style.left = (breite / 2 + M.wegBreite / 2 + M.besondereAbstand + i * 70) + 'px';
    figur.style.bottom = (M.untenFrei + 12) + 'px';
    figur.hidden = true;
    figur.addEventListener('click', () => aktionen.charakterOeffnen(ma));
    container.appendChild(figur);
    return { ma, figur, figurLevel: figur.querySelector('.figur-level'), levelVorher: null };
  });

  welt.scrollTop = hoehe; // unten anfangen (Ministry 1)
  return ansichten;
}

export function weltAktualisieren(ansichten, zustand, ministries) {
  const spenden = zustand.lauf.spenden;
  for (const b of ansichten.besondere || []) {
    const e = zustand.dauerhaft.mitarbeiter[b.ma.id];
    b.figur.hidden = !e;
    if (e && b.levelVorher !== e.level) {
      b.levelVorher = e.level;
      setzen(b.figurLevel, T.figurLevel(e.level));
      b.figurLevel.className = 'figur-level lr-' + levelRahmen(e.level);
    }
  }
  for (const m of ministries) {
    const a = ansichten.get(m.id);
    if (!a) continue;
    const l = zustand.lauf.ministries[m.id];
    const gebaut = l.stufe > 0;

    if (a.gebautVorher !== gebaut) {
      a.gebautVorher = gebaut;
      a.gebaeude.innerHTML = gebaeudeSvg(a.aussehen, gebaut);
      gebaeudeOben(a.gebaeude, a.box);
      a.box.classList.toggle('gesperrt', !gebaut);
      a.ring.style.visibility = gebaut ? 'visible' : 'hidden';
      a.ertragPille.style.visibility = gebaut ? 'visible' : 'hidden';
      a.eins.hidden = !gebaut;
      a.max.hidden = !gebaut;
      a.stufe.querySelector('.balken').hidden = !gebaut;
      a.bauen.hidden = gebaut;
    }

    // Charakter-Figur: erscheint, sobald der Mitarbeiter da ist; Schild „Lvl x“ in der Farbe des Level-Rahmens
    if (a.figur) {
      const level = mitarbeiterLevel(zustand, m.id);
      a.figur.hidden = !gebaut || level <= 0;
      if (level > 0 && a.levelVorher !== level) {
        a.levelVorher = level;
        setzen(a.figurLevel, T.figurLevel(level));
        a.figurLevel.className = 'figur-level lr-' + levelRahmen(level);
      }
    }

    if (!gebaut) {
      setzen(a.stufeText, T.nochNichtGebaut);
      setzen(a.bisBonus, '');
      setzen(a.bauen.unten, SYMBOLE.spenden + ' ' + zahl(m.freischaltKosten));
      a.bauen.disabled = spenden < m.freischaltKosten;
      a.auto.hidden = true;
      continue;
    }

    // Fortschritt
    const d = dauer(zustand, m);
    const anteil = Math.min(1, l.fortschritt / d);
    a.ringVg.style.strokeDashoffset = String(RING * (1 - anteil));
    const istBereit = bereit(zustand, m);
    a.ring.classList.toggle('bereit', istBereit);
    a.blase.hidden = !istBereit;
    a.autoMarke.hidden = !l.automatisch;
    setzen(a.ertragPille, SYMBOLE.spenden + ' ' + zahl(ertrag(zustand, m)));

    // Stufe und Weg zum nächsten Bonus
    const naechster = naechsterBonus(l.stufe);
    const vorher = vorherigerBonus(l.stufe);
    setzen(a.stufeText, T.stufe(l.stufe));
    setzen(a.bisBonus, T.bisBonus(l.stufe, naechster));
    a.stufeBalken.style.width = Math.round(((l.stufe - vorher) / (naechster - vorher)) * 100) + '%';

    // Kaufen
    const p1 = preis(m, l.stufe, 1);
    setzen(a.eins.unten, SYMBOLE.spenden + ' ' + zahl(p1));
    a.eins.disabled = spenden < p1;
    const n = maxAnzahl(m, l.stufe, spenden);
    setzen(a.max.unten, n > 0 ? T.maxAnzahl(n) : T.nichtsKaufbar);
    a.max.disabled = n <= 0;

    // Automatisieren: Knopf erscheint, wenn Mitarbeiter und Spenden da sind
    a.auto.hidden = !kannAutomatisieren(zustand, m);
    setzen(a.auto.unten, SYMBOLE.spenden + ' ' + zahl(m.automatisierenKosten));
  }
}

export function fliegen(ansichten, id, text, klasse = '') {
  const a = ansichten.get(id);
  if (!a) return;
  const f = el('div', 'flug ' + klasse);
  f.textContent = text;
  a.box.appendChild(f);
  setTimeout(() => f.remove(), 1300);
}
