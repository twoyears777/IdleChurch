// DESIGN: Klangbild (ab 0.59.0, Wunsch Lukas: „Atmosphäre schaffen, nicht überladen, kein Bling-Bling“).
// Musik: die zwei Theme-Stücke von Lukas (Drive „Idle Church – Release-Pläne/Musik“), leise im Hintergrund, im Wechsel.
// Sounds: ab 0.59.2 echte Aufnahmen (Kenney, CC0, assets/sounds/, Lizenz assets/sounds/LIZENZ-kenney.txt) statt erzeugter
// Töne (Lukas: „klingen billig“). Etwas Kirchenhall darüber. Glocken = Glas-Klänge, per Tonhöhe zu Akkorden gestimmt.
// Abspielen: js/system/klang.js. Alle Werte Vorschlag Claude; Lautstärken 0…1.

import { soundPfad } from './assets.js';

export const MUSIK = {
  stuecke: ['musik/theme-1.mp3', 'musik/theme-2.mp3'],
  // Lautstärke und Ein-/Ausblenden stecken fest in den Dateien (ab 0.59.1: ca. −29 LUFS, 2,5 s ein / 4 s aus),
  // weil iOS die Lautstärke von <audio> ignoriert.
  pauseZwischenMs: 4000, // Stille zwischen zwei Stücken
};

export const SOUNDS_ALLGEMEIN = {
  lautstaerke: 0.9,  // Gesamtlautstärke aller Sounds (ab 0.59.2 klar über der Musik, Wunsch Lukas)
  hall: 0.18,        // Anteil Kirchenhall
  hallSek: 2.0,
  nebenbeiMs: 150,   // „nebenbei“-Sounds (Klick, Fenster) entfallen, wenn gleichzeitig ein richtiger Sound kommt
};

// Ein Sound = Lagen, die zusammen klingen. Lage: d = Datei (assets/sounds/<d>.mp3) oder Liste (zufällig eine davon),
// t = Start (s), v = Lautstärke 0…1, r = Tonhöhe/Tempo (1 = normal; Glocken-Akkord: 1, 1.26, 1.5, 2 = Dur).
// abstandMs = so oft höchstens. nebenbei = Klick/Fenster (leise, entfällt neben richtigen Sounds).
const muenzen = ['chip-lay-1', 'chip-lay-2', 'chip-lay-3'];
const stapel = ['chips-stack-1', 'chips-stack-2', 'chips-stack-3'];

export const SOUNDS = {
  // --- Knöpfe & Fenster (nebenbei) ---
  tipp: { nebenbei: true, abstandMs: 60, lagen: [{ d: 'click-3', v: 0.25 }] },
  fensterAuf: { nebenbei: true, abstandMs: 250, lagen: [{ d: ['bookFlip1', 'bookFlip3'], v: 0.55 }] },
  fensterZu: { nebenbei: true, abstandMs: 250, lagen: [{ d: 'bookClose', v: 0.3, r: 1.1 }] },
  // --- Spiel ---
  einsammeln: { abstandMs: 70, lagen: [{ d: muenzen, v: 0.45 }] },
  kaufen: { abstandMs: 60, lagen: [{ d: stapel, v: 0.6 }] },
  bauen: { lagen: [{ d: 'chop', v: 0.6 }, { d: 'chop', t: 0.18, v: 0.45, r: 0.9 }, { d: 'metalLatch', t: 0.4, v: 0.35 }] },
  segen: { abstandMs: 120, lagen: [{ d: 'glass-5', v: 0.35, r: 1.26 }, { d: 'glass-5', t: 0.08, v: 0.3, r: 1.5 }] },
  karteFliegt: { abstandMs: 150, lagen: [{ d: 'card-slide-1', v: 0.6 }] },
  levelHoch: { lagen: [
    { d: 'glass-1', v: 0.45, r: 0.75 }, { d: 'glass-1', t: 0.09, v: 0.45, r: 0.94 },
    { d: 'glass-1', t: 0.18, v: 0.45, r: 1.12 }, { d: 'glass-1', t: 0.27, v: 0.5, r: 1.5 }, { d: 'maximize-6', v: 0.3 },
  ] },
  neueKarte: { lagen: [{ d: 'card-fan-1', v: 0.6 }, { d: 'glass-5', t: 0.25, v: 0.4 }, { d: 'glass-5', t: 0.33, v: 0.35, r: 1.26 }, { d: 'glass-5', t: 0.41, v: 0.3, r: 1.5 }] },
  truhe: { lagen: [{ d: 'metalLatch', v: 0.6 }, { d: 'creak2', t: 0.12, v: 0.6 }, { d: 'handleCoins', t: 0.65, v: 0.55 }] },
  // Booster-Pack (ab 0.75.0, Vorschlag Claude): Aufreißen, Karten fächern, epische Karte (Glocken-Dur aufwärts)
  boosterReissen: { lagen: [{ d: 'cards-pack-take-out-1', v: 0.75 }, { d: 'pluck-1', t: 0.05, v: 0.3, r: 1.3 }] },
  boosterFaecher: { lagen: [{ d: 'card-fan-1', v: 0.6 }, { d: 'card-shuffle', t: 0.15, v: 0.35 }] },
  boosterDrehen: { abstandMs: 80, lagen: [{ d: 'card-slide-1', v: 0.55, r: 1.1 }] },
  boosterEpisch: { lagen: [
    { d: 'bong-1', v: 0.5 }, { d: 'glass-1', t: 0.1, v: 0.45, r: 1 }, { d: 'glass-1', t: 0.2, v: 0.45, r: 1.26 },
    { d: 'glass-1', t: 0.3, v: 0.5, r: 1.5 }, { d: 'glass-1', t: 0.42, v: 0.55, r: 2 }, { d: 'handleCoins', t: 0.5, v: 0.5 },
  ] },
  belohnung: { abstandMs: 300, lagen: [{ d: 'handleCoins2', v: 0.6 }, { d: 'confirmation-2', t: 0.1, v: 0.3 }] },
  prestige: { lagen: [
    { d: 'bong-1', v: 0.7, r: 0.5 }, { d: 'glass-6', t: 0.1, v: 0.45, r: 0.5 }, { d: 'glass-6', t: 0.35, v: 0.45, r: 0.63 },
    { d: 'glass-6', t: 0.6, v: 0.45, r: 0.75 }, { d: 'glass-6', t: 0.85, v: 0.5, r: 1 }, { d: 'bong-1', t: 0.85, v: 0.5, r: 0.75 },
  ] },
  // --- Fähigkeiten ---
  tempo: { lagen: [{ d: 'maximize-3', v: 0.55 }, { d: 'glass-1', t: 0.12, v: 0.3, r: 1.5 }] },
  faehigkeit: { lagen: [{ d: 'maximize-6', v: 0.4 }, { d: 'glass-6', t: 0.05, v: 0.4 }, { d: 'glass-6', t: 0.15, v: 0.35, r: 1.26 }] },
  brunnen: { lagen: [{ d: 'drop-1', v: 0.5 }, { d: 'drop-2', t: 0.12, v: 0.45, r: 0.8 }, { d: 'drop-1', t: 0.26, v: 0.4, r: 0.7 }] },
  // --- Shop & Truhen ---
  shopKaufen: { lagen: [{ d: 'cards-pack-take-out-1', v: 0.55 }, { d: stapel, t: 0.15, v: 0.45 }] },
  neuWuerfeln: { lagen: [{ d: 'card-shuffle', v: 0.55 }] },
  // --- Welt ---
  blaettern: { abstandMs: 120, lagen: [{ d: ['bookFlip1', 'bookFlip3'], v: 0.45, r: 1.1 }] }, // ab 0.63.0: Vogelkunde-Buch
  vogel: { lagen: [{ d: 'pluck-1', v: 0.4, r: 1.5 }, { d: 'pluck-2', t: 0.1, v: 0.35, r: 1.8 }] },
  // --- Minispiel „Dem Stern nach“ (ab 1.24.0): Sterne in Folge klingen immer höher ---
  rittStern1: { lagen: [{ d: 'glass-5', v: 0.34, r: 1 }] },
  rittStern2: { lagen: [{ d: 'glass-5', v: 0.34, r: 1.12 }] },
  rittStern3: { lagen: [{ d: 'glass-5', v: 0.34, r: 1.26 }] },
  rittStern4: { lagen: [{ d: 'glass-5', v: 0.34, r: 1.5 }] },
  rittStern5: { lagen: [{ d: 'glass-5', v: 0.34, r: 1.68 }] },
  rittGanz: { lagen: [{ d: 'glass-1', t: 0.05, v: 0.32, r: 1.5 }, { d: 'glass-1', t: 0.13, v: 0.34, r: 2 }] },
  rittSprung: { abstandMs: 60, lagen: [{ d: 'pluck-1', v: 0.3, r: 0.9 }] },
  rittTreffer: { lagen: [{ d: 'chop', v: 0.55, r: 0.8 }, { d: 'drop-2', t: 0.04, v: 0.4, r: 0.6 }] },
  rittFlug: { lagen: [{ d: 'maximize-6', v: 0.45 }, { d: 'glass-6', t: 0.05, v: 0.4 }, { d: 'glass-6', t: 0.16, v: 0.4, r: 1.26 }, { d: 'glass-6', t: 0.27, v: 0.4, r: 1.5 }] },
  // --- Match-Spiel (ab 1.26.0, Vorschlag Claude) ---
  matchWelle: { abstandMs: 90, lagen: [{ d: 'drop-2', v: 0.5, r: 0.8 }, { d: 'drop-1', t: 0.04, v: 0.35, r: 0.6 }] },
  matchHering: { abstandMs: 90, lagen: [{ d: 'pluck-2', v: 0.45, r: 1.2 }] },
  matchGriff: { abstandMs: 90, lagen: [{ d: 'card-slide-1', v: 0.5, r: 1.5 }, { d: 'chop', t: 0.03, v: 0.25, r: 0.9 }] },
  matchGepackt: { lagen: [{ d: 'chop', v: 0.5, r: 0.6 }, { d: 'pluck-1', t: 0.05, v: 0.35, r: 0.6 }] },
  matchKrug: { abstandMs: 90, lagen: [{ d: 'pluck-1', v: 0.35, r: 0.75 }] },
  matchPlatsch: { abstandMs: 90, lagen: [{ d: 'drop-2', v: 0.45, r: 0.7 }, { d: 'chop', v: 0.2, r: 1.7 }] },
  matchTreffer: { abstandMs: 60, lagen: [{ d: 'chop', v: 0.5, r: 1.25 }] },
  matchGetroffen: { abstandMs: 90, lagen: [{ d: 'chop', v: 0.5, r: 0.75 }] },
  matchManna: { abstandMs: 60, lagen: [{ d: 'glass-5', v: 0.38, r: 1.5 }, { d: 'glass-5', t: 0.06, v: 0.3, r: 1.9 }] },
  matchBereit: { lagen: [{ d: 'maximize-3', v: 0.4, r: 1.1 }] },
  matchSpezial: { lagen: [{ d: 'maximize-6', v: 0.4 }, { d: 'drop-2', t: 0.05, v: 0.45, r: 0.6 }] },
  matchKo: { abstandMs: 200, lagen: [{ d: 'chop', v: 0.6, r: 0.55 }, { d: 'drop-2', v: 0.5, r: 0.45 }, { d: 'maximize-6', t: 0.03, v: 0.3, r: 1.3 }] },
  matchPosaune: { lagen: [{ d: 'posaune', v: 0.42 }] }, // eigene Klänge aus werkzeuge/match/klaenge.py
  matchMauerfall: { lagen: [{ d: 'posaune', v: 0.5, r: 1.12 }, { d: 'mauerfall', t: 0.35, v: 0.85 }] },
  matchLos: { lagen: [{ d: 'bong-1', v: 0.5, r: 1.3 }] },
  matchSieg: { lagen: [{ d: 'glass-1', v: 0.45, r: 0.75 }, { d: 'glass-1', t: 0.12, v: 0.45, r: 0.94 }, { d: 'glass-1', t: 0.24, v: 0.45, r: 1.12 }, { d: 'glass-1', t: 0.4, v: 0.55, r: 1.5 }, { d: 'maximize-6', t: 0.4, v: 0.3 }] },
  trade: { lagen: [{ d: 'card-slide-1', v: 0.55 }, { d: stapel, t: 0.2, v: 0.45 }] },
};

// alle Dateien (zum Vorladen)
export const SOUND_DATEIEN = [...new Set(Object.values(SOUNDS).flatMap((s) => s.lagen.flatMap((l) => [].concat(l.d))))]
  .map(soundPfad);
