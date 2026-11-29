// INHALT: Liste aller Ministries (die ganze Sammlung).
// Im Lauf sind davon so viele dabei, wie es Plätze gibt (js/inhalte/plaetze.js).
// Bei jedem Prestige werden sie zufällig gezogen und zufällig auf die Plätze verteilt.
// Neues Ministry: Datei in diesem Ordner anlegen, hier importieren und eintragen,
// optional einen Mitarbeiter in js/inhalte/mitarbeiter/ anlegen (ab 0.16.0 haben neue Ministries keinen). Das Aussehen kommt in design/aussehen.js.
import bibel from './bibel.js';
import orgel from './orgel.js';
import jugendkreis from './jugendkreis.js';
import senioren from './senioren.js';
import lobpreis from './lobpreis.js';
import kinderkirche from './kinderkirche.js';
import kirchenchor from './kirchenchor.js';
import jugendgottesdienst from './jugendgottesdienst.js';
// ab 0.16.0: erst mit der Karte dabei (start: false)
import krabbelgruppe from './krabbelgruppe.js';
import blasorchester from './blasorchester.js';
import pfadfinder from './pfadfinder.js';
import jungschar from './jungschar.js';
import maennerchor from './maennerchor.js';

export const MINISTRIES = [bibel, orgel, jugendkreis, senioren, lobpreis, kinderkirche, kirchenchor, jugendgottesdienst,
  krabbelgruppe, blasorchester, pfadfinder, jungschar, maennerchor];

// Ab 0.16.0: Ministries ohne `start: false` sind von Anfang an dabei (genau 7), die anderen erst mit ihrer Karte.
export const START_MINISTRIES = MINISTRIES.filter((m) => m.start !== false);
