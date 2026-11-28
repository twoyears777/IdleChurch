// DESIGN: wie die Dinge aussehen, die per JavaScript gezeichnet werden.
// Farben, Symbole, Abstände der Karte. Alles Optische, das nicht ins CSS passt.

// Pro Ministry (Schlüssel = id aus js/inhalte/ministries/*.js)
export const MINISTRY_AUSSEHEN = {
  bibel:       { symbol: '📖', dach: '#2fa58a', dachHell: '#4fc7a9', wand: '#fff4dc' },
  orgel:       { symbol: '🎹', dach: '#6f5ce0', dachHell: '#8f80f0', wand: '#f4f0ff' },
  jugendkreis: { symbol: '🎮', dach: '#f0803c', dachHell: '#ffa065', wand: '#fff1e4' },
  senioren:    { symbol: '☕', dach: '#d9577a', dachHell: '#f07b9b', wand: '#fff0f3' },
  lobpreis:    { symbol: '🎤', dach: '#2f86d9', dachHell: '#57a6f0', wand: '#eef6ff' },
};

// Fallback, falls ein neues Ministry hier noch nicht eingetragen ist
export const STANDARD_AUSSEHEN = { symbol: '⛪', dach: '#8a8fa8', dachHell: '#a9aec4', wand: '#f4f4f4' };

export function aussehenFuer(id) {
  return MINISTRY_AUSSEHEN[id] || STANDARD_AUSSEHEN;
}

// Pro Mitarbeiter-Charakter (Schlüssel = id aus js/inhalte/mitarbeiter/*.js)
export const MITARBEITER_AUSSEHEN = {
  hanna:  { bild: '👩‍🦰', farbe: '#2fa58a' },
  johann: { bild: '👴', farbe: '#6f5ce0' },
  jonas:  { bild: '🧑‍🦱', farbe: '#f0803c' },
  gerda:  { bild: '👵', farbe: '#d9577a' },
  mia:    { bild: '👩‍🎤', farbe: '#2f86d9' },
};
export const STANDARD_MITARBEITER = { bild: '🙂', farbe: '#8a8fa8' };

export function mitarbeiterAussehen(id) {
  return MITARBEITER_AUSSEHEN[id] || STANDARD_MITARBEITER;
}

// Gemeinsame Farben der Zeichnungen
export const ZEICHEN_FARBEN = {
  rand: '#1d2340',
  holz: '#8a5a3b',
  glas: '#bfe6ff',
  kreuz: '#ffd23f',
  schatten: 'rgba(0,0,0,.18)',
  gesperrtDach: '#9aa0b8',
  gesperrtWand: '#e3e4ea',
  wegRand: '#c9b27e',
  weg: '#e9d6a8',
  wegMitte: '#f3e5c0',
};

// Symbole für Oberfläche und Karte
export const SYMBOLE = {
  spenden: '🪙',
  segen: '✨',
  karten: '🃏',
  shop: '🛒',
  erfolge: '🏆',
  einstellungen: '⚙️',
  ertrag: '🎁',
  level: '⬆️',
  tempo: '⚡',
  auto: '⚙️',
  deko: ['🌳', '🌲', '🌳', '🌿', '🌲', '🌼', '🌳', '🌲'],
};

// Aufteilung der Karte (in px)
export const KARTE_MASSE = {
  platzProMinistry: 390,
  obenFrei: 150,
  untenFrei: 30,
  randAbstand: 0.04,     // Abstand der Gebäude vom Rand (Anteil der Breite)
  halbeBreite: 100,      // halbe Breite eines Ministry-Blocks
  wegBreite: 64,
  wegInnen: 52,
  dekoAbstand: 170,
};
