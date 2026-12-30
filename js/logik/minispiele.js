// LOGIK: Minispiele der 48-h-Events ab 1.33.0 (Wunsch Lukas 30.12.2026: drei neue Events nach dem Arche-/Babel-System mit je
// eigenen Minispielen): „Schleuder“ und „Schafe treiben“ (David gegen Goliath), „Brot brechen“ und „Alle satt!“ (Speisung der
// 5000), „Ladung über Bord!“ und „Tauch ab!“ (Jona). Alle sechs zählen gleich: Jeder Treffer (Krug, Schaf im Pferch, Brot
// gebrochen, Gruppe satt, Kiste über Bord, Fisch geschnappt) zählt für die Quest (q.stand, bleibt zwischen den Runden) und bringt
// sofort Event-Währung: Grundbetrag × Combo-Faktor (wie „Fang die Ziegel“, js/logik/ziegelfangen.js). Patzer kosten ein Leben
// und die Combo. Werte je Event unter event[art] (js/inhalte/events/*-2027.js). Längen in Anteilen der Spielfläche (0 … 1).
// Kein HTML, keine Texte, keine Farben.
import { minutenBetrag, sterneGutschreiben } from './eventlauf.js';
import { questArt, questPause } from './archequests.js';

export const MINISPIEL_ARTEN = ['schleuder', 'schafe', 'brot', 'satt', 'ladung', 'tauchen'];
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
