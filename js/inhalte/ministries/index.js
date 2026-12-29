// INHALT: Liste aller Ministries (die ganze Sammlung).
// Im Lauf sind davon so viele dabei, wie es Plätze gibt (js/inhalte/plaetze.js).
// Ab 0.35.0 wählt der Spieler nach jedem Prestige selbst, welche auf welchen Platz kommen (vorher zufällig).
//
// ── NEUES MINISTRY IN 5 SCHRITTEN (ab 0.22.0, Schritt 4 ab 0.35.0) ──────────────────────────────────────────────
//  1. Eine bestehende Datei kopieren (z. B. kirchencafe.js = selten, krabbelgruppe.js = gewöhnlich) und umbenennen:
//     Dateiname = id (nur Kleinbuchstaben, keine Umlaute), id NIE mehr ändern (Spielstand hängt daran).
//     Darin: name, seltenheit, start: false (kommt erst mit der Karte); ab 0.35.1 keine karte.level-Boni mehr (Level → Gabe),
//     optional startDauerFaktor / startSpendenFaktor.
//  2. Hier unten importieren und HINTEN an MINISTRIES anhängen (die Reihenfolge ergibt die Kartennummer).
//  3. Bilder: assets/ministries/<id>/gebaeude.webp und hintergrund.webp (Maße in assets/LIES-MICH.md).
//  4. Gabe in js/inhalte/pruefungen.js → GABEN eintragen (ab 0.35.0, Pflicht; neue art braucht Logik + Text).
//  5. `npm run dateien`, `npm test`, version.json hochzählen.
// Optional: Dachfarben in design/aussehen.js → MINISTRY_FARBEN (sonst Standard-Farben, das Bild kommt trotzdem),
// ein Charakter dazu (js/inhalte/mitarbeiter/index.js). Nichts in texte.js nötig: der Name steht in der Datei.
// tests/skalierung.test.mjs prüft, dass jede Datei hier eingetragen ist und id = Dateiname.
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
import kirchencafe from './kirchencafe.js';
import juengerschule from './juengerschule.js'; // ab 1.12.0, episch, Level über Rätsel (Schalter 'juengerschule')
// ab 1.32.0: neue Ministries in Selten, Sehr Selten und Ultra Selten (Schalter 'neueministries')
import gemeindegarten from './gemeindegarten.js';
import livestream from './livestream.js';
import missionsflieger from './missionsflieger.js';

export const MINISTRIES = [bibel, orgel, jugendkreis, senioren, lobpreis, kinderkirche, kirchenchor, jugendgottesdienst,
  krabbelgruppe, blasorchester, pfadfinder, jungschar, kirchencafe, juengerschule, gemeindegarten, livestream, missionsflieger];

// ab 0.44.0 (Wunsch Lukas): umbenannte Ministries – alte id → neue id. Alte Spielstände (speicher.js → ergaenzen)
// und Profile anderer Spieler mit älterer Version (spielerprofil.js) werden beim Lesen umgeschrieben, Level bleiben.
export const ALTE_IDS = { maennerchor: 'kirchencafe' };

// Ab 0.16.0: Ministries ohne `start: false` sind von Anfang an dabei (genau 7), die anderen erst mit ihrer Karte.
