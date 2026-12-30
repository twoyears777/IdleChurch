// ANSICHT: Minispiel „Tanz mit!“ (Event Die Hochzeit zu Kana, ab 1.34.0, Wunsch Lukas 30.12.2026: drei weitere Events). Auf dem
// Festplatz fallen Tamburin, Flöte und Trommel in drei Bahnen auf die goldene Linie. Tippt man die Bahn genau dann, wenn das
// Instrument auf der Linie ist, tanzt das Brautpaar einen Schritt (Perfekt oder Gut). Ein verpasstes Instrument kostet ein Leben,
// Tippen ohne Instrument nur die Combo. Mit der Zeit kommen sie schneller, manchmal zwei auf einmal.
// Rahmen: js/ansicht/minispiel.js, Regeln: js/logik/minispiele.js, Farben/Maße: design/minispiele.js (TANZ), Werte: event.tanz,
// Texte: eventTexte(event).tanz.
import { TANZ as D } from '../../../design/minispiele.js';
import { spielTempo, tanzWertung } from '../../logik/minispiele.js';
import { minispielOeffnen, bildMitte, bildUnten, zwischen, passend, rundRechteck } from '../minispiel.js';

const TAU = Math.PI * 2;

function bauen(r) {
  const W = r.W, T = r.T, N = W.bahnen;
  let noten, naechstesAb, druck, ringe, sprung = -9, lampions = [];
  const bahnX = (i) => r.br * (0.5 + (i - (N - 1) / 2) * D.bahnB);
  const linieY = () => r.ho * D.linieY, startY = () => r.kopfUnten - 30;

  function messen() { lampions = Array.from({ length: 6 }, (_, i) => ({ x: (i + 0.5) / 6, f: i % D.lampion.length, p: Math.random() * TAU })); }
  function neu() { if (!lampions.length) messen(); noten = []; naechstesAb = r.uhr + 0.8; druck = Array(N).fill(-9); ringe = []; }
  function setzen(tempo) {
    const frei = [...Array(N).keys()].filter((b) => !noten.some((n) => n.bahn === b && n.ankunft > r.uhr + tempo.fallSek - 0.3));
    const anzahl = Math.random() < tempo.doppelt ? 2 : 1;
    for (let k = 0; k < anzahl && frei.length; k++) {
      const bahn = frei.splice(Math.floor(Math.random() * frei.length), 1)[0];
      noten.push({ bahn, ankunft: r.uhr + tempo.fallSek, fall: tempo.fallSek, dreh: zwischen([-0.3, 0.3]) });
    }
  }
  const notenY = (n) => linieY() - (n.ankunft - r.uhr) / n.fall * (linieY() - startY());
  function schritt(dt) {
    const tempo = spielTempo(W, r.lauf.treffer);
    if (r.zustand === 'spielt' && r.uhr >= naechstesAb) { setzen(tempo); naechstesAb = r.uhr + tempo.abstand * zwischen([0.85, 1.25]); }
    for (let i = noten.length - 1; i >= 0; i--) {
      const n = noten[i];
      if (r.uhr - n.ankunft <= W.gut) continue;
      noten.splice(i, 1);
      if (r.zustand === 'spielt') r.patzer(bahnX(n.bahn), linieY(), T.daneben, D.konfetti);
    }
    for (let i = ringe.length - 1; i >= 0; i--) { ringe[i].t += dt; if (ringe[i].t > 0.45) ringe.splice(i, 1); }
  }
  function finger(art, x) {
    if (art !== 'ab' || r.zustand !== 'spielt') return;
    let bahn = 0;
    for (let i = 1; i < N; i++) if (Math.abs(x - bahnX(i)) < Math.abs(x - bahnX(bahn))) bahn = i;
    druck[bahn] = r.uhr;
    const n = noten.filter((q) => q.bahn === bahn).sort((a, b) => Math.abs(a.ankunft - r.uhr) - Math.abs(b.ankunft - r.uhr))[0];
    const w = n ? tanzWertung(r.uhr - n.ankunft, W) : null;
    if (w === 'frueh') { noten.splice(noten.indexOf(n), 1); r.streuen(bahnX(bahn), notenY(n), 5, D.konfetti, 0.4); r.komboWeg(bahnX(bahn), linieY(), T.zuFrueh); return; } // ab 1.34.0: Note weg (sonst schafft blindes Tippen alles)
    if (!w) { r.komboWeg(bahnX(bahn), linieY(), ''); return; }
    noten.splice(noten.indexOf(n), 1);
    ringe.push({ x: bahnX(bahn), y: linieY(), t: 0 });
    sprung = r.uhr;
    r.streuen(bahnX(bahn), linieY(), w === 'perfekt' ? 12 : 6, D.konfetti, 0.8);
    r.treffer(bahnX(bahn), linieY(), 1);
    if (w === 'perfekt') r.plopp(T.perfekt, bahnX(bahn), linieY() - 80, 'perfekt');
  }

  // ---------- Malen ----------
  function hintergrund(c) {
    const H = D.himmel, my = r.ho * 0.55, g = c.createLinearGradient(0, 0, 0, my);
    g.addColorStop(0, H[2]); g.addColorStop(0.6, H[1]); g.addColorStop(1, H[0]);
    c.fillStyle = g; c.fillRect(0, 0, r.br, my);
    const b = c.createLinearGradient(0, my, 0, r.ho);
    b.addColorStop(0, D.boden[0]); b.addColorStop(1, D.boden[1]);
    c.fillStyle = b; c.fillRect(0, my, r.br, r.ho - my);
    const ly = r.kopfUnten + 30;
    c.strokeStyle = D.schnur; c.lineWidth = 2; c.beginPath(); c.moveTo(0, ly - 10); c.quadraticCurveTo(r.br / 2, ly + 30, r.br, ly - 10); c.stroke();
    for (const l of lampions) {
      const x = l.x * r.br, y = ly - 10 + 4 * 40 * l.x * (1 - l.x) + (r.ruhig ? 0 : Math.sin(r.uhr * 2 + l.p) * 2);
      c.fillStyle = D.lampion[l.f]; c.beginPath(); c.ellipse(x, y + 12, 9, 12, 0, 0, TAU); c.fill();
      c.strokeStyle = D.umriss; c.lineWidth = 2; c.stroke();
    }
  }
  function bahnen(c) {
    const ly = linieY(), w = D.bahnB * r.br * 0.86;
    for (let i = 0; i < N; i++) {
      const x = bahnX(i), gedrueckt = r.uhr - druck[i] < D.druckSek;
      c.fillStyle = gedrueckt ? D.bahnDruck : D.bahn;
      c.beginPath(); rundRechteck(c, x - w / 2, startY(), w, ly - startY() + w * 0.35, 18); c.fill();
      c.globalAlpha = 0.35; bildMitte(c, r.B[D.instrumente[i]], x, ly, passend(r.B[D.instrumente[i]], D.instB * r.br * 0.9)); c.globalAlpha = 1; // Ziel auf der Linie
    }
    c.strokeStyle = D.linieRand; c.lineWidth = 9; c.beginPath(); c.moveTo(8, ly); c.lineTo(r.br - 8, ly); c.stroke();
    c.strokeStyle = D.linie; c.lineWidth = 5; c.stroke();
  }
  function malen(c) {
    hintergrund(c);
    const by = r.ho * D.paarY, hops = r.ruhig ? 0 : Math.max(0, 1 - (r.uhr - sprung) * 5) * 16;
    bildUnten(c, r.B.musikant, r.br * 0.13, by, D.musikantB * r.br);
    bildUnten(c, r.B.musikant, r.br * 0.87, by, D.musikantB * r.br, true);
    bildUnten(c, r.B.paar, r.br / 2, by - hops, D.paarB * r.br, false, r.ruhig ? 0 : Math.sin(r.uhr * 4) * 0.04);
    bahnen(c);
    for (const n of noten) bildMitte(c, r.B[D.instrumente[n.bahn]], bahnX(n.bahn), notenY(n), passend(r.B[D.instrumente[n.bahn]], D.instB * r.br), r.ruhig ? 0 : n.dreh * Math.sin(r.uhr * 6));
    for (const g of ringe) {
      c.strokeStyle = D.ring[0]; c.globalAlpha = 1 - g.t / 0.45; c.lineWidth = 5;
      c.beginPath(); c.arc(g.x, g.y, D.instB * r.br * (0.5 + g.t * 1.6), 0, TAU); c.stroke();
    }
    c.globalAlpha = 1;
    r.faktorBei(r.br / 2 - 30, linieY() + 26);
  }
  return {
    bilder: D.bilder(r.ev.bilder), neu, schritt, malen, finger, messen,
    rufY: () => r.kopfUnten + 12, // Sprechblasen oben (unten wird gespielt)
    test: () => ({
      noten: () => noten.map((n) => ({ bahn: n.bahn, bis: n.ankunft - r.uhr, x: bahnX(n.bahn) / r.br, y: notenY(n) / r.ho })),
      linie: () => ({ y: linieY() / r.ho, x: [...Array(N).keys()].map((i) => bahnX(i) / r.br) }),
    }),
  };
}

export const tanzOeffnen = (ebene, daten, aktionen) => minispielOeffnen(ebene, { ...daten, art: 'tanz' }, aktionen, bauen);
