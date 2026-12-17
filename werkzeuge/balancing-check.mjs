// WERKZEUG (ab 1.8.0, Balancing-Prüfung, Go Lukas 17.12.2026): Leitplanken fürs Balancing.
// Rechnet die Prestige-Simulation (viel/wenig/profi, Live-Schalter), prüft jede Kennzahl gegen ihr Zielband
// (werkzeuge/balancing-ziele.mjs), speichert den Stand je Version in docs/balancing-stand/<version>.json und zeigt,
// was sich gegenüber dem letzten gespeicherten Stand geändert hat. Liegt etwas außerhalb des Bands: Ausgang 1 (rot).
// Aufruf: npm run balancing:check               (40 Prestiges, 2 Durchgänge, ca. 8–10 min)
//         npm run balancing:check -- --schnell  (25 Prestiges, 1 Durchgang, nur zum Ausprobieren, speichert nichts)
//         npm run balancing:check -- --ohne-speichern
// Teil des Release-Ablaufs (docs/ARBEITSWEISE.md), sobald Zahlen geändert wurden.
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { fileURLToPath } from 'node:url';
import { ZIELE } from './balancing-ziele.mjs';

const WURZEL = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const ORDNER = path.join(WURZEL, 'docs', 'balancing-stand');
const args = process.argv.slice(2);
const schnell = args.includes('--schnell');
const speichern = !schnell && !args.includes('--ohne-speichern');

export function wert(daten, pfad) {
  const [typ, ...rest] = pfad.split('.');
  let w = daten[typ];
  // Block-Schlüssel enthalten Bindestriche (z. B. „11-20“) – der Rest nach „bloecke.“ ist ein Schlüssel
  if (rest[0] === 'bloecke') return w?.bloecke?.[rest.slice(1).join('.')];
  for (const t of rest) w = w?.[t];
  return w;
}

// fehlendErlaubt (--schnell): Kennzahlen, die der kurze Lauf nicht erreicht (z. B. Prestige 31–40), zählen nicht als ROT
export function pruefen(daten, ziele = ZIELE, fehlendErlaubt = false) {
  return ziele.map((z) => {
    const w = wert(daten, z.pfad);
    const fehlt = typeof w !== 'number';
    const ok = (fehlt && fehlendErlaubt) || (!fehlt && Number.isFinite(w) && w >= z.min && w <= z.max);
    return { ...z, wert: w, ok, fehlt };
  });
}

function letzterStand(ausser) {
  if (!fs.existsSync(ORDNER)) return null;
  const dateien = fs.readdirSync(ORDNER).filter((f) => f.endsWith('.json') && f !== ausser).sort((a, b) =>
    a.localeCompare(b, undefined, { numeric: true }));
  const f = dateien.at(-1);
  return f ? { datei: f, daten: JSON.parse(fs.readFileSync(path.join(ORDNER, f), 'utf8')) } : null;
}

const zahl = (w) => (typeof w === 'number' ? (Math.abs(w) >= 100 ? Math.round(w) : w.toFixed(1)) : '–');

if (process.argv[1] && fileURLToPath(import.meta.url) === path.resolve(process.argv[1])) {
  const version = JSON.parse(fs.readFileSync(path.join(WURZEL, 'version.json'), 'utf8')).version.split('-')[0];
  const tmp = path.join(os.tmpdir(), `balancing-check-${process.pid}.json`);
  const [anzahl, durchgaenge] = schnell ? [25, 1] : [40, 2];
  console.log(`Balancing-Check ${version}: Simulation ${anzahl} Prestiges × ${durchgaenge} Durchgänge (viel, wenig, profi) …`);
  execFileSync(process.execPath, [path.join(WURZEL, 'werkzeuge', 'prestige-simulation.mjs'), String(anzahl), String(durchgaenge)],
    { env: { ...process.env, SIM_JSON: tmp }, stdio: ['ignore', 'ignore', 'inherit'] });
  const daten = JSON.parse(fs.readFileSync(tmp, 'utf8'));
  fs.rmSync(tmp, { force: true });
  const datei = `${version}.json`;
  // Vergleich: letzter Stand einer anderen Version; ohne Speichern darf es auch der Stand dieser Version sein
  const vorher = letzterStand(speichern ? datei : null) || null;
  const ergebnis = pruefen(daten, ZIELE, schnell);
  console.log(`\n${'Kennzahl'.padEnd(42)} ${'Wert'.padStart(7)}  ${'Band'.padEnd(11)} ${vorher ? `vorher (${vorher.datei.replace('.json', '')})` : ''}`);
  for (const e of ergebnis) {
    const alt = vorher ? wert(vorher.daten, e.pfad) : undefined;
    const diff = typeof alt === 'number' && typeof e.wert === 'number' && alt !== 0 ? ` ${zahl(alt)} (${e.wert >= alt ? '+' : ''}${Math.round((e.wert / alt - 1) * 100)} %)` : '';
    const marke = e.fehlt && e.ok ? '–   ' : e.ok ? 'ok  ' : 'ROT ';
    console.log(`${marke}${e.was.padEnd(38)} ${String(e.fehlt && e.ok ? 'n. ger.' : zahl(e.wert)).padStart(7)}  ${`${e.min}–${e.max}`.padEnd(11)}${diff}`);
  }
  const rot = ergebnis.filter((e) => !e.ok);
  if (speichern) {
    fs.mkdirSync(ORDNER, { recursive: true });
    fs.writeFileSync(path.join(ORDNER, datei), JSON.stringify({ version, datum: new Date().toISOString().slice(0, 10), anzahl, durchgaenge, ...daten }, null, 1));
    console.log(`\nGespeichert: docs/balancing-stand/${datei}`);
  }
  if (schnell) console.log('\nSchnell-Lauf: weniger Prestiges/Durchgänge, „n. ger.“ = nicht gerechnet; vor dem Release den vollen Check laufen lassen.');
  console.log(rot.length ? `\n${rot.length} Kennzahl(en) außerhalb des Zielbands – bitte prüfen (Quelle je Band in werkzeuge/balancing-ziele.mjs).` : '\nAlles im Zielband.');
  process.exitCode = rot.length ? 1 : 0;
}
