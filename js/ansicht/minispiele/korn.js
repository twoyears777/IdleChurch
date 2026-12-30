// ANSICHT: Minispiel „Kornkammer“ (Event Josef in Ägypten, ab 1.34.0, Wunsch Lukas 30.12.2026: drei weitere Events). In der Mitte
// fallen Ähren herunter: volle Ähren (und Kornsäcke, zählen doppelt) nach links in den Kornspeicher wischen, dürre Ähren und Mäuse
// nach rechts zur mageren Kuh. Falsche Seite oder eine Ähre, die unsortiert unten ankommt, kostet ein Leben.
// Rahmen: js/ansicht/minispiel.js, Regeln: js/logik/minispiele.js, Farben/Maße: design/minispiele.js (KORN), Werte: event.korn,
// Texte: eventTexte(event).korn.
import { KORN as D } from '../../../design/minispiele.js';
import { spielTempo, wischRichtung, kornSeite } from '../../logik/minispiele.js';
import { minispielOeffnen, bildMitte, bildUnten, zwischen, passend } from '../minispiel.js';

const TAU = Math.PI * 2;

function bauen(r) {
  const W = r.W, T = r.T;
  let dinge, naechstesAb, wisch, spur, kuhHapps = -9, speicherPuff = -9;
  const breite = (d) => passend(r.B[d.art], D.dingB[d.art] * r.br);
  // Fußpunkt, Breite und Zielpunkt (Luke des Speichers, Maul der Kuh) aus den echten Bildmaßen
  const stelle = (b, x, w, punkt) => { const h = b ? w * b.height / b.width : w; return { x: x * r.br + (punkt[0] - 0.5) * w, y: r.ho * D.bodenY - h + punkt[1] * h }; };
  const speicherZiel = () => stelle(r.B.speicher, D.speicherX, D.speicherB * r.br, D.speicherLuke);
  const kuhZiel = () => stelle(r.B.kuh, D.kuhX, D.kuhB * r.br, D.kuhMaul);

  function neu() { dinge = []; naechstesAb = r.uhr + 0.6; wisch = null; spur = []; }
  function setzen(tempo) {
    let art = 'voll';
    if (Math.random() < tempo.schlecht) art = Math.random() < W.maus ? 'maus' : 'duerr';
    else if (Math.random() < W.sack) art = 'sack';
    dinge.push({ art, x: r.br / 2 + zwischen([-0.05, 0.05]) * r.br, y: r.kopfUnten - 30, phase: Math.random() * TAU, dreh: zwischen([-0.2, 0.2]), flug: null });
  }
  function schritt(dt) {
    const tempo = spielTempo(W, r.lauf.treffer), land = r.ho * D.landY;
    if (r.zustand === 'spielt' && r.uhr >= naechstesAb) { setzen(tempo); naechstesAb = r.uhr + tempo.abstand * zwischen([0.85, 1.15]); }
    for (let i = dinge.length - 1; i >= 0; i--) {
      const d = dinge[i];
      if (d.flug) { // sortiert: fliegt im Bogen zum Speicher oder zur Kuh
        d.flug.t += dt / D.flugSek;
        if (d.flug.t >= 1) { dinge.splice(i, 1); if (d.flug.seite < 0) speicherPuff = r.uhr; else kuhHapps = r.uhr; }
        continue;
      }
      if (r.zustand !== 'spielt') continue;
      d.y += tempo.fallen * r.ho * dt;
      if (d.y > land) { dinge.splice(i, 1); r.patzer(d.x, land, T.verpasst, D.staub); }
    }
    for (let i = spur.length - 1; i >= 0; i--) if (r.uhr - spur[i].t > D.spurSek) spur.splice(i, 1);
  }
  // Ort eines Dings (fliegend im Bogen)
  function ort(d) {
    if (!d.flug) return { x: d.x + (d.art === 'maus' && !r.ruhig ? Math.sin(r.uhr * 6 + d.phase) * 10 : 0), y: d.y };
    const f = d.flug, t = Math.min(1, f.t);
    return { x: f.x0 + (f.x1 - f.x0) * t, y: f.y0 + (f.y1 - f.y0) * t - Math.sin(t * Math.PI) * r.ho * 0.12 };
  }
  // Ein Wisch sortiert das Ding, das dem Startpunkt am nächsten ist
  function sortieren(richtung, sx, sy) {
    let best = null, bestD = Infinity;
    for (const d of dinge) { if (d.flug) continue; const o = ort(d), a = Math.hypot(o.x - sx, o.y - sy); if (a < bestD) { bestD = a; best = d; } }
    if (!best) return;
    const o = ort(best), ziel = richtung < 0 ? speicherZiel() : kuhZiel(), ok = kornSeite(best.art) === richtung;
    best.flug = { t: 0, seite: richtung, x0: o.x, y0: o.y, x1: ziel.x, y1: ziel.y };
    if (!ok) { r.patzer(o.x, o.y, best.art === 'maus' && richtung < 0 ? T.maus : T.falsch, D.staub); return; }
    r.streuen(o.x, o.y, 8, best.art === 'duerr' || best.art === 'maus' ? D.staub : D.koerner, 0.7);
    const e = r.treffer(o.x, o.y, best.art === 'sack' ? 2 : 1);
    if (e && best.art === 'sack') r.plopp(T.sack, o.x, o.y - 90, 'perfekt');
  }
  function finger(art, x, y) {
    if (art === 'ab') { wisch = { x, y, fertig: false }; spur = [{ x, y, t: r.uhr }]; return; }
    if (!wisch || r.zustand !== 'spielt') return;
    if (art === 'zug') spur.push({ x, y, t: r.uhr });
    if (art !== 'zug' && art !== 'auf') return;
    if (!wisch.fertig) {
      const richtung = wischRichtung(x - wisch.x, y - wisch.y, W.wisch * r.br);
      if (richtung) { wisch.fertig = true; sortieren(richtung, wisch.x, wisch.y); }
    }
    if (art === 'auf') wisch = null;
  }

  // ---------- Malen ----------
  function hintergrund(c) {
    const H = D.himmel, hy = r.ho * 0.42, g = c.createLinearGradient(0, 0, 0, hy);
    g.addColorStop(0, H[2]); g.addColorStop(0.5, H[1]); g.addColorStop(1, H[0]);
    c.fillStyle = g; c.fillRect(0, 0, r.br, hy);
    c.fillStyle = D.sonne; c.beginPath(); c.arc(r.br * 0.78, r.kopfUnten + 50, 28, 0, TAU); c.fill();
    for (const [x, b, h, f] of [[0.18, 0.3, 0.14, 1], [0.38, 0.22, 0.1, 0], [0.9, 0.26, 0.12, 1]]) { // Pyramiden am Horizont
      c.fillStyle = D.pyramide[f]; c.beginPath(); c.moveTo((x - b / 2) * r.br, hy); c.lineTo(x * r.br, hy - h * r.ho); c.lineTo((x + b / 2) * r.br, hy); c.fill();
    }
    const n = c.createLinearGradient(0, hy, 0, hy + r.ho * 0.06); // Nil
    n.addColorStop(0, D.nil[0]); n.addColorStop(1, D.nil[1]);
    c.fillStyle = n; c.fillRect(0, hy, r.br, r.ho * 0.06);
    c.fillStyle = D.schilf;
    for (let i = 0; i < 16; i++) { const x = (i * 37.3) % r.br; c.fillRect(x, hy + r.ho * 0.05 - 14, 3, 16); }
    const s = c.createLinearGradient(0, hy + r.ho * 0.06, 0, r.ho);
    s.addColorStop(0, D.sand[0]); s.addColorStop(1, D.sand[2]);
    c.fillStyle = s; c.fillRect(0, hy + r.ho * 0.06, r.br, r.ho);
    c.fillStyle = D.schatten; // Bahn in der Mitte, auf der die Ähren fallen
    c.fillRect(r.br * 0.36, r.kopfUnten, r.br * 0.28, r.ho * D.landY - r.kopfUnten + 20);
  }
  function wischSpur(c) {
    if (spur.length < 2) return;
    c.strokeStyle = D.spur; c.lineWidth = 8; c.lineCap = 'round'; c.lineJoin = 'round'; c.beginPath();
    spur.forEach((p, i) => (i ? c.lineTo(p.x, p.y) : c.moveTo(p.x, p.y)));
    c.stroke();
  }
  function malen(c) {
    hintergrund(c);
    const by = r.ho * D.bodenY, puff = Math.max(0, 1 - (r.uhr - speicherPuff) * 4), happs = Math.max(0, 1 - (r.uhr - kuhHapps) * 4);
    bildUnten(c, r.B.speicher, D.speicherX * r.br, by, D.speicherB * r.br * (1 + puff * 0.04));
    bildUnten(c, r.B.kuh, D.kuhX * r.br, by, D.kuhB * r.br * (1 + happs * 0.06), false, r.ruhig ? 0 : Math.sin(r.uhr * 1.5) * 0.02);
    for (const d of dinge) {
      const o = ort(d), k = d.flug ? 1 - Math.min(1, d.flug.t) * 0.5 : 1;
      bildMitte(c, r.B[d.art], o.x, o.y, breite(d) * k, d.dreh + (d.flug ? d.flug.t * d.flug.seite * 2 : 0), d.art === 'maus' && d.flug?.seite > 0);
    }
    wischSpur(c);
    r.faktorBei(r.br / 2 - 40, r.ho * D.landY + 20);
  }
  return {
    bilder: D.bilder(r.ev.bilder), neu, schritt, malen, finger,
    test: () => ({ dinge: () => dinge.filter((d) => !d.flug).map((d) => ({ art: d.art, seite: kornSeite(d.art), x: ort(d).x / r.br, y: ort(d).y / r.ho })) }),
  };
}

export const kornOeffnen = (ebene, daten, aktionen) => minispielOeffnen(ebene, { ...daten, art: 'korn' }, aktionen, bauen);
