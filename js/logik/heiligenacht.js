// LOGIK: Weihnachtsaktion „Die Heilige Nacht“ (ab 1.24.0, Wunsch Lukas 24.12.2026). Werte: js/inhalte/heiligenacht.js.
// Spielstand: dauerhaft.heiligenacht = { geschenke: [ids], truhen, weise: [ids], ritt: { [weiser]: meiste Sterne }, begruesst } – bleibt bei Prestige, geht ins Konto.
// Kein HTML, keine Texte, keine Farben.
import { HEILIGENACHT } from '../inhalte/heiligenacht.js';
import { etappe, sterneAlle, wertung } from './sternritt.js';
import { schalterAn } from './schalter.js';
import { ertragGesamtProSekunde, spendenGutschreiben } from './spiel.js';
import { aktiveMinistries } from './plaetze.js';
import { segenGutschreiben } from './schnapszahl.js';

const H = HEILIGENACHT;
export const TRUHEN_ALLE = Math.max(...H.weise.map((w) => w.truhen));
export const FIGUREN_ALLE = H.geschenke.reduce((s, g) => s + g.figuren.length, 0) + H.weise.length;

const ab = Date.parse(H.geschenke[0].ab);
const bis = Date.parse(H.ende);
export const heiligenachtLaeuft = (jetzt = Date.now()) => schalterAn('heiligenacht') && jetzt >= ab && jetzt < bis;
export const heiligenachtRestMs = (jetzt = Date.now()) => Math.max(0, bis - jetzt);

const bekannt = (liste, erlaubt) => erlaubt.map((x) => x.id).filter((id) => Array.isArray(liste) && liste.includes(id));

// Spielstand prüfen (speicher.js → ergaenzen). Alte Stände: noch nichts ausgepackt.
export function heiligenachtErgaenzen(dauerhaft) {
  const h = dauerhaft.heiligenacht && typeof dauerhaft.heiligenacht === 'object' ? dauerhaft.heiligenacht : {};
  dauerhaft.heiligenacht = {
    geschenke: bekannt(h.geschenke, H.geschenke),
    truhen: Math.min(TRUHEN_ALLE, Math.max(0, Math.floor(Number(h.truhen) || 0))),
    weise: bekannt(h.weise, H.weise),
    ritt: Object.fromEntries(H.weise.filter((w) => Number.isFinite(h.ritt?.[w.id]) && h.ritt[w.id] >= 0)
      .map((w) => [w.id, Math.min(sterneAlle(w.id), Math.floor(h.ritt[w.id]))])),
    begruesst: h.begruesst === true,
  };
}

export function heiligenachtStand(zustand) {
  if (!zustand.dauerhaft.heiligenacht) heiligenachtErgaenzen(zustand.dauerhaft);
  return zustand.dauerhaft.heiligenacht;
}

// Geschenke mit Zustand: 'ausgepackt' | 'bereit' | 'zu' (tage = in so vielen Tagen, 1 = morgen)
export function geschenkeStand(zustand, jetzt = Date.now()) {
  const s = heiligenachtStand(zustand);
  return H.geschenke.map((g) => {
    const rest = Date.parse(g.ab) - jetzt;
    return { ...g, zustand: s.geschenke.includes(g.id) ? 'ausgepackt' : rest <= 0 ? 'bereit' : 'zu', tage: Math.max(0, Math.ceil(rest / 86400000)) };
  });
}

// Weise mit Zustand: 'da' (Etappe geschafft) | 'bereit' (Etappe offen) | 'unterwegs' (fehlen = so viele Quest-Truhen fehlen noch)
export function weiseStand(zustand) {
  const s = heiligenachtStand(zustand);
  return H.weise.map((w) => ({ ...w, fehlen: Math.max(0, w.truhen - s.truhen), wertung: wertung(w.id, s.ritt[w.id]), zustand: s.weise.includes(w.id) ? 'da' : s.truhen >= w.truhen ? 'bereit' : 'unterwegs' }));
}

// Figuren, die schon in der Krippe stehen (Namen der Ebenen)
export function figurenDa(zustand) {
  const s = heiligenachtStand(zustand);
  return [...H.geschenke.filter((g) => s.geschenke.includes(g.id)).flatMap((g) => g.figuren), ...s.weise];
}

export const krippeKomplett = (zustand) => figurenDa(zustand).length >= FIGUREN_ALLE;

// So viel wartet gerade (Zahl am Knopf)
export function heiligenachtOffen(zustand, jetzt = Date.now()) {
  if (!heiligenachtLaeuft(jetzt)) return 0;
  return geschenkeStand(zustand, jetzt).filter((g) => g.zustand === 'bereit').length + weiseStand(zustand).filter((w) => w.zustand === 'bereit').length;
}

// Quest-Truhe geöffnet. Rückgabe: id des Weisen, dessen Etappe damit gerade aufgeht, sonst null
export function truheDazu(zustand, jetzt = Date.now()) {
  if (!heiligenachtLaeuft(jetzt)) return null;
  const s = heiligenachtStand(zustand);
  if (s.truhen >= TRUHEN_ALLE) return null;
  s.truhen += 1;
  return H.weise.find((w) => w.truhen === s.truhen)?.id || null;
}

function abschluss(zustand) {
  if (!krippeKomplett(zustand)) return false;
  zustand.dauerhaft.eventBelohnungen = { ...(zustand.dauerhaft.eventBelohnungen || {}), [H.id]: true };
  return true;
}

function gutschreiben(zustand, { segen = 0, spendenMinuten = 0 }) {
  const ertrag = spendenMinuten > 0 ? ertragGesamtProSekunde(zustand, aktiveMinistries(zustand)) * spendenMinuten * 60 : 0;
  return {
    segen: segen > 0 ? segenGutschreiben(zustand, segen) : 0,
    spenden: ertrag > 0 ? spendenGutschreiben(zustand, ertrag) : 0,
  };
}

// Geschenk auspacken bzw. Weisen begrüßen (über rittGeschafft): nur wenn 'bereit' (jedes genau einmal).
// Rückgabe: { id, figuren, segen, spenden, komplett } oder null
export function geschenkAuspacken(zustand, id, jetzt = Date.now()) {
  if (!heiligenachtLaeuft(jetzt)) return null;
  const g = geschenkeStand(zustand, jetzt).find((x) => x.id === id);
  if (g?.zustand !== 'bereit') return null;
  heiligenachtStand(zustand).geschenke.push(id);
  return { id, figuren: g.figuren, ...gutschreiben(zustand, g), komplett: abschluss(zustand) };
}

function weisenBegruessen(zustand, id, jetzt = Date.now()) {
  if (!heiligenachtLaeuft(jetzt)) return null;
  const w = weiseStand(zustand).find((x) => x.id === id);
  if (w?.zustand !== 'bereit') return null;
  heiligenachtStand(zustand).weise.push(id);
  return { id, figuren: [id], ...gutschreiben(zustand, w), komplett: abschluss(zustand) };
}

// Etappe geschafft (Minispiel „Dem Stern nach“): Bestwert merken, beim ersten Mal kommt der Weise an.
// Rückgabe: { sterne, alle, wertung, neu (Weiser gerade angekommen), figuren, segen, spenden, komplett } oder null
export function rittGeschafft(zustand, lauf, jetzt = Date.now()) {
  if (!etappe(lauf?.id) || !lauf.geschafft) return null;
  const s = heiligenachtStand(zustand);
  const erstes = weisenBegruessen(zustand, lauf.id, jetzt);
  if (!erstes && !s.weise.includes(lauf.id)) return null;
  s.ritt[lauf.id] = Math.max(s.ritt[lauf.id] ?? 0, lauf.sterne);
  return { id: lauf.id, figuren: [], segen: 0, spenden: 0, komplett: false, ...erstes,
    neu: !!erstes, sterne: lauf.sterne, alle: lauf.alle, wertung: wertung(lauf.id, lauf.sterne) };
}

// Fenster einmal von selbst öffnen (Heiligabend-Überraschung), danach nur noch über den Knopf
export function begruessungFaellig(zustand, jetzt = Date.now()) {
  return heiligenachtLaeuft(jetzt) && !heiligenachtStand(zustand).begruesst && heiligenachtOffen(zustand, jetzt) > 0;
}
export function begruesst(zustand) { heiligenachtStand(zustand).begruesst = true; }
