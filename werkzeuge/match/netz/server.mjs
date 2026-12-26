/* global WebSocketPair -- gibt es nur im Cloudflare-Server */
// Cloudflare-Teil: dünn. Ein Durable Object je Raum-Code, darin der Raum aus raum.mjs.
import { Raum } from './raum.mjs'; import { TICK } from './kern.mjs';
const BUCHSTABEN = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
const ERLAUBT = ['https://idlechurch.de', 'https://www.idlechurch.de', 'https://twoyears777.github.io', 'http://localhost'];
export default { async fetch(anfrage, env) {
  const u = new URL(anfrage.url); if (!ERLAUBT.includes(anfrage.headers.get('Origin') || '')) return new Response('nein', { status: 403 });
  if (u.pathname === '/neu') { const z = crypto.getRandomValues(new Uint8Array(6)); const code = [...z].map((x) => BUCHSTABEN[x % 32]).join(''); await env.RAUM.get(env.RAUM.idFromName(code)).fetch('http://r/anlegen'); return new Response(code); }
  const m = u.pathname.match(/^\/raum\/([A-Z0-9]{6})$/); if (!m || anfrage.headers.get('Upgrade') !== 'websocket') return new Response('nein', { status: 400 });
  return env.RAUM.get(env.RAUM.idFromName(m[1])).fetch(anfrage);
} };
export class RaumObjekt {
  constructor() { this.raum = null; this.uhr = null; this.cpu = []; }
  async fetch(anfrage) {
    const u = new URL(anfrage.url);
    if (u.pathname === '/anlegen') { this.raum = new Raum(crypto.getRandomValues(new Int32Array(1))[0], Date.now()); this.uhr ??= setInterval(() => this.takt(), 1000 / TICK); return new Response('ok'); }
    const [aussen, innen] = Object.values(new WebSocketPair()); innen.accept(); innen.binaryType = 'arraybuffer';
    if (!this.raum) { innen.close(4006, 'gibt es nicht'); return new Response(null, { status: 101, webSocket: aussen }); }
    let s = null; const draht = { senden: (d) => innen.send(d), zu: (c, g) => { try { innen.close(c, g); } catch { /* schon zu */ } } };
    const frist = setTimeout(() => { if (!s) draht.zu(4009, 'stumm'); }, 5000);
    innen.addEventListener('message', (e) => { const jetzt = Date.now(); if (!this.raum) return; if (!s) { let h; try { h = JSON.parse(e.data); } catch { h = null; } s = this.raum.rein(h, draht, jetzt); clearTimeout(frist); return; } if (s.draht === draht) this.raum.nachricht(s, typeof e.data === 'string' ? e.data : new Uint8Array(e.data), jetzt); });
    const weg = () => { clearTimeout(frist); if (s && this.raum) this.raum.raus(s, draht, Date.now()); }; innen.addEventListener('close', () => { weg(); draht.zu(1000, ''); }); innen.addEventListener('error', weg);
    return new Response(null, { status: 101, webSocket: aussen });
  }
  takt() { if (this.raum && !this.raum.takt(Date.now())) { clearInterval(this.uhr); this.uhr = null; this.raum = null; } }
}
