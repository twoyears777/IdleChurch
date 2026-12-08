// ANSICHT: Texte eines Events (ab 0.66.0, Wunsch Lukas: Events wieder abspielen). Holt TEXTE.events.<id> – bei einem
// wiederholten Event die Texte der Vorlage (event.texteVon) – und setzt die Zeiten des Events in die Platzhalter ein:
// {startTag} „09.12.“, {startWochentag} „Mittwoch“, {startKurz} „Mi“, {startUhr} „18:00“, {endeTag}, {endeUhr},
// {ranglisteTag}, {ranglisteUhr}, {belohnungBisTag} (letzter Abholtag), {jahr}. Zeiten immer in deutscher Zeit.
import { TEXTE } from '../inhalte/texte.js';

const FORMAT = new Intl.DateTimeFormat('de-DE', { timeZone: 'Europe/Berlin', weekday: 'long', day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' });
function zeit(iso) {
  const t = Object.fromEntries(FORMAT.formatToParts(new Date(iso)).map((p) => [p.type, p.value]));
  return { tag: `${t.day}.${t.month}.`, uhr: `${t.hour}:${t.minute}`, wochentag: t.weekday, kurz: t.weekday.slice(0, 2), jahr: t.year };
}

export function eventWerte(event) {
  const s = zeit(event.start), e = zeit(event.ende), r = zeit(event.ranglisteEnde || event.ende);
  const b = event.belohnungBis ? zeit(new Date(new Date(event.belohnungBis).getTime() - 60000).toISOString()) : e;
  return { startTag: s.tag, startWochentag: s.wochentag, startKurz: s.kurz, startUhr: s.uhr, endeTag: e.tag, endeUhr: e.uhr,
    ranglisteTag: r.tag, ranglisteUhr: r.uhr, belohnungBisTag: b.tag, jahr: s.jahr };
}

function einsetzen(wert, w) {
  if (typeof wert === 'string') return wert.replace(/\{(\w+)\}/g, (ganz, k) => (k in w ? w[k] : ganz));
  if (Array.isArray(wert)) return wert.map((x) => einsetzen(x, w));
  if (wert && typeof wert === 'object') return Object.fromEntries(Object.entries(wert).map(([k, x]) => [k, einsetzen(x, w)]));
  return wert; // Funktionen und Zahlen bleiben
}

const CACHE = new Map();
export function eventTexte(event) {
  if (!event) return null;
  if (CACHE.has(event.id)) return CACHE.get(event.id);
  const roh = TEXTE.events[event.id] || TEXTE.events[event.texteVon];
  const fertig = roh && event.start ? einsetzen(roh, eventWerte(event)) : roh || null;
  CACHE.set(event.id, fertig);
  return fertig;
}
