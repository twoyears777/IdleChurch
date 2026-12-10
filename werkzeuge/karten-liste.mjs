// WERKZEUG: Karten-Liste für das Sheet „Idle Church – Karten“ (ab 0.59.0, Wunsch Lukas: Karten-Doc → Sheet, immer aktuell).
// Holt alle Werte direkt aus dem Spiel (js/inhalte/ + dieselben Zeilen wie auf der Karte im Spiel) und gibt je Tab
// eine Tabelle aus. Aufruf: `npm run karten-liste` (Text-Übersicht) oder `npm run karten-liste -- --json` (für das Sheet).
// Claude überträgt die JSON-Ausgabe bei jedem Release ins Sheet (nur die Spalten aus diesem Skript; „Bild-Stand“ und
// „Ändern“ pflegt Lukas von Hand und werden nie überschrieben).
import { MINISTRIES } from '../js/inhalte/ministries/index.js';
import { ALLE_CHARAKTERE } from '../js/inhalte/mitarbeiter/index.js';
import { REGELN } from '../js/inhalte/regeln.js';
import { TEXTE } from '../js/inhalte/texte.js';
import { neuerLauf, neuDauerhaft } from '../js/logik/speicher.js';
import { kartenFuerLevel, levelSegenKosten } from '../js/logik/karten.js';
import { gabeFuer, gabeStaerke } from '../js/logik/pruefungen.js';
import { charakterZeilen } from '../js/ansicht/karten/kartendetail.js';

const STUFEN = ['gewoehnlich', 'selten', 'sehrSelten', 'ultraSelten', 'episch', 'legendaer'];
const SYMBOL = { gewoehnlich: '●', selten: '◆', sehrSelten: '◆◆', ultraSelten: '◆◆◆', episch: '◆◆◆◆', legendaer: '◆◆◆◆◆' };
// Zeilen auf der Karte, die nur den Zustand im laufenden Spiel zeigen (keine festen Werte)
const STATUS = new Set([TEXTE.karte?.ohneAktiv, TEXTE.karte?.brunnenGegraben, TEXTE.karte?.salomoKarten, 'Wirkt gerade', 'Gegraben', 'Verschiedene Karten']);
const STATUS_LETZTE = new Set(['salomo', 'isaak']); // letzte Zeile = aktueller Gesamtfaktor

const seltenName = (s) => `${SYMBOL[s] || ''} ${TEXTE.seltenheit[s || 'gewoehnlich'] || s}`.trim();
const nr = (i, n) => `${String(i + 1).padStart(3, '0')}/${String(n).padStart(3, '0')}`;
const ohneHtml = (s) => String(s).replace(/<[^>]*>/g, '').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'").trim();
const ministryName = (id) => MINISTRIES.find((m) => m.id === id)?.name || id;

const zustand = { lauf: neuerLauf(MINISTRIES), dauerhaft: neuDauerhaft(MINISTRIES) };

function wirkung(ma, level) {
  // nur diese eine Karte besitzen, damit keine anderen Charaktere mitwirken (Familien-Bonus, Josef → Maria …)
  zustand.dauerhaft.mitarbeiter = { [ma.id]: { level, karten: 0 } };
  let zeilen = charakterZeilen(ma, zustand).filter(([name]) => !STATUS.has(ohneHtml(name)));
  if (STATUS_LETZTE.has(ma.id)) zeilen = zeilen.slice(0, -1);
  return zeilen.map(([name, wert]) => `${ohneHtml(name)}: ${ohneHtml(wert)}`).join(' · ');
}

function gabe(id, level) {
  const g = gabeFuer(id);
  return g ? TEXTE.pruefungen.gabe(g, gabeStaerke(g, level)) : '';
}

const charaktere = ALLE_CHARAKTERE.map((ma, i) => ({
  Nr: nr(i, ALLE_CHARAKTERE.length),
  Name: ma.name,
  Seltenheit: seltenName(ma.seltenheit),
  'Fähigkeit': TEXTE.faehigkeiten?.[ma.id] || '',
  'Wirkung Lv. 1': wirkung(ma, 1),
  [`Wirkung Lv. ${REGELN.mitarbeiterMaxLevel}`]: wirkung(ma, REGELN.mitarbeiterMaxLevel),
  'Gehört zu': ma.ministry ? ministryName(ma.ministry) : ma.stehtBei ? ministryName(ma.stehtBei) : '',
  Event: ma.event || '',
}));

const ministries = MINISTRIES.map((m, i) => ({
  Nr: nr(i, MINISTRIES.length),
  Name: m.name,
  Seltenheit: seltenName(m.seltenheit),
  Start: m.start === false ? 'nein (erst mit Karte)' : 'ja',
  Gabe: TEXTE.pruefungen.gabeNamen?.[m.id] || '',
  'Gabe Lv. 1': gabe(m.id, 1),
  'Gabe Lv. 10': gabe(m.id, 10),
  'Gabe Lv. 20': gabe(m.id, 20),
  'Gabe Lv. 30': gabe(m.id, 30),
  Charaktere: ALLE_CHARAKTERE.filter((c) => c.ministry === m.id || c.stehtBei === m.id).map((c) => c.name).join(', '),
}));

// Fähigkeiten: gleicher Titel = gleiche Fähigkeit
const faehigkeiten = [];
for (const ma of ALLE_CHARAKTERE) {
  const titel = TEXTE.faehigkeiten?.[ma.id] || '–';
  let f = faehigkeiten.find((x) => x['Fähigkeit'] === titel);
  if (!f) faehigkeiten.push(f = { 'Fähigkeit': titel, Charaktere: [], 'Beispiel Lv. 1': `${ma.name}: ${wirkung(ma, 1)}` });
  f.Charaktere.push(ma.name);
}
faehigkeiten.forEach((f) => { f.Anzahl = f.Charaktere.length; f.Charaktere = f.Charaktere.join(', '); });

// Level & Kosten: Karten und Segen je Level (Lv. n = Kosten, um von n−1 auf n zu kommen)
const level = [];
const maxLv = Math.max(REGELN.ministryMaxLevel, REGELN.mitarbeiterMaxLevel);
for (let lv = 2; lv <= maxLv; lv++) {
  const z = { Level: `Lv. ${lv}`, 'Ministry: Karten': kartenFuerLevel(lv - 1) ?? '', 'Ministry: Segen': levelSegenKosten('ministry', lv) };
  for (const s of STUFEN) {
    const ok = lv <= REGELN.mitarbeiterMaxLevel;
    z[`Charakter ${TEXTE.seltenheit[s]}: Karten`] = ok ? kartenFuerLevel(lv - 1, s, 'charakter') ?? '' : '';
    z[`Charakter ${TEXTE.seltenheit[s]}: Segen`] = ok ? levelSegenKosten('charakter', lv, s) : '';
  }
  level.push(z);
}

const seltenheiten = STUFEN.map((s) => {
  const ch = ALLE_CHARAKTERE.filter((c) => (c.seltenheit || 'gewoehnlich') === s).map((c) => c.name);
  const mi = MINISTRIES.filter((m) => (m.seltenheit || 'gewoehnlich') === s).map((m) => m.name);
  return { Stufe: TEXTE.seltenheit[s], Symbol: SYMBOL[s], Anzahl: ch.length + mi.length, Ministries: mi.join(', '), Charaktere: ch.join(', ') };
});

const version = (await import('node:fs')).readFileSync(new URL('../version.json', import.meta.url), 'utf8').match(/"version":\s*"([^"]+)"/)?.[1];
const tabs = { Charaktere: charaktere, Ministries: ministries, 'Fähigkeiten': faehigkeiten, 'Level & Kosten': level, Seltenheiten: seltenheiten };

if (process.argv.includes('--json')) {
  const aus = { version, tabs: {} };
  for (const [name, zeilen] of Object.entries(tabs)) {
    const kopf = Object.keys(zeilen[0]);
    aus.tabs[name] = [kopf, ...zeilen.map((z) => kopf.map((k) => z[k]))];
  }
  console.log(JSON.stringify(aus));
} else {
  console.log(`Karten-Liste · Version ${version} · ${MINISTRIES.length} Ministries, ${ALLE_CHARAKTERE.length} Charaktere`);
  for (const [name, zeilen] of Object.entries(tabs)) {
    console.log(`\n== ${name} ==`);
    for (const z of zeilen) console.log(Object.values(z).join(' | '));
  }
}
