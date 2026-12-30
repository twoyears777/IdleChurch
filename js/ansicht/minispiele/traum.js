// ANSICHT: Minispiel „Träume deuten“ (Event Josef in Ägypten, ab 1.34.0, Wunsch Lukas 30.12.2026: drei weitere Events). Pharao
// träumt: In der Traumwolke leuchten Bilder nacheinander auf (fette Kuh, volle Ähre, Garbe, Stern), unten leuchtet dieselbe Kachel
// mit. Danach tippt man die Bilder in derselben Reihenfolge nach – jedes richtige Bild zählt. Ein falsches Bild oder zu langes
// Warten kostet ein Leben, dann träumt Pharao denselben Traum noch einmal. Die Träume werden mit der Zeit länger und schneller.
// Rahmen: js/ansicht/minispiel.js, Regeln: js/logik/minispiele.js, Farben/Maße: design/minispiele.js (TRAUM), Werte: event.traum,
// Texte: eventTexte(event).traum.
import { TRAUM as D } from '../../../design/minispiele.js';
import { spielTempo, traumFolge, traumTipp } from '../../logik/minispiele.js';
import { minispielOeffnen, bildMitte, bildUnten, zwischen, passend, rundRechteck } from '../minispiel.js';

const TAU = Math.PI * 2;

function bauen(r) {
  const W = r.W, T = r.T, N = D.symbole.length;
  // phase: 'warten' (gleich geht’s los) → 'zeigen' (Traum läuft) → 'eingabe' (nachtippen) → 'warten' …
  let phase, folge, zeigI, pos, bisUhr, leuchtet, druck, sterne = [];
  const tempo = () => spielTempo(W, r.lauf.treffer);

  function kacheln() {
    const rand = D.feldRand * r.br, l = D.luecke * r.br, oben = Math.max(r.ho * D.feldOben, r.kopfUnten + r.ho * 0.38);
    const b = (r.br - rand * 2 - l) / 2, h = (r.ho * D.feldUnten - oben - l) / 2;
    return D.symbole.map((_, i) => ({ x: rand + (i % 2) * (b + l), y: oben + Math.floor(i / 2) * (h + l), b, h }));
  }
  function messen() { sterne = Array.from({ length: 40 }, () => ({ x: Math.random(), y: Math.random() * 0.5, r: zwischen([0.6, 1.8]), p: Math.random() * TAU })); }
  function neu() {
    if (!sterne.length) messen();
    folge = null; leuchtet = -1; druck = null;
    warten(D.startSek, true);
  }
  // Kurze Pause, danach (neu) träumen; nochmal = denselben Traum wiederholen
  function warten(sek, neuerTraum) {
    phase = 'warten'; bisUhr = r.uhr + sek; leuchtet = -1;
    if (neuerTraum || !folge) folge = traumFolge(Math.floor(tempo().laenge), N);
  }
  function schritt() {
    if (r.zustand !== 'spielt') { leuchtet = -1; return; }
    const t = tempo();
    if (phase === 'warten' && r.uhr >= bisUhr) { phase = 'zeigen'; zeigI = 0; leuchtet = folge[0]; bisUhr = r.uhr + t.zeigenSek; }
    else if (phase === 'zeigen' && r.uhr >= bisUhr) {
      if (leuchtet >= 0) { leuchtet = -1; bisUhr = r.uhr + D.pauseSek; }
      else if (++zeigI < folge.length) { leuchtet = folge[zeigI]; bisUhr = r.uhr + t.zeigenSek; }
      else { phase = 'eingabe'; pos = 0; bisUhr = r.uhr + t.wartenSek; r.plopp(T.duBist, r.br / 2, kacheln()[0].y - 20, 'perfekt'); }
    } else if (phase === 'eingabe' && r.uhr >= bisUhr) {
      r.patzer(r.br / 2, kacheln()[0].y, T.zuLangsam);
      warten(D.nachSek * 2, false);
    }
  }
  function finger(art, x, y) {
    if (art !== 'ab' || r.zustand !== 'spielt' || phase !== 'eingabe') return;
    const k = kacheln(), i = k.findIndex((q) => x >= q.x && x <= q.x + q.b && y >= q.y && y <= q.y + q.h);
    if (i < 0) return;
    const q = k[i], mx = q.x + q.b / 2, my = q.y + q.h / 2, e = traumTipp(folge, pos, i);
    druck = { i, ok: e.ok, bis: r.uhr + 0.25 };
    if (!e.ok) { r.patzer(mx, my, T.falsch); warten(D.nachSek * 2, false); return; }
    r.streuen(mx, my, 8, D.funken, 0.7, 'rund');
    r.treffer(mx, my, 1);
    if (r.zustand !== 'spielt') return;
    if (e.fertig) { r.plopp(T.gedeutet, r.br / 2, kacheln()[0].y - 20, 'perfekt'); warten(D.nachSek, true); return; }
    pos++; bisUhr = r.uhr + tempo().wartenSek;
  }

  // ---------- Malen ----------
  function hintergrund(c) {
    const fy = kacheln()[0].y - 12, n = D.nacht, g = c.createLinearGradient(0, 0, 0, fy);
    g.addColorStop(0, n[0]); g.addColorStop(0.7, n[1]); g.addColorStop(1, n[2]);
    c.fillStyle = g; c.fillRect(0, 0, r.br, fy);
    c.fillStyle = D.sterne;
    for (const s of sterne) { c.globalAlpha = r.ruhig ? 0.8 : 0.5 + 0.5 * Math.sin(r.uhr * 1.5 + s.p); c.beginPath(); c.arc(s.x * r.br, r.kopfUnten + s.y * (fy - r.kopfUnten), s.r, 0, TAU); c.fill(); }
    c.globalAlpha = 1;
    for (const x of [0.04, 0.96]) { // Palastsäulen links und rechts
      const s = c.createLinearGradient(x * r.br - 14, 0, x * r.br + 14, 0);
      s.addColorStop(0, D.saeule[1]); s.addColorStop(0.5, D.saeule[0]); s.addColorStop(1, D.saeule[1]);
      c.fillStyle = s; c.fillRect(x * r.br - 14, r.kopfUnten, 28, fy - r.kopfUnten);
    }
    const b = c.createLinearGradient(0, fy - 40, 0, r.ho); // Palastboden
    b.addColorStop(0, D.boden[0]); b.addColorStop(1, D.boden[1]);
    c.fillStyle = b; c.fillRect(0, fy - 40, r.br, r.ho - fy + 40);
  }
  function wolke(c) {
    const fy = kacheln()[0].y, wy = Math.max(r.kopfUnten + 70, Math.min(r.ho * D.wolkeY, fy - 170)), wb = D.wolkeB * r.br, wx = r.br / 2;
    c.fillStyle = D.wolke; c.strokeStyle = D.wolkeRand; c.lineWidth = 3;
    c.beginPath();
    for (const [dx, dy, rr] of [[-0.32, 0.08, 0.26], [-0.1, -0.12, 0.3], [0.16, -0.08, 0.28], [0.34, 0.1, 0.24], [0, 0.16, 0.34]]) {
      c.moveTo(wx + dx * wb + rr * wb, wy + dy * wb); c.arc(wx + dx * wb, wy + dy * wb, rr * wb, 0, TAU);
    }
    c.fill();
    // kleine Gedankenblasen zu Pharaos Kopf (rechts unten)
    for (const [k, rr] of [[0.6, 9], [0.8, 6]]) { c.beginPath(); c.arc(wx + wb * k, wy + wb * (0.25 + k * 0.4), rr, 0, TAU); c.fill(); }
    if (leuchtet >= 0) { const b = r.B[D.symbole[leuchtet]]; bildMitte(c, b, wx, wy, passend(b, D.wolkeSymbolB * r.br * 1.4)); }
    else if (phase === 'eingabe') { // Fortschritt als Punkte
      const n = folge.length, ab = 16;
      for (let i = 0; i < n; i++) { c.fillStyle = i < pos ? D.richtig : D.wolkeRand; c.beginPath(); c.arc(wx + (i - (n - 1) / 2) * ab, wy + 6, 5, 0, TAU); c.fill(); }
    }
    return wy;
  }
  function figuren(c) {
    const fy = kacheln()[0].y - 6, wipp = r.ruhig ? 0 : Math.sin(r.uhr * 2) * 2;
    bildUnten(c, r.B.josef, r.br * 0.2, fy + wipp, D.josefB * r.br);
    bildUnten(c, r.B.pharao, r.br * 0.8, fy, D.pharaoB * r.br);
  }
  function kachelnMalen(c) {
    const k = kacheln();
    k.forEach((q, i) => {
      const an = leuchtet === i, d = druck && druck.i === i && r.uhr < druck.bis;
      c.fillStyle = D.kachelSchatten; c.beginPath(); rundRechteck(c, q.x + 3, q.y + 5, q.b, q.h, 18); c.fill();
      c.fillStyle = d ? (druck.ok ? D.richtig : D.falsch) : an ? D.leuchten : D.kachel;
      c.strokeStyle = D.kachelRand; c.lineWidth = 4;
      c.beginPath(); rundRechteck(c, q.x, q.y + (d ? 3 : 0), q.b, q.h, 18); c.fill(); c.stroke();
      const g = Math.min(q.b, q.h) * D.symbolB * (an ? 1.12 : 1);
      bildMitte(c, r.B[D.symbole[i]], q.x + q.b / 2, q.y + q.h / 2 + (d ? 3 : 0), passend(r.B[D.symbole[i]], g));
    });
  }
  function malen(c) {
    hintergrund(c);
    const wy = wolke(c);
    figuren(c);
    kachelnMalen(c);
    r.faktorBei(r.br / 2 - 30, wy + D.wolkeB * r.br * 0.45);
  }
  return {
    bilder: D.bilder(r.ev.bilder), neu, schritt, malen, finger, messen,
    rufY: () => r.kopfUnten + 12, // Sprechblasen oben (unten wird gespielt)
    test: () => ({ phase: () => phase, folge: () => [...folge], pos: () => pos, kacheln: () => kacheln().map((q) => ({ x: (q.x + q.b / 2) / r.br, y: (q.y + q.h / 2) / r.ho })) }),
  };
}

export const traumOeffnen = (ebene, daten, aktionen) => minispielOeffnen(ebene, { ...daten, art: 'traum' }, aktionen, bauen);
