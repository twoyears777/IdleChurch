// ANSICHT: Minispiel „Dem Stern nach“ (ab 1.24.0, Wunsch Lukas 24.12.2026) – Teil des Fensters „Die Heilige Nacht“.
// Logik: js/logik/sternritt.js, Maße/Farben: design/sternritt.js, Bilder: assets/heiligenacht/ritt-*.webp (werkzeuge/heiligenacht/karawane.py).
// Gezeichnet wird auf ein Canvas; Anzeige (Leben, Sterne, Weg) und Hinweise sind normales HTML darüber.
import { TEXTE } from '../../inhalte/texte.js';
import { STERNRITT_BILD as B } from '../../../design/sternritt.js';
import { ASSETS, bild } from '../../../design/assets.js';
import { rittStarten, rittSchritt, tippen, loslassen, spurHoehe } from '../../logik/sternritt.js';
import { esc } from '../format.js';
import { kartenAktualisieren } from './fenster.js';
import { Z } from './zustand.js';

const F = B.farben;
const BILDER = ['kamel1', 'kamel2', 'kamel3', 'fels', 'felsturm', 'kruege', 'busch', 'schaf', 'palme', 'zelt', 'ziel'];
const KNOPF = '.schliessen, [data-zurueck]';
const mal = (a, b, t) => a + (b - a) * t;

export function sternrittHtml(daten) {
  const T = TEXTE.heiligenacht.ritt;
  return `<div class="sr-buehne" data-sr-buehne role="application" aria-label="${esc(T.titel)}">
    <canvas data-sr-bild></canvas>
    <div class="sr-anzeige"><span class="sr-leben" data-sr-leben></span><span class="sr-sterne">${bild(ASSETS.heiligenacht('stern'), '')}<b data-sr-sterne>0</b></span></div>
    <div class="sr-weg"><i data-sr-weg></i><span data-sr-marke>${bild(ASSETS.heiligenacht(daten.id + '-klein'), '')}</span></div>
    <div class="sr-hinweis" data-sr-hinweis>${esc(T.laedt)}</div>
  </div>`;
}

const laden = (name, pfad) => new Promise((ok, fehler) => {
  const b = new Image();
  b.onload = () => ok([name, b]);
  b.onerror = () => fehler(new Error('Bild fehlt: ' + pfad));
  b.src = pfad;
});

// Sanfte Dünen im Vordergrund (nur fürs Auge, die Logik rechnet mit ebenem Boden)
const duene = (x) => 0.13 * Math.sin(x * 0.62) + 0.06 * Math.sin(x * 1.37 + 1.2);
const steigung = (x) => (duene(x + 0.12) - duene(x - 0.12)) / 0.24;

// Startet die Etappe im offenen Fenster (daten = { phase: 'ritt', id, versuche }). fertig(lauf) wird einmal gerufen, wenn sie vorbei ist
// (geschafft oder Leben aufgebraucht), ton(name) für Klänge. Wird das Fenster geschlossen, endet alles von selbst.
export async function sternrittLaufen(zustand, daten, { fertig, ton, fehlt }) {
  kartenAktualisieren(zustand);
  const buehne = Z.offen?.blatt.querySelector('[data-sr-buehne]');
  if (!buehne) return;
  let bilder;
  try {
    bilder = Object.fromEntries(await Promise.all([...BILDER.map((n) => laden(n, ASSETS.heiligenacht('ritt-' + n))), laden('stern', ASSETS.heiligenacht('stern'))]));
  } catch { if (buehne.isConnected) fehlt(); return; }
  if (!buehne.isConnected) return;
  spielSchleife(buehne, bilder, daten, { fertig, ton });
}

function spielSchleife(buehne, bilder, daten, { fertig, ton }) {
  const T = TEXTE.heiligenacht.ritt;
  const ruhig = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const lauf = rittStarten(daten.id, daten.versuche);
  const leinwand = buehne.querySelector('[data-sr-bild]'), c = leinwand.getContext('2d');
  const feld = (n) => buehne.querySelector(`[data-sr-${n}]`);
  const el = { leben: feld('leben'), sterne: feld('sterne'), weg: feld('weg'), marke: feld('marke'), hinweis: feld('hinweis') };
  // Reihenfolge der Karawane: der Weise dieser Etappe vorne, die anderen dahinter
  const vorn = Number(daten.id.slice(-1));
  const reihe = [vorn, ...[1, 2, 3].filter((n) => n !== vorn)].map((n) => bilder['kamel' + n]);

  let b = 0, h = 0, s = 1, himmel = null; // Pixel, s = Pixel je Schritt
  const messen = () => {
    const dichte = Math.min(window.devicePixelRatio || 1, B.schaerfe);
    b = Math.round(buehne.clientWidth * dichte); h = Math.round(buehne.clientHeight * dichte);
    leinwand.width = b; leinwand.height = h;
    s = b / B.breite;
    himmel = himmelMalen(b, h, s);
  };
  messen();

  let zeit = 0, vorher = null, gestoppt = null, uebergeben = false, wackeln = 0, gelandet = 1, getippt = false, blitz = 0;
  let teilchen = [], texte = [], weggeflogen = [];
  const boden = h * B.boden;
  const kameraY = { wert: 0 };
  const px = (x, tiefe = 1) => (x - lauf.x * tiefe) * s + B.figurX * s;
  const py = (x, y) => boden - (y + duene(x)) * s + kameraY.wert * s;

  const teil = (o) => { if (teilchen.length < (ruhig ? 20 : B.hoechstensTeilchen)) teilchen.push({ alter: 0, vx: 0, vy: 0, g: 0, gross: 0.05, art: 'kreis', dreh: 0, ...o }); };
  const streuen = (n, machen) => { for (let i = 0; i < n; i++) teil(machen(i / n, Math.random)); };
  const staub = (x, y, n, kraft) => streuen(n, (t, r) => ({ x: x + (r() - 0.5) * 0.4, y: y + 0.03, vx: (r() - 0.7) * kraft, vy: r() * kraft * 0.7, dauer: 0.35 + r() * 0.3, gross: 0.05 + r() * 0.09, farbe: F.staub, g: 0.6, wachsen: 1.6 }));
  const funken = (x, y, n, kraft) => streuen(n, (t, r) => { const w = t * 6.283 + r(); return { x, y, vx: Math.cos(w) * kraft * (0.6 + r() * 0.6), vy: Math.sin(w) * kraft * (0.6 + r() * 0.6), dauer: 0.32 + r() * 0.25, gross: 0.05 + r() * 0.05, farbe: r() < 0.5 ? F.stern : F.funke, art: 'stern' }; });

  let gezeigt = {};
  const setzen = (name, wert, tun) => { if (gezeigt[name] !== wert) { gezeigt[name] = wert; tun(wert); } };
  const anzeige = () => {
    setzen('leben', lauf.leben, () => { el.leben.innerHTML = Array.from({ length: lauf.lebenAlle }, (_, i) => `<i${i < lauf.leben ? '' : ' class="leer"'}></i>`).join(''); });
    setzen('sterne', lauf.sterne, (n) => { el.sterne.textContent = n; el.sterne.parentElement.classList.remove('puls'); void el.sterne.offsetWidth; if (n) el.sterne.parentElement.classList.add('puls'); });
    setzen('weg', Math.round(Math.min(1, lauf.x / lauf.laenge) * 200) / 2, (p) => { el.weg.style.transform = `scaleX(${p / 100})`; el.marke.style.left = p + '%'; });
    const w = lauf.vorbei ? '' : lauf.flug > 0 ? T.hinweisFlug : !getippt ? T.hinweisSprung : '';
    setzen('hinweis', w, (t) => { el.hinweis.textContent = t; el.hinweis.classList.toggle('weg', !t); });
  };

  // ---------- Zeichnen ----------
  const sprite = (bildchen, x, y, breite, { dreh = 0, sx = 1, sy = 1, alpha = 1, teilBild = null, anker = 1 } = {}) => {
    const qb = teilBild ? teilBild.b : bildchen.naturalWidth, qh = bildchen.naturalHeight;
    const zb = breite * s, zh = zb * qh / qb;
    c.save();
    c.translate(x, y); c.rotate(dreh); c.scale(sx, sy); c.globalAlpha = alpha;
    c.drawImage(bildchen, teilBild ? teilBild.x : 0, 0, qb, qh, -zb / 2, -zh * anker, zb, zh);
    c.restore();
  };
  const schatten = (x, y, breite, alpha) => {
    c.fillStyle = `${F.schatten}${alpha})`;
    c.beginPath(); c.ellipse(x, y, breite * s, breite * s * 0.17, 0, 0, 7); c.fill();
  };
  const welle = (hoehe, tiefe, form, unten) => {
    c.beginPath(); c.moveTo(-4, unten);
    for (let x = -4; x <= b + 10; x += 10) {
      const w = (x - B.figurX * s) / s + lauf.x * tiefe;
      c.lineTo(x, hoehe - form(w) * s);
    }
    c.lineTo(b + 10, unten); c.closePath();
  };
  const schein = (x, y, r, a) => {
    const g = c.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, `${F.schein}${a})`); g.addColorStop(1, `${F.schein}0)`);
    c.fillStyle = g; c.fillRect(x - r, y - r, 2 * r, 2 * r);
  };

  const fernMalen = () => {
    c.drawImage(himmel, 0, 0);
    // Leitstern: sinkt zum Ziel hin langsam über Bethlehem
    const weg = Math.min(1, lauf.x / lauf.laenge);
    const sx = b * mal(0.80, 0.70, weg), sy = h * mal(0.17, 0.215, weg) + Math.sin(zeit * 1.3) * s * 0.03;
    schein(sx, sy, s * (1.5 + 0.12 * Math.sin(zeit * 2.2)), 0.55);
    sprite(bilder.stern, sx, sy, 0.95 + 0.05 * Math.sin(zeit * 2.2), { dreh: 0.05 * Math.sin(zeit), anker: 0.5 });
    const kante = Math.max(2, s * 0.022);
    for (const d of F.ferne) {
      const [a1, f1, a2, f2] = d.welle;
      const y = boden - d.hoehe * s + kameraY.wert * s * d.tiefe;
      const g = c.createLinearGradient(0, y - s * 0.4, 0, y + s * 1.1);
      g.addColorStop(0, d.oben); g.addColorStop(1, d.unten);
      welle(y, d.tiefe, (w) => a1 * Math.sin(w * f1) + a2 * Math.sin(w * f2 + 2), h);
      c.fillStyle = g; c.fill();
      c.strokeStyle = d.kante; c.lineWidth = kante; c.stroke();
    }
    for (const k of B.kulisse) {
      const ganz = B.kulisseAlle, weit = lauf.x * k.tiefe;
      const erste = Math.floor((weit - k.x - 3) / ganz);
      for (let i = erste; i <= erste + 1; i++) {
        const x = (k.x + i * ganz - weit) * s + B.figurX * s;
        if (x < -k.breite * s || x > b + k.breite * s) continue;
        const y = boden - 0.05 * s + kameraY.wert * s;
        if (k.bild === 'zelt') schein(x, y - 0.35 * s, s * 1.3, 0.28);
        sprite(bilder[k.bild], x, y, k.breite, { sx: k.spiegeln ? -1 : 1 });
      }
    }
  };

  const steinMalen = (x, y, r, farbe) => {
    c.save();
    c.fillStyle = farbe;
    c.beginPath(); c.moveTo(x - r * 1.3, y); c.quadraticCurveTo(x - r * 1.1, y - r * 1.2, x - r * 0.1, y - r * 1.25); c.quadraticCurveTo(x + r * 1.2, y - r * 1.1, x + r * 1.35, y);
    c.quadraticCurveTo(x, y + r * 0.35, x - r * 1.3, y); c.closePath(); c.fill(); c.restore();
  };
  const sandMalen = () => {
    const y0 = boden + kameraY.wert * s;
    const g = c.createLinearGradient(0, y0 - s * 0.2, 0, h);
    F.sand.forEach((f, i) => g.addColorStop([0, 0.22, 0.68, 1][i], f));
    welle(y0, 1, duene, h + 4);
    c.fillStyle = g; c.fill();
    c.lineWidth = Math.max(3, s * 0.045); c.strokeStyle = F.kontur; c.stroke();
    // helle Kante knapp unter der Kontur + Rippeln im Sand
    c.save(); c.translate(0, s * 0.045);
    c.beginPath();
    for (let x = -4; x <= b + 10; x += 10) c.lineTo(x, y0 - duene((x - B.figurX * s) / s + lauf.x) * s);
    c.lineWidth = Math.max(2, s * 0.04); c.strokeStyle = F.sandKante; c.stroke(); c.restore();
    c.strokeStyle = F.rippel; c.lineWidth = Math.max(2, s * 0.028); c.lineCap = 'round';
    for (let i = Math.floor(lauf.x) - 2; i < lauf.x + B.breite; i++) {
      for (let j = 0; j < 4; j++) {
        const x = i + ((i * 7 + j * 3) % 5) / 5, t = 0.32 + j * 0.40 + ((i * 3 + j) % 3) * 0.07;
        const px0 = px(x), l = s * (0.22 + ((i + j * 2) % 3) * 0.09), y = y0 - duene(x) * s * (1 - j * 0.2) + t * s;
        c.beginPath(); c.moveTo(px0, y); c.quadraticCurveTo(px0 + l / 2, y - s * 0.06, px0 + l, y); c.stroke();
      }
      if ((i * 5) % 3 === 0) steinMalen(px(i + 0.4), y0 - duene(i + 0.4) * s + s * (0.34 + ((i * 7) % 4) * 0.24), s * (0.09 + ((i * 11) % 3) * 0.035), F.stein[Math.abs(i) % 3]);
    }
  };

  const kamelMalen = (i) => {
    const K = B.kamel, x = lauf.x - i * B.folge;
    const y = i ? spurHoehe(lauf, x) : lauf.y;
    const inLuft = y > 0.05, X = px(x), Y = py(x, y);
    schatten(X, py(x, 0) + s * 0.02, 0.42 * (1 - Math.min(0.55, y * 0.22)), 0.32 * (1 - Math.min(0.7, y * 0.25)));
    const steht = gestoppt !== null && tempo < 0.15;
    const bildNr = inLuft ? K.bilder : steht ? 0 : Math.floor(((strecke / K.schrittLaenge + i * 0.37) % 1) * K.bilder);
    const blinkt = i === 0 && lauf.schon > 0 && !lauf.vorbei && Math.floor(zeit * 11) % 2 === 0;
    // Stauchen beim Landen, Strecken beim Steigen
    const q = i === 0 ? Math.min(1, gelandet / 0.2) : 1, druck = (1 - q) * Math.cos(q * 5) * 0.16;
    const nase = lauf.flug > 0 && i === 0 ? -lauf.vy * 0.09 : inLuft ? (spurHoehe(lauf, x - 0.12) - y) * 0.9 : -steigung(x) * 0.7;
    const fb = reihe[i].naturalWidth / (K.bilder + 1);
    sprite(reihe[i], X, Y + K.breite * K.seiten * K.fuss * s, K.breite, { dreh: Math.max(-0.4, Math.min(0.4, nase)), sx: 1 + druck, sy: 1 - druck, alpha: blinkt ? 0.4 : 1, teilBild: { x: bildNr * fb, b: fb } });
  };

  const dingeMalen = () => {
    for (const d of lauf.dinge) {
      if (d.weg || d.x < lauf.x - B.figurX - 1 || d.x > lauf.x + B.breite) continue;
      if (d.art === 'stern') {
        const y = py(d.x, d.y) + Math.sin(zeit * 4 + d.x * 2) * s * 0.03;
        schein(px(d.x), y, s * 0.34, 0.42);
        sprite(bilder.stern, px(d.x), y, B.stern, { dreh: Math.sin(zeit * 2.4 + d.x) * 0.18, anker: 0.5 });
      } else if (d.art === 'schnuppe') {
        const y = py(d.x, d.y + 0.05 * Math.sin(zeit * 5));
        schein(px(d.x), y, s * (0.9 + 0.1 * Math.sin(zeit * 9)), 0.75);
        schweifMalen(px(d.x), y, 0.9, 0.5);
        sprite(bilder.stern, px(d.x), y, B.schnuppe, { dreh: zeit * 2, anker: 0.5 });
      } else {
        const breite = B.dinge[d.art];
        schatten(px(d.x), py(d.x, 0) + s * 0.03, breite * 0.52, 0.30);
        sprite(bilder[d.art], px(d.x), py(d.x, 0) + s * 0.05, breite, { dreh: -steigung(d.x) * 0.6, sy: d.art === 'schaf' ? 1 + 0.03 * Math.sin(zeit * 5) : 1 });
      }
    }
    for (const d of weggeflogen) sprite(bilder[d.art], px(d.x + d.t * 1.9), py(d.x, d.t * 4.2 - d.t * d.t * 6), B.dinge[d.art], { dreh: d.t * 7, alpha: Math.max(0, 1 - d.t * 0.9), anker: 0.5 });
  };
  const schweifMalen = (x, y, laenge, dick) => {
    F.schweif.forEach((f, i) => {
      c.fillStyle = f; c.globalAlpha = [0.85, 0.6, 0.38][i];
      const l = laenge * (0.6 + i * 0.25) * s, d = dick * (0.34 + i * 0.26) * s / 2;
      c.beginPath(); c.moveTo(x, y - d);
      c.quadraticCurveTo(x - l * 0.6, y - d * 0.6 + Math.sin(zeit * 13 + i) * d * 0.3, x - l, y + Math.sin(zeit * 9 + i * 2) * d * 0.5);
      c.quadraticCurveTo(x - l * 0.6, y + d * 0.8, x, y + d); c.arc(x, y, d, Math.PI / 2, -Math.PI / 2, true); c.closePath(); c.fill();
    });
    c.globalAlpha = 1;
  };
  const sternForm = (x, y, r, dreh) => {
    c.beginPath();
    for (let i = 0; i < 8; i++) { const w = dreh + i * Math.PI / 4, k = i % 2 ? r * 0.38 : r; c.lineTo(x + Math.cos(w) * k, y + Math.sin(w) * k); }
    c.closePath();
  };
  const teilchenMalen = (dt) => {
    teilchen = teilchen.filter((p) => (p.alter += dt) < p.dauer);
    for (const p of teilchen) {
      p.vy -= p.g * dt * 5; p.x += p.vx * dt; p.y += p.vy * dt; p.dreh += dt * 6;
      const t = p.alter / p.dauer, r = p.gross * s * (p.wachsen ? 1 + t * p.wachsen : 1 - t * 0.7);
      c.globalAlpha = p.wachsen ? (1 - t) * 0.7 : 1 - t * t; c.fillStyle = p.farbe;
      if (p.art === 'stern') sternForm(px(p.x), py(p.x, p.y), r * 1.5, p.dreh);
      else if (p.art === 'zettel') { c.save(); c.translate(px(p.x), py(p.x, p.y)); c.rotate(p.dreh); c.fillRect(-r, -r * 0.6 * Math.cos(p.dreh * 1.3), 2 * r, 1.2 * r * Math.cos(p.dreh * 1.3)); c.restore(); continue; }
      else { c.beginPath(); c.arc(px(p.x), py(p.x, p.y), r, 0, 7); }
      c.fill();
    }
    c.globalAlpha = 1;
    texte = texte.filter((t) => (t.alter += dt) < 0.9);
    for (const t of texte) {
      const q = Math.min(1, t.alter / 0.16), k = q < 1 ? 0.4 + q * 0.8 : 1.2 - Math.min(0.2, (t.alter - 0.16) * 1.4);
      c.save(); c.translate(px(lauf.x + t.x), py(lauf.x, t.y + t.alter * 0.5)); c.scale(k, k); c.rotate(-0.06);
      c.globalAlpha = Math.min(1, (0.9 - t.alter) * 4);
      c.font = `${s * 0.34}px "Lilita One", sans-serif`; c.textAlign = 'center'; c.lineJoin = 'round';
      c.lineWidth = s * 0.10; c.strokeStyle = F.kontur; c.strokeText(t.text, 0, 0);
      c.fillStyle = t.farbe; c.fillText(t.text, 0, 0); c.restore();
    }
  };

  // ---------- Ein Bild ----------
  let tempo = 0, strecke = 0, kette = 0, letzterStern = 0;
  const ereignisse = (r) => {
    for (const d of r.sterne) {
      kette = zeit - letzterStern < 0.7 ? Math.min(5, kette + 1) : 1; letzterStern = zeit;
      ton('rittStern' + kette);
      funken(d.x, d.y, 6, 1.5);
    }
    if (r.ganz) {
      ton('rittGanz'); funken(r.ganz.x, r.ganz.y, 12, 2.6);
      texte.push({ x: 0.35, y: Math.max(1.5, lauf.y + 1.35), text: T.lob[Math.floor(Math.random() * T.lob.length)], farbe: F.stern, alter: 0 });
    }
    if (r.gelandet) { gelandet = 0; staub(lauf.x, 0, Math.min(10, 4 + r.gelandet), 1.5); }
    if (r.sprung) { ton('rittSprung'); staub(lauf.x, 0, 6, 1.2); }
    if (r.flug) { ton('rittFlug'); funken(lauf.x, 0.6, 20, 3.2); blitz = 0.6; }
    if (r.treffer) {
      ton('rittTreffer'); wackeln = 0.32;
      weggeflogen.push({ art: r.treffer.art, x: r.treffer.x, t: 0 });
      staub(r.treffer.x, 0.2, 12, 2.2);
      if (r.treffer.art === 'schaf') texte.push({ x: 0.7, y: 1.0, text: T.schaf, farbe: F.schrift, alter: 0 });
    }
  };

  const schritt = (dt) => {
    zeit += dt; gelandet += dt; wackeln = Math.max(0, wackeln - dt); blitz = Math.max(0, blitz - dt);
    const x0 = lauf.x;
    if (!lauf.vorbei) {
      ereignisse(rittSchritt(lauf, dt));
      tempo = dt > 0 ? (lauf.x - x0) / dt : tempo;
      if (lauf.vorbei) {
        gestoppt = zeit;
        ton(lauf.geschafft ? 'levelHoch' : 'rittTreffer');
        lauf.flug = 0;
      }
    } else { // Auslaufen: die Karawane trabt bis vor den Stall bzw. bleibt nach dem letzten Treffer stehen
      const rest = lauf.geschafft ? lauf.laenge + B.ziel.nach - 1.75 - lauf.x : 0;
      tempo = lauf.geschafft ? Math.min(tempo, Math.max(0, rest * 2.2)) : tempo * Math.max(0, 1 - dt * 6);
      lauf.x += tempo * dt;
      lauf.y = Math.max(0, lauf.y - dt * 3);
      lauf.spur.push({ x: lauf.x, y: lauf.y });
      if (lauf.geschafft && !ruhig && Math.random() < dt * 34) {
        const r = Math.random;
        teil({ x: lauf.x - 1.4 + r() * 4, y: 4.3, vx: (r() - 0.5) * 0.8, vy: -1.4 - r(), dauer: 2, gross: 0.05 + r() * 0.03, art: 'zettel', farbe: F.konfetti[Math.floor(r() * F.konfetti.length)] });
      }
    }
    strecke += lauf.x - x0;
    for (const d of weggeflogen) d.t += dt;
    weggeflogen = weggeflogen.filter((d) => d.t < 1.1);
    if (lauf.flug > 0 && Math.random() < dt * 40) { const r = Math.random; teil({ x: lauf.x - 0.5 - r() * 0.4, y: lauf.y + 0.15 + r() * 0.3, vx: -0.6, vy: (r() - 0.5) * 0.6, dauer: 0.6, gross: 0.05 + r() * 0.05, farbe: F.stern, art: 'stern' }); }
    // Kamera steigt mit, wenn die Karawane fliegt
    const wunsch = Math.max(0, lauf.y - 1.5) * 0.55;
    kameraY.wert += (wunsch - kameraY.wert) * Math.min(1, dt * 5);
  };

  const zeichnen = (dt) => {
    c.setTransform(1, 0, 0, 1, 0, 0);
    if (wackeln > 0 && !ruhig) c.translate(Math.sin(zeit * 70) * wackeln * s * 0.16, Math.cos(zeit * 57) * wackeln * s * 0.12);
    fernMalen();
    if (lauf.x > lauf.laenge - 5) { // Bethlehem
      const zx = lauf.laenge + B.ziel.nach;
      schein(px(zx), py(zx, 0.7), s * 2.5, 0.5);
      sprite(bilder.ziel, px(zx), py(zx, 0) + s * 0.10, B.ziel.breite);
    }
    sandMalen();
    dingeMalen();
    if (lauf.flug > 0) { schein(px(lauf.x), py(lauf.x, lauf.y + 0.35), s * 1.1, 0.6); schweifMalen(px(lauf.x - 0.15), py(lauf.x, lauf.y + 0.12), 2.1, 0.62); }
    for (let i = reihe.length - 1; i >= 0; i--) kamelMalen(i);
    teilchenMalen(dt);
    if (blitz > 0) { c.fillStyle = `${F.blitz}${blitz * 0.5})`; c.fillRect(-20, -20, b + 40, h + 40); }
    anzeige();
  };

  // ---------- Eingaben: ganzer Bildschirm, Einfang-Phase (Fenster scrollt nicht und lässt sich nicht wegziehen) ----------
  const druck = () => { getippt = true; const n = tippen(lauf); if (n) { ton('rittSprung'); if (n === 2) funken(lauf.x, lauf.y + 0.1, 5, 1); else staub(lauf.x, 0, 5, 1.2); } };
  const knopf = (e) => !!e.target.closest?.(KNOPF);
  let finger = false;
  const auf = (e) => { if (knopf(e)) return; finger = true; e.preventDefault(); e.stopPropagation(); druck(); };
  const weg = (e) => { if (!finger) return; finger = false; e.preventDefault(); e.stopPropagation(); loslassen(lauf); };
  const zieht = (e) => { if (finger) { e.preventDefault(); e.stopPropagation(); } };
  const maus = (e) => { if (e.pointerType === 'mouse' && !knopf(e)) druck(); };
  const mausWeg = (e) => { if (e.pointerType === 'mouse') loslassen(lauf); };
  const klick = (e) => { if (!knopf(e)) { e.preventDefault(); e.stopPropagation(); } };
  const taste = (e) => { if (e.repeat || (e.key !== ' ' && e.key !== 'ArrowUp')) return; e.preventDefault(); if (e.type === 'keydown') druck(); else loslassen(lauf); };
  const verdeckt = () => { if (document.hidden) { finger = false; loslassen(lauf); vorher = null; } };
  const fest = { capture: true, passive: false };
  const hoerer = [['touchstart', auf, fest], ['touchmove', zieht, fest], ['touchend', weg, fest], ['touchcancel', weg, fest], ['pointerdown', maus, true], ['pointerup', mausWeg, true],
    ['click', klick, true], ['keydown', taste, true], ['keyup', taste, true], ['visibilitychange', verdeckt, undefined]];
  for (const [art, f, o] of hoerer) document.addEventListener(art, f, o);
  const aufraeumen = () => {
    for (const [art, f, o] of hoerer) document.removeEventListener(art, f, o);
    leinwand.width = leinwand.height = himmel.width = himmel.height = 0; // Grafikspeicher gleich freigeben (iPhone)
  };

  const naechstesBild = (jetzt) => {
    if (!buehne.isConnected) { aufraeumen(); return; }
    const dt = vorher === null ? 0 : Math.min((jetzt - vorher) / 1000, 0.05);
    vorher = jetzt;
    try { schritt(dt); zeichnen(dt); } catch (fehler) { aufraeumen(); throw fehler; } // Hörer nie hängen lassen (sonst schlucken sie jedes Tippen)
    if (gestoppt !== null && !uebergeben && zeit - gestoppt > (lauf.geschafft ? B.auslaufMs / 1000 : 0.9)) { uebergeben = true; aufraeumen(); fertig(lauf); return; }
    requestAnimationFrame(naechstesBild);
  };
  requestAnimationFrame(naechstesBild);
}

// Nachthimmel einmal vormalen: Verlauf, Milchstraße, Sterne
function himmelMalen(b, h, s) {
  const l = document.createElement('canvas');
  l.width = b; l.height = h;
  const c = l.getContext('2d');
  const g = c.createLinearGradient(0, 0, 0, h * B.boden);
  F.himmel.forEach((f, i) => g.addColorStop([0, 0.30, 0.58, 0.82, 1][i], f));
  c.fillStyle = g; c.fillRect(0, 0, b, h);
  let r = 7;
  const z = () => { r = (r * 16807) % 2147483647; return r / 2147483647; };
  c.save(); c.translate(b * 0.35, h * 0.22); c.rotate(-0.5);
  for (let i = 0; i < 16; i++) {
    const x = (z() - 0.5) * b * 1.5, y = (z() - 0.5) * h * 0.10, q = s * (0.5 + z() * 0.7);
    const m = c.createRadialGradient(x, y, 0, x, y, q);
    m.addColorStop(0, `${F.milchstrasse}.10)`); m.addColorStop(1, `${F.milchstrasse}0)`);
    c.fillStyle = m; c.fillRect(x - q, y - q, 2 * q, 2 * q);
  }
  c.restore();
  for (let i = 0; i < 110; i++) {
    const y = z() ** 1.3 * h * 0.5, q = s * (0.006 + z() ** 3 * 0.022);
    c.globalAlpha = (0.45 + z() * 0.55) * (1 - y / (h * 0.62));
    c.fillStyle = F.sterne[z() < 0.25 ? 0 : 1];
    c.beginPath(); c.arc(z() * b, y, q, 0, 7); c.fill();
  }
  return l;
}
