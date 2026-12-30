// INHALT: Liste aller Events (ab 0.24.0). Neues Event: Datei kopieren (z. B. weihnachten-2026.js), hier eintragen.
// Ab 0.50.0 (Wunsch Lukas: Rave Night parallel zu Weihnachten) können mehrere Events gleichzeitig laufen (je ein Knopf). Abgelaufene Events bleiben eingetragen,
// damit ihre Charaktere ihr Abzeichen behalten.
// Ab 0.66.0 (Wunsch Lukas: Events sammeln und später „einfach nur abspielen“): Ein Event kann ein früheres wiederholen –
// kurze Datei mit `vorlage: '<id>'`, neuer `id` und neuen Zeiten. Alles andere (Werte, Bilder, Welt, Look, Texte) kommt von
// der Vorlage. Test-Start und Ankündigung der Vorlage werden nicht übernommen. Anleitung: docs/EVENTS.md.
import weihnachten2026 from './weihnachten-2026.js';
import rave2026 from './rave-2026.js';
import eisdisco2026 from './eisdisco-2026.js';
import kritzel2026 from './kritzel-2026.js'; // ab 0.83.0
import block2026 from './block-2026.js'; // ab 0.90.0 (Dirt-Kirche)
import dschungel2026 from './dschungel-2026.js'; // ab 1.5.0 (Dschungel-Kirche)
import goldrausch2026 from './goldrausch-2026.js'; // ab 1.10.0 (Goldrausch)
import atlantis2026 from './atlantis-2026.js'; // ab 1.11.0 (Atlantis)
import arche2026 from './arche-2026.js'; // ab 1.25.0 (Arche Noah)
import babel2026 from './babel-2026.js'; // ab 1.31.0 (Turmbau zu Babel)
import david2027 from './david-2027.js'; // ab 1.33.0 (David gegen Goliath)
import speisung2027 from './speisung-2027.js'; // ab 1.33.0 (Die Speisung der 5000)
import jona2027 from './jona-2027.js'; // ab 1.33.0 (Jona und der große Fisch)
import josef2027 from './josef-2027.js'; // ab 1.34.0 (Josef in Ägypten)
import kana2027 from './kana-2027.js'; // ab 1.34.0 (Die Hochzeit zu Kana)
import rotesmeer2027 from './rotesmeer-2027.js'; // ab 1.34.0 (Durchs Rote Meer)

// ab 0.90.0 Dirt vor Kritzel (Lukas: Dirt zuerst) – die Reihenfolge ist auch die der Event-Knöpfe im Spiel
const ROH = [weihnachten2026, rave2026, eisdisco2026, block2026, kritzel2026, dschungel2026, goldrausch2026, atlantis2026, arche2026, babel2026, david2027, speisung2027, jona2027, josef2027, kana2027, rotesmeer2027];

// Vorlage auflösen (auch über mehrere Stufen). texteVon = id, deren Texte gelten (js/ansicht/eventtexte.js).
export function aufloesen(e, tiefe = 0) {
  if (!e.vorlage) return { ...e, texteVon: e.texteVon || e.id };
  const v = ROH.find((x) => x.id === e.vorlage);
  if (!v || tiefe > 5) throw new Error(`Event ${e.id}: Vorlage ${e.vorlage} fehlt`);
  const basis = aufloesen(v, tiefe + 1);
  delete basis.testStart; delete basis.ankuendigungAb;
  return { ...basis, ...e, texteVon: e.texteVon || basis.texteVon };
}

export const EVENTS = ROH.map((e) => aufloesen(e));

export function eventFuer(id) {
  return EVENTS.find((e) => e.id === id) || null;
}
