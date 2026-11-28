// DESIGN: Zeichnung eines Ministry-Gebäudes (SVG).
// Zum Umgestalten nur diese Datei und design/aussehen.js ändern.
import { ZEICHEN_FARBEN as F } from './aussehen.js';

export function gebaeudeSvg(aussehen, gebaut = true) {
  const dach = gebaut ? aussehen.dach : F.gesperrtDach;
  const dachHell = gebaut ? aussehen.dachHell : F.gesperrtWand;
  const wand = gebaut ? aussehen.wand : F.gesperrtWand;
  const r = F.rand;
  return `
<svg viewBox="0 -24 180 174" class="gebaeude-svg" aria-hidden="true">
  <ellipse cx="90" cy="138" rx="78" ry="10" fill="${F.schatten}"/>
  <!-- Turm -->
  <rect x="74" y="8" width="32" height="40" rx="3" fill="${wand}" stroke="${r}" stroke-width="4"/>
  <path d="M70 12 L90 -6 L110 12 Z" fill="${dach}" stroke="${r}" stroke-width="4" stroke-linejoin="round"/>
  <rect x="87" y="-20" width="6" height="16" rx="1" fill="${F.kreuz}" stroke="${r}" stroke-width="2"/>
  <rect x="82" y="-15" width="16" height="6" rx="1" fill="${F.kreuz}" stroke="${r}" stroke-width="2"/>
  <!-- Haus -->
  <rect x="20" y="62" width="140" height="72" rx="8" fill="${wand}" stroke="${r}" stroke-width="4"/>
  <rect x="22" y="116" width="136" height="16" rx="4" fill="${r}" opacity=".08"/>
  <!-- Dach -->
  <path d="M8 68 L48 30 L132 30 L172 68 Z" fill="${dach}" stroke="${r}" stroke-width="4" stroke-linejoin="round"/>
  <path d="M20 62 L52 36 L128 36 L160 62" fill="none" stroke="${dachHell}" stroke-width="4" stroke-linecap="round"/>
  <!-- Fenster -->
  <rect x="32" y="78" width="28" height="26" rx="13" fill="${F.glas}" stroke="${r}" stroke-width="4"/>
  <line x1="46" y1="80" x2="46" y2="102" stroke="${r}" stroke-width="3"/>
  <rect x="120" y="78" width="28" height="26" rx="13" fill="${F.glas}" stroke="${r}" stroke-width="4"/>
  <line x1="134" y1="80" x2="134" y2="102" stroke="${r}" stroke-width="3"/>
  <!-- Tür -->
  <path d="M74 134 L74 100 Q90 84 106 100 L106 134 Z" fill="${F.holz}" stroke="${r}" stroke-width="4" stroke-linejoin="round"/>
  <circle cx="100" cy="118" r="2.5" fill="${F.kreuz}"/>
</svg>`;
}

// Weg über die Karte
export function wegSvg(breite, hoehe, pfad, masse) {
  return `<svg class="weg" viewBox="0 0 ${breite} ${hoehe}" preserveAspectRatio="none" aria-hidden="true">
    <path d="${pfad}" fill="none" stroke="${F.wegRand}" stroke-width="${masse.wegBreite}" stroke-linecap="round"/>
    <path d="${pfad}" fill="none" stroke="${F.weg}" stroke-width="${masse.wegInnen}" stroke-linecap="round"/>
    <path d="${pfad}" fill="none" stroke="${F.wegMitte}" stroke-width="10" stroke-dasharray="2 26" stroke-linecap="round"/>
  </svg>`;
}
