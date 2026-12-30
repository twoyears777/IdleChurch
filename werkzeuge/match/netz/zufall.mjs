// Zufallstest für das Match mit Freunden, ohne Browser und Cloudflare: Zwei oder drei Handys spielen, dabei reißt das Netz ab, Handys werden gesperrt oder neu geladen, jemand verlässt den Raum, startet oder beendet die Runde, wenn nur noch Bots übrig sind.
// Danach muss jedes Handy wieder zeigen, was der Server gerade tut. Aufruf: node werkzeuge/match/netz/zufall.mjs [Saat] [neu|update|-] [Durchgänge]. neu = zwischendurch startet auch der Server neu (Ausfall). update = zwischendurch wird ein neuer Stand veröffentlicht und die Wartung an- und ausgeschaltet: Keine Runde darf abbrechen, jeder sieht sein Ergebnis, danach läuft überall der neue Stand. Läuft 24 s, mit Durchgängen so lange wie nötig. Dieselbe Saat ergibt immer denselben Ablauf.
import { W, server, handy, warte, raumVon, verbindungen, neustart, update, DO, SRV } from './welt.mjs';
let saat = Number(process.argv[2] || 1); const mitNeustart = process.argv[3] === 'neu', mitUpdate = process.argv[3] === 'update'; const z = () => { saat = (saat + 0x6D2B79F5) | 0; let a = saat; a = Math.imul(a ^ (a >>> 15), a | 1); a ^= a + Math.imul(a ^ (a >>> 7), a | 61); return ((a ^ (a >>> 14)) >>> 0) / 4294967296; };
Math.random = z; Object.defineProperty(globalThis.crypto, 'getRandomValues', { value: (a) => a.map((_, i) => { a[i] = Math.floor(z() * 2 ** 32); return a[i]; }) && a }); const start = process.hrtime.bigint(), sek = () => Number(process.hrtime.bigint() - start) / 1e9;
await server(); console.warn = () => {};
let idx = 0; const spieler = [];
const srvWeg = (v, ms) => { W.q.push({ t: W.t + ms, id: W.id++, h: 'srv', f: () => { if (v.k) { v.k.g.offen = false; v.k.g.ruf('close', {}); } } }); };
const stumm = (h, ms) => { h.netzweg = true; for (const v of [...verbindungen]) if (v.h === h) { v.weg = true; verbindungen.delete(v); if (ms !== null) srvWeg(v, ms); } };
const da = (h) => { h.netzweg = false; const v = h.hoffnung; if (v && v.readyState === 0) W.q.push({ t: W.t + 10, id: W.id++, h: h.i, f: () => { if (v.readyState === 0) { v.readyState = 3; v.onclose?.({ code: 1006 }); } } }); };
// Tippt auf „Neu laden“, wo es gerade steht
async function neuLaden(prot) { let n = 0; for (const [i, h] of spieler.entries()) if (!h.hidden && !h.netzweg && ((h.bild?.n === 'hinweis' && /neue Version/.test(h.bild.a.text)) || (h.bild?.n === 'ende' && h.bild.a.neuDa))) { spieler[i] = await neu(h, h.stand.name); geladen++; n++; prot.push([Math.round(W.t - 1e6), i, 'lädt neu']); } return n; }
async function neu(alt, name) { const h = await handy(idx++, { name, ping: 30 + Math.floor(z() * 150) }); if (alt) { alt.eingefroren = true; for (const v of [...verbindungen]) if (v.h === alt) { v.weg = true; verbindungen.delete(v); srvWeg(v, 20); } h.ls = alt.ls; h.location.href = alt.location.href; h.location.search = alt.location.search; h.stand = alt.stand; h.f.ausLink(); } return h; }
const funde = new Map(); let runden = 0, laeufe = 0, beendet = 0, updates = 0, geladen = 0;
const fund = (was, i, prot) => { if (!funde.has(was)) funde.set(was, { n: 0, prot: prot.map((x) => x.join(' ')).join('; '), i }); funde.get(was).n++; };
const DURCHGAENGE = Number(process.argv[4]) || 0;
while (DURCHGAENGE ? laeufe < DURCHGAENGE : sek() < 24) {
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
    else if (w < 0.68 && mitUpdate) { if (z() < 0.7) { const regeln = z() < 0.5; await update(regeln); updates++; prot.push([t0, '-', regeln ? 'Update mit neuen Regeln' : 'Update']); } else { SRV.wartung = !SRV.wartung; prot.push([t0, '-', 'Wartung ' + SRV.wartung]); } }
    else if (w < 0.62 && mitNeustart) { neustart(); prot.push([t0, '-', 'server neu']); }
    else if (w < 0.75 && h.bild?.n === 'ende' && !h.hidden && !h.bild.a.neuDa) { h.tun('raum'); prot.push([t0, i, 'zum Raum']); }
    else for (const s of spieler) if (!s.hidden && ((s.bild?.n === 'raum' && s.bild.a.lage.wirt === s.bild.a.lage.du) || (s.bild?.n === 'ende' && s.bild.a.startest))) { s.tun(s.bild.n === 'ende' ? 'nochmal' : 'los'); runden++; prot.push([t0, s.i, 'los']); break; }
    for (let rest = z() * (z() < 0.3 ? 30000 : 4000); rest > 0; rest -= 1000) { await warte(Math.min(1000, rest)); if (mitUpdate && z() < 0.3) await neuLaden(prot); const s = spieler.find((x) => !x.hidden && !x.netzweg && x.f.nurBots); if (s && z() < 0.4) { W.wer = s.i; s.f.beenden(); W.wer = undefined; beendet++; prot.push([Math.round(W.t - 1e6), s.i, 'beendet']); } } // nur noch Bots übrig
  }
  for (const h of spieler) { if (h.hidden) h.zeigen(); if (h.netzweg) da(h); } await neuLaden(prot); await warte(25000);
  if (mitUpdate) for (let k = 0; k < 2; k++) { if (raumVon(code)?.zustand === 'warten') await warte(46e3); await warte(6000); if (await neuLaden(prot)) await warte(6000); } // 45 s: so oft sieht der Raum nach
  for (let vor = null; vor !== raumVon(code)?.zustand;) { vor = raumVon(code)?.zustand; await warte(6000); } // ging die Runde gerade erst zu Ende, läuft auf den Handys noch der Schluss
  const r = raumVon(code), zust = r?.zustand ?? 'weg';
  if (mitUpdate && r && zust === 'warten' && r.sitze.some((s) => s.draht) && DO.inst.get(code).env.STAND.id !== 'v' + SRV.stand) fund('Raum läuft noch mit dem alten Stand', '-', prot);
  if (SRV.doppelt) { fund('Raum wechselt zweimal wegen desselben Updates', '-', prot); SRV.doppelt = 0; }
  if (SRV.abgebrochen) { fund('Runde abgebrochen', '-', prot); SRV.abgebrochen = 0; }
  spieler.forEach((h, i) => { let schlecht = null; const n = h.bild?.n;
    if (['raum', 'ende', 'RUNDE'].includes(n) && zust === 'weg') schlecht = 'Raum weg, Handy zeigt ' + n;
    else if (n === 'hinweis' && zust === 'laeuft' && /Runde läuft noch/.test(h.bild.a.text)) schlecht = null; // wartet richtig, die Runde hat noch den alten Stand
    else if (n === 'hinweis') schlecht = 'hängt im Hinweis ' + h.bild.a.text;
    else if (['raum', 'ende'].includes(n) && !h.bild.a.verbunden && !h.bild.a.neuDa) schlecht = 'hängt bei „Verbinde neu“ in ' + n;
    else if (zust === 'laeuft' && ['raum', 'ende'].includes(n)) schlecht = 'Runde läuft (t=' + r.t + '), Handy zeigt ' + n;
    else if (zust === 'warten' && n === 'RUNDE') schlecht = 'keine Runde, Handy zeigt RUNDE';
    else if (zust === 'laeuft' && n === 'RUNDE') { const d = h.runde.gast.tick - r.t; if (d < 1 || d > 25) schlecht = 'Uhr falsch: ' + Math.round(d / 10) * 10; }
    if (schlecht) fund(schlecht.replace(/t=-?\d+/, 't'), i, prot); });
}
process.exitCode = funde.size ? 1 : 0; console.log(funde.size ? 'FEHLER' : 'alles OK', '· Läufe', laeufe, 'Runden gestartet', runden, 'davon beendet', beendet, ...(mitUpdate ? ['· Updates', updates, 'Räume selbst gewechselt', SRV.wechsel, 'Handys neu geladen', geladen] : [])); for (const [k, v] of funde) console.log(v.n + '×', k, '| Handy', v.i, '|', v.prot);
