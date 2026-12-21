// ANSICHT: Szenen in der Spielwelt (ab 0.27.0, Designupdate Teil 1). Nur Ablauf: wann eine Szene startet und wo sie steht.
// Aussehen, Zeiten und Größen stehen in design/szenen.js, die Bewegung in design/elemente.css („Szenen“).
import { BROT, PASSANTEN, SZENEN_BILD } from '../../design/szenen.js';
import { TEXTE } from '../inhalte/texte.js';
import { el, weltRuht } from './dom.js';

const bewegungAus = () => !!globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
const zufall = (a, b) => a + Math.random() * (b - a);

// ---------- Brot-Szene „12 Körbe“ ----------
// Startet nach dem Schließen der Offline-Meldung, wenn man lange genug weg war. Ist der Marktplatz gerade nicht zu
// sehen, wartet sie kurz (BROT.wartenMax) und fällt sonst aus – eine Szene, die keiner sieht, kostet nur Akku.
let brotWarten = null;
export function brotNachRueckkehr(ansichten, sek) {
  if (sek < BROT.abSekunden || bewegungAus()) return;
  clearTimeout(brotWarten);
  let gewartet = 0;
  const versuchen = () => {
    const markt = ansichten?.marktplatz;
    if (!markt || !markt.isConnected) return;
    if (!document.hidden && sichtbar(markt, 1 + BROT.unterMarkt / (markt.clientHeight || 1))) { brotSpielen(markt); return; }
    gewartet += BROT.pruefenAlle;
    if (gewartet <= BROT.wartenMax) brotWarten = setTimeout(versuchen, BROT.pruefenAlle * 1000);
  };
  versuchen();
}

// Liegt die Höhe (Anteil) im Marktplatz gerade im sichtbaren Bereich (zwischen Kopfzeile und Leiste)?
function sichtbar(markt, anteil) {
  const r = markt.getBoundingClientRect();
  const y = r.top + r.height * anteil;
  const oben = document.getElementById('kopf')?.getBoundingClientRect().bottom ?? 0;
  const unten = document.getElementById('leiste')?.getBoundingClientRect().top ?? globalThis.innerHeight;
  return y > oben && y < unten;
}

function brotSpielen(markt) {
  markt.querySelector('.szene-brot')?.remove();
  const B = BROT;
  const breite = markt.clientWidth;
  const s = el('div', 'szene-brot');
  const korbBreite = Math.min(breite * B.koerbeBreite, B.koerbeMax);
  s.style.left = B.links + 'px';
  s.style.top = `calc(100% + ${B.unterMarkt}px)`;
  s.style.width = korbBreite + 'px';
  s.style.zIndex = '100';
  s.style.setProperty('--dauer', B.dauer + 's');
  s.style.setProperty('--rx', (korbBreite * B.rundeX).toFixed(1) + 'px');
  s.style.setProperty('--ry', (korbBreite * B.rundeY).toFixed(1) + 'px');
  s.style.setProperty('--huepf', B.huepfSek + 's');
  s.style.setProperty('--huepfer', String(Math.round((B.dauer * 0.58) / B.huepfSek)));
  s.style.setProperty('--baecker-hoehe', String(B.baeckerHoehe));
  s.style.setProperty('--schulter-x', (B.armSchulter.x * 100) + '%');
  s.style.setProperty('--schulter-y', (B.armSchulter.y * 100) + '%');
  s.style.setProperty('--taube-breite', (breite * B.taubeBreite).toFixed(1) + 'px');
  s.innerHTML = `<span class="sb-koerbe">${SZENEN_BILD.koerbe}</span>
    <span class="sb-baecker"><span class="sb-blick"><span class="sb-huepf">
      <span class="sb-teil sb-koerper">${SZENEN_BILD.baeckerKoerper}</span>
      <span class="sb-teil sb-arm">${SZENEN_BILD.baeckerArm}</span>
    </span></span></span>
    <span class="sb-taube"><span class="sb-taube-fliegt">${SZENEN_BILD.taubeFliegt}</span><span class="sb-taube-sitzt">${SZENEN_BILD.taubeSitzt}</span></span>`;
  s.addEventListener('animationend', (e) => { if (e.target === s) s.remove(); });
  markt.appendChild(s);
}

// ---------- Passanten auf dem Weg ----------
// Ab und zu läuft eine Person die ganze Straße hinunter, vom oberen Kartenrand bis ganz unten (ab 0.29.0, Wunsch
// Lukas; vorher nur ein Stück im sichtbaren Bereich), mehrere gleichzeitig. Dazu der Pfarrer: Wann er losgehen darf
// und was das Antippen bringt, entscheidet die Logik (aktionen.pfarrerFaellig/pfarrerLos/pfarrerAntippen aus main.js);
// ohne diese Aktionen (z. B. Event-Lauf) kommt kein Pfarrer. Die Strecke folgt der Wegkurve.
// ab 1.6.2 (Hotfix, Video Lukas): Laufen als Web-Animation mit transform (Punkte der Wegkurve als Keyframes) statt
// CSS offset-path – iPhone-Safari 27.3 ließ Figuren auf offset-path bei jedem zweiten, dritten Bild weg (Blinken).
// ohne Web-Animations gibt es keine Passanten.
let passantZeitgeber = null;
let pfarrerZeitgeber = null;
export function passantenPlanen(welt, ebene, wegX, endeY, aus = false, aktionen = null, vorn = ebene) {
  clearTimeout(passantZeitgeber);
  clearTimeout(pfarrerZeitgeber);
  stauLeeren(); // neue Welt: der Stau wird beim nächsten Aktualisieren neu gesetzt
  if (aus || bewegungAus() || typeof globalThis.Element?.prototype?.animate !== 'function') return;
  const P = PASSANTEN;
  const versuchen = () => {
    if (!ebene.isConnected) return;
    if (!weltRuht() && ebene.querySelectorAll('.passant:not(.passant-pfarrer)').length < P.maxGleichzeitig) {
      // ab 0.42.0 (Feedback Lukas): nicht übereinander – ist der Anfang der Straße besetzt, kurz warten und neu versuchen
      if (!startFrei(ebene, vorn)) { passantZeitgeber = setTimeout(versuchen, P.startWartenSek * 1000); return; }
      // ab 0.54.0: wirft das Losschicken, kommen trotzdem weiter Passanten (vorher blieb der Zeitgeber stehen)
      try { passantLosschicken(ebene, wegX, endeY, P.arten[Math.floor(Math.random() * P.arten.length)].id); } finally { naechster(); }
      return;
    }
    naechster();
  };
  const naechster = () => { passantZeitgeber = setTimeout(versuchen, zufall(P.abstandMinSek, P.abstandMaxSek) * 1000); };
  naechster();
  if (!aktionen?.pfarrerFaellig) return;
  const pfarrerPruefen = () => {
    pfarrerZeitgeber = setTimeout(() => {
      if (!vorn.isConnected) return;
      if (!weltRuht() && !vorn.querySelector('.passant-pfarrer') && startFrei(ebene, vorn) && aktionen.pfarrerFaellig()) {
        const p = passantLosschicken(vorn, wegX, endeY, P.pfarrer);
        if (p) {
          aktionen.pfarrerLos();
          p.classList.add('passant-pfarrer');
          // ab 0.32.0 (Wunsch Lukas: „ich muss meist mehrmals tippen“): schon beim Aufsetzen des Fingers (pointerdown) reagieren,
          // denn der Pfarrer läuft, und ein „click“ geht bei bewegtem Ziel gern verloren; click bleibt als Rückfall (z. B. Tastatur)
          const antippen = (e) => {
            e.stopPropagation();
            if (p.classList.contains('gesegnet')) return;
            if (aktionen.pfarrerAntippen(p.querySelector('.passant-figur') || p) > 0) p.classList.add('gesegnet');
          };
          p.addEventListener('pointerdown', antippen);
          p.addEventListener('click', antippen);
        }
      }
      pfarrerPruefen();
    }, P.pfarrerPruefenSek * 1000);
  };
  pfarrerPruefen();
}

// ab 0.42.0 (Feedback Lukas: zwei Figuren liefen übereinander): Alle gehen gleich schnell in dieselbe Richtung, also
// überlappen sie nur, wenn sie zu dicht nacheinander losgehen. Frei ist der Start, wenn jeder schon PASSANTEN.startAbstand px gelaufen ist.
function startFrei(...ebenen) {
  for (const e of ebenen) {
    for (const p of e.querySelectorAll('.passant')) {
      const a = laufAnimation(p);
      const dauer = Number(a?.effect?.getTiming?.().duration) || 0;
      if (!a || !dauer || !p._strecke) continue;
      if ((Number(a.currentTime) || 0) / dauer * p._strecke.laenge < PASSANTEN.startAbstand) return false;
    }
  }
  return true;
}

function passantLosschicken(ebene, wegX, endeY, id) {
  const P = PASSANTEN;
  const start = 0; // oberster Kartenrand (die Figur steht mit den Füßen auf der Linie, kommt also von oben herein)
  const ende = endeY;
  if (ende - start < P.schritt * 2) return null;
  const punkte = [];
  for (let y = start; y < ende; y += P.schritt) punkte.push(`${(wegX(y) + P.spur).toFixed(1)} ${y.toFixed(1)}`);
  punkte.push(`${(wegX(ende) + P.spur).toFixed(1)} ${ende.toFixed(1)}`);
  const p = el('div', 'passant', `<span class="passant-figur">${SZENEN_BILD.passant(id)}</span>`);
  p._strecke = streckeMessen(punkte); // für den Stau vor dem Karren (ab 0.31.0)
  p.style.setProperty('--wippen', P.wippenSek + 's');
  p.style.setProperty('--passant-hoehe', String(P.hoehe));
  ebene.appendChild(p);
  // ab 1.6.2: Füße (Mitte unten) auf dem Punkt, gleiches Tempo überall (Keyframe-Abstand nach Weglänge),
  // Ein-/Ausblenden auf den ersten/letzten P.einblenden der Strecke (wie vorher in CSS)
  const L = p._strecke.laenge || 1;
  const keyframes = p._strecke.liste.map(({ x, y, s }) => {
    const anteil = s / L;
    return {
      offset: anteil,
      transform: `translate(${x}px, ${y}px) translate(-50%, -100%)`,
      opacity: Math.max(0, Math.min(1, anteil / P.einblenden, (1 - anteil) / P.einblenden)),
    };
  });
  const lauf = p.animate(keyframes, { id: 'passant-laufen', duration: ((ende - start) / P.tempo) * 1000, easing: 'linear', fill: 'forwards' });
  lauf.addEventListener('finish', () => { p.remove(); stau.wartende = stau.wartende.filter((w) => w !== p); });
  if (stau.y !== null) anstellen(p);
  return p;
}

// ---------- Stau vor dem Bibel-Karren (ab 0.31.0, Wunsch Lukas) ----------
// Steht der Karren auf dem Weg, bleiben Passanten (und der Pfarrer) davor stehen und stellen sich hintereinander an.
// Der Erste sagt einmal pro Karren seinen Satz. Nach dem Einsammeln laufen alle nacheinander weiter.
// welt.js meldet die Karren-Stelle über stauSetzen(y) (null = kein Karren). Im Event gibt es keine Passanten.
const stau = { y: null, wartende: [], blaseGezeigt: false };

function streckeMessen(punkte) {
  const pkt = punkte.map((t) => t.split(' ').map(Number));
  let s = 0;
  const liste = [{ x: pkt[0][0], y: pkt[0][1], s: 0 }];
  for (let i = 1; i < pkt.length; i++) {
    s += Math.hypot(pkt[i][0] - pkt[i - 1][0], pkt[i][1] - pkt[i - 1][1]);
    liste.push({ x: pkt[i][0], y: pkt[i][1], s });
  }
  return { liste, laenge: s };
}

// Weg (px) vom Start bis zur Höhe y (Laufrichtung immer von oben nach unten)
function streckeBis(strecke, y) {
  const l = strecke.liste;
  for (let i = 1; i < l.length; i++) {
    if (l[i].y >= y) return l[i - 1].s + (l[i].s - l[i - 1].s) * ((y - l[i - 1].y) / ((l[i].y - l[i - 1].y) || 1));
  }
  return strecke.laenge;
}

const laufAnimation = (p) => p.getAnimations?.().find((a) => a.id === 'passant-laufen'); // ab 1.6.2 Web-Animation

function anstellen(p) {
  const a = laufAnimation(p);
  if (!a || !p._strecke) return;
  const dauer = Number(a.effect?.getTiming?.().duration) || 0;
  if (!dauer) return;
  const L = p._strecke.laenge;
  const jetzt = (Number(a.currentTime) || 0) / dauer * L;
  const karren = streckeBis(p._strecke, stau.y);
  if (jetzt >= karren) return; // schon vorbei
  const platz = stau.wartende.length;
  const ziel = Math.max(0, karren - PASSANTEN.stauVorKarren - platz * PASSANTEN.stauAbstand);
  stau.wartende.push(p);
  const anhalten = () => {
    if (!p.isConnected || stau.y === null || !stau.wartende.includes(p)) return;
    a.pause();
    a.currentTime = Math.max(Number(a.currentTime) || 0, ziel / L * dauer);
    p.classList.add('steht');
    if (stau.wartende[0] === p && !stau.blaseGezeigt) blaseZeigen(p);
  };
  const warten = (ziel / L * dauer) - (Number(a.currentTime) || 0);
  if (warten <= 0) anhalten();
  else p._stauZeit = setTimeout(anhalten, warten);
}

function blaseZeigen(p) {
  stau.blaseGezeigt = true;
  const b = el('span', 'passant-blase');
  b.textContent = TEXTE.welt.karrenStau;
  b.style.setProperty('--blase-ms', PASSANTEN.stauBlaseMs + 'ms');
  p.appendChild(b);
  setTimeout(() => b.remove(), PASSANTEN.stauBlaseMs);
}

function stauLeeren() {
  stau.wartende.forEach((p, i) => {
    clearTimeout(p._stauZeit);
    if (!p.classList.contains('steht')) return;
    // ab 0.42.0: so weit auseinander loslaufen, dass sie danach nicht übereinander gehen (Abstand mind. startAbstand)
    const weiter = Math.max(PASSANTEN.stauWeiterMs, (PASSANTEN.startAbstand - PASSANTEN.stauAbstand) / PASSANTEN.tempo * 1000);
    setTimeout(() => { p.classList.remove('steht'); laufAnimation(p)?.play(); }, i * weiter);
  });
  stau.wartende = [];
  stau.y = null;
  stau.blaseGezeigt = false;
}

export function stauSetzen(y, ebenen = []) {
  const neu = y ?? null;
  if (neu === stau.y) return;
  stauLeeren();
  stau.y = neu;
  if (neu === null) return;
  // Passanten, die schon unterwegs sind, stellen sich ebenfalls an (vorderste zuerst)
  const laufende = ebenen.flatMap((e) => [...e.querySelectorAll('.passant')])
    .map((p) => ({ p, t: Number(laufAnimation(p)?.currentTime) || 0 }))
    .sort((x, z) => z.t - x.t);
  laufende.forEach(({ p }) => anstellen(p));
}
