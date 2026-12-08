// ARCHITEKTUR: Musik und Sounds (ab 0.59.0, Wunsch Lukas). Klangbild (Stücke, Töne, Lautstärken): design/klang.js.
// - Beide Schalter liegen in den Einstellungen und sind standardmäßig AUS (Wunsch Lukas: niemand soll überrascht werden).
//   Gemerkt auf dem Gerät (localStorage idlechurch_klang), nicht im Spielstand und nicht in der Wolke.
// - Musik: <audio> über Web Audio (GainNode – iOS ignoriert sonst die Lautstärke). Die Datei wird per fetch als Blob
//   geladen (ganze Antwort, so speichert sie der Service Worker; keine Teil-Anfragen). Stücke im Wechsel, ein-/ausgeblendet.
//   App im Hintergrund → Musik pausiert. iOS erlaubt Ton erst nach einer Berührung: dann startet sie beim nächsten Tippen.
// - Sounds: im Browser erzeugte Töne mit etwas Hall. spielen(name) tut nichts, solange Sounds aus sind.
// - audioSession „ambient“ (Safari ab 16.4): respektiert den Lautlos-Schalter und läuft neben anderer Musik/Podcasts.
import { MUSIK, SOUNDS, SOUNDS_ALLGEMEIN } from '../../design/klang.js';

const SCHLUESSEL = 'idlechurch_klang';

export function klangEinstellungLesen() {
  try {
    const roh = JSON.parse(localStorage.getItem(SCHLUESSEL) || '{}');
    return { musik: roh.musik === true, sounds: roh.sounds === true };
  } catch { return { musik: false, sounds: false }; }
}

function einstellungSpeichern(e) {
  try { localStorage.setItem(SCHLUESSEL, JSON.stringify(e)); } catch { /* voll/gesperrt: gilt nur bis zum Neustart */ }
}

let ctx = null;
let soundsAusgang = null;
let musikAusgang = null;
let audio = null;
let stueck = Math.floor(Math.random() * MUSIK.stuecke.length);
let musikLaeuft = false;
let wartet = null; // Timer bis zum nächsten Stück
let blobUrl = null;
const zuletzt = {};
const einstellung = klangEinstellungLesen();

function kontext() {
  if (ctx) return ctx;
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return null;
  try { if (navigator.audioSession) navigator.audioSession.type = 'ambient'; } catch { /* älteres Safari */ }
  ctx = new AC();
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
  musikAusgang = ctx.createGain();
  musikAusgang.gain.value = 0;
  musikAusgang.connect(ctx.destination);
  return ctx;
}

function aufwecken() {
  const c = kontext();
  if (c && c.state !== 'running') c.resume().catch(() => {});
  return c;
}

// ---------- Sounds ----------
function ton(c, ziel, start, t) {
  const o = c.createOscillator();
  const g = c.createGain();
  const a = t.a ?? 0.008;
  const ende = start + a + t.d;
  o.type = t.welle || 'sine';
  o.frequency.setValueAtTime(t.f, start);
  if (t.gleiten) o.frequency.exponentialRampToValueAtTime(t.gleiten, start + Math.min(t.d, 0.15));
  g.gain.setValueAtTime(0.0001, start);
  g.gain.linearRampToValueAtTime(t.v, start + a);
  g.gain.exponentialRampToValueAtTime(0.0001, ende);
  o.connect(g); g.connect(ziel);
  o.start(start); o.stop(ende + 0.05);
  for (const [faktor, anteil] of t.ober || []) {
    ton(c, ziel, start, { ...t, f: t.f * faktor, gleiten: t.gleiten ? t.gleiten * faktor : 0, v: t.v * anteil, d: t.d * 0.7, ober: null });
  }
}

export function spielen(name) {
  if (!einstellung.sounds || document.hidden) return;
  const s = SOUNDS[name];
  if (!s) return;
  const jetzt = performance.now();
  if (s.abstandMs && jetzt - (zuletzt[name] || 0) < s.abstandMs) return;
  zuletzt[name] = jetzt;
  const c = aufwecken();
  if (!c || c.state !== 'running') return; // iOS: erst nach der ersten Berührung
  const t0 = c.currentTime + 0.01;
  for (const t of s.toene) ton(c, soundsAusgang, t0 + (t.t || 0), t);
}

// ---------- Musik ----------
function blenden(ziel, ms) {
  if (!ctx) return;
  const g = musikAusgang.gain;
  const jetzt = ctx.currentTime;
  g.cancelScheduledValues(jetzt);
  g.setValueAtTime(g.value, jetzt);
  g.linearRampToValueAtTime(ziel, jetzt + ms / 1000);
}

async function stueckLaden(i) {
  const antwort = await fetch(MUSIK.stuecke[i]);
  if (!antwort.ok) throw new Error('Musik fehlt');
  const blob = await antwort.blob();
  if (blobUrl) URL.revokeObjectURL(blobUrl);
  blobUrl = URL.createObjectURL(blob);
  return blobUrl;
}

function audioBauen() {
  if (audio) return audio;
  audio = new Audio();
  audio.preload = 'auto';
  audio.setAttribute('playsinline', '');
  try { ctx.createMediaElementSource(audio).connect(musikAusgang); } catch { /* ohne Web Audio: normale Lautstärke */ audio.volume = MUSIK.lautstaerke; }
  audio.addEventListener('ended', () => {
    musikLaeuft = false;
    stueck = (stueck + 1) % MUSIK.stuecke.length;
    wartet = setTimeout(() => { wartet = null; musikStarten(true); }, MUSIK.pauseZwischenMs);
  });
  return audio;
}

async function musikStarten(neuesStueck = false) {
  if (!einstellung.musik || document.hidden || musikLaeuft) return;
  const c = aufwecken();
  if (!c) return;
  const a = audioBauen();
  musikLaeuft = true;
  try {
    if (neuesStueck || !a.src) { a.src = await stueckLaden(stueck); }
    if (!einstellung.musik || document.hidden) { musikLaeuft = false; return; }
    await a.play();
    blenden(MUSIK.lautstaerke, MUSIK.einblendenMs);
  } catch {
    musikLaeuft = false; // z. B. noch keine Berührung (iOS) oder Datei fehlt – beim nächsten Tippen erneut
  }
}

function musikPausieren() {
  if (wartet) { clearTimeout(wartet); wartet = null; }
  if (!audio || !musikLaeuft) { musikLaeuft = false; return; }
  musikLaeuft = false;
  blenden(0, MUSIK.ausblendenMs);
  const a = audio;
  setTimeout(() => { if (!musikLaeuft) a.pause(); }, MUSIK.ausblendenMs);
}

// ---------- Einrichten / Schalter ----------
// Gibt { an: () => { musik, sounds }, musikUmschalten, soundsUmschalten } zurück (für Einstellungen in main.js).
export function klangEinrichten() {
  // Erste Berührung: Ton freischalten (iOS) und ggf. Musik starten
  const tippen = () => {
    if (!einstellung.musik && !einstellung.sounds) return;
    aufwecken();
    if (einstellung.musik && !musikLaeuft && !wartet) musikStarten();
  };
  document.addEventListener('pointerdown', tippen, { passive: true });
  document.addEventListener('touchend', tippen, { passive: true });
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      musikPausieren();
      if (ctx && ctx.state === 'running') setTimeout(() => { if (document.hidden) ctx.suspend().catch(() => {}); }, MUSIK.ausblendenMs + 100);
    } else if (einstellung.musik || einstellung.sounds) {
      aufwecken();
      if (einstellung.musik) musikStarten();
    }
  });
  if (einstellung.musik) musikStarten(); // klappt auf iOS erst nach der ersten Berührung (siehe tippen)

  return {
    an: () => ({ ...einstellung }),
    musikUmschalten() {
      einstellung.musik = !einstellung.musik;
      einstellungSpeichern(einstellung);
      if (einstellung.musik) musikStarten(); else musikPausieren();
    },
    soundsUmschalten() {
      einstellung.sounds = !einstellung.sounds;
      einstellungSpeichern(einstellung);
      if (einstellung.sounds) { aufwecken(); setTimeout(() => spielen('belohnung'), 60); } // kurze Hörprobe
    },
  };
}
