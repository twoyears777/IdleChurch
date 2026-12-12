// DESIGN: gemütliche Nacht-Deko der normalen Welt (ab 0.97.0, Wunsch Lukas 12.12.2026: „mehr Assets, die nachts coole
// cozy Stimmung verbreiten“; Ideen Vorschlag Claude, ohne Canva – Zeichnungen hier als SVG). Nur sichtbar in Nacht/Dämmerung
// (js/ansicht/welt/nachtdeko.js, Look in design/elemente-17l-nachtdeko.css). Alle Plätze/Zahlen Vorschlag Claude.
// Jede Idee hat einen eigenen Eintrag – was Lukas nicht will, fliegt hier und im CSS raus.
const R = '#3a2a1e'; // Kontur wie die Spielwelt
const S = `stroke="${R}" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round"`;

// 1 Glühwürmchen: so viele, verteilt über die ganze Welt (fester Zufall, damit sie nicht bei jedem Aufbau springen)
// 2 Mond: in der festen Himmels-Schicht (#tageszeit), x als Anteil der Breite, oben in px, Größe in px
// 3 Sternschnuppen: Startpunkt (Anteile der Schicht), Versatz in s; alle laufen im gleichen langen Takt (CSS)
// 4 Lagerfeuer: Platz wie die Deko (design/deko.js: seite/rand/oben/breite, oben auf DEKO_WELTHOEHE bezogen)
// 5 Kerzen: kleine Teelichter vor jedem gebauten Gebäude (x/y = Stelle im Gebäudebild als Anteil, breite in px)
// 6 Haus: Fensterlicht + Rauch am Deko-Häuschen (Bild aus werkzeuge/nachtlichter.py; Rauch-Stelle wie design/deko.js)
// 7 Bodennebel: Streifen (oben als Anteil der Weltschicht), nur in der Dämmerung
// 8 Katze: schläft auf der Bank (x/y = Stelle im Bank-Bild als Anteil, breite in px)
export const NACHT_DEKO = {
  gluehwuermchen: { anzahl: 26, saat: 11 },
  mond: { x: 0.6, oben: 92, groesse: 40 },
  sternschnuppen: [{ x: 0.2, y: 0.2, verz: 6 }, { x: 0.5, y: 0.3, verz: 29 }],
  lagerfeuer: { seite: 'rechts', rand: 64, oben: 196, breite: 104 },
  kerzen: { x: -0.06, y: 0.84, breite: 22 },
  haus: { bild: 'haus.webp', nacht: 'haus-nacht.webp', rauch: { x: 0.69, y: 0.05 } },
  nebel: [0.16, 0.38, 0.6, 0.83],
  katze: { bild: 'bank.webp', x: 0.8, y: 0.3, breite: 24 },
};

// Lagerfeuer mit drei Leuten (eine mit Gitarre); Flammen und Funken bewegt das CSS (Klassen nd-*)
export const LAGERFEUER_SVG = `<svg viewBox="0 0 130 84" aria-hidden="true">
  <g class="nd-person">
    <path d="M56 40 Q65 30 74 40 L74 52 L56 52 Z" fill="#5b7fb0" ${S}/>
    <circle cx="65" cy="26" r="7" fill="#f1c9a0" ${S}/><path d="M58 24 Q65 14 72 24" fill="#6b4a2e" ${S}/>
  </g>
  <g class="nd-person">
    <path d="M8 76 L10 52 Q19 42 28 52 L30 76 Z" fill="#c96f73" ${S}/>
    <circle cx="19" cy="38" r="8" fill="#e8b48a" ${S}/><path d="M11 36 Q19 25 27 36 L27 40 L24 34 Q19 31 13 35 Z" fill="#3b2a22" ${S}/>
    <ellipse cx="33" cy="64" rx="10" ry="8" fill="#b77b42" ${S}/><circle cx="33" cy="64" r="2.5" fill="${R}"/>
    <path d="M40 60 L56 48" ${S} stroke-width="3.2"/><path d="M40 60 L56 48" stroke="#8a5a32" stroke-width="1.4" stroke-linecap="round"/>
    <path d="M26 58 L33 62" ${S}/>
  </g>
  <g class="nd-person">
    <path d="M100 76 L102 52 Q111 42 120 52 L122 76 Z" fill="#7fae5a" ${S}/>
    <circle cx="111" cy="38" r="8" fill="#c99a74" ${S}/><path d="M103 37 Q111 24 119 37 Q111 31 103 37 Z" fill="#c9893e" ${S}/>
    <path d="M102 60 L94 66" ${S}/><path d="M94 66 L84 60" stroke="#8a6a48" stroke-width="1.6" stroke-linecap="round"/>
    <circle cx="83" cy="59" r="2.6" fill="#fff4e0" ${S} stroke-width="1.4"/>
  </g>
  <ellipse cx="65" cy="76" rx="24" ry="6" fill="#8a8478" ${S}/>
  <path d="M46 74 L84 64 M46 64 L84 74" ${S} stroke-width="6"/><path d="M46 74 L84 64 M46 64 L84 74" stroke="#8a5a32" stroke-width="3.4" stroke-linecap="round"/>
  <g class="nd-flamme">
    <path d="M52 70 Q50 54 60 46 Q60 54 65 54 Q62 42 70 34 Q72 46 78 52 Q82 60 78 70 Z" fill="#f08a2e" ${S}/>
    <path d="M58 70 Q57 60 64 54 Q66 60 70 58 Q74 64 72 70 Z" fill="#ffd25a"/>
  </g>
</svg>`;

// Teelichter (drei, kleine Flammen flackern im CSS)
export const KERZEN_SVG = `<svg viewBox="0 0 44 26" aria-hidden="true">
  ${[[4, 0], [16, -3], [28, 1]].map(([x, y]) => `
  <rect x="${x}" y="${16 + y}" width="11" height="8" rx="2" fill="#fff4e0" ${S} stroke-width="1.6"/>
  <path class="nd-kerzen-flamme" d="M${x + 5.5} ${15 + y} Q${x + 2.5} ${10 + y} ${x + 5.5} ${5 + y} Q${x + 8.5} ${10 + y} ${x + 5.5} ${15 + y} Z" fill="#ffc94a" stroke="#e8832a" stroke-width="1"/>`).join('')}
</svg>`;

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
