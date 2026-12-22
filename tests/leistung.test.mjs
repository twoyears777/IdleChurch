// ab 1.17.0 (Performance-/Stabilitäts-Update D12, Go Lukas): Wächter gegen die Ursachen der iPhone-Abstürze/Ruckler.
// Der Messlauf selbst: npm run leistung (werkzeuge/leistung.mjs, Chromium mit Grafik-Ebenen und Grenzen).
// Diese Tests laufen ohne Browser und schlagen an, sobald neues CSS/JS dazukommt, das teuer werden kann:
//  1. mix-blend-mode: braucht ein isoliertes Elternteil (isolation: isolate), sonst entsteht pro Element eine bildschirmgroße
//     Grafik-Ebene (1.16.0: Charaktere-Übersicht ≈ 500 MB → Absturz). Neue Regel → Eltern isolieren, npm run leistung, hier eintragen.
//  2. Endlos-Animationen, die filter/box-shadow/Hintergrund/Größe/Lage ändern, zeichnen jedes Bild neu (CPU/Akku).
//     Besser nur transform/opacity animieren; sonst nach npm run leistung hier eintragen.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';

const DESIGN = new URL('../design/', import.meta.url);
const css = readdirSync(DESIGN).filter((f) => f.endsWith('.css'))
  .map((f) => readFileSync(new URL(f, DESIGN), 'utf8').replace(/\/\*[\s\S]*?\*\//g, ''));
const KEYFRAMES = /@keyframes\s+([\w-]+)\s*\{((?:[^{}]*\{[^{}]*\})*[^{}]*)\}/g;

const BLEND_BEKANNT = [
  '.selten-selten .tcg-bild::after, .selten-selten .sk-bild::after', '.selten-sehrSelten .tcg-bild::after, .selten-sehrSelten .sk-bild::after',
  '.selten-ultraSelten .tcg-bild::after, .selten-ultraSelten .sk-bild::after', '.lg-kranz', '.lg-staub', '.lg-holo', '.tcg-karte.selten-legendaer::after',
  '.deko-strahl i', '.album-kachel:is(.selten-sehrSelten, .selten-ultraSelten, .selten-episch, .selten-legendaer):not(.fehlt) .ak-bild::after',
  'html[data-event="atlantis"] body::after', 'html[data-event="atlantis"] body::before', 'html[data-event="dschungel"] body::after',
  'html[data-event="goldrausch"] body::after',
];
const TEUER_BEKANNT = ['abzeichen-glanz', 'album-schein', 'atlantis-licht', 'bs-aufleuchten', 'bs-funkeln', 'bs-glanz', 'bs-wischen', 'cm-glanz',
  'deko-blinken', 'drei-leuchten', 'hf-engel-ab', 'hf-engel-auf', 'karten-leuchten', 'lg-auftritt', 'lg-ausruf', 'lg-glanz', 'lg-holo-hg',
  'lg-leuchten', 'lg-steigen-hg', 'licht-auf', 'lichter-a', 'look-glanz', 'lr-leuchten', 'lr-leuchten-klein', 'lr-nur-leuchten',
  'lr-regenbogen-lauf', 'nkg-herein', 'pd-band', 'pk-hg-drei', 'quest-fertig-puls', 'selten-holo', 'tempo-puls', 'ts-aufheizen',
  'ts-aufplatzen', 'ts-dreht', 'ts-herein', 'ts-karte-auf', 'ts-karte-gross', 'ts-spannung', 'ultra-figur', 'ultra-lava'];

test('mix-blend-mode nur an bekannten Stellen (Eltern isoliert)', () => {
  const gefunden = [];
  for (const s of css) {
    for (const m of s.replace(KEYFRAMES, '').matchAll(/([^{}]+)\{([^{}]*)\}/g)) {
      if (/mix-blend-mode\s*:\s*(?!normal)[a-z-]+/.test(m[2])) gefunden.push(m[1].trim().replace(/\s+/g, ' ').replace(/^@[^{]*$/, ''));
    }
  }
  const neu = gefunden.filter((g) => !BLEND_BEKANNT.includes(g));
  assert.deepEqual(neu, [], `Neue mix-blend-mode-Regel: Eltern mit isolation: isolate versehen (design/elemente-15-animationen.css), npm run leistung, dann in tests/leistung.test.mjs eintragen`);
  for (const iso of ['.ak-bild', '.tcg-bild', '.sk-bild', '.tcg-karte.selten-legendaer']) {
    assert.ok(css.some((s) => new RegExp(`${iso.replace(/\./g, '\\.')}[^{]*\\{[^}]*isolation:\\s*isolate`).test(s)), `isolation fehlt: ${iso}`);
  }
});

test('teure Animationen (filter/Schatten/Hintergrund/Größe) nur die bekannten', () => {
  const teuer = [];
  for (const s of css) for (const m of s.matchAll(KEYFRAMES)) {
    if (/(^|[;{\s])(filter|box-shadow|background-position|width|height|top|left|backdrop-filter|text-shadow)\s*:/.test(m[2])) teuer.push(m[1]);
  }
  const neu = [...new Set(teuer)].filter((t) => !TEUER_BEKANNT.includes(t));
  assert.deepEqual(neu, [], 'Neue teure Animation: besser nur transform/opacity animieren; sonst npm run leistung und hier eintragen');
});

test('Unter offenem Fenster: Welt, Schnee, Nacht und Event-Schleier stehen still, Unsichtbares wird nicht gezeichnet', () => {
  const s = readFileSync(new URL('elemente-15-animationen.css', DESIGN), 'utf8');
  for (const teil of ['.fenster-auf #welt *', '.fenster-auf .schneefall', '.fenster-auf #tageszeit', 'body.fenster-auf::before',
    '#welt .weit-weg { visibility: hidden; }', 'body.fenster-auf:not(.fenster-zieht) #welt .unter-fenster', 'body.fenster-auf:not(.fenster-zieht) #welt .aus-sicht', 'body.fenster-auf.welt-verdeckt:not(.fenster-zieht) #welt']) {
    assert.ok(s.includes(teil), teil);
  }
});

test('Speichern: höchstens 1×/s, beim Weggehen und vor dem Neuladen sofort', () => {
  const main = readFileSync(new URL('../js/main.js', import.meta.url), 'utf8');
  assert.match(main, /window\.addEventListener\('pagehide', sichernJetzt\)/);
  assert.match(main, /if \(document\.hidden\) \{\n\s+sichernJetzt\(\);/);
  // vor jedem „uebernimmt = true“ + Neuladen wird sofort gespeichert (danach speichert nichts mehr)
  for (const m of main.matchAll(/([\s\S]{0,250})\n\s*uebernimmt = true; \/\/ nichts mehr speichern/g)) assert.match(m[1], /sichernJetzt\(\)/);
});

test('Intervalle schlafen im Hintergrund', () => {
  const datei = (p) => readFileSync(new URL('../' + p, import.meta.url), 'utf8');
  for (const p of ['js/system/schleife.js', 'js/ansicht/tageszeit.js', 'js/system/nutzung.js', 'js/system/schalter.js', 'js/system/update.js', 'js/system/serverzeit.js']) {
    for (const m of datei(p).matchAll(/setInterval\(([^\n]*)/g)) assert.match(m[1], /document\.hidden/, `${p}: ${m[0].slice(0, 80)}`);
  }
  assert.match(datei('js/system/wolke.js'), /setInterval\(\(\) => \{\n\s+if \(document\.hidden\) return;/);
});

// ---------- ab 1.18.0 (Stabilitäts-/Performance-Runde, Auftrag Lukas 21.12.2026) ----------
const lies = (pfad) => readFileSync(new URL('../' + pfad, import.meta.url), 'utf8');
const ohneKommentar = (pfad) => lies(pfad).replace(/\/\*[\s\S]*?\*\//g, '');

test('1.18.0: Nacht-Ebene ist unter Vollfenstern aus; Nacht-Deko animiert nur, wenn sie zu sehen ist', () => {
  assert.match(ohneKommentar('design/elemente-15-animationen.css'), /body\.fenster-auf\.welt-verdeckt:not\(\.fenster-zieht\) #welt \.nacht-ebene \{ visibility: hidden; \}/);
  const nd = ohneKommentar('design/elemente-17m-nachtdeko.css');
  for (const regel of nd.split('}')) {
    if (!/animation:\s*(nd-atmen|nd-zzz|deko-rauch)/.test(regel)) continue;
    assert.match(regel, /html:not\(\[data-event\]\)\[data-tageszeit/, 'Nacht-Deko läuft nur bei Nacht/Dämmerung: ' + regel.trim().slice(0, 80));
  }
  assert.match(lies('js/ansicht/welt/sicht.js'), /\.nacht-ebene > \.nd-katze/); // außerhalb des Bildes angehalten
});

test('1.18.0: Welt ruht bei offenem Fenster – keine neuen Flug-Zahlen, Passanten, Vögel; Event-Fenster halten die Welt an', () => {
  assert.match(lies('js/ansicht/welt/fluege.js'), /classList\.contains\('aus-sicht'\) && !weltRuht\(\)/);
  assert.equal((lies('js/ansicht/szenen.js').match(/!weltRuht\(\)/g) || []).length, 2);
  assert.match(lies('js/ansicht/welt/voegel.js'), /if \(!weltRuht\(\)\) vogelLosschicken/);
  const ev = lies('js/ansicht/event.js');
  assert.match(ev, /classList\.toggle\('fenster-auf', an\)/);
  assert.match(ev, /unterFensterVerbergen\(blatt\)/);
});

test('1.18.0: kleine Karten (Shop, Belohnung, Trades, Prestige-Auswahl) laden die kleinen Bilder', () => {
  const mini = lies('js/ansicht/karten/minikarten.js');
  assert.match(mini, /kartenBildMinistry\(m\.id, gebaeudeSvg\([^\n]*, true\), true\)/);
  assert.match(mini, /kartenBildCharakter\(ma\.id, ma\.ministry, stufe, true\)/);
  const aufrufe = lies('js/ansicht/karten/prestige.js').match(/kartenBildCharakter\([^\n]*?\)\}/g) || [];
  assert.equal(aufrufe.length, 3);
  for (const a of aufrufe) assert.match(a, /, true\)\}$/, a);
});

test('1.18.0: Absturz-Melder misst die Last höchstens alle 2 s; Server-Geschenke werden sofort gespeichert', () => {
  const ab = lies('js/system/absturz.js');
  assert.match(ab, /info: infoGemerkt\(\)/);
  assert.doesNotMatch(ab, /info: info\(\)/);
  const main = lies('js/main.js');
  assert.match(main, /if \(g\) sichernJetzt\(\);/); // persönliche Meldung: erst speichern, dann „gesehen“
  assert.match(main, /boosterOeffnen\(zustand, m, [^\n]*\n[^\n]*\n\s+sichernJetzt\(\); anzeigen\(\);/); // Booster-Pack
  assert.match(lies('js/system/serverzeit.js'), /new AbortController\(\)/);
  assert.match(lies('js/system/konto.js'), /keepalive, warten: SPIELSTAND_WARTEN_MS/);
});

// ab 1.20.1 (Hotfix iPhone-Abstürze, Verdacht Claude): drehende Strahlen nicht mehr aus repeating-conic-gradient + Maske,
// sondern als fertiges Bild (--strahlen-* in thema.css). Einzige Ausnahme: der Ersatz-Kranz, solange das Canva-Bild fehlt.
test('Strahlen: kein repeating-conic-gradient mehr (außer Ersatz-Kranz), Bilder passen zu den Farben', () => {
  const alles = css.join('\n');
  const treffer = [...alles.matchAll(/([^{}]+)\{[^{}]*repeating-conic-gradient[^{}]*\}/g)].map((m) => m[1].trim());
  assert.deepEqual(treffer, ['.lg-kranz .lg-ersatz']);
  const farbe = (name) => alles.match(new RegExp(`--${name}:\\s*(#[0-9a-fA-F]{6})`))[1].toLowerCase();
  const bild = (name) => alles.match(new RegExp(`--strahlen-${name}:\\s*url\\("([^"]+)"\\)`))[1].toLowerCase();
  for (const [b, f] of [['gewoehnlich', 'ts-licht-gewoehnlich'], ['selten', 'tcg-selten-selten'], ['sehrSelten', 'tcg-selten-sehrSelten'],
    ['ultraSelten', 'tcg-selten-ultraSelten'], ['episch', 'tcg-selten-episch'], ['legendaer', 'tcg-selten-legendaer']]) {
    assert.ok(bild(b).includes(farbe(f).replace('#', '%23')), `--strahlen-${b} hat nicht die Farbe --${f}`);
  }
});
