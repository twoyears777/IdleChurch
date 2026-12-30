// ANSICHT: Minispiel „Schafe treiben“ (Event David gegen Goliath, ab 1.33.0, Wunsch Lukas 30.12.2026). Wiese von schräg oben, oben
// der Steinpferch mit Tor. Der Finger ist David mit dem Hirtenstab: Die Schafe laufen vor ihm weg. Jedes Schaf, das durchs Tor in
// den Pferch läuft, zählt. Von der Seite kommen Löwe und Bär (1. Samuel 17,34): Geht David auf sie zu, hauen sie ab; erwischen
// sie ein Schaf, kostet das ein Leben. Rahmen: js/ansicht/minispiel.js, Regeln: js/logik/minispiele.js, Farben/Maße:
// design/minispiele.js (SCHAFE), Werte: event.schafe, Texte: eventTexte(event).schafe.
import { SCHAFE as D } from '../../../design/minispiele.js';
import { spielTempo, flucht, imTor } from '../../logik/minispiele.js';
import { minispielOeffnen, bildUnten, zwischen } from '../minispiel.js';
import { zufallAus } from '../../logik/zufall.js';

const TAU = Math.PI * 2;

function bauen(r) {
  const W = r.W, T = r.T;
  let schafe, raeuber, hirte, ziel, naechsterRaeuber, naechstesSchaf, blumen = [];
  const pferch = () => {
    const b = D.pferchB * r.br, h = r.B.pferch ? b * r.B.pferch.height / r.B.pferch.width : b * 0.6, oben = r.kopfUnten + D.pferchAbstand;
    return { x: r.br / 2, oben, unten: oben + h, b, h };
  };
  const tor = () => { const p = pferch(); return { x: p.x, y: p.unten - p.h * D.tor[1] / 2, b: p.b * D.tor[0], h: p.h * D.tor[1] }; };
  const schafB = () => D.schafB * r.br;

  function messen() { // Blumen auf der Wiese, fest je Größe (sonst flimmern sie)
    const z = zufallAus(7);
    blumen = Array.from({ length: 46 }, () => ({ x: z() * r.br, y: r.kopfUnten + z() * (r.ho - r.kopfUnten), f: D.blumen[Math.floor(z() * D.blumen.length)], s: 2 + z() * 2.5 }));
  }
  function neu() {
    schafe = []; raeuber = [];
    hirte = { x: r.br / 2, y: r.ho * 0.86, bob: 0 }; ziel = { x: hirte.x, y: hirte.y };
    naechsterRaeuber = r.uhr + spielTempo(W, 0).raeuberSek; naechstesSchaf = r.uhr;
    if (!blumen.length) messen();
  }
  // Neues Schaf läuft von links oder rechts auf die Wiese (untere Hälfte)
  function schafSetzen() {
    const links = Math.random() < 0.5, sb = schafB();
    schafe.push({ x: links ? -sb * 0.4 : r.br + sb * 0.4, y: r.ho * zwischen(D.schafKommt), vx: 0, vy: 0, wx: links ? 3.5 : -3.5, wy: 0, wechsel: r.uhr + 1.3, rein: 0, spiegeln: !links, phase: Math.random() * TAU, neu: true });
  }
  function raeuberSetzen(tempo) {
    const links = Math.random() < 0.5;
    raeuber.push({ art: Math.random() < 0.5 ? 'loewe' : 'baer', x: links ? -r.br * 0.12 : r.br * 1.12, y: r.ho * zwischen([0.55, 0.88]), flieht: false, satt: false, tempo: tempo.raeuberTempo * r.br, gescheucht: false });
  }

  function schritt(dt) {
    const tempo = spielTempo(W, r.lauf.treffer), p = pferch(), t = tor(), sb = schafB();
    hirte.x += (ziel.x - hirte.x) * Math.min(1, dt * W.folgen);
    hirte.y += (ziel.y - hirte.y) * Math.min(1, dt * W.folgen);
    hirte.bob += dt * Math.hypot(ziel.x - hirte.x, ziel.y - hirte.y) * 0.08;
    if (r.zustand === 'spielt') {
      if (schafe.filter((s) => !s.rein).length < Math.round(tempo.schafe) && r.uhr >= naechstesSchaf) { schafSetzen(); naechstesSchaf = r.uhr + W.neuSek; }
      if (r.uhr >= naechsterRaeuber && raeuber.filter((x) => !x.flieht).length < W.raeuberMax) { raeuberSetzen(tempo); naechsterRaeuber = r.uhr + tempo.raeuberSek * zwischen([0.8, 1.2]); }
    }
    // Schafe: bummeln, fliehen vor David, schubsen sich, gehen durchs Tor
    for (let i = schafe.length - 1; i >= 0; i--) {
      const s = schafe[i];
      if (s.rein) { s.rein += dt; s.y -= dt * sb * 1.6; if (s.rein > 0.7) schafe.splice(i, 1); continue; }
      if (r.uhr > s.wechsel) { const w = Math.random() * TAU; s.wx = Math.cos(w); s.wy = Math.sin(w) * 0.7 - 0.25; s.wechsel = r.uhr + zwischen([1, 2.2]); }
      const f = flucht(s.x - hirte.x, s.y - hirte.y, W.fluchtRadius * r.br);
      let ax = s.wx * tempo.wandern * r.br + f.x * W.fluchtTempo * r.br, ay = s.wy * tempo.wandern * r.br + f.y * W.fluchtTempo * r.br;
      for (const o of schafe) { // nicht übereinander
        if (o === s || o.rein) continue;
        const dx = s.x - o.x, dy = s.y - o.y, d = Math.hypot(dx, dy);
        if (d > 0 && d < sb * 0.75) { ax += dx / d * r.br * 0.25; ay += dy / d * r.br * 0.25; }
      }
      if (s.neu) { // ab 1.34.0 (Prüfung): erst ganz auf die Wiese; Flucht oder Bummeln nach außen zählt noch nicht (sonst bleibt es unsichtbar draußen)
        const rein = s.x < r.br / 2 ? 1 : -1;
        if (Math.sign(ax) !== rein) ax = rein * tempo.wandern * r.br * 3.5;
      }
      s.vx += (ax - s.vx) * Math.min(1, dt * 5); s.vy += (ay - s.vy) * Math.min(1, dt * 5);
      s.x += s.vx * dt; s.y += s.vy * dt;
      if (Math.abs(s.vx) > 6) s.spiegeln = s.vx < 0;
      if (s.neu && s.x > sb * 0.4 && s.x < r.br - sb * 0.4) s.neu = false;
      s.x = s.neu ? Math.min(r.br + sb * 0.4, Math.max(-sb * 0.4, s.x)) : Math.min(r.br - sb * 0.4, Math.max(sb * 0.4, s.x));
      if (s.y > r.ho * D.schafUnten) { s.y = r.ho * D.schafUnten; s.vy = Math.min(0, s.vy); } // unten bleibt Platz für David
      if (r.zustand === 'spielt' && imTor(s.x, s.y, t)) { // rein in den Pferch!
        s.rein = 0.001; s.x = t.x + (s.x - t.x) * 0.5;
        r.treffer(s.x, s.y, 1, D.wolle);
        continue;
      }
      if (s.y < p.unten && Math.abs(s.x - t.x) > t.b / 2) s.y = p.unten; // Mauer: am Pferch nur durchs Tor
      if (s.y < p.unten + sb * 0.5 && Math.abs(s.x - t.x) > t.b * 0.3) s.x += Math.sign(t.x - s.x) * r.br * W.trichter * dt; // an der Mauer entlang zum Tor
      if (s.y < p.oben) s.y = p.oben;
    }
    // Löwe und Bär: auf das nächste Schaf los, vor David weg
    for (let i = raeuber.length - 1; i >= 0; i--) {
      const x = raeuber[i];
      if (!x.flieht && Math.hypot(x.x - hirte.x, x.y - hirte.y) < W.scheuchRadius * r.br) {
        x.flieht = true;
        if (!x.gescheucht) { x.gescheucht = true; r.plopp(T.husch, x.x, x.y - 60); r.klang('rittTreffer'); }
      }
      if (x.flieht) {
        const w = x.x < r.br / 2 ? -1 : 1;
        x.x += w * x.tempo * 1.8 * dt;
        if (x.x < -r.br * 0.3 || x.x > r.br * 1.3) raeuber.splice(i, 1);
        continue;
      }
      const beute = schafe.filter((s) => !s.rein).sort((a, b) => Math.hypot(a.x - x.x, a.y - x.y) - Math.hypot(b.x - x.x, b.y - x.y))[0];
      if (!beute) continue;
      const dx = beute.x - x.x, dy = beute.y - x.y, d = Math.hypot(dx, dy);
      x.spiegeln = dx < 0;
      if (d < D.raeuberB * r.br * 0.35) {
        schafe.splice(schafe.indexOf(beute), 1);
        x.flieht = true; x.gescheucht = true;
        r.patzer(beute.x, beute.y, x.art === 'loewe' ? T.loewe : T.baer, D.wolle);
        continue;
      }
      x.x += dx / d * x.tempo * dt; x.y += dy / d * x.tempo * dt;
    }
  }
  function finger(art, x, y) {
    if (art === 'schwebt') return;
    ziel = { x: Math.min(r.br * 0.96, Math.max(r.br * 0.04, x)), y: Math.min(r.ho * 0.98, Math.max(pferch().unten + 20, y)) };
  }

  // ---------- Malen ----------
  function wiese(c) {
    const g = c.createLinearGradient(0, 0, 0, r.ho);
    g.addColorStop(0, D.huegel[1]); g.addColorStop(1, D.wiese);
    c.fillStyle = g; c.fillRect(0, 0, r.br, r.ho);
    for (const b of blumen) { // kleine Blumen: vier Blütenblätter und ein gelber Punkt
      c.fillStyle = b.f; c.beginPath();
      for (let i = 0; i < 4; i++) { const w = i * Math.PI / 2 + 0.4; c.moveTo(b.x + Math.cos(w) * b.s, b.y + Math.sin(w) * b.s); c.arc(b.x + Math.cos(w) * b.s, b.y + Math.sin(w) * b.s, b.s * 0.7, 0, TAU); }
      c.fill(); c.fillStyle = D.blumenMitte; c.beginPath(); c.arc(b.x, b.y, b.s * 0.55, 0, TAU); c.fill();
    }
  }
  function figuren(c) {
    const p = pferch(), sb = schafB(), liste = [];
    for (const s of schafe) liste.push({ y: s.y, malen: () => {
      if (s.rein) c.globalAlpha = Math.max(0, 1 - s.rein / 0.7);
      const hopp = r.ruhig ? 0 : Math.abs(Math.sin(r.uhr * 11 + s.phase)) * Math.min(4, Math.hypot(s.vx, s.vy) * 0.05);
      c.fillStyle = D.schatten; c.beginPath(); c.ellipse(s.x, s.y, sb * 0.34, sb * 0.1, 0, 0, TAU); c.fill();
      bildUnten(c, r.B.schaf, s.x, s.y - hopp, sb, s.spiegeln);
      c.globalAlpha = 1;
    } });
    for (const x of raeuber) liste.push({ y: x.y, malen: () => {
      const w = D.raeuberB * r.br;
      c.fillStyle = D.schatten; c.beginPath(); c.ellipse(x.x, x.y, w * 0.36, w * 0.1, 0, 0, TAU); c.fill();
      bildUnten(c, r.B[x.art], x.x, x.y - (r.ruhig ? 0 : Math.abs(Math.sin(r.uhr * 9)) * 3), w, x.flieht ? x.x < r.br / 2 : x.spiegeln);
    } });
    liste.push({ y: hirte.y, malen: () => {
      const w = D.hirteB * r.br;
      c.strokeStyle = D.hirtenKreis; c.lineWidth = 3; c.setLineDash([6, 8]);
      c.beginPath(); c.arc(hirte.x, hirte.y - 6, W.fluchtRadius * r.br * 0.55, 0, TAU); c.stroke(); c.setLineDash([]);
      c.fillStyle = D.schatten; c.beginPath(); c.ellipse(hirte.x, hirte.y, w * 0.3, w * 0.1, 0, 0, TAU); c.fill();
      bildUnten(c, r.B.hirte, hirte.x, hirte.y - (r.ruhig ? 0 : Math.abs(Math.sin(hirte.bob)) * 4), w, ziel.x < hirte.x - 4);
    } });
    for (const [bx, by] of D.bueschE) liste.push({ y: by * r.ho, malen: () => bildUnten(c, r.B.busch, bx * r.br, by * r.ho, D.buschB * r.br) });
    liste.sort((a, b) => a.y - b.y);
    bildUnten(c, r.B.pferch, p.x, p.unten, p.b);
    for (const f of liste) f.malen();
    r.faktorBei(hirte.x, hirte.y - D.hirteB * r.br * 1.5 - 20);
  }
  function malen(c) { wiese(c); figuren(c); }
  return {
    bilder: D.bilder(r.ev.bilder), neu, schritt, malen, finger, messen,
    test: () => ({ schafe: () => schafe.filter((s) => !s.rein).map((s) => ({ x: s.x / r.br, y: s.y / r.ho })), tor: () => { const t = tor(); return { x: t.x / r.br, y: t.y / r.ho }; }, raeuber: () => raeuber.filter((x) => !x.flieht).map((x) => ({ x: x.x / r.br, y: x.y / r.ho })) }),
  };
}

export const schafeOeffnen = (ebene, daten, aktionen) => minispielOeffnen(ebene, { ...daten, art: 'schafe' }, aktionen, bauen);
