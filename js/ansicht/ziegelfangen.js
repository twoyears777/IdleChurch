// ANSICHT: Minispiel „Fang die Ziegel“ (Event Turmbau zu Babel, ab 1.32.0, Wunsch Lukas 29.12.2026: neues Minispiel statt dem
// Suchspiel, Wahl „Ziegel fangen“). Eine Zeichenfläche (Canvas) wie beim Turm: Oben fährt der Kranhaken hin und her und lässt
// Ziegel und Krüge fallen, unten schiebt man den Korb mit dem Finger. Jeder gefangene Ziegel fliegt sichtbar in den Zähler oben,
// die Combo erhöht den Faktor (steht über dem Korb). Ziegel runter oder Krug im Korb kostet ein Herz.
// Regeln: js/logik/ziegelfangen.js, Farben/Maße: design/ziegelfangen.js, Texte: eventTexte(event).fangen,
// Rahmen, Kopf, Texte und Endfenster teilt es mit dem Turm (Klassen .turm-* in design/event-babel.css).
import { FANGEN as D } from '../../design/ziegelfangen.js';
import { SYMBOLE } from '../../design/aussehen.js';
import { ASSETS } from '../../design/assets.js';
import { TEXTE } from '../inhalte/texte.js';
import { fangFaktor, fangTempo, naechsterOrt, imKorb } from '../logik/ziegelfangen.js';
import { esc, setzen, zahl } from './format.js';

const TAU = Math.PI * 2;
const waehlen = (liste) => liste[Math.floor(Math.random() * liste.length)];
const zwischen = ([a, b]) => a + Math.random() * (b - a);
let offen = null;
export const fangenOffen = () => !!offen;

function bildLaden(pfad) {
  return new Promise((ok) => { const b = new Image(); b.onload = () => ok(b); b.onerror = () => ok(null); b.src = pfad; });
}
// daten = { texte, event, ziel, stand }, aktionen = { ziegel(kombo) → { sterne, faktor, fertig } | null, klang(name), zu() }
export function fangenOeffnen(ebene, daten, aktionen) {
  if (offen) return;
  const T = daten.texte, ev = daten.event, R = ev.fangen, ziel = daten.ziel, ziegelBild = ASSETS.eventUi(ev.bilder, 'stern');
  const wurzel = document.createElement('div');
  wurzel.className = 'turm fangen';
  wurzel.innerHTML = `<canvas class="turm-bild" aria-label="${esc(T.titel)}"></canvas><div class="turm-texte"></div>
    <span class="fangen-faktor"></span>
    <div class="turm-kopf"><b>${esc(T.titel)}</b><span class="turm-hoehe"></span><span class="turm-zaehler"><img src="${esc(ziegelBild)}" alt=""><b>+0</b></span>
      <span class="fangen-leben">${Array.from({ length: R.leben }, () => `<i>${D.herz}</i>`).join('')}</span>
      <button class="schliessen" aria-label="${esc(TEXTE.rangliste.schliessen)}">${SYMBOLE.schliessen}</button></div>
    <p class="turm-tipp">${esc(T.tipp)}</p>
    <div class="turm-ende" hidden><h2></h2><p></p><div class="turm-abrechnung"><span class="turm-noten"></span><b class="turm-summe"></b></div><div class="turm-knoepfe">
      <button class="segen-knopf turm-nochmal">${esc(T.nochmal)}</button><button class="segen-knopf turm-zu">${esc(T.zu)}</button></div></div>`;
  ebene.appendChild(wurzel);
  document.body.classList.add('fenster-auf', 'welt-verdeckt');
  const ich = offen = { wurzel, bild: 0, abbau: [] };
  const zu = () => {
    if (offen !== ich) return;
    cancelAnimationFrame(ich.bild);
    for (const f of ich.abbau) f();
    flaeche.width = flaeche.height = 0; // Grafikspeicher sofort frei (iPhone)
    wurzel.remove(); offen = null;
    document.body.classList.remove('fenster-auf', 'welt-verdeckt');
    aktionen.zu?.();
  };
  wurzel.querySelector('.schliessen').addEventListener('click', zu);
  wurzel.querySelector('.turm-zu').addEventListener('click', zu);
  const flaeche = wurzel.querySelector('.turm-bild'), c = flaeche.getContext('2d', { alpha: false });
  const texte = wurzel.querySelector('.turm-texte'), standText = wurzel.querySelector('.turm-hoehe'), ende = wurzel.querySelector('.turm-ende');
  const tipp = wurzel.querySelector('.turm-tipp'), kopf = wurzel.querySelector('.turm-kopf'), faktorText = wurzel.querySelector('.fangen-faktor');
  const zaehler = wurzel.querySelector('.turm-zaehler'), zaehlerZahl = zaehler.querySelector('b'), herzen = [...wurzel.querySelectorAll('.fangen-leben i')];
  const deko = [], B = {};
  Promise.all(D.deko.map(([p, x, b]) => bildLaden(p).then((i) => i && deko.push({ i, x, b })))).catch(() => {});
  Promise.all(Object.entries(D.bilder).map(([n, p]) => bildLaden(p).then((i) => { B[n] = i; }))).catch(() => {});

  // ---------- Maße ----------
  let br = 0, ho = 0, dpr = 1, balkenY = 0;
  const messen = () => {
    const r = wurzel.getBoundingClientRect();
    if (!r.width) return;
    dpr = Math.min(D.dprMax, globalThis.devicePixelRatio || 1);
    br = r.width; ho = r.height;
    balkenY = kopf.getBoundingClientRect().bottom - r.top + D.balkenAbstand;
    flaeche.width = Math.round(br * dpr); flaeche.height = Math.round(ho * dpr);
  };
  messen();
  addEventListener('resize', messen); ich.abbau.push(() => removeEventListener('resize', messen));
  const sandY = () => ho * (1 - D.boden);
  const korbB = () => R.korb * br, korbH = () => korbB() * D.korbHoch;
  const korbOben = () => sandY() - korbH() * (1 - D.korbRand); // Öffnung des Korbs: hier wird gefangen
  const teilB = () => R.teil * br;

  // ---------- Spielstand ----------
  const ruhig = !!globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  let uhr = 0, korbX = 0.5, zielX = 0.5, teile, kombo, leben, zustand, lauf, naechstesAb, naechstesX, hakenX = 0.5, huepf = 0, wackeln = 0;
  let stand = daten.stand, naechsterRuf = zwischen(D.rufAlleSek);
  const splitter = [];
  function neu() {
    teile = []; kombo = 0; leben = R.leben; zustand = 'spielt';
    lauf = { gefangen: 0, beste: 0, ziegel: 0 };
    naechstesX = naechsterOrt(ev, 0.5); naechstesAb = uhr + 1;
    setzen(zaehlerZahl, '+0'); herzen.forEach((h) => h.classList.remove('weg'));
    ende.hidden = true; tipp.hidden = false; faktorText.hidden = false;
    zeigeStand(); zeigeFaktor();
  }
  const zeigeStand = () => setzen(standText, T.stand(Math.min(ziel, stand), ziel));
  let faktorVorher = 0;
  function zeigeFaktor() {
    const f = fangFaktor(ev, kombo);
    if (f === faktorVorher) return;
    faktorVorher = f; setzen(faktorText, T.faktor(f));
    faktorText.className = 'fangen-faktor k' + Math.min(4, f);
  }

  function plopp(text, x, y, klasse = '') {
    const e = document.createElement('span');
    e.className = 'turm-plopp ' + klasse; e.textContent = text;
    e.style.left = Math.max(70, Math.min(br - 70, x)) + 'px'; e.style.top = y + 'px';
    texte.appendChild(e);
    setTimeout(() => e.remove(), D.ploppMs);
  }
  function rufen(text) {
    const links = Math.random() < 0.5, e = document.createElement('span');
    e.className = 'turm-ruf ' + (links ? 'links' : 'rechts'); e.textContent = text;
    texte.appendChild(e);
    setTimeout(() => e.remove(), D.rufMs);
  }
  // Ein Ziegel fliegt vom Korb in den Zähler oben, danach zählt er hoch
  function fliegen(x, y, summe) {
    const z = zaehler.getBoundingClientRect(), w = wurzel.getBoundingClientRect();
    const e = document.createElement('img');
    e.className = 'turm-flug'; e.src = ziegelBild; e.alt = '';
    e.style.left = x + 'px'; e.style.top = y + 'px';
    wurzel.appendChild(e);
    setTimeout(() => requestAnimationFrame(() => { e.style.transform = `translate(${z.left - w.left + D.zielX - x}px, ${z.top - w.top + z.height / 2 - y}px) scale(.5)`; e.style.opacity = '.5'; }), 20);
    setTimeout(() => {
      e.remove();
      if (offen !== ich) return;
      setzen(zaehlerZahl, '+' + zahl(summe));
      zaehler.classList.remove('puls'); void zaehler.offsetWidth; zaehler.classList.add('puls');
    }, D.flugMs);
  }
  function streuen(x, y, n, farben, kraft = 1) {
    for (let i = 0; i < n; i++) {
      const w = -Math.PI * (0.1 + 0.8 * Math.random()), v = (90 + Math.random() * 170) * kraft;
      splitter.push({ x, y, vx: Math.cos(w) * v, vy: Math.sin(w) * v, t: 0, sek: 0.6 + Math.random() * 0.5, r: 3 + Math.random() * 4, f: waehlen(farben), d: Math.random() * TAU });
    }
  }
  function patzer(x, y, text, farben) {
    kombo = 0; leben--; wackeln = 1; zeigeFaktor();
    herzen[leben]?.classList.add('weg');
    streuen(x, y, 14, farben, 1.1);
    plopp(text, x, y - 40, 'patzer');
    aktionen.klang('matchKo');
    if (Math.random() < 0.5) rufen(waehlen(T.rufe));
    if (leben <= 0) { zustand = 'vorbei'; setTimeout(() => endeZeigen(false), D.vorbeiMs); }
  }
  function gefangen(t) {
    const x = korbX * br, y = korbOben();
    huepf = 1;
    if (t.art === 'krug') { patzer(x, y, T.krug, D.splitterKrug); return; }
    kombo++; lauf.gefangen++; lauf.beste = Math.max(lauf.beste, kombo);
    tipp.hidden = true;
    const vorher = faktorVorher, r = aktionen.ziegel(kombo);
    zeigeFaktor();
    streuen(x, y, 6, D.splitterZiegel, 0.6);
    if (!r) return;
    stand = Math.min(ziel, stand + 1); zeigeStand();
    lauf.ziegel += r.sterne;
    plopp('+' + zahl(r.sterne), x, sandY() - korbH() - 72, 'ziegel'); // über der Faktor-Plakette
    fliegen(x, y, lauf.ziegel);
    if (r.faktor > vorher) { plopp(T.kombo(r.faktor), br / 2, ho * 0.36, 'perfekt k' + Math.min(5, r.faktor + 1)); aktionen.klang('rittStern' + Math.min(5, r.faktor)); rufen(waehlen(T.rufe)); } else aktionen.klang('rittTreffer');
    if (r.fertig) {
      zustand = 'fertig'; tipp.hidden = true;
      aktionen.klang('levelHoch'); rufen(waehlen(T.rufe));
      for (let i = 0; i < 5; i++) setTimeout(() => streuen(br * (0.2 + 0.15 * i), ho * 0.3, 18, D.splitterZiegel, 2.2), i * D.jubelMs);
      setTimeout(() => endeZeigen(true), D.fertigMs);
    }
  }
  function endeZeigen(fertig) {
    if (offen !== ich) return;
    tipp.hidden = true;
    setzen(ende.querySelector('h2'), fertig ? T.fertigTitel : T.vorbeiTitel);
    setzen(ende.querySelector('p'), fertig ? T.fertigText : T.vorbeiText(Math.min(ziel, stand), ziel));
    setzen(ende.querySelector('.turm-noten'), T.noten(lauf.gefangen, lauf.beste));
    setzen(ende.querySelector('.turm-summe'), T.summe(zahl(lauf.ziegel)));
    ende.querySelector('.turm-nochmal').hidden = fertig;
    setzen(ende.querySelector('.turm-zu'), fertig ? T.fertigKnopf : T.zu);
    ende.classList.toggle('fertig', fertig);
    ende.hidden = false; faktorText.hidden = true;
  }
  wurzel.querySelector('.turm-nochmal').addEventListener('click', () => { aktionen.klang('tipp'); neu(); });
  // Korb folgt dem Finger (Tippen und Ziehen, überall auf der Fläche)
  const fingerX = (e) => { const r = flaeche.getBoundingClientRect(); zielX = Math.min(1 - R.korb / 2, Math.max(R.korb / 2, (e.clientX - r.left) / r.width)); };
  flaeche.addEventListener('pointerdown', (e) => { e.preventDefault(); fingerX(e); });
  flaeche.addEventListener('pointermove', (e) => { if (e.pointerType !== 'mouse' || e.buttons) fingerX(e); });

  // ---------- Malen ----------
  function himmel() {
    const g = c.createLinearGradient(0, ho, 0, 0), H = D.himmel;
    g.addColorStop(0, H[0]); g.addColorStop(0.5, H[1]); g.addColorStop(1, H[2]);
    c.fillStyle = g; c.fillRect(0, 0, br, ho);
    for (let i = 0; i < 3; i++) { // Wolken ziehen vorbei
      const x = ((uhr * (10 + i * 4) + i * 300) % (br + 260)) - 130, y = balkenY + 60 + i * ho * 0.2;
      c.fillStyle = D.wolkeSchatten; c.beginPath(); c.ellipse(x + 4, y + 6, 54, 16, 0, 0, TAU); c.fill();
      c.fillStyle = D.wolke; c.beginPath(); c.ellipse(x, y, 50, 15, 0, 0, TAU); c.ellipse(x - 22, y - 8, 24, 16, 0, 0, TAU); c.ellipse(x + 18, y - 12, 28, 18, 0, 0, TAU); c.fill();
    }
  }
  function boden() {
    const y = sandY();
    c.fillStyle = D.duene[1]; c.beginPath(); c.moveTo(0, y - ho * 0.05);
    for (let x = 0; x <= br; x += 20) c.lineTo(x, y - ho * 0.06 - Math.sin(x / br * 5 + 1) * ho * 0.025);
    c.lineTo(br, y); c.lineTo(0, y); c.fill();
    for (const d of deko) {
      const w = d.b * br, h = w * d.i.height / d.i.width;
      c.drawImage(d.i, d.x * br, y - h + ho * 0.02, w, h);
    }
    c.fillStyle = D.sand; c.fillRect(0, y, br, ho);
    c.fillStyle = D.sandKante; c.fillRect(0, y, br, 3);
  }
  function kran() { // Holzbalken quer über den Himmel, Laufkatze mit Seil und Haken über der nächsten Stelle
    const y = balkenY, g = c.createLinearGradient(0, y - 9, 0, y + 9);
    g.addColorStop(0, D.balken[0]); g.addColorStop(1, D.balken[1]);
    c.fillStyle = g; c.strokeStyle = D.umriss; c.lineWidth = 3;
    c.fillRect(-4, y - 9, br + 8, 18); c.strokeRect(-4, y - 9, br + 8, 18);
    const x = hakenX * br;
    c.fillStyle = D.haken; c.fillRect(x - 16, y - 13, 32, 12); c.strokeRect(x - 16, y - 13, 32, 12);
    c.strokeStyle = D.seil; c.lineWidth = 3; c.beginPath(); c.moveTo(x, y); c.lineTo(x, y + 26); c.stroke();
    c.strokeStyle = D.haken; c.lineWidth = 4; c.beginPath(); c.arc(x, y + 32, 7, -Math.PI / 2, Math.PI * 0.9); c.stroke();
  }
  function teilMalen(t) {
    const b = B[t.art];
    if (!b) return;
    const w = teilB() * (t.art === 'krug' ? 0.8 : 1), h = w * b.height / b.width;
    c.save(); c.translate(t.x * br, t.y); c.rotate(t.dreh); c.drawImage(b, -w / 2, -h / 2, w, h); c.restore();
  }
  function korb() {
    const b = B.korb, w = korbB(), h = korbH(), x = korbX * br + (ruhig ? 0 : Math.sin(uhr * 40) * wackeln * 6);
    const s = 1 + (ruhig ? 0 : Math.sin(Math.min(1, huepf) * Math.PI) * 0.08);
    if (b) c.drawImage(b, x - w * s / 2, sandY() - h * s + 4, w * s, h * s);
    faktorText.style.transform = `translate(${Math.round(x)}px, ${Math.round(sandY() - h - 30)}px)`;
  }

  let vorher = performance.now();
  function malen(jetzt) {
    if (offen !== ich) return;
    ich.bild = requestAnimationFrame(malen);
    const dt = Math.min(0.05, Math.max(0, (jetzt - vorher) / 1000)); vorher = jetzt; uhr += dt;
    korbX += (zielX - korbX) * Math.min(1, dt * D.folgen);
    hakenX += (naechstesX - hakenX) * Math.min(1, dt * 5);
    huepf = Math.max(0, huepf - dt * 1000 / D.huepfMs); wackeln = Math.max(0, wackeln - dt * 2);
    if (uhr > naechsterRuf && zustand === 'spielt') { naechsterRuf = uhr + zwischen(D.rufAlleSek); if (Math.random() < 0.4) rufen(waehlen(T.rufe)); }
    // Neues Teil am Haken
    if (zustand === 'spielt' && uhr >= naechstesAb) {
      const tempo = fangTempo(ev, lauf.gefangen);
      const krug = lauf.gefangen >= 2 && Math.random() < tempo.krug && !teile.some((t) => t.art === 'krug' && t.y < ho * 0.5);
      teile.push({ art: krug ? 'krug' : 'ziegel', x: hakenX, y: balkenY + 40, v: tempo.fall, dreh: 0, w: (Math.random() * 2 - 1) * D.dreh, geprueft: false });
      naechstesX = naechsterOrt(ev, hakenX); naechstesAb = uhr + tempo.abstand;
    }
    // Fallen, fangen, runterfallen
    const oben = korbOben();
    for (let i = teile.length - 1; i >= 0; i--) {
      const t = teile[i];
      t.y += t.v * ho * dt; if (!ruhig) t.dreh += t.w * dt;
      if (!t.geprueft && t.y >= oben) {
        t.geprueft = true;
        if (zustand === 'spielt' && imKorb(t.x - korbX, R.korb, R.teil)) { teile.splice(i, 1); gefangen(t); continue; }
      }
      if (t.y >= sandY() + 6) {
        teile.splice(i, 1);
        if (t.art === 'ziegel' && zustand === 'spielt') patzer(t.x * br, sandY(), T.runter, D.splitterZiegel);
        else streuen(t.x * br, sandY(), 8, t.art === 'krug' ? D.splitterKrug : D.splitterZiegel, 0.7);
      }
    }

    c.setTransform(dpr, 0, 0, dpr, 0, 0);
    himmel(); boden(); kran();
    for (const t of teile) teilMalen(t);
    korb();
    for (let i = splitter.length - 1; i >= 0; i--) {
      const p = splitter[i]; p.t += dt;
      if (p.t > p.sek) { splitter.splice(i, 1); continue; }
      p.vy += 520 * dt; p.x += p.vx * dt; p.y += p.vy * dt;
      c.save(); c.translate(p.x, p.y); c.rotate(p.d + p.t * 6); c.globalAlpha = Math.min(1, (1 - p.t / p.sek) * 2);
      c.fillStyle = p.f; c.fillRect(-p.r, -p.r * 0.55, p.r * 2, p.r * 1.1); c.restore();
    }
    c.globalAlpha = 1;
  }
  neu();
  ich.bild = requestAnimationFrame(malen);
  // nur für werkzeuge/babel/spielen.mjs: Korb steuern und sehen, was fällt
  wurzel.fangen = { teile: () => teile.map((t) => ({ art: t.art, x: t.x, y: t.y / ho })), korb: (x) => { zielX = x; }, oben: () => korbOben() / ho, zustand: () => zustand };
}
