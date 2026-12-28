// Zufallstest für das Match mit Freunden, ohne Browser und Cloudflare: Zwei oder drei Handys spielen, dabei reißt das Netz ab, Handys werden gesperrt oder neu geladen, jemand verlässt den Raum, startet oder beendet die Runde, wenn nur noch Bots übrig sind.
// Danach muss jedes Handy wieder zeigen, was der Server gerade tut. Aufruf: node werkzeuge/match/netz/zufall.mjs [Saat] [neu]. neu = zwischendurch startet auch der Server neu (wie beim Veröffentlichen). Läuft 24 s.
import { W, server, handy, warte, raumVon, verbindungen, neustart, DO } from './welt.mjs';
let saat = Number(process.argv[2] || 1); const mitNeustart = process.argv[3] === 'neu'; const z = () => { saat = (saat + 0x6D2B79F5) | 0; let a = saat; a = Math.imul(a ^ (a >>> 15), a | 1); a ^= a + Math.imul(a ^ (a >>> 7), a | 61); return ((a ^ (a >>> 14)) >>> 0) / 4294967296; };
Math.random = z; const start = process.hrtime.bigint(), sek = () => Number(process.hrtime.bigint() - start) / 1e9;
await server(); console.warn = () => {};
let idx = 0; const spieler = [];
const srvWeg = (v, ms) => { W.q.push({ t: W.t + ms, id: W.id++, h: 'srv', f: () => { if (v.k) { v.k.g.offen = false; v.k.g.ruf('close', {}); } } }); };
const stumm = (h, ms) => { h.netzweg = true; for (const v of [...verbindungen]) if (v.h === h) { v.weg = true; verbindungen.delete(v); if (ms !== null) srvWeg(v, ms); } };
const da = (h) => { h.netzweg = false; const v = h.hoffnung; if (v && v.readyState === 0) W.q.push({ t: W.t + 10, id: W.id++, h: h.i, f: () => { if (v.readyState === 0) { v.readyState = 3; v.onclose?.({ code: 1006 }); } } }); };
async function neu(alt, name) { const h = await handy(idx++, { name, ping: 30 + Math.floor(z() * 150) }); if (alt) { alt.eingefroren = true; for (const v of [...verbindungen]) if (v.h === alt) { v.weg = true; verbindungen.delete(v); srvWeg(v, 20); } h.ls = alt.ls; h.location.href = alt.location.href; h.location.search = alt.location.search; h.stand = alt.stand; h.f.ausLink(); } return h; }
const funde = new Map(); let runden = 0, laeufe = 0, beendet = 0;
while (sek() < 24) {
  laeufe++; W.q = []; for (const v of [...verbindungen]) verbindungen.delete(v); spieler.length = 0; DO.inst.clear(); DO.speicher.clear(); const prot = [], viele = 2 + laeufe % 2;
  for (let i = 0; i < viele; i++) spieler.push(await neu(null, 'S' + i));
  spieler[0].f.start(); spieler[0].tun('oeffnen'); await warte(400); const code = spieler[0].code();
  for (const s of spieler.slice(1)) { s.location.search = '?raum=' + code; s.location.href = 'https://x.test/?raum=' + code; s.f.ausLink(); } await warte(500);
  for (let k = 0; k < 14; k++) {
    const i = Math.floor(z() * viele), h = spieler[i], w = z(), t0 = Math.round(W.t - 1e6);
    if (w < 0.15 && !h.netzweg) { stumm(h, z() < 0.5 ? z() * 3000 : null); prot.push([t0, i, 'netz weg']); setTimeout(() => { da(h); prot.push([Math.round(W.t - 1e6), i, 'netz da']); }, z() * 9000); }
    else if (w < 0.35 && !h.hidden) { h.verstecken(); prot.push([t0, i, 'versteckt']); if (z() < 0.6) h.eingefroren = true; if (z() < 0.5) for (const v of [...verbindungen]) if (v.h === h) { srvWeg(v, z() * 2000); v.abriss(); } W.q.push({ t: W.t + z() * 15000, id: W.id++, h: 'srv', f: () => { h.zeigen(); prot.push([Math.round(W.t - 1e6), i, 'zurück']); } }); }
    else if (w < 0.45) { if (!h.hidden && !h.netzweg) { spieler[i] = await neu(h, h.stand.name); prot.push([t0, i, 'neu geladen']); } }
    else if (w < 0.5) { if (!h.hidden && h.bild?.k?.verlassen) { h.tun('verlassen'); prot.push([t0, i, 'verlassen']); } }
    else if (w < 0.6) { if (!h.hidden && ['start', 'freunde', undefined].includes(h.bild?.n)) { h.location.search = '?raum=' + code; h.f.ausLink(); prot.push([t0, i, 'link']); } }
    else if (w < 0.62 && mitNeustart) { neustart(); prot.push([t0, '-', 'server neu']); }
    else for (const s of spieler) if (!s.hidden && ((s.bild?.n === 'raum' && s.bild.a.lage.wirt === s.bild.a.lage.du) || (s.bild?.n === 'ende' && s.bild.a.startest))) { s.tun(s.bild.n === 'ende' ? 'nochmal' : 'los'); runden++; prot.push([t0, s.i, 'los']); break; }
    for (let rest = z() * (z() < 0.3 ? 30000 : 4000); rest > 0; rest -= 1000) { await warte(Math.min(1000, rest)); const s = spieler.find((x) => !x.hidden && !x.netzweg && x.f.nurBots); if (s && z() < 0.4) { W.wer = s.i; s.f.beenden(); W.wer = undefined; beendet++; prot.push([Math.round(W.t - 1e6), s.i, 'beendet']); } } // nur noch Bots übrig
  }
  for (const h of spieler) { if (h.hidden) h.zeigen(); if (h.netzweg) da(h); } await warte(25000); if (raumVon(code)?.zustand === 'warten') await warte(6000);
  const r = raumVon(code), zust = r?.zustand ?? 'weg';
  spieler.forEach((h, i) => { let schlecht = null; const n = h.bild?.n;
    if (['raum', 'ende', 'RUNDE'].includes(n) && zust === 'weg') schlecht = 'Raum weg, Handy zeigt ' + n;
    else if (n === 'hinweis') schlecht = 'hängt im Hinweis ' + h.bild.a.text;
    else if (zust === 'laeuft' && ['raum', 'ende'].includes(n)) schlecht = 'Runde läuft (t=' + r.t + '), Handy zeigt ' + n;
    else if (zust === 'warten' && n === 'RUNDE') schlecht = 'keine Runde, Handy zeigt RUNDE';
    else if (zust === 'laeuft' && n === 'RUNDE') { const d = h.runde.gast.tick - r.t; if (d < 1 || d > 25) schlecht = 'Uhr falsch: ' + Math.round(d / 10) * 10; }
    if (schlecht) { const key = schlecht.replace(/t=-?\d+/, 't'); if (!funde.has(key)) funde.set(key, { n: 0, prot: prot.map((x) => x.join(' ')).join('; '), i }); funde.get(key).n++; } });
}
process.exitCode = funde.size ? 1 : 0; console.log(funde.size ? 'FEHLER' : 'alles OK', '· Läufe', laeufe, 'Runden gestartet', runden, 'davon beendet', beendet); for (const [k, v] of funde) console.log(v.n + '×', k, '| Handy', v.i, '|', v.prot);
