// LOGIK: Übersicht „Dein Durchlauf“ (ab 0.97.0, Wunsch Spieler + Lukas: Tipp auf die Spenden oben zeigt Infos zum Durchlauf).
// Schlüsselt die Faktoren auf, die spiel.js ohnehin anwendet (Spenden, Tempo, Offline). Nichts wird neu erfunden:
// alle Zahlen kommen aus den vorhandenen Funktionen, hier wird nur zerlegt. Kein HTML, keine Texte, keine Farben.
import { REGELN } from '../inhalte/regeln.js';
import { aktiveMinistries } from './plaetze.js';
import { aktivePruefungen, aktiveGaben, spendenWirkung, gabeSpendenFaktor, geschwindigkeitWirkung, offlineWirkung } from './pruefungen.js';
import { gabenNeuAn } from './gabenneu.js';
import {
  alleFaktor, alleFaktorQuellen, alleGeschwindigkeitQuellen, offlineBonusQuellen, offlineAnteil, offlineMaxStunden,
  ertragSek, gesamtFaktor, geschwindigkeitGesamt, dauer, spendenProSekunde, prestigeFortschritt, prestigeSegen, prestigeKartenAnzahl,
} from './spiel.js';
import { platzFaktor } from './formeln.js';

const rund = (x) => Math.round(x * 100000) / 100000;

// ---------- Reiter „Durchlauf“ ----------
// jetztMs wird übergeben (kein Date.now() in der Logik). dauerSek = 0, wenn keine Startzeit gemessen wurde.
export function durchlaufInfo(zustand, jetztMs) {
  const start = zustand.dauerhaft.zeiten?.start || 0;
  const aktive = aktiveMinistries(zustand);
  return {
    prestiges: zustand.dauerhaft.prestige || 0,
    dauerSek: start > 0 && jetztMs >= start ? Math.floor((jetztMs - start) / 1000) : 0,
    spendenSek: spendenProSekunde(zustand, aktive).summe,
    fortschritt: prestigeFortschritt(zustand),
    segen: prestigeSegen(zustand),
    karten: prestigeKartenAnzahl(zustand), // ohne zufall: nur der sichere Teil, deterministisch
    pruefungen: aktivePruefungen(zustand).map((p) => ({ id: p.id, art: p.art, faktor: p.faktor, anzahl: p.anzahl })),
    gaben: aktiveGaben(zustand).map((g) => ({ ministry: g.id, art: g.gabe.art, staerke: g.staerke })),
  };
}

// ---------- Reiter „Boni“ ----------
// Spenden-Faktor für ALLE Ministries: besondere Charaktere (alleFaktor) × Prüfungen/Gaben (spendenWirkung).
export function spendenBoni(zustand) {
  return {
    charaktere: alleFaktorQuellen(zustand).filter((q) => Math.abs(q.faktor - 1) > 1e-9),
    pruefungen: aktivePruefungen(zustand).filter((p) => p.art === 'spenden' && p.faktor > 0).map((p) => ({ id: p.id, faktor: p.faktor })),
    // ab 1.32.0 alle Gaben, die Spenden geben (vorher fehlte die der Jüngerschaftsschule in der Liste, war aber in der Summe)
    gaben: aktiveGaben(zustand).map((g) => ({ ministry: g.id, faktor: gabeSpendenFaktor(zustand, g) })).filter((g) => g.faktor !== 1),
    gesamt: alleFaktor(zustand) * spendenWirkung(zustand),
  };
}

// Tempo-Faktor für ALLE Ministries: Charaktere mit alleGeschwindigkeit (inkl. Familien-Bonus) × Gaben × Prüfung „Dauer“ (geteilt).
export function tempoBoni(zustand) {
  return {
    charaktere: alleGeschwindigkeitQuellen(zustand).filter((q) => Math.abs(q.faktor - 1) > 1e-9),
    pruefungen: aktivePruefungen(zustand).filter((p) => p.art === 'dauer' && p.faktor > 0).map((p) => ({ id: p.id, faktor: rund(1 / p.faktor) })),
    gaben: aktiveGaben(zustand).filter((g) => g.gabe.art === 'geschwindigkeit' && g.staerke > 0).map((g) => ({ ministry: g.id, faktor: g.staerke })),
    gesamt: alleGeschwindigkeitQuellen(zustand).reduce((f, q) => f * q.faktor, 1) * geschwindigkeitWirkung(zustand),
  };
}

// Eine Zeile je Ministry im Lauf (gebaut). proSek = Spenden pro Sekunde (auch ohne AUTO berechnet), automatisch = zählt in „Zusammen“.
// spendenFaktor = gesamtFaktor (alles außer Platz), tempo = Grunddauer ÷ Dauer, dauerSek = Durchlauf-Dauer, platz = Platz-Bonus.
export function ministryBoni(zustand) {
  const aktive = aktiveMinistries(zustand);
  const { liste } = spendenProSekunde(zustand, aktive);
  const anteile = new Map(liste.map((e) => [e.ministry.id, e.anteil]));
  const zeilen = [];
  for (const m of aktive) {
    const l = zustand.lauf.ministries[m.id];
    if (!l || l.stufe <= 0) continue;
    zeilen.push({
      ministry: m, stufe: l.stufe, automatisch: !!l.automatisch,
      proSek: ertragSek(zustand, m, l.stufe), anteil: anteile.get(m.id) || 0,
      spendenFaktor: gesamtFaktor(zustand, m, l.stufe), tempo: geschwindigkeitGesamt(zustand, m),
      dauerSek: dauer(zustand, m), platz: platzFaktor(m.nr),
    });
  }
  zeilen.sort((a, b) => b.proSek - a.proSek);
  return zeilen;
}

// ---------- Reiter „Offline“ ----------
// Aufschlüsselung des Offline-Anteils und der Höchstzeit, jeweils mit Hirte (jetzt) und ohne Hirte.
// anteil = offlineAnteil (mit Deckel), grund × hirte × gaben = ungedeckelt. Die Gaben (offlineWirkung) enthalten Prüfung „Offline halbiert“.
export function offlineInfo(zustand) {
  const hirte = offlineBonusQuellen(zustand);
  const hirteFaktor = hirte.reduce((f, q) => f * q.faktor, 1);
  const grund = REGELN.offlineAnteil ?? 1;
  const gaben = offlineWirkung(zustand);
  const deckel = gabenNeuAn() ? REGELN.offlineAnteilMaxGabenNeu : 1;
  const stundenGrund = REGELN.offlineMaxStunden;
  const stunden = offlineMaxStunden(zustand);
  // ab 1.32.0: Stunden aus Gaben (Livestream) einzeln, der Rest gehört dem Hirten
  const stundenGaben = aktiveGaben(zustand).filter((g) => g.gabe.art === 'offlineStunden').map((g) => ({ ministry: g.id, stunden: g.staerke }));
  const stundenOhneHirte = stundenGrund + stundenGaben.reduce((s, g) => s + g.stunden, 0);
  const rund2 = (x) => Math.round(x * 100) / 100;
  return {
    anteil: offlineAnteil(zustand),
    ohneDeckel: grund * hirteFaktor * gaben,
    ohneHirte: Math.min(deckel, grund * gaben),
    grund, hirte, hirteFaktor, gaben, deckel,
    gedeckelt: grund * hirteFaktor * gaben > deckel,
    pruefungen: aktivePruefungen(zustand).filter((p) => p.art === 'offline' && p.faktor > 0).map((p) => ({ id: p.id, faktor: p.faktor })),
    gabenListe: aktiveGaben(zustand).filter((g) => g.gabe.art === 'offline' && g.staerke > 0).map((g) => ({ ministry: g.id, faktor: g.staerke })),
    stunden, stundenGrund, stundenGaben, stundenHirte: rund2(stunden - stundenOhneHirte), stundenOhneHirte: rund2(stundenOhneHirte),
  };
}
