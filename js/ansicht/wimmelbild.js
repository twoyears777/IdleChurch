// ANSICHT: Wimmelbild „Rette die Tierpaare“ (Event Arche Noah, ab 1.25.0, Wunsch Lukas 25.12.2026). Eine Zeichenfläche (Canvas) statt
// hunderter Bild-Elemente: gemalt wird nur, was gerade zu sehen ist (Grafikspeicher iPhone). Ziehen verschiebt die Szene, Tippen sucht.
// Plätze: design/wimmelbild-szene.js, Bewegung/Farben: design/wimmelbild.js, Texte: eventTexte(event).wimmel, Regeln: js/logik/archequests.js.
import { WIMMEL_JE } from '../../design/wimmelbild.js'; // ab 1.31.0 je Event (arche, babel)
import { SYMBOLE } from '../../design/aussehen.js';
import { TEXTE } from '../inhalte/texte.js';
import { zufallAus } from '../logik/zufall.js';
import { esc } from './format.js';

let W, S, F; // Bewegung/Farben und Szene des gerade offenen Wimmelbilds (ab 1.31.0 je Event, daten.bilder)
const TAU = Math.PI * 2;
const begrenzt = (x, a, b) => Math.max(a, Math.min(b, x));
const weich = (t) => t * t * (3 - 2 * t);
const waehlen = (liste, z = Math.random) => liste[Math.floor(z() * liste.length)];
const bilderVon = (tier) => W.paare[tier] || [tier, tier];

let offen = null;
export const wimmelbildOffen = () => !!offen;

function bildLaden(pfad) {
  return new Promise((ok, fehler) => { const b = new Image(); b.onload = () => ok(b); b.onerror = fehler; b.src = pfad; });
}

// Tiere (bei Babel: Bauleute) auf die geprüften Verstecke verteilen; die gesuchten Paare stehen weit auseinander
function tiereVerteilen(alle, gesucht, fertig, saat) {
  const z = zufallAus(saat);
  const frei = [...S.verstecke].sort(() => z() - 0.5);
  const nehmen = (ok) => { const i = frei.findIndex(ok); return frei.splice(i < 0 ? 0 : i, 1)[0]; };
  const tiere = [];
  const dazu = (tier, nr, [x, y, s]) => tiere.push({ art: 'tier', tier, name: bilderVon(tier)[nr], x, y, s, p: z() * TAU, blinzeln: 1 + z() * 5, zustand: 'da' });
  for (const t of [...gesucht, ...alle.filter((x) => !gesucht.includes(x))]) {
    const a = nehmen(() => true);
    const b = nehmen((v) => !gesucht.includes(t) || Math.hypot(v[0] - a[0], v[1] - a[1]) > 520);
    if (!fertig.includes(t)) { dazu(t, 0, a); dazu(t, 1, b); }
  }
  return tiere;
}

// daten = { texte, alle, gesucht, gefunden, saat, bilder }, aktionen = { gefunden(tier), klang(name), zu() }
export async function wimmelbildOeffnen(ebene, daten, aktionen) {
  if (offen) return;
  ({ W, S } = WIMMEL_JE[daten.bilder] || WIMMEL_JE.arche); F = S.fein; // ab 1.31.0
  const ZIEL = S.ziel || S.arche; // dorthin laufen die gefundenen Paare (Arche bzw. Turm)
  const T = daten.texte;
  const wurzel = document.createElement('div');
  wurzel.className = 'wimmel';
  wurzel.innerHTML = `<canvas class="wimmel-bild" aria-label="${esc(T.titel)}"></canvas><div class="wimmel-blasen"></div>
    <div class="wimmel-kopf"><b>${esc(T.titel)}</b><div class="wimmel-suche">${daten.gesucht.map((t) => `<span class="wimmel-paar" data-tier="${t}" aria-label="${esc(T.tiere[t])}">
      <canvas width="116" height="116"></canvas><canvas width="116" height="116"></canvas><i class="wimmel-haken"></i></span>`).join('')}</div>
    <button class="schliessen" aria-label="${esc(TEXTE.rangliste.schliessen)}">${SYMBOLE.schliessen}</button></div>
    <div class="wimmel-fertig" hidden><h2>${esc(T.fertigTitel)}</h2><p>${esc(T.fertigText)}</p><button class="segen-knopf">${esc(T.fertigKnopf)}</button></div>`;
  ebene.appendChild(wurzel);
  document.body.classList.add('fenster-auf', 'welt-verdeckt');
  const ich = offen = { wurzel, bild: 0, abbau: [] };
  const zu = () => {
    if (offen !== ich) return;
    cancelAnimationFrame(ich.bild);
    for (const f of ich.abbau) f();
    for (const c of wurzel.querySelectorAll('canvas')) c.width = c.height = 0; // Grafikspeicher sofort frei (iPhone)
    wurzel.remove(); offen = null;
    document.body.classList.remove('fenster-auf', 'welt-verdeckt');
    aktionen.zu?.();
  };
  wurzel.querySelector('.schliessen').addEventListener('click', zu);
  wurzel.querySelector('.wimmel-fertig button').addEventListener('click', zu);
  let bogen, boden;
  try { [bogen, boden] = await Promise.all([bildLaden(W.figuren), bildLaden(W.boden)]); } catch { zu(); return; }
  if (offen !== ich) return;
  wurzel.classList.add('bereit');

  // ---------- Suchleiste ----------
  const portrait = (c, name, gespiegelt) => {
    const [x, y, b, h] = S.bilder[name], g = c.getContext('2d'), k = Math.min(108 / b, 108 / h);
    if (gespiegelt) { g.translate(c.width, 0); g.scale(-1, 1); }
    g.drawImage(bogen, x, y, b, h, (c.width - b * k) / 2, c.height - 2 - h * k, b * k, h * k);
  };
  const suche = {};
  for (const e of wurzel.querySelectorAll('.wimmel-paar')) {
    const t = e.dataset.tier, [a, b] = e.querySelectorAll('canvas');
    portrait(a, bilderVon(t)[0], false); portrait(b, bilderVon(t)[1], true);
    suche[t] = { e, felder: [a, b], n: 0 };
    if (daten.gefunden.includes(t)) { suche[t].n = 2; e.classList.add('fertig'); a.classList.add('da'); b.classList.add('da'); }
  }

  // ---------- Figuren ----------
  const ruhig = !!globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  const stark = ruhig ? 0.25 : 1;
  const z = zufallAus(daten.saat + 7);
  const figuren = S.figuren.map(([name, x, y, s]) => ({ art: W.takt[name] || (W.menschen || ['noah']).includes(name) ? 'mensch' : 'ding', name, x, y, s, p: z() * TAU, tempo: 0.85 + z() * 0.3 }));
  const laenge = S.wege.map((w) => w.reduce((l, p, i) => (i ? l + Math.hypot(p[0] - w[i - 1][0], p[1] - w[i - 1][1]) : 0), 0));
  const laeufer = W.laeufer.map(([name, weg, tempo, start]) => ({ art: 'mensch', name, weg, tempo, l: laenge[weg] * start, richtung: z() < 0.5 ? -1 : 1, seite: (z() - 0.5) * 26, x: 0, y: 0, s: 0, p: z() * TAU }));
  const tiere = tiereVerteilen(daten.alle, daten.gesucht, daten.gefunden, daten.saat);
  const alle = [...figuren, ...laeufer, ...tiere];
  const istGesucht = (f) => f.art === 'tier' && f.zustand === 'da' && daten.gesucht.includes(f.tier) && suche[f.tier].n < 2;

  // ---------- Fläche und Kamera ----------
  const flaeche = wurzel.querySelector('.wimmel-bild'), c = flaeche.getContext('2d', { alpha: false });
  const blasen = wurzel.querySelector('.wimmel-blasen');
  let br = 0, ho = 0, zoom = 1, dpr = 1;
  const kamera = { x: 0, y: 0, vx: 0, vy: 0, fahrt: null };
  const grenzen = () => { kamera.x = begrenzt(kamera.x, 0, S.breite - br); kamera.y = begrenzt(kamera.y, 0, S.hoehe - ho); };
  const messen = () => {
    const r = wurzel.getBoundingClientRect();
    if (!r.width) return;
    dpr = Math.min(W.dprMax, globalThis.devicePixelRatio || 1);
    zoom = Math.max(W.zoom, r.width / W.breiteMax, r.height / S.hoehe);
    br = r.width / zoom; ho = r.height / zoom;
    flaeche.width = Math.round(r.width * dpr); flaeche.height = Math.round(r.height * dpr);
    grenzen();
  };
  messen();
  addEventListener('resize', messen); ich.abbau.push(() => removeEventListener('resize', messen));
  const fahren = (x, y, sek) => { kamera.fahrt = { vx: kamera.x, vy: kamera.y, x: begrenzt(x - br / 2, 0, S.breite - br), y: begrenzt(y - ho / 2, 0, S.hoehe - ho), t: 0, sek }; };
  kamera.x = (S.breite - br) / 2; kamera.y = 0; // Start an der Arche (am Turm), dann Schwenk ins Getümmel
  fahren(...(W.startFahrt || [560, 860]), 2.4);

  // Durchsichtigkeit der Figuren fürs Tippen (kleine Kopie, spart Speicher)
  const VIERTEL = 4, mb = Math.ceil(bogen.width / VIERTEL), mh = Math.ceil(bogen.height / VIERTEL);
  const mf = document.createElement('canvas'); mf.width = mb; mf.height = mh;
  const mk = mf.getContext('2d', { willReadFrequently: true }); mk.drawImage(bogen, 0, 0, mb, mh);
  const deckung = mk.getImageData(0, 0, mb, mh).data; mf.width = 0;

  // ---------- Effekte ----------
  const teilchen = [];
  const streuen = (x, y, n, farben, art = 'punkt', kraft = 90) => {
    for (let i = 0; i < n; i++) {
      const w = Math.random() * TAU, v = kraft * (0.4 + Math.random() * 0.8);
      teilchen.push({ art, x, y, vx: Math.cos(w) * v, vy: Math.sin(w) * v - kraft * 0.7, t: 0, sek: 0.7 + Math.random() * 0.6, r: 3 + Math.random() * 3.5, f: waehlen(farben), d: Math.random() * TAU });
    }
  };
  const ringe = [];
  let sprechend = [];
  const sagen = (f, text, sek = 1.7, klasse = '') => {
    sprechend.filter((b) => b.f === f || sprechend.length > 3).slice(0, 1).forEach((b) => { b.bis = 0; });
    const e = document.createElement('span');
    e.className = 'wimmel-blase ' + klasse; e.textContent = text;
    blasen.appendChild(e);
    sprechend.push({ f, e, bis: uhr + sek });
  };

  // ---------- Spiel ----------
  let uhr = 0, naechsteHilfe = W.hilfeNachSek, finale = 0;
  const abtauchen = []; // Paare unterwegs zur Arche
  function gefunden(f) {
    const q = suche[f.tier];
    f.zustand = 'gefunden'; f.seit = uhr; f.sprung = uhr;
    q.felder[q.n].classList.add('da'); q.n++;
    naechsteHilfe = uhr + W.hilfeNachSek;
    ringe.push({ f, t: 0 });
    streuen(f.x, f.y - 26, 14, [W.farben.ring, W.farben.funke], 'stern', 120);
    if (q.n < 2) { aktionen.klang('rittStern2'); sagen(f, T.erstes(T.rufe[f.tier]), 2.4, 'ruf'); return; }
    aktionen.klang('rittGanz');
    q.e.classList.add('fertig');
    const partner = tiere.find((t) => t !== f && t.tier === f.tier);
    const s = partner.x < f.x ? -1 : 1;
    Object.assign(partner, { zustand: 'kommt', vonX: kamera.x + (s < 0 ? -60 : br + 60), vonY: kamera.y + ho * 0.25, nachX: f.x + s * 50, nachY: f.y + 3, seit: uhr });
    abtauchen.push({ a: f, b: partner, ab: uhr + 1.9, los: false });
    sagen(f, T.zweites, 1.9, 'ruf');
    aktionen.gefunden(f.tier);
    if (daten.gesucht.every((t) => suche[t].n >= 2)) finale = uhr + 2.1;
  }

  function paareBewegen() {
    for (const p of abtauchen) {
      if (uhr < p.ab || p.weg) continue;
      if (!p.los) {
        p.los = true;
        streuen((p.a.x + p.b.x) / 2, p.a.y - 40, 9, [W.farben.herz], 'herz', 80);
        aktionen.klang('rittSprung');
        for (const [i, t] of [p.a, p.b].entries()) Object.assign(t, { zustand: 'laeuft', vonX: t.x, vonY: t.y, seit: uhr + i * 0.16, sek: finale ? 2.3 : 2.6, nr: i });
      }
      if (p.a.zustand === 'weg' && p.b.zustand === 'weg') { p.weg = true; aktionen.klang('bauen'); streuen(ZIEL[0], ZIEL[1] - 40, 12, [W.farben.funke, W.farben.ring], 'stern', 110); }
    }
    if (finale && uhr > finale && !ich.finale) { ich.finale = true; fahren(ZIEL[0], ZIEL[1] - 60, 1.6); }
    if (ich.finale && !ich.gezeigt && abtauchen.every((p) => p.weg)) {
      ich.gezeigt = true; aktionen.klang('levelHoch');
      for (let i = 0; i < 5; i++) streuen(ZIEL[0] + (i - 2) * 75, ZIEL[1] - 170, 22, W.farben.konfetti, 'konfetti', 210);
      wurzel.querySelector('.wimmel-fertig').hidden = false;
    }
  }

  // Ein Punkt der Szene liegt auf der Figur? (Spiegelung beachtet)
  function trifft(f, x, y, rand = 0) {
    const [bx, by, b, h, fx, fy] = S.bilder[f.name];
    const u = (f.s ? -(x - f.x) : x - f.x) * F + fx, v = (y - f.y) * F + fy;
    if (u < -rand * F || v < -rand * F || u > b + rand * F || v > h + rand * F) return false;
    for (const [dx, dy] of rand ? [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1], [0.7, 0.7], [-0.7, 0.7], [0.7, -0.7], [-0.7, -0.7]] : [[0, 0]]) {
      const px = Math.floor((u + dx * rand * F)), py = Math.floor((v + dy * rand * F));
      if (px < 0 || py < 0 || px >= b || py >= h) continue;
      if (deckung[(Math.floor((by + py) / VIERTEL) * mb + Math.floor((bx + px) / VIERTEL)) * 4 + 3] > 150) return true;
    }
    return false;
  }
  function tippen(x, y) {
    if (finale || kamera.fahrt?.sek === 2.4 && kamera.fahrt.t < 0.4) return;
    const vorn = [...alle].filter((f) => f.zustand !== 'weg' && Math.abs(f.x - x) < 130 && y < f.y + 24 && y > f.y - 260).sort((a, b) => b.y - a.y);
    const oben = vorn.find((f) => trifft(f, x, y));
    // großzügig: knapp daneben zählt auch, außer man hat klar ein anderes Tier getroffen
    const ziel = oben && istGesucht(oben) ? oben : oben?.art === 'tier' ? null : vorn.find((f) => istGesucht(f) && trifft(f, x, y, 9));
    if (ziel) return gefunden(ziel);
    if (!oben) { streuen(x, y, 5, [W.farben.funke], 'punkt', 40); return; }
    oben.sprung = uhr;
    aktionen.klang(oben.art === 'ding' ? 'tipp' : 'vogel');
    if (oben.name === 'truhe' || oben.name === 'truheauf') { oben.name = oben.name === 'truhe' ? 'truheauf' : 'truhe'; streuen(oben.x, oben.y - 50, 10, [W.farben.ring, W.farben.funke], 'stern', 90); }
    const text = oben.art === 'tier' ? T.rufe[oben.tier] : T.sprueche[oben.name.replace(/[A-Z]$/, '')] || (oben.art === 'mensch' ? T.sprueche.leute : null);
    if (text) sagen(oben, Array.isArray(text) ? waehlen(text) : text);
    if (W.wiegen[oben.name]) streuen(oben.x, oben.y - 34, 6, W.farben.laub, 'punkt', 60);
  }

  // Ziehen (mit Nachlauf) und Tippen
  let finger = null;
  const ort = (e) => { const r = flaeche.getBoundingClientRect(); return [(e.clientX - r.left) / zoom, (e.clientY - r.top) / zoom]; };
  flaeche.addEventListener('pointerdown', (e) => {
    if (finger) return;
    const [x, y] = ort(e);
    finger = { id: e.pointerId, x, y, lx: x, ly: y, weit: 0, um: performance.now() };
    try { flaeche.setPointerCapture(e.pointerId); } catch { /* Finger schon wieder weg */ }
    kamera.vx = kamera.vy = 0;
    if (!finale) kamera.fahrt = null;
  });
  flaeche.addEventListener('pointermove', (e) => {
    if (!finger || e.pointerId !== finger.id) return;
    const [x, y] = ort(e), jetzt = performance.now(), dt = Math.max(8, jetzt - finger.um) / 1000;
    const dx = finger.lx - x, dy = finger.ly - y;
    finger.weit = Math.max(finger.weit, Math.hypot(x - finger.x, y - finger.y));
    if (finger.weit > 8 && !finale) {
      kamera.x += dx; kamera.y += dy; grenzen();
      kamera.vx = kamera.vx * 0.6 + (dx / dt) * 0.4; kamera.vy = kamera.vy * 0.6 + (dy / dt) * 0.4;
    }
    finger.lx = x; finger.ly = y; finger.um = jetzt;
  });
  const los = (e) => {
    if (!finger || e.pointerId !== finger.id) return;
    const f = finger; finger = null;
    if (performance.now() - f.um > 90) kamera.vx = kamera.vy = 0;
    if (e.type === 'pointerup' && f.weit <= 8) tippen(kamera.x + f.x, kamera.y + f.y);
  };
  flaeche.addEventListener('pointerup', los);
  flaeche.addEventListener('pointercancel', los);

  // ---------- Bewegen ----------
  function aufWeg(f, dt) {
    const w = S.wege[f.weg];
    f.l += f.tempo * f.richtung * dt;
    if (f.l > laenge[f.weg]) { f.l = laenge[f.weg]; f.richtung = -1; } else if (f.l < 0) { f.l = 0; f.richtung = 1; }
    let r = f.l, i = 1;
    for (; i < w.length - 1; i++) { const d = Math.hypot(w[i][0] - w[i - 1][0], w[i][1] - w[i - 1][1]); if (r <= d) break; r -= d; }
    const a = w[i - 1], b = w[i], d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, t = begrenzt(r / d, 0, 1);
    f.x = a[0] + (b[0] - a[0]) * t + (Math.abs(b[1] - a[1]) / d) * f.seite; f.y = a[1] + (b[1] - a[1]) * t + (Math.abs(b[0] - a[0]) / d) * f.seite * 0.6;
    const rechts = (b[0] - a[0]) * f.richtung;
    if (Math.abs(rechts) > 1.5) { const blickLinks = (W.blickLinks || ['traegerin']).some((n) => f.name.startsWith(n)); f.s = (rechts < 0) !== blickLinks ? 1 : 0; }
  }
  // Lage, Streckung und Bild einer Figur in diesem Augenblick
  const lage = { x: 0, y: 0, h: 0, bx: 1, by: 1, schief: 0, name: '' };
  function bewegt(f) {
    const L = lage, t = uhr * (f.tempo && f.weg === undefined ? f.tempo : 1) + f.p;
    L.x = f.x; L.y = f.y; L.h = 0; L.bx = L.by = 1; L.schief = 0; L.name = f.name;
    const wiegen = W.wiegen[f.name];
    if (wiegen) L.schief = Math.sin(t * 1.25) * wiegen * stark;
    else if (W.schaukeln.includes(f.name)) { L.h = Math.sin(t * 1.4) * 2.4; L.schief = Math.sin(t * 1.1) * 0.05; }
    else if (f.weg !== undefined) { const s = uhr * f.tempo * 0.13 + f.p; if (Math.sin(s * Math.PI) > 0) L.name += '2'; L.h = Math.abs(Math.sin(s * Math.PI)) * 3 * stark; }
    else if (f.art === 'mensch') {
      const takt = W.takt[f.name];
      if (takt && Math.floor(t / takt) % 2) L.name += '2';
      if (W.huepfer.includes(f.name)) { const s = Math.max(0, Math.sin(t * 5.2)); L.h = s * 7 * stark; L.by = 1 + s * 0.03; } else { const a = Math.sin(t * 2.2) * 0.018 * stark; L.by = 1 + a; L.bx = 1 - a; }
    } else if (f.art === 'tier') {
      const a = Math.sin(t * 2.4) * 0.028 * stark; L.by = 1 + a; L.bx = 1 - a * 0.8;
      if ((uhr + f.p) % f.blinzeln < 0.14) L.name += '2';
      const n = (uhr * 0.55 + f.p) % 5; // ab und zu ein kleiner Hüpfer und ein Wackeln, damit das Auge hängen bleibt
      if (n < 0.35) L.h += Math.sin((n / 0.35) * Math.PI) * 6 * stark; else if (n > 2.4 && n < 3) L.schief = Math.sin((n - 2.4) * 31) * 0.07 * stark;
      if (f.zustand === 'gefunden') { const s = Math.abs(Math.sin((uhr - f.seit) * 5)); L.h = s * 15; L.by = 0.95 + s * 0.1; L.bx = 1.05 - s * 0.08; L.schief = Math.sin((uhr - f.seit) * 5) * 0.08; }
      if (f.zustand === 'kommt') {
        const k = begrenzt((uhr - f.seit) / 0.85, 0, 1), e = weich(k);
        f.x = L.x = f.vonX + (f.nachX - f.vonX) * e; f.y = L.y = f.vonY + (f.nachY - f.vonY) * e; L.h = Math.sin(k * Math.PI) * 90;
        if (k >= 1) { f.zustand = 'gefunden'; f.seit = uhr; streuen(f.x, f.y, 8, [W.farben.staub], 'punkt', 60); }
      }
      if (f.zustand === 'laeuft') {
        const k = begrenzt((uhr - f.seit) / f.sek, 0, 1);
        const zx = ZIEL[0] + (f.nr ? 14 : -14), zy = ZIEL[1] - 26, spruenge = 9;
        f.x = L.x = f.vonX + (zx - f.vonX) * k; f.y = L.y = f.vonY + (zy - f.vonY) * k;
        const s = Math.abs(Math.sin(k * spruenge * Math.PI));
        L.h = s * 30; L.by = 0.94 + s * 0.12; L.bx = 1.06 - s * 0.1; f.s = zx < f.vonX ? 1 : 0;
        if (k > 0.94) { const w = 1 - (k - 0.94) / 0.06; L.bx *= w; L.by *= w; }
        if (k >= 1) f.zustand = 'weg';
      }
    }
    if (f.sprung !== undefined) { // angetippt: kurz stauchen und hochspringen
      const s = uhr - f.sprung;
      if (s < 0.5) { const k = Math.sin((s / 0.5) * Math.PI); L.h += k * (f.art === 'ding' ? 5 : 20); L.by *= 1 + Math.sin(s * 22) * 0.10 * (1 - s * 2); L.bx *= 1 - Math.sin(s * 22) * 0.10 * (1 - s * 2); } else f.sprung = undefined;
    }
    return L;
  }

  // ---------- Malen ----------
  const M = () => zoom * dpr;
  function figurMalen(f) {
    const L = bewegt(f);
    if (f.zustand === 'weg') return;
    const [x, y, b, h, fx, fy] = S.bilder[L.name] || S.bilder[f.name], m = M(), s = f.s ? -1 : 1;
    c.setTransform(m * L.bx * s, 0, -L.schief * m, m * L.by, (L.x - kamera.x) * m, (L.y - L.h - kamera.y) * m);
    c.drawImage(bogen, x, y, b, h, -fx / F, -fy / F, b / F, h / F);
  }
  const schein = document.createElement('canvas'); schein.width = schein.height = 64;
  { const g = schein.getContext('2d'), v = g.createRadialGradient(32, 32, 2, 32, 32, 32); [0, 0.4, 1].forEach((o, i) => v.addColorStop(o, W.farben.schein[i])); g.fillStyle = v; g.fillRect(0, 0, 64, 64); }
  const welt = (x, y, k = 1) => { const m = M(); c.setTransform(m * k, 0, 0, m * k, (x - kamera.x) * m, (y - kamera.y) * m); };
  const kreis = (r) => { c.beginPath(); c.arc(0, 0, r, 0, TAU); };
  const herz = (r) => { c.beginPath(); c.moveTo(0, r); c.bezierCurveTo(-r * 1.7, -r * 0.3, -r * 0.8, -r * 1.4, 0, -r * 0.4); c.bezierCurveTo(r * 0.8, -r * 1.4, r * 1.7, -r * 0.3, 0, r); };
  const stern = (r) => { c.beginPath(); for (let i = 0; i < 8; i++) { const w = (i * TAU) / 8, k = i % 2 ? r * 0.38 : r * 1.25; c.lineTo(Math.cos(w) * k, Math.sin(w) * k); } c.closePath(); };
  const glitzer = W.glitzer || [null, [965, 1335, 190, 110]]; // [Mitte x, y, Radius x, y] je See; null = Meeresstreifen der Arche
  function wasserUndHimmel() {
    c.fillStyle = W.farben.wasser;
    for (let i = 0; i < 26; i++) { // Glitzern auf Meer und See
      const g = glitzer[i % glitzer.length];
      const x = g ? g[0] + Math.cos(i * 2.4) * g[2] * ((i % 7) / 7) : (i * 97) % 1200, y = g ? g[1] + Math.sin(i * 2.4) * g[3] * ((i % 7) / 7) : 246 + ((i * 41) % 76);
      const a = Math.max(0, Math.sin(uhr * 1.3 + i * 1.9));
      if (a < 0.1 || x < kamera.x - 20 || x > kamera.x + br + 20 || y < kamera.y - 20 || y > kamera.y + ho + 20) continue;
      welt(x, y); c.globalAlpha = a * 0.8; c.fillRect(-9 * a, -1.2, 18 * a, 2.4);
    }
    c.globalAlpha = 1;
  }
  function voegel() {
    c.strokeStyle = W.farben.vogel; c.lineWidth = 2.6; c.lineCap = 'round';
    for (let i = 0; i < 7; i++) {
      const x = ((uhr * (26 + i * 3) + i * 240) % (S.breite + 200)) - 100, y = (i < 4 ? 80 + i * 34 : 620 + i * 90) + Math.sin(uhr * 0.8 + i) * 16;
      if (y < kamera.y - 20 || y > kamera.y + ho + 20) continue;
      const f = Math.sin(uhr * 7 + i * 2) * 5;
      welt(x, y); c.beginPath(); c.moveTo(-9, -f); c.quadraticCurveTo(-4, -5, 0, 0); c.quadraticCurveTo(4, -5, 9, -f); c.stroke();
    }
  }
  function effekteMalen(dt) {
    for (const f of figuren) {
      const g = W.glut[f.name];
      if (!g || f.y < kamera.y - 60 || f.y > kamera.y + ho + 90 || Math.abs(f.x - kamera.x - br / 2) > br / 2 + 60) continue;
      const r = g[2] * (1 + Math.sin(uhr * 9 + f.p) * 0.07 + Math.sin(uhr * 23 + f.p) * 0.04);
      welt(f.x + (f.s ? -g[0] : g[0]), f.y + g[1]); c.drawImage(schein, -r, -r, r * 2, r * 2);
      if (W.rauch.includes(f.name)) for (let i = 0; i < 4; i++) {
        const k = (uhr * 0.33 + i / 4 + f.p) % 1;
        welt(f.x + Math.sin(k * 5 + i) * 8, f.y - 34 - k * 74); c.globalAlpha = (1 - k) * 0.5; c.fillStyle = W.farben.rauch; kreis(4 + k * 11); c.fill(); c.globalAlpha = 1;
      }
    }
    for (let i = ringe.length - 1; i >= 0; i--) {
      const r = ringe[i]; r.t += dt * 1.5;
      if (r.t >= 1) { ringe.splice(i, 1); continue; }
      welt(r.f.x, r.f.y - 24); c.globalAlpha = 1 - r.t; c.lineWidth = 9 * (1 - r.t) + 2; c.strokeStyle = W.farben.ring; kreis(20 + r.t * 70); c.stroke(); c.globalAlpha = 1;
    }
    for (let i = teilchen.length - 1; i >= 0; i--) {
      const p = teilchen[i]; p.t += dt;
      const lang = p.art === 'konfetti' ? 3 : 1;
      if (p.t > p.sek * lang) { teilchen.splice(i, 1); continue; }
      p.vy += (p.art === 'herz' ? -20 : 230) * dt; if (p.art === 'konfetti') { p.vx *= 0.985; p.vy = Math.min(p.vy, 70); }
      p.x += p.vx * dt; p.y += p.vy * dt;
      welt(p.x, p.y); c.rotate(p.art === 'herz' ? 0 : p.d + p.t * 5); c.globalAlpha = Math.min(1, (1 - p.t / (p.sek * lang)) * 2); c.fillStyle = p.f;
      if (p.art === 'konfetti') c.fillRect(-p.r, -p.r * 0.5 * Math.cos(p.t * 9), p.r * 2, p.r * Math.cos(p.t * 9));
      else { if (p.art === 'herz') herz(p.r * 1.8); else if (p.art === 'stern') stern(p.r * 1.3); else kreis(p.r * 0.7); c.fill(); }
      c.globalAlpha = 1;
    }
    // Wolkenschatten ziehen übers Land
    c.fillStyle = W.farben.wolke; c.globalAlpha = 0.09;
    for (let i = 0; i < 3; i++) { welt(((uhr * 13 + i * 560) % 1700) - 250, 640 + i * 340); c.beginPath(); c.ellipse(0, 0, 150, 62, 0, 0, TAU); c.ellipse(95, 26, 105, 48, 0, 0, TAU); c.fill(); }
    c.globalAlpha = 1;
  }
  function blasenSetzen() {
    sprechend = sprechend.filter((b) => {
      if (uhr > b.bis || b.f.zustand === 'weg') { b.e.remove(); return false; }
      const h = S.bilder[b.f.name][5] / F;
      // am Rand festhalten: so zeigt ein Hilferuf, in welcher Richtung das Tier steckt
      const x = begrenzt((b.f.x - kamera.x) * zoom, 62, br * zoom - 62), y = begrenzt((b.f.y - h - 10 - kamera.y) * zoom, 178, ho * zoom - 34);
      b.e.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) translate(-50%, -100%)`;
      return true;
    });
  }
  function helfen() {
    if (finale || uhr < naechsteHilfe) return;
    naechsteHilfe = uhr + W.hilfeAlleSek;
    const offene = tiere.filter(istGesucht);
    if (!offene.length) return;
    const nah = (f) => Math.hypot(f.x - kamera.x - br / 2, f.y - kamera.y - ho / 2);
    const angefangen = offene.filter((f) => suche[f.tier].n === 1);
    const f = (angefangen.length ? angefangen : offene).sort((a, b) => nah(a) - nah(b))[0];
    f.sprung = uhr; sagen(f, T.rufe[f.tier], 2.6, 'hilfe'); aktionen.klang('vogel');
  }

  let vorher = performance.now();
  function malen(jetzt) {
    if (offen !== ich) return;
    ich.bild = requestAnimationFrame(malen);
    const dt = Math.min(0.05, Math.max(0, (jetzt - vorher) / 1000)); vorher = jetzt; uhr += dt;
    if (kamera.fahrt) {
      const k = kamera.fahrt; k.t = Math.min(1, k.t + dt / k.sek);
      kamera.x = k.vx + (k.x - k.vx) * weich(k.t); kamera.y = k.vy + (k.y - k.vy) * weich(k.t);
      if (k.t >= 1) kamera.fahrt = null;
    } else if (!finger) { kamera.x += kamera.vx * dt; kamera.y += kamera.vy * dt; const r = Math.exp(-dt * 4.2); kamera.vx *= r; kamera.vy *= r; grenzen(); }
    for (const f of laeufer) aufWeg(f, dt);
    paareBewegen(); helfen();
    c.setTransform(1, 0, 0, 1, 0, 0);
    const k = boden.width / S.breite;
    c.drawImage(boden, kamera.x * k, kamera.y * k, br * k, ho * k, 0, 0, flaeche.width, flaeche.height);
    wasserUndHimmel();
    const sicht = alle.filter((f) => f.zustand !== 'weg' && (f.zustand === 'laeuft' || f.zustand === 'kommt' || (f.x > kamera.x - 130 && f.x < kamera.x + br + 130 && f.y > kamera.y - 30 && f.y < kamera.y + ho + 260)));
    const vorn = (f) => (f.zustand && f.zustand !== 'da' ? 9999 : 0); // Gefundene stehen vor allem anderen
    sicht.sort((a, b) => a.y + vorn(a) - b.y - vorn(b));
    for (const f of sicht) figurMalen(f);
    effekteMalen(dt); voegel(); blasenSetzen();
  }
  ich.bild = requestAnimationFrame(malen);
  wurzel.wimmelbild = { tiere, kamera, istGesucht, zoom: () => zoom }; // nur für werkzeuge/arche/spielen.mjs (automatischer Durchlauf)
}
