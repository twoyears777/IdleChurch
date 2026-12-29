// ANSICHT: Minispiel „Bau den Turm höher“ (Event Turmbau zu Babel, ab 1.31.0, Wunsch Lukas 29.12.2026: Minispiele als Quests).
// Eine Zeichenfläche (Canvas) wie beim Wimmelbild: Eine Etage pendelt am Kranseil über dem Turm, Tippen setzt sie ab, der
// Überhang bricht ab und fällt. Unten rufen Bauleute Kauderwelsch. Ab 1.32.0 (Lukas: Punkte und Platzierung müssen sichtbar was
// bringen): jede Etage zeigt ihre Note mit Faktor (Knapp ×1 / Gut ×2 / Perfekt ×3+), so viele Ziegel fliegen in den Zähler oben,
// eine goldene Linie zeigt, ab welcher Höhe es Ziegel gibt, am Ende eine Abrechnung.
// Regeln: js/logik/turmstapeln.js, Farben/Maße: design/turmstapeln.js, Texte: eventTexte(event).stapeln, Aussehen: design/event-babel.css.
import { TURM as D } from '../../design/turmstapeln.js';
import { SYMBOLE } from '../../design/aussehen.js';
import { ASSETS } from '../../design/assets.js';
import { TEXTE } from '../inhalte/texte.js';
import { etageSetzen, pendelX, etagenTempo, etageNote, etagenFaktor } from '../logik/turmstapeln.js';
import { esc, setzen, zahl } from './format.js';

const TAU = Math.PI * 2;
const waehlen = (liste) => liste[Math.floor(Math.random() * liste.length)];
const zwischen = ([a, b]) => a + Math.random() * (b - a);
let offen = null;
export const turmOffen = () => !!offen;

function bildLaden(pfad) {
  return new Promise((ok) => { const b = new Image(); b.onload = () => ok(b); b.onerror = () => ok(null); b.src = pfad; });
}
function rund(c, x, y, b, h, r) { // abgerundetes Rechteck (fehlt als Canvas-Befehl auf älteren iPhones)
  r = Math.max(0, Math.min(r, b / 2, h / 2));
  c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + b, y, x + b, y + h, r); c.arcTo(x + b, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + b, y, r); c.closePath();
}
// daten = { texte, event, ziel, bisher }, aktionen = { etage(hoehe, faktor) → { sterne, fertig } | null, klang(name), zu() }
export function turmOeffnen(ebene, daten, aktionen) {
  if (offen) return;
  const T = daten.texte, ev = daten.event, R = ev.stapeln, ziel = daten.ziel, ziegelBild = ASSETS.eventUi(ev.bilder, 'stern');
  const wurzel = document.createElement('div');
  wurzel.className = 'turm';
  wurzel.innerHTML = `<canvas class="turm-bild" aria-label="${esc(T.titel)}"></canvas><div class="turm-texte"></div>
    <div class="turm-linie" hidden><span>${esc(T.linie)}</span></div>
    <div class="turm-kopf"><b>${esc(T.titel)}</b><span class="turm-hoehe"></span><span class="turm-zaehler"><img src="${esc(ziegelBild)}" alt=""><b>+0</b></span>
      <button class="schliessen" aria-label="${esc(TEXTE.rangliste.schliessen)}">${SYMBOLE.schliessen}</button></div>
    <p class="turm-tipp">${esc(T.tipp)}</p>
    <div class="turm-ende" hidden><h2></h2><p></p><div class="turm-abrechnung"><span class="turm-noten"></span><b class="turm-summe"></b></div><div class="turm-knoepfe"><button class="segen-knopf turm-nochmal">${esc(T.nochmal)}</button>
      <button class="segen-knopf turm-zu">${esc(T.zu)}</button></div></div>`;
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
  const texte = wurzel.querySelector('.turm-texte'), hoeheText = wurzel.querySelector('.turm-hoehe'), ende = wurzel.querySelector('.turm-ende');
  const tipp = wurzel.querySelector('.turm-tipp'), linie = wurzel.querySelector('.turm-linie');
  const zaehler = wurzel.querySelector('.turm-zaehler'), zaehlerZahl = zaehler.querySelector('b');
  const deko = [];
  Promise.all(D.deko.map(([p, x, b]) => bildLaden(p).then((i) => i && deko.push({ i, x, b })))).catch(() => {});

  // ---------- Maße ----------
  let br = 0, ho = 0, dpr = 1, fh = 0;
  const messen = () => {
    const r = wurzel.getBoundingClientRect();
    if (!r.width) return;
    dpr = Math.min(D.dprMax, globalThis.devicePixelRatio || 1);
    br = r.width; ho = r.height;
    fh = Math.min(br * D.etage, ho * D.hoeheMax);
    flaeche.width = Math.round(br * dpr); flaeche.height = Math.round(ho * dpr);
  };
  messen();
  addEventListener('resize', messen); ich.abbau.push(() => removeEventListener('resize', messen));
  const bodenY = () => ho * (1 - D.boden); // Oberkante Sand in Bildschirm-px bei Kamera 0

  // ---------- Spielstand ----------
  const ruhig = !!globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  let uhr = 0, etagen, schwebt, kette, bisher = daten.bisher, zustand, kamY = 0, wackeln = 0, naechsterRuf = zwischen(D.rufAlleSek);
  let lauf, linieY = null; // lauf = Noten und Ziegel dieses Versuchs (für Zähler und Abrechnung)
  const brocken = [], funken = [], ringe = [];
  const sb = R.startBreite;
  function neu() {
    etagen = [{ x: (1 - sb) / 2, b: sb, sockel: true }];
    kette = 0; zustand = 'spielt'; schwebt = null; wackeln = 0;
    lauf = { knapp: 0, gut: 0, perfekt: 0, ziegel: 0, hinweis: false };
    setzen(zaehlerZahl, '+0');
    ende.hidden = true; tipp.hidden = bisher >= 2;
    naechste(0.4);
  }
  function naechste(warten = D.pauseSek) {
    const n = etagen.length, oben = etagen[n - 1];
    schwebt = { b: oben.b, ab: uhr + warten, start: uhr + warten, vonRechts: n % 2 === 0, tempo: etagenTempo(ev, n, ziel) };
  }
  const schwebX = () => pendelX(Math.max(0, uhr - schwebt.start), schwebt.b, schwebt.tempo, schwebt.vonRechts, R.rand);
  const hoehe = () => etagen.length - 1;
  const zeigeHoehe = () => setzen(hoeheText, T.etage(Math.min(ziel, Math.max(hoehe(), bisher)), ziel));

  // Text, der kurz aufploppt (Bildschirm-px)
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

  // Ziegel fliegen von der Etage in den Zähler oben (so viele wie der Faktor), danach zählt er hoch
  function fliegen(x, y, n, summe) {
    const z = zaehler.getBoundingClientRect(), w = wurzel.getBoundingClientRect();
    const dx = z.left - w.left + D.zielX - x, dy = z.top - w.top + z.height / 2 - y;
    for (let i = 0; i < n; i++) {
      const e = document.createElement('img');
      e.className = 'turm-flug'; e.src = ziegelBild; e.alt = '';
      e.style.left = x + (i - (n - 1) / 2) * D.flugAbstand + 'px'; e.style.top = y + 'px';
      wurzel.appendChild(e);
      setTimeout(() => requestAnimationFrame(() => { e.style.transform = `translate(${dx - (i - (n - 1) / 2) * D.flugAbstand}px, ${dy}px) scale(.5)`; e.style.opacity = '.5'; }), 20 + i * D.flugVersatzMs);
      setTimeout(() => e.remove(), D.flugMs + i * D.flugVersatzMs);
    }
    setTimeout(() => {
      if (offen !== ich) return;
      setzen(zaehlerZahl, '+' + zahl(summe));
      zaehler.classList.remove('puls'); void zaehler.offsetWidth; zaehler.classList.add('puls');
    }, D.flugMs + (n - 1) * D.flugVersatzMs);
  }

  function absetzen() {
    if (zustand !== 'spielt' || !schwebt || uhr < schwebt.ab) return;
    const x = schwebX(), oben = etagen[etagen.length - 1];
    const r = etageSetzen(oben, { x, b: schwebt.b }, R.toleranz);
    const yWelt = etagen.length; // Etagen-Nummer der neuen Etage
    if (!r) { // ganz daneben: fällt herunter, Turm wackelt
      brocken.push({ x, b: schwebt.b, y: yWelt, vx: (x + schwebt.b / 2 < oben.x + oben.b / 2 ? -1 : 1) * 0.12, vy: 0, dreh: 0, w: (Math.random() - 0.5) * 6, nr: yWelt });
      schwebt = null; zustand = 'vorbei'; wackeln = 1; kette = 0;
      aktionen.klang('matchKo'); rufen(waehlen(T.rufe));
      setTimeout(() => vorbeiZeigen(false), D.vorbeiMs);
      return;
    }
    etagen.push({ x: r.x, b: r.b, nr: yWelt });
    if (r.ab) brocken.push({ ...r.ab, y: yWelt, vx: (r.ab.x < r.x ? -1 : 1) * 0.08, vy: 0, dreh: 0, w: (r.ab.x < r.x ? -1 : 1) * (2 + Math.random() * 3), nr: yWelt });
    kette = r.perfekt ? kette + 1 : 0;
    const note = etageNote(r, oben.b, ev), faktor = etagenFaktor(ev, note, kette);
    lauf[note]++;
    const sx = (r.x + r.b / 2) * br, sy = etageBildY(yWelt) - fh * 0.4;
    plopp(T.faktor(T.note[note], faktor), sx, sy - 34, 'note-' + note + ' k' + Math.min(5, faktor - 1));
    if (r.perfekt) {
      ringe.push({ x: r.x, b: r.b, y: yWelt, t: 0 });
      aktionen.klang('rittStern' + Math.min(5, kette));
      if (kette >= 2 && Math.random() < 0.6) rufen(waehlen(T.rufe));
    } else aktionen.klang('rittTreffer');
    streuen(sx, sy + fh * 0.4, r.perfekt ? 16 : note === 'gut' ? 10 : 6, r.perfekt ? 1.4 : 0.8);
    const g = aktionen.etage(hoehe(), faktor);
    if (g) {
      bisher = Math.max(bisher, hoehe());
      lauf.ziegel += g.sterne;
      plopp('+' + zahl(g.sterne), sx, sy, 'ziegel');
      fliegen(sx, sy + fh * 0.75, faktor, lauf.ziegel);
    } else if (!lauf.hinweis && hoehe() <= bisher) { lauf.hinweis = true; plopp(T.unterLinie, br / 2, ho * D.hinweisY, 'leise'); }
    zeigeHoehe();
    if (hoehe() >= 2) tipp.hidden = true;
    if (hoehe() >= ziel) {
      schwebt = null; zustand = 'fertig'; tipp.hidden = true;
      aktionen.klang('levelHoch'); rufen(waehlen(T.rufe));
      for (let i = 0; i < 5; i++) setTimeout(() => streuen(br * (0.2 + 0.15 * i), ho * 0.3, 18, 2.2), i * D.jubelMs);
      setTimeout(() => vorbeiZeigen(true), D.fertigMs);
      return;
    }
    naechste();
  }
  function vorbeiZeigen(fertig) {
    if (offen !== ich) return;
    tipp.hidden = true;
    setzen(ende.querySelector('h2'), fertig ? T.fertigTitel : T.vorbeiTitel);
    setzen(ende.querySelector('p'), fertig ? T.fertigText : T.vorbeiText(Math.min(ziel, bisher), ziel));
    setzen(ende.querySelector('.turm-noten'), T.noten(lauf));
    setzen(ende.querySelector('.turm-summe'), T.summe(zahl(lauf.ziegel)));
    ende.querySelector('.turm-nochmal').hidden = fertig;
    setzen(ende.querySelector('.turm-zu'), fertig ? T.fertigKnopf : T.zu);
    ende.classList.toggle('fertig', fertig);
    ende.hidden = false;
  }
  wurzel.querySelector('.turm-nochmal').addEventListener('click', () => { aktionen.klang('tipp'); neu(); });
  flaeche.addEventListener('pointerdown', (e) => { e.preventDefault(); absetzen(); });

  function streuen(x, y, n, kraft = 1) {
    for (let i = 0; i < n; i++) {
      const w = -Math.PI * (0.1 + 0.8 * Math.random()), v = (90 + Math.random() * 160) * kraft;
      funken.push({ x, y, vx: Math.cos(w) * v, vy: Math.sin(w) * v, t: 0, sek: 0.7 + Math.random() * 0.5, r: 3 + Math.random() * 4, f: waehlen(D.funken), d: Math.random() * TAU });
    }
  }

  // ---------- Malen ----------
  // Etage n (0 = Sockel) → Oberkante in Bildschirm-px
  const etageBildY = (n) => bodenY() - (n + 1) * fh + kamY;
  function etageMalen(x, b, y, n, sockel = false, alpha = 1) {
    const px = x * br, pb = b * br, f = D.etagen[n % 2], r = Math.min(D.rundung, pb / 4);
    c.globalAlpha = alpha;
    const g = c.createLinearGradient(0, y, 0, y + fh);
    g.addColorStop(0, f[0]); g.addColorStop(1, f[1]);
    c.fillStyle = g; c.strokeStyle = D.umriss; c.lineWidth = 3;
    rund(c, px, y, pb, fh, r); c.fill(); c.stroke();
    c.fillStyle = f[2]; rund(c, px - 2, y - 2, pb + 4, fh * 0.2, r); c.fill(); c.stroke(); // Sims
    if (pb > 16) { // blaues Band mit Goldpunkten
      c.fillStyle = D.band; c.fillRect(px + 4, y + fh * 0.52, pb - 8, fh * 0.16);
      c.fillStyle = D.gold;
      const k = Math.max(1, Math.floor(pb / 26));
      for (let i = 0; i < k; i++) { c.beginPath(); c.arc(px + (i + 0.5) * pb / k, y + fh * 0.6, fh * 0.055, 0, TAU); c.fill(); }
    }
    if (pb > 60 && (n % 3 === 1 || sockel)) { // leuchtende Bogenfenster
      const k = sockel ? 3 : Math.min(3, Math.floor(pb / 60));
      for (let i = 0; i < k; i++) {
        const fx = px + (i + 0.5) * pb / k, fw = fh * 0.22, fy = y + fh * 0.28;
        c.fillStyle = D.fenster; c.strokeStyle = D.umriss; c.lineWidth = 2;
        c.beginPath(); c.moveTo(fx - fw, y + fh * (sockel ? 0.98 : 0.5)); c.lineTo(fx - fw, fy + fw); c.arc(fx, fy + fw, fw, Math.PI, 0); c.lineTo(fx + fw, y + fh * (sockel ? 0.98 : 0.5)); c.closePath(); c.fill(); c.stroke();
        c.fillStyle = D.fensterHell; c.beginPath(); c.arc(fx - fw * 0.2, fy + fw, fw * 0.45, 0, TAU); c.fill();
      }
    } else if (pb > 24) { // Ziegelfugen
      c.strokeStyle = D.fuge; c.lineWidth = 2;
      for (let i = 1; i < Math.floor(pb / 22); i++) { const sx = px + i * 22 + (n % 2) * 11; c.beginPath(); c.moveTo(sx, y + fh * 0.74); c.lineTo(sx, y + fh * 0.94); c.stroke(); }
    }
    c.globalAlpha = 1;
  }
  function himmel() { // je höher der Turm, desto weiter rutscht der Verlauf Richtung Nacht (zwei Verläufe übereinander geblendet)
    const h = Math.max(0, hoehe() - 1) / Math.max(1, ziel), H = D.himmel, k = h * (H.length - 3), a = Math.floor(k);
    for (const [i, alpha] of [[a, 1], [a + 1, k - a]]) {
      if (alpha <= 0 || i + 2 >= H.length) continue;
      const g = c.createLinearGradient(0, ho, 0, 0);
      g.addColorStop(0, H[i]); g.addColorStop(0.5, H[i + 1]); g.addColorStop(1, H[i + 2]);
      c.globalAlpha = alpha; c.fillStyle = g; c.fillRect(0, 0, br, ho);
    }
    c.globalAlpha = 1;
    if (h > 0.35) { // Sterne kommen dazu
      c.fillStyle = D.sterne;
      for (let i = 0; i < 40; i++) {
        const x = (i * 97.3) % br, y = ((i * 53.7) % (ho * 0.7)) + (kamY * 0.05) % 40;
        c.globalAlpha = Math.min(1, (h - 0.35) * 2) * (0.5 + 0.5 * Math.sin(uhr * 2 + i));
        c.fillRect(x, y, 2.2, 2.2);
      }
      c.globalAlpha = 1;
    }
    for (let i = 0; i < 4; i++) { // Wolken ziehen vorbei (Parallaxe)
      const x = ((uhr * (10 + i * 4) + i * 260) % (br + 260)) - 130, y = ho * 0.18 + i * ho * 0.22 + ((kamY * 0.45) % (ho * 0.9)) - ho * 0.2;
      c.fillStyle = D.wolkeSchatten; c.beginPath(); c.ellipse(x + 4, y + 6, 54, 16, 0, 0, TAU); c.fill();
      c.fillStyle = D.wolke; c.beginPath(); c.ellipse(x, y, 50, 15, 0, 0, TAU); c.ellipse(x - 22, y - 8, 24, 16, 0, 0, TAU); c.ellipse(x + 18, y - 12, 28, 18, 0, 0, TAU); c.fill();
    }
  }
  function boden() {
    const y = bodenY() + kamY;
    if (y > ho + 40) return;
    c.fillStyle = D.duene[1]; c.beginPath(); c.moveTo(0, y - ho * 0.05);
    for (let x = 0; x <= br; x += 20) c.lineTo(x, y - ho * 0.06 - Math.sin(x / br * 5 + 1) * ho * 0.025);
    c.lineTo(br, y); c.lineTo(0, y); c.fill();
    for (const d of deko) {
      const w = d.b * br, h = w * d.i.height / d.i.width;
      c.drawImage(d.i, d.x * br, y - h + fh * 0.25, w, h);
    }
    c.fillStyle = D.sand; c.fillRect(0, y, br, ho);
    c.fillStyle = D.sandKante; c.fillRect(0, y, br, 3);
  }

  let vorher = performance.now();
  function malen(jetzt) {
    if (offen !== ich) return;
    ich.bild = requestAnimationFrame(malen);
    const dt = Math.min(0.05, Math.max(0, (jetzt - vorher) / 1000)); vorher = jetzt; uhr += dt;
    // Kamera: Turmspitze bleibt unter dem oberen Rand
    const spitze = bodenY() - (etagen.length + 1) * fh;
    const soll = Math.max(0, ho * D.oben - spitze + fh);
    kamY += (soll - kamY) * Math.min(1, dt * 4);
    wackeln = Math.max(0, wackeln - dt * 1.2);
    // Goldene Linie: ab hier gibt es Ziegel (Rekord dieser Runde)
    const ly = hoehe() < bisher && bisher < ziel && zustand !== 'fertig' ? Math.round(etageBildY(bisher)) : null; // nur, solange man darunter baut
    if (ly !== linieY) { linieY = ly; linie.hidden = ly === null || ly < 0 || ly > ho; if (!linie.hidden) linie.style.transform = `translateY(${ly}px)`; }
    // Kauderwelsch von unten
    if (uhr > naechsterRuf && zustand === 'spielt') { naechsterRuf = uhr + zwischen(D.rufAlleSek); if (Math.random() < 0.5) rufen(waehlen(T.rufe)); }

    c.setTransform(dpr, 0, 0, dpr, 0, 0);
    himmel(); boden();
    const schief = ruhig ? 0 : Math.sin(uhr * 18) * wackeln * 0.02;
    for (const e of etagen) {
      const y = etageBildY(e.nr || 0), dx = schief * (bodenY() + kamY - y);
      etageMalen(e.x + dx / br, e.b, y, e.nr || 0, !!e.sockel);
    }
    for (let i = ringe.length - 1; i >= 0; i--) { // weißer Blitz bei „perfekt“
      const r = ringe[i]; r.t += dt * 2.2;
      if (r.t >= 1) { ringe.splice(i, 1); continue; }
      const y = etageBildY(r.y), w = 6 + r.t * 22;
      c.globalAlpha = 1 - r.t; c.strokeStyle = D.perfekt; c.lineWidth = 5 * (1 - r.t) + 1;
      rund(c, r.x * br - w, y - w, r.b * br + 2 * w, fh + 2 * w, D.rundung + w); c.stroke(); c.globalAlpha = 1;
    }
    if (schwebt) { // pendelt am Kranseil
      const x = uhr < schwebt.start ? (schwebt.vonRechts ? 1 - schwebt.b * (1 - R.rand) : -schwebt.b * R.rand) : schwebX();
      const y = etageBildY(etagen.length) - fh * 0.9 - Math.max(0, schwebt.ab - uhr) * fh * 3;
      const mx = (x + schwebt.b / 2) * br;
      c.strokeStyle = D.seil; c.lineWidth = 3; c.beginPath(); c.moveTo(mx, 0); c.lineTo(mx, y - fh * 0.3); c.stroke();
      c.strokeStyle = D.haken; c.lineWidth = 4; c.beginPath(); c.moveTo(mx - fh * 0.25, y); c.lineTo(mx, y - fh * 0.32); c.lineTo(mx + fh * 0.25, y); c.stroke();
      etageMalen(x, schwebt.b, y, etagen.length);
    }
    for (let i = brocken.length - 1; i >= 0; i--) { // abgebrochene Stücke fallen
      const k = brocken[i]; k.vy += 2.4 * dt; k.x += k.vx * dt; k.dreh += k.w * dt; k.fall = (k.fall || 0) + k.vy * dt * br;
      const y = etageBildY(k.y) + k.fall;
      if (y > ho + 80) { brocken.splice(i, 1); continue; }
      c.save(); c.translate((k.x + k.b / 2) * br, y + fh / 2); c.rotate(k.dreh); c.translate(-(k.x + k.b / 2) * br, -(y + fh / 2));
      etageMalen(k.x, k.b, y, k.nr, false, 0.95); c.restore();
    }
    for (let i = funken.length - 1; i >= 0; i--) { // Ziegelsplitter
      const p = funken[i]; p.t += dt;
      if (p.t > p.sek) { funken.splice(i, 1); continue; }
      p.vy += 520 * dt; p.x += p.vx * dt; p.y += p.vy * dt;
      c.save(); c.translate(p.x, p.y); c.rotate(p.d + p.t * 6); c.globalAlpha = Math.min(1, (1 - p.t / p.sek) * 2);
      c.fillStyle = p.f; c.fillRect(-p.r, -p.r * 0.55, p.r * 2, p.r * 1.1); c.restore();
    }
    c.globalAlpha = 1;
  }
  neu(); zeigeHoehe();
  ich.bild = requestAnimationFrame(malen);
  wurzel.turm = { absetzen, schwebt: () => schwebt && { x: schwebX(), b: schwebt.b, bereit: uhr >= schwebt.ab }, oben: () => etagen[etagen.length - 1], hoehe }; // nur für werkzeuge/babel/spielen.mjs
}
