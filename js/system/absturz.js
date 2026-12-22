// ARCHITEKTUR: Absturz-Melder (ab 1.17.0, Performance-/Stabilitäts-Update, Go Lukas „9 ja unbedingt“).
// Regeln: js/logik/absturz.js. Meldet anonym (ohne Konto/Geräte-ID) per RPC idlechurch_fehler_melden
// (werkzeuge/sql/supabase-1.17.0-fehler.sql), nur wenn „Nutzungsdaten“ an sind. Auswertung: Admin-Panel, Reiter „Fehler“.
//  - absturz: Lebenszeichen (localStorage idlechurch_lebt) vom letzten Mal stand noch auf „sichtbar“ → hart beendet
//  - fehler:  window error / unhandledrejection (nur eigene Dateien) + Fehler, die main.js beim Zeichnen abfängt
//  - haenger: der Takt kam bei sichtbarer App ≥ 8 s zu spät (Hauptthread blockiert)
// Ungesendetes bleibt im Puffer (localStorage idlechurch_fehlerpuffer, max. 10) und geht beim nächsten Start raus.

import {
  verlaufMerken, verlaufText, lebtAuswerten, lastInfo, fehlerEintrag, fehlerSchluessel, pufferRein, rpcDaten, haengerMs,
  PRO_SITZUNG_MAX,
} from '../logik/absturz.js';
import { rufen } from './rangliste.js';
import { geraetInfo } from './geraet.js';
import { schalterAn } from '../logik/schalter.js'; // ab 1.20.3: aktive Diagnose-Schalter stehen im Last-Hinweis (vorübergehend)

const LEBT = 'idlechurch_lebt';
const PUFFER = 'idlechurch_fehlerpuffer';
const TAKT_MS = 2000;

const INFO_ABSTAND_MS = 1900; // knapp unter dem 2-s-Takt, damit jeder Takt neu misst
function lesen(schluessel, ersatz) {
  try { const t = localStorage.getItem(schluessel); return t ? JSON.parse(t) : ersatz; } catch { return ersatz; }
}
function schreiben(schluessel, wert) {
  try { localStorage.setItem(schluessel, JSON.stringify(wert)); } catch { /* voll/privat: egal */ }
}

// Last-Hinweis im Bericht (ab 1.17.1): Elemente, Bilder + geschätzt entpackt; JS-Speicher kennt nur Chromium
function info() {
  try {
    const m = globalThis.performance?.memory;
    let bildPixel = 0;
    const bilder = document.images;
    const gezaehlt = new Set(); // ab 1.17.3: dieselbe Datei wird nur einmal entpackt (z. B. das Spenden-Symbol hängt 39× in der Welt)
    for (let i = 0; i < bilder.length; i++) {
      const q = bilder[i].currentSrc || bilder[i].src;
      if (gezaehlt.has(q)) continue;
      gezaehlt.add(q);
      bildPixel += (bilder[i].naturalWidth || 0) * (bilder[i].naturalHeight || 0);
    }
    return lastInfo({ knoten: document.getElementsByTagName('*').length, bilder: bilder.length, bildPixel,
      jsMb: m?.usedJSHeapSize ? Math.round(m.usedJSHeapSize / 1048576) : 0 });
  } catch { return ''; }
}

// ab 1.20.4 (Diagnose iPhone-Abstürze, Go Lukas 21.12.2026 – vorübergehend): Zustand des Offline-Speichers der App als kurzer Text.
// Hintergrund: im Safari-Tab und in einer frisch angelegten Homebildschirm-App kein Absturz, in der alten ständig.
// Nur Zahlen (Anzahl Speicher/Dateien, belegter Platz), nichts Persönliches. Jeder Teil einzeln abgesichert.
// → z. B. „SW ja · Cache 2 (inhalt 1154, meta 6) · 48/2048 MB · LS 310 KB“; melden(text) wird auch mit Zwischenständen gerufen.
async function speicherInfo(melden) {
  const teile = [];
  const raus = () => melden(teile.join(' · '));
  // ab 1.20.7: mit welchem Startlink läuft die App? (Umzugs-App startet mit ?umzug=CODE, js/umzug.js nimmt ihn heraus)
  try { teile.push(`Start ${document.documentElement.dataset.startlink || 'normal'}${location.search ? '+Zusatz' : ''}`); } catch { /* egal */ }
  try {
    const sw = navigator.serviceWorker;
    let t = `SW ${sw?.controller ? 'ja' : 'nein'}`;
    const reg = sw ? await sw.getRegistration() : null;
    if (reg?.installing) t += '+lädt';
    if (reg?.waiting) t += '+wartet';
    teile.push(t);
  } catch { teile.push('SW ?'); }
  raus();
  try {
    let kb = 0;
    for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); kb += k.length + (localStorage.getItem(k) || '').length; }
    teile.push(`LS ${Math.round(kb / 1024)} KB (${localStorage.length})`);
  } catch { teile.push('LS ?'); }
  try {
    const e = await navigator.storage?.estimate?.();
    if (e) teile.push(`${Math.round((e.usage || 0) / 1048576)}/${Math.round((e.quota || 0) / 1048576)} MB`);
  } catch { teile.push('Platz ?'); }
  raus();
  try {
    teile.push('Cache misst');
    raus();
    const namen = await caches.keys();
    const zahlen = [];
    let alt = 0; let altDateien = 0;
    for (const n of namen) {
      const eintraege = await (await caches.open(n)).keys();
      const anzahl = eintraege.length;
      // ab 1.21.0 (Diagnose, vorübergehend): Aufteilung des Inhalts-Speichers – p = geprüft (unter Prüfsumme), v = ungeprüft
      // je Version (aus dem Netz nachgeladen). Anlass: auf einem iPhone wächst „inhalt“ auf > 4000 statt ≈ 1150 Einträge.
      if (n === 'idlechurch-inhalt') {
        let p = 0; const versionen = new Map();
        for (const k of eintraege) {
          const ort = k.url.slice(k.url.lastIndexOf('?') + 1);
          if (ort.startsWith('p=')) p++; else versionen.set(ort, (versionen.get(ort) || 0) + 1);
        }
        const v = [...versionen].map(([ort, zahl]) => `${ort.replace(/^v=/, '')}: ${zahl}`).slice(-4).join(', ');
        zahlen.push(`inhalt ${anzahl} (p ${p}${versionen.size ? `, v ${versionen.size}× – ${v}` : ''})`);
      }
      else if (n === 'idlechurch-meta') zahlen.push(`meta ${anzahl}`);
      else { alt++; altDateien += anzahl; }
    }
    if (alt) zahlen.push(`sonst ${alt}×, ${altDateien} Dateien`);
    teile[teile.length - 1] = `Cache ${namen.length} (${zahlen.join(', ')})`;
  } catch { teile[teile.length - 1] = 'Cache ?'; }
  raus();
}

// ab 1.20.6 (Diagnose, vorübergehend, Schalter 'diagbericht'): was liegt lokal in dieser App? Namen und Größen aller
// localStorage-Einträge; den Wert nur bei kleinen Einstellungen ohne Personenbezug (WERTE_ZEIGEN). Kein Spielstand, kein Konto.
const WERTE_ZEIGEN = ['klang', 'gespraech_an', 'ansicht', 'laden', 'modus', 'tester', 'kaputt', 'neuigkeiten_gesehen', 'rettung_gesehen'];
function lokalBericht() {
  const zeilen = [];
  try {
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i);
      const w = localStorage.getItem(k) || '';
      const kurz = k.replace(/^idlechurch_/, '');
      zeilen.push(WERTE_ZEIGEN.includes(kurz) && w.length <= 80 ? `${kurz}=${w}` : `${kurz}:${w.length}`);
    }
  } catch { zeilen.push('?'); }
  return zeilen.sort().join(' | ');
}

// aktionen = Aktionen aus main.js (werden für den Verlauf eingepackt), version = () => Version,
// ansicht = () => offenes Fenster, darf = () => Nutzungsdaten an?
export function absturzEinrichten({ aktionen, version, ansicht, darf }) {
  const start = Date.now();
  const verlauf = [];
  const gesehen = new Map();
  let gemeldet = 0;
  let puffer = lesen(PUFFER, []);
  if (!Array.isArray(puffer)) puffer = [];
  let sendet = false;

  // ab 1.17.1: Version erst beim Senden einsetzen – direkt nach dem Start ist sie oft noch unbekannt (sonst „0.0.0“)
  const ver = () => version() || '';
  const ans = () => { try { return ansicht() || 'welt'; } catch { return ''; } };

  // 1) Absturz vom letzten Mal?
  const alt = lesen(LEBT, null);
  const absturz = lebtAuswerten(alt, Date.now());
  if (absturz) puffer = pufferRein(puffer, { ...absturz, version: absturz.version || ver(), geraet: geraetInfo() });
  schreiben(PUFFER, puffer);

  // 2) Lebenszeichen
  // ab 1.18.0 (Stabilität/Performance): Der Last-Hinweis (geht durch alle Bilder und zählt alle Elemente) wird höchstens alle
  // 2 s neu ermittelt – vorher bei jeder Aktion, beim Halten von „Kaufen“ also bis zu 20× je Sekunde. Der Takt (2 s) hält ihn frisch.
  let speicherText = '';
  setTimeout(() => { speicherInfo((t) => { speicherText = t; }).catch(() => {}); }, 2000);
  let infoZeit = 0;
  let infoText = '';
  function infoGemerkt() {
    const jetzt = Date.now();
    if (jetzt - infoZeit >= INFO_ABSTAND_MS || jetzt < infoZeit) { infoZeit = jetzt; infoText = info(); }
    // ab 1.20.3 (vorübergehend): aktive Diagnose-Schalter voranstellen, damit das Protokoll zeigt, womit getestet wurde
    const diag = ['diagstill', 'diagstarr', 'diagbilder'].filter((n) => schalterAn(n)).join('+');
    // ab 1.20.4 (vorübergehend): Zustand des Offline-Speichers anhängen (speicherInfo, einmal 2 s nach dem Start gemessen)
    return [diag, infoText, speicherText].filter(Boolean).join(' · ');
  }
  // ab 1.20.0: Fokus mitschreiben – im App-Umschalter ist die App noch „sichtbar“, hat aber keinen Fokus mehr.
  // Wird sie dort weggewischt, kommt oft kein „versteckt“ mehr → sähe sonst wie ein Absturz aus.
  function fokus() { try { return document.hasFocus(); } catch { return true; } }
  function lebt(sichtbar) {
    schreiben(LEBT, { version: ver(), start, zuletzt: Date.now(), sichtbar, fokus: fokus(), ansicht: ans(), verlauf: verlaufText(verlauf), info: infoGemerkt() });
  }
  // ab 1.17.1: nach jeder Aktion gleich (gebündelt) schreiben, nicht erst im 2-s-Takt – sonst fehlt im Bericht die letzte Aktion
  let gleichUhr = 0;
  function lebtGleich() {
    if (gleichUhr || document.hidden) return;
    gleichUhr = setTimeout(() => { gleichUhr = 0; if (!document.hidden) lebt(true); }, 50);
  }

  async function senden(schliessen) {
    if (sendet || !puffer.length) return;
    if (!darf()) { puffer = []; schreiben(PUFFER, puffer); return; } // Nutzungsdaten aus → nichts aufheben
    sendet = true;
    try {
      for (const e of puffer.slice()) {
        try { await rufen('idlechurch_fehler_melden', rpcDaten({ ...e, version: e.version || ver() || '0.0.0' }), { keepalive: schliessen }); } catch (f) {
          if (!(f?.status >= 400 && f.status < 500 && f.status !== 429)) break; // Netz/Server: später
        }
        puffer = puffer.filter((p) => p !== e);
        schreiben(PUFFER, puffer);
      }
    } catch { /* nie stören */ } finally { sendet = false; }
  }

  let sendenUhr = 0;
  function aufnehmen(e) {
    if (!e || !darf()) return;
    const s = fehlerSchluessel(e);
    if (gesehen.has(s)) { gesehen.set(s, gesehen.get(s) + 1); return; }
    if (e.art === 'fehler' && ++gemeldet > PRO_SITZUNG_MAX) return;
    gesehen.set(s, 1);
    puffer = pufferRein(puffer, { ...e, version: ver(), geraet: geraetInfo(), ansicht: ans(), verlauf: verlaufText(verlauf), laufzeit_sek: Math.round((Date.now() - start) / 1000) });
    schreiben(PUFFER, puffer);
    clearTimeout(sendenUhr);
    sendenUhr = setTimeout(() => senden(false), 3000); // mehrere Fehler kurz hintereinander gesammelt senden
  }

  // Laufzeitfehler
  const herkunft = location.origin;
  window.addEventListener('error', (ev) => {
    try { aufnehmen(fehlerEintrag(ev.error || ev.message, { quelle: ev.filename || '', herkunft })); } catch { /* nie stören */ }
  });
  window.addEventListener('unhandledrejection', (ev) => {
    try {
      const g = ev.reason;
      if (g?.name === 'AbortError') return; // abgebrochene Netzanfragen (Zeitlimit) sind kein Fehler
      aufnehmen(fehlerEintrag(g instanceof Error ? g : `Promise: ${String(g).slice(0, 300)}`, { herkunft }));
    } catch { /* nie stören */ }
  });

  // Verlauf der letzten Aktionen
  for (const [name, fn] of Object.entries(aktionen)) {
    if (typeof fn !== 'function' || /(Sichtbar|An)$/.test(name)) continue; // reine Abfragen (laufen dauernd) nicht
    const abfrage = /Faellig$/.test(name); // laufen im Takt mit, kein Grund zum Sofort-Schreiben
    aktionen[name] = (...a) => { verlaufMerken(verlauf, name); if (!abfrage) lebtGleich(); return fn(...a); };
  }

  // Takt: Lebenszeichen + Hänger-Erkennung (nur sichtbar; nach Hintergrund neu ansetzen)
  let soll = 0;
  let uhr = 0;
  let haengerGemeldet = false;
  function takt() {
    const jetzt = Date.now();
    const h = soll ? haengerMs(soll, jetzt) : 0;
    if (h && !haengerGemeldet && !document.hidden) {
      haengerGemeldet = true;
      aufnehmen({ art: 'haenger', meldung: `${Math.round(h / 100) / 10} s blockiert` });
    }
    lebt(true);
    soll = jetzt + TAKT_MS;
  }
  function an() { if (!uhr) { soll = 0; takt(); uhr = setInterval(takt, TAKT_MS); } }
  function aus() { clearInterval(uhr); uhr = 0; soll = 0; lebt(false); }

  document.addEventListener('visibilitychange', () => {
    if (document.hidden) { aus(); senden(true); } else an();
  });
  window.addEventListener('pagehide', () => { aus(); senden(true); });
  window.addEventListener('pageshow', () => { if (!document.hidden) an(); });
  // ab 1.20.0: Fokuswechsel sofort festhalten (nicht erst im 2-s-Takt)
  window.addEventListener('blur', () => { if (!document.hidden) lebt(true); });
  window.addEventListener('focus', () => { if (!document.hidden) lebt(true); });
  if (!document.hidden) an(); else lebt(false);
  // ab 1.20.6 (vorübergehend): mit Schalter 'diagbericht' meldet die App 6 s nach dem Start einmal ihren lokalen Zustand
  // (Vergleich alte/neue Homebildschirm-App von Lukas). Läuft über den normalen Weg (nur mit „Nutzungsdaten teilen“).
  setTimeout(() => {
    try {
      if (!schalterAn('diagbericht')) return;
      aufnehmen({ art: 'fehler', meldung: `Diagnose-Bericht · ${infoGemerkt()}`.slice(0, 400), quelle: 'diagbericht', stapel: lokalBericht().slice(0, 1500) });
    } catch { /* nie stören */ }
  }, 6000);
  setTimeout(() => senden(false), 8000); // Puffer von früher (z. B. der Absturz) nachsenden

  return {
    // Fehler, den main.js selbst abfängt (z. B. beim Zeichnen), quelle = wo
    melden(fehler, wo) {
      try {
        const e = fehlerEintrag(fehler, { herkunft });
        if (e && wo) e.meldung = `[${wo}] ${e.meldung}`.slice(0, 400);
        aufnehmen(e);
      } catch { /* nie stören */ }
    },
  };
}
