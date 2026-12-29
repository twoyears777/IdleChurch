// LOGIK: Quest „Bau den Turm höher“ im Event Turmbau zu Babel (ab 1.31.0, Wunsch Lukas 29.12.2026: neues Event nach dem
// Arche-System mit Minispielen als Quests). Eine Etage pendelt über dem Turm, Tippen setzt sie ab, der Überhang fällt herunter.
// Längen in Anteilen der Spielbreite (0 … 1), x = linke Kante. Werte: event.stapeln in js/inhalte/events/babel-2026.js.
// Ziegel gibt es nur für Etagen, die höher sind als der bisher beste Turm dieser Quest-Runde (q.stand) – so lässt sich
// nichts durch Neuanfangen sammeln. Kein HTML, keine Texte, keine Farben.
import { minutenBetrag, sterneGutschreiben } from './eventlauf.js';
import { questArt, questPause } from './archequests.js';

// Etage absetzen. Rückgabe null = ganz daneben, sonst { x, b, perfekt, ab } (ab = abgeschnittenes Stück oder null)
export function etageSetzen(unten, oben, toleranz = 0) {
  const l = Math.max(unten.x, oben.x), r = Math.min(unten.x + unten.b, oben.x + oben.b);
  if (!(r - l > 1e-6)) return null;
  if (Math.abs(oben.x - unten.x) <= toleranz) return { x: unten.x, b: unten.b, perfekt: true, ab: null };
  const ab = oben.x < unten.x ? { x: oben.x, b: unten.x - oben.x } : { x: r, b: oben.x + oben.b - r };
  return { x: l, b: r - l, perfekt: false, ab: ab.b > 1e-6 ? ab : null };
}

// Pendeln: Lage der schwebenden Etage nach t Sekunden (hin und her zwischen den Rändern, Start links oder rechts)
export function pendelX(t, b, tempo, vonRechts = false, rand = 0.2) {
  const weg = Math.max(1e-6, 1 - b + 2 * rand * b); // von x = −rand·b bis 1 − (1 − rand)·b: so weit ragt die Etage über den Rand
  const s = (t * tempo) % (2 * weg);
  const p = s <= weg ? s : 2 * weg - s;
  return vonRechts ? 1 - b * (1 - rand) - p : -b * rand + p;
}

// Tempo der n-ten Etage (1 = erste über dem Sockel): wird bis zum Ziel gleichmäßig schneller
export function etagenTempo(event, n, ziel) {
  const [a, e] = event.stapeln.tempo;
  return a + (e - a) * Math.min(1, Math.max(0, (n - 1) / Math.max(1, ziel - 1)));
}

// Etage geschafft: hoehe = Etagen über dem Sockel, kette = Perfekt-Treffer in Folge (0 = nicht perfekt).
// Rückgabe { sterne, fertig } oder null (Quest ruht, fehlt oder diese Höhe gab es in dieser Runde schon)
export function etageGeschafft(stand, event, ministries, hoehe, kette, jetzt = Date.now()) {
  const q = questArt(stand, 'stapeln'), T = event.stapeln;
  if (!q || !T || questPause(q, jetzt) || q.stand >= q.ziel || !(hoehe > q.stand)) return null;
  q.stand = Math.min(q.ziel, Math.floor(hoehe));
  const i = Math.min(Math.max(0, kette), T.minuten.length - 1);
  const sterne = sterneGutschreiben(stand, minutenBetrag(stand, ministries, T.minuten[i], T.min[i]));
  return { sterne, fertig: q.stand >= q.ziel };
}
