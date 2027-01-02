// Zeichen für den Knopf „Minispiel-Idee“ (ab 1.43.0, Menü-Stil wie Feedback und Tempo): Gamepad mit Glühbirne.
// Aufruf: node werkzeuge/spielidee/symbol.mjs <Ziel.png>, danach: python3 -c "from PIL import Image; Image.open('<Ziel.png>').save('assets/ui/spielidee.webp', quality=90, method=6)"
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');
const K = '#3a1a08', svg = `<svg xmlns="http://www.w3.org/2000/svg" width="256" height="256" viewBox="0 0 256 256" stroke="${K}" stroke-width="13" stroke-linejoin="round" stroke-linecap="round">
<path d="M78 108 H178 C220 108 236 150 243 196 C248 232 212 246 191 220 L176 200 H80 L65 220 C44 246 8 232 13 196 C20 150 36 108 78 108Z" fill="#8f6ad6"/>
<path d="M40 150 C47 133 58 124 74 122" fill="none" stroke="#fff" stroke-width="9" opacity=".85"/>
<path d="M69 142 h18 v14 h14 v18 h-14 v14 h-18 v-14 h-14 v-18 h14z" fill="#fff6e0" stroke-width="9"/>
<circle cx="196" cy="148" r="12" fill="#f2564d" stroke-width="9"/><circle cx="172" cy="175" r="12" fill="#55c98a" stroke-width="9"/>
<path d="M128 8 C98 8 80 30 80 54 C80 74 91 83 99 96 V104 H157 V96 C165 83 176 74 176 54 C176 30 158 8 128 8Z" fill="#ffc62e"/>
<path d="M100 54 C100 42 107 33 118 29" fill="none" stroke="#fff" stroke-width="10"/>
<path d="M102 101 H154 V120 C154 130 146 134 128 134 C110 134 102 130 102 120Z" fill="#dfe4ee"/></svg>`;
const b = await chromium.launch(), s = await b.newPage({ viewport: { width: 256, height: 256 } });
await s.setContent(`<body style="margin:0">${svg}`);
await s.screenshot({ path: process.argv[2], omitBackground: true }); await b.close();
