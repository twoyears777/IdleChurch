// LOGIK: Quests mit Quest-Truhe (ab 0.19.0, Wunsch Lukas 29.11.2026; ab 0.19.3 drei gleichzeitig).
// Die Quests liegen im Lauf (lauf.quests, Liste mit QUESTS_GLEICHZEITIG Einträgen) und werden deshalb bei jedem
// Prestige neu gezogen. Welche Quest als nächste kommt, merkt sich der dauerhafte Spielstand (dauerhaft.questNr,
// im Wechsel); eine Art, die schon läuft, wird übersprungen (nie zweimal dieselbe gleichzeitig).
//  Quest = { art, ziel, stand, basisSegen, basisSpenden }
// Gezählt wird auf zwei Arten:
//  - Ereignisse (Stufen, Level up, Truhen, Karren) meldet main.js über questZaehlen() – zählt für jede passende Quest.
//  - Segen und Spenden: questPruefen() vergleicht den Kontostand mit dem letzten Stand und zählt nur Zuwachs.
// Kein HTML, keine Texte, keine Farben. Werte in js/inhalte/quests.js.
import { QUESTS, QUEST_TRUHE, QUESTS_GLEICHZEITIG } from '../inhalte/quests.js';
import { kartenGeben, truhenKarten } from './karten.js';
import { ertragGesamtProSekunde, spendenGutschreiben } from './spiel.js';
import { aktiveMinistries } from './plaetze.js';
import { erfolgZaehlen } from './erfolge.js';
import { questAnzahl as questAnzahlWirkung, questKartenPlus } from './pruefungen.js'; // ab 0.35.0
import { segenGutschreiben } from './schnapszahl.js'; // ab 0.46.0: 67-Aufrundung

const ARTEN = new Set(QUESTS.map((q) => q.art));

// Schöne Zielzahl: auf 2 gültige Stellen aufrunden (z. B. 12 345 → 13 000), mindestens 1
export function schoeneZahl(wert) {
  if (!(wert > 1)) return 1;
  const stelle = 10 ** Math.max(0, Math.floor(Math.log10(wert)) - 1);
  return Math.ceil(wert / stelle) * stelle;
}

function ertragProSek(zustand) {
  return ertragGesamtProSekunde(zustand, aktiveMinistries(zustand));
}

// Ziel einer Quest-Art beim Ziehen festlegen
export function questZiel(zustand, vorlage, zufall = Math.random) {
  if (vorlage.minuten) return schoeneZahl(ertragProSek(zustand) * vorlage.minuten * 60);
  if (vorlage.zielMin !== undefined) {
    const spanne = vorlage.zielMax - vorlage.zielMin + 1;
    return vorlage.zielMin + Math.min(spanne - 1, Math.floor(zufall() * spanne));
  }
  return vorlage.ziel;
}

function gueltig(q) {
  return q && typeof q === 'object' && ARTEN.has(q.art)
    && Number.isFinite(q.ziel) && q.ziel > 0 && Number.isFinite(q.stand) && q.stand >= 0;
}

// Nummer der nächsten Quest-Vorlage ab start (im Wechsel). laufend = Arten der Quests, die gerade laufen: die kommen NIE
// noch einmal (keine Quest doppelt). vermeiden = Art der gerade abgeschlossenen Quest: kommt nur dann sofort wieder, wenn
// sonst keine frei ist (z. B. Event mit 3 Arten und 3 Quests). Ab 0.55.0 (Wunsch Lukas): vorher fiel die Suche in diesem
// Fall auf die Start-Nummer zurück und konnte eine Art ziehen, die schon läuft. Gilt für Hauptspiel und Event.
// Rückgabe −1, wenn alle Arten schon laufen (mehr Quests als Arten – dann darf keine weitere dazukommen).
export function questNummer(vorlagen, start, laufend = [], vermeiden = null) {
  const n = vorlagen.length;
  const s = ((Math.floor(start) || 0) % n + n) % n;
  let ersatz = -1;
  for (let i = 0; i < n; i++) {
    const nr = (s + i) % n, art = vorlagen[nr].art;
    if (laufend.includes(art)) continue;
    if (art !== vermeiden) return nr;
    if (ersatz < 0) ersatz = nr;
  }
  return ersatz;
}

// Nächste Quest aus der Liste (im Wechsel), ohne Arten, die gerade schon laufen. vermeiden = gerade abgeschlossene Art.
// null, wenn alle Arten schon laufen.
export function questZiehen(zustand, zufall = Math.random, belegt = [], vermeiden = null) {
  const d = zustand.dauerhaft;
  const nr = questNummer(QUESTS, d.questNr, belegt, vermeiden);
  if (nr < 0) return null;
  const vorlage = QUESTS[nr];
  d.questNr = (nr + 1) % QUESTS.length;
  return {
    art: vorlage.art, ziel: questZiel(zustand, vorlage, zufall), stand: 0,
    basisSegen: d.segen, basisSpenden: zustand.lauf.spenden,
  };
}

// Ab 0.35.0: so viele Quests gleichzeitig – normal QUESTS_GLEICHZEITIG, die Prüfung „Nur 1 Quest“ senkt, die Gabe der
// Kinderkirche gibt +1 (nie mehr als normal). Im Event-Lauf (ohne Prüfungen) immer QUESTS_GLEICHZEITIG.
export function questAnzahl(zustand) {
  return questAnzahlWirkung(zustand, QUESTS_GLEICHZEITIG);
}

// Sorgt dafür, dass genau questAnzahl gültige Quests da sind (neuer Spielstand, nach Prestige, kaputte Werte,
// alter Spielstand mit lauf.quest aus 0.19.0–0.19.2). true = mindestens eine neu gezogen
export function questSichern(zustand, zufall = Math.random) {
  const lauf = zustand.lauf;
  let liste = Array.isArray(lauf.quests) ? lauf.quests : [];
  if (lauf.quest) { liste = [lauf.quest, ...liste]; delete lauf.quest; }
  const arten = [];
  const anzahl = questAnzahl(zustand);
  liste = liste.filter((q) => gueltig(q) && !arten.includes(q.art) && arten.push(q.art));
  // zu viele (z. B. Prüfung „Nur 1 Quest“ kommt dazu): fertige Quests behalten, offene zuerst streichen
  if (liste.length > anzahl) {
    const fertig = liste.filter((q) => q.stand >= q.ziel);
    liste = [...fertig, ...liste.filter((q) => !fertig.includes(q))].slice(0, anzahl);
  }
  let neu = liste.length < anzahl;
  for (const q of liste) {
    if (!Number.isFinite(q.basisSegen)) q.basisSegen = zustand.dauerhaft.segen;
    if (!Number.isFinite(q.basisSpenden)) q.basisSpenden = lauf.spenden;
  }
  while (liste.length < anzahl) { const q = questZiehen(zustand, zufall, liste.map((x) => x.art)); if (!q) break; liste.push(q); }
  lauf.quests = liste;
  return neu;
}

export function questFertig(zustand, i) {
  const q = zustand.lauf.quests?.[i];
  return !!q && q.stand >= q.ziel;
}

// Ereignis melden (art wie in QUESTS). Zählt für jede laufende Quest dieser Art.
export function questZaehlen(zustand, art, menge = 1) {
  if (!(menge > 0)) return false;
  let gezaehlt = false;
  for (const q of zustand.lauf.quests || []) {
    if (q.art !== art) continue;
    q.stand = Math.min(q.ziel, q.stand + menge);
    gezaehlt = true;
  }
  return gezaehlt;
}

// Zuwachs bei Segen und Spenden zählen (bei jeder Anzeige aufrufen)
export function questPruefen(zustand) {
  const segen = zustand.dauerhaft.segen, spenden = zustand.lauf.spenden;
  for (const q of zustand.lauf.quests || []) {
    if (q.art === 'segen' && segen > q.basisSegen) q.stand = Math.min(q.ziel, q.stand + segen - q.basisSegen);
    if (q.art === 'spenden' && spenden > q.basisSpenden) q.stand = Math.min(q.ziel, q.stand + spenden - q.basisSpenden);
    q.basisSegen = segen;
    q.basisSpenden = spenden;
  }
}

// Anteil 0–1 für den Balken
export function questAnteil(zustand, i) {
  const q = zustand.lauf.quests?.[i];
  return q ? Math.min(1, q.stand / q.ziel) : 0;
}

// Quest-Truhe Nr. i öffnen: nur wenn diese Quest geschafft ist. Danach kommt an ihre Stelle die nächste Quest.
// Rückgabe: { karten, segen, spenden } oder null
export function questTruheOeffnen(zustand, i, zufall = Math.random, truhe = QUEST_TRUHE) {
  if (!questFertig(zustand, i)) return null;
  // ab 0.35.0: Gabe der Kinderkirche = mehr Karten je Quest-Truhe
  const karten = kartenGeben(zustand, truhenKarten(zustand, truhe.karten + questKartenPlus(zustand, zufall), truhe.selteneChance, zufall, truhe.sehrSelteneChance));
  const spanne = truhe.segenMax - truhe.segenMin + 1;
  const segen = segenGutschreiben(zustand, truhe.segenMin + Math.min(spanne - 1, Math.floor(zufall() * spanne)));
  const spenden = spendenGutschreiben(zustand, ertragProSek(zustand) * truhe.spendenMinuten * 60);
  const liste = zustand.lauf.quests;
  // ab 0.19.4 (Lukas): eine geöffnete Quest-Truhe zählt für „Öffne Truhen“ (bei den anderen laufenden Quests)
  liste.forEach((q, j) => { if (j !== i && q.art === 'truhen') q.stand = Math.min(q.ziel, q.stand + 1); });
  // ab 0.20.0 (Wunsch Lukas): Quests hängen am Kontostand – Segen und Spenden aus der Quest-Truhe zählen für die anderen Quests mit
  // (vorher wurden die Vergleichswerte hier nachgezogen, dadurch ging der Zuwachs verloren)
  const belegt = liste.filter((_, j) => j !== i).map((q) => q.art);
  // ab 0.33.0: Erfolg „Abgeschlossene Quests“. Ab 0.54.0 erst hier, direkt vor dem Ersetzen der Quest: wirft vorher etwas,
  // bleibt die Quest fertig und würde sonst beim nächsten Tippen doppelt gezählt.
  erfolgZaehlen(zustand, 'quests');
  liste[i] = questZiehen(zustand, zufall, belegt, liste[i].art) || { ...liste[i], stand: 0 };
  return { karten, segen, spenden };
}
