// LOGIK: Ein Match-Raum auf dem Server (ab 1.26.0): Plätze, Eingaben, Bots als Vertretung, Revanche, Grenzen.
// Kennt weder WebSocket noch Cloudflare (die Leitung kommt als „draht“ von außen), damit er sich ohne beides testen lässt. Läuft in server/match/worker.mjs.
import { MATCH } from '../inhalte/match.js';
import { MATCH_NETZ as N } from '../inhalte/matchnetz.js';
import { matchNeu, matchSchritt, matchBot, matchAbschliessen, sieht, LEER } from './match.js';
import { VERSION, eingabeLesen, bildPacken } from './matchpost.js';
import { nameSauber } from './matchstand.js';

const FIGUREN = Object.keys(MATCH.figuren), PLAETZE = MATCH.figurenAnzahl, TAKT_MS = 1000 / MATCH.takt;
const nurFuerDich = new Set(['prallt', 'landet', 'abgefangen', 'posaune']); // das rechnet jedes Handy selbst
const ueberall = new Set(['ko', 'ende', 'treffer', 'geschuetzt']); // sieht jeder, auch wenn der Getroffene im Busch sitzt (so ist es auch gegen Bots)

const neuerSitz = (schluessel) => ({ schluessel, draht: null, ein: new Map(), letzte: LEER, letzteTick: 0, nachhol: null, ms: 0, ereignisse: [], neuster: -1e4, wegSeit: 0, gehoert: 0, still: false });

export class MatchRaum {
  // version = Stand der Regeln, muss auf Server und Handy gleich sein. neu = es gibt etwas zu merken (worker.mjs)
  constructor(saat, jetzt, version = VERSION) { this.version = version; this.neu = true; this.schlussText = null; this.saat = saat | 0; this.zustand = 'warten'; this.sitze = []; this.seit = this.leerSeit = this.letzter = jetzt; this.z = null; this.schuld = 0; this.runde = 0; this.nur = false; this.wartung = false; this.zaehl = { zuSpaet: 0, nachgeholt: 0, kaputt: 0, raus: 0 }; }

  // Was der Server sich merkt, falls er zwischendurch schlafen geht (keiner da, weil alle gerade den Link verschicken) oder neu startet: Plätze, Nummer der Runde und letztes Ergebnis, keine laufende Runde
  merken() { return { saat: this.saat, seit: this.seit, runde: this.runde, schlussText: this.schlussText, sitze: this.sitze.filter((s) => !s.gegangen).map(({ schluessel, name, figur }) => ({ schluessel, name, figur })) }; }
  static wecken(m, jetzt, version = VERSION) {
    const r = new MatchRaum(m.saat, jetzt, version); r.seit = m.seit; r.runde = m.runde; r.schlussText = m.schlussText || null; r.leerSeit = jetzt;
    r.sitze = m.sitze.map((s) => ({ ...neuerSitz(s.schluessel), ...s, wegSeit: jetzt })); return r;
  }
  // hallo = { v, schluessel, name, figur }; draht = { senden(daten), zu(code, grund) }. → Platz oder null (dann ist der Draht zu)
  rein(hallo, draht, jetzt) {
    const nein = (code, grund) => { draht.zu(code, grund); return null; };
    if (!hallo || typeof hallo !== 'object' || hallo.v !== this.version) return nein(N.zu.version, 'version');
    if (typeof hallo.schluessel !== 'string' || !/^[a-z0-9]{16,40}$/.test(hallo.schluessel)) return nein(N.zu.kaputt, 'schluessel');
    let s = this.sitze.find((x) => x.schluessel === hallo.schluessel), neu = false;
    if (s) { const alt = s.draht; s.draht = null; if (alt && alt !== draht) alt.zu(N.zu.ersetzt, 'ersetzt'); } else {
      let platz = this.sitze.length;
      if (platz >= PLAETZE) {
        platz = this.entbehrlich(jetzt, nameSauber(hallo.name)); if (platz < 0) return nein(N.zu.voll, 'voll');
        const alt = this.sitze[platz], d = alt.draht; alt.draht = null; d?.zu(N.zu.stumm, 'platz weg');
      }
      s = neuerSitz(hallo.schluessel); this.sitze[platz] = s; neu = true;
    }
    if (this.zustand === 'warten' || !s.name) { s.name = nameSauber(hallo.name) || s.name || 'Gast'; if (FIGUREN.includes(hallo.figur)) s.figur = hallo.figur; if (!s.figur) s.figur = FIGUREN[0]; }
    s.daten = hallo.daten === true; // dieses Handy meldet die Runde an die Datenbank (js/system/matchmeldung.js): Dann sehen alle im Raum den Hinweis, auch Gäste
    Object.assign(s, { draht, neuster: -1e4, fenster: jetzt, anzahl: 0, texte: 0, wegSeit: 0, gehoert: jetzt, still: false, ereignisse: [], gegangen: false });
    if (neu && this.zustand === 'laeuft') { const i = this.sitze.indexOf(s); this.plaetze[i] = { name: s.name, figur: this.plaetze[i].figur }; } // kommt mitten in der Runde dazu: übernimmt einen Bot
    this.leerSeit = 0; if (this.zustand === 'warten' && this.schlussText) this.senden(s, this.schlussText); // war beim Rundenende kurz weg: das Ergebnis kommt nach
    this.lage(); return s;
  }
  // Raum voll: Welcher Platz ist am ehesten frei? Erst wer selbst gegangen ist, dann wer am längsten weg ist. -1 = alle da.
  // Den Link zu verschicken dauert: Wer kurz weg ist, behält seinen Platz. Nur unter demselben Namen geht es schnell, das ist fast immer derselbe in einem zweiten Browser
  entbehrlich(jetzt, name) {
    let platz = -1, lang = 0;
    this.sitze.forEach((s, i) => { const weg = s.gegangen ? Infinity : !s.draht ? jetzt - s.wegSeit : s.still ? jetzt - s.gehoert : 0; if (weg > lang && weg > (s.name === name ? N.platzGleichMs : N.platzNehmenMs)) { lang = weg; platz = i; } });
    return platz;
  }
  wirt() { return this.sitze.find((s) => s.draht && !s.still) || this.sitze.find((s) => s.draht) || null; } // starten darf der Erste, der gerade da ist
  // Alles außer dem laufenden Spielstand: wer da ist und welche Runde läuft
  lage() {
    this.neu = true; const wirt = this.wirt(), sitze = this.sitze.map((s) => ({ name: s.name, figur: s.figur, da: !!s.draht && !s.still, ms: s.ms }));
    for (const s of this.sitze) this.senden(s, JSON.stringify({ art: 'lage', zustand: this.zustand, sitze, wartung: this.wartung, du: this.sitze.indexOf(s), wirt: this.sitze.indexOf(wirt), daten: this.sitze.some((x) => x.daten && !x.gegangen), runde: this.zustand === 'laeuft' ? { nr: this.runde, plaetze: this.plaetze, nurBots: this.nur } : null }));
  }
  // Schalter „Wartung“ (ab 1.30.0, worker.mjs): Es startet nichts Neues, die laufende Runde geht zu Ende, der Raum bleibt offen
  wartungIst(an) { if (this.wartung === an) return; this.wartung = an; this.lage(); }
  senden(s, m) { if (!s.draht) return; try { s.draht.senden(m); } catch { this.raus(s, s.draht, this.letzter); } }
  // Verbindung weg. Der Platz bleibt: Wer den Link verschickt, ist kurz in einer anderen App, und wer im Tunnel war, kommt in dieselbe Runde zurück
  raus(s, draht, jetzt) {
    if (!s || s.draht !== draht) return;
    s.draht = null; s.wegSeit = jetzt; s.ein.clear(); s.nachhol = null;
    if (!this.sitze.some((x) => x.draht)) this.leerSeit = jetzt; else this.lage();
  }
  gehen(s, jetzt) { // verlässt den Raum absichtlich
    const d = s.draht; this.raus(s, d, jetzt); s.gegangen = true; if (this.zustand === 'warten') this.aufraeumen(jetzt); d?.zu(N.zu.ende, 'gegangen');
  }
  aufraeumen(jetzt, ms = N.platzHaltenMs) { const n = this.sitze.length; this.sitze = this.sitze.filter((s) => s.draht || (!s.gegangen && jetzt - s.wegSeit < ms)); if (this.sitze.length !== n) this.lage(); }

  nachricht(s, daten, jetzt) {
    s.gehoert = jetzt; if (s.still) { s.still = false; this.lage(); }
    if (jetzt - s.fenster >= 1000) { s.fenster = jetzt; s.anzahl = s.texte = 0; }
    if (typeof daten === 'string') s.texte++;
    if (++s.anzahl > N.nachrichtenJeSek || s.texte > N.texteJeSek || (daten.length ?? 0) > N.laengeMax) return this.rauswurf(s, N.zu.zuViel, 'zu viel', jetzt);
    if (typeof daten !== 'string') return this.eingabe(s, daten, jetzt);
    let m; try { m = JSON.parse(daten); } catch { m = null; }
    if (!m || typeof m !== 'object') return this.kaputt(s, jetzt);
    if (m.art === 'ping') { if (Number.isFinite(m.ms)) { const ms = Math.min(9999, Math.max(0, Math.round(m.ms))), neu = !s.ms || Math.abs(ms - s.ms) > 15; s.ms = ms; if (neu && this.zustand === 'warten') this.lage(); } this.senden(s, JSON.stringify({ art: 'pong', n: Number.isFinite(m.n) ? m.n : 0 })); }
    else if (m.art === 'raus') this.gehen(s, jetzt);
    else if (m.art === 'figur' && this.zustand === 'warten' && FIGUREN.includes(m.figur)) { s.figur = m.figur; this.lage(); }
    else if (m.art === 'name' && this.zustand === 'warten') { s.name = nameSauber(m.name) || s.name; this.lage(); }
    else if (m.art === 'los' && this.zustand === 'warten' && !this.wartung && s === this.wirt()) this.los(jetzt);
    else if (m.art === 'beenden' && this.nurBots(jetzt)) { matchAbschliessen(this.z); this.rundeEnde(jetzt, false, true); }
  }
  eingabe(s, daten, jetzt) {
    const e = eingabeLesen(daten); if (!e) return this.kaputt(s, jetzt);
    if (this.zustand !== 'laeuft' || (this.t < 0 && e.tick > 300)) return; // beim Countdown noch unterwegs aus der vorigen Runde: zählt nicht, sonst stellte das Handy seine Uhr danach
    s.neuster = e.tick + e.liste.length - 1; // auch wenn er verworfen wird: Nur so merkt das Handy, dass seine Uhr falsch geht
    e.liste.forEach((x, i) => {
      const t = e.tick + i;
      if (t > this.t + N.vorausTicks) return;
      if (t > this.t) { if (!s.ein.has(t)) s.ein.set(t, x); return; }
      this.zaehl.zuSpaet++;
      if ((x.feuer || x.spezial) && t > this.t - N.nachholTicks) s.nachhol = x; // ein Schuss geht nicht verloren, nur weil das Netz kurz gehustet hat
    });
  }
  // Kämpfen nur noch Bots? Dann darf jeder im Raum die Runde beenden (ab 1.29.0, Wunsch Lukas 28.12.2026). Wer nur kurz weg ist, kommt vielleicht gleich wieder und zählt so lange als Mensch
  nurBots(jetzt) {
    const mensch = (s) => !!s && !s.gegangen && jetzt - (s.draht ? s.gehoert : s.wegSeit) < N.leerRundeMs;
    return this.zustand === 'laeuft' && this.t > 0 && !this.z.p.some((p, i) => !p.platz && mensch(this.sitze[i]));
  }
  kaputt(s, jetzt) { this.zaehl.kaputt++; s.kaputt = (s.kaputt || 0) + 1; if (s.kaputt >= 3) this.rauswurf(s, N.zu.kaputt, 'kaputt', jetzt); }
  rauswurf(s, code, grund, jetzt) { this.zaehl.raus++; const d = s.draht; this.raus(s, d, jetzt); d?.zu(code, grund); }

  // Start: freie Plätze übernehmen Bots, möglichst mit Figuren, die noch keiner hat
  los(jetzt) {
    this.aufraeumen(jetzt, N.startFehltMs);
    const frei = FIGUREN.filter((f) => !this.sitze.some((s) => s.figur === f)), z0 = (this.saat >>> 0) % 97;
    this.plaetze = this.sitze.map((s) => ({ name: s.name, figur: s.figur }));
    for (let k = 0; this.plaetze.length < PLAETZE; k++) this.plaetze.push({ bot: (z0 + k) % 8, figur: frei.length ? frei.shift() : FIGUREN[(z0 + k) % FIGUREN.length] });
    this.z = matchNeu(this.saat, this.plaetze.map((p) => p.figur)); this.t = -Math.round(N.anlaufSek * MATCH.takt); this.runde++;
    this.zustand = 'laeuft'; this.seit = this.letzter = jetzt; this.schuld = 0; this.dauer = 0; this.nur = false;
    this.sitze.forEach((s) => { s.ein.clear(); s.letzte = LEER; s.letzteTick = 0; s.neuster = -1e4; s.nachhol = null; s.ereignisse = []; });
    this.lage();
  }
  // Im Wartebereich pingt jedes Handy alle zwei Sekunden, solange es vorn ist. Sonst ist es „gerade weg“, auch wenn die Leitung noch steht
  stille(jetzt) {
    let anders = false;
    for (const s of this.sitze) {
      if (!s.draht) continue;
      if (jetzt - s.gehoert > N.platzHaltenMs) { const d = s.draht; this.raus(s, d, s.gehoert); d.zu(N.zu.stumm, 'stumm'); } else if (!s.still && jetzt - s.gehoert > N.stummRaumMs) { s.still = true; anders = true; }
    }
    if (anders) this.lage();
  }
  // Muss regelmäßig aufgerufen werden. → ms bis zum nächsten Mal, 0 = Raum ist zu (nichts darf ewig laufen, jede offene Sekunde kostet)
  takt(jetzt) {
    if (this.zustand === 'warten') {
      if (jetzt - this.seit > N.wartenMs || (this.leerSeit && jetzt - this.leerSeit > N.leerMs)) return this.schluss();
      this.stille(jetzt); this.aufraeumen(jetzt); return 1000;
    }
    if (this.zustand !== 'laeuft') return 0;
    if ((this.leerSeit && jetzt - this.leerSeit > N.leerRundeMs) || jetzt - this.seit > N.rundeMs) return this.rundeEnde(jetzt, true);
    this.schuld += Math.max(0, jetzt - this.letzter); this.letzter = jetzt;
    for (let n = 0; this.schuld >= TAKT_MS; n++) {
      if (n >= 5) { this.schuld = 0; break; } // nach einem Hänger nicht im Zeitraffer nachholen
      this.schuld -= TAKT_MS; this.einTick(jetzt); if (this.z.ende) return this.rundeEnde(jetzt, false);
    }
    return Math.max(1, TAKT_MS - this.schuld);
  }
  einTick(jetzt) {
    const t = ++this.t, z = this.z;
    if (t > 0) {
      matchSchritt(z, z.p.map((_, i) => this.eingabeFuer(i, t, jetzt)));
      if (!z.ende) { const nur = this.nurBots(jetzt); if (nur !== this.nur) { this.nur = nur; this.lage(); } }
      this.sitze.forEach((s, i) => { if (s.draht) for (const e of z.ereignisse) { const x = this.fuerPlatz(e, i); if (x) s.ereignisse.push({ ...x, t }); } });
    } else for (const s of this.sitze) s.ein.delete(t);
    if (t % N.bildAlle === 0 || z.ende) this.sitze.forEach((s, i) => { if (!s.draht) return; this.senden(s, bildPacken(z, i, t, s.neuster === -1e4 ? 127 : Math.min(120, s.neuster - t), s.ereignisse)); s.ereignisse = []; });
  }
  eingabeFuer(i, t, jetzt) {
    const s = this.sitze[i];
    if (!s) return matchBot(this.z, i, N.bots); // freier Platz
    const e = s.ein.get(t), nach = s.nachhol; s.ein.delete(t); s.nachhol = null;
    if (e) { s.letzte = e; s.letzteTick = t; if (nach && !e.feuer && !e.spezial) { this.zaehl.nachgeholt++; return { ...e, feuer: nach.feuer, spezial: nach.spezial, ziel: nach.ziel, weit: nach.weit }; } return e; }
    if (!s.draht ? jetzt - s.wegSeit > N.vertretungMs : t - Math.max(s.letzteTick, 0) > N.stummTicks) return matchBot(this.z, i, N.bots); // Verbindung weg oder Handy still: Ein Bot spielt weiter, bis er zurück ist
    const weiter = t - s.letzteTick <= N.haltenTicks ? { ...s.letzte, feuer: 0, spezial: 0 } : { ...LEER }; // kurze Lücke: weiterlaufen, nie von selbst schießen
    if (nach) { this.zaehl.nachgeholt++; Object.assign(weiter, { feuer: nach.feuer, spezial: nach.spezial, ziel: nach.ziel, weit: nach.weit }); }
    return weiter;
  }
  // Was Platz i von einem Ereignis erfährt: nichts über Leute, die er gerade nicht sieht, außer sie werden getroffen oder sind raus
  fuerPlatz(e, i) {
    if (nurFuerDich.has(e.art)) return null;
    if (ueberall.has(e.art) || e.i === undefined || e.i === i || e.von === i || sieht(this.z, i, e.i)) return e;
    return null;
  }
  rundeEnde(jetzt, abbruch, gleich = false) { // gleich = auf Wunsch beendet: Die Handys zeigen das Ergebnis sofort
    const z = this.z, m = JSON.stringify({ art: 'ende', nr: this.runde, abbruch, gleich, plaetze: z.p.map((p) => ({ platz: p.platz, ko: p.ko, treffer: p.treffer })) }); this.schlussText = abbruch ? null : m;
    for (const s of this.sitze) this.senden(s, m);
    this.sitze.forEach((s) => { s.gehoert = jetzt; }); // im Wartebereich zählt die Stille neu
    this.zustand = 'warten'; this.seit = jetzt; this.saat = Math.imul(this.saat ^ z.saat, 48271) | 0; this.z = null; // Revanche: Raum und Code bleiben, auch wenn gerade keiner verbunden ist
    this.aufraeumen(jetzt); this.lage(); return 500;
  }
  schluss() { this.zustand = 'zu'; for (const s of this.sitze) { const d = s.draht; s.draht = null; d?.zu(N.zu.ende, 'ende'); } return 0; }
}
