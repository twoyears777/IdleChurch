// DESIGN: gemütliche Nacht-Deko der normalen Welt (ab 0.97.0, Wunsch Lukas 12.12.2026: „mehr Assets, die nachts coole
// cozy Stimmung verbreiten“; Ideen Vorschlag Claude, ohne Canva – Zeichnungen hier als SVG). Nur sichtbar in Nacht/Dämmerung
// (js/ansicht/welt/nachtdeko.js, Look in design/elemente-17m-nachtdeko.css). Alle Plätze/Zahlen Vorschlag Claude.
// Jede Idee hat einen eigenen Eintrag – was Lukas nicht will, fliegt hier und im CSS raus.
const R = '#3a2a1e'; // Kontur wie die Spielwelt
const S = `stroke="${R}" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round"`;

// 1 Glühwürmchen: so viele, verteilt über die ganze Welt (fester Zufall, damit sie nicht bei jedem Aufbau springen)
// 2 Mond: ab 1.7.0 in der Nacht-Ebene der Welt (scrollt mit; vorher fest in #tageszeit), x als Anteil der Weltbreite,
//   oben in px ab Weltanfang (im freien Streifen M.obenFrei), Größe in px
// 3 Sternschnuppen: Startpunkt (Anteile der Schicht), Versatz in s; alle laufen im gleichen langen Takt (CSS)
// (4 Lagerfeuer und 5 Teelichter waren in der Vorschau 0.97.0-2, Lukas: nicht rein)
// 6 Haus: Fensterlicht + Rauch am Deko-Häuschen (Bild aus werkzeuge/nachtlichter.py; Rauch-Stelle wie design/deko.js)
// 7 Bodennebel: Streifen (oben als Anteil der Weltschicht), nur in der Dämmerung
// 8 Katze: schläft auf der Bank (x/y = Stelle im Bank-Bild als Anteil, breite in px)
export const NACHT_DEKO = {
  gluehwuermchen: { anzahl: 26, saat: 11 },
  mond: { x: 0.47, oben: 100, groesse: 40 },
  sternschnuppen: [{ x: 0.2, y: 0.2, verz: 6 }, { x: 0.5, y: 0.3, verz: 29 }],
  haus: { bild: 'haus.webp', nacht: 'haus-nacht.webp', rauch: { x: 0.69, y: 0.05 } },
  nebel: [0.16, 0.38, 0.6, 0.83],
  katze: { bild: 'bank.webp', x: 0.8, y: 0.3, breite: 24 },
};

// schlafende Katze, eingerollt, darüber kleine „z“ (gezeichnet, kein Text)
export const KATZE_SVG = `<svg viewBox="0 0 48 40" aria-hidden="true">
  <g class="nd-katze-atmen">
    <path d="M6 34 Q4 20 20 18 Q36 16 40 30 Q40 36 30 37 L10 37 Q6 37 6 34 Z" fill="#e0a25e" ${S}/>
    <path d="M14 22 Q18 26 16 30 M24 19 Q27 24 25 29" stroke="#b9773a" stroke-width="2" fill="none" stroke-linecap="round"/>
    <path d="M38 34 Q46 34 44 26 Q42 22 38 24" fill="none" ${S} stroke-width="4.6"/><path d="M38 34 Q46 34 44 26 Q42 22 38 24" fill="none" stroke="#e0a25e" stroke-width="2" stroke-linecap="round"/>
    <path d="M6 32 Q4 24 10 22 L9 15 L14 20 L18 16 L18 23 Q22 30 14 34 Z" fill="#e0a25e" ${S}/>
    <path d="M9 27 Q10.5 28.5 12 27 M14 27 Q15.5 28.5 17 27" stroke="${R}" stroke-width="1.3" fill="none" stroke-linecap="round"/>
  </g>
  <g class="nd-zzz" fill="none" stroke="#fff4e0" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">
    <path d="M22 10 L27 10 L22 15 L27 15"/><path d="M30 3 L34 3 L30 7 L34 7"/>
  </g>
</svg>`;

// Mond: Sichel mit weichem Schein (Schein im CSS)
export const MOND_SVG = `<svg viewBox="0 0 40 40" aria-hidden="true">
  <path d="M26 4 A16 16 0 1 0 36 30 A13 13 0 1 1 26 4 Z" fill="#fff1c4" stroke="#e9c97a" stroke-width="1.4"/>
  <circle cx="14" cy="24" r="2" fill="#f2dda0"/><circle cx="19" cy="31" r="1.4" fill="#f2dda0"/>
</svg>`;
