// LOGIK: Umzug auf idlechurch.de (ab 1.9.0, Wunsch Lukas 17.12.2026). Reine Regeln ohne Netz, HTML oder Texte:
// welche Adresse, Code prüfen/anzeigen, Paket aus dem Gerätespeicher bauen und lesen, Link zur neuen Adresse, Gerät erkennen,
// welcher Bildschirm dran ist. Ablauf: js/umzug.js. Adressen/Regeln: js/inhalte/umzug.js.
import { UMZUG } from '../inhalte/umzug.js';

const obj = (w) => !!w && typeof w === 'object' && !Array.isArray(w);
const zahl = (w) => (Number.isFinite(Number(w)) ? Number(w) : 0);
const PRAEFIX = 'idlechurch_';
const PAKET_VERSION = 1;

// 'alt' | 'neu' | null (z. B. localhost, Tests)
export function hostArt(host, u = UMZUG) {
  const h = String(host || '').toLowerCase();
  if (u.alteHosts.includes(h)) return 'alt';
  if (u.neueHosts.includes(h)) return 'neu';
  return null;
}

// Eingabe säubern: nur Buchstaben/Ziffern, groß (Bindestrich und Leerzeichen beim Abtippen sind egal)
export function codeSauber(text) {
  return String(text ?? '').toUpperCase().replace(/[^A-Z0-9]/g, '');
}
export function codeGueltig(code, u = UMZUG) {
  const c = codeSauber(code);
  return c.length === u.codeLaenge && [...c].every((z) => u.codeZeichen.includes(z));
}
// 'ABCDEFGH' → 'ABCD-EFGH'
export function codeAnzeigen(code) {
  const c = codeSauber(code);
  return c.length === 8 ? `${c.slice(0, 4)}-${c.slice(4)}` : c;
}

function gehoertZu(key, liste) {
  return liste.some((p) => key === p || key.startsWith(p + '#'));
}

// eintraege: [[key, wert]] aus localStorage → JSON-Text { v, zeit, eintraege: { key: wert } } oder null (nichts zu tun)
export function paketBauen(eintraege, jetzt = Date.now(), u = UMZUG) {
  const alle = {};
  for (const [key, wert] of eintraege || []) {
    if (typeof key !== 'string' || typeof wert !== 'string' || !key.startsWith(PRAEFIX)) continue;
    if (gehoertZu(key, u.nichtMitnehmen)) continue;
    alle[key] = wert;
  }
  if (!Object.keys(alle).length) return null;
  let text = JSON.stringify({ v: PAKET_VERSION, zeit: jetzt, eintraege: alle });
  if (text.length > u.maxZeichen) {
    for (const key of Object.keys(alle)) if (gehoertZu(key, u.ohneWennZuGross)) delete alle[key];
    text = JSON.stringify({ v: PAKET_VERSION, zeit: jetzt, eintraege: alle });
  }
  return text.length > u.maxZeichen ? null : text;
}

// JSON-Text vom Server → { zeit, eintraege } | null
export function paketLesen(text) {
  let p;
  try { p = JSON.parse(String(text ?? '')); } catch { return null; }
  if (!obj(p) || p.v !== PAKET_VERSION || !obj(p.eintraege)) return null;
  const eintraege = {};
  for (const [key, wert] of Object.entries(p.eintraege)) {
    if (key.startsWith(PRAEFIX) && typeof wert === 'string') eintraege[key] = wert;
  }
  return Object.keys(eintraege).length ? { zeit: zahl(p.zeit), eintraege } : null;
}

// Eckdaten eines Stands aus Speicher-Einträgen ({ key: text }) → { da, prestige, zuletzt, konto }
export function standInfo(eintraege) {
  let d = null;
  try { d = JSON.parse(eintraege?.idlechurch_dauerhaft ?? 'null'); } catch { d = null; }
  let konto = null;
  try { konto = JSON.parse(eintraege?.idlechurch_konto ?? 'null'); } catch { konto = null; }
  return {
    da: obj(d),
    prestige: obj(d) ? Math.floor(zahl(d.prestige)) : 0,
    zuletzt: Math.floor(zahl(eintraege?.idlechurch_zuletzt)),
    konto: obj(konto) && typeof konto.benutzername === 'string' ? konto.benutzername : null,
  };
}

// Neue Seite: mitgebrachter Stand vs. Stand auf diesem Gerät → 'uebernehmen' | 'bestaetigen' | 'fragen' | 'gleich'
// 'bestaetigen': Das Paket bringt eine Konto-Anmeldung mit – nie ungefragt übernehmen, sonst könnte ein fremder Link
// jemanden unbemerkt in ein fremdes Konto setzen.
export function importEntscheiden(hier, mit) {
  if (!hier.da) return mit.konto ? 'bestaetigen' : 'uebernehmen';
  if (hier.prestige === mit.prestige && hier.zuletzt === mit.zuletzt) return 'gleich';
  return 'fragen';
}

// Link zur neuen Adresse mit Code; andere Parameter der alten Adresse (z. B. ?code= vom QR-Aushang, ?von=teilen) bleiben dran
// ausApp: Link kommt aus der alten Homebildschirm-App (ab 1.9.2) → ?aus=app, damit die neue Seite das Fenster erklärt
export function neuerLink(code, suche = '', u = UMZUG, ausApp = false) {
  const p = new URLSearchParams(String(suche || '').replace(/^\?/, ''));
  p.delete(u.parameter);
  p.delete(u.fensterParameter);
  if (code) p.set(u.parameter, codeSauber(code));
  if (ausApp) p.set(u.fensterParameter, 'app');
  const s = p.toString();
  return u.neueAdresse + (s ? '?' + s : '');
}

// Code aus der Adresse (?umzug=… oder #umzug=…) → gültiger Code | null
export function codeAusAdresse(suche = '', hash = '', u = UMZUG) {
  for (const teil of [suche, hash]) {
    const p = new URLSearchParams(String(teil || '').replace(/^[?#]/, ''));
    const c = p.get(u.parameter);
    if (c && codeGueltig(c, u)) return codeSauber(c);
  }
  return null;
}

// Gerät für die Anleitung „Zum Home-Bildschirm“ → 'ios-safari' | 'ios-anders' | 'android' | 'computer'
export function plattform(ua = '', beruehrpunkte = 0) {
  const s = String(ua);
  const ios = /iPhone|iPad|iPod/.test(s) || (/Macintosh/.test(s) && zahl(beruehrpunkte) > 1);
  if (ios) return /CriOS|FxiOS|EdgiOS|OPiOS|OPT\/|GSA\/|YaBrowser|DuckDuckGo|Instagram|FBAN|FBAV|Line\/|Snapchat|TikTok|WhatsApp/.test(s) ? 'ios-anders' : 'ios-safari';
  if (/Android/.test(s)) return 'android';
  return 'computer';
}

// Alte Adresse: was zeigen? merker = { code, abgeholt, angekommen, spaeterBis } | null; pflicht = Schalter 'umzugpflicht';
// hatStand = auf diesem Gerät gibt es einen Spielstand. ab 1.9.2: „umgezogen“ erst, wenn die neue App (bzw. der Computer)
// den Stand wirklich hat (angekommen) – nur abgeholt (z. B. im Fenster über der alten App) heißt „fast“.
// → 'umgezogen' | 'fast' | 'ankuendigung' | 'leer' | null (nichts, „Später“ läuft noch)
export function altBildschirm(merker, jetzt = Date.now(), pflicht = false, hatStand = true) {
  if (!pflicht && zahl(merker?.spaeterBis) > jetzt) return null;
  if (merker?.angekommen) return 'umgezogen';
  if (merker?.abgeholt) return 'fast';
  return hatStand ? 'ankuendigung' : 'leer';
}

// Ist ?aus=app in der Adresse? (Link aus der alten Homebildschirm-App, ab 1.9.2)
export function ausAppLink(suche = '', u = UMZUG) {
  return new URLSearchParams(String(suche || '').replace(/^\?/, '')).get(u.fensterParameter) === 'app';
}

// Dankeschön-Segen fürs Umziehen (ab 1.9.2): nur auf der neuen Adresse, nach einem Import, einmal pro Spielstand
// (Merker im Spielstand + im Umzugs-Merker, damit ein erneutes Einspielen nicht nochmal zahlt) → Segen | 0
export function dankFaellig(merker, dauerhaft, u = UMZUG) {
  if (!merker?.importiert || merker.neu || merker.dank || !obj(dauerhaft) || dauerhaft.umzugDank) return 0;
  return Math.max(0, Math.floor(zahl(u.dankSegen)));
}

// Neue Adresse nach dem Import: merker = { code, importiert, fertig } | null → 'geschafft' | 'installieren' | null
export function neuBildschirm(merker, homebildschirm) {
  if (!merker?.importiert || merker.fertig) return null;
  return homebildschirm ? 'geschafft' : 'installieren';
}

// Manifest der neuen Homebildschirm-App mit dem Code im Start-Link (iPhone: eigener Speicher, Code muss mitreisen)
export function manifestMitCode(manifest, code, u = UMZUG) {
  const basis = u.neueAdresse;
  const icons = (manifest?.icons || []).map((i) => ({ ...i, src: new URL(i.src, basis).href }));
  return { ...manifest, start_url: neuerLink(code, '', u), scope: basis, id: basis, icons };
}
