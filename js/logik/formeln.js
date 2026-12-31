// LOGIK: Formeln für Preise, Ertrag, Dauer und Boni.
// Kein HTML, keine Texte, keine Farben. Werte kommen aus js/inhalte/.
import { REGELN } from '../inhalte/regeln.js';

// ---------- Level-Rahmen der Karten (Stufe zum Karten-Level) ----------
export function levelRahmen(level) {
  let stufe = REGELN.levelRahmen[0].stufe;
  for (const r of REGELN.levelRahmen) if (level >= r.ab) stufe = r.stufe;
  return stufe;
}

// ---------- Look des Ministrys (ab 0.22.0) ----------
// Höchste Look-Stufe { ab, datei }, die zum Karten-Level gilt; null = normales Gebäude
export function ministryLookStufe(level) {
  let stufe = null;
  for (const l of REGELN.ministryLook) if (level >= l.ab) stufe = l;
  return stufe;
}

// Nächster sichtbarer Fortschritt (neuer Look und/oder neuer Rahmen) ab dem Karten-Level.
// teil = Anteil der gesammelten Karten fürs nächste Level (0–1), hoechstes = höchstes Level der Karte.
// → { ziel (Level), anteil (0–1), art: 'look' | 'rahmen' | 'fertig' }; 'fertig' = nichts mehr zu erreichen.
export function naechsterFortschritt(level, teil = 0, hoechstes = Infinity) {
  const looks = REGELN.ministryLook.map((l) => l.ab);
  const stufen = [...new Set([...looks, ...REGELN.levelRahmen.map((r) => r.ab)])].sort((a, b) => a - b);
  const ziel = stufen.find((ab) => ab > level && ab <= hoechstes);
  if (ziel === undefined) return { ziel: null, anteil: 1, art: 'fertig' };
  const vorher = stufen.filter((ab) => ab <= level).pop() ?? 1;
  const anteil = Math.max(0, Math.min(1, (level - vorher + Math.max(0, Math.min(1, teil))) / (ziel - vorher)));
  return { ziel, anteil, art: looks.includes(ziel) ? 'look' : 'rahmen' };
}

// ---------- Boni (alle paar Stufen Ertrag ×2) ----------
export function boniBis(stufe) {
  let anzahl = 0;
  for (const b of REGELN.bonusStufen) if (stufe >= b) anzahl++;
  const letzte = REGELN.bonusStufen[REGELN.bonusStufen.length - 1];
  if (stufe >= letzte + REGELN.bonusAbstandDanach) {
    anzahl += Math.floor((stufe - letzte) / REGELN.bonusAbstandDanach);
  }
  return anzahl;
}

export function naechsterBonus(stufe) {
  for (const b of REGELN.bonusStufen) if (stufe < b) return b;
  const letzte = REGELN.bonusStufen[REGELN.bonusStufen.length - 1];
  const abstand = REGELN.bonusAbstandDanach;
  return letzte + (Math.floor((stufe - letzte) / abstand) + 1) * abstand;
}

export function vorherigerBonus(stufe) {
  let vorher = 0;
  for (const b of REGELN.bonusStufen) if (stufe >= b) vorher = b;
  const letzte = REGELN.bonusStufen[REGELN.bonusStufen.length - 1];
  if (stufe >= letzte) vorher = letzte + Math.floor((stufe - letzte) / REGELN.bonusAbstandDanach) * REGELN.bonusAbstandDanach;
  return vorher;
}

// ---------- Mitarbeiter-Level ----------
// level 0 = kein Charakter. Ab 0.18.0 schon auf Level 1 Spenden ×mitarbeiterStartErtrag (×1,3, Wunsch Lukas).
// Ab Level 2: gerade Level = Ertrag, ungerade = Geschwindigkeit.
// geschwindigkeit = Durchläufe pro Zeit (×2 = doppelt so schnell, ab 0.7.0; vorher Dauer ×0,9)
export function mitarbeiterBoni(level) {
  let ertrag = (level || 0) >= 1 ? REGELN.mitarbeiterStartErtrag : 1;
  let geschwindigkeit = 1;
  const bis = Math.min(level || 0, REGELN.mitarbeiterMaxLevel);
  for (let l = 2; l <= bis; l++) {
    const voll = l <= REGELN.charakterVollBisLevel; // ab 0.86.0: Lv. 11–30 mit kleineren Faktoren
    if (l % 2 === 0) ertrag *= voll ? REGELN.mitarbeiterErtragFaktor : REGELN.mitarbeiterErtragFaktorAb11;
    else geschwindigkeit *= voll ? REGELN.mitarbeiterGeschwindigkeitFaktor : REGELN.mitarbeiterGeschwindigkeitFaktorAb11;
  }
  return { ertrag, geschwindigkeit };
}

// Was das nächste Level eines Mitarbeiters bringt (Faktoren gegenüber jetzt). null = höchstes Level.
export function mitarbeiterNaechstesBringt(level, max = REGELN.mitarbeiterMaxLevel) { // max ab 0.86.0 (Schalter)
  if (level >= max) return null;
  const jetzt = mitarbeiterBoni(level);
  const danach = mitarbeiterBoni(level + 1);
  return { ertrag: danach.ertrag / jetzt.ertrag, geschwindigkeit: danach.geschwindigkeit / jetzt.geschwindigkeit };
}

// ---------- Besondere Charaktere (ab 0.8.0-3, z. B. Maria) ----------
// Ab 0.86.0 (Charakter-Karten bis Lv. 30): Stufen über Level 1, aufgeteilt in volle (bis Lv. 10) und
// gebremste (Lv. 11–30, zählen je REGELN.charakterSteigerungAb11). Rückgabe { voll, danach, wert }.
export function charakterStufen(level) {
  const lv = Math.max(1, Math.floor(level || 1));
  const grenze = REGELN.charakterVollBisLevel;
  const voll = Math.min(lv, grenze) - 1;
  const danach = Math.max(0, lv - grenze);
  return { voll, danach, wert: voll + danach * REGELN.charakterSteigerungAb11 };
}

// Wie charakterStufen, aber nur jedes zweite Level zählt (gerade: Lv. 2, 4 …; ungerade: Lv. 3, 5 …) – Eva, Ruth.
export function charakterStufenAbwechselnd(level, gerade) {
  const lv = Math.max(1, Math.floor(level || 1));
  const zaehl = (l) => (gerade ? Math.floor(l / 2) : Math.floor((l - 1) / 2));
  const voll = zaehl(Math.min(lv, REGELN.charakterVollBisLevel));
  return voll + (zaehl(lv) - voll) * REGELN.charakterSteigerungAb11;
}

// start + proLevel × Stufen; Lv. 11–30 mit proLevelAb11 (falls angegeben, z. B. Hirte) statt der halben Steigerung.
export function charakterLinear(w, level) {
  const { voll, danach } = charakterStufen(level);
  const ab11 = w.proLevelAb11 ?? (w.proLevel || 0) * REGELN.charakterSteigerungAb11;
  return w.start + (w.proLevel || 0) * voll + ab11 * danach;
}

// Faktor auf den Ertrag aller Ministries: start + proLevel × (Level − 1), auf zwei Stellen gerundet.
export function alleMinistriesFaktor(wirkung, level) {
  if (!wirkung || !level) return 1;
  return Math.round(charakterLinear(wirkung, level) * 100) / 100;
}

// Zuschlag, den ein Verstärker-Charakter (mariaBonus, z. B. Josef) auf seinem Level bringt:
// start + proLevel × (Level − 1), auf zwei Stellen gerundet (für die Anzeige auf der Karte).
export function mariaBonusPlus(bonus, level) {
  return Math.round(charakterLinear(bonus, level) * 100) / 100;
}

// ---------- Platz-Bonus (ab 0.9.0-5) ----------
// Faktor auf den Ertrag nach dem Platz im Lauf (nr ab 1). Ohne Platz = 1.
export function platzFaktor(nr) {
  if (!nr || nr < 1) return 1;
  return Math.round((1 + REGELN.platzBonusProPlatz * (nr - 1)) * 100) / 100;
}

// ---------- Ministry-Karten-Level (bleiben bei Prestige) ----------
// Ab 0.16.0: seltene Ministries ×ministrySeltenFaktor. Ab 0.35.1 (Wunsch Lukas): Karten-Level geben keine Spenden-/Tempo-Boni
// mehr (sie verbessern nur die Gabe, js/logik/pruefungen.js) – es bleibt der Grundfaktor der Seltenheit, unabhängig vom Level.
export function kartenBoni(ministry) {
  const f = REGELN.ministrySeltenFaktor?.[ministry.seltenheit || 'gewoehnlich'] ?? 1;
  return { ertrag: f, geschwindigkeit: f };
}

// Gesamte Geschwindigkeit eines Ministrys (Karte × Mitarbeiter), 1 = Grundwert
// bonus (ab 0.20.0, Wunsch Lukas): Geschwindigkeit besonderer Charaktere (Adam, Jona, Gideon, Ester, Elia),
// kommt aus geschwindigkeitBonusFaktor in spiel.js; ohne Angabe 1.
export function geschwindigkeit(ministry, karte, maLevel = 0, bonus = 1) {
  return kartenBoni(ministry, karte.level).geschwindigkeit * mitarbeiterBoni(maLevel).geschwindigkeit * bonus;
}

// karte = { level }, maLevel = Level des Mitarbeiters (0 = keiner); Dauer ÷ Geschwindigkeit (mit bonus, ab 0.20.0)
export function durchlaufDauer(ministry, karte, maLevel = 0, bonus = 1) {
  return ministry.durchlaufSek / geschwindigkeit(ministry, karte, maLevel, bonus);
}

// Gesamtbonus eines Ministrys (ab 0.8.0-5): alles, was die Spenden pro Durchlauf vervielfacht –
// Boni (×2 je Bonus), Ministry-Karten-Level und Charakter-Karte. Geschwindigkeit zählt nicht mit.
export function ertragFaktor(ministry, stufe, karte, maLevel = 0) {
  return Math.pow(REGELN.bonusFaktor, boniBis(stufe))
    * kartenBoni(ministry, karte.level).ertrag
    * mitarbeiterBoni(maLevel).ertrag;
}

export function ertragProDurchlauf(ministry, stufe, karte, maLevel = 0) {
  if (stufe <= 0) return 0;
  return ministry.basisErtrag * stufe * ertragFaktor(ministry, stufe, karte, maLevel);
}

export function ertragProSekunde(ministry, stufe, karte, maLevel = 0, bonus = 1) {
  return ertragProDurchlauf(ministry, stufe, karte, maLevel) / durchlaufDauer(ministry, karte, maLevel, bonus);
}

// ---------- Schwierigkeit pro Prestige (ab 0.19.0) ----------
// Kostenfaktor eines Platzes aus der Kartenstärke seines Ministrys (nie unter 1).
export function kostenFaktor(staerke) {
  if (!(staerke > 1) || !Number.isFinite(staerke)) return 1;
  return Math.pow(staerke, REGELN.kostenStaerkeHochzahl);
}

// ---------- Karten-Level auf Stufen-Kosten (ab 1.6.0, Wunsch Lukas 16.12.2026) ----------
// Stufen-Kosten × (1 + REGELN.kostenKartenLevelProLevel × (Level − 1)), linear; Lv. 1 = ×1, 0 = aus.
// Wirkt nur auf Stufen, nicht aufs Bauen/AUTO (plaetze.js → bauFaktor).
export function kartenLevelKostenFaktor(level) {
  const p = REGELN.kostenKartenLevelProLevel;
  if (!(p > 0) || !(level > 1)) return 1;
  return 1 + p * (Math.floor(level) - 1);
}

// ---------- Baukosten-Rabatt (ab 0.32.0, Paulus „Mission“) ----------
// Anteil, um den das Bauen neuer Plätze billiger wird: Start + proStufe × (Level − 1), höchstens max (0 = kein Rabatt).
// mission = { baukostenRabatt, rabattProStufe, rabattMax } aus js/inhalte/mitarbeiter/paulus.js.
export function baukostenRabatt(mission, level) {
  if (!mission || !(level >= 1)) return 0;
  const r = mission.baukostenRabatt + mission.rabattProStufe * (Math.floor(level) - 1);
  return Math.round(Math.max(0, Math.min(mission.rabattMax ?? 1, r)) * 1000) / 1000;
}

// ---------- Preise ----------
// Preis für die nächsten `anzahl` Stufen, wenn man gerade `stufe` hat.
export function preis(ministry, stufe, anzahl = 1) {
  const f = ministry.kostenFaktor;
  const start = ministry.basisKosten * Math.pow(f, stufe);
  if (!ministry.rund) return start * (Math.pow(f, anzahl) - 1) / (f - 1);
  // ab 1.35.0: Einstiegs-Durchlauf mit ganzen Zahlen – jede Stufe einzeln aufgerundet, damit MAX genau so viel kostet wie
  // mehrmals „+1“. Ab vielen Stufen (große Käufe am Ende des Durchlaufs) genügt die Summe plus Aufschlag je Stufe.
  if (anzahl > 400) return rundeKosten(start * (Math.pow(f, anzahl) - 1) / (f - 1)) + anzahl;
  let summe = 0;
  for (let i = 0, p = start; i < anzahl; i++, p *= f) summe += rundeKosten(p);
  return summe;
}

// ab 1.35.0 (Wunsch Lukas 31.12.2026: „bau auch runde zahlen ein, ist ja nur der tutorial durchlauf“): im ersten Durchlauf neuer
// Spieler (plaetze.js → rundeZahlen) kosten Stufen, Bauen und AUTO ganze Spenden (aufgerundet) und der Ertrag ist ganzzahlig.
export function rundeKosten(wert) {
  return Number.isFinite(wert) && wert > 0 ? Math.max(1, Math.ceil(wert - 1e-9)) : wert;
}
export function rundeErtrag(wert) {
  return Number.isFinite(wert) && wert > 0 ? Math.max(1, Math.round(wert)) : wert;
}

// Wie viele Stufen man sich leisten kann.
export function bezahlbar(ministry, stufe, spenden) {
  const f = ministry.kostenFaktor;
  const start = ministry.basisKosten * Math.pow(f, stufe);
  if (spenden < start) return 0;
  let n = Math.floor(Math.log(spenden * (f - 1) / start + 1) / Math.log(f));
  while (n > 0 && preis(ministry, stufe, n) > spenden) n--;
  return n;
}

// MAX: so viele wie bezahlbar, aber höchstens bis zum nächsten Bonus.
// Reicht das Geld bis zum Bonus, wird gar nicht erst weiter gerechnet (ab 0.7.0: bei riesigen
// Kontoständen lief die Suche in bezahlbar() vorher in jedem Bild tausende Schritte).
export function maxAnzahl(ministry, stufe, spenden) {
  const bisBonus = naechsterBonus(stufe) - stufe;
  if (preis(ministry, stufe, bisBonus) <= spenden) return bisBonus;
  return Math.min(bezahlbar(ministry, stufe, spenden), bisBonus);
}
