// ANSICHT: Gemeinsamer Rahmen der Minispiele ab 1.33.0 (Events David, Speisung, Jona; Wunsch Lukas 30.12.2026). Baut das Fenster
// wie „Fang die Ziegel“ (js/ansicht/ziegelfangen.js, Klassen .turm-* und .fangen-* in design/event-babel.css): Zeichenfläche,
// Kopf mit Titel, Stand, Zähler und Leben, Tipp, fliegende Währung, Plopp-Texte, Rufe, Splitter, Endfenster mit Abrechnung.
// Das einzelne Spiel (js/ansicht/minispiele/*.js) liefert nur Regeln im Bild: neu(), schritt(dt), malen(c), finger(art, x, y).
// Treffer und Patzer meldet es über r.treffer(x, y) bzw. r.patzer(x, y, text, farben); Zählen und Belohnung macht der Rahmen.
// Farben/Maße: design/minispiele.js (RAHMEN), Regeln: js/logik/minispiele.js.
import { RAHMEN as D } from '../../design/minispiele.js';
import { SYMBOLE } from '../../design/aussehen.js';
import { ASSETS } from '../../design/assets.js';
import { TEXTE } from '../inhalte/texte.js';
import { komboFaktor } from '../logik/minispiele.js';
import { esc, setzen, zahl } from './format.js';

const TAU = Math.PI * 2;
export const waehlen = (liste) => liste[Math.floor(Math.random() * liste.length)];
export const zwischen = ([a, b]) => a + Math.random() * (b - a);
let offen = null;
export const minispielOffen = () => (offen ? offen.art : '');

export function bildLaden(pfad) {
  return new Promise((ok) => { const b = new Image(); b.onload = () => ok(b); b.onerror = () => ok(null); b.src = pfad; });
}
// Bild mit Fußpunkt (x, y) unten mittig zeichnen, Breite w (Höhe aus dem Bild); spiegeln = nach links schauen
export function bildUnten(c, b, x, y, w, spiegeln = false, dreh = 0) {
  if (!b) return 0;
  const h = w * b.height / b.width;
  c.save(); c.translate(x, y); if (dreh) c.rotate(dreh); if (spiegeln) c.scale(-1, 1);
  c.drawImage(b, -w / 2, -h, w, h); c.restore();
  return h;
}
// Breite, mit der ein Bild in ein Quadrat der Seite g passt (hohe, schmale Bilder werden nicht riesig, ab 1.34.0)
// Abgerundetes Rechteck als Pfad (ab 1.34.0, Prüfung): c.roundRect gibt es erst ab iOS 16 / Chrome 99, das Spiel läuft voll ab iOS 15
export function rundRechteck(c, x, y, b, h, rad) {
  if (c.roundRect) { c.roundRect(x, y, b, h, rad); return; }
  const q = Math.min(rad, b / 2, h / 2);
  c.moveTo(x + q, y); c.arcTo(x + b, y, x + b, y + h, q); c.arcTo(x + b, y + h, x, y + h, q); c.arcTo(x, y + h, x, y, q); c.arcTo(x, y, x + b, y, q); c.closePath();
}
export const passend = (b, g) => (b ? g * Math.min(1, b.width / b.height) : g);
// Bild mittig auf (x, y)
export function bildMitte(c, b, x, y, w, dreh = 0, spiegeln = false) {
  if (!b) return 0;
  const h = w * b.height / b.width;
  c.save(); c.translate(x, y); if (dreh) c.rotate(dreh); if (spiegeln) c.scale(-1, 1);
  c.drawImage(b, -w / 2, -h / 2, w, h); c.restore();
  return h;
}

// daten = { art, texte, event, ziel, stand }, aktionen = { treffer(kombo) → { sterne, faktor, fertig } | null, klang(name), zu() },
// bauen(r) → Spiel { bilder: { name: pfad }, leben?, lebenSymbol?, neu(), schritt(dt), malen(c), finger(art, x, y, e), test?() }
export function minispielOeffnen(ebene, daten, aktionen, bauen) {
  if (offen) return;
  const T = daten.texte, ev = daten.event, W = ev[daten.art], ziel = daten.ziel, waehrung = ASSETS.eventUi(ev.bilder, 'stern');
  const wurzel = document.createElement('div');
  wurzel.className = `turm fangen minispiel ms-${daten.art}`;
  ebene.appendChild(wurzel);
  document.body.classList.add('fenster-auf', 'welt-verdeckt');
  const ich = offen = { art: daten.art, wurzel, bild: 0, abbau: [] };

  // ---------- Was das Spiel sieht und meldet ----------
  const r = {
    T, ev, W, art: daten.art, B: {}, br: 0, ho: 0, dpr: 1, uhr: 0, kopfUnten: 0, kombo: 0, zustand: 'laedt', lauf: null, // 'laedt' bis die Bilder da sind (ab 1.34.0)
    ruhig: !!globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches,
    faktor: () => komboFaktor(W, r.kombo),
    treffer, patzer, komboWeg, plopp, rufen, streuen, faktorBei, klang: (n) => aktionen.klang(n),
  };
  const spiel = bauen(r);
  const leben = spiel.leben || W.leben, lebenSymbol = spiel.lebenSymbol || D.herz;
  wurzel.innerHTML = `<canvas class="turm-bild" aria-label="${esc(T.titel)}"></canvas><div class="turm-texte"></div>
    <span class="fangen-faktor"></span>
    <div class="turm-kopf"><b>${esc(T.titel)}</b><span class="turm-hoehe"></span><span class="turm-zaehler"><img src="${esc(waehrung)}" alt=""><b>+0</b></span>
      <span class="fangen-leben">${Array.from({ length: leben }, () => `<i>${lebenSymbol}</i>`).join('')}</span>
      <button class="schliessen" aria-label="${esc(TEXTE.rangliste.schliessen)}">${SYMBOLE.schliessen}</button></div>
    <p class="turm-tipp">${esc(T.tipp)}</p>
    <div class="turm-ende" hidden><h2></h2><p></p><div class="turm-abrechnung"><span class="turm-noten"></span><b class="turm-summe"></b></div><div class="turm-knoepfe">
      <button class="segen-knopf turm-nochmal">${esc(T.nochmal)}</button><button class="segen-knopf turm-zu">${esc(T.zu)}</button></div></div>`;
  const zu = () => {
    if (offen !== ich) return;
    cancelAnimationFrame(ich.bild);
    for (const f of ich.abbau) f();
    spiel.abbau?.(); // eigene Hilfsflächen des Spiels freigeben (ab 1.34.0)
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
  flaeche.style.visibility = 'hidden'; // bis die Bilder da sind (sonst schwarze Fläche)
  const zaehler = wurzel.querySelector('.turm-zaehler'), zaehlerZahl = zaehler.querySelector('b'), herzen = [...wurzel.querySelectorAll('.fangen-leben i')];
  // ab 1.34.0 (Prüfung): erst losspielen, wenn die Bilder da sind (sonst unsichtbare Dinge, die Leben kosten); höchstens D.ladenMs warten
  const geladen = Promise.race([
    Promise.all(Object.entries(spiel.bilder || {}).map(([n, p]) => bildLaden(p).then((i) => { r.B[n] = i; }))),
    new Promise((ok) => setTimeout(ok, D.ladenMs)),
  ]).catch(() => {});

  // ---------- Maße ----------
  const messen = () => {
    const w = wurzel.getBoundingClientRect();
    if (!w.width) return;
    r.dpr = Math.min(D.dprMax, globalThis.devicePixelRatio || 1);
    r.br = w.width; r.ho = w.height;
    r.kopfUnten = kopf.getBoundingClientRect().bottom - w.top;
    flaeche.width = Math.round(r.br * r.dpr); flaeche.height = Math.round(r.ho * r.dpr);
    spiel.messen?.();
    if (ruht) bildMalen(0); // Schleife steht (Endfenster): neue Fläche einmal füllen
  };
  let ruht = false; // ab 1.34.0: kurz nach dem Endfenster steht die Schleife (Akku), „Nochmal“ startet sie wieder
  messen();
  const nachMessen = () => { messen(); setTimeout(() => { if (offen === ich) messen(); }, D.nachMessenMs); }; // iOS meldet beim Drehen manchmal erst später die neue Größe
  addEventListener('resize', nachMessen); ich.abbau.push(() => removeEventListener('resize', nachMessen));

  // ---------- Spielstand ----------
  let stand = daten.stand, naechsterRuf = zwischen(D.rufAlleSek), lebenRest = leben, faktorVorher = 0;
  const splitter = [];
  function neu() {
    r.kombo = 0; lebenRest = leben; r.zustand = 'spielt';
    r.lauf = { treffer: 0, beste: 0, sterne: 0 };
    setzen(zaehlerZahl, '+0'); herzen.forEach((h) => h.classList.remove('weg'));
    ende.hidden = true; tipp.hidden = false; faktorText.hidden = false;
    splitter.length = 0;
    spiel.neu();
    zeigeStand(); faktorVorher = 0; zeigeFaktor();
  }
  const zeigeStand = () => setzen(standText, T.stand(Math.min(ziel, stand), ziel));
  function zeigeFaktor() {
    const f = r.faktor();
    if (f === faktorVorher) return;
    faktorVorher = f; setzen(faktorText, T.faktor(f));
    faktorText.className = 'fangen-faktor k' + Math.min(4, f);
  }
  function faktorBei(x, y) { // Combo-Anzeige folgt der Figur, bleibt aber unter dem Kopf und im Bild
    const fx = Math.max(34, Math.min(r.br - 60, x)), fy = Math.max(r.kopfUnten + 8, Math.min(r.ho - 50, y));
    faktorText.style.transform = `translate(${Math.round(fx)}px, ${Math.round(fy)}px)`;
  }

  function plopp(text, x, y, klasse = '') {
    const e = document.createElement('span');
    e.className = 'turm-plopp ' + klasse; e.textContent = text;
    e.style.left = Math.max(70, Math.min(r.br - 70, x)) + 'px'; e.style.top = y + 'px';
    texte.appendChild(e);
    setTimeout(() => e.remove(), D.ploppMs);
  }
  function rufen(text) {
    texte.querySelectorAll('.turm-ruf').forEach((alt) => alt.remove()); // immer nur eine Sprechblase
    const links = Math.random() < 0.5, e = document.createElement('span');
    e.className = 'turm-ruf ' + (links ? 'links' : 'rechts'); e.textContent = text;
    if (spiel.rufY) { e.style.top = Math.round(spiel.rufY()) + 'px'; e.style.bottom = 'auto'; } // ab 1.34.0: wo unten gespielt wird, oben rufen
    texte.appendChild(e);
    setTimeout(() => e.remove(), D.rufMs);
  }
  // Die Währung fliegt von der Trefferstelle in den Zähler oben, danach zählt er hoch
  function fliegen(x, y, summe) {
    const z = zaehler.getBoundingClientRect(), w = wurzel.getBoundingClientRect();
    const e = document.createElement('img');
    e.className = 'turm-flug'; e.src = waehrung; e.alt = '';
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
  function streuen(x, y, n, farben, kraft = 1, form = 'eckig') {
    for (let i = 0; i < n && splitter.length < D.splitterMax; i++) {
      const w = -Math.PI * (0.1 + 0.8 * Math.random()), v = (90 + Math.random() * 170) * kraft;
      splitter.push({ x, y, vx: Math.cos(w) * v, vy: Math.sin(w) * v, t: 0, sek: 0.6 + Math.random() * 0.5, r: 3 + Math.random() * 4, f: waehlen(farben), d: Math.random() * TAU, form });
    }
  }
  // Combo weg ohne Leben (kleiner Fehler)
  function komboWeg(x, y, text) {
    if (r.zustand !== 'spielt' || !r.kombo) return;
    r.kombo = 0; zeigeFaktor();
    if (text) plopp(text, x, y, 'patzer leise');
    aktionen.klang('tipp');
  }
  function patzer(x, y, text, farben = D.splitterPatzer) {
    if (r.zustand !== 'spielt') return;
    r.kombo = 0; lebenRest--; zeigeFaktor();
    herzen[lebenRest]?.classList.add('weg');
    streuen(x, y, 14, farben, 1.1);
    if (text) plopp(text, x, y - 40, 'patzer');
    aktionen.klang('matchKo');
    if (Math.random() < 0.5) rufen(waehlen(T.rufe));
    if (lebenRest <= 0) { r.zustand = 'vorbei'; spiel.vorbei?.(); setTimeout(() => endeZeigen(false), D.vorbeiMs); }
  }
  // Treffer: zählt für die Quest und bringt Währung. anzahl > 1 = mehrere Treffer auf einmal (Bonus). Rückgabe wie aktionen.treffer
  function treffer(x, y, anzahl = 1, farben = null) {
    if (r.zustand !== 'spielt') return null;
    tipp.hidden = true;
    const vorher = faktorVorher;
    let summe = 0, letzt = null;
    for (let i = 0; i < anzahl; i++) {
      r.kombo++; r.lauf.treffer++; r.lauf.beste = Math.max(r.lauf.beste, r.kombo);
      const e = aktionen.treffer(r.kombo);
      if (!e) break;
      letzt = e; summe += e.sterne; stand = Math.min(ziel, stand + 1);
      if (e.fertig) break;
    }
    zeigeFaktor();
    if (farben) streuen(x, y, 6, farben, 0.6);
    if (!letzt) return null;
    zeigeStand();
    r.lauf.sterne += summe;
    plopp('+' + zahl(summe), x, y - 46, 'ziegel');
    fliegen(x, y, r.lauf.sterne);
    if (letzt.faktor > vorher) { plopp(T.kombo(letzt.faktor), r.br / 2, r.ho * 0.36, 'perfekt k' + Math.min(5, letzt.faktor + 1)); aktionen.klang('rittStern' + Math.min(5, letzt.faktor)); rufen(waehlen(T.rufe)); } else aktionen.klang('rittTreffer');
    if (letzt.fertig) {
      r.zustand = 'fertig'; tipp.hidden = true;
      aktionen.klang('levelHoch'); rufen(waehlen(T.rufe));
      spiel.fertig?.();
      for (let i = 0; i < 5; i++) setTimeout(() => streuen(r.br * (0.2 + 0.15 * i), r.ho * 0.3, 18, D.splitterJubel, 2.2), i * D.jubelMs);
      setTimeout(() => endeZeigen(true), D.fertigMs);
    }
    return letzt;
  }
  function endeZeigen(fertig) {
    if (offen !== ich) return;
    tipp.hidden = true;
    setzen(ende.querySelector('h2'), fertig ? T.fertigTitel : T.vorbeiTitel);
    setzen(ende.querySelector('p'), fertig ? T.fertigText : T.vorbeiText(Math.min(ziel, stand), ziel));
    setzen(ende.querySelector('.turm-noten'), T.noten(r.lauf.treffer, r.lauf.beste));
    setzen(ende.querySelector('.turm-summe'), T.summe(zahl(r.lauf.sterne)));
    ende.querySelector('.turm-nochmal').hidden = fertig;
    setzen(ende.querySelector('.turm-zu'), fertig ? T.fertigKnopf : T.zu);
    ende.classList.toggle('fertig', fertig);
    ende.hidden = false; faktorText.hidden = true;
    setTimeout(() => { if (offen === ich && !ende.hidden) ruht = true; }, D.ruheMs);
  }
  wurzel.querySelector('.turm-nochmal').addEventListener('click', () => { aktionen.klang('tipp'); neu(); weiter(); });

  // ---------- Finger (Tippen, Ziehen, Loslassen; überall auf der Fläche) ----------
  const ort = (e) => { const b = flaeche.getBoundingClientRect(); return [(e.clientX - b.left) * r.br / b.width, (e.clientY - b.top) * r.ho / b.height]; };
  let gedrueckt = false, fingerId = null; // ab 1.34.0 (Prüfung): nur der erste Finger zählt, ein zweiter stört ihn nicht
  flaeche.addEventListener('pointerdown', (e) => {
    e.preventDefault();
    if (r.zustand === 'laedt' || (gedrueckt && !e.isPrimary)) return; // Spiel noch nicht gestartet, oder ein zweiter Finger (ein neuer erster übernimmt immer, falls „los“ verloren ging)
    gedrueckt = true; fingerId = e.pointerId;
    try { flaeche.setPointerCapture(e.pointerId); } catch { /* alte Browser: geht auch ohne */ }
    tipp.hidden = true; // wer anfängt, hat den Tipp gelesen
    spiel.finger('ab', ...ort(e), e);
  });
  flaeche.addEventListener('pointermove', (e) => {
    if (r.zustand === 'laedt' || (gedrueckt && e.pointerId !== fingerId)) return;
    if (gedrueckt || e.pointerType !== 'mouse') spiel.finger(gedrueckt ? 'zug' : 'schwebt', ...ort(e), e);
  });
  const los = (e) => { if (!gedrueckt || e.pointerId !== fingerId) return; gedrueckt = false; fingerId = null; spiel.finger('auf', ...ort(e), e); };
  flaeche.addEventListener('pointerup', los);
  flaeche.addEventListener('pointercancel', los);

  // ---------- Schleife ----------
  let vorher = performance.now();
  function malen(jetzt) {
    if (offen !== ich) return;
    if (ruht) { ich.bild = 0; return; }
    ich.bild = requestAnimationFrame(malen);
    const dt = Math.min(0.05, Math.max(0, (jetzt - vorher) / 1000)); vorher = jetzt; r.uhr += dt;
    if (r.uhr > naechsterRuf && r.zustand === 'spielt') { naechsterRuf = r.uhr + zwischen(D.rufAlleSek); if (Math.random() < 0.4) rufen(waehlen(T.rufe)); }
    try { spiel.schritt(dt); bildMalen(dt); } catch (f) { zu(); setTimeout(() => { throw f; }); } // ab 1.34.0: ein Fehler schließt das Spiel einmal sauber und wird gemeldet (statt in jedem Bild neu)
  }
  function bildMalen(dt) {
    c.setTransform(r.dpr, 0, 0, r.dpr, 0, 0);
    spiel.malen(c, dt);
    for (let i = splitter.length - 1; i >= 0; i--) {
      const p = splitter[i]; p.t += dt;
      if (p.t > p.sek) { splitter.splice(i, 1); continue; }
      p.vy += D.splitterSchwere * dt; p.x += p.vx * dt; p.y += p.vy * dt;
      c.save(); c.translate(p.x, p.y); c.rotate(p.d + p.t * 6); c.globalAlpha = Math.min(1, (1 - p.t / p.sek) * 2);
      c.fillStyle = p.f;
      if (p.form === 'rund') { c.beginPath(); c.arc(0, 0, p.r * 0.7, 0, TAU); c.fill(); } else c.fillRect(-p.r, -p.r * 0.55, p.r * 2, p.r * 1.1);
      c.restore();
    }
    c.globalAlpha = 1;
  }
  function weiter() { // Schleife (wieder) starten
    ruht = false;
    if (ich.bild || offen !== ich) return;
    vorher = performance.now(); ich.bild = requestAnimationFrame(malen);
  }
  ich.bild = 0;
  geladen.then(() => { if (offen !== ich) return; flaeche.style.visibility = ''; neu(); weiter(); });
  // nur für Werkzeuge und Tests (werkzeuge/minispiele/spielen.mjs): sehen, was los ist, und das Spiel steuern
  wurzel.minispiel = { zustand: () => r.zustand, stand: () => stand, r, spiel: spiel.test?.() };
}
