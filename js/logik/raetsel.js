// LOGIK: Jünger-Rätsel der Jüngerschaftsschule (ab 1.12.0, Wunsch Lukas 20.12.2026).
// Ein Rätsel: n × n Felder in n Farbbereiche geteilt. In jeder Zeile, Spalte und jedem Bereich steht genau ein Jünger,
// Jünger berühren sich nicht (auch nicht schräg). Der Erzeuger baut nur Rätsel, die der Logik-Löser unten OHNE Raten
// schafft (damit gibt es auch genau eine Lösung). Das Ministry levelt über die Zahl gelöster Rätsel.
// Spielstand: dauerhaft.raetsel = { geloest, saat, felder, stufe } (felder: Text aus '0' leer, '1' Kreuz, '2' Jünger;
// stufe ab 1.14.0 = Schwierigkeitsstufe des aktuellen Rätsels, fehlt bei alten Ständen = 0 → gleiches Brett wie vorher).
// Kein HTML, keine Texte, keine Farben. Werte in js/inhalte/raetsel.js.
import { RAETSEL } from '../inhalte/raetsel.js';
import { REGELN } from '../inhalte/regeln.js';
import { schalterAn } from './schalter.js';

export const RAETSEL_MINISTRY = 'juengerschule';
export const raetselAn = () => schalterAn('juengerschule');

// ---------- Zufall (mulberry32, feste Saat → gleiches Rätsel) ----------
function folge(start) {
  let a = start >>> 0;
  return () => {
    a = (a + 0x6D2B79F5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const neueSaat = (zufall = Math.random) => Math.floor(zufall() * 4294967296) >>> 0;

// ---------- Level aus der Zahl gelöster Rätsel ----------
// Rätsel von Lv. level auf level + 1
export function raetselFuerLevel(level) {
  return RAETSEL.erstesLevel + RAETSEL.proLevel * (Math.max(1, level) - 1);
}
// Gelöste Rätsel insgesamt, die man für Lv. level braucht (Lv. 1 = freischaltenAb)
export function raetselBisLevel(level) {
  let s = RAETSEL.freischaltenAb;
  for (let l = 1; l < level; l++) s += raetselFuerLevel(l);
  return s;
}
// Level zu einer Zahl gelöster Rätsel (0 = noch nicht freigeschaltet)
export function levelAusGeloest(geloest) {
  const g = Math.max(0, Math.floor(Number(geloest) || 0));
  if (g < RAETSEL.freischaltenAb) return 0;
  let level = 1;
  while (level < REGELN.ministryMaxLevel && g >= raetselBisLevel(level + 1)) level++;
  return level;
}
// Feldgröße für ein Ministry-Level (vor der Freischaltung wie Lv. 1)
export function groesseFuer(level) {
  let n = RAETSEL.groessen[0].n;
  for (const g of RAETSEL.groessen) if (Math.max(1, level) >= g.abLevel) n = g.n;
  return n;
}

// Alles für die Ansicht: Level, Fortschritt im Level, Feldgröße
export function raetselStand(zustand) {
  const geloest = zustand.dauerhaft.raetsel?.geloest || 0;
  const level = levelAusGeloest(geloest);
  const hoechstes = level >= REGELN.ministryMaxLevel;
  const ab = level ? raetselBisLevel(level) : 0;
  const noetig = hoechstes ? null : level ? raetselFuerLevel(level) : RAETSEL.freischaltenAb;
  const imLevel = geloest - ab;
  return { geloest, level, frei: level > 0, hoechstes, noetig, imLevel, anteil: hoechstes ? 1 : Math.min(1, imLevel / noetig), groesse: groesseFuer(level) };
}

// ---------- Rätsel erzeugen ----------
const nachbarn8 = (n, i) => {
  const r = Math.floor(i / n), c = i % n, liste = [];
  for (let dr = -1; dr <= 1; dr++) for (let dc = -1; dc <= 1; dc++) {
    if (!dr && !dc) continue;
    const rr = r + dr, cc = c + dc;
    if (rr >= 0 && rr < n && cc >= 0 && cc < n) liste.push(rr * n + cc);
  }
  return liste;
};

// Lösung: je Zeile eine Spalte, alle verschieden, Nachbarzeilen mindestens 2 Spalten auseinander
function loesungZiehen(n, zufall) {
  const spalten = [];
  const frei = new Set();
  const versuch = (r) => {
    if (r === n) return true;
    const reihe = [...Array(n).keys()].filter((c) => !frei.has(c) && (r === 0 || Math.abs(c - spalten[r - 1]) >= 2));
    for (let i = reihe.length - 1; i > 0; i--) { const j = Math.floor(zufall() * (i + 1)); [reihe[i], reihe[j]] = [reihe[j], reihe[i]]; }
    for (const c of reihe) {
      spalten[r] = c; frei.add(c);
      if (versuch(r + 1)) return true;
      frei.delete(c);
    }
    return false;
  };
  return versuch(0) ? spalten.slice() : null;
}

// Bereiche wachsen von den Lösungsfeldern aus (zusammenhängend, zufällige Form)
function bereicheWachsen(n, spalten, zufall) {
  const bereiche = new Array(n * n).fill(-1);
  spalten.forEach((c, r) => { bereiche[r * n + c] = r; });
  const groesse = new Array(n).fill(1);
  // Gewicht je Bereich: manche wachsen gern, manche bleiben klein (kleine Bereiche sind starke Hinweise)
  const lust = [...Array(n)].map(() => 0.15 + zufall() * zufall() * 3);
  let offen = n * n - n;
  while (offen > 0) {
    const rand = new Map(); // Bereich → freie Nachbarfelder
    for (let i = 0; i < n * n; i++) {
      if (bereiche[i] === -1) continue;
      const r = Math.floor(i / n), c = i % n;
      for (const j of [r > 0 ? i - n : -1, r < n - 1 ? i + n : -1, c > 0 ? i - 1 : -1, c < n - 1 ? i + 1 : -1]) {
        if (j < 0 || bereiche[j] !== -1) continue;
        if (!rand.has(bereiche[i])) rand.set(bereiche[i], new Set());
        rand.get(bereiche[i]).add(j);
      }
    }
    const liste = [...rand.keys()];
    const gewichte = liste.map((b) => lust[b] * Math.sqrt(groesse[b]));
    let x = zufall() * gewichte.reduce((s, g) => s + g, 0);
    let b = liste[liste.length - 1];
    for (let k = 0; k < liste.length; k++) { x -= gewichte[k]; if (x <= 0) { b = liste[k]; break; } }
    const felder = [...rand.get(b)];
    bereiche[felder[Math.floor(zufall() * felder.length)]] = b;
    groesse[b]++;
    offen--;
  }
  return bereiche;
}

const bitZahl = (x) => { let k = 0; while (x) { x &= x - 1; k++; } return k; };

// ---------- Logik-Löser (nur sichere Schlüsse, kein Raten) ----------
// Gibt { geloest, schritte, jünger } zurück. Schlüsse: (1) gesetzte Jünger streichen Zeile/Spalte/Bereich/Nachbarn,
// (2) nur noch ein Feld in Zeile/Spalte/Bereich, (3) k Bereiche passen nur in k Zeilen/Spalten (und umgekehrt),
// (4) ein Feld fällt weg, wenn ein Jünger dort eine andere Zeile/Spalte/einen Bereich ganz blockieren würde,
// (5) nur mit tief (ab 1.14.0, Schwierigkeitsstufen): ein Feld fällt weg, wenn ein Jünger dort über eine Kette
//     „nur noch ein Feld frei“ zu einem Widerspruch führt (zwei Schritte voraus).
// zaehler = wie oft welcher Schluss nötig war (einzeln, schubfach, voraus, tief) → Schwierigkeit.
export function logischLoesen(n, bereiche, tief = false) {
  const N = n * n;
  const kand = new Array(N).fill(true);
  const juenger = new Array(N).fill(false);
  const reihe = (i) => Math.floor(i / n), spalte = (i) => i % n;
  const einheiten = [];
  for (let r = 0; r < n; r++) einheiten.push([...Array(n).keys()].map((c) => r * n + c));
  for (let c = 0; c < n; c++) einheiten.push([...Array(n).keys()].map((r) => r * n + c));
  for (let b = 0; b < n; b++) einheiten.push([...Array(N).keys()].filter((i) => bereiche[i] === b));
  const erledigt = (e) => e.some((i) => juenger[i]);
  let schritte = 0;
  const zaehler = { einzeln: 0, schubfach: 0, voraus: 0, tief: 0 };

  // ab 1.12.3: je Feld einmal vorrechnen, was ein Jünger dort blockiert (vorher bei jedem Aufruf neu – bei 10×10 zu langsam)
  const blockSets = [];
  for (let i = 0; i < N; i++) {
    const weg = new Set();
    for (let j = 0; j < N; j++) if (j !== i && (reihe(j) === reihe(i) || spalte(j) === spalte(i) || bereiche[j] === bereiche[i])) weg.add(j);
    for (const j of nachbarn8(n, i)) weg.add(j);
    blockSets.push(weg);
  }
  const blockiert = (i) => blockSets[i];
  const setzen = (i) => {
    juenger[i] = true; kand[i] = false;
    for (const j of blockiert(i)) kand[j] = false;
  };

  for (let runde = 0; runde < 200; runde++) {
    let neu = false;
    // (2) Einzelne Felder
    for (const e of einheiten) {
      if (erledigt(e)) continue;
      const k = e.filter((i) => kand[i]);
      if (k.length === 0) return { geloest: false, schritte, juenger, zaehler };
      if (k.length === 1) { setzen(k[0]); neu = true; schritte++; zaehler.einzeln++; }
    }
    if (neu) continue;
    // (3) Schubfach: Bereiche ↔ Zeilen/Spalten
    const offeneBereiche = [...Array(n).keys()].filter((b) => !erledigt(einheiten[2 * n + b]));
    for (const achse of [reihe, spalte]) {
      const m = offeneBereiche.length;
      // ab 1.12.3: Bitmasken statt Mengen (gleiche Reihenfolge, gleiches Ergebnis, viel schneller ab 9×9)
      const bitsB = offeneBereiche.map((b) => { let x = 0; for (const i of einheiten[2 * n + b]) if (kand[i]) x |= 1 << achse(i); return x; });
      const odB = new Array(1 << m).fill(0);
      for (let maske = 1; maske < (1 << m) && !neu; maske++) {
        const tief = maske & -maske;
        odB[maske] = odB[maske ^ tief] | bitsB[31 - Math.clz32(tief)];
        const anzahl = bitZahl(maske);
        if (anzahl >= m || bitZahl(odB[maske]) !== anzahl) continue;
        const gruppe = offeneBereiche.filter((_, x) => maske & (1 << x));
        const linien = new Set();
        for (const b of gruppe) for (const i of einheiten[2 * n + b]) if (kand[i]) linien.add(achse(i));
        if (linien.size === gruppe.length) {
          for (let i = 0; i < N; i++) {
            if (kand[i] && linien.has(achse(i)) && !gruppe.includes(bereiche[i])) { kand[i] = false; neu = true; }
          }
        }
      }
      // umgekehrt: k Linien, deren Felder nur in k Bereichen liegen
      const offeneLinien = [...Array(n).keys()].filter((l) => !einheiten[(achse === reihe ? 0 : n) + l].some((i) => juenger[i]));
      const ml = offeneLinien.length;
      const bitsL = offeneLinien.map((l) => { let x = 0; for (const i of einheiten[(achse === reihe ? 0 : n) + l]) if (kand[i]) x |= 1 << bereiche[i]; return x; });
      const odL = new Array(1 << ml).fill(0);
      for (let maske = 1; maske < (1 << ml) && !neu; maske++) {
        const tief = maske & -maske;
        odL[maske] = odL[maske ^ tief] | bitsL[31 - Math.clz32(tief)];
        const anzahl = bitZahl(maske);
        if (anzahl >= ml || bitZahl(odL[maske]) !== anzahl) continue;
        const gruppe = offeneLinien.filter((_, x) => maske & (1 << x));
        const bs = new Set();
        for (const l of gruppe) for (const i of einheiten[(achse === reihe ? 0 : n) + l]) if (kand[i]) bs.add(bereiche[i]);
        if (bs.size === gruppe.length) {
          for (let i = 0; i < N; i++) {
            if (kand[i] && bs.has(bereiche[i]) && !gruppe.includes(achse(i))) { kand[i] = false; neu = true; }
          }
        }
      }
      if (neu) break;
    }
    if (neu) { schritte++; zaehler.schubfach++; continue; }
    // (4) Ein Schritt vorausdenken
    for (let i = 0; i < N && !neu; i++) {
      if (!kand[i]) continue;
      const weg = blockiert(i);
      for (const e of einheiten) {
        if (e.includes(i) || erledigt(e)) continue;
        if (e.every((j) => !kand[j] || weg.has(j))) { kand[i] = false; neu = true; schritte++; zaehler.voraus++; break; }
      }
    }
    // (5) Zwei Schritte voraus: Jünger probeweise setzen, „nur noch ein Feld“ weiterziehen, Widerspruch → Feld weg
    if (!neu && tief) {
      for (let i = 0; i < N && !neu; i++) {
        if (!kand[i]) continue;
        const k2 = kand.slice(), j2 = juenger.slice();
        const setzen2 = (x) => { j2[x] = true; k2[x] = false; for (const y of blockiert(x)) k2[y] = false; };
        setzen2(i);
        let widerspruch = false;
        for (let weiter = true; weiter && !widerspruch;) {
          weiter = false;
          for (const e of einheiten) {
            if (e.some((x) => j2[x])) continue;
            const k = e.filter((x) => k2[x]);
            if (k.length === 0) { widerspruch = true; break; }
            if (k.length === 1) { setzen2(k[0]); weiter = true; }
          }
        }
        if (widerspruch) { kand[i] = false; neu = true; schritte++; zaehler.tief++; }
      }
    }
    if (!neu) break;
  }
  const anzahl = juenger.filter(Boolean).length;
  return { geloest: anzahl === n, schritte, juenger, zaehler, offen: kand.filter(Boolean).length };
}

// Schwierigkeitsstufe (ab 1.14.0) zu einem Level: Index in RAETSEL.stufen (0 = beliebig, wie vor 1.14.0)
export function stufeFuer(level) {
  let st = 0;
  RAETSEL.stufen.forEach((x, i) => { if (Math.max(1, level) >= x.abLevel) st = i; });
  return st;
}
// Reicht ein Lösungsweg (zaehler) für die Anforderungen einer Stufe?
export function stufeErfuellt(zaehler, st) {
  const a = RAETSEL.stufen[st] || {};
  const harte = zaehler.schubfach + zaehler.voraus + zaehler.tief;
  return harte >= (a.schubfach || 0)
    && zaehler.voraus + zaehler.tief >= (a.voraus || 0)
    && zaehler.tief >= (a.tief || 0)
    && harte >= (a.harte || 0);
}
// Wertung, falls kein Versuch die Stufe schafft: das schwierigste gefundene Rätsel nehmen
const haerte = (z) => z.schubfach + 2 * z.voraus + 4 * z.tief;

// Ab 1.14.0 (Stufe ≥ 1): Brett umbauen statt wegwerfen. Lösung bleibt fest, ein Randfeld wechselt in einen
// Nachbarbereich (Bereiche bleiben zusammenhängend); behalten, wenn das Brett nicht schlechter wird. Wertung:
// ungelöst = wie weit der Löser kommt, gelöst = 1000 + Härte. Fertig, sobald gelöst und die Stufe erfüllt ist.
function zusammenhaengend(n, bereiche, b, ohne) {
  const felder = [];
  for (let i = 0; i < n * n; i++) if (bereiche[i] === b && i !== ohne) felder.push(i);
  if (!felder.length) return false;
  const drin = new Set(felder), gesehen = new Set([felder[0]]), stapel = [felder[0]];
  while (stapel.length) {
    const i = stapel.pop(), r = Math.floor(i / n), c = i % n;
    for (const j of [r > 0 ? i - n : -1, r < n - 1 ? i + n : -1, c > 0 ? i - 1 : -1, c < n - 1 ? i + 1 : -1]) {
      if (j >= 0 && drin.has(j) && !gesehen.has(j)) { gesehen.add(j); stapel.push(j); }
    }
  }
  return gesehen.size === felder.length;
}
function umbauen(n, st, zufall) {
  const tief = !!RAETSEL.stufen[st].mitTief;
  const spalten = loesungZiehen(n, zufall);
  if (!spalten) return null;
  const loesung = spalten.map((c, r) => r * n + c);
  const fest = new Set(loesung);
  let bereiche = bereicheWachsen(n, spalten, zufall);
  const werten = (b) => {
    const l = logischLoesen(n, b, tief);
    const ok = l.geloest && loesung.every((i) => l.juenger[i]);
    return { l, ok, wert: ok ? 1000 + haerte(l.zaehler) : n * n - l.offen };
  };
  let jetzt = werten(bereiche), bestes = null;
  for (let schritt = 0; schritt < RAETSEL.umbauSchritte; schritt++) {
    if (jetzt.ok) {
      const kandidat = { n, bereiche, loesung, stufe: st, zaehler: jetzt.l.zaehler };
      if (stufeErfuellt(jetzt.l.zaehler, st)) return kandidat;
      if (!bestes || haerte(kandidat.zaehler) > haerte(bestes.zaehler)) bestes = kandidat;
    }
    const i = Math.floor(zufall() * n * n);
    if (fest.has(i)) continue;
    const r = Math.floor(i / n), c = i % n;
    const nb = [r > 0 ? i - n : -1, r < n - 1 ? i + n : -1, c > 0 ? i - 1 : -1, c < n - 1 ? i + 1 : -1]
      .filter((j) => j >= 0 && bereiche[j] !== bereiche[i]);
    if (!nb.length) continue;
    const ziel = bereiche[nb[Math.floor(zufall() * nb.length)]];
    if (!zusammenhaengend(n, bereiche, bereiche[i], i)) continue;
    const neu = bereiche.slice();
    neu[i] = ziel;
    const w = werten(neu);
    if (w.wert >= jetzt.wert) { bereiche = neu; jetzt = w; }
  }
  return bestes;
}

// Rätsel zu einer Saat (immer gleich). Sucht so lange, bis der Logik-Löser es schafft.
// stufe (ab 1.14.0): verlangt einen Mindest-Anspruch (RAETSEL.stufen); 0 = genau wie vor 1.14.0 (alte Spielstände).
const zwischenspeicher = new Map();
export function raetselErzeugen(n, saat, stufe = 0) {
  const st = Number.isInteger(stufe) && stufe > 0 && stufe < RAETSEL.stufen.length ? stufe : 0;
  const schluessel = schluesselFuer({ n, saat, stufe: st });
  if (zwischenspeicher.has(schluessel)) return zwischenspeicher.get(schluessel);
  const zufall = folge(saat);
  let ergebnis = null, bestes = null;
  for (let v = 0; st && v < RAETSEL.umbauRunden && !ergebnis; v++) {
    const k = umbauen(n, st, zufall);
    if (k && stufeErfuellt(k.zaehler, st)) ergebnis = k;
    else if (k && (!bestes || haerte(k.zaehler) > haerte(bestes.zaehler))) bestes = k;
  }
  // Stufe 0 – oder Umbau fand gar nichts: wie vor 1.14.0 ziehen, bis der Löser ein Brett schafft
  for (let v = 0; !bestes && v < RAETSEL.versuche && !ergebnis; v++) {
    const spalten = loesungZiehen(n, zufall);
    if (!spalten) continue;
    const bereiche = bereicheWachsen(n, spalten, zufall);
    const l = logischLoesen(n, bereiche);
    if (!l.geloest) continue;
    const loesung = spalten.map((c, r) => r * n + c);
    if (!loesung.every((i) => l.juenger[i])) continue;
    ergebnis = { n, bereiche, loesung, stufe: 0, zaehler: l.zaehler };
  }
  if (!ergebnis) ergebnis = bestes;
  if (!ergebnis) { // Notfall (kommt praktisch nicht vor): Bereiche = Zeilen, eindeutig, trivial
    const spalten = loesungZiehen(n, zufall) || [...Array(n).keys()];
    ergebnis = { n, bereiche: [...Array(n * n).keys()].map((i) => Math.floor(i / n)), loesung: spalten.map((c, r) => r * n + c), stufe: st };
  }
  if (zwischenspeicher.size > 20) zwischenspeicher.clear();
  zwischenspeicher.set(schluessel, ergebnis);
  return ergebnis;
}

// ---------- Spielstand ----------
// ab 1.12.3: so lang darf der gespeicherte Feld-Stand sein (größtes Brett n×n; vorher fest 64 = 8×8)
const RAETSEL_MAX_FELDER = Math.max(...RAETSEL.groessen.map((g) => g.n)) ** 2;
export function raetselErgaenzen(dauerhaft) {
  const r = dauerhaft.raetsel && typeof dauerhaft.raetsel === 'object' ? dauerhaft.raetsel : {};
  const geloest = Math.max(0, Math.floor(Number(r.geloest) || 0));
  // Erstes Rätsel: feste Saat (für alle gleich, zieht keinen Zufall – sonst verschiebt sich der Zufall der Simulation)
  const saat = Number.isFinite(r.saat) && r.saat >= 0 ? Math.floor(r.saat) >>> 0 : RAETSEL.ersteSaat;
  const felder = typeof r.felder === 'string' && /^[012]*$/.test(r.felder) && r.felder.length <= RAETSEL_MAX_FELDER ? r.felder : '';
  const stufe = Number.isInteger(r.stufe) && r.stufe > 0 && r.stufe < RAETSEL.stufen.length ? r.stufe : 0;
  dauerhaft.raetsel = { geloest, saat, felder, stufe };
  karteAbgleichen(dauerhaft);
}

// Karte der Jüngerschaftsschule = Rätsel-Stand (Level und frei kommen nur von dort)
function karteAbgleichen(dauerhaft) {
  const level = levelAusGeloest(dauerhaft.raetsel.geloest);
  const k = dauerhaft.karten?.[RAETSEL_MINISTRY];
  if (!k) return;
  k.level = Math.max(1, level);
  k.frei = level > 0;
  k.anzahl = 0;
}

// ab 1.17.0 (Performance-Update B5): Werte des aktuellen Rätsels, ohne es zu erzeugen – ein Web Worker
// (js/system/raetselhelfer.js) rechnet es vorab, raetselMerken legt das Ergebnis hier in den Zwischenspeicher.
export function raetselWerte(zustand) {
  const d = zustand.dauerhaft;
  if (!d.raetsel) raetselErgaenzen(d);
  return { n: groesseFuer(levelAusGeloest(d.raetsel.geloest)), saat: d.raetsel.saat >>> 0, stufe: d.raetsel.stufe || 0 };
}
const schluesselFuer = ({ n, saat, stufe }) => `${n}:${saat >>> 0}:${Number.isInteger(stufe) && stufe > 0 && stufe < RAETSEL.stufen.length ? stufe : 0}`;
export const raetselBereit = (w) => zwischenspeicher.has(schluesselFuer(w));
export function raetselMerken(w, ergebnis) {
  if (!ergebnis || ergebnis.n !== w.n || !Array.isArray(ergebnis.bereiche) || ergebnis.bereiche.length !== w.n * w.n) return;
  if (zwischenspeicher.size > 20) zwischenspeicher.clear();
  zwischenspeicher.set(schluesselFuer(w), ergebnis);
}

// Das aktuelle Rätsel (Größe nach dem Level) und die Felder des Spielers
export function aktuellesRaetsel(zustand) {
  const d = zustand.dauerhaft;
  if (!d.raetsel) raetselErgaenzen(d);
  const n = groesseFuer(levelAusGeloest(d.raetsel.geloest));
  const r = raetselErzeugen(n, d.raetsel.saat, d.raetsel.stufe || 0);
  let felder = d.raetsel.felder;
  if (felder.length !== n * n) { felder = '0'.repeat(n * n); d.raetsel.felder = felder; }
  return { ...r, felder: felder.split('').map(Number) };
}

// Ein Feld weiterschalten: leer → Kreuz → Jünger → leer. wert (optional) setzt direkt (z. B. Kreuze ziehen).
export function feldTippen(zustand, i, wert = null) {
  const r = aktuellesRaetsel(zustand);
  if (!(i >= 0 && i < r.n * r.n)) return false;
  const f = r.felder;
  f[i] = wert === null ? (f[i] + 1) % 3 : wert;
  zustand.dauerhaft.raetsel.felder = f.join('');
  return true;
}

export function raetselLeeren(zustand) {
  const r = aktuellesRaetsel(zustand);
  zustand.dauerhaft.raetsel.felder = '0'.repeat(r.n * r.n);
}

// Konflikte (Felder mit Jünger, die eine Regel brechen) und ob das Rätsel gelöst ist
export function raetselPruefen(r) {
  const { n, bereiche, felder } = r;
  const juenger = [];
  felder.forEach((w, i) => { if (w === 2) juenger.push(i); });
  const konflikt = new Set();
  for (let a = 0; a < juenger.length; a++) for (let b = a + 1; b < juenger.length; b++) {
    const i = juenger[a], j = juenger[b];
    const ri = Math.floor(i / n), ci = i % n, rj = Math.floor(j / n), cj = j % n;
    if (ri === rj || ci === cj || bereiche[i] === bereiche[j] || (Math.abs(ri - rj) <= 1 && Math.abs(ci - cj) <= 1)) { konflikt.add(i); konflikt.add(j); }
  }
  return { konflikt, geloest: juenger.length === n && konflikt.size === 0 };
}

// Gelöst: zählen, Karte abgleichen, neues Rätsel. Gibt { level, vorher, neuesLevel, freigeschaltet } zurück.
export function raetselAbschliessen(zustand, zufall = Math.random) {
  if (!raetselPruefen(aktuellesRaetsel(zustand)).geloest) return null;
  const d = zustand.dauerhaft;
  const vorher = levelAusGeloest(d.raetsel.geloest);
  d.raetsel.geloest += 1;
  d.raetsel.saat = neueSaat(zufall);
  d.raetsel.felder = '';
  karteAbgleichen(d);
  const level = levelAusGeloest(d.raetsel.geloest);
  d.raetsel.stufe = stufeFuer(level); // ab 1.14.0: nächstes Rätsel nach der Stufe des neuen Levels
  return { level, vorher, neuesLevel: level > vorher, freigeschaltet: vorher === 0 && level > 0 };
}
