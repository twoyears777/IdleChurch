// ANSICHT: die Spielwelt zum Hochscrollen – dünne Sammelstelle (ab 0.36.0, Aufräumen C1).
// Der Code steht thematisch aufgeteilt in js/ansicht/welt/ (aufbau, bereich, figuren, voegel, hinweis, aktualisieren, fluege, hilfen).
export { weltBauen } from './welt/aufbau.js';
export { weltAktualisieren } from './welt/aktualisieren.js';
export { moseBlase } from './welt/figuren.js';
export { hinweisHinscrollen } from './welt/hinweis.js'; // ab 0.56.0
export { flammeHinscrollen } from './welt/pfingstfeuer.js'; // ab 1.0.0
export { ichbinHinscrollen } from './welt/ichbin.js'; // ab 1.41.0
export { ueberflugZeigen } from './welt/ueberflug.js'; // ab 1.32.1
export { karrenAbfahren, flugBei, fliegen, auszahlungFliegen } from './welt/fluege.js';
