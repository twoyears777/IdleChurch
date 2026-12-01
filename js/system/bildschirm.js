// ARCHITEKTUR: hält die untere Leiste am Bildschirmrand (ab 0.9.0).
// iOS 26 rechnet in Homebildschirm-Apps die Höhe manchmal falsch, vor allem nach einem Neuladen
// (Update) oder nach der Rückkehr aus dem Hintergrund. Dann bleibt unter der Leiste ein Streifen
// in Leistenfarbe stehen, und die Leiste wirkt dicker. Hier wird der Streifen gemessen und als
// --luecke-unten gesetzt; design/elemente.css schiebt Leiste und Spielwelt um diesen Wert nach unten.
// Die Grenze kommt aus dem Design (--luecke-max in design/thema.css). Keine Texte, keine Farben.

const wurzel = document.documentElement;

function alsHomebildschirmApp() {
  return window.navigator.standalone === true || window.matchMedia('(display-mode: standalone)').matches;
}

function grenze() {
  const wert = parseFloat(getComputedStyle(wurzel).getPropertyValue('--luecke-max'));
  return Number.isFinite(wert) ? wert : 0;
}

function messen() {
  let luecke = 0;
  const hochformat = window.innerHeight > window.innerWidth;
  if (alsHomebildschirmApp() && hochformat) {
    // Die Seite darf nicht verschoben sein (iOS 26 setzt das nach dem Zurückholen nicht immer zurück)
    if (window.scrollY || (window.visualViewport && window.visualViewport.offsetTop)) window.scrollTo(0, 0);
    const fehlt = Math.round(window.screen.height - window.innerHeight);
    // Nur kleine Lücken unten ausgleichen. Größere Unterschiede (z. B. Statusleiste oben) bleiben unangetastet.
    if (fehlt > 0 && fehlt <= grenze()) luecke = fehlt;
  }
  wurzel.style.setProperty('--luecke-unten', `${luecke}px`);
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
function ohnePaintOrder(ua) {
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
