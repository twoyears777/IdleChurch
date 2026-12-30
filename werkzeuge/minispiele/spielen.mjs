// Spielt die Minispiele der Events ab 1.33.0 (David, Speisung, Jona; ab 1.34.0 Josef, Kana, Rotes Meer) im Browser durch und macht Bilder: je Spiel einmal alle Leben
// verlieren (Fenster „vorbei“), dann mit einem einfachen Bot bis die Quest voll ist (Fenster „fertig“). Prüft, dass Treffer zählen,
// das Fenster wieder zugeht und keine Fehler in der Konsole stehen. Nachbau von werkzeuge/babel/spielen.mjs.
// Aufruf: node werkzeuge/minispiele/spielen.mjs <zielordner> <event-id> [breite=390] [höhe=844] [spiel] [bis=fertig|n]
import { join } from 'node:path';
import { mkdirSync } from 'node:fs';
import { starten } from './starten.mjs';
import { eventFuer } from '../../js/inhalte/events/index.js';

const [ziel, ID, breite = 390, hoehe = 844, nur = '', bis = 'fertig'] = process.argv.slice(2);
const E = eventFuer(ID);
if (!ziel || !E) { console.error('Aufruf: node werkzeuge/minispiele/spielen.mjs <zielordner> <event-id> [breite] [höhe] [spiel] [bis]'); process.exit(1); }
mkdirSync(ziel, { recursive: true });
const SPIELE = E.quests.map((q) => q.art).filter((a) => a !== 'schlitten');
const { s, fehler, zu } = await starten({ id: ID, breite, hoehe });
const bild = (n) => s.screenshot({ path: join(ziel, `${E.bilder}-${breite}-${n}.png`) });
const pruefen = (ok, text) => { if (!ok) fehler.push('Falsch: ' + text); };
const warten = (ms) => s.waitForTimeout(ms);
const lage = () => s.evaluate(() => {
  const w = document.querySelector('.minispiel'), m = w?.minispiel;
  if (!m) return null;
  const b = w.querySelector('.turm-bild').getBoundingClientRect();
  return { zustand: m.zustand(), stand: m.stand(), x: b.left, y: b.top, br: b.width, ho: b.height, kopf: m.r.kopfUnten };
});
const hook = (name, ...args) => s.evaluate(([n, a]) => document.querySelector('.minispiel').minispiel.spiel[n](...a), [name, args]);
const px = (l, p) => ({ x: l.x + p.x * l.br, y: l.y + p.y * l.ho });

// ---------- Bots: ein Zug je Aufruf; daneben = absichtlich schlecht spielen ----------
const BOTS = {
  async schleuder(l, daneben) {
    if (await hook('fliegt')) return warten(80);
    const ziele = await hook('ziele');
    if (!ziele.length && !daneben) return warten(120);
    // Wurf im Browser durchrechnen (gleiche Regeln wie das Spiel), bis der Bogen einen Krug trifft
    const zug = await s.evaluate(async ([daneben]) => {
      const L = await import('/js/logik/minispiele.js'), D = (await import('/design/minispiele.js')).SCHLEUDER;
      const m = document.querySelector('.minispiel').minispiel, r = m.r, h = m.spiel.hand(), max = D.zugMax * r.br;
      const ziele = m.spiel.ziele().sort((a, b) => Number(b.gold) - Number(a.gold));
      if (daneben) return { dx: max * 0.9, dy: max * 0.3 };
      for (const z of ziele) for (let dy = max * 0.2; dy <= max; dy += max / 30) for (let dx = -max; dx <= max; dx += max / 30) {
        const v = L.schleuderWurf(dx, dy, max, r.W.wurf * r.ho);
        if (!v) continue;
        const x0 = h.x * r.br + dx, y0 = h.y * r.ho + 34 + dy;
        for (let t = 0; t < 2.5; t += 0.01) {
          const o = L.flugOrt(x0, y0, v, r.W.schwere * r.ho, t);
          if (Math.hypot(o.x - z.x * r.br, o.y - z.y * r.ho) < D.krugB * r.br * 0.25) return { dx, dy };
          if (o.y > r.ho) break;
        }
      }
      return null;
    }, [daneben]);
    if (!zug) return warten(150);
    const a = { x: l.x + l.br * 0.5, y: l.y + l.ho * 0.75 };
    await s.mouse.move(a.x, a.y); await s.mouse.down();
    await s.mouse.move(a.x + zug.dx, a.y + zug.dy, { steps: 4 }); await s.mouse.up();
    return warten(120);
  },
  async schafe(l, daneben) {
    const sch = await hook('schafe'), tor = await hook('tor'), raeuber = await hook('raeuber');
    let p;
    if (daneben) p = { x: 0.5, y: 0.95 };
    else if (raeuber.length) p = raeuber[0];
    else if (sch.length) {
      const s0 = sch.sort((a, b) => Math.hypot(a.x - tor.x, a.y - tor.y) - Math.hypot(b.x - tor.x, b.y - tor.y))[0];
      const dx = s0.x - tor.x, dy = (s0.y - tor.y) * l.ho / l.br, d = Math.hypot(dx, dy) || 1;
      p = { x: s0.x + dx / d * 0.13, y: s0.y + dy / d * 0.13 * l.br / l.ho };
    } else p = { x: 0.5, y: 0.9 };
    const q = px(l, p);
    await s.mouse.move(q.x, q.y, { steps: 3 }); await s.mouse.down(); // Finger bleibt auf dem Glas (David folgt nur gedrückt)
    return warten(60);
  },
  async brot(l, daneben) {
    const teile = await hook('teile');
    const ziel = teile.filter((t) => (daneben ? t.art === 'stein' : t.art !== 'stein') && t.y < 0.85 && t.y > 0.15)[0];
    if (!ziel) return warten(60);
    const m = px(l, ziel);
    await s.mouse.move(m.x - 60, m.y - 30); await s.mouse.down();
    await s.mouse.move(m.x + 60, m.y + 30, { steps: 6 }); await s.mouse.up();
    return warten(40);
  },
  async satt(l, daneben) {
    const w = (await hook('wuensche'))[0];
    if (!w) return warten(150);
    const korb = px(l, await hook('korb', daneben ? (w.will === 'brot' ? 'fisch' : 'brot') : w.will)), z = px(l, w);
    await s.mouse.move(korb.x, korb.y); await s.mouse.down();
    await s.mouse.move(z.x, z.y, { steps: 8 }); await s.mouse.up();
    return warten(daneben ? 700 : 100);
  },
  async ladung(l, daneben) {
    const teile = await hook('teile');
    const t = teile.find((x) => (daneben ? x.art === 'fass' : x.art === 'kiste'));
    if (!t) return warten(daneben ? 50 : 120);
    const a = px(l, t), seite = t.x < 0.5 ? -1 : 1;
    await s.mouse.move(a.x, a.y); await s.mouse.down();
    await s.mouse.move(a.x + seite * l.br * 0.35, a.y - 40, { steps: 3 }); await s.mouse.up();
    return warten(80);
  },
  async tauchen(l, daneben) {
    const wal = await hook('wal'), dinge = await hook('dinge');
    const fisch = dinge.filter((d) => d.art === 'fisch' && d.x > 0.2).sort((a, b) => a.x - b.x)[0];
    const hinder = dinge.filter((d) => d.art !== 'fisch' && d.x > 0.1 && d.x < 0.6);
    let ziel = fisch ? fisch.y : 0.55;
    for (const h of hinder) {
      if (h.art === 'netz') ziel = Math.max(ziel, 0.8);
      if (h.art === 'fels') ziel = Math.min(ziel, 0.35);
      if (h.art === 'qualle' && Math.abs(ziel - h.y) < 0.12) ziel = h.y < 0.5 ? h.y + 0.2 : h.y - 0.2;
    }
    if (daneben) ziel = dinge.find((d) => d.art !== 'fisch' && d.x > 0.2)?.y ?? 0.5;
    const m = { x: l.x + l.br / 2, y: l.y + l.ho / 2 };
    if (wal.y < ziel - 0.01) { await s.mouse.move(m.x, m.y); await s.mouse.down(); await warten(50); await s.mouse.up(); } else await warten(50);
  },
  // ---------- ab 1.34.0: Josef, Kana, Rotes Meer ----------
  async traum(l, daneben) {
    if (await hook('phase') !== 'eingabe') return warten(80);
    const folge = await hook('folge'), pos = await hook('pos'), k = await hook('kacheln');
    const p = px(l, k[daneben ? (folge[pos] + 1) % k.length : folge[pos]]);
    await s.mouse.click(p.x, p.y);
    return warten(120);
  },
  async korn(l, daneben) {
    const d = (await hook('dinge')).filter((x) => x.y > l.kopf / l.ho + 0.05).sort((a, b) => b.y - a.y)[0];
    if (!d) return warten(60);
    const p = px(l, d), seite = daneben ? -d.seite : d.seite;
    await s.mouse.move(p.x, p.y); await s.mouse.down();
    await s.mouse.move(p.x + seite * l.br * 0.2, p.y, { steps: 3 }); await s.mouse.up();
    return warten(60);
  },
  async kruege(l, daneben) {
    const k = await hook('krug');
    if (k.phase !== 'bereit') return warten(60);
    const m = { x: l.x + l.br / 2, y: l.y + l.ho * 0.6 }, bisStand = daneben ? 1.2 : k.mitte - 0.025;
    await s.mouse.move(m.x, m.y); await s.mouse.down();
    for (const t0 = Date.now(); Date.now() - t0 < 8000;) { const q = await hook('krug'); if (q.phase !== 'giessen' || q.stand >= bisStand) break; await warten(8); }
    await s.mouse.up();
    return warten(100);
  },
  async tanz(l, daneben) {
    const n = (await hook('noten')).sort((a, b) => a.bis - b.bis)[0];
    if (!n || daneben) return warten(daneben ? 200 : 30);
    if (n.bis > 0.05) return warten(Math.min(200, (n.bis - 0.03) * 1000));
    const p = px(l, { x: n.x, y: (await hook('linie')).y });
    await s.mouse.click(p.x, p.y);
    return warten(10);
  },
  async meer(l, daneben) {
    const w = (await hook('wellen')).sort((a, b) => b.p - a.p)[0];
    if (!w || daneben) return warten(daneben ? 200 : 60);
    const p = px(l, w), d = w.seite * l.br * 0.25;
    await s.mouse.move(p.x - d * 0.4, p.y); await s.mouse.down();
    await s.mouse.move(p.x + d, p.y, { steps: 4 }); await s.mouse.up();
    return warten(40);
  },
  async wolke(l, daneben) {
    const g = await hook('gruppe'), dinge = await hook('dinge'), sammeln = (d) => ['manna', 'wachtel'].includes(d.art);
    const vorne = dinge.filter((d) => d.y < g.y - 0.02 && d.y > g.y - 0.5), hinder = vorne.filter((d) => !sammeln(d));
    const frei = (x) => !hinder.some((h) => Math.abs(h.x - x) < 0.22 && h.y > g.y - 0.35);
    let x = g.x;
    if (daneben) x = hinder.sort((a, b) => b.y - a.y)[0]?.x ?? g.x;
    else {
      x = vorne.filter(sammeln).sort((a, b) => b.y - a.y).find((k) => frei(k.x))?.x ?? g.x;
      if (!frei(x)) x = [0.2, 0.5, 0.8].find(frei) ?? x;
    }
    const p = px(l, { x, y: 0.8 });
    await s.mouse.move(p.x, p.y, { steps: 2 }); await s.mouse.down(); // Finger bleibt drauf, die Gruppe folgt
    return warten(50);
  },
};

async function spielen(art, daneben, n) {
  const start = Date.now();
  let l = await lage();
  const anfang = l.stand;
  while (Date.now() - start < (daneben ? 120000 : 240000)) {
    l = await lage();
    if (!l || l.zustand !== 'spielt') break;
    if (!daneben && n && l.stand - anfang >= n) break;
    await BOTS[art](l, daneben);
  }
  await s.mouse.up();
  l = await lage();
  return l ? `${l.zustand} ${l.stand}/${E.quests.find((q) => q.art === art).ziel} nach ${Math.round((Date.now() - start) / 1000)} s` : 'zu';
}

try {
  await s.waitForSelector(`html[data-event="${E.bilder}"] .quest`, { timeout: 25000 });
  await warten(2500); await bild('01-map');
  for (const art of SPIELE) {
    if (nur && nur !== art) continue;
    const i = E.quests.findIndex((q) => q.art === art);
    await s.locator('.quest').nth(i).click({ force: true });
    await s.waitForSelector('.minispiel'); await warten(900); await bild(`${art}-1-start`);
    const vorher = (await lage()).stand;
    console.log(art, 'gut', await spielen(art, false, 6)); await bild(`${art}-2-laeuft`);
    pruefen((await lage()).stand > vorher, art + ': Treffer zählen');
    console.log(art, 'daneben', await spielen(art, true)); await warten(1300); await bild(`${art}-3-vorbei`);
    pruefen(!(await s.locator('.turm-ende').isHidden()), art + ': Fenster „vorbei“');
    await s.locator('.turm-nochmal').click({ force: true }); await warten(500);
    if (bis === 'fertig') {
      console.log(art, 'bis voll', await spielen(art, false, 0)); await warten(1800); await bild(`${art}-4-ende`);
      pruefen(!(await s.locator('.turm-ende').isHidden()), art + ': Endfenster');
    }
    if (await s.locator('.turm-ende').isHidden()) await s.locator('.turm-kopf .schliessen').click({ force: true });
    else await s.locator('.turm-zu').click({ force: true });
    await warten(400);
    pruefen(await s.locator('.minispiel').count() === 0, art + ': Fenster zu');
  }
  await bild('99-map-danach');
} finally {
  console.log(fehler.length ? 'FEHLER:\n' + [...new Set(fehler)].filter((f) => !/404: .*\/(assets\/events\/|assets\/deko\/)/.test(f)).join('\n') : 'keine Fehler');
  await zu();
}
