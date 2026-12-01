// SYSTEM: Login-Ablauf und Spielstand in der Wolke (ab 0.21.0, Wunsch Lukas).
// - Beim ersten Login wird der Stand dieses Geräts mitgenommen; gibt es im Konto schon einen, wird ggf. gefragt.
// - Danach automatisch: bei Änderungen höchstens alle 60 s, sofort beim Wechsel in den Hintergrund.
// - Beim Start und beim Zurückkommen wird der Stand im Konto geprüft (neuer → übernehmen).
// - Offline: es wird nichts verändert, später nachgeholt.
// `ansicht` ist das Objekt, das der Konto-Bereich der Einstellungen anzeigt (nur Codes, keine Texte).
import * as server from './konto.js';
import {
  kontoLaden, kontoSpeichern, beimLogin, abgleich, syncFaellig, standZusammenfassung,
  benutzernamePruefen, passwortPruefen, emailPruefen, codePruefen, benutzernameVorschlag,
} from '../logik/konto.js';
import { REGELN } from '../inhalte/regeln.js';

const MELDUNG = 'idlechurch_wolke_geladen'; // sessionStorage: Hinweis nach dem Übernehmen (übers Neuladen)
const KEEPALIVE_MAX = 60000; // fetch mit keepalive darf höchstens 64 kB schicken

export function wolkeMeldungHolen(speicher = globalThis.sessionStorage) {
  try { const da = speicher?.getItem(MELDUNG); speicher?.removeItem(MELDUNG); return !!da; } catch { return false; }
}

// stand() → { lauf, dauerhaft, zuletzt } dieses Geräts; uebernehmen(stand) schreibt ihn und lädt neu;
// neuZeichnen() nach jeder Änderung von `ansicht`; spitzname = Vorbelegung für den Benutzernamen
export function wolkeEinrichten({ stand, uebernehmen, neuZeichnen, spitzname = '' }) {
  let konto = kontoLaden();
  let geaendert = false;
  let laeuft = null;     // laufendes Hochladen
  let pruefen = false;   // während des Abgleichs wird nicht hochgeladen
  let lokalBasis = 0;    // letztes Speichern vor Start/Zurückkommen
  let zugang = null;     // Access-Token von Supabase Auth (E-Mail), nur bis der Benutzername feststeht
  let wolkeStand = null; // { stand, zeit } solange die Frage offen ist

  const ansicht = {
    angemeldet: false, benutzername: '', gesichert: 0, status: 'ok', frage: null,
    schritt: 'start', meldung: null, laedt: false, email: '', name: benutzernameVorschlag(spitzname),
  };
  function zeigen(teil = {}) {
    Object.assign(ansicht, teil, {
      angemeldet: !!konto, benutzername: konto?.benutzername || '', gesichert: konto?.gesichert || 0,
    });
    if (konto && !konto.frage) ansicht.frage = null;
    neuZeichnen();
  }
  function merken() { kontoSpeichern(konto); }

  function lokalAbmelden(meldung = null) {
    konto = null; merken(); zugang = null; wolkeStand = null; geaendert = false;
    zeigen({ schritt: 'start', status: 'ok', meldung, laedt: false, frage: null });
  }

  async function hochladen({ erzwingen = false, keepalive = false } = {}) {
    if (!konto || konto.frage || pruefen || laeuft) return;
    const zeit = Date.now();
    const s = stand();
    const klein = keepalive && JSON.stringify(s).length < KEEPALIVE_MAX;
    geaendert = false;
    zeigen({ status: 'speichert' });
    const token = konto.token;
    laeuft = server.spielstandSpeichern(token, s, zeit, konto.wolkeZeit, erzwingen, klein);
    try {
      const r = await laeuft;
      if (!konto || konto.token !== token) return;
      if (r?.ok) { konto.wolkeZeit = Number(r.stand_zeit) || zeit; konto.gesichert = zeit; merken(); zeigen({ status: 'ok' }); }
      else if (r?.fehler === 'konflikt') { geaendert = true; laeuft = null; await abgleichen(lokalBasis); }
      else if (r?.fehler === 'sitzung') lokalAbmelden('sitzung');
      else zeigen({ status: 'fehler' });
    } catch {
      geaendert = true; // offline: später nochmal
      zeigen({ status: 'offline' });
    } finally {
      laeuft = null;
    }
  }

  // Erster Login auf diesem Gerät (oder Frage noch offen)
  async function nachLogin() {
    pruefen = true;
    let uebernimmt = false;
    try {
      const r = await server.spielstandLaden(konto.token);
      if (r?.fehler === 'sitzung') return lokalAbmelden('sitzung');
      if (!r || r.fehler) return zeigen({ status: 'fehler' });
      const wolke = r.spielstand;
      const zeit = Number(r.stand_zeit) || 0;
      const was = beimLogin(stand(), wolke);
      if (was === 'uebernehmen') {
        konto.frage = false; konto.wolkeZeit = zeit; merken();
        uebernimmt = true;
        return wolkeUebernehmen(wolke);
      }
      if (was === 'fragen') {
        wolkeStand = { stand: wolke, zeit };
        konto.frage = true; merken();
        return zeigen({ status: 'frage', frage: { lokal: standZusammenfassung(stand()), wolke: standZusammenfassung(wolke) } });
      }
      konto.frage = false; konto.wolkeZeit = zeit; merken();
      pruefen = false;
      geaendert = true;
      await hochladen({ erzwingen: true });
    } catch {
      zeigen({ status: 'offline' }); // Frage bleibt offen, beim nächsten Start/Zurückkommen nochmal
    } finally {
      if (!uebernimmt) pruefen = false; // offene Frage sperrt das Hochladen über konto.frage
    }
  }

  function wolkeUebernehmen(s) {
    pruefen = true; // nichts mehr hochladen, die Seite lädt gleich neu
    try { globalThis.sessionStorage?.setItem(MELDUNG, '1'); } catch { /* egal */ }
    uebernehmen(s);
  }

  // Start / Zurückkommen: Stand im Konto prüfen
  async function abgleichen(lokalZeit) {
    if (!konto) return;
    if (konto.frage) return nachLogin();
    if (pruefen) return;
    pruefen = true;
    let uebernimmt = false;
    try {
      const r = await server.spielstandLaden(konto.token);
      if (r?.fehler === 'sitzung') { pruefen = false; return lokalAbmelden('sitzung'); }
      if (!r || r.fehler) return;
      if (r.benutzername && r.benutzername !== konto.benutzername) { konto.benutzername = r.benutzername; merken(); }
      const wolkeZeit = r.spielstand ? Number(r.stand_zeit) || 0 : 0;
      const was = abgleich({ wolkeZeit, bekanntZeit: konto.wolkeZeit, lokalZeit });
      if (was === 'uebernehmen') {
        konto.wolkeZeit = wolkeZeit; merken();
        uebernimmt = true;
        return wolkeUebernehmen(r.spielstand);
      }
      pruefen = false;
      if (was === 'hochladen') { geaendert = true; await hochladen({ erzwingen: true }); }
      else zeigen({ status: 'ok' });
    } catch {
      zeigen({ status: 'offline' });
    } finally {
      if (!uebernimmt) pruefen = false;
    }
  }

  // Antwort von anmelden/registrieren/emailAnmelden
  async function eingeloggt(r) {
    if (r?.fehler) return zeigen({ laedt: false, meldung: r.fehler });
    if (!r?.token) return zeigen({ laedt: false, meldung: 'fehler' });
    if (zugang) { server.emailAbmelden(zugang); zugang = null; }
    konto = { token: r.token, benutzername: r.benutzername, wolkeZeit: 0, gesichert: 0, frage: true };
    merken();
    zeigen({ laedt: false, meldung: null, schritt: 'start', status: 'speichert' });
    await nachLogin();
  }

  // Netz-Aufruf mit „lädt …“ und Offline-Meldung
  async function mitNetz(fn) {
    zeigen({ laedt: true, meldung: null });
    try { await fn(); } catch { zeigen({ laedt: false, meldung: 'offline' }); }
  }

  const aktionen = {
    'weg-email': () => (REGELN.emailLogin ? zeigen({ schritt: 'email', meldung: null }) : undefined), // Hotfix 0.22.0-3
    'weg-passwort': () => zeigen({ schritt: 'passwort', meldung: null }),
    zurueck: () => { zugang = null; zeigen({ schritt: 'start', meldung: null, laedt: false }); },
    'code-senden': (w) => {
      if (!REGELN.emailLogin) return;
      const e = emailPruefen(w.email);
      ansicht.email = e.email;
      if (!e.ok) return zeigen({ meldung: 'email' });
      return mitNetz(async () => {
        const r = await server.emailCodeSenden(e.email);
        zeigen(r.ok ? { laedt: false, schritt: 'code', meldung: 'code_gesendet' } : { laedt: false, meldung: r.fehler });
      });
    },
    'code-pruefen': (w) => {
      if (!REGELN.emailLogin) return;
      const c = codePruefen(w.code);
      if (!c.ok) return zeigen({ meldung: 'code' });
      return mitNetz(async () => {
        const r = await server.emailCodePruefen(ansicht.email, c.code);
        if (r.fehler) return zeigen({ laedt: false, meldung: r.fehler });
        zugang = r.zugang;
        const a = await server.emailAnmelden(zugang);
        if (a?.fehler === 'name_noetig') return zeigen({ laedt: false, schritt: 'emailName', meldung: null });
        await eingeloggt(a);
      });
    },
    'email-name': (w) => {
      if (!REGELN.emailLogin) return;
      const n = benutzernamePruefen(w.name);
      ansicht.name = n.name;
      if (!n.ok) return zeigen({ meldung: 'name_' + n.fehler });
      if (!zugang) return zeigen({ schritt: 'email', meldung: 'code' });
      return mitNetz(async () => eingeloggt(await server.emailAnmelden(zugang, n.name)));
    },
    anmelden: (w) => {
      ansicht.name = String(w.name ?? '').trim();
      if (!ansicht.name || !w.passwort) return zeigen({ meldung: 'falsch' });
      return mitNetz(async () => eingeloggt(await server.anmelden(ansicht.name, w.passwort)));
    },
    registrieren: (w) => {
      const n = benutzernamePruefen(w.name);
      ansicht.name = n.name;
      if (!n.ok) return zeigen({ meldung: 'name_' + n.fehler });
      if (!passwortPruefen(w.passwort).ok) return zeigen({ meldung: 'passwort_kurz' });
      return mitNetz(async () => eingeloggt(await server.registrieren(n.name, w.passwort)));
    },
    'behalten-lokal': async () => {
      if (!konto || !wolkeStand) return;
      konto.frage = false; konto.wolkeZeit = wolkeStand.zeit; merken();
      wolkeStand = null; pruefen = false; geaendert = true;
      zeigen({ frage: null });
      await hochladen({ erzwingen: true });
    },
    'behalten-wolke': () => {
      if (!konto || !wolkeStand) return;
      konto.frage = false; konto.wolkeZeit = wolkeStand.zeit; merken();
      wolkeUebernehmen(wolkeStand.stand);
    },
    abmelden: async () => {
      if (!konto) return;
      zeigen({ laedt: true });
      if (geaendert && !konto.frage) await hochladen();
      const token = konto?.token;
      if (token) server.abmelden(token).catch(() => {});
      lokalAbmelden(); // der Spielstand bleibt auf diesem Gerät (Annahme Claude)
    },
  };

  // alle 10 s nachsehen, ob Hochladen fällig ist
  setInterval(() => {
    if (konto && syncFaellig({ geaendert, jetzt: Date.now(), zuletzt: konto.gesichert })) hochladen();
  }, 10000);

  zeigen({ status: konto?.frage ? 'frage' : 'ok' });

  return {
    ansicht,
    token: () => konto?.token || null,
    angemeldet: () => !!konto,
    aktion: (name, werte = {}) => aktionen[name]?.(werte),
    geaendert: () => { geaendert = true; },
    start(lokalZeit) { lokalBasis = Number(lokalZeit) || 0; return abgleichen(lokalBasis); },
    hintergrund() { if (geaendert) hochladen({ keepalive: true }); },
    vordergrund(lokalZeit) { lokalBasis = Number(lokalZeit) || 0; return abgleichen(lokalBasis); },
  };
}
