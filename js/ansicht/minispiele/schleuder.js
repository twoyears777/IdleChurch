// ANSICHT: Minispiel „Schleuder“ (Event David gegen Goliath, ab 1.33.0, Wunsch Lukas 30.12.2026). David steht unten, man zieht die
// Schleuder mit dem Finger nach unten und lässt los: Der Stein fliegt im Bogen auf den Hang. Jeder getroffene Krug zählt, goldene
// zählen doppelt. Man hat 5 glatte Steine (wie David): Jeder Fehlwurf kostet einen. Ist die Quest geschafft, fällt Goliath.
// Rahmen: js/ansicht/minispiel.js, Regeln: js/logik/minispiele.js, Farben/Maße: design/minispiele.js (SCHLEUDER),
// Werte: event.schleuder, Texte: eventTexte(event).schleuder.
import { SCHLEUDER as D } from '../../../design/minispiele.js';
import { spielTempo, schleuderWurf, flugOrt, streckeTrifftKreis } from '../../logik/minispiele.js';
import { minispielOeffnen, bildUnten, bildMitte, zwischen } from '../minispiel.js';

const TAU = Math.PI * 2;

function bauen(r) {
  const W = r.W, T = r.T;
  let ziele, stein, zug, beutel, naechstesAb, goliathKippt;
  const davidH = () => (r.B.david ? D.davidB * r.br * r.B.david.height / r.B.david.width : D.davidB * r.br * 1.2);
  const fuss = () => ({ x: D.davidX * r.br, y: r.ho * (1 - D.davidUnten) });
  const hand = () => { const f = fuss(), b = D.davidB * r.br; return { x: f.x - b / 2 + D.hand[0] * b, y: f.y - davidH() + D.hand[1] * davidH() }; };
  const ruhe = () => { const h = hand(); return { x: h.x + Math.sin(r.uhr * 2.4) * 4, y: h.y + 34 }; };
  const steinR = () => D.steinB * r.br / 2;
  const zielR = (z) => D.krugB * r.br * z.gross / 2 * D.trefferRand + steinR();
  const band = () => ({ oben: Math.max(r.kopfUnten + 60, r.ho * D.zielOben), unten: r.ho * D.zielUnten });

  function neu() {
    ziele = []; stein = null; zug = null; beutel = ruhe(); naechstesAb = r.uhr + 0.6; goliathKippt = 0;
  }
  // Neuer Krug an einer freien Stelle des Hangs
  function zielSetzen(tempo) {
    const b = band(), abstand = D.krugB * r.br * 1.4;
    for (let versuch = 0; versuch < 12; versuch++) {
      const x = r.br * zwischen([0.12, 0.88]), y = zwischen([b.oben, b.unten]);
      if (ziele.some((z) => Math.hypot(z.x0 - x, z.y - y) < abstand)) continue;
      const bewegt = Math.random() < tempo.bewegt;
      ziele.push({ x0: x, x, y, gold: Math.random() < tempo.gold, ab: r.uhr, bis: r.uhr + tempo.bleiben, gross: 1, weg: 0,
        hub: bewegt ? r.br * zwischen([0.08, 0.16]) : 0, tempo: zwischen([1.1, 1.9]) * (Math.random() < 0.5 ? -1 : 1), phase: Math.random() * TAU });
      return;
    }
  }
  function schritt(dt) {
    const tempo = spielTempo(W, r.lauf.treffer);
    if (r.zustand === 'spielt' && r.uhr >= naechstesAb && ziele.filter((z) => !z.weg).length < Math.round(tempo.anzahl)) {
      zielSetzen(tempo); naechstesAb = r.uhr + W.neuSek;
    }
    for (let i = ziele.length - 1; i >= 0; i--) {
      const z = ziele[i];
      if (z.hub) z.x = Math.min(r.br * 0.92, Math.max(r.br * 0.08, z.x0 + Math.sin(r.uhr * z.tempo + z.phase) * z.hub));
      const auf = Math.min(1, (r.uhr - z.ab) / 0.25);
      if (!z.weg && r.uhr > z.bis) z.weg = r.uhr;
      z.gross = z.weg ? Math.max(0, 1 - (r.uhr - z.weg) / 0.3) : auf < 1 ? 1.2 * auf - 0.2 * auf * auf : 1;
      if (z.weg && z.gross <= 0) ziele.splice(i, 1);
    }
    // Stein im Flug: trifft er einen Krug (auch zwischen zwei Bildern), fliegt er vorbei?
    if (stein) {
      stein.t += dt;
      const vorher = { x: stein.x, y: stein.y }, o = flugOrt(stein.x0, stein.y0, stein.v, W.schwere * r.ho, stein.t);
      stein.x = o.x; stein.y = o.y; stein.dreh += dt * 12;
      const z = ziele.find((k) => !k.weg && streckeTrifftKreis(vorher, o, k, zielR(k)));
      if (z) {
        z.weg = r.uhr; z.gross = 0.01;
        ziele.splice(ziele.indexOf(z), 1);
        const e = r.treffer(z.x, z.y, z.gold ? 2 : 1, z.gold ? D.splitterGold : D.splitterKrug);
        r.streuen(z.x, z.y, z.gold ? 22 : 16, z.gold ? D.splitterGold : D.splitterKrug, 1.3);
        if (z.gold && e) r.plopp(T.gold, z.x, z.y - 86, 'perfekt');
        stein = null; beutel = ruhe();
      } else if (stein.y > r.ho + 40 || stein.x < -60 || stein.x > r.br + 60 || (stein.v.vy + W.schwere * r.ho * stein.t > 0 && stein.y > band().unten + 40)) {
        const x = Math.min(r.br - 60, Math.max(60, stein.x)), y = Math.min(r.ho * 0.7, Math.max(r.ho * 0.3, stein.y));
        r.streuen(x, y, 6, D.staub, 0.6, 'rund');
        r.patzer(x, y, T.daneben, D.stein);
        stein = null; beutel = ruhe();
      }
    }
    if (!zug && !stein) { const z = ruhe(); beutel.x += (z.x - beutel.x) * Math.min(1, dt * 14); beutel.y += (z.y - beutel.y) * Math.min(1, dt * 14); }
  }

  // ---------- Finger: ziehen und loslassen ----------
  function finger(art, x, y) {
    if (r.zustand !== 'spielt') { zug = null; return; }
    const h = hand(), max = D.zugMax * r.br;
    if (art === 'ab') zug = { x0: x, y0: y };
    if (!zug) return;
    if (stein) { if (art === 'auf') zug = null; return; } // ab 1.34.0: Stein fliegt noch – Zug merken, der Beutel folgt danach
    // Der Beutel folgt dem Finger, aber höchstens zugMax von der Hand weg
    let dx = x - zug.x0, dy = y - zug.y0;
    const l = Math.hypot(dx, dy);
    if (l > max) { dx *= max / l; dy *= max / l; }
    beutel = { x: h.x + dx, y: h.y + 34 + dy };
    if (art !== 'auf') return;
    const v = schleuderWurf(beutel.x - h.x, beutel.y - h.y - 34, max, W.wurf * r.ho);
    zug = null;
    if (!v) return;
    stein = { x0: beutel.x, y0: beutel.y, x: beutel.x, y: beutel.y, v, t: 0, dreh: 0 };
    r.klang('tipp');
  }

  // ---------- Malen ----------
  function himmel(c) {
    const g = c.createLinearGradient(0, r.ho * 0.55, 0, 0), H = D.himmel;
    g.addColorStop(0, H[0]); g.addColorStop(0.5, H[1]); g.addColorStop(1, H[2]);
    c.fillStyle = g; c.fillRect(0, 0, r.br, r.ho);
    c.fillStyle = D.sonne; c.globalAlpha = 0.85; c.beginPath(); c.arc(r.br * 0.18, r.kopfUnten + 70, 34, 0, TAU); c.fill(); c.globalAlpha = 1;
    for (let i = 0; i < 3; i++) {
      const x = ((r.uhr * (8 + i * 3) + i * 260) % (r.br + 240)) - 120, y = r.kopfUnten + 40 + i * r.ho * 0.08;
      c.fillStyle = D.wolkeSchatten; c.beginPath(); c.ellipse(x + 4, y + 6, 50, 14, 0, 0, TAU); c.fill();
      c.fillStyle = D.wolke; c.beginPath(); c.ellipse(x, y, 46, 14, 0, 0, TAU); c.ellipse(x - 20, y - 7, 22, 14, 0, 0, TAU); c.ellipse(x + 16, y - 10, 26, 16, 0, 0, TAU); c.fill();
    }
  }
  function huegel(c, y, hoch, wellen, farbe, phase) {
    c.fillStyle = farbe; c.beginPath(); c.moveTo(0, r.ho);
    for (let x = 0; x <= r.br + 10; x += 12) c.lineTo(x, y - Math.sin(x / r.br * wellen + phase) * hoch - hoch);
    c.lineTo(r.br, r.ho); c.fill();
  }
  function goliath(c) {
    const b = r.B.goliath;
    if (!b) return;
    const x = D.goliathX * r.br, y = D.goliathY * r.ho, w = D.goliathB * r.br;
    const k = goliathKippt ? Math.min(1, (r.uhr - goliathKippt) / (D.kippenMs / 1000)) : 0;
    bildUnten(c, b, x, y, w, false, k * k * Math.PI / 2 * 0.92);
  }
  function krug(c, z) {
    const b = z.gold ? r.B.gold : r.B.krug, w = D.krugB * r.br * z.gross;
    c.fillStyle = D.schatten; c.beginPath(); c.ellipse(z.x, z.y + w * 0.62, w * 0.42, w * 0.12, 0, 0, TAU); c.fill();
    if (z.weg && !r.ruhig) c.globalAlpha = Math.max(0, z.gross);
    bildMitte(c, b, z.x, z.y, w, z.hub ? Math.sin(r.uhr * 6 + z.phase) * 0.06 : 0);
    c.globalAlpha = 1;
  }
  function bahn(c) { // Vorschau des Wurfs: die ersten Punkte des Bogens
    if (!zug || stein) return;
    const h = hand(), v = schleuderWurf(beutel.x - h.x, beutel.y - h.y - 34, D.zugMax * r.br, W.wurf * r.ho);
    if (!v) return;
    c.fillStyle = D.bahn;
    for (let i = 1; i <= D.bahnPunkte; i++) {
      const o = flugOrt(beutel.x, beutel.y, v, W.schwere * r.ho, i * D.bahnSek / D.bahnPunkte);
      c.globalAlpha = 1 - i / (D.bahnPunkte + 2); c.beginPath(); c.arc(o.x, o.y, 4.5 - i * 0.3, 0, TAU); c.fill();
    }
    c.globalAlpha = 1;
  }
  function david(c) {
    const f = fuss(), h = hand(), b = beutel;
    c.fillStyle = D.schatten; c.beginPath(); c.ellipse(f.x, f.y - 4, D.davidB * r.br * 0.36, 12, 0, 0, TAU); c.fill();
    bildUnten(c, r.B.david, f.x, f.y, D.davidB * r.br);
    // Schleuderband: zwei Schnüre von der Hand zum Beutel, im Beutel der nächste Stein
    c.strokeStyle = D.band; c.lineWidth = 3; c.lineCap = 'round';
    c.beginPath(); c.moveTo(h.x - 3, h.y); c.lineTo(b.x - 7, b.y); c.moveTo(h.x + 3, h.y); c.lineTo(b.x + 7, b.y); c.stroke();
    c.fillStyle = D.bandHell; c.strokeStyle = D.umriss; c.lineWidth = 2.5;
    c.beginPath(); c.ellipse(b.x, b.y + 3, 13, 8, 0, 0, TAU); c.fill(); c.stroke();
    if (!stein && r.zustand === 'spielt') bildMitte(c, r.B.stein, b.x, b.y - 2, D.steinB * r.br);
    r.faktorBei(f.x - D.davidB * r.br * 0.5, f.y - davidH() * 0.75);
  }
  function malen(c) {
    himmel(c);
    huegel(c, r.ho * 0.44, r.ho * 0.03, 3, D.huegel[0], 0.6);
    for (const [x, y] of D.zelte) bildUnten(c, r.B.zelt, x * r.br, y * r.ho, D.zeltB * r.br);
    goliath(c);
    huegel(c, r.ho * 0.5, r.ho * 0.025, 4, D.huegel[1], 2.1);
    huegel(c, r.ho * 0.6, r.ho * 0.02, 2.5, D.huegel[2], 4);
    huegel(c, r.ho * 0.78, r.ho * 0.015, 2, D.huegel[3], 1);
    for (const z of [...ziele].sort((a, b) => a.y - b.y)) krug(c, z);
    bahn(c);
    david(c);
    if (stein) bildMitte(c, r.B.stein, stein.x, stein.y, D.steinB * r.br, stein.dreh);
  }
  function fertig() {
    goliathKippt = r.uhr;
    setTimeout(() => {
      r.streuen(D.goliathX * r.br + D.goliathB * r.br * 0.5, D.goliathY * r.ho, 28, D.staub, 1.4, 'rund');
      r.plopp(T.goliath, r.br / 2, r.ho * 0.28, 'perfekt k5');
    }, D.kippenMs * 0.85);
  }
  return {
    bilder: D.bilder(r.ev.bilder), leben: W.steine, lebenSymbol: D.steinSymbol,
    neu, schritt, malen, finger, fertig,
    test: () => ({ ziele: () => ziele.map((z) => ({ x: z.x / r.br, y: z.y / r.ho, gold: z.gold })), hand: () => { const h = hand(); return { x: h.x / r.br, y: h.y / r.ho }; }, fliegt: () => !!stein }),
  };
}

export const schleuderOeffnen = (ebene, daten, aktionen) => minispielOeffnen(ebene, { ...daten, art: 'schleuder' }, aktionen, bauen);
