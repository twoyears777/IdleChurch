// SYSTEM: Login-Ablauf und Spielstand in der Wolke (ab 0.21.0, Wunsch Lukas).
// - Beim ersten Login wird der Stand dieses Geräts mitgenommen; gibt es im Konto schon einen, wird ggf. gefragt.
// - Danach automatisch: bei Änderungen höchstens alle 60 s, sofort beim Wechsel in den Hintergrund.
// - Beim Start und beim Zurückkommen wird der Stand im Konto geprüft (neuer → übernehmen).
// - Offline: es wird nichts verändert, später nachgeholt.
// `ansicht` ist das Objekt, das der Konto-Bereich der Einstellungen anzeigt (nur Codes, keine Texte).
import * as server from './konto.js';
import {
  kontoLaden, kontoSpeichern, beimLogin, abgleich, konfliktFragen, eigenerStand, gesendetMerken, syncFaellig, standZusammenfassung,
  benutzernamePruefen, passwortPruefen, benutzernameVorschlag, prestigeVon, besitzerSpeichern, standFremd,
} from '../logik/konto.js';
import { sitzung, merken as ablegen, vergessen } from '../logik/ablage.js'; // ab 0.40.3: Speicher sicher (null statt Absturz)
import { anMelder } from './absturz.js';

const MELDUNG = 'idlechurch_wolke_geladen'; // sessionStorage: Hinweis nach dem Übernehmen (übers Neuladen)
const KEEPALIVE_MAX = 60000; // fetch mit keepalive darf höchstens 64 kB schicken
const REGELN_WOLKE = { backoffStartMs: 10000, backoffMaxMs: 5 * 60000, konfliktFragenAbMs: 5 * 60000 }; // ab 0.69.0: Wartezeit nach Fehlschlägen (technisch, kein Balancing)

// true = neuerer Stand aus dem Konto übernommen; ab 0.56.0 'zurueck' = Sicherung zurückgeholt; false = nichts
export function wolkeMeldungHolen(speicher = sitzung()) {
  try { const da = speicher?.getItem(MELDUNG); speicher?.removeItem(MELDUNG); return da === 'zurueck' ? 'zurueck' : !!da; } catch { return false; }
}

// stand() → { lauf, dauerhaft, zuletzt } dieses Geräts; uebernehmen(stand) schreibt ihn und lädt neu;
// neuZeichnen() nach jeder Änderung von `ansicht`; spitzname = Vorbelegung für den Benutzernamen
export function wolkeEinrichten({ stand, uebernehmen, neuZeichnen, spitzname = '', beiRegistriert = null }) {
  let konto = kontoLaden();
  let geaendert = false;
  let laeuft = null;     // laufendes Hochladen
  let pruefen = false;   // während des Abgleichs wird nicht hochgeladen
  let lokalBasis = 0;    // letztes Speichern vor Start/Zurückkommen
  let wolkeStand = null; // { stand, zeit } solange die Frage offen ist

  const ansicht = {
    angemeldet: false, benutzername: '', gesichert: 0, status: 'ok', frage: null,
    schritt: 'start', meldung: null, laedt: false, name: benutzernameVorschlag(spitzname),
    sicherungen: null, sicherung: null, // ab 0.56.0: Liste der Server-Sicherungen / gewählte Sicherung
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
    konto = null; merken(); wolkeStand = null; geaendert = false;
    zeigen({ schritt: 'start', status: 'ok', meldung, laedt: false, frage: null });
  }

  let pausiert = false;
  // ab 0.69.0 (Stabilitäts-Check Claude): nach Fehlschlägen (offline, Serverfehler) wartet der 10-s-Takt immer länger
  // (20 s, 40 s, … höchstens 5 min), statt bei einem Ausfall alle 10 s anzuklopfen. Hintergrund/Abmelden versuchen es trotzdem.
  let fehlschlaege = 0;
  let naechsterVersuch = 0;
  function fehlschlag() { fehlschlaege++; naechsterVersuch = Date.now() + Math.min(REGELN_WOLKE.backoffMaxMs, REGELN_WOLKE.backoffStartMs * 2 ** fehlschlaege); }
  async function hochladen({ erzwingen = false, keepalive = false } = {}) {
    if (!konto || konto.frage || pruefen || laeuft || pausiert) return;
    const zeit = Date.now();
    const s = stand();
    const klein = keepalive && JSON.stringify(s).length < KEEPALIVE_MAX;
    geaendert = false;
    zeigen({ status: 'speichert' });
    const token = konto.token;
    konto.gesendet = gesendetMerken(konto.gesendet, zeit); merken(); // ab 0.69.0: vor dem Senden merken – kommt die Antwort nicht an, erkennt abgleich den eigenen Stand
    laeuft = server.spielstandSpeichern(token, s, zeit, konto.wolkeZeit, erzwingen, klein);
    try {
      const r = await laeuft;
      if (!konto || konto.token !== token) return;
      if (r?.ok) { fehlschlaege = 0; naechsterVersuch = 0; konto.wolkeZeit = Number(r.stand_zeit) || zeit; konto.gesichert = zeit; konto.gesendet = []; merken(); zeigen({ status: 'ok' }); }
      else if (r?.fehler === 'konflikt') { geaendert = true; laeuft = null; await abgleichen(lokalBasis, true); }
      else if (r?.fehler === 'gesperrt') { laeuft = null; await gesperrtHolen(); } // ab 1.5.4
      else if (r?.fehler === 'zu_schnell') { laeuft = null; await gesperrtHolen('tempo'); } // ab 1.5.5
      else if (r?.fehler === 'sitzung') lokalAbmelden('sitzung');
      else { geaendert = true; fehlschlag(); zeigen({ status: 'fehler' }); } // ab 0.40.3: unbekannte Antwort → beim nächsten Mal erneut hochladen
    } catch {
      geaendert = true; // offline: später nochmal
      fehlschlag();
      zeigen({ status: 'offline' });
    } finally {
      laeuft = null;
    }
  }

  // ab 1.5.3 (Wunsch Lukas): Hat ein Admin den Stand im Konto gesetzt (Server schickt admin_zeit), übernimmt das Gerät ihn
  // ohne Auswahlfenster – einmal je Eingriff. gewaehlt = true, damit der alte Geräte-Stand nicht zurückgeholt wird.
  // → true, wenn übernommen wird (Seite lädt neu)
  // ab 1.5.4: immer = der Server hat das Hochladen abgelehnt ('gesperrt') → Konto-Stand auch dann holen, wenn dieser
  // Eingriff schon übernommen war (z. B. alte Kopie über „Spielstand retten“ wiederhergestellt).
  function adminStand(r, immer = false, art = 'admin') {
    const a = Number(r?.admin_zeit) || 0;
    if (!r?.spielstand || (!immer && (!a || a <= (konto.adminFertig || 0)))) return false;
    konto.adminFertig = Math.max(a, konto.adminFertig || 0); konto.frage = false; konto.wolkeZeit = Number(r.stand_zeit) || 0; merken();
    besitzerSpeichern(konto.benutzername);
    wolkeStand = null;
    wolkeUebernehmen(r.spielstand, true, '1', art);
    return true;
  }

  // ab 1.5.4: Server lehnt den Stand dieses Geräts ab (Admin-Sperre) → Stand aus dem Konto holen
  // ab 1.5.5: art 'tempo' = Tempo-Sperre für alle (Prestige zu schnell gestiegen) – Kopien auf dem Gerät bleiben
  async function gesperrtHolen(art = 'admin') {
    if (pruefen) return;
    pruefen = true;
    let uebernimmt = false;
    try {
      const r = await server.spielstandLaden(konto.token);
      if (r?.fehler === 'sitzung') { pruefen = false; return lokalAbmelden('sitzung'); }
      if (adminStand(r, true, art)) { uebernimmt = true; return; }
      geaendert = true; fehlschlag(); zeigen({ status: 'fehler' });
    } catch {
      geaendert = true; fehlschlag(); zeigen({ status: 'offline' });
    } finally {
      if (!uebernimmt) pruefen = false;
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
      if (adminStand(r)) { uebernimmt = true; return; }
      const wolke = r.spielstand;
      const zeit = Number(r.stand_zeit) || 0;
      const was = beimLogin(stand(), wolke, standFremd(konto.benutzername)); // ab 0.52.1: fremder Stand → Konto nehmen
      if (was === 'uebernehmen') {
        konto.frage = false; konto.wolkeZeit = zeit; merken(); besitzerSpeichern(konto.benutzername);
        uebernimmt = true;
        return wolkeUebernehmen(wolke);
      }
      if (was === 'fragen') return fragen(wolke, zeit);
      konto.frage = false; konto.wolkeZeit = zeit; merken(); besitzerSpeichern(konto.benutzername);
      pruefen = false;
      geaendert = true;
      await hochladen({ erzwingen: true });
    } catch {
      zeigen({ status: 'offline' }); // Frage bleibt offen, beim nächsten Start/Zurückkommen nochmal
    } finally {
      if (!uebernimmt) pruefen = false; // offene Frage sperrt das Hochladen über konto.frage
    }
  }

  // gewaehlt = Spieler hat den Stand aus dem Konto selbst ausgesucht (ab 0.52.1: Sicherung dann nicht zurückholen)
  // ab 1.5.4: admin = 'admin' → Stand kommt von einem Admin-Eingriff (main.js löscht dann die alten Kopien auf dem Gerät);
  // ab 1.5.5: 'tempo' → Tempo-Sperre (Kopien bleiben, werden aber nicht von selbst zur Rettung angeboten)
  function wolkeUebernehmen(s, gewaehlt = false, meldung = '1', admin = false) {
    pruefen = true; // nichts mehr hochladen, die Seite lädt gleich neu
    ablegen(MELDUNG, meldung, sitzung());
    // ab 0.69.0: Schreiben gescheitert (Speicher voll) → Sync nicht für immer sperren
    if (uebernehmen(s, gewaehlt, admin) === false) {
      pruefen = false;
      vergessen(MELDUNG, sitzung());
      zeigen({ status: 'fehler' });
    }
  }

  // ab 0.52.1 (Hotfix, Meldung Till67): Prestige sinkt im Spiel nie. Hat der Stand im Konto weniger Prestige als dieses
  // Gerät, wird er nicht still übernommen, sondern gefragt (wie beim ersten Login).
  function fragen(wolke, zeit) {
    wolkeStand = { stand: wolke, zeit };
    konto.frage = true; merken();
    zeigen({ status: 'frage', frage: { lokal: standZusammenfassung(stand()), wolke: standZusammenfassung(wolke) } });
  }

  // Start / Zurückkommen: Stand im Konto prüfen
  // ausKonflikt: Aufruf nach einem abgelehnten Hochladen (siehe konfliktFragen)
  async function abgleichen(lokalZeit, ausKonflikt = false) {
    if (!konto || pausiert) return;
    if (konto.frage) return nachLogin();
    if (pruefen) return;
    pruefen = true;
    let uebernimmt = false;
    try {
      const r = await server.spielstandLaden(konto.token);
      if (r?.fehler === 'sitzung') { pruefen = false; return lokalAbmelden('sitzung'); }
      if (!r || r.fehler) return;
      if (r.benutzername && r.benutzername !== konto.benutzername) { konto.benutzername = r.benutzername; merken(); }
      if (adminStand(r)) { uebernimmt = true; return; }
      const wolkeZeit = r.spielstand ? Number(r.stand_zeit) || 0 : 0;
      if (wolkeZeit > konto.wolkeZeit && eigenerStand(wolkeZeit, konto.gesendet)) { konto.wolkeZeit = wolkeZeit; merken(); } // ab 0.69.0: eigener Stand
      const was = abgleich({ wolkeZeit, bekanntZeit: konto.wolkeZeit, lokalZeit, gesendet: konto.gesendet });
      if (was === 'uebernehmen' && prestigeVon(r.spielstand) < prestigeVon(stand())) return fragen(r.spielstand, wolkeZeit);
      if (was === 'uebernehmen' && ausKonflikt && konfliktFragen(Math.max(konto.gesichert || 0, lokalBasis), Date.now(), REGELN_WOLKE.konfliktFragenAbMs)) return fragen(r.spielstand, wolkeZeit);
      if (was === 'uebernehmen') {
        konto.wolkeZeit = wolkeZeit; merken();
        uebernimmt = true;
        return wolkeUebernehmen(r.spielstand);
      }
      besitzerSpeichern(konto.benutzername);
      pruefen = false;
      if (was === 'hochladen') { geaendert = true; await hochladen({ erzwingen: true }); }
      else zeigen({ status: 'ok' });
    } catch {
      zeigen({ status: 'offline' });
    } finally {
      if (!uebernimmt) pruefen = false;
    }
  }

  // Antwort von anmelden/registrieren
  async function eingeloggt(r) {
    if (r?.fehler) return zeigen({ laedt: false, meldung: r.fehler });
    if (!r?.token) return zeigen({ laedt: false, meldung: 'fehler' });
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
    'weg-passwort': () => zeigen({ schritt: 'passwort', meldung: null }),
    zurueck: () => { zeigen({ schritt: 'start', meldung: null, laedt: false, sicherungen: null, sicherung: null }); },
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
      return mitNetz(async () => {
        const r = await server.registrieren(n.name, w.passwort);
        if (r?.token && beiRegistriert) { try { beiRegistriert(w, r.token); } catch (f) { anMelder(f, 'registriert'); } } // ab 0.84.0: Spiel teilen zählen; ab 1.19.0 mit Formular-Werten (Feld „Eingeladen von“) und Token
        await eingeloggt(r);
      });
    },
    'behalten-lokal': async () => {
      if (!konto || !wolkeStand) return;
      konto.frage = false; konto.wolkeZeit = wolkeStand.zeit; merken(); besitzerSpeichern(konto.benutzername);
      wolkeStand = null; pruefen = false; geaendert = true;
      zeigen({ frage: null });
      await hochladen({ erzwingen: true });
    },
    'behalten-wolke': () => {
      if (!konto || !wolkeStand) return;
      konto.frage = false; konto.wolkeZeit = wolkeStand.zeit; merken(); besitzerSpeichern(konto.benutzername);
      wolkeUebernehmen(wolkeStand.stand, true);
    },
    // ab 0.56.0 (Wunsch Lukas): Server-Sicherungen in den Einstellungen selbst zurückholen
    sicherungen: () => {
      if (!konto || konto.frage) return;
      return mitNetz(async () => {
        const r = await server.sicherungenLaden(konto.token);
        if (r?.fehler === 'sitzung') return lokalAbmelden('sitzung');
        if (!Array.isArray(r?.liste)) return zeigen({ laedt: false, meldung: 'fehler' });
        zeigen({ laedt: false, schritt: 'sicherungen', sicherungen: r.liste, sicherung: null });
      });
    },
    'sicherung-waehlen': (w) => {
      const s = (ansicht.sicherungen || []).find((x) => String(x.id) === String(w.arg));
      if (s) zeigen({ schritt: 'sicherung-frage', sicherung: s, meldung: null });
    },
    'sicherung-ja': () => {
      const s = ansicht.sicherung;
      if (!konto || konto.frage || !s) return;
      return mitNetz(async () => {
        if (geaendert) await hochladen({ erzwingen: true }); // aktuellen Stand erst sichern: er landet als „vor dem Zurückholen“ in der Liste
        if (!konto) return;
        const r = await server.sicherungZurueckholen(konto.token, s.id);
        if (r?.fehler === 'sitzung') return lokalAbmelden('sitzung');
        if (!r?.ok || !r.spielstand) return zeigen({ laedt: false, meldung: ['keine_sicherung', 'zu_oft', 'einmal_am_tag'].includes(r?.fehler) ? r.fehler : 'fehler' });
        konto.wolkeZeit = Number(r.stand_zeit) || Date.now(); merken();
        wolkeUebernehmen(r.spielstand, true, 'zurueck');
      });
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
    if (document.hidden) return; // ab 1.17.0 (Performance-Update B8): im Hintergrund lädt hintergrund() hoch
    if (konto && Date.now() >= naechsterVersuch && syncFaellig({ geaendert, jetzt: Date.now(), zuletzt: konto.gesichert })) hochladen();
  }, 10000);

  zeigen({ status: konto?.frage ? 'frage' : 'ok' });

  return {
    ansicht,
    token: () => konto?.token || null,
    angemeldet: () => !!konto,
    // ab 0.56.0: „name:wert“ (z. B. sicherung-waehlen:123) → aktionen[name]({ …werte, arg: wert })
    aktion: (name, werte = {}) => { const [n, arg] = String(name).split(':'); return aktionen[n]?.(arg === undefined ? werte : { ...werte, arg }); },
    geaendert: () => { geaendert = true; },
    // ab 0.36.0 (Review zu B12): Spiel läuft in einem anderen Fenster → hier nichts mehr hochladen oder abgleichen,
    // sonst könnte der alte Stand dieses Fensters den neueren im Konto überschreiben
    pausieren() { pausiert = true; },
    start(lokalZeit) { lokalBasis = Number(lokalZeit) || 0; return abgleichen(lokalBasis); },
    hintergrund() { if (geaendert) hochladen({ keepalive: true }); },
    vordergrund(lokalZeit) { lokalBasis = Number(lokalZeit) || 0; return abgleichen(lokalBasis); },
  };
}
