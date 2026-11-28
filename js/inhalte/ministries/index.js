// INHALT: Liste aller Ministries, von unten (Ministry 1) nach oben.
// Neues Ministry: Datei in diesem Ordner anlegen, hier importieren und eintragen.
// Das Aussehen kommt in design/aussehen.js.
import bibel from './bibel.js';
import orgel from './orgel.js';
import jugendkreis from './jugendkreis.js';
import senioren from './senioren.js';
import lobpreis from './lobpreis.js';

export const MINISTRIES = [bibel, orgel, jugendkreis, senioren, lobpreis];
