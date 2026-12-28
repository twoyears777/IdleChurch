// SYSTEM: Bedienung des Match-Spiels (ab 1.26.0): linker Daumen läuft, rechter zielt. Finger, Maus und Tastatur.
// Das Match liegt immer quer (Lukas 26.12.2026: „Es soll gar kein Hochkantmodus geben“). Hält die App selbst das Hochformat fest
// (Homebildschirm-App), dreht js/match.js die Bühne per CSS um 90 Grad – dann werden hier die Fingerpunkte mitgedreht.
import { MATCH_BEDIENUNG as M } from '../../design/match.js';

// Fingerpunkt auf dem Bildschirm → Punkt auf der (evtl. gedrehten) Bühne
export const punktUmrechnen = (x, y, gedreht, fensterBreite) => (gedreht ? [y, fensterBreite - x] : [x, y]);

// Zittern des Daumens glätten (Winkel im Bogenmaß, dt in s): kleine Abweichungen kommen langsam nach, große sofort
export function winkelGlaetten(alt, neu, dt) {
  if (alt === null) return neu;
  const ab = neu - alt - 2 * Math.PI * Math.round((neu - alt) / (2 * Math.PI)), weit = Math.abs(ab);
  return weit > M.sprung ? neu : alt + ab * (1 - Math.exp(-dt * (M.ruheRate + M.eilRate * weit)));
}

// Liefert { stand, loesen, leeren, ab }. stand.lauf/stand.ziel = Ausschlag in Bühnen-Pixeln, beiSchuss({ art, dx, dy, tippen }) beim Loslassen
export function steuerungEinrichten(buehne, { gedreht, spezialMitte, spezialBereit, beiSchuss, beiTaste }) {
  const stand = { lauf: null, ziel: null }; // lauf = { x0, y0, dx, dy }, ziel = { x0, y0, dx, dy, spezial, zieht }
  const finger = new Map(); // pointerId → 'lauf' | 'ziel'
  const tasten = new Set();
  const punkt = (e) => punktUmrechnen(e.clientX, e.clientY, gedreht(), innerWidth);
  const frei = (art) => { for (const a of finger.values()) if (a === art) return false; return true; };

  const auf = (e) => {
    if (e.target.closest?.('button, [data-match-ebene]')) return;
    e.preventDefault();
    const [x, y] = punkt(e);
    if (e.pointerType === 'mouse') { // Computer: links tippen/ziehen = schießen, rechte Maustaste = Spezial
      finger.set(e.pointerId, 'ziel'); stand.ziel = { x0: x, y0: y, dx: 0, dy: 0, spezial: e.button === 2 && spezialBereit(), zieht: false };
    } else if (x < buehne.clientWidth * M.linksAnteil) {
      if (!frei('lauf')) return;
      finger.set(e.pointerId, 'lauf'); stand.lauf = { x0: x, y0: y, dx: 0, dy: 0 };
    } else {
      const [sx, sy] = spezialMitte(), amSpezial = Math.hypot(x - sx, y - sy) < M.spezialGross;
      if (!frei('ziel')) { if (amSpezial) beiSchuss({ spezial: true, tippen: true, dx: 0, dy: 0 }); return; } // ein dritter Finger auf dem Spezialknopf, während der Daumen noch zielt
      if (amSpezial && !spezialBereit()) { beiSchuss({ spezial: true, tippen: true, dx: 0, dy: 0 }); return; } // noch nicht voll: der Knopf wackelt
      finger.set(e.pointerId, 'ziel'); stand.ziel = { x0: x, y0: y, dx: 0, dy: 0, spezial: amSpezial, zieht: false };
    }
  };
  const zieht = (e) => {
    const art = finger.get(e.pointerId);
    if (!art || !stand[art]) return;
    e.preventDefault();
    const s = stand[art], [x, y] = punkt(e);
    s.dx = x - s.x0; s.dy = y - s.y0;
    const weit = Math.hypot(s.dx, s.dy);
    if (art === 'ziel' && weit > M.zielenAb) s.zieht = true;
    if (weit > M.radius && e.pointerType !== 'mouse') { // der Stick kommt mit, damit der Daumen nie „aus dem Kreis“ rutscht
      s.x0 = x - s.dx / weit * M.radius; s.y0 = y - s.dy / weit * M.radius; s.dx = x - s.x0; s.dy = y - s.y0;
    }
  };
  const weg = (e, abbruch = false) => {
    const art = finger.get(e.pointerId);
    if (!art) return;
    finger.delete(e.pointerId);
    const s = stand[art]; stand[art] = null;
    if (art !== 'ziel' || !s || abbruch) return;
    if (s.zieht && Math.hypot(s.dx, s.dy) <= M.zielenAb) return; // zurück in die Mitte gezogen = doch nicht schießen
    beiSchuss({ spezial: s.spezial, tippen: !s.zieht, dx: s.dx, dy: s.dy });
  };
  const LAUFTASTEN = { w: [0, -1], ArrowUp: [0, -1], s: [0, 1], ArrowDown: [0, 1], a: [-1, 0], ArrowLeft: [-1, 0], d: [1, 0], ArrowRight: [1, 0] };
  const tastenLauf = () => {
    let dx = 0, dy = 0;
    for (const t of tasten) { dx += LAUFTASTEN[t][0]; dy += LAUFTASTEN[t][1]; }
    stand.lauf = dx || dy ? { x0: 0, y0: 0, dx: dx * M.voll, dy: dy * M.voll, taste: true } : null;
  };
  const taste = (e) => {
    const t = e.key.length === 1 ? e.key.toLowerCase() : e.key;
    if (LAUFTASTEN[t]) {
      if (e.type === 'keydown') tasten.add(t); else tasten.delete(t);
      tastenLauf(); e.preventDefault();
    } else if (e.type === 'keydown' && !e.repeat && (t === ' ' || t === 'e')) {
      if (e.target.closest?.('button')) return;
      e.preventDefault(); beiSchuss({ spezial: t === 'e', tippen: true, dx: 0, dy: 0 });
    } else if (e.type === 'keydown' && t === 'Escape') beiTaste('pause');
  };
  const leeren = () => { finger.clear(); tasten.clear(); stand.lauf = null; stand.ziel = null; };
  const abbruch = (e) => weg(e, true);
  const nichts = (e) => { if (!e.target.closest?.('button, [data-match-ebene]')) e.preventDefault(); }; // kein Zurückwischen, Zoomen oder Lupe während der Runde; Menüs dürfen scrollen, falls das Handy sehr klein ist

  buehne.addEventListener('pointerdown', auf);
  buehne.addEventListener('touchstart', nichts, { passive: false });
  buehne.addEventListener('contextmenu', nichts);
  window.addEventListener('pointermove', zieht, { passive: false });
  window.addEventListener('pointerup', weg);
  window.addEventListener('pointercancel', abbruch);
  window.addEventListener('keydown', taste);
  window.addEventListener('keyup', taste);
  window.addEventListener('blur', leeren);
  const ab = () => {
    leeren();
    buehne.removeEventListener('pointerdown', auf); buehne.removeEventListener('touchstart', nichts); buehne.removeEventListener('contextmenu', nichts);
    window.removeEventListener('pointermove', zieht); window.removeEventListener('pointerup', weg); window.removeEventListener('pointercancel', abbruch);
    window.removeEventListener('keydown', taste); window.removeEventListener('keyup', taste); window.removeEventListener('blur', leeren);
  };
  return { stand, leeren, ab };
}
