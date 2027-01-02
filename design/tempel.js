// DESIGN: Bilder und Farben des Minispiels „Salomos Tempel“ (ab 1.44.0) – direkt gezeichnet (kein Canva), dicke dunkelbraune Kontur
// wie assets/STIL.md. Schlüssel der Steine = „art“ aus js/inhalte/tempel.js, Teile des Tempels = TEMPEL.teile.
const KONTUR = '#3a2314';
const K = `stroke="${KONTUR}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"`;

// Steine auf dem Spielfeld (Canvas): grund, licht (Oberkante), schatten (Unterkante), muster: 'stein' | 'holz' | 'glanz'
export const TEMPEL_STEINE = {
  hell: { grund: '#f1e3c2', licht: '#fff8e6', schatten: '#cdb88c', muster: 'stein' },
  sand: { grund: '#e2b56f', licht: '#f8d79c', schatten: '#b98848', muster: 'stein' },
  rosa: { grund: '#d98f78', licht: '#f2b6a2', schatten: '#ac6250', muster: 'stein' },
  zeder: { grund: '#9c5f35', licht: '#c68551', schatten: '#6f3f20', muster: 'holz' },
  kupfer: { grund: '#4fa08c', licht: '#86cdb9', schatten: '#31705f', muster: 'glanz' },
  gold: { grund: '#f6c22f', licht: '#fff0a0', schatten: '#c88a12', muster: 'glanz' },
};
export const TEMPEL_FELD = { kontur: KONTUR, schatten: 'rgba(255, 255, 255, .16)', schattenRand: 'rgba(255, 255, 255, .75)', gitter: 'rgba(255, 255, 255, .07)', blitz: '#fff6cf' };
// Bedienung: dropPixel = so weit nach unten wischen setzt den Stein ab, schrittMinPixel = so weit mindestens für ein Feld zur Seite
export const TEMPEL_BEDIENUNG = { dropPixel: 52, schrittMinPixel: 24 };

const fugen = (y) => `<path d="M${y % 2 ? 62 : 80} ${y}v14M${y % 2 ? 98 : 116} ${y}v14M${y % 2 ? 134 : 152} ${y}v14M${y % 2 ? 170 : 188} ${y}v14" fill="none" stroke="#c9ab73" stroke-width="2.5"/>`;
const mauer = (y, farbe) => `<rect x="44" y="${y}" width="152" height="18" fill="${farbe}" ${K}/>${fugen(y + 2)}`;
const saeule = (x) => `<path d="M${x - 9} 58h18l2 74h-22z" fill="#c9773a" ${K}/><path d="M${x - 4} 62l-1 66" stroke="#eda869" stroke-width="3" stroke-linecap="round"/>
  <path d="M${x - 14} 58c0-12 6-16 14-16s14 4 14 16z" fill="#f2c94c" ${K}/><rect x="${x - 14}" y="130" width="28" height="8" rx="2" fill="#f2c94c" ${K}/>`;
const TEILE = {
  fundament: `<path d="M14 152h212v10H14z" fill="#d8bd86" ${K}/><path d="M26 138h188v14H26z" fill="#ecd7a6" ${K}/>`,
  mauer1: mauer(120, '#f3e3bb'),
  mauer2: mauer(102, '#efdcae'),
  mauer3: mauer(66, '#f3e3bb') + mauer(84, '#f3e3bb'),
  jachin: saeule(70),
  boas: saeule(170),
  gebaelk: `<rect x="34" y="48" width="172" height="18" rx="2" fill="#9c5f35" ${K}/><path d="M42 57h42M96 57h52M160 57h36" stroke="#6f3f20" stroke-width="2.5" stroke-linecap="round"/>`,
  dach: `<path d="M28 48l14-22h156l14 22z" fill="#e7d3a0" ${K}/><path d="M50 37h140" stroke="#c9ab73" stroke-width="2.5" stroke-linecap="round"/>`,
  tor: `<path d="M98 138V90c0-14 44-14 44 0v48z" fill="#7d4a28" ${K}/><path d="M120 82v56" ${K} fill="none"/><circle cx="113" cy="112" r="3" fill="#f2c94c"/><circle cx="127" cy="112" r="3" fill="#f2c94c"/>`,
  gold: `<path d="M38 26l6-12 12 8 12-12 14 12 14-14 12 14 12-18 12 18 12-14 14 14 14-12 12 12 12-8 6 12z" fill="#f6c22f" ${K}/>
    <rect x="34" y="62" width="172" height="6" fill="#f6c22f" ${K}/><path d="M98 138V90c0-14 44-14 44 0v48" fill="none" stroke="#f6c22f" stroke-width="5"/>`,
};
// Zeichenreihenfolge ≠ Baureihenfolge: Säulen stehen vor Mauer und Gebälk
const EBENEN = ['fundament', 'mauer1', 'mauer2', 'mauer3', 'gebaelk', 'dach', 'tor', 'gold', 'jachin', 'boas'];
export const TEMPEL_BAU = `<svg class="tp-bau" viewBox="0 0 240 168" aria-hidden="true">
  ${EBENEN.map((id) => `<g class="tp-teil" data-tp-teil="${id}">${TEILE[id]}</g>`).join('')}</svg>`;
