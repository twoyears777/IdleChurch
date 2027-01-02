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
    ...ministries.map((m) => ({ art: 'ministry', id: m.id, name: m.name || m.id, seltenheit: 'ministry', schalter: m.schalter || '' })),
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
// Rückmeldung nach dem Verschicken (Fund 27.12.2026: „0 Konten“ sah aus wie ein Erfolg). r = Antwort des Servers { ok, verschickt, ohne_pack }.
// ohne_pack = so viele bekamen die Meldung ohne Booster-Pack, weil sie es schon haben. → { text, art: 'ok' | 'fehler' }
export function versandHinweis(r) {
  const n = Number(r?.verschickt) || 0;
  if (!n) return { text: 'Nicht verschickt: Die Meldung ging an 0 Konten.', art: 'fehler' };
  const ohne = Number(r.ohne_pack) || 0;
  const konten = (z) => (z === 1 ? '1 Konto' : `${z} Konten`);
  return { text: `Verschickt an ${konten(n)}${ohne ? `, davon ${ohne} ohne Pack (schon vorhanden)` : ''}`, art: 'ok' };
}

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

const FEHLER = {
  falsch: 'Name oder Passwort falsch (oder kein Admin).',
  gesperrt: 'Zu viele Versuche – bitte später nochmal.',
  notbremse: 'Notbremse aktiv: Schalter „admin“ steht auf aus.',
  ungueltig: 'Ungültige Eingabe.',
  nicht_gefunden: 'Nicht gefunden.',
  gibt_es_schon: 'Diesen Namen gibt es schon.',
  schon_gesehen: 'Schon gesehen – kann nicht mehr zurückgezogen werden.',
  unbekannt: 'Unbekannte Aktion.',
  kein_spezial: 'Konto ist kein Spezial-Tester.',
  schon_da: 'Ein Event mit dieser id gibt es schon.',
  vergangen: 'Die Uhrzeit ist schon vorbei.',
  schon_belohnt: 'Die 500 Segen sind schon verschickt.',
  schon_an: 'Der Schalter ist schon für alle an.',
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

// ---------- ab 0.92.0 (Wunsch Lukas 10.12.2026): Update-Meldung + Event-Kalender ----------

// Update-Meldung (großes Update-Fenster, immer an alle): nur Titel und Text. Rückgabe: Fehlertext oder ''
export function updateMeldungPruefen(m) {
  const t = String(m?.titel ?? '').trim();
  const x = String(m?.text ?? '').trim();
  if (!t || t.length > 80) return 'Titel: 1–80 Zeichen.';
  if (!x || x.length > 600) return 'Text: 1–600 Zeichen.';
  return '';
}

export const STUNDE = 3600000;
export const TAG = 24 * STUNDE;
const ZEITFELDER = ['start', 'ende', 'rangliste_ende', 'belohnung_bis', 'test_start', 'ankuendigung_ab'];
const ms = (iso) => { const x = Date.parse(iso); return Number.isFinite(x) ? x : null; };
const iso = (x) => vonEingabe(zuEingabe(new Date(x).toISOString())); // Berliner Zeit mit Versatz, minutengenau

// Zeiten fürs Speichern (idlechurch_admin 'event_zeiten'), leere optionale Felder als ''
export function zeitenDaten(e) {
  const d = { event: e.id };
  for (const f of ZEITFELDER) d[f] = e[f] ? iso(ms(e[f])) : '';
  return d;
}

// Ganzes Event um delta ms verschieben (alle Zeiten wandern mit)
export function eventVerschieben(e, delta) {
  const neu = { ...e };
  for (const f of ZEITFELDER) if (ms(e[f]) !== null) neu[f] = new Date(ms(e[f]) + delta).toISOString();
  return neu;
}

// Ende ziehen: Rangliste-Ende und Belohnung behalten ihren Abstand zum Ende; mindestens 1 Stunde Dauer
export function eventDauerAendern(e, neuesEnde) {
  const start = ms(e.start);
  const ende = Math.max(start + STUNDE, neuesEnde);
  const delta = ende - ms(e.ende);
  const neu = { ...e, ende: new Date(ende).toISOString() };
  for (const f of ['rangliste_ende', 'belohnung_bis']) if (ms(e[f]) !== null) neu[f] = new Date(Math.max(ms(e[f]) + delta, start + STUNDE)).toISOString();
  return neu;
}

// Darf im Kalender gezogen werden? 'ganz' (noch nicht gestartet), 'ende' (läuft: nur das Ende), '' (vorbei)
export function ziehbar(e, jetzt = Date.now()) {
  if (ms(e.start) > jetzt) return 'ganz';
  if (ms(e.ende) > jetzt) return 'ende';
  return '';
}

export const runden = (x, schritt = STUNDE) => Math.round(x / schritt) * schritt;

// Tag (Berliner Datum 'YYYY-MM-DD') + Uhrzeit der Vorlage → ISO
export function startAmTag(tag, vorlageStart) {
  const uhr = zuEingabe(vorlageStart).slice(11, 16) || '18:00';
  return vonEingabe(`${tag}T${uhr}`);
}
export const tagVon = (x) => zuEingabe(new Date(x).toISOString()).slice(0, 10);

// id fürs neue Event: Vorlage ohne Jahreszahl + Datum, z. B. rave-2027-03-05 (bei Doppelten -2, -3 …)
export function neueEventId(vorlageId, startIso, vorhanden = []) {
  const basis = vorlageId.replace(/-\d{4}$/, '');
  const id = `${basis}-${zuEingabe(startIso).slice(0, 10)}`;
  if (!vorhanden.includes(id)) return id;
  let n = 2;
  while (vorhanden.includes(`${id}-${n}`)) n++;
  return `${id}-${n}`;
}

// Neues Event aus einer Vorlage (Code-Event, camelCase-Zeiten): gleiche Dauer und Rangliste-Länge, Belohnung abholbar
// bis 7 Tage nach dem Ende (Vorschlag Claude), Belohnungen wie die Vorlage. → Daten für 'anlegen'
const BELOHNUNG_TAGE = 7;
export function eventAusVorlage(v, startIso, vorhanden = []) {
  const start = ms(startIso);
  const dauer = ms(v.ende) - ms(v.start);
  const rangliste = Math.min(dauer, ms(v.ranglisteEnde) - ms(v.start));
  return {
    event: neueEventId(v.id, startIso, vorhanden), vorlage: v.id,
    start: iso(start), ende: iso(start + dauer), rangliste_ende: iso(start + rangliste),
    belohnung_bis: iso(start + dauer + BELOHNUNG_TAGE * TAG),
    belohnungen: JSON.parse(JSON.stringify(v.belohnungen || [])),
  };
}

// Vorlagen = Events aus dem Code, die selbst keine Wiederholung sind
export const vorlagenVon = (events) => events.filter((e) => !e.vorlage);
// Farbe im Kalender nach der ursprünglichen Vorlage (weihnachten, rave, eisdisco, kritzel, block …)
export const familie = (e) => String(e.vorlage || e.id).split('-')[0];

// Zeitraum des Kalenders: 7 Tage zurück bis mindestens 8 Wochen voraus (und bis nach dem letzten Event)
export function kalenderBereich(events, jetzt = Date.now()) {
  const heute = ms(vonEingabe(`${tagVon(jetzt)}T00:00`));
  const ende = Math.max(heute + 56 * TAG, ...events.map((e) => (ms(e.belohnung_bis) || ms(e.ende) || 0) + 2 * TAG));
  const von = heute - 7 * TAG;
  return { von, bis: von + Math.ceil((ende - von) / TAG) * TAG };
}

// Spuren (Zeilen), damit sich Blöcke nicht überlappen (Start bis Belohnungs-Ende) → Map id → Spur
export function spurenVerteilen(events) {
  const spuren = [];
  const ergebnis = new Map();
  for (const e of [...events].sort((a, b) => ms(a.start) - ms(b.start))) {
    const a = ms(e.start);
    const b = ms(e.belohnung_bis) || ms(e.ende);
    let i = spuren.findIndex((frei) => frei <= a);
    if (i < 0) { i = spuren.length; spuren.push(0); }
    spuren[i] = b;
    ergebnis.set(e.id, i);
  }
  return ergebnis;
}

// ab 0.95.0 (Wunsch Lukas 11.12.2026): Schalter planen – „für alle an um …“. Eingabe = Wert aus <input type="datetime-local">
// (Berliner Zeit). Rückgabe { um: ISO } oder { fehler: Text }. Grenzen wie der Server (idlechurch_admin_schalter_plan).
export function planPruefen(eingabe, jetzt = Date.now()) {
  const um = vonEingabe(eingabe);
  if (!um) return { fehler: 'Bitte Datum und Uhrzeit wählen.' };
  const ms = Date.parse(um);
  if (ms <= jetzt) return { fehler: 'Die Uhrzeit ist schon vorbei.' };
  if (ms > jetzt + 90 * 24 * 3600000) return { fehler: 'Höchstens 90 Tage im Voraus.' };
  return { um };
}

// Kurztext für einen Plan, z. B. „Sa 12.12. 18:00“ (Berliner Zeit)
export function planZeit(iso) {
  const ms = Date.parse(iso);
  if (!Number.isFinite(ms)) return '–';
  const t = Object.fromEntries(new Intl.DateTimeFormat('de-DE', { timeZone: ZONE, weekday: 'short', day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' })
    .formatToParts(ms).map((p) => [p.type, p.value]));
  return `${t.weekday.replace('.', '')} ${t.day}.${t.month}. ${t.hour}:${t.minute}`;
}

// ab 1.0.0: „Charaktere & Ministries“ – Filter + Suche (Karten aus ansicht/kartei.js)
export function kartenFiltern(karten, { suche = '', seltenheit = '', art = '' } = {}) {
  const s = String(suche).trim().toLowerCase();
  return karten.filter((k) => (!seltenheit || k.seltenheit === seltenheit) && (!art || k.art === art)
    && (!s || [k.name, k.id, k.gehoertZu, k.faehigkeit, k.beschreibung].some((t) => String(t || '').toLowerCase().includes(s))));
}
export const NOTIZ_MAX = 5000;

// ---------- Versionsverlauf (Wunsch Lukas 17.12.2026: Übersicht zeigt, welche Version live ist, wie lange schon und die davor) ----------
// deployments = GitHub-Pages-Deployments, neueste zuerst [{ sha, created_at }]; versionJeSha = { sha: '1.7.0-2' } (version.json je Stand).
// Zusammengefasst nach Hauptversion X.Y.Z (Hotfix-Nummer -n zählt mit dazu); „seit“ = erstes Deployment mit dieser Version.
// unsicher = die älteste Version beginnt schon vor der geladenen Liste (dann „seit spätestens“). Rückgabe: neueste zuerst.
export function versionenVerlauf(deployments, versionJeSha, jetzt = Date.now(), anzahl = 3) {
  const liste = (Array.isArray(deployments) ? deployments : [])
    .map((d) => ({ sha: d?.sha, ms: Date.parse(d?.created_at), stand: versionJeSha?.[d?.sha] }))
    .filter((d) => typeof d.stand === 'string' && /^\d+\.\d+\.\d+/.test(d.stand) && Number.isFinite(d.ms))
    .sort((a, b) => a.ms - b.ms);
  const gruppen = [];
  for (const d of liste) {
    const haupt = d.stand.match(/^\d+\.\d+\.\d+/)[0];
    const letzte = gruppen.at(-1);
    if (letzte && letzte.version === haupt) { letzte.stand = d.stand; continue; }
    gruppen.push({ version: haupt, stand: d.stand, seitMs: d.ms });
  }
  return gruppen.map((g, i) => {
    const bisMs = gruppen[i + 1]?.seitMs ?? null;
    return { version: g.version, stand: g.stand, seit: new Date(g.seitMs).toISOString(), bis: bisMs ? new Date(bisMs).toISOString() : null,
      dauerMin: Math.max(0, Math.round(((bisMs ?? jetzt) - g.seitMs) / 60000)), live: !bisMs, unsicher: i === 0 };
  }).reverse().slice(0, anzahl);
}

// Dauer in Minuten → „20 Min.“, „2 Std. 10 Min.“, „3 Tage 4 Std.“
export function dauerText(min) {
  const m = Math.max(0, Math.round(Number(min) || 0));
  if (m < 60) return `${m} Min.`;
  const std = Math.floor(m / 60), rest = m % 60;
  if (std < 48) return rest ? `${std} Std. ${rest} Min.` : `${std} Std.`;
  const tage = Math.floor(std / 24), rStd = std % 24;
  return rStd ? `${tage} Tage ${rStd} Std.` : `${tage} Tage`;
}

// ab 1.9.0: Spielsitzungen fürs Spieler-Detail. Eine Sitzung gilt als „läuft“, solange die neue-Sitzung-Pause
// (15 Min., Server idlechurch_konto_von) noch nicht um ist. → { zeilen: [{ start, ende, dauerMin, geraet, laeuft }], summeMin }
export const SITZUNG_PAUSE_MIN = 15;
export function sitzungenAufbereiten(liste, jetzt = Date.now()) {
  const zeilen = (Array.isArray(liste) ? liste : []).map((s) => {
    const a = Date.parse(s?.start), e = Date.parse(s?.ende);
    if (!Number.isFinite(a) || !Number.isFinite(e)) return null;
    return { start: s.start, ende: s.ende, dauerMin: Math.max(0, (e - a) / 60000),
      geraet: Number.isInteger(s.geraet) ? String(s.geraet) : '–', laeuft: jetzt - e < SITZUNG_PAUSE_MIN * 60000 };
  }).filter(Boolean).sort((x, y) => Date.parse(y.ende) - Date.parse(x.ende));
  return { zeilen, summeMin: zeilen.reduce((n, z) => n + z.dauerMin, 0) };
}

// Ende einer Sitzung: nur Uhrzeit, wenn am selben Berliner Tag wie der Start, sonst Datum + Uhrzeit
export function bisText(start, ende) {
  const a = Date.parse(start), e = Date.parse(ende);
  if (!Number.isFinite(e)) return '–';
  const tag = (ms) => new Intl.DateTimeFormat('de-DE', { timeZone: ZONE, day: '2-digit', month: '2-digit', year: 'numeric' }).format(ms);
  if (Number.isFinite(a) && tag(a) === tag(e)) return new Intl.DateTimeFormat('de-DE', { timeZone: ZONE, hour: '2-digit', minute: '2-digit' }).format(e);
  return datum(ende);
}
