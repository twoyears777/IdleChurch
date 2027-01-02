// WERKZEUG (ab 1.45.0): der einzige Weg, auf dem Hiram etwas live stellt. Bricht beim ersten Problem ab, dann ist nichts live.
//   node werkzeuge/hiram/live.mjs            Hotfix prüfen und live stellen (alles muss committet sein)
//   node werkzeuge/hiram/live.mjs --trocken  nur prüfen
//   node werkzeuge/hiram/live.mjs --zurueck  letzten eigenen Hotfix zurücknehmen (neuer Commit, kein --force)
import { execFileSync, spawn } from 'node:child_process';
import { readFileSync, writeFileSync } from 'node:fs';
import { verstoesse, naechsteVersion } from './grenzen.mjs';
import { ruf } from './ruf.mjs';

const ZEICHEN = 'Hiram-Hotfix: ja'; // Zeile im Commit, daran erkennt --zurueck den eigenen Hotfix
const git = (...a) => execFileSync('git', a, { encoding: 'utf8' }).trim();
const halt = (text) => { console.error('STOPP: ' + text); process.exit(1); };
const version = (roh) => JSON.parse(roh).version;
const laufen = (...befehl) => new Promise((gut, schlecht) => {
  const p = spawn(befehl[0], befehl.slice(1), { stdio: ['ignore', 'pipe', 'pipe'] }); let aus = '';
  p.stdout.on('data', (t) => { aus += t; }); p.stderr.on('data', (t) => { aus += t; });
  p.on('close', (c) => (c === 0 ? gut() : schlecht(new Error(`${befehl.join(' ')}\n${aus.slice(-3000)}`))));
});
const pruefen = () => Promise.all([laufen('npm', 'test'), laufen('npm', 'run', 'lint'), laufen('npm', 'run', 'smoke')])
  .catch((e) => halt('Prüfung rot: ' + e.message));

async function warten(soll) {
  for (let i = 0; i < 40; i++) {
    try { if (version(execFileSync('curl', ['-sS', '--max-time', '10', `https://idlechurch.de/version.json?x=${Date.now()}`], { encoding: 'utf8' })) === soll) return true; } catch { /* noch nicht da */ }
    await new Promise((r) => setTimeout(r, 8000));
  }
  return false;
}
function schieben() {
  git('fetch', '-q', 'origin', 'main');
  try { git('merge-base', '--is-ancestor', 'origin/main', 'HEAD'); } catch { halt('main ist weiter als dieser Stand: erst origin/main hineinholen und neu prüfen'); }
  git('push', 'origin', 'HEAD:main'); // nie --force
}

if (git('status', '--porcelain')) halt('es gibt ungespeicherte Änderungen');
git('fetch', '-q', 'origin', 'main');

if (process.argv.includes('--zurueck')) {
  git('merge', '--ff-only', '-q', 'origin/main');
  const sha = git('log', '-1', '--format=%H', `--grep=^${ZEICHEN}$`);
  if (!sha) halt('kein eigener Hotfix gefunden');
  if (sha !== git('rev-parse', 'HEAD')) halt('nach dem Hotfix kam schon etwas Neues auf main: das muss Lukas machen');
  const alt = version(readFileSync('version.json', 'utf8'));
  git('revert', '--no-commit', sha);
  writeFileSync('version.json', `{ "version": "${naechsteVersion(alt)}" }\n`);
  await laufen('npm', 'run', 'dateien');
  await pruefen();
  git('add', '-A'); git('commit', '-q', '-m', `${naechsteVersion(alt)}: Hotfix ${alt} zurückgenommen`);
  schieben(); ruf('zurueck', { version: alt });
  console.log(await warten(naechsteVersion(alt)) ? `zurückgenommen, live: ${naechsteVersion(alt)}` : 'gepusht, aber noch nicht live gesehen');
  process.exit(0);
}

const zahlen = new Map(git('diff', '--numstat', '--no-renames', 'origin/main', 'HEAD').split('\n').filter(Boolean)
  .map((z) => z.split('\t')).map(([p, m, pfad]) => [pfad, { plus: Number(p), minus: Number(m) }])); // Bilder: NaN → „zu groß“
const dateien = git('diff', '--name-status', '--no-renames', 'origin/main', 'HEAD').split('\n').filter(Boolean)
  .map((z) => z.split('\t')).map(([art, pfad]) => ({ art, pfad, ...zahlen.get(pfad) }));
const alt = version(git('show', 'origin/main:version.json')), neu = version(readFileSync('version.json', 'utf8'));
const gruende = verstoesse(dateien, alt, neu);
if (gruende.length) halt('das darf nur Lukas live stellen:\n- ' + gruende.join('\n- '));
if (git('rev-list', '--count', 'origin/main..HEAD') !== '1' || !git('log', '-1', '--format=%B').split('\n').includes(ZEICHEN)) {
  halt(`genau ein Commit mit der Zeile „${ZEICHEN}“, sonst klappt das Zurücknehmen nicht`);
}
await laufen('npm', 'run', 'dateien');
if (git('status', '--porcelain')) halt('dateien.json war nicht aktuell (npm run dateien, dann in den Commit)');
await pruefen();
if (process.argv.includes('--trocken')) { console.log('alles grün, dürfte live: ' + neu); process.exit(0); }
const r = ruf('live', { version: neu });
if (!r.ok) halt('Server sagt nein: ' + (r.fehler || JSON.stringify(r)));
schieben();
if (!await warten(neu)) halt('gepusht, aber nach 5 Minuten noch nicht live: nachsehen');
console.log('live: ' + neu);
