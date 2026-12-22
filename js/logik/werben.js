// LOGIK: Freunde einladen (ab 1.19.0, Wunsch Lukas 21.12.2026). Kein HTML, kein Netz, kein localStorage.
// Der Server (werkzeuge/sql/supabase-1.19.0-werben.sql) merkt sich, wer wen eingeladen hat, und lässt jede Belohnung
// nur einmal zu; hier wird nur geprüft, gerechnet und gutgeschrieben.
// Spielstand: dauerhaft.werben = { von, basis, karte } (nur beim Freund) –
//   von = Benutzername des Werbers, basis = Prestige beim Eintragen, karte = epische Karte schon bekommen
// Der Server bucht, bevor seine Antwort ankommt. Darum merkt sich das Spiel jeden Versuch vorher (und das Konto dazu):
//   werben.versuch = Karte angefragt, werbenEintragVersuch = { konto, basis }, werbenAbholVersuch = { konto, abgeholt }
// Kommt keine Antwort, wird die Belohnung später genau einmal nachgeholt.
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

const gleichesKonto = (a, b) => !!name(a) && name(a).toLowerCase() === name(b).toLowerCase();
// Hat der Server vielleicht doch gebucht? Keine Antwort: ja. Sitzung abgelaufen: sagt nichts über einen früheren Versuch.
const unklar = (antwort, versucht) => !antwort || antwort.fehler === 'offline' || (antwort.fehler === 'sitzung' && versucht);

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

// Werber: vor dem Abholen merken, wie viel laut Server schon abgeholt ist (stand muss frisch geladen sein)
const abgeholtSumme = (stand) => stand.freunde.reduce((s, f) => s + f.abgeholt, 0);
export function abholVersuchMerken(zustand, stand, konto) {
  zustand.dauerhaft.werbenAbholVersuch = { konto: name(konto), abgeholt: abgeholtSumme(stand) };
}
// Werber: Ist seit dem offenen Versuch mehr abgeholt, ging nur die Antwort verloren → gutschreiben. Rückgabe: Segen
export function abholNachholen(zustand, stand, konto) {
  const v = zustand.dauerhaft.werbenAbholVersuch;
  if (!v) return 0;
  if (!gleichesKonto(v.konto, konto)) { delete zustand.dauerhaft.werbenAbholVersuch; return 0; }
  const mehr = abgeholtSumme(stand) - v.abgeholt;
  return mehr > 0 ? abholenGutschreiben(zustand, mehr) : 0;
}

// Werber: abgeholte Prestiges gutschreiben (der Server hat sie schon als abgeholt gemerkt). Rückgabe: Segen
export function abholenGutschreiben(zustand, prestiges) {
  const segen = segenFuer(prestiges);
  delete zustand.dauerhaft.werbenAbholVersuch;
  zustand.dauerhaft.segen = (Number(zustand.dauerhaft.segen) || 0) + segen;
  return segen;
}

// Freund: vor dem Eintragen merken. Rückgabe: gab es schon einen Versuch dieses Kontos?
export function eintragVersuchMerken(zustand, konto) {
  const d = zustand.dauerhaft;
  const vorher = gleichesKonto(d.werbenEintragVersuch?.konto, konto);
  if (!vorher) d.werbenEintragVersuch = { konto: name(konto), basis: ganz(d.prestige, 1e9) };
  return vorher;
}
// Freund: Antwort ohne ok – der Versuch bleibt nur offen, wenn der Server ihn gebucht haben kann
export function eintragAbgelehnt(zustand, antwort, versucht) {
  if (!unklar(antwort, versucht) && !(antwort.fehler === 'schon' && versucht)) delete zustand.dauerhaft.werbenEintragVersuch;
}
// Freund: Steht nach einem offenen Versuch ein Werber beim Server, ging nur die Antwort verloren. Rückgabe: sein Name oder ''
export function eintragNachholen(zustand, stand, konto) {
  const d = zustand.dauerhaft, v = d.werbenEintragVersuch;
  if (!v) return '';
  if (stand.von && !d.werben && gleichesKonto(v.konto, konto)) return stand.von.name;
  if (d.werben || !stand.eintragen) delete d.werbenEintragVersuch; // erledigt, anderes Konto oder Frist vorbei
  return '';
}
export const werbenVersuchOffen = (zustand) => !!(zustand.dauerhaft.werbenEintragVersuch || zustand.dauerhaft.werbenAbholVersuch);

// Freund: Werber ist eingetragen (Server: ok) → Startbonus, merken. Rückgabe: Segen (0 = schon gemerkt)
export function eingetragen(zustand, werber) {
  const d = zustand.dauerhaft;
  const basis = d.werbenEintragVersuch?.basis ?? d.prestige; // Stand beim ersten Versuch, falls die Antwort verloren ging
  delete d.werbenEintragVersuch;
  if (d.werben) return 0;
  d.werben = { von: name(werber), basis: ganz(basis, 1e9), karte: false };
  d.segen = (Number(d.segen) || 0) + WERBEN.startbonus;
  return WERBEN.startbonus;
}

// Freund: ist die epische Karte fällig (genug Prestiges seit dem Eintragen, noch nicht bekommen)?
export function karteFaellig(zustand) {
  const w = zustand.dauerhaft.werben;
  return !!w && !w.karte && ganz(zustand.dauerhaft.prestige, 1e9) >= w.basis + WERBEN.prestiges;
}

// Freund: vor dem Anfragen der Karte merken. Rückgabe: gab es schon einen Versuch?
export function karteVersuchMerken(zustand) {
  const w = zustand.dauerhaft.werben;
  const vorher = w.versuch === true;
  w.versuch = true;
  return vorher;
}
// Freund: Antwort auf die Karte → 'geben' | 'markieren' (auf einem anderen Gerät bekommen) | 'nichts'
export function karteAntwort(zustand, antwort, versucht) {
  if (antwort?.ok) return 'geben';
  if (antwort?.schon) return versucht ? 'geben' : 'markieren';
  if (!unklar(antwort, versucht)) delete zustand.dauerhaft.werben.versuch;
  return 'nichts';
}

// Freund: Karte als erledigt merken
export function karteGemerkt(zustand) {
  const w = zustand.dauerhaft.werben;
  if (w) { w.karte = true; delete w.versuch; }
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
    dauerhaft.werben = { von: name(w.von), basis: ganz(w.basis, 1e9), karte: w.karte === true,
      ...(w.versuch === true && w.karte !== true ? { versuch: true } : {}) };
  } else delete dauerhaft.werben;
  for (const [feld, wert] of [['werbenEintragVersuch', 'basis'], ['werbenAbholVersuch', 'abgeholt']]) {
    const v = dauerhaft[feld];
    if (name(v?.konto)) dauerhaft[feld] = { konto: name(v.konto), [wert]: ganz(v[wert], 1e9) };
    else delete dauerhaft[feld];
  }
}
