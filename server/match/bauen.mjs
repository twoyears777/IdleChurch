// Baut die Handy-Seite der Testversion nach server/match/seite/: nur das Match-Spiel, ohne Kirche, Spielstand und Datenbank-Zugang.
// Läuft von selbst vor „wrangler dev“ und „wrangler deploy“ (wrangler.jsonc). Braucht nur Node.
import fs from 'node:fs'; import path from 'node:path'; import { createHash } from 'node:crypto';
const HIER = import.meta.dirname, W = path.join(HIER, '../..'), Z = path.join(HIER, 'seite'), lesen = (d) => fs.readFileSync(path.join(W, d), 'utf8');
const module = new Set(), offen = ['js/match.js'];
while (offen.length) { const d = offen.pop(); if (module.has(d)) continue; module.add(d); for (const m of lesen(d).matchAll(/(?:from\s+|import\s*\(?\s*)['"](\.[^'"]+\.js)['"]/g)) offen.push(path.join(path.dirname(d), m[1])); }
const da = new Set(['design/thema.css', 'design/elemente-17t-match.css', 'design/schriften/lilita-one.woff', 'icons/icon-192.png', ...fs.readdirSync(path.join(W, 'assets/match')).map((f) => 'assets/match/' + f)]);
for (const m of lesen('design/klang.js').matchAll(/^\s+(match\w+|tipp):.*$/gm)) for (const n of m[0].matchAll(/d: '([\w-]+)'/g)) da.add(`assets/sounds/${n[1]}.mp3`);
fs.rmSync(Z, { recursive: true, force: true });
const schreiben = (d, inhalt) => { const ziel = path.join(Z, d); fs.mkdirSync(path.dirname(ziel), { recursive: true }); fs.writeFileSync(ziel, inhalt); };
for (const d of da) schreiben(d, fs.readFileSync(path.join(W, d)));
// Version = Prüfsumme über den ganzen Code: Nach jedem Veröffentlichen merken offene Handys, dass sie neu laden müssen, statt mit alten Regeln zu rechnen
const version = parseInt(createHash('sha256').update([...module].sort().map((d) => d + lesen(d)).join('\n')).digest('hex').slice(0, 7), 16), ZEILE = /export const VERSION = \d+;/;
if (!ZEILE.test(lesen('js/logik/matchpost.js'))) throw new Error('VERSION in js/logik/matchpost.js nicht gefunden');
fs.writeFileSync(path.join(HIER, 'version.mjs'), `export const VERSION = ${version};\n`);
for (const d of module) schreiben(d, lesen(d).replace(ZEILE, `export const VERSION = ${version};`).replace(/"sb_publishable_[^"]*"|'sb_publishable_[^']*'/g, "''")); // kein Zugang zur Datenbank des Spiels
schreiben('_headers', '/*\n  X-Robots-Tag: noindex\n  X-Content-Type-Options: nosniff\n  Referrer-Policy: no-referrer\n  Permissions-Policy: camera=(), microphone=(), geolocation=()\n');
schreiben('index.html', `<!DOCTYPE html>
<html lang="de" data-allein="an" data-match-server="">
<head>
<meta charset="utf-8">
<title>Wüstenrunde</title>
<meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no, viewport-fit=cover">
<meta name="robots" content="noindex">
<meta name="theme-color" content="#e2ac6b">
<meta name="apple-mobile-web-app-capable" content="yes"><meta name="mobile-web-app-capable" content="yes">
<link rel="icon" href="icons/icon-192.png"><link rel="apple-touch-icon" href="icons/icon-192.png">
<link rel="stylesheet" href="design/thema.css">
<link rel="stylesheet" href="design/elemente-17t-match.css">
${[...module].map((m) => `<link rel="modulepreload" href="${m}">`).join('\n')}
<style>html, body { margin: 0; height: 100%; overflow: hidden; overscroll-behavior: none; }</style>
</head>
<body>
<div id="ebene"></div>
<script>setTimeout(function () { if (!window.__idlechurchGestartet) document.body.innerHTML = '<p style="font:20px sans-serif;text-align:center;margin:30vh 20px">Das Laden hat nicht geklappt.<br><br><a href="">Neu laden</a></p>'; }, 15000);</script>
<script type="module" src="js/match.js"></script>
</body>
</html>
`);
const rest = [...module].filter((d) => /sb_publishable|eyJ[A-Za-z0-9_-]{20}/.test(fs.readFileSync(path.join(Z, d), 'utf8')));
if (rest.length) throw new Error('Schlüssel noch drin: ' + rest.join(', '));
console.log(`Handy-Seite fertig: ${module.size + da.size + 2} Dateien`);
