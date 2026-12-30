// LOGIK: Prüfungen (Mali) und Gaben (einzigartige Boni der Ministries) – ab 0.35.0, Wunsch Lukas 02.12.2026.
// Nach jedem Prestige wählt man die Ministries selbst (Seite „Neuer Durchlauf“). Der Durchlauf hat Prüfungen
// (lauf.pruefungen = [id]), jedes gebaute Ministry wirkt mit seiner Gabe. Werte in js/inhalte/pruefungen.js.
// Hier nur Rechnen: die Faktoren, die spiel.js, quests.js, karren.js, pfarrer.js, tempo.js und zeitsegen.js anwenden.
// Im Event-Lauf gibt es weder Prüfungen noch Gaben (andere Ministry-ids, kein lauf.pruefungen).
// Kein HTML, keine Texte, keine Farben. Importiert nur Inhalte (keine Kreis-Importe mit spiel.js).
import { REGELN } from '../inhalte/regeln.js';
import { PRUEFUNGEN, PRUEFUNGEN_ANZAHL, GABEN } from '../inhalte/pruefungen.js';
import { MINISTRIES } from '../inhalte/ministries/index.js';
import { ministryAn } from './schalter.js';

export function pruefungFuer(id) {
  return PRUEFUNGEN.find((p) => p.id === id) || null;
}

export function gabeFuer(ministryId) {
  return Object.prototype.hasOwnProperty.call(GABEN, ministryId) ? GABEN[ministryId] : null;
}

// Stärke einer Gabe auf einem Karten-Level: start + proLevel × (Level − 1) + sprung × ⌊Level / 10⌋ (ab 0.35.1: Sprung bei
// Lv. 10, 20, 30 …, offen nach oben für höhere Level). grenze (optional): steigend höchstens, fallend mindestens. 3 Stellen.
export function gabeStaerke(gabe, level) {
  if (!gabe) return 0;
  const lv = Math.max(1, Math.floor(Number(level) || 1));
  let s = gabe.start + (gabe.proLevel || 0) * (lv - 1) + (gabe.sprung || 0) * Math.floor(lv / 10);
  if (Number.isFinite(gabe.grenze)) s = gabe.proLevel < 0 ? Math.max(s, gabe.grenze) : Math.min(s, gabe.grenze);
  return Math.round(s * 1000) / 1000;
}

// Wie viele Prüfungen der Durchlauf nach dem Prestige Nr. n hat
export function pruefungenAnzahl(prestigeNr) {
  let anzahl = 0;
  for (const s of PRUEFUNGEN_ANZAHL) if ((prestigeNr || 0) >= s.abPrestige) anzahl = s.anzahl;
  return anzahl;
}

// Prüfungen, die gezogen werden dürfen: Gegen-Ministry ist wählbar (topfIds), nicht schon dabei (ohne)
export function moeglichePruefungen(topfIds, ohne = []) {
  const topf = new Set(topfIds || []);
  return PRUEFUNGEN.filter((p) => topf.has(p.gegen) && !ohne.includes(p.id));
}

// anzahl verschiedene Prüfungen zufällig ziehen (gemischt). Gibt es weniger mögliche, eben weniger.
export function pruefungenZiehen(topfIds, anzahl, zufall = Math.random, ohne = []) {
  const liste = moeglichePruefungen(topfIds, ohne).map((p) => p.id);
  for (let i = liste.length - 1; i > 0; i--) {
    const j = Math.floor(zufall() * (i + 1));
    [liste[i], liste[j]] = [liste[j], liste[i]];
  }
  return liste.slice(0, Math.max(0, anzahl));
}

// Gültige Prüfungs-Liste aus dem Spielstand (unbekannte/doppelte ids fallen weg; alte Spielstände = [])
export function pruefungenPruefen(liste) {
  if (!Array.isArray(liste)) return [];
  const ids = [];
  for (const id of liste) if (typeof id === 'string' && pruefungFuer(id) && !ids.includes(id)) ids.push(id);
  return ids;
}

export function aktivePruefungen(zustand) {
  return pruefungenPruefen(zustand?.lauf?.pruefungen).map(pruefungFuer);
}

// Gaben, die gerade wirken: Ministry steht auf einem Platz und ist gebaut. [{ id, gabe, staerke }]
export function aktiveGaben(zustand) {
  const lauf = zustand?.lauf;
  const liste = [];
  for (const id of lauf?.plaetze || []) {
    const gabe = gabeFuer(id);
    if (!gabe || !((lauf.ministries?.[id]?.stufe || 0) > 0)) continue;
    if (!ministryAn(MINISTRIES.find((x) => x.id === id))) continue; // ab 1.12.0: Ministry hinter einem Schalter
    liste.push({ id, gabe, staerke: gabeStaerke(gabe, zustand.dauerhaft?.karten?.[id]?.level) });
  }
  return liste;
}

// Ist die Gabe dieses Ministrys gerade aktiv?
export function gabeAktiv(zustand, ministryId) {
  return aktiveGaben(zustand).some((g) => g.id === ministryId);
}

// Produkt aller Prüfungen einer Art (Faktor) und aller Gaben einer Art (Stärke)
function produkt(zustand, pruefungArt, gabeArt) {
  let f = 1;
  if (pruefungArt) for (const p of aktivePruefungen(zustand)) if (p.art === pruefungArt && p.faktor > 0) f *= p.faktor;
  if (gabeArt) for (const g of aktiveGaben(zustand)) if (g.gabe.art === gabeArt && g.staerke > 0) f *= g.staerke;
  return f;
}

function summe(zustand, gabeArt) {
  let s = 0;
  for (const g of aktiveGaben(zustand)) if (g.gabe.art === gabeArt) s += g.staerke;
  return s;
}

// ---------- Faktoren für die anderen Logik-Dateien (1 = nichts ändert sich) ----------
// Spenden aller Ministries: Prüfungen × alle Gaben, die Spenden geben (siehe gabeSpendenFaktor)
export function spendenWirkung(z) {
  let f = produkt(z, 'spenden', null);
  for (const g of aktiveGaben(z)) f *= gabeSpendenFaktor(z, g);
  return f;
}
// Was eine Gabe gerade auf die Spenden aller Ministries gibt (1 = keine Spenden-Gabe). g = Eintrag aus aktiveGaben.
// 'juengerschaft' ab 1.12.0 (Jüngerschaftsschule), 'ernte' ab 1.33.0 (Gemeindegarten: wächst mit dem Durchlauf).
export function gabeSpendenFaktor(z, g) {
  if (g.gabe.art === 'ernte') return 1 + ernteProzent(g.gabe, g.staerke, z.lauf.ernteSek) / 100;
  return (g.gabe.art === 'spenden' || g.gabe.art === 'juengerschaft') && g.staerke > 0 ? g.staerke : 1;
}

// ---------- „Reiche Ernte“ (ab 1.33.0, Gemeindegarten) ----------
// Prozent nach sek Sekunden im Durchlauf: Stärke je Stunde, höchstens vollNachStd Stunden lang
export function ernteProzent(gabe, staerke, sek) {
  return staerke * Math.min(Math.max(0, sek || 0) / 3600, gabe.vollNachStd);
}
export const ernteHoechstens = (gabe, staerke) => staerke * gabe.vollNachStd;
// Zeit im Durchlauf mitzählen (lauf.ernteSek, das Prestige setzt sie mit dem Lauf zurück). Zählt vom Start des Durchlaufs an, auch
// bevor der Garten gebaut ist und beim Nachholen; der Tempo-Knopf macht die Uhr nicht schneller. Nur, wenn der Garten einen Platz hat.
const ERNTE_IDS = Object.keys(GABEN).filter((id) => GABEN[id].art === 'ernte');
const ERNTE_VOLL_SEK = GABEN[ERNTE_IDS[0]].vollNachStd * 3600;
const gartenDa = (z) => ERNTE_IDS.some((id) => z.lauf.plaetze?.includes(id));
// Für ein ganzes Stück Zeit gilt der Durchschnitt, auch wenn mittendrin die Obergrenze erreicht wird (Nachholen nach der Nacht):
// ernteSek steht so lange auf der Zeit, die genau diesen Durchschnitt ergibt. Rückgabe: Funktion, die danach die echte Zeit einträgt.
export function ernteDurchschnitt(z, sek) {
  if (!(sek > 0) || !gartenDa(z)) return () => {};
  const a = z.lauf.ernteSek || 0, b = a + sek, voll = ERNTE_VOLL_SEK;
  z.lauf.ernteSek = a >= voll || b <= voll ? a + sek / 2 : ((voll * voll - a * a) / 2 + voll * (b - voll)) / sek;
  return () => { z.lauf.ernteSek = b; };
}
// Geschwindigkeit: Gaben schneller, Prüfung „dauer“ teilt (Dauer ×1,5 = Geschwindigkeit ÷1,5)
export function geschwindigkeitWirkung(z) {
  let f = produkt(z, null, 'geschwindigkeit');
  for (const p of aktivePruefungen(z)) if (p.art === 'dauer' && p.faktor > 0) f /= p.faktor;
  return f;
}
export const offlineWirkung = (z) => produkt(z, 'offline', 'offline');
// Zusätzliche Stunden Höchstzeit offline (ab 1.33.0, Gabe des Livestreams)
export const offlineStundenGabe = (z) => summe(z, 'offlineStunden');
export const abklingWirkung = (z) => produkt(z, 'abklingen', 'abklingen');
export const kostenWirkung = (z) => produkt(z, 'kosten', 'kosten');
export const autoWirkung = (z) => produkt(z, 'auto', 'auto');
export const karrenWirkung = (z) => produkt(z, 'karren', 'karren');
export const pfarrerWirkung = (z) => produkt(z, 'pfarrer', 'pfarrer');
export const tempoDauerWirkung = (z) => produkt(z, 'tempo', 'tempo'); // ab 0.40.0 auch Prüfung „tempoKurz“

// Zusätzlicher Segen je Bibel-Karren (Gabe Seniorennachmittag)
export function karrenSegenPlus(z) {
  let s = 0;
  for (const g of aktiveGaben(z)) if (g.gabe.art === 'karren') s += g.gabe.karrenSegen || 0;
  return s;
}

// Chance auf eine Karte je Bonus: Grundchance × Prüfungen + Gaben (Prozentpunkte), zwischen 0 und 1
export function bonusKartenChance(z, grund) {
  return Math.min(1, Math.max(0, grund * produkt(z, 'bonusKarten', null) + summe(z, 'bonusKarten')));
}

// Zähl-Gaben (Karten, Segen): ab 0.35.1 zählt auch der Nachkomma-Teil – 1,45 = 1 sicher + 45 % Chance auf 1 mehr,
// damit jedes Karten-Level etwas bringt. Ohne zufall (Anzeige): nur der sichere Teil.
export function zufallsGanz(wert, zufall) {
  const sicher = Math.floor(Math.max(0, wert || 0));
  return zufall && wert - sicher > 0 ? sicher + (zufall() < wert - sicher ? 1 : 0) : sicher; // ohne Rest: kein Würfeln
}
export const prestigeKartenPlus = (z, zufall) => zufallsGanz(summe(z, 'prestigeKarten'), zufall);
export const bonusSegenPlus = (z, zufall) => zufallsGanz(summe(z, 'bonusSegen'), zufall);
export const questKartenPlus = (z, zufall) => zufallsGanz(summe(z, 'quests'), zufall);

// Quests gleichzeitig: Prüfung „quests“ senkt auf ihre Anzahl, die Gabe (Kinderkirche) gibt +1, nie mehr als normal
export function questAnzahl(z, normal) {
  let n = normal;
  for (const p of aktivePruefungen(z)) if (p.art === 'quests' && p.anzahl >= 1) n = Math.min(n, p.anzahl);
  if (aktiveGaben(z).some((g) => g.gabe.art === 'quests')) n += 1;
  return Math.max(1, Math.min(normal, n));
}

// ---------- Auswahl nach dem Prestige ----------
// Gültige Auswahl: genau anzahl verschiedene ids aus dem Topf (wählbare Ministries), sonst null.
export function auswahlPruefen(ids, topfIds, anzahl) {
  if (!Array.isArray(ids) || ids.length !== anzahl) return null;
  const topf = new Set(topfIds || []);
  const gesehen = new Set();
  for (const id of ids) {
    if (typeof id !== 'string' || !topf.has(id) || gesehen.has(id)) return null;
    gesehen.add(id);
  }
  return [...ids];
}

// Vorschlag „Empfohlen“: zuerst die Gegen-Ministries der Prüfungen (auf die ersten Plätze, damit ihre Gabe früh wirkt),
// dann die stärksten übrigen Karten. Die übrigen stehen schwächste zuerst, die stärkste ganz oben (größter Platz-Bonus).
// staerke(id) = Kartenstärke (spiel.js → kartenStaerke), topfIds in Sammlungs-Reihenfolge.
// ab 1.25.3 (Fehler, Go Lukas 26.12.2026): anteil(id) = Charakter-Anteil an der Stärke. Ein Ministry mit starkem eigenem Charakter
// (z. B. Elia bei den Pfadfindern) macht den teuersten Platz so teuer, dass ein Prestige Tage dauert → oben steht das stärkste
// Ministry, dessen Anteil höchstens REGELN.empfohlenObenAnteil × so groß ist wie der kleinste der übrigen.
export function empfohleneAuswahl(topfIds, anzahl, pruefungIds, staerke = () => 1, anteil = () => 1) {
  const topf = [...(topfIds || [])];
  const gegen = [];
  for (const id of pruefungIds || []) {
    const p = pruefungFuer(id);
    if (p && topf.includes(p.gegen) && !gegen.includes(p.gegen) && gegen.length < anzahl) gegen.push(p.gegen);
  }
  const rest = topf.filter((id) => !gegen.includes(id))
    .map((id, i) => ({ id, s: Number(staerke(id)) || 0, i }))
    .sort((a, b) => b.s - a.s || a.i - b.i)
    .slice(0, Math.max(0, anzahl - gegen.length))
    .sort((a, b) => a.s - b.s || a.i - b.i)
    .map((e) => e.id);
  if (rest.length > 1) {
    const grenze = Math.min(...rest.map(anteil)) * REGELN.empfohlenObenAnteil;
    let oben = rest.length - 1;
    while (oben > 0 && anteil(rest[oben]) > grenze) oben--;
    rest.push(...rest.splice(oben, 1));
  }
  return [...gegen, ...rest];
}

// Welche Prüfungen gleicht ein Ministry aus? (für Hinweise auf der Auswahlseite)
export function gleichtAus(ministryId, pruefungIds) {
  return (pruefungIds || []).filter((id) => pruefungFuer(id)?.gegen === ministryId);
}

// ab 0.48.0 (Wunsch Lukas): Ministries wie die Charaktere per Haken wählen. Antippen = an/aus; höchstens anzahl,
// nur wählbare (topfIds). Gibt eine neue Liste zurück (Reihenfolge egal – die Plätze verteilt auswahlOrdnen in spiel.js).
export function auswahlUmschalten(auswahl, topfIds, id, anzahl) {
  const neu = [...(auswahl || [])];
  if (!(topfIds || []).includes(id)) return neu;
  if (neu.includes(id)) return neu.filter((x) => x !== id);
  return neu.length < anzahl ? [...neu, id] : neu;
}

// Auswahl für die Seite „Neuer Durchlauf“: der angefangene Plan, wenn er noch passt, sonst die Plätze des Laufs. Ministries, die es
// gerade nicht gibt (Schalter inzwischen aus, ab 1.33.0), fallen weg – sonst ging dort weder Antippen noch „Los geht's!“.
export function auswahlPassend(plan, plaetze, topfIds, anzahl) {
  const passt = Array.isArray(plan) && plan.length <= anzahl && new Set(plan).size === plan.length && plan.every((id) => topfIds.includes(id));
  return passt ? plan : [...new Set(plaetze || [])].filter((id) => topfIds.includes(id)).slice(0, anzahl);
}
