// DESIGN: Bilder des Minispiels „Himmelfahrt“ (ab 1.15.0, Wunsch Lukas 21.12.2026) – direkt gezeichnet (kein Canva).
// Flacher Cartoon-Stil mit dicker dunkelbrauner Kontur wie die Gebäude (assets/STIL.md). Kein Text im Bild.
// Schlüssel der Hindernisse = id aus js/inhalte/himmelfahrt.js → arten. Die Figur ist das Bild der Jesus-Karte.
const K = 'stroke="#3a2314" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"';
const svg = (inhalt) => `<svg viewBox="0 0 64 64" aria-hidden="true">${inhalt}</svg>`;

export const HIMMELFAHRT_BILDER = {
  taube: svg(`<path d="M10 34c8-4 14-4 20 0l-8 8z" fill="#e9eef2" ${K}/>
    <path d="M18 38c2-12 12-18 24-16 6 1 10 5 10 10 0 9-9 15-20 14-7-1-12-4-14-8z" fill="#ffffff" ${K}/>
    <path d="M30 30c2-12 8-18 18-20-1 10-4 18-10 24z" fill="#e9eef2" ${K}/>
    <path d="M52 30l8 2-8 3z" fill="#f2a33a" ${K}/><circle cx="46" cy="28" r="2" fill="#3a2314"/>`),
  ballon: svg(`<path d="M32 44c-1 6 3 8 0 16" fill="none" ${K}/>
    <path d="M32 4c11 0 18 8 18 18 0 11-9 20-18 22-9-2-18-11-18-22 0-10 7-18 18-18z" fill="#e2574c" ${K}/>
    <path d="M28 44h8l-2 5h-4z" fill="#b93f36" ${K}/><path d="M22 16c1-4 4-6 7-7" fill="none" stroke="#ffffff" stroke-width="3" stroke-linecap="round"/>`),
  drohne: svg(`<path d="M12 22h14M38 22h14M12 44h14M38 44h14" fill="none" ${K}/>
    <path d="M19 22l8 8M45 22l-8 8M19 44l8-8M45 44l-8-8" fill="none" ${K}/>
    <rect x="22" y="26" width="20" height="14" rx="5" fill="#5d6b7a" ${K}/>
    <circle cx="32" cy="33" r="3.5" fill="#bfe3f2" ${K}/>`),
  flugzeug: svg(`<path d="M28 30L14 12h8l18 16z" fill="#c9d4dc" ${K}/><path d="M28 36L14 54h8l18-16z" fill="#c9d4dc" ${K}/>
    <path d="M6 28h40c8 0 14 2 14 5s-6 5-14 5H12z" fill="#ffffff" ${K}/>
    <path d="M6 28l-2-10h6l8 10z" fill="#e2574c" ${K}/>
    <path d="M44 31h8" fill="none" stroke="#5aa9d6" stroke-width="3" stroke-linecap="round"/>`),
  satellit: svg(`<rect x="4" y="24" width="18" height="16" rx="2" fill="#4f7fc2" ${K}/>
    <rect x="42" y="24" width="18" height="16" rx="2" fill="#4f7fc2" ${K}/>
    <path d="M13 24v16M51 24v16M22 32h4M38 32h4" fill="none" ${K}/>
    <rect x="26" y="22" width="12" height="20" rx="3" fill="#d9dde2" ${K}/>
    <path d="M32 22v-8" fill="none" ${K}/><circle cx="32" cy="12" r="3" fill="#f2c94c" ${K}/>`),
};

// Wolke unter der Figur und im Hintergrund
export const HIMMELFAHRT_WOLKE = `<svg viewBox="0 0 96 40" aria-hidden="true">
  <path d="M14 34c-7 0-11-4-11-9s4-9 10-9c1-7 7-12 15-12 6 0 11 3 14 7 3-3 7-4 11-4 8 0 14 5 15 12 6 0 11 3 11 8s-4 7-10 7z" fill="#ffffff" ${K}/></svg>`;
