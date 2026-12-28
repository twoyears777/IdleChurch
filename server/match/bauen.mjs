// Baut die Seite für Eingeladene nach server/match/seite/: nur das Match-Spiel, ohne Kirche, Spielstand und Datenbank-Zugang.
// Fremde Seiten dürfen sie nicht einbetten, und sie redet nur mit dem Spielserver (Content-Security-Policy, ab 1.29.0).
// Läuft von selbst vor „wrangler dev“ und „wrangler deploy“ (wrangler.jsonc). Braucht nur Node.
import { createHash } from 'node:crypto'; import fs from 'node:fs'; import path from 'node:path'; import { moduleVon } from '../../werkzeuge/match/version.mjs'; import { MATCH_NETZ as N } from '../../js/inhalte/matchnetz.js';
const HIER = import.meta.dirname, W = path.join(HIER, '../..'), Z = path.join(HIER, 'seite'), lesen = (d) => fs.readFileSync(path.join(W, d), 'utf8');
const module = moduleVon('js/match.js');
const da = new Set(['design/thema.css', 'design/elemente-17t-match.css', 'design/schriften/lilita-one.woff', 'design/schriften/nunito.woff', 'icons/icon-192.png', ...fs.readdirSync(path.join(W, 'assets/match')).map((f) => 'assets/match/' + f)]);
for (const m of lesen('design/klang.js').matchAll(/^\s+(match\w+|tipp):.*$/gm)) for (const n of m[0].matchAll(/d: '([\w-]+)'/g)) da.add(`assets/sounds/${n[1]}.mp3`);
fs.rmSync(Z, { recursive: true, force: true });
const schreiben = (d, inhalt) => { const ziel = path.join(Z, d); fs.mkdirSync(path.dirname(ziel), { recursive: true }); fs.writeFileSync(ziel, inhalt); };
for (const d of da) schreiben(d, fs.readFileSync(path.join(W, d)));
for (const d of module) schreiben(d, lesen(d).replace(/"sb_publishable_[^"]*"|'sb_publishable_[^']*'/g, "''")); // kein Zugang zur Datenbank des Spiels
const NOTFALL = `setTimeout(function () { if (!window.__idlechurchGestartet) document.body.innerHTML = '<p style="font:20px sans-serif;text-align:center;margin:30vh 20px">Das Laden hat nicht geklappt.<br><br><a href="">Neu laden</a></p>'; }, 15000);`;
const csp = ["default-src 'self'", `script-src 'self' 'sha256-${createHash('sha256').update(NOTFALL).digest('base64')}'`, "style-src 'self' 'unsafe-inline'", "img-src 'self' data: blob:", `connect-src 'self' ${N.server.replace('https:', 'wss:')}`, "object-src 'none'", "base-uri 'none'", "form-action 'none'", "frame-ancestors 'none'"].join('; ');
schreiben('_headers', `/*\n  X-Robots-Tag: noindex\n  X-Content-Type-Options: nosniff\n  X-Frame-Options: DENY\n  Referrer-Policy: no-referrer\n  Permissions-Policy: camera=(), microphone=(), geolocation=()\n  Content-Security-Policy: ${csp}\n`);
schreiben('index.html', `<!DOCTYPE html>
<html lang="de" data-allein="an" data-match-server="">
<head>
<meta charset="utf-8">
<title>DESERT</title>
<meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no, viewport-fit=cover">
<meta name="robots" content="noindex">
<meta name="theme-color" content="#e2ac6b">
<meta name="apple-mobile-web-app-capable" content="yes"><meta name="mobile-web-app-capable" content="yes">
<link rel="icon" href="icons/icon-192.png"><link rel="apple-touch-icon" href="icons/icon-192.png">
<link rel="stylesheet" href="design/thema.css">
<link rel="stylesheet" href="design/elemente-17t-match.css">
${module.map((m) => `<link rel="modulepreload" href="${m}">`).join('\n')}
<style>html, body { margin: 0; height: 100%; overflow: hidden; overscroll-behavior: none; }</style>
</head>
<body>
<div id="ebene"></div>
<script>${NOTFALL}</script>
<script type="module" src="js/match.js"></script>
</body>
</html>
`);
const rest = module.filter((d) => /sb_publishable|eyJ[A-Za-z0-9_-]{20}/.test(fs.readFileSync(path.join(Z, d), 'utf8')));
if (rest.length) throw new Error('Schlüssel noch drin: ' + rest.join(', '));
console.log(`Handy-Seite fertig: ${module.length + da.size + 2} Dateien`);
