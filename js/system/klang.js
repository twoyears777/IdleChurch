// ARCHITEKTUR: Musik und Sounds (ab 0.59.0, Wunsch Lukas). Klangbild (Stücke, Töne, Lautstärken): design/klang.js.
// - Beide Schalter liegen in den Einstellungen und sind standardmäßig AUS (Wunsch Lukas: niemand soll überrascht werden).
//   Gemerkt auf dem Gerät (localStorage idlechurch_klang), nicht im Spielstand und nicht in der Wolke.
// - Musik: normales <audio> (ab 0.59.1, vorher Web Audio – blieb auf dem iPhone stumm), Lautstärke fest in den Dateien,
//   Stücke im Wechsel (Ein-/Ausblenden steckt in den Dateien).
//   App im Hintergrund → Musik pausiert. iOS erlaubt Ton erst nach einer Berührung: dann startet sie beim nächsten Tippen.
// - Sounds: Aufnahmen (ab 0.59.2) mit etwas Hall. spielen(name) tut nichts, solange Sounds aus sind. Jeder Knopf klickt leise.
// - audioSession „playback“ (ab 0.59.2, Wunsch Lukas): spielt auch im Stummmodus des iPhones (vorher „ambient“ = still).
//   Folge (iOS-Regel): andere Musik (Spotify …) pausiert, solange das Spiel Ton macht. Beide Schalter bleiben Standard AUS.
import { MUSIK, SOUNDS, SOUNDS_ALLGEMEIN, SOUND_DATEIEN } from '../../design/klang.js';
import { soundPfad } from '../../design/assets.js';

const SCHLUESSEL = 'idlechurch_klang';

export function klangEinstellungLesen() {
  try {
    const roh = JSON.parse(localStorage.getItem(SCHLUESSEL) || '{}');
    return { musik: roh.musik === true, sounds: roh.sounds === true, ...(roh.musikVorher === true ? { musikVorher: true } : {}) };
  } catch { return { musik: false, sounds: false }; }
}

function einstellungSpeichern(e) {
  try { localStorage.setItem(SCHLUESSEL, JSON.stringify(e)); } catch { /* voll/gesperrt: gilt nur bis zum Neustart */ }
}

let ctx = null;
let soundsAusgang = null;
let audio = null;
// ab 0.90.0: Stücke dieses Modus – Standard die Theme-Stücke; ein Event kann eigene mitbringen (klangEinrichten({ musik }))
let stuecke = MUSIK.stuecke;
let stueck = Math.floor(Math.random() * stuecke.length);
let musikLaeuft = false;
let wartet = null; // Timer bis zum nächsten Stück
let musikFehler = 0; // ab 0.60.0: Ladefehler in Folge (offline) – nach einer Runde durch alle Stücke wird nicht weiter gesprungen
let freigeschaltet = false;
const zuletzt = {};
const einstellung = klangEinstellungLesen();

function kontext() {
  if (ctx) return ctx;
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return null;
  // ab 1.21.0 (Stabilitäts-Check): Anlegen kann scheitern (iOS-Grenze für Audio-Kontexte) → still bleiben statt bei jedem Tippen zu werfen
  try { ctx = new AC(); } catch { ctx = null; return null; }
  soundsAusgang = ctx.createGain();
  soundsAusgang.gain.value = SOUNDS_ALLGEMEIN.lautstaerke;
  soundsAusgang.connect(ctx.destination);
  // Kirchenhall: kurzes, abklingendes Rauschen als Raumantwort (keine Datei nötig)
  try {
    const hall = ctx.createConvolver();
    const laenge = Math.floor(ctx.sampleRate * SOUNDS_ALLGEMEIN.hallSek);
    const ir = ctx.createBuffer(2, laenge, ctx.sampleRate);
    for (let k = 0; k < 2; k++) {
      const d = ir.getChannelData(k);
      for (let i = 0; i < laenge; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / laenge, 3);
    }
    hall.buffer = ir;
    const nass = ctx.createGain();
    nass.gain.value = SOUNDS_ALLGEMEIN.hall;
    soundsAusgang.connect(hall); hall.connect(nass); nass.connect(ctx.destination);
  } catch { /* ohne Hall */ }
  return ctx;
}

function aufwecken() {
  const c = kontext();
  if (!c) return null;
  if (c.state !== 'running') c.resume().catch(() => {});
  if (!freigeschaltet) { // iOS: ein stiller Mini-Ton im Antippen schaltet Web Audio frei (ab 0.59.1)
    try {
      const q = c.createBufferSource();
      q.buffer = c.createBuffer(1, 1, 22050);
      q.connect(c.destination); q.start(0);
      freigeschaltet = true;
    } catch { /* später nochmal */ }
  }
  return c;
}

// ---------- Sounds ----------
// ab 0.59.2: Aufnahmen (design/klang.js → SOUNDS) statt erzeugter Töne. Werden beim Einschalten bzw. beim ersten
// Antippen geladen (klein, ~180 KB, liegen auch im Offline-Speicher). Rangfolge: Klick (0) < Fenster (1) < richtiger
// Sound (2) – ein „nebenbei“-Sound wartet kurz und entfällt, wenn gleichzeitig ein wichtigerer angefragt wurde.
const puffer = {};
let laedt = null, dateien = SOUND_DATEIEN;
const LADE_LIMIT_MS = 15000; // ab 1.21.0: Zeitgrenze je Sound-Datei (Technik)
const LADE_VERSUCHE = 3; // ab 1.21.0: so oft werden einzelne fehlende Sounds nachgeladen
let ladeVersuche = 0;
const angefragt = [0, 0, 0];

function laden() {
  if (laedt || !kontext()) return laedt;
  // ab 1.21.0 (Stabilitäts-Check): Zeitgrenze je Datei (ohne Netz hing das Laden sonst für immer), schon geladene Sounds nicht
  // noch einmal holen, und fehlt danach noch ein Teil, beim nächsten Tippen neu versuchen (höchstens LADE_VERSUCHE mal).
  laedt = Promise.all(dateien.filter((pfad) => !puffer[pfad]).map(async (pfad) => {
    const abbruch = new AbortController();
    const uhr = setTimeout(() => abbruch.abort(), LADE_LIMIT_MS);
    try {
      const antwort = await fetch(pfad, { signal: abbruch.signal });
      if (!antwort.ok) return;
      const daten = await antwort.arrayBuffer();
      puffer[pfad] = await new Promise((ok, fehler) => {
        const p = ctx.decodeAudioData(daten, ok, fehler);
        if (p && p.then) p.then(ok, fehler);
      });
    } catch { /* fehlt: dieser Sound bleibt still */ } finally { clearTimeout(uhr); }
  })).then(() => {
    if (!Object.keys(puffer).length) laedt = null; // alles fehlgeschlagen (kurz offline) → beim nächsten Tippen neu, wie bisher
    else if (dateien.some((pfad) => !puffer[pfad]) && ++ladeVersuche < LADE_VERSUCHE) laedt = null; // nur ein Teil da
  }); // ab 0.60.0: fehlgeschlagen (kurz offline) → beim nächsten Tippen neu
  return laedt;
}

function lage(c, start, l) {
  const d = Array.isArray(l.d) ? l.d[Math.floor(Math.random() * l.d.length)] : l.d;
  const buf = puffer[soundPfad(d)];
  if (!buf) return;
  const q = c.createBufferSource();
  q.buffer = buf;
  q.playbackRate.value = l.r || 1;
  const g = c.createGain();
  g.gain.value = l.v ?? 1;
  q.connect(g); g.connect(soundsAusgang);
  q.start(start);
}

function abspielen(s, seit) {
  const c = kontext();
  if (!c) return;
  const los = () => { const t0 = c.currentTime + 0.01; for (const l of s.lagen) lage(c, t0 + (l.t || 0), l); };
  const bereit = () => (c.state === 'running' ? Promise.resolve() : c.resume());
  // noch nicht geladen/aufgewacht → nachholen, wenn es schnell geht (sonst wäre es zu spät)
  Promise.all([laden(), bereit()]).then(() => { if (performance.now() - seit < 1500) los(); }).catch(() => {});
}

export function spielen(name) {
  if (!einstellung.sounds || document.hidden) return;
  const s = SOUNDS[name];
  if (!s) return;
  const jetzt = performance.now();
  if (s.abstandMs && jetzt - (zuletzt[name] || 0) < s.abstandMs) return;
  zuletzt[name] = jetzt;
  const rang = name === 'tipp' ? 0 : s.nebenbei ? 1 : 2;
  angefragt[rang] = jetzt;
  if (rang === 2) return abspielen(s, jetzt);
  setTimeout(() => {
    for (let r = rang + 1; r < 3; r++) if (performance.now() - angefragt[r] < SOUNDS_ALLGEMEIN.nebenbeiMs) return;
    abspielen(s, jetzt);
  }, 40);
}

// ---------- Musik ----------
// ab 0.59.1 (Hotfix, iPhone blieb stumm): normales <audio> ohne Web Audio, Lautstärke steckt fest in den Dateien
// (iOS ignoriert audio.volume). play() wird direkt im Antippen aufgerufen – vorher wurde erst geladen, dann gestartet,
// und iOS hat den Start dann nicht mehr als Antippen gewertet. Der Service Worker lässt musik/ durch (sw.js).
function audioBauen() {
  if (audio) return audio;
  audio = new Audio();
  audio.preload = 'none';
  audio.setAttribute('playsinline', '');
  audio.src = stuecke[stueck];
  audio.addEventListener('ended', () => {
    musikLaeuft = false;
    stueck = (stueck + 1) % stuecke.length;
    audio.src = stuecke[stueck];
    wartet = setTimeout(() => { wartet = null; musikStarten(); }, MUSIK.pauseZwischenMs);
  });
  // ab 0.60.0 (Review): Anruf, Siri, Kopfhörer ab o. Ä. pausiert das <audio> von außen → beim nächsten Tippen/Zurückkommen
  // wieder starten (vorher blieb musikLaeuft hängen und die Musik für immer still).
  audio.addEventListener('pause', () => { if (!audio.ended) musikLaeuft = false; });
  audio.addEventListener('playing', () => { musikFehler = 0; });
  // Netzfehler mitten im Stück: zum nächsten Stück (höchstens einmal rundherum, dann bis zum nächsten Tippen still)
  audio.addEventListener('error', () => {
    musikLaeuft = false;
    if (++musikFehler >= stuecke.length) return;
    stueck = (stueck + 1) % stuecke.length;
    audio.src = stuecke[stueck];
    if (!wartet) wartet = setTimeout(() => { wartet = null; musikStarten(); }, MUSIK.pauseZwischenMs);
  });
  return audio;
}

// muss bei Bedarf synchron aus einem Antippen heraus laufen (kein await davor)
function musikStarten() {
  if (!einstellung.musik || document.hidden || musikLaeuft || gehalten) return;
  const a = audioBauen();
  musikLaeuft = true;
  let p;
  try { p = a.play(); } catch { musikLaeuft = false; return; }
  // noch kein Antippen (iOS) – beim nächsten Tippen erneut. Nur wenn wirklich nichts läuft (schnelles Aus/An: alter play() bricht ab)
  if (p && p.catch) p.catch(() => { if (a.paused) musikLaeuft = false; });
}

function musikPausieren() {
  if (wartet) { clearTimeout(wartet); wartet = null; }
  musikLaeuft = false;
  if (audio) audio.pause();
}

// ab 1.42.0: Musik anhalten, solange etwas mit eigenem Ton läuft (Film der Ankündigung), danach geht sie weiter
let gehalten = false;
export function musikHalten(an) {
  gehalten = an;
  if (an) musikPausieren(); else musikStarten();
}

// ---------- Einrichten / Schalter ----------
// Gibt { an: () => { musik, sounds }, musikUmschalten, soundsUmschalten } zurück (für Einstellungen in main.js).
// ab 0.60.0 (Review): „playback“ erst, wenn Musik oder Sounds an sind – sonst pausierte Spotify o. Ä. auch bei Spielern,
// die nie Ton eingeschaltet haben. Beide aus → wieder „auto“.
function audioSessionSetzen() {
  try {
    if (navigator.audioSession) navigator.audioSession.type = (einstellung.musik || einstellung.sounds) ? 'playback' : 'auto';
  } catch { /* älteres Safari */ }
}

// ab 0.90.0 (Wunsch Lukas: vielleicht eigene Musik je Event): optionen.musik = Liste eigener Stücke (Pfade unter musik/,
// design/eventwelt/<bilder>.js → musik). Ohne Angabe (null/leer) die normale Musik – so gibt es keine Anfrage nach
// einer Datei, die es (noch) nicht gibt.
export function klangEinrichten(optionen = {}) {
  if (Array.isArray(optionen.musik) && optionen.musik.length) { stuecke = optionen.musik; stueck = Math.floor(Math.random() * stuecke.length); }
  if (Array.isArray(optionen.sounds)) dateien = [...new Set(optionen.sounds.flatMap((n) => SOUNDS[n].lagen.flatMap((l) => [].concat(l.d))))].map(soundPfad); // ab 1.29.0: DESERT lädt nur seine eigenen Klänge
  audioSessionSetzen();
  // Erste Berührung: Ton freischalten (iOS) und ggf. Musik starten
  const tippen = () => {
    if (einstellung.sounds) { aufwecken(); laden(); }
    if (einstellung.musik && !musikLaeuft && !wartet) musikStarten();
  };
  // ab 0.59.2: jeder Knopf klickt leise (entfällt, wenn der Knopf selbst einen Sound oder ein Fenster auslöst)
  document.addEventListener('click', (e) => { if (e.target.closest?.('button, [role="button"], [role="switch"]')) spielen('tipp'); }, { capture: true });
  // ab 0.59.1: bei Touch zählt für iOS erst „Finger hoch“ als Antippen (pointerdown reicht nicht)
  for (const art of ['touchend', 'pointerup', 'click', 'keydown']) document.addEventListener(art, tippen, { passive: true, capture: true });
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      musikPausieren();
      if (ctx && ctx.state === 'running') setTimeout(() => { if (document.hidden) ctx.suspend().catch(() => {}); }, 300);
    } else {
      if (einstellung.sounds) aufwecken();
      if (einstellung.musik) musikStarten();
    }
  });
  if (einstellung.musik) musikStarten(); // klappt auf iOS erst nach der ersten Berührung (siehe tippen)

  const schalter = {
    an: () => ({ musik: einstellung.musik, sounds: einstellung.sounds }),
    musikUmschalten() {
      einstellung.musik = !einstellung.musik;
      einstellungSpeichern(einstellung);
      audioSessionSetzen();
      if (einstellung.musik) musikStarten(); else musikPausieren();
    },
    soundsUmschalten(probe = 'belohnung') {
      einstellung.sounds = !einstellung.sounds;
      einstellungSpeichern(einstellung);
      audioSessionSetzen();
      if (einstellung.sounds) { aufwecken(); laden(); spielen(probe); } // kurze Hörprobe (wird nachgeholt, bis der Ton läuft)
      else if (ctx && ctx.state === 'running') ctx.suspend().catch(() => {}); // ab 0.60.0: Audio schlafen legen (Akku)
    },
    // Ein Schalter für alles (ab 1.29.0, DESERT, Go Lukas 28.12.2026): aus = Sounds und Musik still, an = Sounds und die Musik, falls sie vorher lief
    tonAn: () => einstellung.sounds || einstellung.musik,
    tonUmschalten(probe) {
      if (schalter.tonAn()) { einstellung.musikVorher = einstellung.musik; if (einstellung.musik) schalter.musikUmschalten(); if (einstellung.sounds) schalter.soundsUmschalten(); einstellungSpeichern(einstellung); } else {
        schalter.soundsUmschalten(probe); if (einstellung.musikVorher) schalter.musikUmschalten();
      }
    },
  };
  return schalter;
}
