// LOGIK: Sprechende Charaktere (ab 0.73.0, Wunsch Lukas 09.12.2026). Reines Rechnen, kein DOM, keine Texte.
// g = Gesprächs-Zustand { ereignisse: [text], paket: { <anlass>: [{ von, text }] } | null, paketZeit, letzteBlase,
//     letzterMoment, naechste: { <anlass>: index }, gesagt: [{ von, text }] (ab 0.98.0: zuletzt gezeigte Blasen) } – liegt nur auf dem Gerät (js/system/gespraech.js).
// Ablauf: main.js meldet Anlässe → darfBlase entscheidet → Spruch aus dem Paket (KI) oder Ersatz → Sprecher wählen.
import { GESPRAECH, PAKET_ANLAESSE } from '../inhalte/gespraech.js';
import { REGELN } from '../inhalte/regeln.js';
import { MINISTRIES } from '../inhalte/ministries/index.js';
import { charakterFuer } from '../inhalte/mitarbeiter/index.js';

export function gespraechNeu() {
  return { ereignisse: [], paket: null, paketZeit: 0, letzteBlase: 0, letzterMoment: 0, naechste: {}, gesagt: [] };
}

// gelesenen Zustand prüfen (kaputt/alt → neu)
export function gespraechErgaenzen(roh) {
  const g = gespraechNeu();
  if (!roh || typeof roh !== 'object') return g;
  if (Array.isArray(roh.ereignisse)) g.ereignisse = roh.ereignisse.filter((e) => typeof e === 'string').slice(-GESPRAECH.maxEreignisse);
  if (roh.paket && typeof roh.paket === 'object') g.paket = roh.paket;
  for (const k of ['paketZeit', 'letzteBlase', 'letzterMoment']) if (Number.isFinite(roh[k])) g[k] = roh[k];
  if (roh.naechste && typeof roh.naechste === 'object') g.naechste = { ...roh.naechste };
  if (Array.isArray(roh.gesagt)) {
    g.gesagt = roh.gesagt.filter((z) => z && typeof z.von === 'string' && typeof z.text === 'string').slice(-GESPRAECH.maxGesagt);
  }
  return g;
}

export function ereignisMerken(g, text) {
  if (!text) return;
  g.ereignisse.push(String(text));
  if (g.ereignisse.length > GESPRAECH.maxEreignisse) g.ereignisse.splice(0, g.ereignisse.length - GESPRAECH.maxEreignisse);
}

// gezeigte Blase merken (ab 0.98.0): geht an die KI, damit sie nichts wiederholt und Gespräche aufgreifen kann
export function gesagtMerken(g, von, text) {
  if (!von || !text) return;
  g.gesagt.push({ von: String(von), text: String(text) });
  if (g.gesagt.length > GESPRAECH.maxGesagt) g.gesagt.splice(0, g.gesagt.length - GESPRAECH.maxGesagt);
}

// klein = Anlass aus dem Paket (höchstens alle abstandSek), moment = großer Moment (Vorrang, nur momentAbstandSek)
export function darfBlase(g, art, jetzt) {
  const seit = (jetzt - g.letzteBlase) / 1000;
  return art === 'moment' ? seit >= GESPRAECH.momentAbstandSek : seit >= GESPRAECH.abstandSek;
}

export function blaseGezeigt(g, art, jetzt) {
  g.letzteBlase = jetzt;
  if (art === 'moment') g.letzterMoment = jetzt;
}

export function paketGueltig(g, jetzt) {
  return !!g.paket && jetzt - g.paketZeit < GESPRAECH.paketStunden * 3600 * 1000;
}

export function paketSetzen(g, sprueche, jetzt) {
  const paket = {};
  for (const k of PAKET_ANLAESSE) {
    const liste = Array.isArray(sprueche?.[k]) ? sprueche[k].filter((z) => z && typeof z.von === 'string' && typeof z.text === 'string') : [];
    if (liste.length) paket[k] = liste;
  }
  g.paket = paket;
  g.paketZeit = jetzt;
  g.naechste = {};
}

// Platzhalter {ministry} {stufe} {karte} {level} ersetzen; fehlt ein Wert, ist der Spruch nicht brauchbar (null)
export function ersetzen(text, werte = {}) {
  let fehlt = false;
  const aus = String(text).replace(/\{(\w+)\}/g, (_, k) => {
    if (werte[k] === undefined || werte[k] === null || werte[k] === '') { fehlt = true; return ''; }
    return String(werte[k]);
  });
  return fehlt ? null : aus;
}

// nächster Spruch eines Anlasses aus dem Paket (der Reihe nach, damit sich nichts sofort wiederholt)
// sichtbar (optional): Sätze von Figuren, die gerade zu sehen sind, gehen vor
export function spruchAusPaket(g, anlass, werte, sichtbar = null) {
  const liste = g.paket?.[anlass];
  if (!liste?.length) return null;
  const reihe = liste.map((_, i) => ((g.naechste[anlass] || 0) + i) % liste.length);
  const zuerst = sichtbar ? [...reihe.filter((nr) => sichtbar.includes(liste[nr].von)), ...reihe.filter((nr) => !sichtbar.includes(liste[nr].von))] : reihe;
  for (const nr of zuerst) {
    const text = ersetzen(liste[nr].text, werte);
    if (text) { g.naechste[anlass] = nr + 1; return { von: liste[nr].von, text }; }
  }
  return null;
}

// Ersatz-Spruch (Liste aus texte.js), Sprecher offen (von = null)
export function ersatzSpruch(liste, werte, zufall = Math.random) {
  const brauchbar = (liste || []).map((t) => ersetzen(t, werte)).filter(Boolean);
  if (!brauchbar.length) return null;
  return { von: null, text: brauchbar[Math.floor(zufall() * brauchbar.length) % brauchbar.length] };
}

// Sprecher: ein KI-Satz gehört fest zu seiner Figur (nicht zu sehen → null, nie eine andere Figur);
// ohne festen Sprecher (Ersatz-Spruch) ein zufälliger sichtbarer (ohne den ausgeschlossenen)
export function sprecherWaehlen(von, sichtbar, zufall = Math.random, ohne = null) {
  if (von) return sichtbar.includes(von) && von !== ohne ? von : null;
  const auswahl = sichtbar.filter((id) => id !== ohne);
  if (!auswahl.length) return sichtbar.length ? sichtbar[0] : null;
  return auswahl[Math.floor(zufall() * auswahl.length) % auswahl.length];
}

// Ministry mit viel weniger Stufen als das höchste (nur gebaute) → { id, stufe } | null
export function vernachlaessigtesMinistry(stufen) {
  const gebaut = stufen.filter((m) => m.stufe > 0);
  if (gebaut.length < 2) return null;
  const hoechste = Math.max(...gebaut.map((m) => m.stufe));
  if (hoechste < GESPRAECH.vernachlaessigtAbStufe) return null;
  const tief = gebaut.filter((m) => m.stufe < hoechste * GESPRAECH.vernachlaessigtAnteil).sort((a, b) => a.stufe - b.stufe);
  return tief[0] || null;
}

// kurz vor Prestige: letztes Ministry gebaut und höchstens prestigeNahStufen Stufen vor der Prestige-Stufe
export function prestigeNah(stufeLetzter) {
  const fehlt = REGELN.prestigeAbStufe - stufeLetzter;
  return stufeLetzter > 0 && fehlt > 0 && fehlt <= GESPRAECH.prestigeNahStufen;
}

// Karte ist „groß“ genug für einen Moment (Seltenheit ab momentAbSeltenheit)
export function seltenGenug(seltenheit) {
  const liste = REGELN.seltenheiten;
  return liste.indexOf(seltenheit || 'gewoehnlich') >= liste.indexOf(GESPRAECH.momentAbSeltenheit);
}

// seltenste Karte einer Truhe, wenn sie für einen Moment reicht → { name, seltenheit } | null
export function besteKarte(karten) {
  let beste = null, rang = -1;
  for (const k of karten || []) {
    const x = k?.art === 'ministry' ? MINISTRIES.find((m) => m.id === k.id) : k?.art === 'charakter' ? charakterFuer(k.id) : null;
    if (!x) continue;
    const s = x.seltenheit || 'gewoehnlich';
    const r = REGELN.seltenheiten.indexOf(s);
    if (r > rang && seltenGenug(s)) { beste = { name: x.name, seltenheit: s }; rang = r; }
  }
  return beste;
}

// Anfrage an den Server (ohne Token): figuren = [{ id, name, rolle }]
export function anfrageDaten(g, art, figuren, stand, anlass = '') {
  return {
    art,
    charaktere: figuren.slice(0, GESPRAECH.maxFiguren),
    stand,
    ereignisse: g.ereignisse.slice(-GESPRAECH.maxEreignisse),
    gesagt: g.gesagt.slice(-GESPRAECH.maxGesagt),
    ...(art === 'moment' ? { anlass } : {}),
  };
}
