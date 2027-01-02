// ANSICHT: Minispiel „Salomos Tempel“ (ab 1.44.0, Wunsch Lukas 02.01.2027). Logik: js/logik/tempel.js.
// Öffnet über den Knopf links auf der Startseite (Platz von Himmelfahrt), nur mit Schalter 'tempel'. Drei Seiten im selben Fenster:
// 'start' (Bestwert, Rangliste), 'lauf' (Spielfeld), 'ende' (Ergebnis, Rangliste). Das Feld ist ein kleines Canvas,
// das nur neu gezeichnet wird, wenn sich etwas geändert hat. Texte: TEXTE.tempel, Farben: design/tempel.js + elemente-17zc-tempel.css.
import { TEXTE } from '../../inhalte/texte.js';
import { TEMPEL } from '../../inhalte/tempel.js';
import { ASSETS, bild } from '../../../design/assets.js';
import { TEMPEL_BAU, TEMPEL_STEINE, TEMPEL_FELD, TEMPEL_BEDIENUNG } from '../../../design/tempel.js';
import { esc } from '../format.js';
import {
  tempelStand, laufStarten, laufSchritt, schieben, drehen, absetzen, landeZeile, teileFertig, tempelPreise,
} from '../../logik/tempel.js';
import { blattKopf } from './hilfen.js';
import { meter as tausender, minispielRanglisteHtml } from './himmelfahrt.js';
import { fenster, kartenAktualisieren } from './fenster.js';
import { Z } from './zustand.js';

// daten = { phase, ergebnis, rangliste: { status: 'laedt' | 'fehler' | 'fertig', liste }, angemeldet }
export function tempelOeffnen(ebene, zustand, aktionen, daten) {
  fenster(ebene, 'tempel', daten, '', aktionen);
  kartenAktualisieren(zustand);
}

// gleicher Platz, gleiche Größe wie der Himmelfahrt-Knopf (gezeigt über himmelfahrtKnopfZeigen)
export function tempelKnopfBauen(beiTippen) {
  const k = document.createElement('button');
  k.className = 'himmelfahrt-knopf tempel-knopf';
  k.hidden = true;
  k.innerHTML = bild(ASSETS.tempelKnopf, TEMPEL_BAU);
  k.setAttribute('aria-label', TEXTE.tempel.titel);
  k.addEventListener('click', beiTippen);
  document.body.appendChild(k);
  return k;
}

// Tempel mit den ersten n Teilen
const bauHtml = (n) => TEMPEL.teile.slice(0, n).reduce((h, id) => h.replace(`class="tp-teil" data-tp-teil="${id}"`, `class="tp-teil da" data-tp-teil="${id}"`), TEMPEL_BAU);

function rangliste(daten) {
  const T = TEXTE.tempel;
  return minispielRanglisteHtml(daten, T, tempelPreise(Date.now()), T.spalteWert, (e) => T.punkteWert(tausender(e.punkte)));
}

export function tempelHtml(zustand, daten) {
  const T = TEXTE.tempel, stand = tempelStand(zustand);
  const kopf = blattKopf(T.schliessen, `<h2 class="karte-titel">${esc(T.titel)}</h2>`);
  if (daten.phase === 'lauf') {
    return `${kopf}<div class="tp-buehne" data-tp-buehne role="application" aria-label="${esc(T.titel)}">
      <div class="tp-kopf"><div class="tp-kasten"><small>${esc(T.punkte)}</small><b data-tp-punkte>0</b></div>
        ${bauHtml(0)}<div class="tp-kasten"><small>${esc(T.naechster)}</small><canvas data-tp-naechster></canvas></div></div>
      <canvas class="tp-feld" data-tp-feld></canvas><div class="tp-ruf" data-tp-ruf aria-live="polite"></div></div>
      <p class="hf-bedienung">${esc(T.bedienung)}</p>`;
  }
  const best = `<p class="hf-best">${esc(stand.best > 0 ? T.best(tausender(stand.best)) : T.keinBest)}</p>`;
  const fuss = `<p class="tp-klein">${esc(T.bibel)}</p><p class="tp-klein">${esc(T.idee)}</p>`;
  if (daten.phase === 'ende') {
    const e = daten.ergebnis, von = TEMPEL.teile.length;
    return `${kopf}<div class="tp-bild">${bauHtml(e.teile)}</div>
      <div class="hf-ende"><b>${esc(e.teile >= von ? T.endeFertig : T.ende)}</b><p>${esc(T.ergebnis(tausender(e.punkte), e.reihen))}</p>
        <p>${esc(T.gebaut(e.teile, von))}</p>${e.neuerBest ? `<p class="hf-neu">${esc(T.neuerBest)}</p>` : best}</div>
      <div class="hf-knoepfe"><button class="segen-knopf" data-tp-start>${esc(T.nochmal)}</button>
        <button class="hf-unterknopf" data-tp-uebersicht>${esc(T.zurueck)}</button></div>${rangliste(daten)}${fuss}`;
  }
  return `${kopf}<div class="tp-bild">${bauHtml(TEMPEL.teile.length)}</div><p class="hf-regel">${esc(T.regel)}</p>${best}
    <div class="hf-knoepfe"><button class="segen-knopf" data-tp-start>${esc(T.start)}</button></div>
    <p class="hf-bedienung">${esc(T.bedienung)}</p>${rangliste(daten)}${fuss}`;
}

// ---------- Zeichnen ----------
// Canvas auf die echte Größe bringen (höchstens 2-fach, spart Grafikspeicher) → { g, b, h } in CSS-Pixeln
function leinwand(canvas) {
  const b = canvas.clientWidth, h = canvas.clientHeight, f = Math.min(2, window.devicePixelRatio || 1);
  if (canvas.width !== Math.round(b * f) || canvas.height !== Math.round(h * f)) { canvas.width = Math.round(b * f); canvas.height = Math.round(h * f); }
  const g = canvas.getContext('2d');
  g.setTransform(f, 0, 0, f, 0, 0);
  g.clearRect(0, 0, b, h);
  return { g, b, h };
}

// Zeichnet einen Stein als ein Stück: Fläche je Feld, Kontur nur außen herum. hat(x, y) = gehört das Nachbarfeld dazu?
function feldZeichnen(g, x, y, z, art, hat) {
  const F = TEMPEL_STEINE[art] || TEMPEL_STEINE.hell, px = x * z, py = y * z, k = Math.max(2, z * 0.07);
  const links = hat(x - 1, y), rechts = hat(x + 1, y), oben = hat(x, y - 1), unten = hat(x, y + 1);
  g.fillStyle = F.grund; g.fillRect(px, py, z + 0.5, z + 0.5);
  if (!oben) { g.fillStyle = F.licht; g.fillRect(px, py + k, z + 0.5, z * 0.14); }
  if (!unten) { g.fillStyle = F.schatten; g.fillRect(px, py + z * 0.8, z + 0.5, z * 0.2); }
  g.lineWidth = Math.max(1, z * 0.045); g.lineCap = 'round';
  g.beginPath();
  if (F.muster === 'holz') {
    g.strokeStyle = F.schatten;
    g.moveTo(px + z * 0.15, py + z * 0.42); g.lineTo(px + z * 0.7, py + z * 0.42); g.moveTo(px + z * 0.4, py + z * 0.63); g.lineTo(px + z * 0.9, py + z * 0.63);
  } else if (F.muster === 'glanz') {
    g.strokeStyle = F.licht; g.moveTo(px + z * 0.3, py + z * 0.68); g.lineTo(px + z * 0.62, py + z * 0.36);
  } else { g.strokeStyle = F.schatten; g.moveTo(px + z * 0.3, py + z * 0.5); g.lineTo(px + z * 0.5, py + z * 0.5); g.moveTo(px + z * 0.58, py + z * 0.64); g.lineTo(px + z * 0.7, py + z * 0.64); }
  g.stroke();
  g.fillStyle = TEMPEL_FELD.kontur;
  if (!links) g.fillRect(px, py, k, z);
  if (!rechts) g.fillRect(px + z - k, py, k, z);
  if (!oben) g.fillRect(px, py, z, k);
  if (!unten) g.fillRect(px, py + z - k, z, k);
}
const drin = (zellen) => { const s = new Set(zellen.map(([x, y]) => `${x},${y}`)); return (x, y) => s.has(`${x},${y}`); };

function brettZeichnen(canvas, lauf) {
  const { g, b, h } = leinwand(canvas), z = b / TEMPEL.spalten;
  g.fillStyle = TEMPEL_FELD.gitter;
  for (let x = 0; x < TEMPEL.spalten; x += 2) g.fillRect(x * z, 0, z, h);
  lauf.feld.forEach((reihe, y) => reihe.forEach((s, x) => {
    if (s) feldZeichnen(g, x, y, z, s.art, (a, c) => lauf.feld[c]?.[a]?.nr === s.nr);
  }));
  if (lauf.raeumt) {
    g.globalAlpha = 0.35 + 0.65 * (1 - lauf.raeumt.rest / TEMPEL.raeumSek);
    g.fillStyle = TEMPEL_FELD.blitz;
    for (const y of lauf.raeumt.reihen) g.fillRect(0, y * z, b, z);
    g.globalAlpha = 1;
  }
  const s = lauf.stein;
  if (!s) return;
  const lande = landeZeile(lauf), gehoert = drin(s.zellen);
  if (lande !== s.y) { // wo er landet
    g.fillStyle = TEMPEL_FELD.schatten; g.strokeStyle = TEMPEL_FELD.schattenRand; g.lineWidth = 2;
    for (const [zx, zy] of s.zellen) {
      const px = (s.x + zx) * z, py = (lande + zy) * z;
      g.fillRect(px, py, z, z);
      g.beginPath();
      if (!gehoert(zx, zy - 1)) { g.moveTo(px, py + 1); g.lineTo(px + z, py + 1); }
      if (!gehoert(zx, zy + 1)) { g.moveTo(px, py + z - 1); g.lineTo(px + z, py + z - 1); }
      if (!gehoert(zx - 1, zy)) { g.moveTo(px + 1, py); g.lineTo(px + 1, py + z); }
      if (!gehoert(zx + 1, zy)) { g.moveTo(px + z - 1, py); g.lineTo(px + z - 1, py + z); }
      g.stroke();
    }
  }
  for (const [zx, zy] of s.zellen) feldZeichnen(g, s.x + zx, s.y + zy, z, s.art, (a, c) => gehoert(a - s.x, c - s.y));
}

function naechsterZeichnen(canvas, stein) {
  const { g, b, h } = leinwand(canvas), z = b / 3.4, gehoert = drin(stein.zellen);
  const br = Math.max(...stein.zellen.map((c) => c[0])) + 1, ho = Math.max(...stein.zellen.map((c) => c[1])) + 1;
  g.translate((b - br * z) / 2, (h - ho * z) / 2);
  for (const [x, y] of stein.zellen) feldZeichnen(g, x, y, z, stein.art, gehoert);
}

// ---------- Lauf: Schleife und Eingaben ----------
// Startet den Lauf im offenen Fenster. fertig(lauf): Feld voll. abbruch(lauf): Fenster mittendrin geschlossen. ereignis(r): für Töne.
export function tempelLaufen(zustand, daten, saat, { fertig, abbruch, ereignis }) {
  daten.phase = 'lauf';
  kartenAktualisieren(zustand);
  const blatt = Z.offen?.blatt, buehne = blatt?.querySelector('[data-tp-buehne]');
  if (!buehne) { daten.phase = 'start'; return; }
  blatt.scrollTop = 0;
  const T = TEXTE.tempel, lauf = laufStarten(saat);
  const suche = (n) => buehne.querySelector(`[data-tp-${n}]`);
  const feld = suche('feld'), naechster = suche('naechster'), punkteFeld = suche('punkte'), ruf = suche('ruf');
  let neu = true, vorher = null, gezeigterNaechster = null, gezeigtePunkte = -1;

  const melden = (r) => {
    if (!r) return;
    if (r.gelegt) neu = true;
    if (r.teil) {
      teileZeigen(teileFertig(lauf.reihen), r.teil);
      ruf.textContent = T.teile[r.teil];
      ruf.classList.remove('an'); void ruf.offsetWidth; ruf.classList.add('an');
    }
    if (r.gelegt) ereignis?.(r);
  };
  const teileZeigen = (n, neustes) => TEMPEL.teile.slice(0, n).forEach((id) => {
    const t = buehne.querySelector(`[data-tp-teil="${id}"]`);
    t.classList.add('da');
    t.classList.toggle('neu', id === neustes);
  });
  const zeichnen = () => {
    brettZeichnen(feld, lauf);
    if (lauf.naechster !== gezeigterNaechster) { gezeigterNaechster = lauf.naechster; naechsterZeichnen(naechster, lauf.naechster); }
    if (lauf.punkte !== gezeigtePunkte) { gezeigtePunkte = lauf.punkte; punkteFeld.textContent = T.punkteWert(tausender(lauf.punkte)); }
  };
  const zug = (tat) => { if (tat()) neu = true; };
  const fallen = () => melden(absetzen(lauf));

  // Bedienung auf dem ganzen Bildschirm (wie Himmelfahrt): Der Stein folgt dem Finger zur Seite, Tippen dreht, runterwischen setzt ab.
  // Die Hörer hängen am Dokument (Einfang-Phase), damit das Fenster beim Spielen weder scrollt noch sich schließt.
  const knopf = (ziel) => !!ziel.closest?.('.schliessen, [data-zurueck]');
  let finger = null; // { x, y, bewegt, nr } – x/y wandern mit jedem Schritt mit, nr = Stein, zu dem der Zug gehört
  const fingerAuf = (e) => {
    if (knopf(e.target)) { finger = null; return; }
    e.stopPropagation();
    if (e.touches.length !== 1) { if (finger) finger.bewegt = true; return; }
    finger = { x: e.touches[0].clientX, y: e.touches[0].clientY, bewegt: false, nr: lauf.stein?.nr };
  };
  const fingerZieht = (e) => {
    if (!finger) return;
    e.preventDefault(); e.stopPropagation();
    const { clientX: x, clientY: y } = e.touches[0];
    const schritt = Math.max(TEMPEL_BEDIENUNG.schrittMinPixel, feld.clientWidth / TEMPEL.spalten * 0.85);
    while (Math.abs(x - finger.x) >= schritt) {
      const r = Math.sign(x - finger.x);
      zug(() => schieben(lauf, r));
      finger.x += r * schritt; finger.y = y; finger.bewegt = true;
    }
    const dy = y - finger.y;
    if (Math.abs(dy) > 12) finger.bewegt = true;
    if (dy < 0) finger.y = y;
    // nur den Stein absetzen, mit dem der Zug begann – sonst fiele der nächste gleich mit
    if (dy >= TEMPEL_BEDIENUNG.dropPixel && dy > Math.abs(x - finger.x) * 1.5) { if (lauf.stein?.nr === finger.nr) fallen(); finger.y = Infinity; }
  };
  const fingerWeg = (e) => {
    if (!finger) return;
    e.preventDefault(); e.stopPropagation(); // kein nachträglicher Klick (der würde neben dem Fenster schließen)
    if (e.touches.length) return;
    const f = finger; finger = null;
    if (!f.bewegt) zug(() => drehen(lauf));
  };
  const klick = (e) => { // Maus (Computer): Klick dreht, Rest über die Pfeiltasten
    if (knopf(e.target)) return;
    e.preventDefault(); e.stopPropagation();
    zug(() => drehen(lauf));
  };
  const TASTEN = { ArrowLeft: () => zug(() => schieben(lauf, -1)), ArrowRight: () => zug(() => schieben(lauf, 1)), ArrowUp: () => zug(() => drehen(lauf)), ArrowDown: fallen, ' ': fallen };
  const taste = (e) => { const t = TASTEN[e.key]; if (!t) return; e.preventDefault(); if (!e.repeat || /Left|Right/.test(e.key)) t(); };
  const weg = () => { if (document.hidden) { finger = null; vorher = null; } }; // im Hintergrund steht das Spiel
  const groesse = () => { neu = true; gezeigterNaechster = null; };
  const hoerer = [['touchstart', fingerAuf, { capture: true, passive: true }], ['touchmove', fingerZieht, { capture: true, passive: false }],
    ['touchend', fingerWeg, { capture: true, passive: false }], ['touchcancel', () => { finger = null; }, { capture: true }],
    ['click', klick, { capture: true }], ['keydown', taste, undefined], ['visibilitychange', weg, undefined]];
  for (const [art, f, o] of hoerer) document.addEventListener(art, f, o);
  window.addEventListener('resize', groesse);
  const aufraeumen = () => { for (const [art, f, o] of hoerer) document.removeEventListener(art, f, o); window.removeEventListener('resize', groesse); };

  const naechstesBild = (jetzt) => {
    if (!buehne.isConnected) { aufraeumen(); abbruch?.(lauf); return; }
    const dt = vorher === null ? 0 : Math.min((jetzt - vorher) / 1000, 0.1);
    vorher = jetzt;
    // Fehler in einem Bild → Hörer abhängen, sonst schluckten sie jedes Tippen im ganzen Spiel (wie Himmelfahrt ab 1.21.0)
    try {
      const y = lauf.stein?.y, nr = lauf.stein?.nr, raeumt = lauf.raeumt;
      melden(laufSchritt(lauf, dt));
      if (neu || raeumt || lauf.stein?.y !== y || lauf.stein?.nr !== nr) { neu = false; zeichnen(); }
    } catch (fehler) { aufraeumen(); throw fehler; }
    if (lauf.vorbei) { aufraeumen(); fertig(lauf); return; }
    requestAnimationFrame(naechstesBild);
  };
  requestAnimationFrame(naechstesBild);
}
