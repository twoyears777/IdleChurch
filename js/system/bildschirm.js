// ARCHITEKTUR: hält die untere Leiste am Bildschirmrand (ab 0.9.0).
// iOS 26 rechnet in Homebildschirm-Apps die Höhe manchmal falsch, vor allem nach einem Neuladen
// (Update) oder nach der Rückkehr aus dem Hintergrund. Dann bleibt unter der Leiste ein Streifen
// in Leistenfarbe stehen, und die Leiste wirkt dicker. Hier wird der Streifen gemessen und als
// --luecke-unten gesetzt; design/elemente.css schiebt Leiste und Spielwelt um diesen Wert nach unten.
// Die Grenze kommt aus dem Design (--luecke-max in design/thema.css). Keine Texte, keine Farben.

const wurzel = typeof document === 'undefined' ? null : document.documentElement; // im Test (Node) gibt es kein document

// Ab 0.31.0: nur noch iPhone/iPad. navigator.standalone kennt nur iOS; die frühere Zusatzabfrage
// (display-mode: standalone) traf auch Android-Homebildschirm-Apps. Dort ist „Bildschirmhöhe minus Fensterhöhe“
// die Status-/Navigationsleiste – mit Gestensteuerung oft ≤ --luecke-max, die Leiste rutschte dann unter den Rand.
function alsHomebildschirmApp() {
  return window.navigator.standalone === true;
}

// Rechnet die Lücke unter der Leiste aus (ohne Browser prüfbar, tests/bildschirm.test.mjs).
export function lueckeBerechnen({ iosApp, hochformat, bildschirmHoehe, fensterHoehe, grenze }) {
  if (!iosApp || !hochformat) return 0;
  const fehlt = Math.round(bildschirmHoehe - fensterHoehe);
  // Nur kleine Lücken unten ausgleichen. Größere Unterschiede (z. B. Statusleiste oben) bleiben unangetastet.
  return fehlt > 0 && fehlt <= grenze ? fehlt : 0;
}

// Ab 1.37.1 (Screenshot Lukas, iPhone 17 Pro Max): iOS 26 macht die Seite in Homebildschirm-Apps oft um die ganze Statusleiste
// zu kurz (62 px), obwohl sie ganz oben anfängt. In dem Streifen unten malt iOS nur die Hintergrundfarbe, schieben geht dort
// nicht (die Leiste würde abgeschnitten). Der Home-Strich liegt dann aber schon im Streifen: Die Leiste braucht dafür keinen
// eigenen Platz mehr. oben = safe-area oben; ist sie 0, fehlt die Höhe oben und unten bleibt alles, wie es ist.
export function streifenUnten({ iosApp, hochformat, bildschirmHoehe, fensterHoehe, grenze, oben }) {
  if (!iosApp || !hochformat || !(oben > 0)) return false;
  const fehlt = Math.round(bildschirmHoehe - fensterHoehe);
  return fehlt > grenze && fehlt <= oben + 4;
}

function grenze() {
  const wert = parseFloat(getComputedStyle(wurzel).getPropertyValue('--luecke-max'));
  return Number.isFinite(wert) ? wert : 0;
}

function messen() {
  const iosApp = alsHomebildschirmApp();
  const hochformat = window.innerHeight > window.innerWidth;
  // Die Seite darf nicht verschoben sein (iOS 26 setzt das nach dem Zurückholen nicht immer zurück)
  if (iosApp && hochformat && (window.scrollY || (window.visualViewport && window.visualViewport.offsetTop))) window.scrollTo(0, 0);
  const masse = { iosApp, hochformat, bildschirmHoehe: window.screen.height, fensterHoehe: window.innerHeight, grenze: grenze() };
  wurzel.style.setProperty('--luecke-unten', `${lueckeBerechnen(masse)}px`);
  const oben = parseFloat(getComputedStyle(wurzel).getPropertyValue('--oben')) || 0;
  const streifen = streifenUnten({ ...masse, oben });
  wurzel.classList.toggle('streifen-unten', streifen); // ab 1.39.0: offenes Fenster färbt den Streifen mit (elemente-17y-fenster.css)
  if (streifen) wurzel.style.setProperty('--unten', '0px');
  else wurzel.style.removeProperty('--unten');
}

// iOS meldet die richtige Höhe oft erst etwas später: kurz danach noch zweimal messen.
function bald() {
  messen();
  setTimeout(messen, 150);
  setTimeout(messen, 600);
}

// Ab 0.20.0 (Screenshot Samsung A16): ältere Chromium-Browser (Chrome < 123, Samsung Internet < 27) malen die
// Text-Kontur über die Schrift, weil sie paint-order bei Text nicht kennen. Per CSS lässt sich das nicht abfragen
// (paint-order gilt dort für SVG), daher hier über die Browser-Version; design/elemente.css nutzt dann .ohne-paint-order.
export function ohnePaintOrder(ua) {
  const samsung = /SamsungBrowser\/(\d+)/.exec(ua);
  if (samsung) return Number(samsung[1]) < 27;
  const chrome = /Chrome\/(\d+)/.exec(ua);
  return !!chrome && Number(chrome[1]) < 123; // iOS meldet CriOS statt Chrome/ – iPhone bleibt unberührt
}

export function bildschirmEinrichten() {
  if (ohnePaintOrder(window.navigator.userAgent || '')) wurzel.classList.add('ohne-paint-order');
  bald();
  window.addEventListener('resize', bald);
  window.addEventListener('orientationchange', bald);
  window.addEventListener('pageshow', bald);
  if (window.visualViewport) window.visualViewport.addEventListener('resize', bald);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) bald(); });
}
