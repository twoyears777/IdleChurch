// Nachrichten als kleine Binärpakete. Jede Zahl vom Handy wird beim Lesen auf den erlaubten Bereich begrenzt.
import { NAMEN } from './kern.mjs';
export const VERSION = 1;
export function eingabePacken(tick, liste) { const b = new Uint8Array(6 + liste.length * 3), d = new DataView(b.buffer); b[0] = 1; d.setUint32(1, tick); b[5] = liste.length; liste.forEach((e, i) => { b[6 + i * 3] = (e.lauf & 7) | ((e.feuer & 3) << 3); b[7 + i * 3] = e.richtung; b[8 + i * 3] = e.ziel; }); return b; }
export function eingabeLesen(b) { // null = kaputt
  if (!(b instanceof Uint8Array) || b.length < 9 || b[0] !== 1 || b[5] < 1 || b[5] > 8 || b.length !== 6 + b[5] * 3) return null;
  const d = new DataView(b.buffer, b.byteOffset, b.length), liste = []; for (let i = 0; i < b[5]; i++) liste.push({ lauf: b[6 + i * 3] & 7, feuer: Math.min(2, (b[6 + i * 3] >> 3) & 3), richtung: b[7 + i * 3], ziel: b[8 + i * 3] }); return { tick: d.getUint32(1), liste };
}
export function bildPacken(z, vorrat, schuesse, blick) {
  const n = z.p.length, b = new Uint8Array(12 + n * 11 + 2 + schuesse.length * 12 + z.manna.length * 6), d = new DataView(b.buffer); let o = 0;
  b[o++] = 2; d.setUint32(o, z.t); o += 4; d.setInt8(o++, Math.max(-128, Math.min(127, vorrat))); b[o++] = n; b[o++] = z.ende ? 1 : 0; d.setUint32(o, z.saat >>> 0); o += 4;
  z.p.forEach((p, i) => { d.setUint16(o, p.x * 256); d.setUint16(o + 2, p.y * 256); d.setUint16(o + 4, Math.max(0, Math.round(p.hp * 64))); b[o + 6] = p.manna; b[o + 7] = p.platz | (p.schuss << 4); b[o + 8] = p.laden; b[o + 9] = p.ko; b[o + 10] = blick[i] || 0; o += 11; });
  b[o++] = schuesse.length; b[o++] = z.manna.length;
  for (const g of schuesse) { d.setUint32(o, g.seit); d.setUint16(o + 4, g.x0 * 256); d.setUint16(o + 6, g.y0 * 256); b[o + 8] = g.w; b[o + 9] = g.von | (NAMEN.indexOf(g.art) << 4); d.setUint16(o + 10, g.id & 65535); o += 12; }
  for (const m of z.manna) { d.setUint16(o, m.x * 256); d.setUint16(o + 2, m.y * 256); d.setUint16(o + 4, m.id & 65535); o += 6; }
  return b;
}
export function bildLesen(b) {
  const d = new DataView(b.buffer, b.byteOffset, b.length); let o = 1; const z = { t: d.getUint32(o), vorrat: d.getInt8(o + 4), ende: b[o + 6] === 1, p: [], g: [], manna: [] }, n = b[o + 5]; o += 11;
  for (let i = 0; i < n; i++, o += 11) z.p.push({ x: d.getUint16(o) / 256, y: d.getUint16(o + 2) / 256, hp: d.getUint16(o + 4) / 64, manna: b[o + 6], platz: b[o + 7] & 15, schuss: b[o + 7] >> 4, laden: b[o + 8], ko: b[o + 9], blick: b[o + 10] });
  const s = b[o++], m = b[o++];
  for (let i = 0; i < s; i++, o += 12) z.g.push({ seit: d.getUint32(o), x: d.getUint16(o + 4) / 256, y: d.getUint16(o + 6) / 256, w: b[o + 8], von: b[o + 9] & 15, art: NAMEN[b[o + 9] >> 4], id: d.getUint16(o + 10) });
  for (let i = 0; i < m; i++, o += 6) z.manna.push({ x: d.getUint16(o) / 256, y: d.getUint16(o + 2) / 256, id: d.getUint16(o + 4) }); return z;
}
