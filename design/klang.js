// DESIGN: Klangbild (ab 0.59.0, Wunsch Lukas: „Atmosphäre schaffen, nicht überladen, kein Bling-Bling“).
// Musik: die zwei Theme-Stücke von Lukas (Drive „Idle Church – Release-Pläne/Musik“), leise im Hintergrund, im Wechsel.
// Sounds: werden im Browser erzeugt (Web Audio, keine Dateien) – weiche Glocken-/Orgel-Klänge mit etwas Kirchenhall.
// Abspielen: js/system/klang.js. Alle Werte Vorschlag Claude; Lautstärken 0…1.

export const MUSIK = {
  stuecke: ['musik/theme-1.mp3', 'musik/theme-2.mp3'],
  // Lautstärke und Ein-/Ausblenden stecken fest in den Dateien (ab 0.59.1: ca. −29 LUFS, 2,5 s ein / 4 s aus),
  // weil iOS die Lautstärke von <audio> ignoriert.
  pauseZwischenMs: 4000, // Stille zwischen zwei Stücken
};

export const SOUNDS_ALLGEMEIN = {
  lautstaerke: 0.55, // Gesamtlautstärke aller Sounds
  hall: 0.22,        // Anteil Kirchenhall
  hallSek: 2.2,
};

// Ein Sound = Liste von Tönen. Ton: f = Frequenz (Hz), t = Start (s), d = Ausklingen (s), v = Lautstärke,
// a = Einschwingen (s), welle = 'sine' | 'triangle', ober = zusätzliche Obertöne [Faktor, Anteil], gleiten = Ziel-Frequenz.
// abstandMs = so oft höchstens (verhindert Dauerfeuer, z. B. beim schnellen Einsammeln).
const glocke = [[2, 0.3], [3, 0.12], [4.2, 0.06]];
const orgel = [[2, 0.45], [3, 0.2], [4, 0.12]];

export const SOUNDS = {
  // Einsammeln (Spenden antippen): ganz leises, kurzes „Pling“
  einsammeln: { abstandMs: 90, toene: [{ f: 1318, d: 0.16, v: 0.05, ober: [[2, 0.2]] }] },
  // Stufe kaufen: weiches Holz-„Tock“
  kaufen: { abstandMs: 70, toene: [{ f: 520, gleiten: 360, d: 0.12, v: 0.12, welle: 'triangle' }] },
  // Ministry bauen: zwei warme tiefe Töne
  bauen: { toene: [
    { f: 196, d: 0.7, v: 0.12, welle: 'triangle', ober: orgel },
    { f: 294, t: 0.12, d: 0.9, v: 0.1, welle: 'triangle', ober: orgel },
  ] },
  // Karte aufsteigen: kleine Glocken-Tonleiter aufwärts
  levelHoch: { toene: [
    { f: 523, d: 0.6, v: 0.08, ober: glocke },
    { f: 659, t: 0.09, d: 0.6, v: 0.08, ober: glocke },
    { f: 784, t: 0.18, d: 0.7, v: 0.08, ober: glocke },
    { f: 1047, t: 0.27, d: 1.1, v: 0.07, ober: glocke },
  ] },
  // Neue Karte groß in der Mitte: schimmernder Glockenakkord
  neueKarte: { toene: [
    { f: 784, d: 1.6, v: 0.06, a: 0.02, ober: glocke },
    { f: 988, t: 0.06, d: 1.6, v: 0.05, a: 0.02, ober: glocke },
    { f: 1175, t: 0.12, d: 1.8, v: 0.05, a: 0.02, ober: glocke },
  ] },
  // Truhe öffnen: tiefer, warmer Akkord schwillt an
  truhe: { toene: [
    { f: 131, d: 1.6, v: 0.1, a: 0.35, welle: 'triangle', ober: orgel },
    { f: 196, d: 1.6, v: 0.08, a: 0.35, welle: 'triangle', ober: orgel },
    { f: 262, d: 1.6, v: 0.07, a: 0.35, ober: orgel },
    { f: 330, t: 0.1, d: 1.6, v: 0.06, a: 0.35, ober: orgel },
  ] },
  // Belohnung / Einsammeln von Erfolg, Quest, Pass, Login-Serie: zwei Glockentöne
  belohnung: { toene: [
    { f: 659, d: 0.7, v: 0.07, ober: glocke },
    { f: 880, t: 0.14, d: 1.0, v: 0.07, ober: glocke },
  ] },
  // Prestige: großer, sanfter Orgelakkord
  prestige: { toene: [
    { f: 131, d: 3.2, v: 0.09, a: 0.8, welle: 'triangle', ober: orgel },
    { f: 196, d: 3.2, v: 0.08, a: 0.8, welle: 'triangle', ober: orgel },
    { f: 262, t: 0.15, d: 3.2, v: 0.07, a: 0.8, ober: orgel },
    { f: 330, t: 0.3, d: 3.2, v: 0.06, a: 0.8, ober: orgel },
    { f: 392, t: 0.45, d: 3.4, v: 0.06, a: 0.8, ober: orgel },
    { f: 1047, t: 0.9, d: 2.4, v: 0.03, ober: glocke },
  ] },
};
