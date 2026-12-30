// ANSICHT: Minispiel „Folge der Wolke“ (Event Durchs Rote Meer, ab 1.34.0, Wunsch Lukas 30.12.2026: drei weitere Events). Die Wüste
// von oben: Unten läuft die Gruppe mit Mose, oben zieht die Wolkensäule voraus (2. Mose 13,21). Der Finger lenkt die Gruppe nach
// links und rechts. Manna einsammeln (Wachteln zählen doppelt), Felsen, Dornen und Schlangen meiden (ein Leben weg, kurz
// unverwundbar). Manna fällt vor allem dort, wo die Wolke gerade ist. Verpasstes Manna kostet nur die Combo.
// Rahmen: js/ansicht/minispiel.js, Regeln: js/logik/minispiele.js, Farben/Maße: design/minispiele.js (WOLKE), Werte: event.wolke,
// Texte: eventTexte(event).wolke.
import { WOLKE as D } from '../../../design/minispiele.js';
import { spielTempo, rechteckeUeberlappen, naehern } from '../../logik/minispiele.js';
import { minispielOeffnen, bildMitte, bildUnten, zwischen, waehlen } from '../minispiel.js';

const TAU = Math.PI * 2;
const SAMMELN = ['manna', 'wachtel'];

function bauen(r) {
  const W = r.W, T = r.T;
  let gruppe, ziel, dinge, naechstesAb, getroffen, weg;
  const leuteB = () => D.leuteB * r.br, leuteH = () => (r.B.leute ? leuteB() * r.B.leute.height / r.B.leute.width : leuteB() * 0.8);
  const fussY = () => r.ho * D.leuteY;
  const grenze = (x) => Math.max(D.rand * r.br, Math.min(r.br * (1 - D.rand), x));
  const wolkeX = () => r.br * (0.5 + Math.sin(r.uhr * 0.45) * 0.28);

  function neu() { gruppe = r.br / 2; ziel = gruppe; dinge = []; naechstesAb = r.uhr + 0.8; getroffen = -99; weg = 0; }
  function setzen(tempo) {
    const y = r.kopfUnten - 40;
    if (Math.random() < tempo.hindernis) { dinge.push({ art: waehlen(['fels', 'dorn', 'schlange']), x: grenze(zwischen([0, 1]) * r.br), y }); return; }
    const art = Math.random() < W.wachtel ? 'wachtel' : 'manna', n = art === 'manna' ? Math.round(zwischen([1, 3.4])) : 1;
    const x0 = grenze(wolkeX() + zwischen([-0.2, 0.2]) * r.br), schraeg = zwischen([-1, 1]) * 0.05 * r.br;
    for (let i = 0; i < n; i++) dinge.push({ art, x: grenze(x0 + i * schraeg), y: y - i * D.dingB.manna * r.br * 1.3, phase: Math.random() * TAU });
  }
  function schritt(dt) {
    const tempo = spielTempo(W, r.lauf.treffer), v = tempo.tempo * r.ho;
    weg += v * dt;
    if (r.zustand === 'spielt') gruppe = naehern(gruppe, grenze(ziel), W.folgen, dt);
    if (r.zustand === 'spielt' && r.uhr >= naechstesAb) { setzen(tempo); naechstesAb = r.uhr + tempo.abstand * zwischen([0.8, 1.2]); }
    const b = leuteB(), h = leuteH(), koerper = { x: gruppe, y: fussY() - h / 2, b: b * D.koerper[0], h: h * D.koerper[1] };
    for (let i = dinge.length - 1; i >= 0; i--) {
      const d = dinge[i], g = D.dingB[d.art] * r.br;
      d.y += v * dt;
      if (d.y > r.ho + 60) { dinge.splice(i, 1); if (SAMMELN.includes(d.art) && r.zustand === 'spielt') r.komboWeg(d.x, r.ho - 60, ''); continue; }
      if (r.zustand !== 'spielt' || !rechteckeUeberlappen(koerper, { x: d.x, y: d.y, b: g * 0.7, h: g * 0.6 })) continue;
      if (SAMMELN.includes(d.art)) {
        dinge.splice(i, 1);
        r.streuen(d.x, d.y, 6, d.art === 'wachtel' ? D.federn : D.krumen, 0.6, 'rund');
        const e = r.treffer(d.x, d.y, d.art === 'wachtel' ? 2 : 1);
        if (e && d.art === 'wachtel') r.plopp(T.wachtel, d.x, d.y - 80, 'perfekt');
      } else if (r.uhr - getroffen > D.blinkenMs / 1000) {
        getroffen = r.uhr;
        r.patzer(gruppe, fussY() - h / 2, T[d.art]);
      }
    }
  }
  function finger(art, x) {
    if (art === 'ab' || art === 'zug' || art === 'schwebt') ziel = x;
  }

  // ---------- Malen ----------
  function hintergrund(c) {
    const S = D.wueste, g = c.createLinearGradient(0, 0, 0, r.ho);
    g.addColorStop(0, S[2]); g.addColorStop(0.4, S[1]); g.addColorStop(1, S[0]);
    c.fillStyle = g; c.fillRect(0, 0, r.br, r.ho);
    const abstand = 90; // Dünenrippen ziehen nach unten mit
    for (let i = -1; i < r.ho / abstand + 1; i++) {
      const y = i * abstand + (weg % abstand);
      c.strokeStyle = D.duene; c.lineWidth = 6; c.beginPath();
      for (let x = 0; x <= r.br + 10; x += 14) { const yy = y + Math.sin(x / 60 + i) * 10; x ? c.lineTo(x, yy) : c.moveTo(x, yy); }
      c.stroke();
      c.strokeStyle = D.duenenHell; c.lineWidth = 2; c.stroke();
    }
  }
  function malen(c) {
    hintergrund(c);
    for (const d of dinge) {
      const g = D.dingB[d.art] * r.br, schweben = d.art === 'manna' && !r.ruhig ? Math.sin(r.uhr * 4 + d.phase) * 3 : 0;
      bildMitte(c, r.B[d.art], d.x, d.y + schweben, g);
    }
    const blinkt = r.uhr - getroffen < D.blinkenMs / 1000 && Math.floor(r.uhr * 10) % 2;
    if (!blinkt) bildUnten(c, r.B.leute, gruppe, fussY() + (r.ruhig ? 0 : Math.abs(Math.sin(r.uhr * 8)) * -3), leuteB());
    const sb = D.saeuleB * r.br; // Wolkensäule oben, halb durchsichtig, damit man darunter sieht
    c.globalAlpha = 0.85; bildUnten(c, r.B.saeule, wolkeX(), r.kopfUnten + (r.B.saeule ? sb * r.B.saeule.height / r.B.saeule.width : sb * 2) * 0.62, sb); c.globalAlpha = 1;
    r.faktorBei(gruppe - 30, fussY() - leuteH() - 40);
  }
  return {
    bilder: D.bilder(r.ev.bilder), neu, schritt, malen, finger,
    test: () => ({ gruppe: () => ({ x: gruppe / r.br, y: fussY() / r.ho }), dinge: () => dinge.map((d) => ({ art: d.art, x: d.x / r.br, y: d.y / r.ho })) }),
  };
}

export const wolkeOeffnen = (ebene, daten, aktionen) => minispielOeffnen(ebene, { ...daten, art: 'wolke' }, aktionen, bauen);
