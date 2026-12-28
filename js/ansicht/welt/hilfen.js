// ANSICHT: Spielwelt, gemeinsame Hilfen (Maße, Weg, Deko-Leben) (ab 0.36.0 aus welt.js ausgelagert, Aufräumen C1). Keine eigenen Texte, Farben oder Spielwerte.

import { TEXTE } from '../../inhalte/texte.js';
import { KARTE_MASSE as M } from '../../../design/aussehen.js';
import { grasBueschelSvg } from '../../../design/gebaeude.js';
import { SZENEN_BILD } from '../../../design/szenen.js';
import { DEKO_GANZ } from '../../../design/deko.js';
import { ASSETS, bild } from '../../../design/assets.js';
import { esc } from '../format.js';
import { el } from '../dom.js';

// Klasse für den Schein besonderer Figuren nach Seltenheit (Aussehen in design/elemente.css):
// sehr selten violett (ab 0.15.0), ultra selten glühend (ab 0.20.0, Elia)
export function seltenKlasse(c) {
  return c.seltenheit === 'legendaer' ? ' episch legendaer' : c.seltenheit === 'episch' ? ' episch' : c.seltenheit === 'ultraSelten' ? ' ultra-selten' : c.seltenheit === 'sehrSelten' ? ' sehr-selten' : ''; // episch ab 0.32.0
}

export const RING = 2 * Math.PI * M.ringRadius;
export const TORTE = 2 * Math.PI * M.ringTorteRadius;
export const T = TEXTE.welt;

export function knopf(klasse, oben) {
  const b = el('button', 'kauf-knopf ' + klasse, `<span class="k-oben">${esc(oben)}</span><span class="k-unten"></span>`);
  b.oben = b.querySelector('.k-oben'); // ab 0.38.0: MAX zeigt oben die Anzahl
  b.unten = b.querySelector('.k-unten');
  return b;
}

// Grasbüschel abwechselnd links und rechts entlang des Wegs
export function grasAmWeg(container) {
  const linie = container.querySelector('.weg-linie');
  const gruppe = container.querySelector('.weg-gras');
  if (!M.grasAbstand || !linie || !gruppe || !linie.getTotalLength) return;
  const laenge = linie.getTotalLength();
  const abstand = M.wegBreite / 2 - 4;
  let html = '';
  for (let s = M.grasStart, n = 0; s < laenge - M.grasEnde; s += M.grasAbstand, n++) {
    const a = linie.getPointAtLength(s), b = linie.getPointAtLength(Math.min(laenge, s + 1));
    const dx = b.x - a.x, dy = b.y - a.y, len = Math.hypot(dx, dy) || 1;
    const seite = n % 2 ? 1 : -1;
    const nx = (-dy / len) * seite, ny = (dx / len) * seite;
    html += grasBueschelSvg(a.x + nx * abstand, a.y + ny * abstand + 6, n % 2 ? 1 : -1, n % 3 === 0);
  }
  gruppe.innerHTML = html;
}

// Ausschlag der Weg-Serpentine (ab 0.26.0): Scheitel mittig in der freien Lücke neben den Kauf-Knöpfen eines Blocks –
// rechts begrenzt vom Ring des Blocks darunter (wenn der auf gleicher Höhe steht) oder vom Bildrand.
export function wegSchwung(breite, platz) {
  const kaufEnde = breite * M.randAbstand + M.halbeBreite + M.kaufBreite / 2;
  const grenze = platz < M.knopfReiheUnten ? breite - M.reiheRand - M.ringReiheBreite : breite - M.wegBreite / 2 - 4;
  return Math.max(M.wegSchwungMin, (kaufEnde + grenze) / 2 - breite / 2);
}

// ab 0.28.0: kleine Bewegung an einem Deko-Bild (Aussehen in elemente.css „0.28.0 Deko-Leben“), Stelle als Anteil des Bilds
export function dekoLeben(d, a) {
  // ab 0.33.0 (Event-Landschaft): Arten, die das ganze Bild bewegen (design/deko.js → DEKO_GANZ), als Klasse am Deko-Bild
  if (a.verz !== undefined) d.style.setProperty('--deko-verz', a.verz + 's');
  if (DEKO_GANZ.includes(a.art)) { d.classList.add('deko-ganz', 'deko-' + a.art); return; }
  const stelle = el('span', 'deko-leben deko-' + a.art);
  stelle.style.left = (a.x * 100) + '%';
  stelle.style.top = (a.y * 100) + '%';
  if (a.art === 'rauch') stelle.innerHTML = '<i style="--nr:0"></i><i style="--nr:1"></i><i style="--nr:2"></i>';
  if (a.art === 'giessen') stelle.innerHTML = '<i style="--nr:0"></i><i style="--nr:1"></i><i style="--nr:2"></i>';
  if (a.art === 'taube') stelle.innerHTML = `<span class="deko-taube-bild">${SZENEN_BILD.taubeSitzt}</span>`;
  // ab 0.32.0 (Mose): Flammen über dem Dornbusch – drei flackernde Teilbilder assets/deko/dornbusch-flamme.webp
  if (a.art === 'feuer') stelle.innerHTML = [0, 1, 2].map((n) => `<i style="--nr:${n}">${bild(ASSETS.deko('dornbusch-flamme.webp'), '')}</i>`).join('');
  if (a.art === 'drachen') stelle.innerHTML = `<span class="drachen-schnur"></span><span class="drachen-bild">${bild(ASSETS.deko('drachen.webp'), '')}</span>`;
  if (a.art === 'flackern') stelle.innerHTML = '<i></i>'; // ab 0.33.0: Laternen-Schein
  // ab 0.51.0 (Rave Night, Wunsch Lukas „mehr Leben“): Funkeln einer Discokugel, Lichtkegel eines Scheinwerfers
  if (a.art === 'funkeln') stelle.innerHTML = [0, 1, 2, 3, 4, 5].map((n) => `<i style="--nr:${n}"></i>`).join('');
  if (a.art === 'strahl') stelle.innerHTML = '<i></i>';
  d.appendChild(stelle);
}

// liegt das Rechteck (x1–x2, y1–y2) auf dem Weg? (wegX = Mitte des Wegs je Höhe)
export function aufWeg(wegX, x1, x2, y1, y2) {
  const halb = M.wegBreite / 2;
  for (let y = y1; y <= y2; y += 6) {
    const x = wegX(y);
    if (x + halb > x1 && x - halb < x2) return true;
  }
  return false;
}

// Abstand der Deko zum Bildrand, null = weglassen, weil sie auf dem Weg stünde (geprüft wird der Fuß, Bildränder sind meist leer).
// Laternen der Quest (k.laterne) rücken stattdessen nach außen, bis sie neben dem Weg stehen, im Notfall bis an den Rand
export function dekoRand(k, wegX, breite, oben) {
  const innen = k.breite * M.dekoRandLeer;
  const imWeg = (rand) => {
    const links = k.seite === 'rechts' ? breite - rand - k.breite : rand;
    return aufWeg(wegX, links + innen, links + k.breite - innen, oben + k.breite * M.dekoFussAb, oben + k.breite * M.dekoFussBis);
  };
  if (!imWeg(k.rand)) return k.rand;
  if (k.laterne === undefined) return null;
  let rand = k.rand;
  while (rand > 0 && imWeg(rand)) rand = Math.max(0, rand - 1);
  return rand;
}
