// SERVER: Match-Multiplayer bei Cloudflare (ab 1.26.0). Ein Raum = ein „Durable Object“: ein kleiner Rechner, bei dem alle Verbindungen eines Codes ankommen.
// Die Regeln und alles, was ein Raum tut, stehen in js/logik/matchraum.js. Hier ist nur die Leitung: WebSocket, Uhr, Merken, falls der Raum einschläft.
// POST /neu → { code }, WebSocket /raum/CODE. Alles andere ist die Handy-Seite für Eingeladene ohne Konto (seite/, gebaut von bauen.mjs).
import { zuOft } from './bremse.mjs';
import { wartung } from './wartung.mjs';
import { DurableObject } from 'cloudflare:workers';
import { MatchRaum } from '../../js/logik/matchraum.js';
import { MATCH_NETZ as N } from '../../js/inhalte/matchnetz.js';
import { VERSION } from '../../js/logik/matchpost.js'; // auf dem Handy steht dieselbe: Wer noch alte Regeln hat, soll neu laden

const HALLO_MS = 8000, MERK = 'raum', MERK_MS = 3000, WECKER_MS = 5 * 60e3, WECHSEL = 'wechsel', NACHSEHEN_MS = 45e3, NACHLAUF_MS = 300, NACHZUEGLER_MS = 10 * 60e3;
const zufall = (n) => crypto.getRandomValues(new Uint32Array(n));
const neuerCode = () => [...zufall(N.codeLang)].map((v) => N.codeZeichen[v % N.codeZeichen.length]).join('');
// Nur die eigene Seite und Idle Church dürfen mitspielen, keine fremde Webseite im Namen ihrer Besucher
const vonHier = (request, url) => { const von = request.headers.get('Origin'); if (N.seiten.includes(von)) return true; try { return new URL(von).host === url.host; } catch { return false; } };

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname === '/neu') {
      if (request.method !== 'POST' || !vonHier(request, url)) return new Response(null, { status: 405 });
      if (await zuOft(env.BREMSE_NEU, request)) return new Response(null, { status: 429, headers: { 'Retry-After': '60', 'Access-Control-Allow-Origin': request.headers.get('Origin') } });
      if (await wartung(env.DATENBANK)) return new Response(null, { status: 503, headers: { 'Access-Control-Allow-Origin': request.headers.get('Origin') } }); // 503 heißt auf dem Handy: Wartung
      for (let k = 0; k < 5; k++) { const code = neuerCode(); if (await env.RAUM.get(env.RAUM.idFromName(code)).anlegen()) return Response.json({ code }, { headers: { 'Cache-Control': 'no-store', 'Access-Control-Allow-Origin': request.headers.get('Origin') } }); }
      return new Response(null, { status: 500 });
    }
    const code = url.pathname.match(/^\/raum\/([A-Z0-9]+)$/)?.[1];
    if (code) {
      if (request.headers.get('Upgrade') !== 'websocket') return new Response(null, { status: 426 });
      if (!vonHier(request, url)) return new Response(null, { status: 403 });
      if (code.length !== N.codeLang || [...code].some((z) => !N.codeZeichen.includes(z))) return new Response(null, { status: 404 });
      if (await zuOft(env.BREMSE_RAUM, request)) return new Response(null, { status: 429 }); // das Handy versucht es von selbst wieder
      return env.RAUM.get(env.RAUM.idFromName(code)).fetch(request);
    }
    if (url.host === new URL(N.server).host && url.pathname === '/' && !url.searchParams.has('raum')) return Response.redirect(N.seiten[0], 302); // ohne Einladung gibt es hier nichts: Das Spiel selbst steckt in Idle Church
    return env.SEITE.fetch(request);
  },
};

export class Raum extends DurableObject {
  constructor(ctx, env) {
    super(ctx, env); this.raum = null; this.uhr = null; this.lief = false; this.nachgesehen = 0;
    ctx.blockConcurrencyWhile(async () => { this.versucht = await ctx.storage.get(WECHSEL); const m = await ctx.storage.get(MERK); if (m && Date.now() - m.seit < N.wartenMs) this.raum = MatchRaum.wecken(m, Date.now(), VERSION); });
  }
  async anlegen() {
    if (this.raum) return false;
    this.raum = new MatchRaum(zufall(1)[0], Date.now(), VERSION); await this.merken(); return true;
  }
  // Bei Änderungen im Raum, nie der Spielstand selbst. Der Wecker löscht alles wieder, auch wenn nie jemand kommt.
  // ab 1.29.0 höchstens alle 3 s, und der Wecker wird nur alle 5 min neu gestellt: Sonst verbrauchte einer, der dauernd die Figur wechselt, in Minuten das Tageskontingent aller Räume
  async merken() { const text = JSON.stringify(this.raum.merken()); if (text === this.gemerkt) return; this.gemerkt = text; const jetzt = this.gemerktAm = Date.now(); await this.ctx.storage.put(MERK, JSON.parse(text)); if (jetzt - (this.weckerAm || 0) >= WECKER_MS) { this.weckerAm = jetzt; await this.ctx.storage.setAlarm(jetzt + N.wartenMs + WECKER_MS); } }
  // Es klingelt, während alle gerade den Link verschicken: Dann bleibt der Raum noch
  async alarm() { const r = this.raum; if (r && (r.sitze.some((s) => s.draht) || Date.now() - r.leerSeit < N.leerMs)) { this.weckerAm = Date.now(); await this.ctx.storage.setAlarm(this.weckerAm + WECKER_MS); return; } this.raum = null; await this.ctx.storage.deleteAll(); }

  fetch() {
    const [handy, hier] = Object.values(new WebSocketPair()); hier.accept(); hier.binaryType = 'arraybuffer';
    const draht = { senden: (m) => hier.send(m), zu: (code, grund) => { try { hier.close(code, grund); } catch { /* ist schon zu */ } } };
    let sitz = null, fragt = false; const stumm = setTimeout(() => { if (!sitz) draht.zu(N.zu.stumm, 'stumm'); }, HALLO_MS);
    if (!this.raum) draht.zu(N.zu.fehlt, 'fehlt');
    hier.addEventListener('message', async (e) => {
      if (!this.raum || fragt) return;
      const jetzt = Date.now(), daten = typeof e.data === 'string' ? e.data : new Uint8Array(e.data);
      if (sitz) { if (sitz.draht === draht) { this.raum.nachricht(sitz, daten, jetzt); if (typeof daten === 'string') this.weiter(); } return; }
      let hallo = null; try { if (typeof daten === 'string' && daten.length < 400) hallo = JSON.parse(daten); } catch { /* bleibt null */ }
      if (Number.isInteger(hallo?.v) && hallo.v !== VERSION) { // anderer Stand als hier: Ist das Handy alt, oder bin ich es?
        fragt = true; const neu = await this.neuerStand(); fragt = false; if (!this.raum) return;
        if (neu) { clearTimeout(stumm); if (this.raum.zustand === 'laeuft') draht.zu(N.zu.gleich, 'gleich'); else { draht.zu(N.zu.wechsel, 'wechsel'); this.wechseln(neu).catch(() => {}); } return; }
      }
      sitz = this.raum.rein(hallo, draht, jetzt); clearTimeout(stumm); if (sitz) this.weiter();
    });
    const weg = () => { clearTimeout(stumm); if (sitz && this.raum) { this.raum.raus(sitz, draht, Date.now()); this.weiter(); } };
    hier.addEventListener('close', weg); hier.addEventListener('error', weg);
    return new Response(null, { status: 101, webSocket: handy });
  }
  // Update ohne Abbruch (ab 1.30.0, Go Lukas 28.12.2026): Wird der Server neu veröffentlicht, rechnet ein Raum erst mit dem alten Stand weiter („code_update_strategy“ in wrangler.jsonc).
  // Nach jeder Runde und im Wartebereich alle 45 s sieht er nach, ob es einen neuen gibt, und startet dann selbst neu. Plätze und Ergebnis sind gemerkt, die Handys verbinden sich von selbst wieder.
  stand() { return this.env.STAND?.id ?? null; }
  zeit() { return Date.parse(this.env.STAND?.timestamp) || 0; } // wann dieser Stand hochgeladen wurde
  // Ein ganz neues Objekt läuft immer mit dem neuesten Stand, das fragen wir. versucht = Der Wechsel dorthin hat schon einmal nicht geklappt: nicht alle 45 s wieder
  // Kurz nach einem Update antworten bei Cloudflare einzelne Stellen noch mit dem alten Stand (live gesehen 29.12.2026: Raum wechselte zweimal). Älteres zählt deshalb erst 10 min nach dem eigenen Hochladen, dann ist es ein echtes Zurückdrehen
  async neuerStand() {
    try {
      const frisch = this.env.RAUM.get(this.env.RAUM.newUniqueId()), [neu, zeit] = await Promise.all([frisch.stand(), Promise.resolve(frisch.zeit()).catch(() => 0)]), ich = this.stand(), meine = this.zeit();
      if (!neu || !ich || neu === ich || neu === this.versucht) return null;
      return zeit < meine && Date.now() - meine < NACHZUEGLER_MS ? null : neu;
    } catch { return null; }
  }
  async nachsehen() {
    this.nachgesehen = Date.now(); const [neu, ruht] = await Promise.all([this.neuerStand(), wartung(this.env.DATENBANK)]);
    this.raum?.wartungIst(ruht); if (neu) await this.wechseln(neu);
  }
  async wechseln(neu) {
    if (this.wechselt) return; this.wechselt = true; // zwei Handys mit neuem Stand klopfen gleichzeitig an: einmal reicht
    try {
      await new Promise((fertig) => { setTimeout(fertig, NACHLAUF_MS); }); // das Ergebnis soll noch raus
      if (this.raum?.zustand !== 'warten') return; // gerade ging die nächste Runde los: dann eben danach
      this.versucht = neu; await this.ctx.storage.put(WECHSEL, neu); await this.merken(); await this.ctx.storage.sync();
      for (const s of this.raum.sitze) s.draht?.zu(N.zu.wechsel, 'wechsel');
      this.ctx.abort('neuer Stand');
    } finally { this.wechselt = false; }
  }
  // Die Uhr des Raums. Ist keiner da und läuft keine Runde, steht sie still: Dann kostet der Raum nichts, bis jemand wiederkommt
  weiter() {
    clearTimeout(this.uhr); this.uhr = null;
    const r = this.raum; if (!r) return;
    const ms = r.takt(Date.now());
    if (!ms) { this.raum = null; this.ctx.storage.deleteAll(); return; }
    const vorbei = this.lief && r.zustand === 'warten'; this.lief = r.zustand === 'laeuft';
    if (vorbei || (r.zustand === 'warten' && Date.now() - this.nachgesehen >= NACHSEHEN_MS)) this.nachsehen().catch(() => {});
    const weiter = r.zustand === 'laeuft' || r.sitze.some((s) => s.draht);
    if (r.neu && (!weiter || Date.now() - (this.gemerktAm || 0) >= MERK_MS)) { r.neu = false; this.merken(); } // sonst beim nächsten Mal
    if (weiter) this.uhr = setTimeout(() => this.weiter(), ms);
  }
}
