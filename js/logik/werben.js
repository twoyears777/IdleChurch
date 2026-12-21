// LOGIK: Freunde einladen (ab 1.19.0, Wunsch Lukas 21.12.2026). Kein HTML, kein Netz, kein localStorage.
// Der Server (werkzeuge/sql/supabase-1.19.0-werben.sql) merkt sich, wer wen eingeladen hat, und lässt jede Belohnung
// nur einmal zu; hier wird nur geprüft, gerechnet und gutgeschrieben.
// Spielstand: dauerhaft.werben = { von, basis, karte } (nur beim Freund) –
//   von = Benutzername des Werbers, basis = Prestige beim Eintragen, karte = epische Karte schon bekommen
import { WERBEN } from '../inhalte/werben.js';
import { TEILEN } from '../inhalte/teilen.js';
import { NAME_MAX } from './konto.js';
import { teilenLink } from './teilen.js';
import { epischeKarte, kartenGeben } from './karten.js';

const ganz = (x, max) => Math.min(max, Math.max(0, Math.floor(Number(x) || 0)));
const name = (x) => (typeof x === 'string' ? x.trim().slice(0, NAME_MAX) : '');

// Name des Werbers aus dem Link (?freund=…); '' = keiner
export function werberAusSuche(suche) {
  try { return name(new URLSearchParams(suche || '').get(WERBEN.parameter)); } catch { return ''; }
}

// Adresse ohne den Werber (andere Parameter bleiben)
export function ohneWerber(suche) {
  const p = new URLSearchParams(suche || '');
  p.delete(WERBEN.parameter);
  const rest = p.toString();
  return rest ? '?' + rest : '';
}

// Persönlicher Link zum Verschicken (mit dem anonymen Teilen-Kennzeichen, damit die Zählung von 0.84.0 weiterläuft)
export function werbenLink(benutzername, basis = TEILEN.link) {
  const n = name(benutzername);
  const link = teilenLink(basis);
  return n ? `${link}&${encodeURIComponent(WERBEN.parameter)}=${encodeURIComponent(n)}` : link;
}

// Antwort von idlechurch_werben_stand prüfen → { freunde: [{ name, prestige, abgeholt }], von: { name, prestige, karte } | null, eintragen }
export function standPruefen(roh) {
  const r = roh && typeof roh === 'object' ? roh : {};
  const freunde = (Array.isArray(r.freunde) ? r.freunde : []).slice(0, WERBEN.freundeMax).map((f) => {
    const prestige = ganz(f?.prestige, WERBEN.prestiges);
    return { name: name(f?.name), prestige, abgeholt: Math.min(prestige, ganz(f?.abgeholt, WERBEN.prestiges)) };
  }).filter((f) => f.name);
  const v = r.von && typeof r.von === 'object' && name(r.von.name)
    ? { name: name(r.von.name), prestige: ganz(r.von.prestige, WERBEN.prestiges), karte: r.von.karte === true } : null;
  return { freunde, von: v, eintragen: !v && r.eintragen === true };
}

// Prestiges der Freunde, die der Werber noch abholen kann
export function offenePrestiges(stand) {
  return stand.freunde.reduce((s, f) => s + (f.prestige - f.abgeholt), 0);
}

export const segenFuer = (prestiges) => ganz(prestiges, WERBEN.prestiges * WERBEN.freundeMax) * WERBEN.segenJePrestige;
export const segenJeFreund = () => WERBEN.prestiges * WERBEN.segenJePrestige;

// Werber: abgeholte Prestiges gutschreiben (der Server hat sie schon als abgeholt gemerkt). Rückgabe: Segen
export function abholenGutschreiben(zustand, prestiges) {
  const segen = segenFuer(prestiges);
  zustand.dauerhaft.segen = (Number(zustand.dauerhaft.segen) || 0) + segen;
  return segen;
}

// Freund: Werber ist eingetragen (Server: ok) → Startbonus, merken. Rückgabe: Segen (0 = schon gemerkt)
export function eingetragen(zustand, werber) {
  const d = zustand.dauerhaft;
  if (d.werben) return 0;
  d.werben = { von: name(werber), basis: ganz(d.prestige, 1e9), karte: false };
  d.segen = (Number(d.segen) || 0) + WERBEN.startbonus;
  return WERBEN.startbonus;
}

// Freund: ist die epische Karte fällig (genug Prestiges seit dem Eintragen, noch nicht bekommen)?
export function karteFaellig(zustand) {
  const w = zustand.dauerhaft.werben;
  return !!w && !w.karte && ganz(zustand.dauerhaft.prestige, 1e9) >= w.basis + WERBEN.prestiges;
}

// Freund: Karte als erledigt merken (Server sagt ok oder schon)
export function karteGemerkt(zustand) {
  if (zustand.dauerhaft.werben) zustand.dauerhaft.werben.karte = true;
}

// Freund: eine zufällige epische Karte geben (Server: ok). Rückgabe: [{ art, id, anzahl, neu }] ([] = keine sinnvoll)
export function karteGeben(zustand, zufall = Math.random) {
  karteGemerkt(zustand);
  const id = epischeKarte(zustand, zufall);
  return id ? kartenGeben(zustand, [{ art: 'charakter', id }], { freischalten: true }) : [];
}

// Spielstand prüfen (speicher.js → ergaenzen). Alte Spielstände: nicht geworben.
export function werbenErgaenzen(dauerhaft) {
  const w = dauerhaft.werben;
  if (w && typeof w === 'object' && !Array.isArray(w) && name(w.von)) {
    dauerhaft.werben = { von: name(w.von), basis: ganz(w.basis, 1e9), karte: w.karte === true };
  } else delete dauerhaft.werben;
}
