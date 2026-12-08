// ARCHITEKTUR: Musik und Sounds (ab 0.59.0, Wunsch Lukas). Klangbild (Stücke, Töne, Lautstärken): design/klang.js.
// - Beide Schalter liegen in den Einstellungen und sind standardmäßig AUS (Wunsch Lukas: niemand soll überrascht werden).
//   Gemerkt auf dem Gerät (localStorage idlechurch_klang), nicht im Spielstand und nicht in der Wolke.
// - Musik: normales <audio> (ab 0.59.1, vorher Web Audio – blieb auf dem iPhone stumm), Lautstärke fest in den Dateien,
//   Stücke im Wechsel (Ein-/Ausblenden steckt in den Dateien).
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
let audio = null;
let stueck = Math.floor(Math.random() * MUSIK.stuecke.length);
let musikLaeuft = false;
let wartet = null; // Timer bis zum nächsten Stück
let freigeschaltet = false;
const zuletzt = {};
const einstellung = klangEinstellungLesen();

function kontext() {
  if (ctx) return ctx;
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return null;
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
  const c = kontext();
  if (!c) return;
  const los = () => { const t0 = c.currentTime + 0.01; for (const t of s.toene) ton(c, soundsAusgang, t0 + (t.t || 0), t); };
  if (c.state === 'running') return los();
  // ab 0.59.1: noch nicht freigeschaltet/aufgewacht → nachholen, sobald der Ton läuft (statt verwerfen)
  c.resume().then(() => { if (performance.now() - jetzt < 1500) los(); }).catch(() => {});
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
  audio.src = MUSIK.stuecke[stueck];
  audio.addEventListener('ended', () => {
    musikLaeuft = false;
    stueck = (stueck + 1) % MUSIK.stuecke.length;
    audio.src = MUSIK.stuecke[stueck];
    wartet = setTimeout(() => { wartet = null; musikStarten(); }, MUSIK.pauseZwischenMs);
  });
  return audio;
}

// muss bei Bedarf synchron aus einem Antippen heraus laufen (kein await davor)
function musikStarten() {
  if (!einstellung.musik || document.hidden || musikLaeuft) return;
  const a = audioBauen();
  musikLaeuft = true;
  let p;
  try { p = a.play(); } catch { musikLaeuft = false; return; }
  if (p && p.catch) p.catch(() => { musikLaeuft = false; }); // noch kein Antippen (iOS) – beim nächsten Tippen erneut
}

function musikPausieren() {
  if (wartet) { clearTimeout(wartet); wartet = null; }
  musikLaeuft = false;
  if (audio) audio.pause();
}

// ---------- Einrichten / Schalter ----------
// Gibt { an: () => { musik, sounds }, musikUmschalten, soundsUmschalten } zurück (für Einstellungen in main.js).
export function klangEinrichten() {
  try { if (navigator.audioSession) navigator.audioSession.type = 'ambient'; } catch { /* älteres Safari */ }
  // Erste Berührung: Ton freischalten (iOS) und ggf. Musik starten
  const tippen = () => {
    if (einstellung.sounds) aufwecken();
    if (einstellung.musik && !musikLaeuft && !wartet) musikStarten();
  };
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
      if (einstellung.sounds) { aufwecken(); spielen('belohnung'); } // kurze Hörprobe (wird nachgeholt, bis der Ton läuft)
    },
  };
}
