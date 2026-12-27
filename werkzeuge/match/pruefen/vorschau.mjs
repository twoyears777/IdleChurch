import fs from 'fs'; import path from 'path';
const W = new URL('../../..', import.meta.url).pathname.replace(/\/$/, ''), Z = process.argv[2], da = new Set(), offen = ['js/match.js'];
while (offen.length) { const d = offen.pop(); if (da.has(d)) continue; da.add(d); const t = fs.readFileSync(path.join(W, d), 'utf8'); for (const m of t.matchAll(/(?:from\s+|import\s*\(?\s*)['"](\.[^'"]+\.js)['"]/g)) offen.push(path.join(path.dirname(d), m[1])); }
for (const d of [...da]) da.delete(d);
const klang = fs.readFileSync(path.join(W, 'design/klang.js'), 'utf8');
for (const m of klang.matchAll(/^\s+(match\w+|tipp):.*$/gm)) for (const n of m[0].matchAll(/d: '([\w-]+)'/g)) da.add(`assets/sounds/${n[1]}.mp3`);
for (const f of ['design/thema.css', 'design/elemente-17t-match.css', 'design/schriften/lilita-one.woff', ]) da.add(f);
// Bilder und 3D-Modelle direkt mitgeben: Die Vorschau läuft in einem abgeschotteten Rahmen, dort darf WebGL Bilder von einer Adresse nicht lesen
for (const n of ['mose', 'paulus', 'welle', 'hering', 'saeule', 'zelt']) da.add(`assets/match/${n}.webp`); // Auswahl und Knöpfe holen sie über HTML und CSS
fs.mkdirSync(Z, { recursive: true });
const vorrat = Object.fromEntries(fs.readdirSync(path.join(W, 'assets/match')).map((f) => [`assets/match/${f}`, fs.readFileSync(path.join(W, 'assets/match', f)).toString('base64')]));
fs.writeFileSync(path.join(Z, 'vorrat.js'), `(() => {
  const V = ${JSON.stringify(vorrat)}, src = Object.getOwnPropertyDescriptor(HTMLImageElement.prototype, 'src'), holen = window.fetch.bind(window), bild = (n) => 'data:image/webp;base64,' + V[n];
  Object.defineProperty(HTMLImageElement.prototype, 'src', { ...src, set(v) { src.set.call(this, V[v] ? bild(v) : v); } });
  window.fetch = (u, o) => (V[u] ? Promise.resolve(new Response(Uint8Array.from(atob(V[u]), (c) => c.charCodeAt(0)))) : holen(u, o));
})();
`);
fs.writeFileSync(path.join(Z, 'index.html'), `<!DOCTYPE html>
<html lang="de">
<head>
<meta charset="utf-8">
<title>Wüstenrunde Testversion</title>
<meta name="claude:search" content="Spielbare Testversion des neuen Match-Spiels für Idle Church: du gegen drei Bots in der Wüste. Manna macht dich zum Riesen, jeder Treffer lässt es herausplatzen, wer ohne Manna getroffen wird, ist raus. Zwei Figuren zur Wahl, Mose und Paulus. Querformat, Zwei-Daumen-Steuerung, Arena-Spiel von oben im 3D-Comic-Look.">
<meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no">
<link rel="stylesheet" href="design/thema.css">
<link rel="stylesheet" href="design/elemente-17t-match.css">
<style>html, body { margin: 0; height: 100%; overflow: hidden; overscroll-behavior: none; }</style>
</head>
<body>
<div id="ebene"></div>
<script src="vorrat.js"></script>
<script type="module" src="match.js"></script>
</body>
</html>
`);
for (const f of da) { fs.mkdirSync(path.dirname(path.join(Z, f)), { recursive: true }); fs.copyFileSync(path.join(W, f), path.join(Z, f)); }
const alle = [...da, 'index.html', 'match.js', 'vorrat.js'].sort(); fs.writeFileSync(Z + '.json', JSON.stringify(alle.map((f) => ({ as: f, path: path.join(Z, f) }))));
console.log(alle.length, 'Dateien', (alle.reduce((s, f) => s + fs.statSync(path.join(Z, f)).size, 0) / 1e6).toFixed(2), 'MB');
