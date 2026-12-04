// ANSICHT: Spielwelt, Sichtbarkeit (ab 0.36.0, L1 CSS-Animationen sparsamer, Vorschlag Claude).
// Teile der Welt, die gerade nicht im sichtbaren Bereich der Welt liegen, bekommen die Klasse .aus-sicht;
// design/elemente-15-animationen.css hält darin alle CSS-Endlos-Animationen an (animation-play-state: paused).
// Web-Animations (die Vögel) und die Passanten-Ebenen sind davon nicht betroffen (nicht beobachtet).
import { ANIMATION } from '../../../design/aussehen.js';

let beobachter = null; // ein Beobachter für die ganze App; beim Neubau der Welt wird er neu gestellt

// Beobachtet die ortsfesten Teile der Welt (Ministry-Blöcke, Deko, Marktplatz/Event-Bereich, Figuren im Dorfrand).
// Bewegte Ebenen (Wolken, Passanten, Vögel) bleiben außen vor: Sie laufen quer durchs Bild und würden angehalten nie wieder sichtbar.
export function sichtbarkeitBeobachten(welt, container) {
  beobachter?.disconnect();
  beobachter = null;
  if (!globalThis.IntersectionObserver) return;
  beobachter = new IntersectionObserver((eintraege) => {
    for (const e of eintraege) e.target.classList.toggle('aus-sicht', !e.isIntersecting);
  }, { root: welt, rootMargin: `${ANIMATION.ausSichtRandPx}px 0%` });
  for (const e of container.querySelectorAll(':scope > .ministry, :scope > .deko, :scope > .dorf-platz, :scope > .charakter-bereich, :scope > .leben > .falter')) beobachter.observe(e);
  // ab 0.40.3 (Performance-Check): auch die Schmetterlinge – sie flattern ortsfest (±90 px), je 4 Endlos-Animationen
}
