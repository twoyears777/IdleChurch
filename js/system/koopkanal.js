// SYSTEM: Live-Verbindung der Koop-Kirche (ab 0.91.0, Wunsch Lukas: „Gleichzeitig zu spielen ist bei der Latenz eine Qual“).
// Supabase Realtime über einen einfachen WebSocket (Phoenix-Protokoll 1.0.0, ohne Bibliothek):
//  - Kanal 'idlechurch-koop-<kanal>' (kanal = geheimer Name der Partie, kennt nur die beiden Spieler)
//  - Broadcast 'stand' / 'chat': der Server (Trigger in werkzeuge/sql/supabase-0.91.0-koop-live.sql) meldet eine Änderung
//    OHNE Inhalt → beiSignal(art). Den Stand holt das Spiel danach über die normalen RPCs.
//  - Presence: jedes Handy meldet sich mit seiner Seite ('a'/'b') an → beiOnline(Seiten, die gerade da sind)
// Im Hintergrund wird die Verbindung getrennt (Partner sieht „nicht da“), beim Zurückkommen neu aufgebaut.
import { PROJEKT, SCHLUESSEL } from './rangliste.js';

const HERZSCHLAG_MS = 25000;

// optionen = { kanal, ich, neuMs, beiSignal(art), beiOnline(seiten: Set), beiVerbunden(an: boolean) }
export function koopKanalStarten(o) {
  const thema = 'realtime:idlechurch-koop-' + o.kanal;
  let ws = null, herz = null, neu = null, ref = 0, joinRef = null, aus = false, verbunden = false;
  const seiten = new Map(); // Presence-Schlüssel → Anzahl Verbindungen

  const senden = (event, payload, topic = thema) => {
    if (ws?.readyState !== 1) return;
    ws.send(JSON.stringify({ topic, event, payload, ref: String(++ref), join_ref: topic === thema ? joinRef : undefined }));
  };
  const melden = () => o.beiOnline(new Set([...seiten].filter(([, n]) => n > 0).map(([k]) => k)));
  const status = (an) => { if (an !== verbunden) { verbunden = an; o.beiVerbunden(an); } };

  function presence(joins, leaves) {
    for (const [k, v] of Object.entries(leaves || {})) seiten.set(k, Math.max(0, (seiten.get(k) || 0) - (v?.metas?.length || 1)));
    for (const [k, v] of Object.entries(joins || {})) seiten.set(k, (seiten.get(k) || 0) + (v?.metas?.length || 1));
    melden();
  }

  function oeffnen() {
    if (aus || ws || document.hidden) return;
    clearTimeout(neu); neu = null;
    const adresse = PROJEKT.replace(/^http/, 'ws') + '/realtime/v1/websocket?apikey=' + encodeURIComponent(SCHLUESSEL) + '&vsn=1.0.0';
    try { ws = new WebSocket(adresse); } catch { return spaeter(); }
    ws.onopen = () => {
      joinRef = String(++ref);
      ws.send(JSON.stringify({ topic: thema, event: 'phx_join', ref: joinRef, join_ref: joinRef, payload: {
        config: { broadcast: { self: false, ack: false }, presence: { key: o.ich, enabled: true }, postgres_changes: [], private: false },
      } }));
      herz = setInterval(() => senden('heartbeat', {}, 'phoenix'), HERZSCHLAG_MS);
    };
    ws.onmessage = (e) => {
      let m;
      try { m = JSON.parse(e.data); } catch { return; }
      if (m.topic !== thema) return;
      if (m.event === 'phx_reply' && m.ref === joinRef) {
        if (m.payload?.status === 'ok') {
          status(true);
          senden('presence', { type: 'presence', event: 'track', payload: { da: true } });
          o.beiSignal('verbunden'); // verpasste Änderungen einmal nachholen
        } else schliessen(true);
      } else if (m.event === 'broadcast') o.beiSignal(m.payload?.event === 'chat' ? 'chat' : 'stand');
      else if (m.event === 'presence_state') { seiten.clear(); presence(m.payload, null); }
      else if (m.event === 'presence_diff') presence(m.payload?.joins, m.payload?.leaves);
      else if (m.event === 'phx_error' || m.event === 'phx_close') schliessen(true);
    };
    ws.onclose = () => schliessen(true);
    ws.onerror = () => schliessen(true);
  }

  function schliessen(wieder) {
    clearInterval(herz); herz = null;
    if (ws) { const w = ws; ws = null; w.onclose = w.onerror = w.onmessage = null; try { w.close(); } catch { /* Verbindung schon zu oder kaputt: wird ohnehin verworfen */ } }
    seiten.clear(); melden(); status(false);
    if (wieder) spaeter();
  }
  function spaeter() {
    if (aus || neu || document.hidden) return;
    neu = setTimeout(() => { neu = null; oeffnen(); }, o.neuMs);
  }
  const sichtbar = () => { if (document.hidden) { clearTimeout(neu); neu = null; schliessen(false); } else oeffnen(); };
  document.addEventListener('visibilitychange', sichtbar);
  window.addEventListener('pagehide', () => schliessen(false));
  oeffnen();

  return {
    get verbunden() { return verbunden; },
    beenden() { aus = true; clearTimeout(neu); document.removeEventListener('visibilitychange', sichtbar); schliessen(false); },
  };
}
