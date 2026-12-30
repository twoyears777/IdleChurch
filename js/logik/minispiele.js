// LOGIK: Minispiele der 48-h-Events ab 1.33.0 (Wunsch Lukas 30.12.2026: drei neue Events nach dem Arche-/Babel-System mit je
// eigenen Minispielen): „Schleuder“ und „Schafe treiben“ (David gegen Goliath), „Brot brechen“ und „Alle satt!“ (Speisung der
// 5000), „Ladung über Bord!“ und „Tauch ab!“ (Jona); ab 1.34.0 (Wunsch Lukas 30.12.2026: drei weitere Events) „Träume deuten“ und
// „Kornkammer“ (Josef), „Krüge füllen“ und „Tanz mit!“ (Kana), „Teil das Meer!“ und „Folge der Wolke“ (Rotes Meer). Alle zählen gleich: Jeder Treffer (Krug, Schaf im Pferch, Brot
// gebrochen, Gruppe satt, Kiste über Bord, Fisch geschnappt) zählt für die Quest (q.stand, bleibt zwischen den Runden) und bringt
// sofort Event-Währung: Grundbetrag × Combo-Faktor (wie „Fang die Ziegel“, js/logik/ziegelfangen.js). Patzer kosten ein Leben
// und die Combo. Werte je Event unter event[art] (js/inhalte/events/*-2027.js). Längen in Anteilen der Spielfläche (0 … 1).
// Kein HTML, keine Texte, keine Farben.
import { minutenBetrag, sterneGutschreiben } from './eventlauf.js';
import { questArt, questPause } from './archequests.js';

export const MINISPIEL_ARTEN = ['schleuder', 'schafe', 'brot', 'satt', 'ladung', 'tauchen', 'traum', 'korn', 'kruege', 'tanz', 'meer', 'wolke'];
const grenzen = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));

// Combo-Faktor: so viele Stufen aus werte.stufen, wie die Combo (Treffer in Folge ohne Patzer) erreicht hat
export function komboFaktor(werte, kombo) {
  return Math.max(1, werte.stufen.filter((s) => kombo >= s).length);
}

// Schwierigkeit nach Treffern dieser Runde: jedes Paar [Start, voll] aus werte.tempo wird bis werte.vollNach gleichmäßig
// vom Start- zum Endwert geschoben. Rückgabe { name: Wert }.
export function spielTempo(werte, n) {
  const k = grenzen(n / Math.max(1, werte.vollNach)), out = {};
  for (const [name, [a, b]] of Object.entries(werte.tempo)) out[name] = a + (b - a) * k;
  return out;
}

// Ein Treffer: kombo = Combo nach diesem Treffer. Rückgabe { sterne, faktor, fertig } oder null (Quest ruht, fehlt oder ist voll)
export function minispielTreffer(stand, event, ministries, art, kombo, jetzt = Date.now()) {
  const q = questArt(stand, art), W = event[art];
  if (!q || !W || questPause(q, jetzt) || q.stand >= q.ziel) return null;
  q.stand = Math.min(q.ziel, q.stand + 1);
  const faktor = komboFaktor(W, kombo);
  const sterne = sterneGutschreiben(stand, minutenBetrag(stand, ministries, W.minuten * faktor, W.min * faktor));
  return { sterne, faktor, fertig: q.stand >= q.ziel };
}

// ---------- Geometrie (für mehrere Spiele) ----------
// Trifft die Strecke a→b einen Kreis (Mitte m, Radius r)? Für Wischen (Brot brechen) und schnelle Steine (Schleuder).
export function streckeTrifftKreis(a, b, m, r) {
  const dx = b.x - a.x, dy = b.y - a.y, l = dx * dx + dy * dy;
  const t = l ? grenzen(((m.x - a.x) * dx + (m.y - a.y) * dy) / l) : 0;
  const x = a.x + t * dx - m.x, y = a.y + t * dy - m.y;
  return x * x + y * y <= r * r;
}
// Überlappen zwei Rechtecke { x, y, b, h } (x/y = Mitte)?
export const rechteckeUeberlappen = (a, b) => Math.abs(a.x - b.x) * 2 < a.b + b.b && Math.abs(a.y - b.y) * 2 < a.h + b.h;

// ---------- Schleuder (David) ----------
// Zug am Band (Finger von der Hand weg nach unten gezogen) → Abwurf nach oben. zug in px, laenge = voller Zug in px.
// Rückgabe { vx, vy } in px/s oder null (zu kurz gezogen oder nicht nach unten).
export function schleuderWurf(zugX, zugY, laenge, tempo, mindest = 0.15) {
  const l = Math.hypot(zugX, zugY);
  if (zugY <= 0 || l < laenge * mindest) return null;
  const k = Math.min(1, l / laenge) * tempo / l;
  return { vx: -zugX * k, vy: -zugY * k };
}
// Ort des Steins nach t Sekunden (Schwere g in px/s²)
export const flugOrt = (x, y, v, g, t) => ({ x: x + v.vx * t, y: y + v.vy * t + 0.5 * g * t * t });

// ---------- Schafe treiben (David) ----------
// Flucht vor dem Hirten: Schubs weg vom Finger, je näher, desto stärker (0 ab radius). Rückgabe { x, y } (Anteil 0 … 1 je Achse).
export function flucht(dx, dy, radius) {
  const d = Math.hypot(dx, dy);
  if (d >= radius || d < 1e-6) return { x: 0, y: 0 };
  const k = 1 - d / radius;
  return { x: (dx / d) * k, y: (dy / d) * k };
}
// Ist ein Schaf (Mitte x/y) im Tor des Pferchs? tor = { x, y, b, h } (Mitte, Breite, Höhe)
export const imTor = (x, y, tor) => Math.abs(x - tor.x) <= tor.b / 2 && Math.abs(y - tor.y) <= tor.h / 2;

// ---------- Brot brechen (Speisung) ----------
// Teil eines Brots: generation 0 = ganz, 1 = Hälfte, 2 = Viertel (bricht nicht mehr). Brechen gibt zwei Teile mit halber Breite.
export const brichtNoch = (teil, maxGen) => teil.gen < maxGen;
export function brechen(teil) {
  const mitte = (teil.von + teil.bis) / 2;
  return [{ ...teil, gen: teil.gen + 1, von: teil.von, bis: mitte, seite: -1 }, { ...teil, gen: teil.gen + 1, von: mitte, bis: teil.bis, seite: 1 }];
}

// ---------- Ladung über Bord (Jona) ----------
// Eine Kiste rutscht auf dem schiefen Deck: x = Ort (−1 … 1, Reling an beiden Enden), v = Tempo, neigung in Bogenmaß.
// Rückgabe { x, v } nach dt Sekunden; an der Reling bleibt sie stehen.
export function rutschen(x, v, neigung, dt, werte) {
  let nv = (v + Math.sin(neigung) * werte.rutschen * dt) * Math.max(0, 1 - werte.reibung * dt);
  let nx = x + nv * dt;
  if (Math.abs(nx) > 1) { nx = Math.sign(nx); nv = 0; }
  return { x: nx, v: nv };
}
// Kippt das Schiff? Zu viele Teile auf einmal an Deck.
export const ueberladen = (anzahl, werte) => anzahl > werte.maxAnDeck;

// ---------- Tauch ab! (Jona) ----------
// Halten = abtauchen, loslassen = steigen. y in Anteilen der Wasserhöhe (0 = Oberfläche, 1 = Grund). Rückgabe { y, v }.
export function tauchen(y, v, halten, dt, werte) {
  let nv = (v + (halten ? werte.abtauchen : -werte.auftrieb) * dt) * Math.max(0, 1 - werte.bremsen * dt);
  let ny = y + nv * dt;
  if (ny < 0) { ny = 0; nv = Math.max(0, nv); }
  if (ny > 1) { ny = 1; nv = Math.min(0, nv); }
  return { y: ny, v: nv };
}

// ---------- Für mehrere Spiele (ab 1.34.0) ----------
// Weicher Nachlauf: x läuft mit k je s auf ziel zu (ohne über das Ziel zu schießen)
export const naehern = (x, ziel, k, dt) => x + (ziel - x) * Math.min(1, k * dt);
// Wischen waagrecht: −1 = nach links, 1 = nach rechts, 0 = zu kurz oder eher senkrecht. mindest in px
export function wischRichtung(dx, dy, mindest) {
  if (Math.abs(dx) < mindest || Math.abs(dx) < Math.abs(dy) * 1.2) return 0;
  return Math.sign(dx);
}

// ---------- Träume deuten (Josef) ----------
// Neuer Traum: laenge Bilder aus anzahl verschiedenen, nie zweimal dasselbe hintereinander. zufall() wie Math.random
export function traumFolge(laenge, anzahl, zufall = Math.random) {
  const folge = [];
  while (folge.length < laenge) {
    const i = Math.floor(zufall() * anzahl) % anzahl;
    if (anzahl > 1 && i === folge[folge.length - 1]) continue;
    folge.push(i);
  }
  return folge;
}
// Ein Tipp beim Nachtippen: pos = wievieltes Bild. Rückgabe { ok, fertig } (fertig = ganzer Traum richtig nachgetippt)
export const traumTipp = (folge, pos, wahl) => ({ ok: folge[pos] === wahl, fertig: folge[pos] === wahl && pos === folge.length - 1 });

// ---------- Kornkammer (Josef) ----------
// Wohin gehört ein Ding? voll/sack = links in den Speicher, duerr/maus = rechts zur mageren Kuh
export const kornSeite = (art) => (art === 'voll' || art === 'sack' ? -1 : 1);

// ---------- Krüge füllen (Kana) ----------
// Gießen: stand (Anteil Krug, 1 = Rand) steigt beim Halten immer schneller. gehalten = Sekunden seit dem Drücken
export const giessen = (stand, gehalten, dt, fuellen, werte) => stand + (fuellen + werte.beschleunigen * gehalten) * dt;
// Wertung nach dem Loslassen: band = { mitte, breite } (Anteile Krug). 'ueber' (übergelaufen), 'wenig' (unter der Linie),
// 'viel' (über der Linie, aber nicht übergelaufen), sonst 'perfekt' | 'gut' | 'knapp' nach Abstand zur Mitte der Linie
export function krugWertung(stand, band, werte) {
  if (stand > 1) return 'ueber';
  const d = stand - band.mitte, halb = band.breite / 2;
  if (d < -halb) return 'wenig';
  if (d > halb) return 'viel';
  if (Math.abs(d) <= halb * werte.perfekt) return 'perfekt';
  return Math.abs(d) <= halb * 0.65 ? 'gut' : 'knapp';
}
// So viele Treffer bringt eine Wertung (Perfekt doppelt)
export const krugTreffer = (wertung) => ({ perfekt: 2, gut: 1, knapp: 1 }[wertung] || 0);

// ---------- Tanz mit! (Kana) ----------
// Tippen auf eine Bahn: abstand = Sekunden zwischen Tippen und Ankunft des Instruments auf der Linie (± egal).
// Rückgabe 'perfekt' | 'gut' | null (zu weit weg)
export function tanzWertung(abstand, werte) {
  const d = Math.abs(abstand);
  if (d <= werte.perfekt) return 'perfekt';
  if (d <= werte.gut) return 'gut';
  return abstand < 0 && werte.frueh && -abstand <= werte.frueh ? 'frueh' : null; // ab 1.34.0: knapp zu früh = Note verbraucht
}

// ---------- Teil das Meer! (Rotes Meer) ----------
// Drückt ein Wisch die Welle zurück? seite = Wand, aus der sie kommt (−1 links, 1 rechts), richtung aus wischRichtung
export const welleZurueck = (seite, richtung) => richtung !== 0 && richtung === seite;
