// LOGIK: Nachrichten im Match-Multiplayer (ab 1.26.0) als kleine Binärpakete. Benutzt vom Handy (matchgast.js) und vom Server (matchraum.js).
// Jede Zahl vom Handy wird beim Lesen auf den erlaubten Bereich begrenzt. Der Stand geht 30-mal je Sekunde an jedes Handy, rund 100 bis 200 Byte.
import { MATCH } from '../inhalte/match.js';
import { RX, RY, sieht, versteckt } from './match.js';

export const VERSION = 241734393; // Handy und Server müssen gleich rechnen: Prüfsumme über alle gemeinsamen Dateien, schreibt „npm run dateien“ (werkzeuge/match/version.mjs)
const ARTEN = Object.keys(MATCH.figuren), BAUTEN = Object.keys(MATCH.spezial).filter((k) => typeof MATCH.spezial[k] === 'object');
const NIE = 65535, F = 256;

// ---------- Handy → Server ----------
// Eine Eingabe je Rechenschritt, mehrere hintereinander in einem Paket. tick = Schritt der ersten (vor dem Start negativ)
export function eingabePacken(tick, liste) {
  const b = new Uint8Array(4 + liste.length * 4), d = new DataView(b.buffer);
  b[0] = 1; d.setInt16(1, tick); b[3] = liste.length;
  liste.forEach((e, i) => { const o = 4 + i * 4; b[o] = (e.lauf & 7) | ((e.feuer & 3) << 3) | ((e.spezial & 3) << 5); b[o + 1] = e.richtung; b[o + 2] = e.ziel; b[o + 3] = e.weit; });
  return b;
}
export function eingabeLesen(b) { // null = kaputt
  if (!(b instanceof Uint8Array) || b.length < 8 || b[0] !== 1 || b[3] < 1 || b[3] > 8 || b.length !== 4 + b[3] * 4) return null;
  const tick = new DataView(b.buffer, b.byteOffset, b.length).getInt16(1), liste = [];
  for (let i = 0; i < b[3]; i++) { const o = 4 + i * 4; liste.push({ lauf: b[o] & 7, feuer: Math.min(2, (b[o] >> 3) & 3), spezial: Math.min(2, (b[o] >> 5) & 3), richtung: b[o + 1], ziel: b[o + 2], weit: Math.min(15, b[o + 3]) }); }
  return { tick, liste };
}

// ---------- Server → Handy ----------
// Der Stand, wie ihn Platz i sehen darf: Wer im Busch versteckt ist, fehlt darin ganz (nur Platz und K.o.s, die kennt jeder).
// t = Schritt (vor dem Start negativ), vorrat = so viele Schritte im Voraus sind seine Eingaben da, ereignisse = seit dem letzten Bild
const klein = (v) => Math.max(0, Math.min(255, Math.round(v)));
export function bildPacken(z, i, t, vorrat, ereignisse) {
  const text = ereignisse.length ? new TextEncoder().encode(JSON.stringify(ereignisse)) : null;
  const b = new Uint8Array(8 + z.p.length * 21 + z.g.length * 13 + z.bauten.length * 13 + z.manna.length * 12 + (text ? text.length : 0)), d = new DataView(b.buffer);
  let o = 0; const acht = (v) => { b[o++] = v; }, sechzehn = (v) => { d.setUint16(o, v); o += 2; };
  acht(2); d.setInt16(o, t); o += 2; d.setInt8(o++, Math.max(-128, Math.min(127, vorrat))); acht((z.ende ? 1 : 0) | (versteckt(z, i) << 1));
  acht(z.p.length | (z.manna.length << 4)); acht(z.g.length); acht(z.bauten.length);
  z.p.forEach((p, j) => {
    const da = sieht(z, i, j); acht((da ? 1 | (p.imSturm ? 2 : 0) | (p.kraft ? 4 : 0) : 0) | (p.platz << 3)); acht(p.ko); if (!da) return;
    sechzehn(p.x * F); sechzehn(p.y * F); acht(p.leben | (p.lauf << 2)); acht(p.blick); acht(p.vorrat | (p.spezial << 4)); acht(klein(p.laden)); acht(klein(p.pause)); acht(p.treffer);
    acht(klein(z.t - p.zuletzt)); acht(klein(p.schutz - z.t)); acht(klein(p.haft - z.t)); acht(p.haftVon < 0 ? 15 : p.haftVon); acht(p.sprung); acht(p.sprungQ); acht(p.sturm);
  });
  for (const g of z.g) { sechzehn(g.id); acht(g.von | (ARTEN.indexOf(g.art) << 4)); acht(g.q); sechzehn((g.zx - RX[g.q] * g.weite) * F); sechzehn((g.zy - RY[g.q] * g.weite) * F); sechzehn(g.seit); sechzehn(g.weite * F); acht(klein(g.traf)); }
  for (const c of z.bauten) { sechzehn(c.id); acht(c.von | (BAUTEN.indexOf(c.art) << 4)); sechzehn(c.x * F); sechzehn(c.y * F); sechzehn(c.seit); sechzehn(c.bis); acht(c.haelt); acht(0); }
  for (const m of z.manna) { sechzehn(m.id); sechzehn(m.x * F); sechzehn(m.y * F); sechzehn(m.ab); sechzehn(m.ox === null ? NIE : m.ox * F); sechzehn(m.oy === null ? NIE : m.oy * F); }
  if (text) { b.set(text, o); o += text.length; }
  return b.subarray(0, o);
}
export function bildLesen(b) { // null = kaputt
  if (!(b instanceof Uint8Array) || b.length < 8 || b[0] !== 2) return null;
  const d = new DataView(b.buffer, b.byteOffset, b.length);
  let o = 1; const acht = () => b[o++], sechzehn = () => { o += 2; return d.getUint16(o - 2); };
  try {
    const t = d.getInt16(1), vorrat = d.getInt8(3), schalter = b[4], n = b[5] & 15, mannas = b[5] >> 4, schuesse = b[6], bauten = b[7], jetzt = Math.max(0, t); o = 8;
    const z = { t, vorrat, ende: (schalter & 1) === 1, auge: (schalter >> 1) & 3, p: [], g: [], bauten: [], manna: [], ereignisse: [] };
    for (let i = 0; i < n; i++) {
      const s = acht(), p = { verdeckt: !(s & 1), imSturm: !!(s & 2), kraft: !!(s & 4), platz: s >> 3, ko: acht() };
      if (!p.verdeckt) {
        p.x = sechzehn() / F; p.y = sechzehn() / F; const l = acht(); p.leben = l & 3; p.lauf = l >> 2; p.blick = acht(); const v = acht(); p.vorrat = v & 15; p.spezial = v >> 4; p.laden = acht(); p.pause = acht(); p.treffer = acht();
        p.zuletzt = jetzt - acht(); const schutz = acht(), haft = acht(); p.schutz = schutz ? jetzt + schutz : -999; p.haft = haft ? jetzt + haft : -999; const von = acht(); p.haftVon = von === 15 ? -1 : von; p.sprung = acht(); p.sprungQ = acht(); p.sturm = acht();
      }
      z.p.push(p);
    }
    for (let i = 0; i < schuesse; i++) { const id = sechzehn(), a = acht(), q = acht(), x0 = sechzehn() / F, y0 = sechzehn() / F, seit = sechzehn(), weite = sechzehn() / F; z.g.push({ id, von: a & 15, art: ARTEN[a >> 4], q, x0, y0, seit, weite, traf: acht() }); }
    for (let i = 0; i < bauten; i++) { const id = sechzehn(), a = acht(), art = BAUTEN[a >> 4], x = sechzehn() / F, y = sechzehn() / F, seit = sechzehn(), bis = sechzehn(), haelt = acht(); acht(); z.bauten.push({ id, von: a & 15, art, x, y, r: MATCH.spezial[art].radius, seit, bis, haelt }); }
    for (let i = 0; i < mannas; i++) { const id = sechzehn(), x = sechzehn() / F, y = sechzehn() / F, ab = sechzehn(), ox = sechzehn(), oy = sechzehn(); z.manna.push({ id, x, y, ab, ox: ox === NIE ? null : ox / F, oy: oy === NIE ? null : oy / F }); }
    if (o > b.length) return null;
    if (o < b.length) z.ereignisse = JSON.parse(new TextDecoder().decode(b.subarray(o)));
    return z;
  } catch { return null; }
}
