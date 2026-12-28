// SYSTEM: Leitung zum Match-Server (ab 1.26.0): WebSocket mit Herzschlag und Wiederverbinden. Weiß nichts vom Spiel, reicht nur weiter.
// Server: server/match/worker.mjs. Der Schlüssel gehört zu deinem Platz im Raum: Nach einem Funkloch oder Neuladen kommst du damit wieder auf denselben.
import { MATCH_NETZ as N } from '../inhalte/matchnetz.js';
import { VERSION } from '../logik/matchpost.js';
import { merken, gemerkt } from '../logik/ablage.js';
import { rueckwegCode } from '../logik/matchstand.js';

const PLATZ = 'idlechurch_match_platz'; // { code, schluessel, seit } seit = zuletzt im Raum, 0 = absichtlich gegangen
const ENDGUELTIG = [N.zu.ende, N.zu.version, N.zu.kaputt, N.zu.ersetzt, N.zu.voll, N.zu.fehlt];
let platz = null; // falls das Handy nichts speichern darf (alle Cookies gesperrt)
const schluesselFuer = (code) => {
  if (platz?.code === code) return platz.schluessel;
  try { const p = JSON.parse(gemerkt(PLATZ) || 'null'); if (p?.code === code && /^[a-z0-9]{16,40}$/.test(p.schluessel)) { platz = p; return p.schluessel; } } catch { /* dann eben ein neuer */ }
  const schluessel = [...crypto.getRandomValues(new Uint8Array(16))].map((b) => b.toString(16).padStart(2, '0')).join('');
  platz = { code, schluessel }; merken(PLATZ, JSON.stringify(platz)); return schluessel;
};
const platzMerken = (seit) => { if (platz) { platz.seit = seit; merken(PLATZ, JSON.stringify(platz)); } };
// Raum, aus dem man geflogen ist, weil die App zuging. → Code oder null
export const rueckweg = () => { try { return codeSauber(rueckwegCode(JSON.parse(gemerkt(PLATZ) || 'null'), Date.now())); } catch { return null; } };
// Der Raum steht in der Adresse (?raum=CODE): Nach dem Neuladen geht es dort weiter. null = wieder weg
export const adresseRaum = () => codeSauber(new URLSearchParams(location.search).get('raum'));
let raumCode; // was zuletzt gesetzt wurde: Nach der Zurück-Taste steht wieder die alte Adresse da
export const adresseWieder = () => { if (raumCode !== undefined) adresseSetzen(raumCode); };
export function adresseSetzen(code) { raumCode = code; try { const u = new URL(location.href); if (code) u.searchParams.set('raum', code); else u.searchParams.delete('raum'); history.replaceState(history.state, '', u); } catch { /* im abgeschotteten Rahmen nicht erlaubt */ } }
export const codeSauber = (s) => { const c = String(s || '').toUpperCase(); return c.length === N.codeLang && [...c].every((z) => N.codeZeichen.includes(z)) ? c : null; };

// server = Adresse oder '' (dieselbe wie die Seite). beiLage(lage), beiBild(bytes), beiEnde(ergebnis), beiStatus('verbindet' | 'gleich' | 'da'), beiZu(grund: Zahl aus N.zu oder 'netz')
export function matchNetzEinrichten({ server, beiLage, beiBild, beiEnde, beiStatus, beiZu }) {
  const adresse = server || location.origin;
  let ws = null, code = null, hallo = null, letztes = 0, verlorenSeit = 0, versuch = 0, warten = null, uhr = null, spielt = false, drin = false, pings = new Map(), nr = 0, zeiten = [];
  const ms = () => (zeiten.length ? [...zeiten].sort((a, b) => a - b)[zeiten.length >> 1] : 0);

  function auf() {
    clearTimeout(warten); warten = null; ab();
    const neu = new WebSocket(adresse.replace(/^http/, 'ws') + '/raum/' + code); ws = neu; neu.binaryType = 'arraybuffer'; letztes = performance.now(); pings.clear();
    neu.onopen = () => { if (ws === neu) neu.send(JSON.stringify({ v: VERSION, schluessel: schluesselFuer(code), ...hallo() })); };
    neu.onmessage = (e) => {
      if (ws !== neu) return;
      letztes = performance.now();
      if (typeof e.data !== 'string') { beiBild(new Uint8Array(e.data)); return; }
      const m = JSON.parse(e.data);
      if (m.art === 'lage') { if (verlorenSeit) { verlorenSeit = 0; versuch = 0; } beiStatus('da'); spielt = m.zustand === 'laeuft'; if (!drin) { drin = true; platzMerken(Date.now()); } beiLage(m); if (!zeiten.length) ping(); } else if (m.art === 'ende') beiEnde(m); else if (m.art === 'pong' && pings.has(m.n)) { zeiten.push(letztes - pings.get(m.n)); if (zeiten.length > 7) zeiten.shift(); pings.delete(m.n); }
    };
    neu.onclose = (e) => { if (ws === neu) { ws = null; if (ENDGUELTIG.includes(e.code)) zu(e.code); else if (e.code === N.zu.gleich) spaeter(); else verloren(); } };
  }
  function ab() { if (!ws) return; const alt = ws; ws = null; alt.onopen = alt.onmessage = alt.onclose = null; try { alt.close(); } catch { /* war schon zu */ } }
  // Der Raum spielt seine Runde noch mit dem alten Stand zu Ende (ab 1.30.0): in Ruhe warten, danach passt es
  function spaeter() { verlorenSeit = 0; versuch = 0; beiStatus('gleich'); clearTimeout(warten); warten = setTimeout(auf, N.gleichMs); }
  function verloren() {
    ab(); if (!code || warten) return;
    const jetzt = performance.now(); if (!verlorenSeit) verlorenSeit = jetzt;
    beiStatus('verbindet');
    if (jetzt - verlorenSeit > N.aufgebenMs) { zu('netz'); return; }
    warten = setTimeout(auf, N.neuVersuchMs[Math.min(versuch++, N.neuVersuchMs.length - 1)]);
  }
  function zu(grund) { if ([N.zu.voll, N.zu.fehlt, N.zu.ende, N.zu.kaputt].includes(grund)) platzMerken(0); enden(); beiZu(grund); }
  function enden() { ab(); clearTimeout(warten); warten = null; clearInterval(uhr); uhr = null; code = null; verlorenSeit = 0; versuch = 0; spielt = drin = false; zeiten = []; }
  function ping() { if (ws?.readyState !== 1) return; pings.set(++nr, performance.now()); if (pings.size > 20) pings.delete(pings.keys().next().value); ws.send(JSON.stringify({ art: 'ping', n: nr, ms: ms() })); }
  let takt = 0;
  function schlag() {
    if (document.hidden) return;
    if (ws && performance.now() - letztes > (ws.readyState === 0 ? N.aufbauMs : spielt ? N.stilleMs : N.stilleRaumMs)) { verloren(); return; }
    if (++takt % Math.round(N.pingMs / 500) === 0) ping();
    if (drin && ws && takt % 10 === 0) platzMerken(Date.now()); // alle 5 s
  }
  // Zurück aus einer anderen App (oder das Netz ist wieder da): Das iPhone hat die Leitung oft schon gekappt, ohne es zu sagen. Also gleich nachfragen
  function wach() {
    if (document.hidden || !code) return;
    if (verlorenSeit) verlorenSeit = performance.now(); // die Zeit am Sperrbildschirm zählt nicht als vergebliches Verbinden
    if (!ws) { versuch = 0; verlorenSeit = performance.now(); auf(); return; }
    if (ws.readyState === 0) return; // verbindet gerade schon
    const vorher = letztes; ping(); setTimeout(() => { if (ws?.readyState === 1 && code && letztes === vorher && !document.hidden) { versuch = 0; verloren(); } }, 1500);
  }
  document.addEventListener('visibilitychange', wach); window.addEventListener('online', wach); window.addEventListener('pageshow', (e) => { if (e.persisted) wach(); });

  return {
    async neuerRaum() { const a = await fetch(adresse + '/neu', { method: 'POST', signal: AbortSignal.timeout?.(8000) }); if (!a.ok) throw Object.assign(new Error('Server ' + a.status), { grund: a.status === 429 ? 'bremse' : a.status === 503 ? 'wartung' : 'netz' }); const c = codeSauber((await a.json()).code); if (!c) throw new Error('Kein Code'); return c; },
    verbinden(neuerCode, wer) { enden(); code = neuerCode; hallo = wer; uhr = setInterval(schlag, 500); beiStatus('verbindet'); auf(); }, // wer = () => ({ name, figur })
    senden(m) { if (ws?.readyState === 1) ws.send(m instanceof Uint8Array ? m : JSON.stringify(m)); },
    raus() { if (code) platzMerken(0); this.senden({ art: 'raus' }); enden(); },
    auflegen: enden, // Leitung zu, der Platz im Raum bleibt
    get code() { return code; }, get ms() { return ms(); }, get still() { return ws ? performance.now() - letztes : Infinity; },
  };
}
