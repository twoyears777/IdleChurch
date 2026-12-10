// ADMIN – Logik: Formatieren, Prüfen, Umrechnen. Kein HTML, kein Netz (in tests/admin.test.mjs getestet).

const ZONE = 'Europe/Berlin';

export function zahl(n) {
  const x = Number(n);
  return Number.isFinite(x) ? x.toLocaleString('de-DE', { maximumFractionDigits: 2 }) : '–';
}

export function datum(iso) {
  const ms = Date.parse(iso);
  if (!Number.isFinite(ms)) return '–';
  return new Intl.DateTimeFormat('de-DE', { timeZone: ZONE, day: '2-digit', month: '2-digit', year: '2-digit', hour: '2-digit', minute: '2-digit' })
    .format(ms);
}

export function seit(iso, jetzt = Date.now()) {
  const ms = Date.parse(iso);
  if (!Number.isFinite(ms)) return '–';
  const min = Math.round((jetzt - ms) / 60000);
  if (min < 1) return 'gerade eben';
  if (min < 60) return `vor ${min} Min.`;
  const std = Math.round(min / 60);
  if (std < 48) return `vor ${std} Std.`;
  return `vor ${Math.round(std / 24)} Tagen`;
}

// Versatz von Europe/Berlin zu einem Zeitpunkt in Minuten (60 im Winter, 120 im Sommer)
function versatzMin(ms) {
  const teil = new Intl.DateTimeFormat('en-US', { timeZone: ZONE, timeZoneName: 'longOffset' }).formatToParts(ms)
    .find((p) => p.type === 'timeZoneName')?.value || 'GMT+01:00';
  const m = /GMT([+-])(\d{2}):?(\d{2})?/.exec(teil);
  return m ? (m[1] === '-' ? -1 : 1) * (Number(m[2]) * 60 + Number(m[3] || 0)) : 60;
}

// ISO → Wert für <input type="datetime-local"> in Berliner Zeit
export function zuEingabe(iso) {
  const ms = Date.parse(iso);
  if (!Number.isFinite(ms)) return '';
  return new Date(ms + versatzMin(ms) * 60000).toISOString().slice(0, 16);
}

// Wert aus <input type="datetime-local"> (Berliner Zeit) → ISO mit Versatz, z. B. 2026-12-11T18:00:00+01:00
export function vonEingabe(text) {
  if (!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(text || '')) return '';
  const alsUtc = Date.parse(text + ':00Z');
  let v = versatzMin(alsUtc - 60 * 60000);
  v = versatzMin(alsUtc - v * 60000);
  const z = Math.abs(v);
  return `${text}:00${v < 0 ? '-' : '+'}${String(Math.floor(z / 60)).padStart(2, '0')}:${String(z % 60).padStart(2, '0')}`;
}

// Kartenliste für Geschenke: Charaktere + Ministries (wie js/logik/geschenk.js sie annimmt)
export function kartenListe(charaktere, ministries) {
  return [
    ...charaktere.map((c) => ({ art: 'charakter', id: c.id, name: c.name || c.id, seltenheit: c.seltenheit || 'gewoehnlich' })),
    ...ministries.map((m) => ({ art: 'ministry', id: m.id, name: m.name || m.id, seltenheit: 'ministry' })),
  ].sort((a, b) => a.name.localeCompare(b.name, 'de'));
}

// Meldung prüfen wie der Server (Grenzen aus idlechurch_meldungen). Rückgabe: Fehlertext oder ''
export function meldungPruefen(m) {
  if (m.an !== 'alle' && !(Array.isArray(m.konten) && m.konten.length)) return 'Bitte Empfänger wählen.';
  if (!m.titel || m.titel.length > 80) return 'Titel: 1–80 Zeichen.';
  if (!m.text || m.text.length > 600) return 'Text: 1–600 Zeichen.';
  if ((m.knopf || '').length > 40) return 'Knopf: höchstens 40 Zeichen.';
  const segen = Number(m.segen || 0);
  if (!Number.isInteger(segen) || segen < 0 || segen > 100000) return 'Segen: ganze Zahl von 0 bis 100.000.';
  if ((m.karten || []).length > 20) return 'Höchstens 20 verschiedene Karten.';
  if ((m.karten || []).some((k) => !Number.isInteger(k.anzahl) || k.anzahl < 1 || k.anzahl > 100)) return 'Anzahl je Karte: 1–100.';
  if (m.bild && !/^assets\/meldungen\/[a-z0-9-]+\.(webp|png|jpg)$/.test(m.bild)) return 'Bild ungültig.';
  return '';
}

// Release-Meldung beim Freigeben eines Schalters (ab 0.83.0, Wunsch Lukas 10.12.2026): Titel und Text leer → keine Meldung (null),
// sonst eine schlichte Meldung an alle Konten (ohne Bild/Geschenk/Frage). Prüfen danach mit meldungPruefen.
export function freigabeMeldung(titel, text) {
  const t = String(titel ?? '').trim();
  const x = String(text ?? '').trim();
  if (!t && !x) return null;
  return { an: 'alle', konten: [], titel: t, text: x, knopf: '', bild: '', segen: 0, karten: [], booster: '', frage: false };
}

// Mehrere Schalter nacheinander freigeben (ab 0.85.0, Wunsch Lukas 10.12.2026). setzen(s) → Antwort des Servers ({ ok } oder { fehler }).
// Beim ersten Fehler ist Schluss: { an: [Namen, die jetzt an sind], fehler: { name, grund } | null, offen: [nicht mehr versucht] }.
// Eine abgelaufene Sitzung ('sitzung') wird weitergereicht, ein Netzfehler zählt als Fehler 'netz'.
export async function nacheinanderFreigeben(liste, setzen) {
  const an = [];
  for (let i = 0; i < liste.length; i++) {
    let r = null;
    let grund = '';
    try { r = await setzen(liste[i]); } catch (e) { if (e?.message === 'sitzung') throw e; grund = 'netz'; }
    if (!r?.ok) return { an, fehler: { name: liste[i].name, grund: grund || r?.fehler || 'unbekannt' }, offen: liste.slice(i + 1).map((s) => s.name) };
    an.push(liste[i].name);
  }
  return { an, fehler: null, offen: [] };
}

// Hat die Meldung ein Geschenk? (Segen, Karten, Booster)
export function geschenkText(m) {
  const teile = [];
  if (Number(m.segen) > 0) teile.push(`${zahl(m.segen)} Segen`);
  const karten = Array.isArray(m.karten) ? m.karten : [];
  const n = karten.reduce((s, k) => s + (Number(k.anzahl) || 0), 0);
  if (n) teile.push(`${n} ${n === 1 ? 'Karte' : 'Karten'}`);
  if (m.booster) teile.push(`Booster „${m.booster}“`);
  return teile.join(', ');
}

// Spielstand aus dem Textfeld prüfen (wie der Server: Objekt mit lauf + dauerhaft, höchstens 50.000 Bytes)
export function spielstandPruefen(text) {
  let stand;
  try { stand = JSON.parse(text); } catch (e) { return { fehler: 'Kein gültiges JSON: ' + e.message }; }
  if (!stand || typeof stand !== 'object' || Array.isArray(stand)) return { fehler: 'Spielstand muss ein Objekt sein.' };
  for (const teil of ['lauf', 'dauerhaft']) {
    if (!stand[teil] || typeof stand[teil] !== 'object' || Array.isArray(stand[teil])) return { fehler: `„${teil}“ fehlt.` };
  }
  if (new TextEncoder().encode(JSON.stringify(stand)).length > 50000) return { fehler: 'Spielstand zu groß (über 50.000 Bytes).' };
  return { stand };
}

// Schnell-Änderung: Segen/Prestige im Spielstand setzen (Kopie)
export function standMitWerten(stand, { segen, prestige }) {
  const neu = JSON.parse(JSON.stringify(stand));
  if (Number.isFinite(segen)) neu.dauerhaft.segen = Math.max(0, segen);
  if (Number.isInteger(prestige)) neu.dauerhaft.prestige = Math.max(0, prestige);
  return neu;
}

export const GRUND = {
  regelmaessig: 'regelmäßig (alle 6 h)',
  weniger_prestige: 'vor Stand mit weniger Prestige',
  weniger_karten: 'vor Stand mit weniger Karten',
  erzwungen: 'vor erzwungenem Hochladen',
  vor_zurueckholen: 'vor Zurückholen durch Spieler',
  vor_admin: 'vor Änderung im Admin-Panel',
};

export const STUFEN = [
  { id: 'an', text: 'An (alle)' },
  { id: 'tester', text: 'Nur Tester' }, // ab 0.87.0: plus Spezial-Tester mit Freigabe für diesen Schalter
  { id: 'aus', text: 'Aus' },
];

export const FEHLER = {
  falsch: 'Name oder Passwort falsch (oder kein Admin).',
  gesperrt: 'Zu viele Versuche – bitte später nochmal.',
  notbremse: 'Notbremse aktiv: Schalter „admin“ steht auf aus.',
  ungueltig: 'Ungültige Eingabe.',
  nicht_gefunden: 'Nicht gefunden.',
  gibt_es_schon: 'Diesen Namen gibt es schon.',
  schon_gesehen: 'Schon gesehen – kann nicht mehr zurückgezogen werden.',
  unbekannt: 'Unbekannte Aktion.',
  kein_spezial: 'Konto ist kein Spezial-Tester.',
};

// ab 0.87.0: Spezial-Tester je Schalter (aus der Liste idlechurch_admin_spezial 'liste') → Map name → [Kontonamen]
export function freigabenJeSchalter(spezial) {
  const m = new Map();
  for (const k of Array.isArray(spezial) ? spezial : []) {
    for (const n of k.freigaben || []) m.set(n, [...(m.get(n) || []), k.name]);
  }
  return m;
}
export const fehlerText = (f) => FEHLER[f] || `Fehler: ${f}`;

// Tagesbalken fürs Dashboard: fehlende Tage mit 0 auffüllen (letzte n Tage bis heute)
export function tageAuffuellen(liste, n = 14, heute = new Date()) {
  const nach = new Map((liste || []).map((t) => [t.tag, t]));
  const aus = [];
  for (let i = n - 1; i >= 0; i--) {
    const d = new Date(heute.getTime() - i * 86400000);
    const tag = new Intl.DateTimeFormat('sv-SE', { timeZone: ZONE }).format(d);
    aus.push({ tag, sitzungen: Number(nach.get(tag)?.sitzungen) || 0, minuten: Number(nach.get(tag)?.minuten) || 0 });
  }
  return aus;
}
