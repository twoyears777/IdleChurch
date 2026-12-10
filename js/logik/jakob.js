// LOGIK: Jakob – „Sieben Jahre für Rahel“ (ab 0.57.0, Wunsch Lukas, Idee Claude). Jakob dient x Stunden (Countdown wie bei
// David in js/logik/zeitsegen.js), dann wartet die Belohnung. Abwechselnd Lea (klein) und Rahel (groß);
// dauerhaft.jakobRahel = als Nächstes kommt Rahel. Werte in js/inhalte/mitarbeiter/jakob.js. Kein HTML, keine Texte, keine Farben.
import { charakterStufen } from './formeln.js'; // ab 0.86.0
import { BESONDERE } from '../inhalte/mitarbeiter/index.js';
import { aktivesLevel } from './charakterauswahl.js';
import { familienFaktor } from './familie.js';
import { zeitSegenBereit } from './zeitsegen.js';
import { truhenKarten, selteneKartenAusAllen, epischeKarte, kartenGeben } from './karten.js';
import { segenGutschreiben } from './schnapszahl.js';

const JAKOB = BESONDERE.find((c) => c.zeitDienst) || null;

// Die nächste Belohnung: { rahel, segen, karten, selteneKarten, epischChance }
export function jakobBelohnung(zustand, level, ma = JAKOB) {
  const d = ma.dienst;
  const rahel = zustand?.dauerhaft?.jakobRahel === true;
  const b = rahel ? d.rahel : d.lea;
  const f = familienFaktor(zustand, ma.id);
  const lvF = 1 + charakterStufen(level).wert * (d.segenProLevel || 0); // ab 0.86.0 Lv. 11–30 halbe Steigerung
  return {
    rahel,
    segen: Math.round(b.segen * lvF * f),
    karten: Math.round((b.karten || 0) * f),
    selteneKarten: Math.round((b.selteneKarten || 0) * f),
    epischChance: b.epischChance || 0,
  };
}

// Einsammeln. Rückgabe: { rahel, segen, karten: [{ art, id, anzahl, neu }] } oder null (nicht bereit).
export function jakobAbholen(zustand, ma, jetzt, zufall = Math.random) {
  if (!ma?.zeitDienst || !zeitSegenBereit(zustand, ma, jetzt)) return null;
  const b = jakobBelohnung(zustand, aktivesLevel(zustand, ma.id), ma);
  zustand.dauerhaft.zeitSegen[ma.id] = jetzt;
  zustand.dauerhaft.jakobRahel = !b.rahel;
  // gewöhnliche Karten wie bei Truhen/Mose (ohne Freischalten), seltene/epische wie bei Abraham (auch neue)
  const gewoehnlich = b.karten > 0 ? kartenGeben(zustand, truhenKarten(zustand, b.karten, 0, zufall)) : [];
  const gezogen = [];
  if (b.selteneKarten > 0) gezogen.push(...selteneKartenAusAllen(zustand, b.selteneKarten, zufall, 'selten'));
  if (b.epischChance > 0 && zufall() < b.epischChance) {
    const id = epischeKarte(zustand, zufall);
    if (id) gezogen.push({ art: 'charakter', id });
  }
  const segen = b.segen > 0 ? segenGutschreiben(zustand, b.segen) : 0;
  return { rahel: b.rahel, segen, karten: [...gewoehnlich, ...(gezogen.length ? kartenGeben(zustand, gezogen, { freischalten: true }) : [])] };
}
