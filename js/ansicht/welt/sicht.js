// ANSICHT: Spielwelt, Sichtbarkeit (ab 0.36.0, L1 CSS-Animationen sparsamer, Vorschlag Claude).
// Teile der Welt, die gerade nicht im sichtbaren Bereich der Welt liegen, bekommen die Klasse .aus-sicht;
// design/elemente-15-animationen.css hält darin alle CSS-Endlos-Animationen an (animation-play-state: paused).
// Web-Animations (die Vögel) und die Passanten-Ebenen sind davon nicht betroffen (nicht beobachtet).
import { ANIMATION } from '../../../design/aussehen.js';
import { schalterAn } from '../../logik/schalter.js'; // ab 1.20.2: Diagnose-Schalter 'diagwelt'

let beobachter = null; // ein Beobachter für die ganze App; beim Neubau der Welt wird er neu gestellt
let fernBeobachter = null; // ab 1.16.1: Teile weit außerhalb (.weit-weg) werden gar nicht gezeichnet

// ab 1.16.1 (Hotfix iPhone-Abstürze, Go Lukas): Diese Teile der Welt sind ortsfest und dürfen versteckt werden
const ORTSFEST = ':scope > .ministry, :scope > .deko, :scope > .dorf-platz, :scope > .charakter-bereich, :scope > .cb-platz';

// Beobachtet die ortsfesten Teile der Welt (Ministry-Blöcke, Deko, Marktplatz/Event-Bereich, Figuren im Dorfrand).
// Bewegte Ebenen (Wolken, Passanten, Vögel) bleiben außen vor: Sie laufen quer durchs Bild und würden angehalten nie wieder sichtbar.
export function sichtbarkeitBeobachten(welt, container) {
  beobachter?.disconnect();
  beobachter = null;
  if (!globalThis.IntersectionObserver) return;
  beobachter = new IntersectionObserver((eintraege) => {
    for (const e of eintraege) e.target.classList.toggle('aus-sicht', !e.isIntersecting);
  }, { root: welt, rootMargin: `${ANIMATION.ausSichtRandPx}px 0%` });
  // ab 1.18.0 (Stabilität/Performance, Messung Claude): auch die animierte Nacht-Deko (Katze, Häuschen-Rauch, Glühwürmchen) –
  // die Katze (SVG) kostet sonst die ganze Nacht 60 Layout-Durchläufe je Sekunde, auch wenn sie weit außerhalb des Bildes liegt
  for (const e of container.querySelectorAll(':scope > .ministry, :scope > .deko, :scope > .dorf-platz, :scope > .charakter-bereich, :scope > .leben > .falter, :scope > .nacht-ebene > .nd-katze, :scope > .nacht-ebene > .nd-haus, :scope > .nacht-ebene > .nd-gluehwurm')) beobachter.observe(e);
  // ab 0.40.3 (Performance-Check): auch die Schmetterlinge – sie flattern ortsfest (±90 px), je 4 Endlos-Animationen
  // ab 1.16.1 (Hotfix iPhone-Abstürze, Messung Claude: Welt-Grafikspeicher ≈ −40 %): Was mehr als eine Bildschirmhöhe außerhalb liegt,
  // bekommt .weit-weg (visibility: hidden, elemente-15-animationen.css). Der Abstand ist groß genug, dass beim schnellen Wischen nichts leer aufblitzt.
  fernBeobachter?.disconnect();
  fernBeobachter = new IntersectionObserver((eintraege) => {
    for (const e of eintraege) e.target.classList.toggle('weit-weg', !e.isIntersecting);
  }, { root: welt, rootMargin: `${ANIMATION.weitWegRand} 0%` });
  for (const e of container.querySelectorAll(ORTSFEST)) fernBeobachter.observe(e);
}

// ab 1.16.1 (Hotfix iPhone-Abstürze, Go Lukas; Messung Claude: offenes Kartenmenü ≈ 500 → ≈ 300 MB Grafikspeicher):
// Welt-Teile, die ganz unter einem offenen Fenster (.blatt) liegen, bekommen .unter-fenster und werden nicht gezeichnet.
// Der Streifen über dem Fenster bleibt sichtbar. Beim Herunterziehen des Fensters (.zieht/.raus, ziehen.js) sind sie sofort wieder da (body.fenster-zieht).
let unterFenster = null; // { blatt, beobachter, klassen, uhr }
// wechsel (ab 1.17.3): Das Fenster löst ein anderes ab → was versteckt ist, bleibt versteckt, bis für das neue Fenster
// neu geprüft ist (ist es kleiner, kommt die Welt dann wieder). So wird die Welt beim Blättern durch Fenster nicht jedes Mal neu gezeichnet.
export function unterFensterVerbergen(blatt, wechsel = false) {
  if (wechsel) beobachtenBeenden(); else unterFensterZeigen();
  const inhalt = typeof document !== 'undefined' && document.getElementById('welt-inhalt');
  if (!inhalt || !blatt) return;
  const pruefen = () => {
    const eltern = blatt.offsetParent;
    if (!blatt.isConnected || !eltern) return;
    // ab 1.20.2 (Diagnose iPhone-Abstürze): mit Schalter 'diagwelt' bleibt die Welt hinter dem Fenster gezeichnet
    if (schalterAn('diagwelt')) {
      document.body.classList.remove('welt-verdeckt');
      for (const e of inhalt.querySelectorAll('.unter-fenster')) e.classList.remove('unter-fenster');
      return;
    }
    const oben = eltern.getBoundingClientRect().top + blatt.offsetTop; // ohne die Einfahr-Verschiebung (transform)
    for (const e of inhalt.querySelectorAll(ORTSFEST)) {
      const r = e.getBoundingClientRect();
      e.classList.toggle('unter-fenster', r.height > 0 && r.top >= oben);
    }
    // ab 1.17.1 (Hotfix iPhone-Abstürze, Messung Claude: offenes Kartenmenü 193 → 122 MB Grafikspeicher): Reicht das Fenster
    // bis unter die Quest-Leiste, sieht man von der Welt nichts mehr → die ganze Welt (samt Wiese über die volle Scrollhöhe) nicht zeichnen.
    const quests = document.querySelector('.quests');
    const unten = quests ? quests.getBoundingClientRect().bottom : document.getElementById('welt')?.getBoundingClientRect().top ?? 0;
    document.body.classList.toggle('welt-verdeckt', oben <= unten + ANIMATION.weltVerdecktPx);
  };
  const u = { blatt, beobachter: null, klassen: null, uhr: 0 };
  if (globalThis.MutationObserver) {
    u.klassen = new MutationObserver(() => document.body.classList.toggle('fenster-zieht', blatt.classList.contains('zieht') || blatt.classList.contains('raus')));
    u.klassen.observe(blatt, { attributes: true, attributeFilter: ['class'] });
  }
  u.uhr = setTimeout(() => {
    pruefen();
    if (globalThis.ResizeObserver) { u.beobachter = new ResizeObserver(pruefen); u.beobachter.observe(blatt); }
  }, ANIMATION.unterFensterNachMs);
  unterFenster = u;
}
function beobachtenBeenden() {
  if (!unterFenster) return false;
  clearTimeout(unterFenster.uhr);
  unterFenster.beobachter?.disconnect();
  unterFenster.klassen?.disconnect();
  unterFenster = null;
  document.body.classList.remove('fenster-zieht');
  return true;
}
export function unterFensterZeigen() {
  beobachtenBeenden();
  if (typeof document === 'undefined') return;
  document.body.classList.remove('welt-verdeckt');
  for (const e of document.querySelectorAll('#welt-inhalt .unter-fenster')) e.classList.remove('unter-fenster');
}
