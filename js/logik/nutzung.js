// LOGIK: Nutzungsdaten (ab 0.25.0, Auftrag Lukas „Nutzungsdaten sammeln“, Plan B): anonyme Summen der Quellen/Senken
// der Währungen (Spenden, Segen, Karten) und Meilensteine (erster Bau je Platz, Prestige, Sitzungsdauer), um die
// Economy mit der Simulation zu vergleichen. Keine Geräte-ID, keine Konto-ID; Prestige-Zahl nur grob als Stufe.
// Schalter „Nutzungsdaten teilen“ in den Einstellungen (Standard AN). Aus = nichts gesammelt, Puffer gelöscht.
// Gespeichert getrennt vom Spielstand (localStorage idlechurch_nutzung), Senden in js/system/nutzung.js.
// Gemessen wird als Unterschied des Stands vor/nach einer Aktion (nutzungMessen). Was dazwischen ohne Aktion passiert
// (Einkommen der Spielschleife, verspätete Belohnungen), wird beim nächsten Abgleich als „einkommen“/„sonstiges“ gebucht.
// Kein HTML, keine Texte.
import { lokal } from './ablage.js'; // ab 0.40.3: Speicher sicher (null statt Absturz)

const SCHLUESSEL = 'idlechurch_nutzung';
const WAEHRUNGEN = ['spenden', 'segen', 'karten'];
// Technische Grenzen (keine Spielwerte, Annahme Claude): passen zu den Prüfungen der RPC idlechurch_nutzung_melden
export const GRENZEN = { summen: 150, meilensteine: 50, sitzungen: 50, puffer: 20, betrag: 1e300, sitzungMaxSek: 86400 };
// Prestige-Zähler nur grob (untere Grenze der Stufe), damit kein Gerät wiedererkennbar ist
export const STUFEN = [0, 1, 2, 3, 5, 10, 20, 50];

// Aktionen aus main.js → Name der Quelle/Senke beim Server. Unbekannte Aktionen: Name in Kleinbuchstaben (gekürzt).
const NUTZUNG_QUELLEN = {
  einsammeln: 'einsammeln', kaufen: 'stufen', bauen: 'bauen', automatisieren: 'auto',
  prestigeAusfuehren: 'prestige', truheKaufen: 'truhen', korbAbholen: 'korb',
  zeitSegenEinsammeln: 'david', zeitSpendenEinsammeln: 'timotheus', zeitKartenEinsammeln: 'daniel',
  karrenEinsammeln: 'karren', questTruheOeffnen: 'quests', passAbholen: 'pass', passBonusAbholen: 'pass', erfolgEinsammeln: 'erfolge',
  karteAufsteigen: 'kartenlevel', mitarbeiterAufsteigen: 'kartenlevel', belohnungAbholen: 'event',
  kartenshopKaufen: 'kartenshop', kartenShopKaufen: 'kartenshop', // Karten-Shop (0.25.0, parallel gebaut)
  mannaEinsammeln: 'mose', // Mose: Manna (ab 0.32.0)
  ruthAntippen: 'ruth', // ab 0.32.0: Ruth zahlt ihren Vorrat aus
  tradeAnnehmen: 'trades', tradeAblehnen: 'trades', // Trades (ab 0.32.0)
  paulusAbholen: 'paulus', paulusLosschicken: 'paulus', // Paulus-Missionsreise (ab 0.32.0)
};
const NAME = /^[a-z0-9_]{1,24}$/;

export function quelleFuer(aktion) {
  if (Object.prototype.hasOwnProperty.call(NUTZUNG_QUELLEN, aktion)) return NUTZUNG_QUELLEN[aktion];
  const n = String(aktion || '').toLowerCase().replace(/[^a-z0-9_]/g, '').slice(0, 24);
  return n || 'sonstiges';
}

export function neueNutzung() {
  return { an: true, summen: {}, meilensteine: [], sitzungen: [], puffer: [] };
}

const zahl = (x) => { const n = Number(x); return Number.isFinite(n) && n > 0 ? Math.min(n, GRENZEN.betrag) : 0; };
const istObjekt = (w) => !!w && typeof w === 'object' && !Array.isArray(w);

// Alte Spielstände/Geräte ohne Eintrag: Standard AN, leer. Kaputtes wird verworfen.
export function nutzungPruefen(roh) {
  const n = neueNutzung();
  if (!istObjekt(roh)) return n;
  n.an = roh.an !== false;
  if (!n.an) return n;
  if (istObjekt(roh.summen)) {
    for (const [k, w] of Object.entries(roh.summen)) {
      const [wae, q, r] = k.split('|');
      if (!WAEHRUNGEN.includes(wae) || !NAME.test(q) || !['1', '-1'].includes(r) || !Array.isArray(w)) continue;
      if (Object.keys(n.summen).length >= GRENZEN.summen) break;
      n.summen[k] = [zahl(w[0]), Math.floor(zahl(w[1]))];
    }
  }
  if (Array.isArray(roh.meilensteine)) n.meilensteine = roh.meilensteine.filter(istObjekt).slice(-GRENZEN.meilensteine);
  if (Array.isArray(roh.sitzungen)) n.sitzungen = roh.sitzungen.map(zahl).filter((s) => s > 0).slice(-GRENZEN.sitzungen);
  if (Array.isArray(roh.puffer)) n.puffer = roh.puffer.filter(istObjekt).slice(-GRENZEN.puffer);
  return n;
}

export function nutzungLaden(speicher = lokal()) {
  try { return nutzungPruefen(JSON.parse(speicher?.getItem(SCHLUESSEL) || 'null')); } catch { return neueNutzung(); }
}

// Nur die dauerhaften Teile (bezug/gebaut/tiefe sind nur im Speicher)
export function nutzungSpeichern(n, speicher = lokal()) {
  const { an, summen, meilensteine, sitzungen, puffer } = n;
  try { speicher?.setItem(SCHLUESSEL, JSON.stringify(an ? { an, summen, meilensteine, sitzungen, puffer } : { an })); } catch { /* egal */ }
}

// Aktueller Stand der Währungen. Karten = gesammelte Karten + freigeschaltete Ministry-Karten + Charaktere.
function nutzungStand(zustand) {
  const d = zustand.dauerhaft;
  let karten = 0;
  for (const k of Object.values(d.karten || {})) karten += (k?.anzahl || 0) + (k?.frei ? 1 : 0);
  for (const m of Object.values(d.mitarbeiter || {})) karten += (m?.anzahl || 0) + 1;
  const plaetze = zustand.lauf.plaetze || [];
  return {
    spenden: zustand.lauf.spenden || 0,
    segen: d.segen || 0,
    karten,
    prestige: d.prestige || 0, // ab 0.33.0: nur ein wirklich ausgeführter Prestige zählt als Meilenstein
    gebaut: plaetze.filter((id) => (zustand.lauf.ministries[id]?.stufe || 0) > 0),
  };
}

// Bezugspunkt setzen (Start bzw. nach dem Einschalten)
export function nutzungBeginnen(n, zustand) { n.bezug = nutzungStand(zustand); n.tiefe = 0; }

// Betrag direkt buchen (+ = Quelle, − = Senke). Der Bezug wird mitgeschoben, damit der nächste Abgleich nicht doppelt zählt.
export function nutzungBuchen(n, waehrung, quelle, betrag) {
  const ok = summieren(n, waehrung, quelle, betrag);
  if (ok && n.bezug) n.bezug[waehrung] += Number(betrag);
  return ok;
}

function summieren(n, waehrung, quelle, betrag) {
  const b = Number(betrag);
  if (!n.an || !WAEHRUNGEN.includes(waehrung) || !NAME.test(quelle) || !Number.isFinite(b) || b === 0) return false;
  const k = `${waehrung}|${quelle}|${b > 0 ? 1 : -1}`;
  if (!n.summen[k]) {
    if (Object.keys(n.summen).length >= GRENZEN.summen) return false;
    n.summen[k] = [0, 0];
  }
  n.summen[k][0] = Math.min(n.summen[k][0] + Math.abs(b), GRENZEN.betrag);
  n.summen[k][1] += 1;
  return true;
}

function meilenstein(n, m) {
  n.meilensteine.push(m);
  if (n.meilensteine.length > GRENZEN.meilensteine) n.meilensteine.shift();
}

// Unterschied zum Bezug buchen. quelle = null: was ohne Aktion passiert ist (Spenden = einkommen, sonst sonstiges).
export function nutzungAbgleichen(n, zustand, quelle = null, jetztMs = Date.now()) {
  const jetzt = nutzungStand(zustand);
  const vorher = n.bezug;
  n.bezug = jetzt;
  if (!n.an || !vorher) return;
  for (const w of WAEHRUNGEN) {
    const diff = jetzt[w] - vorher[w];
    if (!Number.isFinite(diff) || diff === 0) continue;
    if (quelle === 'prestige' && w === 'spenden' && diff < 0) continue; // Neustart des Laufs ist keine Senke
    summieren(n, w, quelle || (w === 'spenden' ? 'einkommen' : 'sonstiges'), diff);
  }
  const z = zustand.dauerhaft.zeiten || {};
  if (quelle === 'prestige') {
    // ab 0.33.0 (Fehler aus den Live-Daten): Die Aktion „prestige“ (Animation starten) und „prestigeAusfuehren“ laufen beide
    // unter der Quelle „prestige“ – gezählt wird nur, wenn die Prestige-Zahl wirklich gestiegen ist (vorher doppelt).
    if (!(jetzt.prestige > vorher.prestige)) return;
    // Zeiten gehen schon an idlechurch_prestige_zeiten (0.23.0) – hier nur, was fehlt: Segen, Karten, gebaute Plätze
    meilenstein(n, { art: 'prestige', ziel: '', platz: vorher.gebaut.length, aktiv: 0, echt: 0,
      segen: Math.max(0, jetzt.segen - vorher.segen), karten: Math.max(0, jetzt.karten - vorher.karten) });
    return;
  }
  if (!z.voll || !z.start) return; // Lauf von vor 0.23.0: Zeit seit Laufbeginn unbekannt
  const plaetze = zustand.lauf.plaetze || [];
  for (const id of jetzt.gebaut) {
    if (vorher.gebaut.includes(id)) continue;
    meilenstein(n, { art: 'bau', ziel: String(id).toLowerCase().replace(/[^a-z0-9_-]/g, '').slice(0, 24), platz: plaetze.indexOf(id) + 1,
      aktiv: Math.round((z.aktiv || 0) / 10) * 10, echt: Math.round(Math.max(0, jetztMs - z.start) / 60000) * 60, segen: 0, karten: 0 });
  }
}

// Aktion messen: vorher Unbezahltes abgleichen, danach den Unterschied unter „quelle“ buchen. Verschachtelt nur außen.
export function nutzungMessen(n, zustand, quelle, fn, jetztMs = Date.now()) {
  if (!n.bezug || n.tiefe > 0) return fn();
  n.tiefe = 1;
  try {
    // ab 0.54.0: die Messung darf die Aktion selbst nie verhindern oder ihr Ergebnis verfälschen
    try { nutzungAbgleichen(n, zustand, null, jetztMs); } catch { /* nur Messung */ }
    return fn();
  } finally {
    n.tiefe = 0;
    try { nutzungAbgleichen(n, zustand, quelle, jetztMs); } catch { /* nur Messung */ }
  }
}

// Sitzungsdauer in Sekunden (auf 10 s gerundet, höchstens 1 Tag)
export function nutzungSitzung(n, sek) {
  const s = Math.min(Math.round(zahl(sek) / 10) * 10, GRENZEN.sitzungMaxSek);
  if (!n.an || s <= 0) return;
  n.sitzungen.push(s);
  if (n.sitzungen.length > GRENZEN.sitzungen) n.sitzungen.shift();
}

export function stufeFuer(prestige) {
  const p = Math.max(0, Math.floor(Number(prestige) || 0));
  return STUFEN.filter((s) => s <= p).pop();
}

// Gesammeltes in ein Paket packen und in den Puffer legen (Version, grobe Stufe). Ergebnis: Paket oder null.
export function nutzungPaket(n, version, prestige) {
  if (!n.an || !version) return null;
  const summen = Object.entries(n.summen).map(([k, [b, a]]) => {
    const [w, q, r] = k.split('|');
    return { w, q, r: Number(r), b, a };
  }).filter((s) => s.b > 0 && s.a > 0);
  if (!summen.length && !n.meilensteine.length && !n.sitzungen.length) return null;
  const paket = { p_version: String(version), p_stufe: stufeFuer(prestige), p_summen: summen, p_meilensteine: n.meilensteine, p_sitzungen: n.sitzungen };
  n.summen = {}; n.meilensteine = []; n.sitzungen = [];
  n.puffer.push(paket);
  if (n.puffer.length > GRENZEN.puffer) n.puffer.shift(); // ältestes fällt weg
  return paket;
}

// Antwort des Servers: Paket weg (gesendet oder ungültig) oder behalten (zu oft / Netz)?
export function nutzungErledigt(antwort) { return !!antwort && (antwort.ok === true || (antwort.fehler && antwort.fehler !== 'zu_oft')); }

export function nutzungUmschalten(n, zustand, an) {
  n.an = an;
  n.summen = {}; n.meilensteine = []; n.sitzungen = []; n.puffer = [];
  nutzungBeginnen(n, zustand);
}
