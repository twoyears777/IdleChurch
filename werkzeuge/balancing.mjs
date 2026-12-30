// WERKZEUG: Balancing-Sheet (ab 0.22.0, Wunsch Lukas).
// Liest alle Spielwerte (Zahlen und Ja/Nein) aus js/inhalte/ und ändert sie gezielt wieder zurück.
// Gelesen werden: regeln.js, plaetze.js, truhen.js, quests.js, erfolge.js, ministries/*.js, mitarbeiter/*.js
// (texte.js nicht, index.js nicht). Der Code der Dateien wird nicht ausgeführt, sondern mit einem kleinen
// eigenen Parser gelesen, damit jede Zahl ihre genaue Stelle in der Datei kennt.
//
// Aufruf:
//   npm run balancing -- export [--json [datei]] [--tsv [datei]]
//       Zeilen { tab, datei, pfad, wert, was }. Ohne Dateiname geht es auf die Konsole (ohne Option: JSON).
//       Zahlen, die ein Ausdruck sind (z. B. 60*60), stehen mit aenderbar:false drin und lassen sich nicht ändern.
//   npm run balancing -- apply aenderungen.json [--probe]
//       aenderungen.json = Liste [{ "datei": "js/inhalte/regeln.js", "pfad": "REGELN.tempoFaktor", "neu": 4 }].
//       Ersetzt genau das Zahl-Literal an dieser Stelle, alles andere bleibt byteidentisch.
//       Danach wird die Datei frisch importiert und geprüft: neuer Wert stimmt, sonst hat sich nichts geändert.
//       Bei einem Fehler werden alle Dateien zurückgesetzt. --probe = nur prüfen, nichts schreiben.
//       Komma als Dezimaltrenner ist erlaubt („1,5“), Ja/Nein-Werte nehmen ja/nein/true/false.
//       Warnungen (kein Abbruch): Vorzeichenwechsel, 0, Änderung um mehr als Faktor 10.
//   Zusatzoption für beide: --wurzel <ordner> (statt dieses Projekts, z. B. eine Kopie zum Testen).
import { readFileSync, writeFileSync, readdirSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const PROJEKT = fileURLToPath(new URL('..', import.meta.url));

// ───────────────────────── Tokenizer ─────────────────────────
// Liefert Tokens (ohne Kommentare) und Kommentare getrennt, jeweils mit Zeichenposition.
export function tokenisiere(q) {
  const tokens = [];
  const kommentare = [];
  const n = q.length;
  const zeilenStart = [0];
  for (let k = 0; k < n; k++) if (q[k] === '\n') zeilenStart.push(k + 1);
  const zeileVon = (pos) => {
    let lo = 0, hi = zeilenStart.length - 1;
    while (lo < hi) { const m = (lo + hi + 1) >> 1; if (zeilenStart[m] <= pos) lo = m; else hi = m - 1; }
    return lo;
  };
  let i = 0;
  const vorherWort = () => tokens.length && (tokens[tokens.length - 1].typ === 'num' || tokens[tokens.length - 1].typ === 'id'
    || tokens[tokens.length - 1].text === ')' || tokens[tokens.length - 1].text === ']');
  while (i < n) {
    const c = q[i];
    if (/\s/.test(c)) { i++; continue; }
    if (c === '/' && q[i + 1] === '/') {
      let j = i; while (j < n && q[j] !== '\n') j++;
      kommentare.push({ art: 'zeile', start: i, end: j, text: q.slice(i + 2, j).trim(), zeile: zeileVon(i) });
      i = j; continue;
    }
    if (c === '/' && q[i + 1] === '*') {
      let j = q.indexOf('*/', i + 2); j = j < 0 ? n : j + 2;
      kommentare.push({ art: 'block', start: i, end: j, text: q.slice(i + 2, j - 2).trim(), zeile: zeileVon(i) });
      i = j; continue;
    }
    if (c === "'" || c === '"') {
      let j = i + 1;
      while (j < n && q[j] !== c) { if (q[j] === '\\') j++; j++; }
      tokens.push({ typ: 'str', text: q.slice(i, j + 1), wert: q.slice(i + 1, j).replace(/\\(.)/g, '$1'), start: i, end: j + 1 });
      i = j + 1; continue;
    }
    if (c === '`') {
      let j = i + 1, tiefe = 0;
      while (j < n) {
        if (q[j] === '\\') { j += 2; continue; }
        if (tiefe === 0 && q[j] === '`') break;
        if (q[j] === '$' && q[j + 1] === '{') { tiefe++; j += 2; continue; }
        if (tiefe > 0 && q[j] === '}') tiefe--;
        j++;
      }
      tokens.push({ typ: 'tpl', text: q.slice(i, j + 1), start: i, end: j + 1 });
      i = j + 1; continue;
    }
    if (/[0-9]/.test(c) || (c === '.' && /[0-9]/.test(q[i + 1] || ''))) {
      const m = /^(0[xX][0-9a-fA-F_]+|0[bB][01_]+|0[oO][0-7_]+|(\d[\d_]*)?\.?[\d_]*([eE][+-]?\d+)?)n?/.exec(q.slice(i));
      tokens.push({ typ: 'num', text: m[0], start: i, end: i + m[0].length });
      i += m[0].length; continue;
    }
    if (/[A-Za-z_$À-￿]/.test(c)) {
      let j = i + 1; while (j < n && /[\w$À-￿]/.test(q[j])) j++;
      tokens.push({ typ: 'id', text: q.slice(i, j), start: i, end: j });
      i = j; continue;
    }
    if (c === '/' && !vorherWort()) { // Regex-Literal (kommt in den Inhalten kaum vor)
      let j = i + 1, klasse = false;
      while (j < n && (q[j] !== '/' || klasse)) { if (q[j] === '\\') j++; else if (q[j] === '[') klasse = true; else if (q[j] === ']') klasse = false; j++; }
      j++; while (j < n && /[a-z]/.test(q[j])) j++;
      tokens.push({ typ: 'regex', text: q.slice(i, j), start: i, end: j });
      i = j; continue;
    }
    tokens.push({ typ: 'p', text: c, start: i, end: i + 1 });
    i++;
  }
  return { tokens, kommentare, zeileVon, zeilenStart };
}

// ───────────────────────── Parser ─────────────────────────
// Knoten: { art: 'zahl'|'bool'|'str'|'null'|'obj'|'arr'|'ausdruck'|'sonst', start, end, ... }
// 'zahl'/'bool': wert + Position des Literals; 'ausdruck' = Zahlen mit Rechenzeichen (nicht änderbar).
const ENDE = new Set([',', ';', '}', ']', ')']);
const RECHEN = new Set(['+', '-', '*', '/', '%', '(', ')', '.']);

export function parse(q) {
  const { tokens, kommentare, zeileVon, zeilenStart } = tokenisiere(q);
  let p = 0;
  const tok = () => tokens[p];

  // Überspringt einen Ausdruck bis zum Ende (Komma/Klammer zu auf gleicher Ebene) und liefert das Token-Intervall.
  function ausdruckUeberspringen() {
    const a = p; let tiefe = 0;
    while (p < tokens.length) {
      const t = tokens[p];
      if (t.typ === 'p') {
        if ('([{'.includes(t.text)) tiefe++;
        else if (')]}'.includes(t.text)) { if (tiefe === 0) break; tiefe--; }
        else if ((t.text === ',' || t.text === ';') && tiefe === 0) break;
      }
      p++;
    }
    return [a, p];
  }

  function wert() {
    const t = tok();
    if (!t) return { art: 'sonst', start: q.length, end: q.length };
    if (t.typ === 'p' && t.text === '{') return objekt();
    if (t.typ === 'p' && t.text === '[') return feld();
    // Zahl (mit Vorzeichen) oder Boolean/null/String allein bis zum Ende des Werts
    let a = p, vz = '';
    if (t.typ === 'p' && (t.text === '-' || t.text === '+') && tokens[p + 1] && tokens[p + 1].typ === 'num') { vz = t.text; p++; }
    const u = tok();
    const naechst = tokens[p + 1];
    const endet = !naechst || (naechst.typ === 'p' && ENDE.has(naechst.text));
    if (u && u.typ === 'num' && endet && !/n$/.test(u.text)) {
      p++;
      const roh = u.text.replace(/_/g, '');
      const zahl = Number(roh) * (vz === '-' ? -1 : 1);
      return { art: 'zahl', wert: zahl, start: tokens[a].start, end: u.end };
    }
    p = a;
    if (t.typ === 'id' && endet && (t.text === 'true' || t.text === 'false')) { p++; return { art: 'bool', wert: t.text === 'true', start: t.start, end: t.end }; }
    if (t.typ === 'id' && endet && t.text === 'null') { p++; return { art: 'null', start: t.start, end: t.end }; }
    if (t.typ === 'str' && endet) { p++; return { art: 'str', wert: t.wert, start: t.start, end: t.end }; }
    const [x, y] = ausdruckUeberspringen();
    const teile = tokens.slice(x, y);
    const rein = teile.length > 1 && teile.every((s) => s.typ === 'num' || (s.typ === 'p' && RECHEN.has(s.text))) && teile.some((s) => s.typ === 'num');
    return { art: rein ? 'ausdruck' : 'sonst', start: teile.length ? teile[0].start : q.length, end: teile.length ? teile[teile.length - 1].end : q.length };
  }

  function objekt() {
    const start = tok().start; p++;
    const eintraege = [];
    while (p < tokens.length && !(tok().typ === 'p' && tok().text === '}')) {
      const k = tok();
      if (k.typ === 'p' && k.text === ',') { p++; continue; }
      let schluessel = null;
      const zeileKey = zeileVon(k.start);
      if (k.typ === 'p' && k.text === '.' ) { ausdruckUeberspringen(); continue; } // ...spread
      if (k.typ === 'id' || k.typ === 'str' || k.typ === 'num') { schluessel = k.typ === 'str' ? k.wert : k.text; p++; }
      else if (k.typ === 'p' && k.text === '[') { ausdruckUeberspringen(); if (tok() && tok().text === ']') p++; }
      else { p++; continue; }
      if (tok() && tok().typ === 'p' && tok().text === ':') {
        p++;
        const w = wert();
        if (schluessel !== null) eintraege.push({ schluessel, knoten: w, keyStart: k.start, zeile: zeileKey });
      } else if (tok() && tok().typ === 'p' && tok().text === '(') { // Methode
        ausdruckUeberspringen(); if (tok() && tok().text === '{') ausdruckUeberspringen();
      } // sonst Kurzschreibweise {a, b}
    }
    const ende = tok() ? tok().end : q.length; p++;
    return { art: 'obj', start, end: ende, eintraege };
  }

  function feld() {
    const start = tok().start; p++;
    const elemente = [];
    while (p < tokens.length && !(tok().typ === 'p' && tok().text === ']')) {
      if (tok().typ === 'p' && tok().text === ',') { p++; continue; }
      const zeile = zeileVon(tok().start);
      const w = wert();
      elemente.push({ knoten: w, zeile });
    }
    const ende = tok() ? tok().end : q.length; p++;
    return { art: 'arr', start, end: ende, elemente };
  }

  // Oberste Ebene: export const NAME = …; und export default …;
  const wurzeln = [];
  while (p < tokens.length) {
    const t = tok();
    if (t.typ === 'id' && t.text === 'export') {
      const a = tokens[p + 1], b = tokens[p + 2], c = tokens[p + 3];
      if (a && a.text === 'default') {
        const zeile = zeileVon(t.start); p += 2;
        wurzeln.push({ name: '', knoten: wert(), zeile });
        continue;
      }
      if (a && (a.text === 'const' || a.text === 'let') && b && b.typ === 'id' && c && c.text === '=') {
        const zeile = zeileVon(t.start); p += 4;
        wurzeln.push({ name: b.text, knoten: wert(), zeile });
        continue;
      }
    }
    // alles andere überspringen (imports, Funktionen, …) – Klammern auf gleicher Ebene zusammenhalten
    if (t.typ === 'p' && '([{'.includes(t.text)) { let tiefe = 0; do { const s = tok(); if (s.typ === 'p') { if ('([{'.includes(s.text)) tiefe++; else if (')]}'.includes(s.text)) tiefe--; } p++; } while (p < tokens.length && tiefe > 0); continue; }
    p++;
  }
  return { wurzeln, kommentare, zeileVon, zeilenStart, q };
}

// ───────────────────────── Werte sammeln ─────────────────────────
// Liefert alle Blätter (Zahl, Ja/Nein, Ausdruck) mit Pfad, Position, Kontext und den Strings daneben.
export function sammle(q) {
  const { wurzeln, kommentare, zeileVon, zeilenStart } = parse(q);
  const blaetter = [];
  const namen = {}; // name der Datei (String-Wert "name" ganz oben)
  const wurzelNamen = [];
  function gehe(knoten, segmente, vorfahren) {
    if (knoten.art === 'obj') {
      const geschwister = {};
      for (const e of knoten.eintraege) if (e.knoten.art === 'str') geschwister[e.schluessel] = e.knoten.wert;
      for (const e of knoten.eintraege) gehe(e.knoten, [...segmente, { key: e.schluessel }], [...vorfahren, { zeile: e.zeile, geschwister }]);
    } else if (knoten.art === 'arr') {
      knoten.elemente.forEach((e, i) => gehe(e.knoten, [...segmente, { idx: i }], [...vorfahren, { zeile: e.zeile, geschwister: {} }]));
    } else if (knoten.art === 'zahl' || knoten.art === 'bool' || knoten.art === 'ausdruck') {
      blaetter.push({ knoten, segmente, vorfahren });
    }
  }
  for (const w of wurzeln) {
    wurzelNamen.push(w.name);
    if (w.knoten.art === 'obj') for (const e of w.knoten.eintraege) if (e.schluessel === 'name' && e.knoten.art === 'str') namen.name = e.knoten.wert;
    gehe(w.knoten, w.name ? [{ root: w.name }] : [], [{ zeile: w.zeile, geschwister: {} }]);
  }
  const pfadVon = (seg) => seg.reduce((s, x) => (x.root ? x.root : x.idx !== undefined ? `${s}[${x.idx}]` : (s ? `${s}.${x.key}` : x.key)), '');
  const ergebnis = blaetter.map((b) => {
    const k = b.knoten;
    const text = q.slice(k.start, k.end);
    return {
      pfad: pfadVon(b.segmente), segmente: b.segmente, vorfahren: b.vorfahren,
      typ: k.art, wert: k.art === 'ausdruck' ? text : k.wert, start: k.start, end: k.end, text,
      zeile: zeileVon(k.start), endZeile: zeileVon(k.end),
    };
  });
  return { blaetter: ergebnis, name: namen.name, kommentare, zeileVon, zeilenStart, q };
}

// ───────────────────────── Dateien und Reiter ─────────────────────────
const INHALT = 'js/inhalte';
export const OHNE_WERTE = ['texte.js', 'index.js']; // keine Spielwerte: Spieler-Texte, reine Listen
export function dateiListe(wurzel = PROJEKT) {
  const liste = [];
  const feste = [['regeln.js', 'Regeln'], ['plaetze.js', 'Plätze'], ['truhen.js', 'Truhen & Quests'], ['quests.js', 'Truhen & Quests'], ['erfolge.js', 'Erfolge']];
  for (const [d, tab] of feste) liste.push({ datei: `${INHALT}/${d}`, tab });
  // ab 0.33.0 (Auftrag Lukas: alles Balancing an einem Ort): jede weitere Datei direkt in js/inhalte/ kommt automatisch
  // in den Reiter „Pass & Shop“ (pass.js, kartenshop.js, trades.js und alles, was später dazukommt), Events in „Event“.
  // Nur texte.js (Spieler-Texte) und index.js (Listen) bleiben draußen. Ein Test prüft, dass keine Datei fehlt.
  const fest = new Set(feste.map(([d]) => d));
  for (const f of readdirSync(join(wurzel, INHALT)).sort()) {
    if (f.endsWith('.js') && !fest.has(f) && !OHNE_WERTE.includes(f)) liste.push({ datei: `${INHALT}/${f}`, tab: 'Pass & Shop' });
  }
  for (const [ordner, tab] of [['ministries', 'Ministries'], ['mitarbeiter', 'Charaktere'], ['events', 'Event']]) {
    const dir = join(wurzel, INHALT, ordner);
    if (!existsSync(dir)) continue;
    for (const f of readdirSync(dir).sort()) if (f.endsWith('.js') && !OHNE_WERTE.includes(f)) liste.push({ datei: `${INHALT}/${ordner}/${f}`, tab });
  }
  return liste;
}

// ───────────────────────── Beschreibungen („was“) ─────────────────────────
const SCHLUESSEL = {
  // allgemein
  ertrag: 'Spenden pro Durchlauf ×', geschwindigkeit: 'Geschwindigkeit ×', segen: 'Segen', minuten: 'alle so viele Minuten',
  karten: 'Anzahl Karten', hochrechnung: 'Spenden für so viele Minuten Ertrag', start: 'Startwert (Lv. 1) ×', proLevel: 'Zuwachs pro Level',
  vollNachStd: 'wächst höchstens so viele Stunden', anflugSek: 'Anflug in Sekunden (danach wirkt der Rückenwind)', // ab 1.33.0
  startDauerFaktor: 'Start-Dauer eines Durchlaufs × (statt des allgemeinen Faktors)', startSpendenFaktor: 'Spenden pro Durchlauf × (Start)',
  // Plätze
  freischaltKosten: 'Spenden fürs Bauen', basisKosten: 'Preis der ersten Stufe', kostenFaktor: 'jede Stufe wird um diesen Faktor teurer',
  basisErtrag: 'Spenden pro Durchlauf und Stufe', durchlaufSek: 'Dauer eines Durchlaufs in Sekunden', automatisierenKosten: 'Spenden fürs Automatisieren',
  // Truhen
  preisSegen: 'Preis in Segen', spendenChance: 'Chance auf zusätzliche Spenden (0,3 = 30 %)', spendenMinuten: 'Spenden: so viele Minuten des aktuellen Ertrags',
  selteneChance: 'Chance je Karte auf Selten', sehrSelteneChance: 'Chance je Karte auf Sehr Selten', ultraSelteneChance: 'Chance je Karte auf Ultra Selten',
  epischeChance: 'Chance je Karte auf Episch', epischGarantieJede: 'in jeder so vielten gekauften Truhe sicher 1 epische Karte', // ab 0.32.0
  nurGewuerfelt: 'nur, wenn direkt gewürfelt (nicht als Ersatz)', // ab 0.32.0, Karten-Shop
  abStunde: 'ab dieser Uhrzeit (Stunde)', bisStunde: 'bis zu dieser Uhrzeit (Stunde, ausschließlich)', kombiChance: 'Chance auf ein zweites Paket',
  steigerungProLevel: 'Mengen + so viel pro Level (0,12 = +12 %)', // ab 0.32.0, Mose
  abstandMinuten: 'Minuten bis zum nächsten Korb', segenMin: 'Segen mindestens', segenMax: 'Segen höchstens',
  // Quests
  ziel: 'Ziel (feste Zahl)', zielMin: 'Ziel mindestens (zufällig)', zielMax: 'Ziel höchstens (zufällig)',
  // Charaktere
  faktor: 'Geschwindigkeit × (Lv. 1)', abklingMinuten: 'Abklingzeit in Minuten', dauerProStufe: 'Minuten mehr Dauer pro gerader Stufe', faktorProStufe: 'Faktor mehr pro ungerader Stufe',
  // Regeln
  spitznameMin: 'Spitzname: mindestens so viele Zeichen', spitznameMax: 'Spitzname: höchstens so viele Zeichen', ranglisteAnzahl: 'Plätze in der Rangliste',
  bonusAbstandDanach: 'nach den festen Bonus-Stufen alle so viele Stufen ein weiterer Bonus', bonusFaktor: 'Ertrag × pro erreichtem Bonus',
  platzBonusProPlatz: 'Platz-Bonus: je weiter hinten, desto mehr (+ pro Platz)', segenProBonus: 'Segen pro erreichtem Bonus',
  mitarbeiterStartLevel: 'Start-Level der Charaktere', mitarbeiterMaxLevel: 'höchstes Level der Charaktere',
  mitarbeiterStartErtrag: 'Charakter Lv. 1: Spenden ×', mitarbeiterErtragFaktor: 'Charakter: Spenden × pro Ertrags-Level',
  mitarbeiterGeschwindigkeitFaktor: 'Charakter: Geschwindigkeit × pro Tempo-Level',
  prestigeKarten: 'Karten pro Prestige', prestigeSelteneChance: 'Prestige: Chance je Karte auf Selten',
  prestigeSehrSelteneChance: 'Prestige: Chance je Karte auf Sehr Selten', prestigeUltraSelteneChance: 'Prestige: Chance je Karte auf Ultra Selten',
  bonusKarteChance: 'Chance auf 1 Karte pro erreichtem Bonus', prestigeAbStufe: 'Prestige möglich ab dieser Stufe auf dem letzten Platz',
  prestigeSegenGrund: 'Segen für das 1. Prestige', prestigeSegenProPrestige: 'Segen mehr pro weiterem Prestige',
  ersterLaufKostenFaktor: 'Allererster Durchlauf (vor dem 1. Prestige): alle Kosten × (0,05 = 5 %; 1 = kein Rabatt)',
  kostenStaerkeHochzahl: 'Schwierigkeit pro Prestige (Kostenfaktor = Kartenstärke hoch diesen Wert; 1 = Karten bringen keinen Zeitgewinn)',
  offlineMaxStunden: 'Offline-Einnahmen höchstens so viele Stunden', offlineMeldungAbSekunden: 'Willkommen-zurück-Meldung ab so vielen Sekunden Abwesenheit',
  ringLeuchtenUnterSek: 'Durchlauf kürzer als so viele Sekunden: Ring leuchtet nur noch', speichernAlleSek: 'automatisch speichern alle so viele Sekunden',
  lueckeNachholenAbSek: 'Zeitlücke ab so vielen Sekunden wird nachgeholt', sicherungAlleSek: 'Sicherungskopie alle so viele Sekunden',
  karrenAbstandSek: 'Bibel-Karren erscheint so viele Sekunden nach dem Einsammeln', karrenSegen: 'Segen beim Karren',
  tempoFaktor: 'Tempo-Knopf: so viel mal schneller', tempoDauerSek: 'Tempo-Knopf: Dauer in Sekunden', tempoAbklingSek: 'Tempo-Knopf: Abklingzeit in Sekunden',
  QUESTS_GLEICHZEITIG: 'so viele Quests gleichzeitig', DAUER_FAKTOR: 'alle Start-Dauern × (Faktor auf die Plätze)',
  ab: 'ab diesem Level', abstand: 'Abstand',
};
// ab 0.33.0: Erklärungen für die Reiter „Pass & Shop“ und „Event“
const NEU_SCHLUESSEL = {
  felder: 'so viele Felder im Karten-Shop', abstandStunden: 'neues Angebot alle so viele Stunden', chance: 'Chance je Feld (0,2 = 20 %)',
  min: 'mindestens', max: 'höchstens', dauerTage: 'Laufzeit in Tagen', xpStufe1: 'Pass-XP für Stufe 1', xpWachstum: 'jede Stufe braucht so viel mal mehr XP',
  truhe: 'Pass-XP je Truhe', korb: 'Pass-XP je Kollekten-Korb', questTruhe: 'Pass-XP je Quest-Truhe', karteVerbessert: 'Pass-XP je Karten-Level',
  prestige: 'Pass-XP je Prestige', bonus: 'Pass-XP je Bonus', bonusMaxProLauf: 'Bonus-XP höchstens pro Durchlauf', menge: 'Segen', anzahl: 'Karten',
  abstandMinSek: 'Abstand zwischen Angeboten mindestens (Sekunden)', abstandMaxSek: 'Abstand zwischen Angeboten höchstens (Sekunden)',
  stehSek: 'so lange steht ein Angebot (Sekunden)', maxKarten: 'höchstens so viele Karten je Seite', abgabeAnteil: 'Karte abgeben bringt diesen Anteil ihres Werts',
  kaufAnteil: 'Karte bekommen kostet diesen Anteil ihres Werts', tauschAnteil: 'Karte gegen Karte: Anteil des Einsatzwerts',
  tauschWenigerChance: 'Chance, eine Karte weniger zu bekommen', spendenSekProSegen: '1 Segen = so viele Sekunden Ertrag',
  gewoehnlich: 'Wert in Segen', selten: 'Wert in Segen', bauenKosten: 'Baupreis in Sternen', sterneMinuten: 'Sterne: so viele Minuten Event-Ertrag',
  sterneMin: 'Sterne mindestens', abstandSek: 'Abstand in Sekunden', nachholenMinuten: 'Türchen nachholen kostet so viele Minuten Event-Ertrag',
  nachholenMin: 'Nachholen kostet mindestens so viele Sterne', sterne: 'Sterne: Minuten Event-Ertrag', eventChance: 'Chance je Karte auf einen Event-Charakter',
  bis: 'bis zu diesem Platz', ultra: 'Ultra-Selten-Karten', je: 'Karten je Event-Charakter', karten: 'Anzahl Karten',
};
const ERSATZ_TEXT = { karteErsatzSegen: 'Segen statt Karte, wenn keine mehr sinnvoll' }; // ab 0.33.0
const ID_NAMEN = { boni: 'Boni', charakter: 'Charakter-Level-ups', ministry: 'Ministry-Level-ups', karten: 'verschiedene Karten', rang: 'Sammler-Rang',
  prestige: 'Prestige', quests: 'Quests', eventTop10: 'Events in den Top 10', voegel: 'Vogelarten' }; // ab 0.33.0 die letzten vier
const ROOT_PREFIX = { KOLLEKTEN_KORB: 'Kollekten-Korb', QUEST_TRUHE: 'Quest-Truhe', QUESTS_GLEICHZEITIG: 'Quests', DAUER_FAKTOR: 'Plätze' };

function keySplit(k) {
  return k.replace(/([a-zäöü0-9])([A-ZÄÖÜ])/g, '$1 $2').replace(/_/g, ' ').toLowerCase();
}

// Letzter Kommentar auf der Zeile des Werts hinter dem Wert (Platz-/Level-Marker zählen nicht)
function zeilenKommentar(b, kommentare) {
  const k = kommentare.find((c) => c.art === 'zeile' && c.zeile === b.endZeile && c.start >= b.end);
  if (!k) return '';
  if (/^(Platz|Level|Lv\.?)\s*\d+\s*$/i.test(k.text)) return '';
  return k.text;
}

// Kommentarblock direkt über der Zeile (zusammenhängende Zeilen-Kommentare). Steht dort eine Zeile mit Wert, geht es
// durch die zusammenhängenden Zeilen nach oben bis zum Block (gilt für eine ganze Gruppe).
function blockDarueber(zeile, kommentare, q, zeilenStart) {
  const text = (z) => q.slice(zeilenStart[z], zeilenStart[z + 1] ?? q.length).trim();
  const proZeile = new Map(kommentare.filter((c) => c.art === 'zeile' && text(c.zeile).startsWith('//')).map((c) => [c.zeile, c.text]));
  let z = zeile - 1;
  while (z >= 0 && text(z) !== '' && !proZeile.has(z)) z--; // Zeilen mit Werten überspringen
  const teile = [];
  while (z >= 0 && proZeile.has(z)) { teile.unshift(proZeile.get(z)); z--; }
  return teile.join(' ');
}

function kuerze(s, max = 140) {
  s = s.replace(/\s+/g, ' ').trim();
  const satz = s.search(/[.!?](\s|$)/);
  if (satz > 20 && satz < max) return s.slice(0, satz + 1);
  if (s.length <= max) return s;
  const x = s.slice(0, max).replace(/\s+\S*$/, '');
  return x + ' …';
}

function beschreibe(b, ctx) {
  const seg = b.segmente;
  const key = [...seg].reverse().find((s) => s.key !== undefined)?.key;
  const letztes = seg[seg.length - 1];
  const wurzel = seg[0].root || '';
  const name = ctx.tab === 'Ministries' || ctx.tab === 'Charaktere' ? (ctx.name || ctx.datei.split('/').pop().replace('.js', '')) : '';
  const geschw = (b.vorfahren[b.vorfahren.length - 1] || {}).geschwister || {};
  const elternGeschw = (b.vorfahren[b.vorfahren.length - 2] || {}).geschwister || {};
  const idText = geschw.id || geschw.art || elternGeschw.id || elternGeschw.art || '';
  let prefix = '', text = '';
  // Index im umgebenden Feld
  const idxSeg = [...seg].reverse().find((s) => s.idx !== undefined);
  const feldKey = idxSeg ? seg[seg.indexOf(idxSeg) - 1]?.key : undefined;
  const idx = idxSeg ? idxSeg.idx : undefined;

  if (ctx.tab === 'Ministries' || ctx.tab === 'Charaktere') {
    prefix = name;
    if (feldKey === 'level') prefix += ` Lv. ${idx + 2}`;
    else if (feldKey && /^zeit/.test(feldKey)) prefix += ` Lv. ${idx + 1}`;
    if (key === 'start' && letztes.key === 'start' && b.typ === 'bool') text = 'ist von Anfang an im Spiel (ja/nein)';
    else if (key === 'proLevel') text = 'Zuwachs pro Level (×)';
    else if (key === 'start') text = 'Faktor auf Lv. 1 (×)';
    else text = SCHLUESSEL[key] || keySplit(key || '');
    if (feldKey === 'zeitSegen' || feldKey === 'zeitKarten' || feldKey === 'zeitSpenden') {
      const art = { zeitSegen: 'Segen', zeitKarten: 'Karten', zeitSpenden: 'Spenden' }[feldKey];
      if (key === 'minuten') text = `${art} alle so viele Minuten`;
      else if (key === 'segen') text = 'so viel Segen';
      else if (key === 'karten') text = 'so viele Karten';
      else if (key === 'hochrechnung') text = 'Spenden für so viele Minuten Ertrag';
    }
    if (feldKey === 'level') text = key === 'ertrag' ? 'Spenden pro Durchlauf ×' : 'Geschwindigkeit ×';
  } else if (ctx.tab === 'Plätze') {
    prefix = idx !== undefined ? `Platz ${idx + 1}` : 'Plätze';
    text = SCHLUESSEL[key] || SCHLUESSEL[wurzel] || keySplit(key || wurzel);
  } else if (ctx.tab === 'Truhen & Quests') {
    if (wurzel === 'TRUHEN') prefix = `Truhe ${idText}`;
    else if (wurzel === 'QUESTS') prefix = `Quest ${idText}`;
    else prefix = ROOT_PREFIX[wurzel] || wurzel;
    text = SCHLUESSEL[key] || SCHLUESSEL[wurzel] || keySplit(key || wurzel);
    if (wurzel === 'QUESTS' && key === 'minuten') text = 'Spenden: so viele Minuten des aktuellen Ertrags';
  } else if (ctx.tab === 'Erfolge') {
    if (feldKey === 'belohnungen') { prefix = 'Erfolge'; text = `Segen für Stufe ${idx + 1}`; }
    else if (feldKey === 'stufen') {
      const id = elternGeschw.id; prefix = `Erfolg ${ID_NAMEN[id] || id}`; text = `Stufe ${idx + 1}: nötige Anzahl`;
    } else if (feldKey === 'karten' && key === 'stufe') { // ab 0.33.0: Stufe, die zusätzlich eine Karte gibt
      const id = (b.vorfahren.map((v) => v.geschwister || {}).reverse().find((g) => g.id) || {}).id;
      prefix = `Erfolg ${ID_NAMEN[id] || id}`; text = `Karte (${geschw.seltenheit}) bei Stufe Nr.`;
    } else if (wurzel === 'ERFOLGE' && key && Object.hasOwn(ERSATZ_TEXT, String(seg.at(-2)?.key))) {
      prefix = 'Erfolge'; text = `${ERSATZ_TEXT[seg.at(-2).key]} (${key})`;
    } else { prefix = 'Erfolge'; text = key === 'eventTopPlatz' ? '„Events in den Top 10“ zählt bis zu diesem Ranglisten-Platz' : keySplit(key || ''); }
  } else if (ctx.tab === 'Pass & Shop' || ctx.tab === 'Event') { // ab 0.33.0: Pfad lesbar machen, Erklärung aus dem Kommentar
    const datei = ctx.datei.split('/').pop().replace('.js', '');
    prefix = { pass: 'Pass', kartenshop: 'Karten-Shop', trades: 'Trades' }[datei] || (ctx.tab === 'Event' ? `Event ${datei}` : datei);
    const weg = seg.filter((x) => !x.root).map((x) => (x.idx !== undefined ? `${x.idx + 1}.` : keySplit(x.key))).join(' ');
    const art = geschw.art ? ` (${geschw.art})` : '';
    text = `${weg}${art}`;
    const erkl = idx === undefined ? (NEU_SCHLUESSEL[key] || SCHLUESSEL[key]) : NEU_SCHLUESSEL[feldKey];
    if (erkl) text += ` = ${erkl}`;
  } else { // Regeln
    const k = key || wurzel;
    if (feldKey === 'bonusStufen') { prefix = 'Regeln'; text = `Bonus ${idx + 1} ab dieser Ministry-Stufe`; }
    else if (feldKey === 'kartenFuerLevel') { prefix = 'Regeln'; text = `Karten für Lv. ${idx + 2}`; }
    else if (seg.some((s) => s.key === 'kartenFuerLevelJeSeltenheit') && idx !== undefined) { prefix = 'Regeln'; text = `Karten für Lv. ${idx + 2} (${feldKey})`; } // ab 0.32.0
    else if (feldKey === 'levelRahmen') { prefix = 'Regeln'; text = `Level-Rahmen ${geschw.stufe || ''}: ab diesem Karten-Level`; }
    else if (feldKey === 'ministryLook') { prefix = 'Regeln'; text = 'Ministry-Gebäude ausgebaut (Look) ab diesem Karten-Level'; }
    else if (seg.some((s) => s.key === 'ministrySeltenFaktor')) { prefix = 'Regeln'; text = `Ministry-Karte „${k}“: Ertrag und Geschwindigkeit ×`; }
    else { prefix = 'Regeln'; text = SCHLUESSEL[k] || ''; }
    if (!text) { const bl = blockDarueber(b.zeile, ctx.kommentare, ctx.q, ctx.zeilenStart); text = bl ? kuerze(bl) : keySplit(k); }
  }
  const kommentar = zeilenKommentar(b, ctx.kommentare);
  let was = `${prefix}: ${text}`;
  if (kommentar && kommentar.length <= 160 && ctx.tab !== 'Ministries' && ctx.proZeile.get(b.endZeile) === 1) was += ` – ${kommentar}`;
  return was;
}

// ───────────────────────── Export ─────────────────────────
export function exportiere(wurzel = PROJEKT) {
  const zeilen = [];
  for (const { datei, tab } of dateiListe(wurzel)) {
    const q = readFileSync(join(wurzel, datei), 'utf8');
    const s = sammle(q);
    const proZeile = new Map();
    for (const b of s.blaetter) proZeile.set(b.endZeile, (proZeile.get(b.endZeile) || 0) + 1);
    const ctx = { tab, datei, name: s.name, kommentare: s.kommentare, q, zeilenStart: s.zeilenStart, proZeile };
    for (const b of s.blaetter) {
      const z = { tab, datei, pfad: b.pfad, wert: b.wert, was: beschreibe(b, ctx) };
      if (b.typ === 'ausdruck') z.aenderbar = false;
      zeilen.push(z);
    }
  }
  return zeilen;
}

export function alsTsv(zeilen) {
  const zelle = (v) => String(v).replace(/[\t\r\n]+/g, ' ');
  const kopf = ['tab', 'datei', 'pfad', 'wert', 'was'];
  return [kopf.join('\t'), ...zeilen.map((z) => [z.tab, z.datei, z.pfad,
    typeof z.wert === 'boolean' ? (z.wert ? 'ja' : 'nein') : String(z.wert).replace('.', ','), z.aenderbar === false ? `${z.was} (Ausdruck, nicht änderbar)` : z.was].map(zelle).join('\t'))].join('\n') + '\n';
}

// ───────────────────────── Apply ─────────────────────────
function neuerWert(alt, roh, pfad) {
  if (typeof alt === 'boolean') {
    const s = String(roh).trim().toLowerCase();
    if (['ja', 'true', 'wahr', '1'].includes(s)) return true;
    if (['nein', 'false', 'falsch', '0'].includes(s)) return false;
    throw new Error(`${pfad}: „${roh}“ ist weder ja noch nein`);
  }
  if (typeof roh === 'number') { if (!Number.isFinite(roh)) throw new Error(`${pfad}: keine gültige Zahl`); return roh; }
  if (typeof roh !== 'string') throw new Error(`${pfad}: neu muss eine Zahl sein`);
  const s = roh.trim().replace(',', '.');
  if (!/^[+-]?(\d+\.?\d*|\.\d+)(e[+-]?\d+)?$/i.test(s)) throw new Error(`${pfad}: „${roh}“ ist keine Zahl`);
  return Number(s);
}

function warnungen(pfad, alt, neu) {
  const w = [];
  if (typeof alt !== 'number') return w;
  if (alt * neu < 0) w.push(`${pfad}: Vorzeichen wechselt (${alt} → ${neu})`);
  if (neu === 0 && alt !== 0) w.push(`${pfad}: neuer Wert ist 0`);
  if (alt !== 0 && neu !== 0 && alt * neu > 0 && (Math.abs(neu / alt) > 10 || Math.abs(neu / alt) < 0.1)) w.push(`${pfad}: Änderung um mehr als Faktor 10 (${alt} → ${neu})`);
  return w;
}

// Alle Werte eines Moduls flach: Pfad → Wert (Zahlen, Booleans, Strings, null). Funktionen werden übersprungen.
function flach(wert, pfad, aus) {
  if (Array.isArray(wert)) wert.forEach((v, i) => flach(v, `${pfad}[${i}]`, aus));
  else if (wert && typeof wert === 'object') for (const [k, v] of Object.entries(wert)) flach(v, pfad ? `${pfad}.${k}` : k, aus);
  else if (typeof wert !== 'function' && typeof wert !== 'undefined') aus.set(pfad, wert);
  return aus;
}
async function modulFlach(url) {
  const m = await import(url);
  const aus = new Map();
  for (const [k, v] of Object.entries(m)) flach(v, k === 'default' ? '' : k, aus);
  return aus;
}
const dataUrl = (q) => 'data:text/javascript;base64,' + Buffer.from(q, 'utf8').toString('base64');

export async function aendere(liste, { wurzel = PROJEKT, probe = false } = {}) {
  if (!Array.isArray(liste)) throw new Error('aenderungen.json muss eine Liste [{datei, pfad, neu}] sein');
  const erlaubt = new Set(dateiListe(wurzel).map((d) => d.datei));
  const nachDatei = new Map();
  const gesehen = new Set();
  for (const a of liste) {
    if (!a || typeof a.datei !== 'string' || typeof a.pfad !== 'string' || !('neu' in a)) throw new Error('Jeder Eintrag braucht datei, pfad und neu');
    const datei = a.datei.replace(/\\/g, '/');
    if (!erlaubt.has(datei)) throw new Error(`${a.datei}: keine Inhalts-Datei, die dieses Werkzeug kennt`);
    const schluessel = `${datei}::${a.pfad}`;
    if (gesehen.has(schluessel)) throw new Error(`${datei} ${a.pfad}: kommt doppelt vor`);
    gesehen.add(schluessel);
    if (!nachDatei.has(datei)) nachDatei.set(datei, []);
    nachDatei.get(datei).push(a);
  }
  const meldungen = [], warn = [];
  const plan = []; // { datei, alt, neu, aenderungen:[{pfad, alt, neu}] }
  for (const [datei, eintraege] of nachDatei) {
    const alt = readFileSync(join(wurzel, datei), 'utf8');
    const s = sammle(alt);
    const ersetzungen = [];
    for (const a of eintraege) {
      const b = s.blaetter.find((x) => x.pfad === a.pfad);
      if (!b) throw new Error(`${datei}: Pfad „${a.pfad}“ nicht gefunden (nur Zahlen und Ja/Nein sind änderbar)`);
      if (b.typ === 'ausdruck') throw new Error(`${datei} ${a.pfad}: ist ein Ausdruck (${b.text}) und nicht änderbar`);
      const neu = neuerWert(b.wert, a.neu, `${datei} ${a.pfad}`);
      warn.push(...warnungen(`${datei} ${a.pfad}`, b.wert, neu));
      if (neu === b.wert) continue; // gleiche Zahl: Datei bleibt byteidentisch
      ersetzungen.push({ pfad: a.pfad, alt: b.wert, neu, start: b.start, end: b.end, text: String(neu) });
    }
    let q = alt;
    for (const r of [...ersetzungen].sort((x, y) => y.start - x.start)) q = q.slice(0, r.start) + r.text + q.slice(r.end);
    plan.push({ datei, alt, neu: q, ersetzungen });
  }
  // Prüfen: Import vor und nach der Änderung vergleichen
  const pruefe = async (p, url) => {
    const vorher = await modulFlach(dataUrl(p.alt));
    const nachher = await modulFlach(url);
    const geaendert = new Map(p.ersetzungen.map((r) => [r.pfad, r.neu]));
    const keys = new Set([...vorher.keys(), ...nachher.keys()]);
    for (const k of keys) {
      const erwartet = geaendert.has(k) ? geaendert.get(k) : vorher.get(k);
      if (!Object.is(nachher.get(k), erwartet)) throw new Error(`${p.datei} ${k}: nach der Änderung ${JSON.stringify(nachher.get(k))} statt ${JSON.stringify(erwartet)}`);
    }
    // Im Rest der Datei darf nur die Zahl selbst anders sein: Länge und Umgebung der Stellen prüfen
    let diff = 0; for (const r of p.ersetzungen) diff += r.text.length - (r.end - r.start);
    if (p.neu.length - p.alt.length !== diff) throw new Error(`${p.datei}: Länge stimmt nicht`);
  };
  if (probe) {
    for (const p of plan) if (p.ersetzungen.length) await pruefe(p, dataUrl(p.neu));
  } else {
    const geschrieben = [];
    try {
      for (const p of plan) if (p.ersetzungen.length) { writeFileSync(join(wurzel, p.datei), p.neu); geschrieben.push(p); }
      for (const p of geschrieben) await pruefe(p, `${pathToFileURL(join(wurzel, p.datei)).href}?t=${Date.now()}${Math.random().toString(36).slice(2)}`);
    } catch (e) {
      for (const p of geschrieben) writeFileSync(join(wurzel, p.datei), p.alt);
      throw new Error(`${e.message} – Dateien zurückgesetzt`);
    }
  }
  for (const p of plan) for (const r of p.ersetzungen) meldungen.push(`${p.datei} ${r.pfad}: ${r.alt} → ${r.neu}`);
  return { meldungen, warnungen: warn, geaendert: plan.reduce((n, p) => n + p.ersetzungen.length, 0) };
}

// ───────────────────────── Kommandozeile ─────────────────────────
function optionen(args) {
  const o = { _: [] };
  for (let i = 0; i < args.length; i++) {
    const a = args[i];
    if (a.startsWith('--')) {
      const naechste = args[i + 1];
      if (['--json', '--tsv', '--wurzel'].includes(a) && naechste && !naechste.startsWith('--')) { o[a.slice(2)] = naechste; i++; }
      else o[a.slice(2)] = true;
    } else o._.push(a);
  }
  return o;
}

async function main() {
  const o = optionen(process.argv.slice(2));
  const wurzel = typeof o.wurzel === 'string' ? join(process.cwd(), o.wurzel) : PROJEKT;
  const befehl = o._[0];
  if (befehl === 'export') {
    const zeilen = exportiere(wurzel);
    const json = JSON.stringify(zeilen, null, 1) + '\n';
    const tsv = alsTsv(zeilen);
    if (typeof o.json === 'string') { writeFileSync(o.json, json); console.log(`${zeilen.length} Werte → ${o.json}`); }
    if (typeof o.tsv === 'string') { writeFileSync(o.tsv, tsv); console.log(`${zeilen.length} Werte → ${o.tsv}`); }
    if (o.tsv === true) process.stdout.write(tsv);
    else if (o.json === true || (!o.json && !o.tsv)) process.stdout.write(json);
    return;
  }
  if (befehl === 'apply') {
    const datei = o._[1];
    if (!datei || !existsSync(datei)) throw new Error('Aufruf: npm run balancing -- apply aenderungen.json [--probe]');
    const res = await aendere(JSON.parse(readFileSync(datei, 'utf8')), { wurzel, probe: !!o.probe });
    for (const w of res.warnungen) console.warn('Warnung: ' + w);
    for (const m of res.meldungen) console.log(m);
    console.log(o.probe ? `Probe ok: ${res.geaendert} Änderung(en) wären möglich, nichts geschrieben.` : `${res.geaendert} Änderung(en) geschrieben und geprüft.`);
    return;
  }
  console.log('Aufruf:\n  npm run balancing -- export [--json [datei]] [--tsv [datei]]\n  npm run balancing -- apply aenderungen.json [--probe]');
  process.exitCode = befehl ? 1 : 0;
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  main().catch((e) => { console.error('Fehler: ' + e.message); process.exit(1); });
}
