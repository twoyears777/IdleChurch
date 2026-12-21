// DESIGN: Bilder des Minispiels „Himmelfahrt“ (ab 1.15.0, Wunsch Lukas 21.12.2026) – direkt gezeichnet (kein Canva).
// Flacher Cartoon-Stil mit dicker dunkelbrauner Kontur wie die Gebäude (assets/STIL.md). Kein Text im Bild.
// Schlüssel der Hindernisse = id aus js/inhalte/himmelfahrt.js → arten. Die Figur ist das Bild der Jesus-Karte.
const K = 'stroke="#3a2314" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"';
const svg = (inhalt) => `<svg viewBox="0 0 64 64" aria-hidden="true">${inhalt}</svg>`;

export const HIMMELFAHRT_BILDER = {
  // ---------- ausweichen ----------
  wachtel: svg(`<path d="M12 36c0-12 9-20 21-20 10 0 18 7 18 17 0 11-9 18-21 18-10 0-18-6-18-15z" fill="#b98a5a" ${K}/>
    <path d="M22 34c4-7 12-9 20-5-2 8-9 12-18 10z" fill="#8f6238" ${K}/>
    <circle cx="46" cy="22" r="8" fill="#b98a5a" ${K}/><path d="M53 22l7 2-7 3z" fill="#f2a33a" ${K}/>
    <circle cx="48" cy="20" r="1.8" fill="#3a2314"/><path d="M12 36l-8-4 2 9z" fill="#8f6238" ${K}/>`),
  manna: svg(`<circle cx="20" cy="22" r="9" fill="#fbf1dc" ${K}/><circle cx="42" cy="18" r="7" fill="#fbf1dc" ${K}/>
    <circle cx="34" cy="38" r="10" fill="#fbf1dc" ${K}/><circle cx="16" cy="46" r="6" fill="#fbf1dc" ${K}/><circle cx="50" cy="46" r="7" fill="#fbf1dc" ${K}/>`),
  rabe: svg(`<path d="M8 30c8-6 16-6 22-1l-9 9z" fill="#2b2b33" ${K}/>
    <path d="M18 38c2-12 12-18 24-16 6 1 10 5 10 10 0 9-9 15-20 14-7-1-12-4-14-8z" fill="#3b3b46" ${K}/>
    <path d="M28 30c1-11 6-18 15-22 0 10-2 18-7 25z" fill="#2b2b33" ${K}/>
    <path d="M51 29l6 3-6 3z" fill="#5d5d6b" ${K}/><ellipse cx="59" cy="34" rx="4.5" ry="3.5" fill="#e0a85a" ${K}/>
    <circle cx="46" cy="28" r="2" fill="#ffffff"/>`),
  heuschrecken: svg(`${[[10, 14], [34, 8], [22, 38]].map(([x, y]) => `<g transform="translate(${x} ${y})">
    <ellipse cx="10" cy="10" rx="10" ry="5" fill="#8fb04a" ${K}/><path d="M6 12l-6 8M12 13l8 7M18 8l5-6" fill="none" ${K}/>
    <circle cx="16" cy="8" r="1.6" fill="#3a2314"/></g>`).join('')}`),
  stein: svg(`<path d="M10 14l10 8M6 28l12 4M12 46l8-6" fill="none" stroke="#ffffff" stroke-width="3" stroke-linecap="round"/>
    <path d="M26 34c0-11 7-18 17-18 9 0 15 6 15 15 0 10-7 17-17 17-9 0-15-5-15-14z" fill="#9a9aa2" ${K}/>
    <path d="M36 24c3-2 7-2 10 0" fill="none" stroke="#c9c9cf" stroke-width="3" stroke-linecap="round"/>`),
  tuch: svg(`<path d="M8 6l12 22M56 6L44 28M20 6l6 20M44 6l-6 20" fill="none" ${K}/>
    <path d="M10 26c8 4 36 4 44 0 2 14-6 28-22 28S8 40 10 26z" fill="#fbf1dc" ${K}/>
    <circle cx="24" cy="38" r="4" fill="#e59aa3" ${K}/><circle cx="36" cy="42" r="4" fill="#8fb04a" ${K}/><circle cx="42" cy="34" r="3.5" fill="#b98a5a" ${K}/>`),
  schriftrolle: svg(`<path d="M22 24c-8-8-14-8-20-6 2 8 8 12 18 12zM42 24c8-8 14-8 20-6-2 8-8 12-18 12z" fill="#ffffff" ${K}/>
    <rect x="20" y="14" width="24" height="36" fill="#f3e3b8" ${K}/>
    <rect x="16" y="8" width="32" height="8" rx="4" fill="#d9b877" ${K}/><rect x="16" y="48" width="32" height="8" rx="4" fill="#d9b877" ${K}/>
    <path d="M26 24h12M26 31h12M26 38h8" fill="none" stroke="#a88a52" stroke-width="2.5" stroke-linecap="round"/>`),
  feuerwagen: svg(`<path d="M10 12c2 6 8 6 8 14M24 6c2 7 9 8 8 18M40 10c1 6 7 7 6 14" fill="none" stroke="#ff8a1f" stroke-width="5" stroke-linecap="round"/>
    <path d="M6 26h40l8-8v20c0 4-3 6-7 6H12c-4 0-6-3-6-6z" fill="#e2574c" ${K}/>
    <circle cx="18" cy="48" r="9" fill="#f2c94c" ${K}/><circle cx="42" cy="48" r="9" fill="#f2c94c" ${K}/>
    <circle cx="18" cy="48" r="2.5" fill="#3a2314"/><circle cx="42" cy="48" r="2.5" fill="#3a2314"/>`),
  stern: svg(`<path d="M32 4l6 18 18-6-10 16 14 12-19 1 2 15-11-11-11 11 2-15-19-1 14-12L8 16l18 6z" fill="#f2c94c" ${K}/>
    <circle cx="32" cy="32" r="6" fill="#fff3c4"/>`),
  rad: svg(`<circle cx="32" cy="32" r="26" fill="#d9b24a" ${K}/><circle cx="32" cy="32" r="16" fill="#2b3a78" ${K}/>
    <ellipse cx="32" cy="32" rx="26" ry="9" fill="none" ${K}/><circle cx="32" cy="32" r="5" fill="#f2c94c" ${K}/>
    ${[[32, 10], [54, 32], [32, 54], [10, 32], [47, 16], [47, 48], [17, 48], [17, 16]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="2.6" fill="#ffffff" stroke="#3a2314" stroke-width="1.5"/>`).join('')}`),
  // ---------- einsammeln ----------
  taube: svg(`<path d="M10 34c8-4 14-4 20 0l-8 8z" fill="#e9eef2" ${K}/>
    <path d="M18 38c2-12 12-18 24-16 6 1 10 5 10 10 0 9-9 15-20 14-7-1-12-4-14-8z" fill="#ffffff" ${K}/>
    <path d="M30 30c2-12 8-18 18-20-1 10-4 18-10 24z" fill="#e9eef2" ${K}/>
    <path d="M52 30l8 2-8 3z" fill="#f2a33a" ${K}/><circle cx="46" cy="28" r="2" fill="#3a2314"/>`),
  feuer: svg(`<path d="M32 4c2 12 16 18 16 34a16 16 0 0 1-32 0c0-10 6-14 8-22 2 6 4 8 6 8 0-8 0-14 2-20z" fill="#ff8a1f" ${K}/>
    <path d="M32 28c2 8 10 12 10 20a10 10 0 0 1-20 0c0-6 4-8 6-14 1 4 2 5 4 5z" fill="#ffd34d"/>`),
};

// Himmelsleiter: wird auf die Länge des Hindernisses gestreckt; die Engel bewegt das CSS
export const HIMMELFAHRT_LEITER = `<svg class="hf-leiter-bild" viewBox="0 0 64 240" preserveAspectRatio="none" aria-hidden="true">
  ${Array.from({ length: 11 }, (_, i) => `<path d="M16 ${14 + i * 21}h32" fill="none" stroke="#3a2314" stroke-width="7" stroke-linecap="round" vector-effect="non-scaling-stroke"/>
  <path d="M16 ${14 + i * 21}h32" fill="none" stroke="#d9b877" stroke-width="3.5" stroke-linecap="round" vector-effect="non-scaling-stroke"/>`).join('')}
  <path d="M16 2v236M48 2v236" fill="none" stroke="#3a2314" stroke-width="8" stroke-linecap="round" vector-effect="non-scaling-stroke"/>
  <path d="M16 2v236M48 2v236" fill="none" stroke="#b98a5a" stroke-width="4" stroke-linecap="round" vector-effect="non-scaling-stroke"/></svg>`;
export const HIMMELFAHRT_ENGEL = svg(`<path d="M24 26C12 14 6 16 2 22c4 10 12 14 22 12zM40 26c12-12 18-10 22-4-4 10-12 14-22 12z" fill="#ffffff" ${K}/>
  <path d="M22 58l4-30h12l4 30z" fill="#f6efe6" ${K}/><circle cx="32" cy="18" r="9" fill="#f2c9a4" ${K}/>
  <path d="M23 16c1-8 17-8 18 0-4-3-14-3-18 0z" fill="#b98a5a" ${K}/>`);

// Wolke unter der Figur und im Hintergrund
export const HIMMELFAHRT_WOLKE = `<svg viewBox="0 0 96 40" aria-hidden="true">
  <path d="M14 34c-7 0-11-4-11-9s4-9 10-9c1-7 7-12 15-12 6 0 11 3 14 7 3-3 7-4 11-4 8 0 14 5 15 12 6 0 11 3 11 8s-4 7-10 7z" fill="#ffffff" ${K}/></svg>`;

// Bedienung (ab 1.15.1): so weit muss der Finger seitlich wandern, damit es als Wischen zählt (CSS-Pixel)
// weiterPixel: so weit muss er im selben Zug weiterwandern, damit es noch eine Spur weitergeht (kein Doppelsprung aus Versehen)
export const HIMMELFAHRT_BEDIENUNG = { wischPixel: 22, weiterPixel: 90 };
