import { matchNeu, matchSchritt, matchBot, matchBotKoennen, matchBesetzung, matchSumme } from '../../../js/logik/match.js';
let h = ''; for (let s = 1; s <= 400; s++) { const z = matchNeu(s * 7919, matchBesetzung(['mose', 'paulus', 'jakob', 'isaak'][s % 4])), k = matchBotKoennen(z, (s % 10) / 10); while (!z.ende) matchSchritt(z, z.p.map((_, i) => matchBot(z, i, i ? k[i] : 0.6))); h += matchSumme(z); }
let x = 0; for (const c of h) x = (Math.imul(x, 31) + c.charCodeAt(0)) | 0; console.log(typeof Bun === 'undefined' ? 'V8 (Chrome, Server)' : 'JavaScriptCore (iPhone)', (x >>> 0).toString(16));
