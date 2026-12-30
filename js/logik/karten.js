// LOGIK: Karten sammeln und Karten-Level (ab 0.8.0).
// Ein Karten-Level steigt mit gesammelten Karten derselben Art (Ministry- und Charakter-Karten gleich).
// Überzählige Karten bleiben liegen und zählen fürs nächste Level.
// Kein HTML, keine Texte, keine Farben. Werte in js/inhalte/regeln.js.
import { charakterNeuImLauf } from './charakterauswahl.js'; // ab 0.38.0
import { REGELN } from '../inhalte/regeln.js';
import { naechsterFortschritt } from './formeln.js';
import { MINISTRIES } from '../inhalte/ministries/index.js';
import { MITARBEITER, BESONDERE, GEWOEHNLICHE_CHARAKTERE } from '../inhalte/mitarbeiter/index.js';
import { imTopf } from './events.js';
import { schalterAn, ministryAn } from './schalter.js'; // ab 0.86.0: Schalter 'charakterlevel30'; ab 1.32.1 Ministries hinter Schalter
import './gabenneu.js';
import { raetselStand } from './raetsel.js'; // ab 1.12.0 // ab 0.88.1: Schalter „gabenneu“ (neue Gaben-Werte der Charaktere)

// art: 'ministry' (Eintrag in dauerhaft.karten) oder 'charakter' (Eintrag in dauerhaft.mitarbeiter)
function eintrag(zustand, art, id) {
  const d = zustand.dauerhaft;
  return (art === 'ministry' ? d.karten : d.mitarbeiter)[id] || null;
}

// Höchstes Level der Charakter-Karten (ab 0.86.0): 30 mit Schalter 'charakterlevel30', sonst 10 wie bisher.
// Schon erreichte höhere Level bleiben beim Ausschalten erhalten (nur kein weiteres Aufsteigen).
export function charakterMaxLevel() {
  return schalterAn('charakterlevel30') ? REGELN.mitarbeiterMaxLevel : REGELN.charakterVollBisLevel;
}

export function hoechstesLevel(art, id) {
  if (art === 'ministry') {
    return MINISTRIES.some((x) => x.id === id) ? REGELN.ministryMaxLevel : 1; // ab 0.35.1 zentral
  }
  return charakterMaxLevel();
}

// Karten, die man von `level` auf das nächste Level braucht (null = keine Angabe mehr)
// seltenheit (ab 0.32.0): eigene Zahlen aus REGELN.kartenFuerLevelJeSeltenheit (z. B. episch), sonst kartenFuerLevel
// art (ab 0.86.0): Charakter-Karten haben eigene Zahlen ab Lv. 11 (REGELN.kartenFuerLevelCharakter)
export function kartenFuerLevel(level, seltenheit = 'gewoehnlich', art = 'ministry') {
  const liste = REGELN.kartenFuerLevelJeSeltenheit?.[seltenheit]
    || (art === 'charakter' ? REGELN.kartenFuerLevelCharakter : REGELN.kartenFuerLevel);
  return liste[level - 1] ?? null;
}

// Seltenheit einer Karte (für die Kartenzahlen je Level)
function seltenheitVon(art, id) {
  const x = art === 'ministry' ? MINISTRIES.find((m) => m.id === id) : [...MITARBEITER, ...BESONDERE].find((c) => c.id === id);
  return x?.seltenheit || 'gewoehnlich';
}

// Segen fürs nächste Level (ab 0.57.0, Wunsch Lukas): steigt mit dem Level, Charaktere je nach Seltenheit teurer
export function levelSegenKosten(art, level, seltenheit = 'gewoehnlich') {
  const k = REGELN.kartenLevelSegen;
  if (!k) return 0;
  if (art === 'ministry') return Math.ceil(level * k.ministryProLevel);
  return Math.ceil(level * k.proLevel * (k.seltenheit[seltenheit] ?? 1));
}

// Alles, was die Ansicht für den Kartenbalken braucht
// voll = genug Karten; bereit = genug Karten und genug Segen (ab 0.57.0)
export function kartenStand(zustand, art, id) {
  const e = eintrag(zustand, art, id);
  if (!e) return null;
  // ab 1.12.0: Jüngerschaftsschule – Level aus gelösten Rätseln, kein Aufsteigen per Knopf
  if (art === 'ministry' && MINISTRIES.find((m) => m.id === id)?.nurRaetsel) {
    const r = raetselStand(zustand);
    return { level: e.level || 1, anzahl: r.imLevel, noetig: r.noetig, hoechstes: r.hoechstes, voll: false, segen: 0, bezahlbar: true,
      bereit: false, anteil: r.anteil, raetsel: true };
  }
  const level = e.level || 1;
  const anzahl = e.anzahl || 0;
  const noetig = level >= hoechstesLevel(art, id) ? null : kartenFuerLevel(level, seltenheitVon(art, id), art);
  const hoechstes = noetig === null;
  const voll = !hoechstes && anzahl >= noetig;
  const segen = hoechstes ? 0 : levelSegenKosten(art, level, seltenheitVon(art, id));
  const bezahlbar = (zustand.dauerhaft.segen || 0) >= segen;
  return {
    level, anzahl, noetig, hoechstes, voll, segen, bezahlbar,
    bereit: voll && bezahlbar,
    anteil: hoechstes ? 1 : Math.min(1, anzahl / noetig),
  };
}

// Fortschrittsbalken „Neuer Look und Rahmen“ auf der Ministry-Karte (ab 0.22.0), mit gesammelten Karten.
// Ohne Deckel durch das höchste Karten-Level: erreicht ein Ministry sein Maximum vor dem Ziel, bleibt der Balken stehen.
export function ministryFortschritt(zustand, id) {
  const s = kartenStand(zustand, 'ministry', id);
  if (!s) return null;
  return naechsterFortschritt(s.level, s.hoechstes ? 0 : s.anteil, Infinity);
}

// Nächstes Level: verbraucht die nötigen Karten (der Rest bleibt) und ab 0.57.0 den Segen
export function mitKartenAufsteigen(zustand, art, id) {
  const s = kartenStand(zustand, art, id);
  if (!s || !s.bereit) return false;
  const e = eintrag(zustand, art, id);
  zustand.dauerhaft.segen -= s.segen;
  e.anzahl = s.anzahl - s.noetig;
  e.level = s.level + 1;
  return true;
}

const alsNormaleKarte = (m) => ['gewoehnlich', 'selten'].includes(m.seltenheit || 'gewoehnlich');
// Karten, die man gerade bekommen kann: freigeschaltete Ministry-Karten und vorhandene Charaktere
export function sammelbareKarten(zustand) {
  const liste = [];
  // ab 1.12.0: Ministries, die nur über Rätsel leveln (nurRaetsel), gibt es nie als Karte
  // ab 1.32.1: Ministries ab „Sehr Selten“ kommen wie die besonderen Charaktere nur über die Chance ihrer Stufe
  for (const m of MINISTRIES) if (!m.nurRaetsel && alsNormaleKarte(m) && ministryAn(m) && zustand.dauerhaft.karten[m.id]?.frei === true) liste.push({ art: 'ministry', id: m.id });
  // ab 0.24.0: Event-Charaktere (Hirte) nur, solange ihr Event läuft (imTopf)
  for (const ma of GEWOEHNLICHE_CHARAKTERE) if (zustand.dauerhaft.mitarbeiter[ma.id] && imTopf(ma)) liste.push({ art: 'charakter', id: ma.id });
  return liste;
}

// Ab 0.16.0 (Lukas): Karten, die man noch nicht hat, aber wie gewohnt aus Truhen, Korb und Prestige ziehen kann –
// gewöhnliche Ministries ohne Start-Platz (start: false) und gewöhnliche Mitarbeiter. Die erste Karte schaltet sie frei.
function gesperrt(x) { return (x.seltenheit || 'gewoehnlich') === 'gewoehnlich'; }
export function nochZiehbareKarten(zustand) {
  const liste = [];
  for (const m of MINISTRIES) if (m.start === false && gesperrt(m) && ministryAn(m) && zustand.dauerhaft.karten[m.id]?.frei !== true) liste.push({ art: 'ministry', id: m.id });
  for (const ma of GEWOEHNLICHE_CHARAKTERE) if (gesperrt(ma) && !zustand.dauerhaft.mitarbeiter[ma.id] && imTopf(ma)) liste.push({ art: 'charakter', id: ma.id });
  return liste;
}

// n zufällige Karten (gleich wahrscheinlich). Karten auf dem höchsten Level kommen nur,
// wenn alle anderen auch schon oben sind (Vorschlag Claude), damit keine Karte ins Leere geht.
export function zufallsKarten(zustand, n, zufall = Math.random) {
  const alle = [...sammelbareKarten(zustand), ...nochZiehbareKarten(zustand)];
  const offen = alle.filter((k) => !kartenStand(zustand, k.art, k.id)?.hoechstes);
  const topf = offen.length ? offen : alle;
  const gezogen = [];
  for (let i = 0; i < n && topf.length; i++) gezogen.push(topf[Math.min(topf.length - 1, Math.floor(zufall() * topf.length))]);
  return gezogen;
}

// Ab 0.16.0: alle Karten einer Seltenheit – besondere Charaktere und seltene Ministries (Pfadfinder …)
export function karteDerStufe(stufe) { // ab 0.25.0 exportiert (Karten-Shop)
  return [
    ...BESONDERE.filter((b) => b.seltenheit === stufe && imTopf(b)).map((b) => ({ art: 'charakter', id: b.id })), // ab 0.24.0 Event-Charaktere nur im Event
    ...MINISTRIES.filter((m) => m.seltenheit === stufe && !m.nurRaetsel && ministryAn(m)).map((m) => ({ art: 'ministry', id: m.id })), // ab 1.12.0 ohne nurRaetsel
  ];
}

// ---------- Seltene Karten (ab 0.8.0-3) ----------
// Besondere Charaktere (z. B. Maria) kommen nicht aus den normalen Ziehungen, nur aus Truhen mit selteneChance.
function istBesonders(art, id) {
  return art === 'charakter' && BESONDERE.some((b) => b.id === id);
}

// Eine seltene Karte ziehen: noch nicht gefundene oder nicht auf dem höchsten Level. null = keine mehr sinnvoll.
// stufe (ab 0.15.0): Seltenheit der Karte ('selten', 'sehrSelten', ab 0.20.0 'ultraSelten').
export function selteneKarte(zustand, zufall = Math.random, stufe = 'selten') {
  const topf = karteDerStufe(stufe).filter((k) => !kartenStand(zustand, k.art, k.id)?.hoechstes);
  if (!topf.length) return null;
  return topf[Math.min(topf.length - 1, Math.floor(zufall() * topf.length))];
}

// Ab 0.32.0: eine zufällige epische Karte (alle epischen Charaktere gleich wahrscheinlich, ohne Karten auf dem höchsten
// Level, Event-Charaktere nur im Event – wie selteneKarte). Rückgabe: Charakter-id oder null (keine sinnvoll).
// Auch für andere Fähigkeiten gedacht (z. B. Paulus).
export function epischeKarte(zustand, zufall = Math.random) {
  const topf = karteDerStufe('episch').filter((k) => k.art === 'charakter' && !kartenStand(zustand, k.art, k.id)?.hoechstes);
  if (!topf.length) return null;
  return topf[Math.min(topf.length - 1, Math.floor(zufall() * topf.length))].id;
}

// Ab 0.53.0: eine zufällige legendäre Karte (wie epischeKarte). Rückgabe: Charakter-id oder null.
// nur (ab 1.0.0, Dreieinigkeit): Liste erlaubter ids (z. B. die noch fehlenden), sonst alle
export function legendaereKarte(zustand, zufall = Math.random, nur = null) {
  let topf = karteDerStufe('legendaer').filter((k) => k.art === 'charakter' && !kartenStand(zustand, k.art, k.id)?.hoechstes);
  if (Array.isArray(nur) && topf.some((k) => nur.includes(k.id))) topf = topf.filter((k) => nur.includes(k.id));
  if (!topf.length) return null;
  return topf[Math.min(topf.length - 1, Math.floor(zufall() * topf.length))].id;
}

// Ab 0.53.0 (Goldtruhe): epische Charaktere, von denen man eine übrige Karte abgeben kann (noch nicht fürs Level verbraucht).
// Rückgabe: [{ id, anzahl }]
export function epischeAbgebbar(zustand) {
  return karteDerStufe('episch').filter((k) => k.art === 'charakter')
    .map((k) => ({ id: k.id, anzahl: Math.floor(zustand.dauerhaft.mitarbeiter[k.id]?.anzahl || 0) }))
    .filter((k) => k.anzahl >= 1);
}

// Eine übrige epische Karte abgeben. Rückgabe: true, wenn es geklappt hat.
export function epischeAbgeben(zustand, id) {
  if (!epischeAbgebbar(zustand).some((k) => k.id === id)) return false;
  zustand.dauerhaft.mitarbeiter[id].anzahl -= 1;
  return true;
}

// n Karten für eine Truhe: jede Karte ist mit selteneChance eine seltene, sonst eine normale Zufallskarte.
// sehrSelteneChance (ab 0.15.0, Silbertruhe): zuerst wird auf „Sehr Selten“ gewürfelt, dann auf „Selten“.
// ultraSelteneChance (ab 0.20.0, neue Silbertruhe und Prestige): mit demselben Wurf vor „Sehr Selten“.
// epischeChance (ab 0.32.0, nur Silbertruhe im Shop): mit demselben Wurf ganz vorn, zufällig unter allen epischen Charakteren.
export function truhenKarten(zustand, n, selteneChance = 0, zufall = Math.random, sehrSelteneChance = 0, ultraSelteneChance = 0, epischeChance = 0) {
  const gezogen = [];
  for (let i = 0; i < n; i++) {
    let selten = null;
    if (sehrSelteneChance > 0 || ultraSelteneChance > 0 || epischeChance > 0) {
      const w = zufall() - epischeChance;
      if (w < 0) { const id = epischeKarte(zustand, zufall); selten = id ? { art: 'charakter', id } : null; }
      else if (w < ultraSelteneChance) selten = selteneKarte(zustand, zufall, 'ultraSelten');
      else if (w < ultraSelteneChance + sehrSelteneChance) selten = selteneKarte(zustand, zufall, 'sehrSelten');
      else if (w < ultraSelteneChance + sehrSelteneChance + selteneChance) selten = selteneKarte(zustand, zufall);
    } else if (selteneChance > 0 && zufall() < selteneChance) selten = selteneKarte(zustand, zufall);
    if (selten) gezogen.push(selten);
    else gezogen.push(...zufallsKarten(zustand, 1, zufall));
  }
  return gezogen;
}

// ---------- Gewöhnliche Karten aus allen (ab 0.10.0-4, Daniel) ----------
// Alle gewöhnlichen Karten im Spiel, auch solche, die man noch nicht hat (Entscheidung Lukas).
export function gewoehnlicheKarten() {
  const gewoehnlich = (x) => (x.seltenheit || 'gewoehnlich') === 'gewoehnlich';
  return [
    ...MINISTRIES.filter((m) => gewoehnlich(m) && ministryAn(m)).map((m) => ({ art: 'ministry', id: m.id })),
    ...GEWOEHNLICHE_CHARAKTERE.filter((ma) => imTopf(ma)).map((ma) => ({ art: 'charakter', id: ma.id })),
  ];
}

function hatKarte(zustand, k) {
  const e = eintrag(zustand, k.art, k.id);
  return !!e && (k.art !== 'ministry' || e.frei === true);
}

// n zufällige gewöhnliche Karten aus allen (gleich wahrscheinlich). Wie bei zufallsKarten kommen Karten
// auf dem höchsten Level nur, wenn alle anderen auch oben sind (Vorschlag Claude).
export function zufallsKartenAusAllen(zustand, n, zufall = Math.random) {
  const alle = gewoehnlicheKarten();
  const offen = alle.filter((k) => !hatKarte(zustand, k) || !kartenStand(zustand, k.art, k.id).hoechstes);
  const topf = offen.length ? offen : alle;
  const gezogen = [];
  for (let i = 0; i < n && topf.length; i++) gezogen.push(topf[Math.min(topf.length - 1, Math.floor(zufall() * topf.length))]);
  return gezogen;
}

// n zufällige seltene Karten aus allen (ab 0.15.0, Abraham): alle Karten der Seltenheit stufe, auch noch nicht
// freigeschaltete. Karten auf dem höchsten Level nur, wenn alle anderen auch oben sind.
export function selteneKartenAusAllen(zustand, n, zufall = Math.random, stufe = 'selten') {
  const alle = karteDerStufe(stufe);
  const offen = alle.filter((k) => !kartenStand(zustand, k.art, k.id)?.hoechstes);
  const topf = offen.length ? offen : alle;
  const gezogen = [];
  for (let i = 0; i < n && topf.length; i++) gezogen.push(topf[Math.min(topf.length - 1, Math.floor(zufall() * topf.length))]);
  return gezogen;
}

// Karten gutschreiben. Rückgabe zusammengefasst, in der Reihenfolge des ersten Auftauchens: [{ art, id, anzahl, neu }]
// Die erste Karte eines besonderen Charakters schaltet ihn frei (Lv. 1, neu: true), weitere zählen fürs Level.
// freischalten (ab 0.10.0-4, Daniel): auch gewöhnliche Karten, die man noch nicht hat, werden mit der ersten Karte freigeschaltet.
// Ohne freischalten gehen Karten noch nicht freigeschalteter Ministries ins Leere (vorher wurden sie still mitgezählt).
export function kartenGeben(zustand, karten, { freischalten = false } = {}) {
  const summe = new Map();
  for (const k of karten) {
    if (k.art === 'ministry' && MINISTRIES.find((m) => m.id === k.id)?.nurRaetsel) continue; // ab 1.12.0: nur über Rätsel
    let e = eintrag(zustand, k.art, k.id);
    let neu = false;
    // ab 0.16.0 schaltet jede Charakter-Karte frei (man startet nur mit einem Mitarbeiter)
    if (!e && k.art === 'charakter' && (istBesonders(k.art, k.id) || MITARBEITER.some((m) => m.id === k.id))) {
      e = zustand.dauerhaft.mitarbeiter[k.id] = { level: REGELN.mitarbeiterStartLevel, anzahl: 0 };
      neu = true;
      charakterNeuImLauf(zustand, k.id); // ab 0.38.0: ist in der Charakter-Auswahl noch Platz, spielt er gleich mit
    } else if (!e) continue;
    else if (k.art === 'ministry' && e.frei !== true) {
      // ab 0.16.0: Ministries ohne Start-Platz (start: false) werden mit ihrer ersten Karte immer freigeschaltet
      if (!freischalten && MINISTRIES.find((m) => m.id === k.id)?.start !== false) continue;
      e.frei = true;
      e.level = e.level || 1;
      e.anzahl = e.anzahl || 0;
      neu = true;
    } else e.anzahl = (e.anzahl || 0) + 1;
    const schluessel = `${k.art}:${k.id}`;
    if (!summe.has(schluessel)) summe.set(schluessel, { art: k.art, id: k.id, anzahl: 0 });
    const z = summe.get(schluessel);
    z.anzahl += 1;
    if (neu) z.neu = true; // nur bei neu freigeschalteten Karten gesetzt
  }
  return [...summe.values()];
}

// Summe der Karten in einer Zusammenfassung von kartenGeben
export function kartenSumme(liste) {
  return liste.reduce((s, k) => s + k.anzahl, 0);
}
