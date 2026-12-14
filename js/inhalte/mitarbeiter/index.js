// INHALT: Liste aller Charaktere.
//
// ── NEUER CHARAKTER IN 4 SCHRITTEN (ab 0.22.0) ─────────────────────────────────────────────
//  1. Einen ähnlichen Charakter kopieren und umbenennen (Dateiname = id, id NIE mehr ändern):
//     Mitarbeiter eines Ministrys (Treuer Diener) → zachaeus.js · Spenden-Bonus bei einem Ministry → lazarus.js · Tempo-Bonus bei einem Ministry → adam.js ·
//     Segen nach Zeit → david.js · Karten nach Zeit → daniel.js · Spenden nach Zeit → timotheus.js ·
//     alle Ministries schneller → ester.js. Darin name, seltenheit und die Werte anpassen.
//  2. Hier importieren und HINTEN an BESONDERE anhängen (Reihenfolge = Kartennummer; MITARBEITER bleibt für die alten 8).
//  3. Bilder: assets/mitarbeiter/<id>.webp (Karte) und assets/mitarbeiter/welt/<id>.webp (Spielwelt).
//     Ohne Ministry/stehtBei steht er auf dem Marktplatz auf dem nächsten freien Reserve-Platz (design/marktplatz.js).
//  4. `npm run dateien`, `npm test`, version.json hochzählen.
// Optional: Emoji/Farbe/Karten-Hintergrund in design/aussehen.js → MITARBEITER_FARBEN, fester Marktplatz-Platz.
// Nur eine ganz NEUE Fähigkeit (nicht kopierbar) braucht zusätzlich Logik (js/logik/) und Texte (js/inhalte/texte.js).
import hanna from './hanna.js';
import johann from './johann.js';
import jonas from './jonas.js';
import gerda from './gerda.js';
import mia from './mia.js';
import lena from './lena.js';
import martha from './martha.js';
import tim from './tim.js';
import maria from './maria.js';
import david from './david.js';
import daniel from './daniel.js';
import abraham from './abraham.js';
import lazarus from './lazarus.js';
import timotheus from './timotheus.js';
import zachaeus from './zachaeus.js';
import adam from './adam.js';
import jona from './jona.js';
import gideon from './gideon.js';
import ester from './ester.js';
import elia from './elia.js';
import eva from './eva.js';
import stephanus from './stephanus.js';
import josef from './josef.js';
import hirte from './hirte.js';
import gabriel from './gabriel.js';
import mose from './mose.js';
import salomo from './salomo.js';
import ruth from './ruth.js';
import paulus from './paulus.js';
import josua from './josua.js';
import jesus from './jesus.js'; // ab 0.53.0 (Legendär)
import jahwe from './jahwe.js'; // ab 1.0.0 (Legendär, Dreieinigkeit, Schalter 'dreieinigkeit')
import geist from './geist.js'; // ab 1.0.0 (Legendär, Dreieinigkeit, Schalter 'dreieinigkeit')
import kain from './kain.js'; // ab 0.57.0
import abel from './abel.js'; // ab 0.57.0
import isaak from './isaak.js'; // ab 0.57.0 (Episch)
import jakob from './jakob.js'; // ab 0.57.0 (Episch)
import aaron from './aaron.js'; // ab 0.62.0 (Sehr Selten)
import mirjam from './mirjam.js'; // ab 0.62.0 (Selten)
import kalle from './kalle.js'; // ab 0.83.0 Event-Charakter Kritzel-Kirche

// Zugehörige Charaktere der alten Ministries (intern weiter „Mitarbeiter“, damit alte Spielstände passen).
// Ab 0.18.0 heißt es im Spiel nicht mehr „Mitarbeiter“ (Wunsch Lukas).
export const MITARBEITER = [hanna, johann, jonas, gerda, mia, lena, martha, tim];

// Besondere Charaktere (ab 0.8.0-3): ohne eigenes Ministry, selten, nur aus der Eisentruhe (ab 0.9.0-7 auch selten aus dem Kollekten-Korb)
// David (ab 0.9.0-6) steht im Charakter-Bereich unter dem ersten Ministry und bringt Segen nach Zeit.
// Daniel (ab 0.10.0-4) steht daneben und bringt gewöhnliche Karten nach Zeit.
// Abraham (ab 0.15.0, Sehr Selten) steht ebenfalls im Charakter-Bereich und bringt seltene Karten nach Zeit.
// Lazarus (ab 0.15.0) steht beim Lobpreisgottesdienst (stehtBei) und verstärkt nur dieses Ministry.
// Ab 0.18.0: Timotheus (gewöhnlich, Spenden nach Zeit, Charakter-Bereich) und Zachäus (gewöhnlich, bei der Krabbelgruppe).
// Ab 0.20.0 (Wunsch Lukas): Charaktere mit Geschwindigkeits-Bonus – Adam (Kirchencafé), Jona (Pfadfinder), Gideon (Blasorchester),
// Ester (Sehr Selten, alle Ministries, Charakter-Bereich) und Elia (Ultra Selten, Pfadfinder). Kartennummern 016–020.
// Ab 0.21.0 (Wunsch Lukas): Eva (Ultra Selten, Tempo zum Antippen) und Stephanus (Sehr Selten, Spenden ohne Lobpreis),
// beide auf dem Marktplatz. Kartennummern 021–022.
// Ab 0.24.0 (Wunsch Lukas, Weihnachts-Event): Josef, Hirte, Gabriel (event = nur während des Events in Truhen). Kartennummern 023–025.
// Ab 0.32.0 (Wunsch Lukas): Mose (Episch, Dorfrand beim Dornbusch, Manna; js/logik/mose.js) und Paulus (Episch, Marktplatz, Missionsreise; js/logik/paulus.js).
// Ab 0.32.0 (Wunsch Lukas): Salomo (Ultra Selten, Weisheit), Ruth (Sehr Selten, Ähren sammeln), Josua (Ultra Selten,
// Ministries beim Prestige wählen) – alle drei im Dorfrand oben (design/dorfrand.js → figuren).
// Ab 0.57.0 (Wunsch Lukas): Kain (Selten) + Abel (Sehr Selten, Kain nimmt Abel die Gabe; js/logik/kain.js), Isaak (Episch, Brunnen;
// js/logik/isaak.js), Jakob (Episch, Lea/Rahel; js/logik/jakob.js). Familien-Bonus Abraham/Isaak/Jakob: js/logik/familie.js.
// Ab 0.62.0 (Wunsch Lukas): Aaron (Sehr Selten, Segen nach Zeit) + Mirjam (Selten, Tempo aller Ministries), beide am Dorfrand
// bei Mose. Geschwister-Bonus Mose/Aaron/Mirjam: REGELN.familienBoni, js/logik/familie.js.
// Ab 0.53.0 (Wunsch Lukas): Jesus (Legendär, Marktplatz, Wunder = Zeit vorspulen; js/logik/jesus.js), nur aus der Goldtruhe.
export const BESONDERE = [maria, david, daniel, lazarus, abraham, timotheus, zachaeus, adam, jona, gideon, ester, elia, eva, stephanus, josef, hirte, gabriel, mose, salomo, ruth, paulus, josua, jesus, kain, abel, isaak, jakob, aaron, mirjam, kalle, jahwe, geist];
// Ab 1.0.0 (Wunsch Lukas): Jahwe + Heiliger Geist (Legendär, Marktplatz bei Jesus; js/logik/jahwe.js, js/logik/geist.js).
// Ohne Schalter 'dreieinigkeit' nimmt js/logik/dreieinigkeit.js sie aus BESONDERE und ALLE_CHARAKTERE heraus (kein Spoiler).

// Ab 0.18.0: gewöhnliche Charaktere ohne eigenes Ministry kommen wie die anderen gewöhnlichen Karten aus
// normalen Ziehungen (Truhen, Korb, Prestige, Daniel), nicht nur aus den Selten-Chancen.
export const GEWOEHNLICHE_CHARAKTERE = [...MITARBEITER, ...BESONDERE].filter((c) => (c.seltenheit || 'gewoehnlich') === 'gewoehnlich');

// Alle Charakter-Karten (für Übersicht und Kartennummern)
export const ALLE_CHARAKTERE = [...MITARBEITER, ...BESONDERE];

// Ab 0.55.0 auch besondere Charaktere mit eigenem Ministry (Zachäus → Krabbelgruppe).
export function mitarbeiterFuer(ministryId) {
  return ALLE_CHARAKTERE.find((m) => m.ministry === ministryId) || null;
}

export function charakterFuer(id) {
  return ALLE_CHARAKTERE.find((m) => m.id === id) || null;
}
