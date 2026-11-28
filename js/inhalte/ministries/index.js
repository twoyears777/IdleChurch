// INHALT: Liste aller Ministries (die ganze Sammlung).
// Im Lauf sind davon so viele dabei, wie es Plätze gibt (js/inhalte/plaetze.js).
// Bei jedem Prestige werden sie zufällig gezogen und zufällig auf die Plätze verteilt.
// Neues Ministry: Datei in diesem Ordner anlegen, hier importieren und eintragen,
// einen Mitarbeiter in js/inhalte/mitarbeiter/ anlegen. Das Aussehen kommt in design/aussehen.js.
import bibel from './bibel.js';
import orgel from './orgel.js';
import jugendkreis from './jugendkreis.js';
import senioren from './senioren.js';
import lobpreis from './lobpreis.js';
import kinderkirche from './kinderkirche.js';
import kirchenchor from './kirchenchor.js';
import jugendgottesdienst from './jugendgottesdienst.js';

export const MINISTRIES = [bibel, orgel, jugendkreis, senioren, lobpreis, kinderkirche, kirchenchor, jugendgottesdienst];
