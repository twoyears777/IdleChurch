// ARCHITEKTUR: Nutzungsdaten senden (ab 0.25.0, Auftrag Lukas). Zählen: js/logik/nutzung.js.
// Jede Aktion in main.js (aktionen) wird gemessen. Gesendet wird ca. alle 15 min und beim Wechsel in den Hintergrund
// (visibilitychange/pagehide); ohne Netz bleibt das Paket im Puffer (localStorage idlechurch_nutzung) und geht später raus.
// Server: Supabase „manna“, RPC idlechurch_nutzung_melden (Migration werkzeuge/sql/supabase-0.25.0-nutzungsdaten.sql).
// Ohne Geräte-/Konto-ID; Auswertung per Skill „Werte live checken“.

import {
  nutzungLaden, nutzungSpeichern, nutzungBeginnen, nutzungMessen, nutzungAbgleichen, nutzungBuchen, nutzungSitzung,
  nutzungPaket, nutzungErledigt, nutzungUmschalten, quelleFuer,
} from '../logik/nutzung.js';
import { rufen } from './rangliste.js';

const ALLE_MS = 15 * 60 * 1000;
const NICHT_MESSEN = new Set(['feedbackSichtbar', 'eventSichtbar', 'nutzungUmschalten', 'nutzungAn', 'musikUmschalten', 'soundsUmschalten', 'gespraechUmschalten', 'spielTeilen']); // nur lesen/Schalter
const BEIM_SCHLIESSEN = 3; // keepalive-Anfragen dürfen zusammen nur ~64 KB groß sein

// zustand = Spielstand aus main.js, aktionen werden hier eingepackt (gemessen), version = () => aktuelle Version
export function nutzungEinrichten(zustand, aktionen, version) {
  const n = nutzungLaden();
  nutzungBeginnen(n, zustand);
  for (const [name, fn] of Object.entries(aktionen)) {
    if (typeof fn !== 'function' || NICHT_MESSEN.has(name)) continue;
    const quelle = quelleFuer(name);
    aktionen[name] = (...a) => nutzungMessen(n, zustand, quelle, () => fn(...a));
  }

  let sitzungStart = document.hidden ? 0 : Date.now();
  let sendet = false;

  async function senden(schliessen) {
    if (!n.an || sendet || !n.puffer.length) return;
    sendet = true;
    try {
      for (const paket of n.puffer.slice(0, schliessen ? BEIM_SCHLIESSEN : undefined)) {
        let antwort;
        try { antwort = await rufen('idlechurch_nutzung_melden', paket, { keepalive: schliessen }); } catch (f) {
          if (!(f?.status >= 400 && f.status < 500 && f.status !== 429)) break; // Netz/Server: später nochmal
          antwort = { fehler: 'abgelehnt' }; // Anfrage ungültig: Paket verwerfen, sonst hinge der Puffer fest
        }
        if (!nutzungErledigt(antwort)) break;
        n.puffer = n.puffer.filter((p) => p !== paket);
        nutzungSpeichern(n);
      }
    } finally { sendet = false; }
  }

  function packen(schliessen) {
    try {
      if (!n.an) return;
      nutzungAbgleichen(n, zustand, null);
      nutzungPaket(n, version(), zustand.dauerhaft.prestige);
      nutzungSpeichern(n);
      senden(schliessen);
    } catch { /* Nutzungsdaten dürfen das Spiel nie stören */ }
  }

  function weg() {
    if (!sitzungStart) return;
    nutzungSitzung(n, (Date.now() - sitzungStart) / 1000);
    sitzungStart = 0;
    packen(true);
  }

  document.addEventListener('visibilitychange', () => {
    if (document.hidden) weg();
    else if (!sitzungStart) sitzungStart = Date.now();
  });
  window.addEventListener('pagehide', weg);
  setInterval(() => { if (!document.hidden) packen(false); }, ALLE_MS); // ab 1.17.0: im Hintergrund packt weg()
  setTimeout(() => senden(false), 10000); // Puffer von früher nachsenden

  return {
    // eine Aufgabe messen, die keine Aktion ist (z. B. Offline-Zeit nachholen)
    messen: (quelle, fn) => nutzungMessen(n, zustand, quelle, fn),
    // direkt buchen: + = Quelle, − = Senke, z. B. buchen('segen', 'kartenshop', -preis)
    buchen: (waehrung, quelle, betrag) => nutzungBuchen(n, waehrung, quelle, betrag),
    an: () => n.an,
    umschalten() { nutzungUmschalten(n, zustand, !n.an); nutzungSpeichern(n); },
  };
}
