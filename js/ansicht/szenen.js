// ANSICHT: Szenen in der Spielwelt (ab 0.27.0, Designupdate Teil 1). Nur Ablauf: wann eine Szene startet und wo sie steht.
// Aussehen, Zeiten und Größen stehen in design/szenen.js, die Bewegung in design/elemente.css („Szenen“).
import { BROT, PASSANTEN, SZENEN_BILD } from '../../design/szenen.js';

const bewegungAus = () => !!globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
const zufall = (a, b) => a + Math.random() * (b - a);

function el(tag, klasse, html) {
  const e = document.createElement(tag);
  if (klasse) e.className = klasse;
  if (html) e.innerHTML = html;
  return e;
}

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
// ohne diese Aktionen (z. B. Event-Lauf) kommt kein Pfarrer. Die Strecke folgt der Wegkurve (CSS offset-path);
// ohne diese Fähigkeit gibt es keine Passanten.
let passantZeitgeber = null;
let pfarrerZeitgeber = null;
export function passantenPlanen(welt, ebene, wegX, endeY, aus = false, aktionen = null, vorn = ebene) {
  clearTimeout(passantZeitgeber);
  clearTimeout(pfarrerZeitgeber);
  if (aus || bewegungAus() || !globalThis.CSS?.supports?.('offset-path', "path('M 0 0 L 1 1')")) return;
  const P = PASSANTEN;
  const naechster = () => {
    passantZeitgeber = setTimeout(() => {
      if (!ebene.isConnected) return;
      if (!document.hidden && ebene.querySelectorAll('.passant:not(.passant-pfarrer)').length < P.maxGleichzeitig) {
        passantLosschicken(ebene, wegX, endeY, P.arten[Math.floor(Math.random() * P.arten.length)].id);
      }
      naechster();
    }, zufall(P.abstandMinSek, P.abstandMaxSek) * 1000);
  };
  naechster();
  if (!aktionen?.pfarrerFaellig) return;
  const pfarrerPruefen = () => {
    pfarrerZeitgeber = setTimeout(() => {
      if (!vorn.isConnected) return;
      if (!document.hidden && !vorn.querySelector('.passant-pfarrer') && aktionen.pfarrerFaellig()) {
        const p = passantLosschicken(vorn, wegX, endeY, P.pfarrer);
        if (p) {
          aktionen.pfarrerLos();
          p.classList.add('passant-pfarrer');
          p.addEventListener('click', (e) => {
            e.stopPropagation();
            if (p.classList.contains('gesegnet')) return;
            if (aktionen.pfarrerAntippen(p.querySelector('.passant-figur') || p) > 0) p.classList.add('gesegnet');
          });
        }
      }
      pfarrerPruefen();
    }, P.pfarrerPruefenSek * 1000);
  };
  pfarrerPruefen();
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
  p.style.offsetPath = `path('M ${punkte.join(' L ')}')`;
  p.style.setProperty('--lauf', ((ende - start) / P.tempo).toFixed(1) + 's');
  p.style.setProperty('--wippen', P.wippenSek + 's');
  p.style.setProperty('--passant-hoehe', String(P.hoehe));
  p.addEventListener('animationend', (e) => { if (e.target === p) p.remove(); });
  ebene.appendChild(p);
  return p;
}
