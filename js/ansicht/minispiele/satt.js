// ANSICHT: Minispiel „Alle satt!“ (Event Die Speisung der 5000, ab 1.33.0, Wunsch Lukas 30.12.2026). Auf dem Blumenhang sitzen
// Gruppen auf Decken (Markus 6,39–40) und rufen nach Brot oder Fisch (Blase mit Bild, Ring = Geduld). Unten stehen zwei Körbe:
// Brot ziehen oder Fisch ziehen und bei der richtigen Gruppe loslassen. Richtig = Treffer, falsch = Combo weg, Geduld vorbei =
// ein Leben weg. Je weiter, desto mehr Gruppen und desto weniger Geduld. Rahmen: js/ansicht/minispiel.js, Regeln:
// js/logik/minispiele.js, Farben/Maße: design/minispiele.js (SATT), Werte: event.satt, Texte: eventTexte(event).satt.
import { SATT as D } from '../../../design/minispiele.js';
import { spielTempo } from '../../logik/minispiele.js';
import { minispielOeffnen, bildUnten, bildMitte, zwischen, waehlen } from '../minispiel.js';

const TAU = Math.PI * 2;

function bauen(r) {
  const W = r.W, T = r.T;
  let gruppen, haltend, korbWackeln;
  const korb = (art) => ({ x: r.br * (art === 'brot' ? 0.27 : 0.73), y: r.ho * D.korbY, b: D.korbB * r.br });
  const platz = (i) => ({ x: D.plaetze[i][0] * r.br, y: D.plaetze[i][1] * r.ho });
  const blase = (g) => { const p = platz(g.platz), h = gruppeH(g); return { x: p.x, y: p.y - h - 26, r: Math.max(26, r.br * 0.075) }; };
  const gruppeH = (g) => { const b = r.B['gruppe' + g.bild]; return D.gruppeB * r.br * (b ? b.height / b.width : 0.7); };

  function neu() {
    gruppen = []; haltend = null; korbWackeln = { brot: 0, fisch: 0 };
    for (let i = 0; i < D.plaetze.length; i++) gruppen.push({ platz: i, bild: (i % 3) + 1, will: null, ab: 0, bis: 0, satt: 0, ruhe: r.uhr + 0.4 + i * 0.7 });
  }
  function schritt(dt) {
    const tempo = spielTempo(W, r.lauf.treffer), n = Math.round(tempo.gruppen);
    korbWackeln.brot = Math.max(0, korbWackeln.brot - dt); korbWackeln.fisch = Math.max(0, korbWackeln.fisch - dt);
    for (const g of gruppen) {
      if (g.platz >= n) { g.will = null; continue; }
      if (r.zustand !== 'spielt') continue;
      if (!g.will && r.uhr >= g.ruhe) { g.will = Math.random() < W.fisch ? 'fisch' : 'brot'; g.ab = r.uhr; g.bis = r.uhr + tempo.geduld * zwischen([0.85, 1.15]); }
      if (g.will && r.uhr >= g.bis) {
        const b = blase(g);
        g.will = null; g.ruhe = r.uhr + W.ruheSek;
        r.patzer(b.x, b.y, waehlen(T.hungrig), D.krumen);
      }
    }
  }
  function finger(art, x, y) {
    if (r.zustand !== 'spielt') { haltend = null; return; }
    if (art === 'ab') {
      const k = ['brot', 'fisch'].find((a) => { const o = korb(a); return Math.abs(x - o.x) < o.b * 0.6 && y > o.y - o.b * 0.9; });
      if (k) { haltend = { art: k, x, y }; korbWackeln[k] = 0.25; r.klang('tipp'); }
      return;
    }
    if (!haltend) return;
    haltend.x = x; haltend.y = y;
    if (art !== 'auf') return;
    const ziel = gruppen.filter((g) => g.will).map((g) => ({ g, b: blase(g), p: platz(g.platz) }))
      .map((o) => ({ ...o, d: Math.min(Math.hypot(x - o.b.x, y - o.b.y), Math.hypot(x - o.p.x, y - (o.p.y - gruppeH(o.g) / 2))) }))
      .filter((o) => o.d < D.fangRadius * r.br).sort((a, b) => a.d - b.d)[0];
    const was = haltend.art;
    haltend = null;
    if (!ziel) return;
    if (ziel.g.will !== was) { r.komboWeg(ziel.b.x, ziel.b.y, T.falsch); return; }
    ziel.g.will = null; ziel.g.satt = r.uhr; ziel.g.ruhe = r.uhr + W.ruheSek * zwischen([0.7, 1.3]);
    r.streuen(ziel.b.x, ziel.b.y, 12, D.herzen, 0.8, 'rund');
    r.treffer(ziel.b.x, ziel.b.y, 1, D.krumen);
  }

  // ---------- Malen ----------
  function hintergrund(c) {
    const H = D.himmel, g = c.createLinearGradient(0, 0, 0, r.ho * 0.3);
    g.addColorStop(0, H[2]); g.addColorStop(1, H[0]);
    c.fillStyle = g; c.fillRect(0, 0, r.br, r.ho);
    const seeY = r.kopfUnten + r.ho * 0.06, s = c.createLinearGradient(0, seeY, 0, seeY + r.ho * 0.1);
    s.addColorStop(0, D.see[0]); s.addColorStop(1, D.see[1]);
    c.fillStyle = s; c.fillRect(0, seeY, r.br, r.ho * 0.12);
    c.strokeStyle = D.seeGlanz; c.lineWidth = 2;
    for (let i = 0; i < 7; i++) { const x = (i * 83 + Math.sin(r.uhr * 0.7 + i) * 12) % r.br, y = seeY + 8 + (i % 3) * 12; c.beginPath(); c.moveTo(x, y); c.lineTo(x + 16, y); c.stroke(); }
    const h = c.createLinearGradient(0, seeY + r.ho * 0.08, 0, r.ho);
    h.addColorStop(0, D.hang[0]); h.addColorStop(1, D.hang[1]);
    c.fillStyle = h; c.beginPath(); c.moveTo(0, r.ho);
    for (let x = 0; x <= r.br + 10; x += 14) c.lineTo(x, seeY + r.ho * 0.09 - Math.sin(x / r.br * 3 + 0.4) * 10);
    c.lineTo(r.br, r.ho); c.fill();
    for (let i = 0; i < 60; i++) {
      const x = (i * 61.3) % r.br, y = seeY + r.ho * 0.12 + ((i * 41) % 100) / 100 * (r.ho - seeY - r.ho * 0.12);
      c.fillStyle = D.blumen[i % D.blumen.length]; c.beginPath(); c.arc(x, y, 2.6, 0, TAU); c.fill();
    }
  }
  function gruppe(c, g) {
    const p = platz(g.platz), dabei = g.platz < Math.round(spielTempo(W, r.lauf?.treffer || 0).gruppen);
    if (!dabei) { g.da = 0; return; } // wer noch nicht mitspielt, sitzt noch nicht da
    if (!g.da) g.da = r.uhr;
    c.globalAlpha = r.ruhig ? 1 : Math.min(1, (r.uhr - g.da) / D.kommtSek); // neue Gruppe blendet ein
    const hopp = g.satt && r.uhr - g.satt < 0.6 && !r.ruhig ? Math.sin((r.uhr - g.satt) / 0.6 * Math.PI) * 10 : 0;
    bildUnten(c, r.B['gruppe' + g.bild], p.x, p.y - hopp, D.gruppeB * r.br);
    c.globalAlpha = 1;
    if (!g.will) return;
    const b = blase(g), rest = Math.max(0, (g.bis - r.uhr) / (g.bis - g.ab));
    const zittern = rest < 0.3 && !r.ruhig ? Math.sin(r.uhr * 40) * 2 : 0;
    c.fillStyle = D.blase; c.strokeStyle = D.umriss; c.lineWidth = 2.5;
    c.beginPath(); c.arc(b.x + zittern, b.y, b.r, 0, TAU); c.moveTo(b.x - 8, b.y + b.r - 2); c.lineTo(b.x, b.y + b.r + 12); c.lineTo(b.x + 8, b.y + b.r - 2); c.fill(); c.stroke();
    c.strokeStyle = D.ringHg; c.lineWidth = 5; c.beginPath(); c.arc(b.x + zittern, b.y, b.r - 6, 0, TAU); c.stroke();
    c.strokeStyle = rest < 0.3 ? D.ringSpaet : D.ring; c.beginPath(); c.arc(b.x + zittern, b.y, b.r - 6, -Math.PI / 2, -Math.PI / 2 + rest * TAU); c.stroke();
    bildMitte(c, g.will === 'fisch' ? r.B.fisch : r.B.brot, b.x + zittern, b.y, b.r * 1.3, g.will === 'fisch' ? -0.3 : 0);
  }
  function koerbe(c) {
    for (const art of ['brot', 'fisch']) {
      const k = korb(art), w = korbWackeln[art] > 0 && !r.ruhig ? Math.sin(korbWackeln[art] * 40) * 0.05 : 0;
      c.fillStyle = D.schatten; c.beginPath(); c.ellipse(k.x, k.y - 2, k.b * 0.42, 10, 0, 0, TAU); c.fill();
      bildUnten(c, art === 'brot' ? r.B.korbBrot : r.B.korbFisch, k.x, k.y, k.b, false, w);
    }
  }
  function malen(c) {
    hintergrund(c);
    for (const g of [...gruppen].sort((a, b) => platz(a.platz).y - platz(b.platz).y)) gruppe(c, g);
    koerbe(c);
    if (haltend) bildMitte(c, haltend.art === 'fisch' ? r.B.fisch : r.B.brot, haltend.x, haltend.y - 30, D.teilB * r.br * 1.2, Math.sin(r.uhr * 8) * 0.1);
    r.faktorBei(r.br / 2 - 40, r.ho * D.korbY - D.korbB * r.br * 0.9);
  }
  return {
    bilder: D.bilder(r.ev.bilder), neu, schritt, malen, finger,
    test: () => ({
      wuensche: () => gruppen.filter((g) => g.will).map((g) => { const b = blase(g); return { will: g.will, x: b.x / r.br, y: b.y / r.ho }; }),
      korb: (art) => { const k = korb(art); return { x: k.x / r.br, y: (k.y - k.b * 0.3) / r.ho }; },
    }),
  };
}

export const sattOeffnen = (ebene, daten, aktionen) => minispielOeffnen(ebene, { ...daten, art: 'satt' }, aktionen, bauen);
