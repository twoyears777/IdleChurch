// LOGIK: Segen nach Zeit (ab 0.9.0-6, König David) und Karten nach Zeit (ab 0.10.0-4, Daniel).
// Charaktere mit `zeitSegen` (js/inhalte/mitarbeiter/*.js) bringen alle x Minuten Segen,
// Charaktere mit `zeitKarten` alle x Minuten gewöhnliche Karten (zufällig aus allen, auch noch nicht freigeschaltete).
// Ist die Zeit um, wartet der Segen, bis er eingesammelt wird (er stapelt sich nicht), dann beginnt
// ein neuer Countdown. Die Zeit läuft in echter Zeit, also auch, wenn die App zu ist.
// Ist die Zeit um, wartet die Belohnung ebenso (Entscheidung Lukas für Daniel: wie bei David).
// dauerhaft.zeitSegen[id] = Zeitpunkt (ms), an dem der laufende Countdown begonnen hat (für beide Arten).
// Kein HTML, keine Texte, keine Farben.
import { BESONDERE } from '../inhalte/mitarbeiter/index.js';
import { kartenGeben, zufallsKartenAusAllen, selteneKartenAusAllen } from './karten.js';
import { spendenProSekunde, spendenGutschreiben } from './spiel.js';
import { abklingWirkung } from './pruefungen.js'; // ab 0.35.0
import { aktivesLevel } from './charakterauswahl.js'; // ab 0.38.0
import { segenGutschreiben } from './schnapszahl.js'; // ab 0.46.0: 67-Aufrundung
import { gabeGesperrt } from './kain.js'; // ab 0.57.0: Kain und Abel
import { familienFaktor } from './familie.js'; // ab 0.57.0: Abraham, Isaak, Jakob
import { brunnenAnzahl, brunnenVoll } from './isaak.js'; // ab 0.57.0

// Liste der Werte pro Level: zeitSegen (Segen) oder zeitKarten (Karten)
// Ab 0.18.0 auch zeitSpenden (Timotheus): Spenden für `hochrechnung` Minuten nach dem aktuellen Ertrag.
export function zeitListe(ma) {
  // ab 0.57.0 auch zeitBrunnen (Isaak, js/logik/isaak.js) und zeitDienst (Jakob, js/logik/jakob.js)
  const l = ma?.zeitSegen || ma?.zeitKarten || ma?.zeitSpenden || ma?.zeitBrunnen || ma?.zeitDienst;
  return Array.isArray(l) && l.length ? l : null;
}

// Alle Charaktere mit Belohnung nach Zeit (stehen im Charakter-Bereich): David, Daniel …
export const ZEIT_SEGEN_CHARAKTERE = BESONDERE.filter((c) => zeitListe(c));
export const ZEIT_KARTEN_CHARAKTERE = ZEIT_SEGEN_CHARAKTERE.filter((c) => c.zeitKarten);

// Werte eines Levels: { segen, sek } bzw. { karten, sek }. Level außerhalb der Liste: erstes bzw. letztes Level.
export function zeitSegenWert(ma, level) {
  const liste = zeitListe(ma);
  const e = liste[Math.min(Math.max((level || 1) - 1, 0), liste.length - 1)];
  if (ma.zeitSpenden) return { hochrechnung: e.hochrechnung, sek: e.minuten * 60 };
  if (ma.zeitBrunnen) return { max: e.max, prozent: e.prozent, sek: e.minuten * 60 }; // ab 0.57.0, Isaak
  if (ma.zeitDienst) return { sek: e.minuten * 60 }; // ab 0.57.0, Jakob
  return ma.zeitSegen ? { segen: e.segen, sek: e.minuten * 60 } : { karten: e.karten, sek: e.minuten * 60 };
}

function level(zustand, ma) {
  if (gabeGesperrt(zustand, ma)) return 0; // ab 0.57.0: Kain ohne Abel, Abel neben Kain
  return aktivesLevel(zustand, ma.id); // ab 0.38.0: nur, wenn im Durchlauf gewählt
}

// Countdown für freigeschaltete Charaktere starten, falls noch keiner läuft (z. B. gerade aus der Truhe).
// Wird in der Spielschleife aufgerufen. Rückgabe: true, wenn etwas gesetzt wurde.
export function zeitSegenPruefen(zustand, jetzt) {
  zustand.dauerhaft.zeitSegen = zustand.dauerhaft.zeitSegen || {};
  let geaendert = false;
  for (const ma of ZEIT_SEGEN_CHARAKTERE) {
    if (level(zustand, ma) > 0 && !(zustand.dauerhaft.zeitSegen[ma.id] > 0)) {
      zustand.dauerhaft.zeitSegen[ma.id] = jetzt;
      geaendert = true;
    }
  }
  return geaendert;
}

// Sekunden bis zum Segen (0 = bereit), null = Charakter noch nicht freigeschaltet (ab 0.57.0 auch: Gabe gesperrt
// (Kain/Abel) oder alle Brunnen des Durchlaufs gegraben (Isaak)).
// Steht die Uhr des Geräts zurück, wartet man höchstens einen ganzen Countdown.
export function zeitSegenRest(zustand, ma, jetzt) {
  const lv = level(zustand, ma);
  if (!lv) return null;
  // ab 0.35.0: Prüfung „Abklingzeiten verdoppelt“, Gabe des Jugendkreises
  if (ma.zeitBrunnen && brunnenVoll(zustand, ma)) return null;
  // ab 0.57.0: Familien-Bonus verkürzt Abrahams Wartezeit (zeitKarten; Daniel ist nicht in der Familie → Faktor 1),
  // ab 0.62.0 auch Aarons (zeitSegen; David, Gabriel, Kain, Abel → Faktor 1). Isaak/Jakob haben eigene Boni.
  const sek = zeitSegenWert(ma, lv).sek * abklingWirkung(zustand) / (ma.zeitKarten || ma.zeitSegen ? familienFaktor(zustand, ma.id) : 1);
  let start = zustand.dauerhaft.zeitSegen?.[ma.id] || jetzt;
  // ab 0.69.0 (Code-Check Claude): Start in der Zukunft (Uhr war vorgestellt, Stand von einem Gerät mit falscher Uhr) →
  // ab jetzt eine volle Wartezeit (wie der Karren seit 0.55.0); vorher hing der Countdown, bis die echte Zeit aufholte
  if (start > jetzt && Number.isFinite(jetzt)) start = zustand.dauerhaft.zeitSegen[ma.id] = jetzt;
  const rest = sek - (jetzt - start) / 1000;
  return Math.min(Math.max(rest, 0), sek);
}

export function zeitSegenBereit(zustand, ma, jetzt) {
  return zeitSegenRest(zustand, ma, jetzt) === 0;
}

// Einsammeln. Rückgabe: Anzahl Segen (0, wenn noch nicht bereit oder kein Segen-Charakter).
export function zeitSegenAbholen(zustand, ma, jetzt) {
  if (!ma.zeitSegen || !zeitSegenBereit(zustand, ma, jetzt)) return 0;
  const segen = segenGutschreiben(zustand, zeitSegenWert(ma, level(zustand, ma)).segen);
  zustand.dauerhaft.zeitSegen[ma.id] = jetzt;
  return segen;
}

// Karten einsammeln (ab 0.10.0-4, Daniel). Rückgabe wie kartenGeben: [{ art, id, anzahl, neu }],
// leer, wenn noch nicht bereit. Noch nicht freigeschaltete Karten werden mit der ersten Karte freigeschaltet.
export function zeitKartenAbholen(zustand, ma, jetzt, zufall = Math.random) {
  if (!ma.zeitKarten || !zeitSegenBereit(zustand, ma, jetzt)) return [];
  const { karten } = zeitSegenWert(ma, level(zustand, ma));
  zustand.dauerhaft.zeitSegen[ma.id] = jetzt;
  // ab 0.15.0: Abraham bringt seltene Karten (kartenSeltenheit), Daniel gewöhnliche
  const gezogen = ma.kartenSeltenheit ? selteneKartenAusAllen(zustand, karten, zufall, ma.kartenSeltenheit) : zufallsKartenAusAllen(zustand, karten, zufall);
  return kartenGeben(zustand, gezogen, { freischalten: true });
}

// Spenden nach Zeit (ab 0.18.0, Timotheus): so viel, wie alle automatisierten Ministries gerade pro Sekunde
// bringen, hochgerechnet auf `hochrechnung` Minuten. Der Betrag gilt im Moment des Abholens.
export function zeitSpendenBetrag(zustand, ma, ministries) {
  if (!ma.zeitSpenden) return 0;
  const lv = level(zustand, ma);
  if (!lv) return 0;
  const { hochrechnung } = zeitSegenWert(ma, lv);
  return spendenProSekunde(zustand, ministries).summe * hochrechnung * 60;
}

// Einsammeln. Rückgabe: Spenden (0, wenn noch nicht bereit). Auch ohne automatisierte Ministries beginnt
// danach ein neuer Countdown (dann gibt es eben 0 Spenden – Annahme Claude, damit nichts hängen bleibt).
export function zeitSpendenAbholen(zustand, ma, jetzt, ministries) {
  if (!ma.zeitSpenden || !zeitSegenBereit(zustand, ma, jetzt)) return 0;
  let betrag = zeitSpendenBetrag(zustand, ma, ministries);
  if (betrag > 0) betrag = spendenGutschreiben(zustand, betrag);
  zustand.dauerhaft.zeitSegen[ma.id] = jetzt;
  return betrag;
}

// Brunnen graben (ab 0.57.0, Isaak). Rückgabe: Anzahl Brunnen im Durchlauf danach (0, wenn noch nicht bereit).
export function brunnenGraben(zustand, ma, jetzt) {
  if (!ma.zeitBrunnen || !zeitSegenBereit(zustand, ma, jetzt)) return 0;
  zustand.lauf.brunnen = brunnenAnzahl(zustand) + 1;
  zustand.dauerhaft.zeitSegen[ma.id] = jetzt;
  return zustand.lauf.brunnen;
}
