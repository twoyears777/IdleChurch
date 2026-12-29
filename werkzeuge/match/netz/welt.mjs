// Virtuelle Welt: echter Worker + echte Handy-Seite (matchfreunde.js, matchnetz.js, matchgast.js), Uhr und Leitungen künstlich
import { registerHooks } from 'node:module';
const R = new URL('../../../', import.meta.url).href;
export const W = { t: 1e6, q: [], id: 1 };
const H = globalThis.__H = [];
registerHooks({
  resolve(s, c, next) {
    if (s === 'cloudflare:workers') return { url: 'zweit:cf', shortCircuit: true };
    const r = next(s, c), srv = c.parentURL && new URL(c.parentURL).searchParams.get('s'); if (srv && r.url.startsWith(R)) return { ...r, url: r.url.split('?')[0] + '?s=' + srv }; const h = c.parentURL && new URL(c.parentURL).searchParams.get('h');
    if (h !== null && h !== undefined && r.url.startsWith(R)) return { ...r, url: r.url.split('?')[0] + '?h=' + h };
    return r;
  },
  load(u, c, next) {
    if (u === 'zweit:cf') return { format: 'module', shortCircuit: true, source: 'export class DurableObject { constructor(ctx, env) { this.ctx = ctx; this.env = env; } }' };
    if (!u.startsWith(R)) return next(u, c);
    const url = new URL(u), h = url.searchParams.get('h'), srv = url.searchParams.get('s'), regeln = (text, dazu) => (u.includes('logik/matchpost.js') ? text.replace(/VERSION = (\d+)/, `VERSION = $1 + ${dazu}`) : text); // neue Regeln = andere VERSION
    if (srv !== null) return { format: 'module', shortCircuit: true, source: regeln(String(next(u.split('?')[0], c).source), srv) };
    if (h === null) return next(u, c);
    const p = `globalThis.__H[${h}]`;
    if (u.includes('ansicht/matchfreunde.js')) return { format: 'module', shortCircuit: true, source: `const m=(n)=>(b,a,k)=>{${p}.bild={n,a,k};}; export const freundeZeigen=m('freunde'), tastaturZeigen=m('tastatur'), raumZeigen=m('raum'), freundeEndeZeigen=m('ende'), freundePauseZeigen=m('pause');` };
    if (u.includes('ansicht/matchmenue.js')) return { format: 'module', shortCircuit: true, source: `export const matchHinweis=(b,text,beiKirche,beiNochmal)=>{${p}.bild={n:'hinweis',a:{text},k:{knopf:!!beiKirche,zurueck:beiKirche,nochmal:beiNochmal}};}; export const matchMenueZu=()=>{};` };
    if (u.includes('system/klang.js')) return { format: 'module', shortCircuit: true, source: 'export const spielen=()=>{};' };
    const r = next(u.split('?')[0], c); let s = regeln(String(r.source), H[h].regeln);
    s = `const { document, window, location, history, navigator } = ${p};\n` + s.replaceAll('globalThis.localStorage', `${p}.localStorage`).replaceAll('new WebSocket(', `new ${p}.WebSocket(`);
    return { format: 'module', shortCircuit: true, source: s };
  },
});
// ---- Uhr
const ab = (ms, f, wdh = 0) => { const e = { t: W.t + Math.max(0, ms || 0), f, id: W.id++, wdh, h: W.wer }; W.q.push(e); return e.id; };
globalThis.setTimeout = (f, ms) => ab(ms, f); globalThis.setInterval = (f, ms) => ab(ms, f, ms); globalThis.clearTimeout = globalThis.clearInterval = (id) => { W.q = W.q.filter((e) => e.id !== id); };
Date.now = () => Math.floor(W.t); performance.now = () => W.t - 1e6;
export async function bis(t) { for (;;) { let e = null; for (const x of W.q) if (x.t <= t && !(x.h !== undefined && H[x.h]?.eingefroren) && (!e || x.t < e.t || (x.t === e.t && x.id < e.id))) e = x; if (!e) break; W.q = W.q.filter((x) => x !== e); W.t = Math.max(W.t, e.t); if (e.wdh) W.q.push({ ...e, t: W.t + e.wdh }); W.wer = e.h; e.f(); W.wer = undefined; await null; await null; await null; } W.t = Math.max(W.t, t); }
export const warte = (ms) => bis(W.t + ms);
// ---- Server
globalThis.Response = class { constructor(b, o = {}) { this.status = o.status ?? 200; this.ok = this.status < 300; this.webSocket = o.webSocket; this.b = b; } static json(x) { const r = new Response(x); r.json = async () => x; return r; } };
globalThis.WebSocketPair = class { constructor() { const a = new Ende(), b = new Ende(); a.g = b; b.g = a; this[0] = a; this[1] = b; } };
class Ende { constructor() { this.l = {}; this.offen = true; } accept() {} addEventListener(n, f) { (this.l[n] ||= []).push(f); } send(m) { if (!this.offen) throw new Error('zu'); this.g.beiSend?.(typeof m === 'string' ? m : m.slice().buffer); } close(c, r) { if (!this.offen) return; this.offen = false; this.g.beiClose?.(c, r); } ruf(n, e) { for (const f of this.l[n] || []) f(e); } }
const speicher = new Map(); export const DO = { inst: new Map(), speicher }; let Klasse;
export const SRV = { stand: 1, regeln: 0, wartung: false, wechsel: 0, abgebrochen: 0, doppelt: 0, nachzuegler: 0, seit: 0, davor: 0 }; // stand = was gerade veröffentlicht ist; wechsel = so oft hat ein Raum selbst neu gestartet, abgebrochen = davon mitten in der Runde (darf nie sein), doppelt = zweimal wegen desselben Updates (auch nicht)
// Kurz nach einem Update antwortet bei Cloudflare nicht jede Stelle gleich mit dem neuen Stand (so am 29.12.2026 live gesehen): 40 s lang jede zweite Antwort die alte
const frisch = () => { const alt = W.t - SRV.seit < 40e3 && SRV.nachzuegler++ % 2; return { stand: async () => 'v' + (alt ? SRV.stand - 1 : SRV.stand), zeit: async () => (alt ? SRV.davor : SRV.seit) }; };
const zuletzt = new Map(); // Raum → Stand, für den er zuletzt gewechselt hat
const holen = (name) => { let i = DO.inst.get(name); if (!i) { const s = speicher.get(name) || speicher.set(name, new Map()).get(name); i = new Klasse({ abort: () => { SRV.wechsel++; if (zuletzt.get(name) === SRV.stand) SRV.doppelt++; zuletzt.set(name, SRV.stand); if (i.raum?.zustand === 'laeuft') SRV.abgebrochen++; clearTimeout(i.uhr); if (DO.inst.get(name) === i) DO.inst.delete(name); for (const v of [...verbindungen]) if (v.url.endsWith('/' + name)) v.abriss(); }, storage: { sync: async () => {}, get: async (k) => s.get(k), put: async (k, v) => { s.set(k, structuredClone(v)); }, setAlarm: async () => {}, deleteAll: async () => { s.clear(); } }, blockConcurrencyWhile: (f) => { i_wartet = f(); } }, { STAND: { id: 'v' + SRV.stand, timestamp: new Date(SRV.seit).toISOString() }, DATENBANK: 'https://datenbank.test', RAUM: env.RAUM }); i.bereit = i_wartet; DO.inst.set(name, i); } return i; }; let i_wartet;
const env = { RAUM: { idFromName: (n) => n, newUniqueId: () => null, get: (n) => n === null ? frisch() : ({ anlegen: async () => { const i = holen(n); await i.bereit; return i.anlegen(); }, fetch: async (r) => { const i = holen(n); await i.bereit; return i.fetch(r); } }) } };

export const verbindungen = new Set();
export async function server(regeln = SRV.regeln) { const m = await import(R + 'server/match/worker.mjs?s=' + regeln); SRV.regeln = regeln; Klasse = m.Raum; }
// Veröffentlichen wie bei Cloudflare mit „code_update_strategy“: Laufende Räume rechnen mit dem alten Stand weiter, neue bekommen den neuen. neueRegeln = Handys müssen neu laden
export async function update(neueRegeln) { SRV.stand++; SRV.davor = SRV.seit; SRV.seit = W.t; SRV.nachzuegler = 0; if (neueRegeln) await server(SRV.regeln + 1); }
export function neustart() { DO.inst.clear(); W.q = W.q.filter((e) => e.h !== 'srv'); for (const v of [...verbindungen]) v.abriss(); } // Veröffentlichen: Speicher weg, alle Leitungen zu
const mitH = (h, f) => { const v = W.wer; W.wer = h; try { return f(); } finally { W.wer = v; } };
export async function handy(i, { name = 'Spieler' + i, figur = ['mose', 'paulus', 'jakob', 'isaak'][i], ping = 40, suche = '' } = {}) {
  const h = H[i] = { i, regeln: SRV.regeln, ping, bild: null, hidden: false, runde: null, log: [], eingefroren: false, netzweg: false, ls: new Map() };
  h.localStorage = { getItem: (k) => h.ls.get(k) ?? null, setItem: (k, v) => h.ls.set(k, v), removeItem: (k) => h.ls.delete(k) };
  const hoerer = {}; h.document = { get hidden() { return h.hidden; }, documentElement: { dataset: { matchServer: '' } }, addEventListener: (n, f) => (hoerer[n] ||= []).push(f) };
  h.window = { addEventListener: (n, f) => (hoerer[n] ||= []).push(f) }; h.location = { origin: 'https://x.test', pathname: '/', search: suche, href: 'https://x.test/' + suche, reload() {} }; h.history = { replaceState(a, b, u) { h.location.href = String(u); h.location.search = new URL(u).search; } }; h.navigator = {};
  h.ruf = (n) => { W.wer = i; for (const f of hoerer[n] || []) f({}); W.wer = undefined; };
  h.WebSocket = class { constructor(url) {
    this.readyState = 0; this.url = url; this.h = h; const code = url.split('/raum/')[1], v = this; let runter = W.t, hoch = W.t; verbindungen.add(v);
    v.weg = false; v.abriss = () => { if (v.weg) return; v.weg = true; verbindungen.delete(v); ab2(h.ping / 2, () => { v.readyState = 3; v.onclose?.({ code: 1006 }); }); };
    if (h.netzweg) { h.hoffnung = v; return; }
    const srv = (ms, f) => { const w = W.wer; W.wer = 'srv'; ab(ms, f); W.wer = w; };
    srv(h.ping / 2, async () => { const a = await env.RAUM.get(code).fetch({}); const k = a.webSocket; v.k = k; W.wer = undefined;
      const puffer = k.g; k.beiSend = (m) => { if (v.weg || h.netzweg) return; runter = Math.max(runter, W.t + h.ping / 2); ab2(runter - W.t, () => { if (v.readyState === 1) v.onmessage?.({ data: m }); }); }; k.beiClose = (c) => { ab2(Math.max(runter, W.t + h.ping / 2) - W.t, () => { v.readyState = 3; verbindungen.delete(v); v.onclose?.({ code: c }); }); };
      if (!puffer.offen) k.beiClose(4006);
      ab2(h.ping / 2, () => { if (v.readyState) return; v.readyState = 1; v.onopen?.({}); }); });
    function ab2(ms, f) { const w = W.wer; W.wer = i; ab(ms, f); W.wer = w; }
    v.send = (m) => { if (v.readyState !== 1 || v.weg || h.netzweg) return; hoch = Math.max(hoch, W.t + h.ping / 2); const w = W.wer; W.wer = 'srv'; ab(hoch - W.t, () => v.k.g.ruf('message', { data: typeof m === 'string' ? m : m.slice().buffer })); W.wer = w; };
    v.close = () => { if (v.readyState >= 2) return; v.readyState = 3; verbindungen.delete(v); if (h.netzweg) return; const w = W.wer; W.wer = 'srv'; ab(Math.max(hoch, W.t + h.ping / 2) - W.t, () => { if (v.k) { v.k.g.offen = false; v.k.g.ruf('close', {}); } }); W.wer = w; };
  } };
  // erste (doppelte) Verbindungszeile oben entfernen
  globalThis.fetch = async (url) => { if (String(url).startsWith('https://datenbank.test')) return { ok: true, text: async () => JSON.stringify({ matchwartung: SRV.wartung }) }; let code; for (;;) { code = Array.from({ length: 6 }, () => 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'[Math.floor(Math.random() * 32)]).join(''); if (await env.RAUM.get(code).anlegen()) return Response.json({ code }); } };
  h.stand = { name, figur, runden: 0, online: 0 };
  const m = await import(R + 'js/matchfreunde.js?h=' + i);
  h.f = m.freundeEinrichten({ buehne: {}, stand: () => h.stand, aendern: (x) => Object.assign(h.stand, x), zurueck: () => { h.runde = null; h.bild = { n: 'start' }; }, rundeBeginnen: (gast, namen) => { h.runde = { gast, namen, z: gast.z, schluss: 0, gezeigt: false }; h.bild = { n: 'RUNDE' }; h.log.push([W.t, 'RUNDE beginnt']); }, rundeWeg: () => { h.runde = null; } });
  // Bildschleife wie js/match.js rundeOnline
  let letzte = W.t; const { matchBot } = await import(R + 'js/logik/match.js?h=' + i);
  mitH(i, () => setInterval(() => { const dt = W.t - letzte; letzte = W.t; const r = h.runde; if (!r || h.hidden) return; r.gast.schritt(dt, (z) => matchBot(z, 0, 0.3), performance.now()); const an = Math.max(0, -r.gast.tick) / 30 * 1000; h.zahl = Math.ceil(an / 1000); if (an) return; const seit = h.f.ergebnisSeit, vorbei = r.z.ende || (seit !== null && performance.now() - seit > 3000); if (vorbei && !r.gezeigt) { r.schluss = r.schluss || 1.5; r.schluss -= dt / 1000; if (r.schluss <= 0 && seit !== null) { r.gezeigt = true; h.f.ende(); } } }, 1000 / 60));
  h.verstecken = () => { h.hidden = true; h.ruf('visibilitychange'); }; h.zeigen = () => { h.hidden = false; h.eingefroren = false; letzte = W.t; h.ruf('visibilitychange'); };
  h.tun = (k, ...a) => { W.wer = i; const r = h.bild.k[k](...a); W.wer = undefined; return r; };
  h.code = () => new URL(h.location.href).searchParams.get('raum');
  return h;
}
export const raumVon = (code) => DO.inst.get(code)?.raum;
export const zeig = (h) => { const b = h.bild; return `Handy ${h.i}: ${b.n}` + (b.n === 'raum' ? ` wirt=${b.a.lage.wirt} du=${b.a.lage.du} [${b.a.lage.sitze.map((s) => s.name + (s.da ? '' : '(weg)')).join(', ')}]` : b.n === 'ende' ? ` startest=${b.a.startest} wirt=${b.a.wirt}` : b.n === 'freunde' ? ` „${b.a.hinweis}“` : b.n === 'hinweis' ? ` „${b.a.text}“ Knopf=${b.k.knopf}` : b.n === 'RUNDE' ? ` tick=${h.runde?.gast.tick}` : ''); };
