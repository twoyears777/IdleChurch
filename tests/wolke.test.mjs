// Tests für den Wolken-Abgleich (js/system/wolke.js): Konflikt, Erzwingen, behalten-lokal/-wolke, Offline, Sitzung abgelaufen.
// Das Netz (fetch), localStorage/sessionStorage und der 10-s-Takt werden ersetzt. Ausführen: npm test
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { wolkeEinrichten, wolkeMeldungHolen } from '../js/system/wolke.js';
import { kontoLaden, kontoSpeichern } from '../js/logik/konto.js';

const TOKEN = 'b'.repeat(64);
const STAND_ALT = { lauf: { ministries: {} }, dauerhaft: { prestige: 0, segen: 0, karten: {}, mitarbeiter: {} }, zuletzt: 1 };
const STAND_LOKAL = { lauf: { ministries: {} }, dauerhaft: { prestige: 3, segen: 50, karten: {}, mitarbeiter: {} }, zuletzt: 500 };
const STAND_WOLKE = { lauf: { ministries: {} }, dauerhaft: { prestige: 7, segen: 900, karten: {}, mitarbeiter: {} }, zuletzt: 400 };

function speicher() {
  const daten = {};
  return { getItem: (k) => (k in daten ? daten[k] : null), setItem: (k, v) => { daten[k] = String(v); }, removeItem: (k) => { delete daten[k]; }, daten };
}

// Umgebung: antworten = { rpcName: Wert | Funktion(body) → Antwort | 'offline' }; Aufrufe werden mitgeschrieben
function umgebung(antworten = {}) {
  const alt = { fetch: globalThis.fetch, setInterval: globalThis.setInterval };
  const aufrufe = [];
  Object.defineProperty(globalThis, 'localStorage', { value: speicher(), configurable: true, writable: true });
  Object.defineProperty(globalThis, 'sessionStorage', { value: speicher(), configurable: true, writable: true });
  globalThis.setInterval = () => 0; // kein echter 10-s-Takt
  globalThis.fetch = async (adresse, opt) => {
    const name = String(adresse).split('/').pop();
    aufrufe.push({ name, body: JSON.parse(opt.body), keepalive: opt.keepalive });
    const a = antworten[name];
    const r = typeof a === 'function' ? a(JSON.parse(opt.body)) : a;
    if (r === 'offline') throw new TypeError('Failed to fetch');
    return { ok: true, status: 200, text: async () => (r === undefined || r === null ? '' : JSON.stringify(r)) };
  };
  return {
    aufrufe,
    ende() {
      globalThis.fetch = alt.fetch; globalThis.setInterval = alt.setInterval;
      delete globalThis.localStorage; delete globalThis.sessionStorage;
    },
  };
}

function einrichten({ konto = { token: TOKEN, benutzername: 'Lukas', wolkeZeit: 100, gesichert: 0, frage: false }, lokal = STAND_LOKAL } = {}) {
  if (konto) kontoSpeichern(konto);
  const protokoll = { uebernommen: [] };
  const w = wolkeEinrichten({
    stand: () => lokal,
    uebernehmen: (s, gewaehlt, admin) => { protokoll.uebernommen.push(s); protokoll.admin = admin; },
    neuZeichnen: () => {},
  });
  return { w, protokoll };
}
const speichernAufrufe = (umg) => umg.aufrufe.filter((a) => a.name === 'idlechurch_spielstand_speichern');
const warten = () => new Promise((r) => setImmediate(r));

async function mitUmgebung(antworten, fn) {
  const umg = umgebung(antworten);
  try { await fn(umg); } finally { umg.ende(); }
}

const ANMELDEN = { idlechurch_anmelden: { token: TOKEN, benutzername: 'Lukas' } };
const LOGIN = { name: 'Lukas', passwort: 'geheim123' };

test('Wolke: ohne Konto bleibt alles ruhig, kein Netzaufruf', async () => {
  await mitUmgebung({}, async (umg) => {
    const { w } = einrichten({ konto: null });
    assert.equal(w.angemeldet(), false);
    assert.equal(w.token(), null);
    await w.start(0);
    w.hintergrund();
    assert.equal(umg.aufrufe.length, 0);
  });
});

test('Wolke: Start – Wolke neuer als bekannt und lokal → Stand übernehmen + Meldung nach dem Neuladen', async () => {
  await mitUmgebung({
    idlechurch_spielstand_laden: { spielstand: STAND_WOLKE, stand_zeit: 300, benutzername: 'Lukas' },
  }, async (umg) => {
    const { w, protokoll } = einrichten();
    await w.start(200); // lokal zuletzt 200 < Wolke 300, bekannt 100
    assert.deepEqual(protokoll.uebernommen, [STAND_WOLKE]);
    assert.equal(kontoLaden().wolkeZeit, 300);
    assert.equal(speichernAufrufe(umg).length, 0, 'beim Übernehmen wird nichts hochgeladen');
    assert.equal(wolkeMeldungHolen(), true);
    assert.equal(wolkeMeldungHolen(), false, 'Meldung nur einmal');
  });
});

test('Wolke: Start – lokal neuer als Wolke → erzwungen hochladen mit Basis', async () => {
  await mitUmgebung({
    idlechurch_spielstand_laden: { spielstand: STAND_WOLKE, stand_zeit: 100, benutzername: 'Lukas' },
    idlechurch_spielstand_speichern: { ok: true, stand_zeit: 777 },
  }, async (umg) => {
    const { w, protokoll } = einrichten();
    await w.start(250);
    const s = speichernAufrufe(umg);
    assert.equal(s.length, 1);
    assert.equal(s[0].body.p_erzwingen, true);
    assert.equal(s[0].body.p_basis, 100);
    assert.equal(s[0].body.p_token, TOKEN);
    assert.deepEqual(s[0].body.p_spielstand, STAND_LOKAL);
    assert.equal(protokoll.uebernommen.length, 0);
    assert.equal(kontoLaden().wolkeZeit, 777);
    assert.ok(kontoLaden().gesichert > 0);
    assert.equal(w.ansicht.status, 'ok');
  });
});

test('Wolke: Start – nichts Neues im Konto → nichts passiert', async () => {
  await mitUmgebung({
    idlechurch_spielstand_laden: { spielstand: STAND_WOLKE, stand_zeit: 100, benutzername: 'Lukas' },
  }, async (umg) => {
    const { w, protokoll } = einrichten();
    await w.start(50);
    assert.equal(speichernAufrufe(umg).length, 0);
    assert.equal(protokoll.uebernommen.length, 0);
    assert.equal(w.ansicht.status, 'ok');
  });
});

test('Wolke: Konto ohne Stand in der Wolke → hochladen', async () => {
  await mitUmgebung({
    idlechurch_spielstand_laden: { spielstand: null, stand_zeit: 0, benutzername: 'Lukas' },
    idlechurch_spielstand_speichern: { ok: true, stand_zeit: 5 },
  }, async (umg) => {
    const { w } = einrichten();
    await w.start(0);
    assert.equal(speichernAufrufe(umg).length, 1);
  });
});

test('Wolke: Benutzername aus der Wolke wird nachgezogen', async () => {
  await mitUmgebung({
    idlechurch_spielstand_laden: { spielstand: STAND_WOLKE, stand_zeit: 100, benutzername: 'Neuer_Name' },
  }, async () => {
    const { w } = einrichten();
    await w.start(0);
    assert.equal(kontoLaden().benutzername, 'Neuer_Name');
    assert.equal(w.ansicht.benutzername, 'Neuer_Name');
  });
});

test('Wolke: Konflikt beim Hochladen → erneuter Abgleich, Wolke gewinnt wenn sie neuer ist', async () => {
  let laden = 0;
  await mitUmgebung({
    idlechurch_spielstand_laden: () => {
      laden++;
      return laden === 1
        ? { spielstand: STAND_WOLKE, stand_zeit: 100, benutzername: 'Lukas' } // Start: nichts Neues
        : { spielstand: STAND_WOLKE, stand_zeit: 900, benutzername: 'Lukas' }; // inzwischen anderes Gerät
    },
    idlechurch_spielstand_speichern: { fehler: 'konflikt' },
  }, async (umg) => {
    const { w, protokoll } = einrichten({ konto: { token: TOKEN, benutzername: 'Lukas', wolkeZeit: 100, gesichert: Date.now(), frage: false } });
    await w.start(50);
    w.geaendert();
    w.hintergrund(); // Hochladen (nicht erzwungen) → Konflikt → Abgleich mit lokalBasis 50 → Wolke 900 > 100 → übernehmen
    await warten(); await warten();
    const s = speichernAufrufe(umg);
    assert.equal(s.length, 1);
    assert.equal(s[0].body.p_erzwingen, false);
    assert.equal(s[0].keepalive, true, 'Hintergrund: kleiner Stand mit keepalive');
    assert.equal(protokoll.uebernommen.length, 1);
    assert.equal(kontoLaden().wolkeZeit, 900);
  });
});

test('Wolke: Konflikt nach langer Zeit ohne Kontakt zum Konto → fragen statt still übernehmen', async () => {
  let laden = 0;
  await mitUmgebung({
    idlechurch_spielstand_laden: () => {
      laden++;
      return { spielstand: STAND_WOLKE, stand_zeit: laden === 1 ? 100 : 900, benutzername: 'Lukas' };
    },
    idlechurch_spielstand_speichern: { fehler: 'konflikt' },
  }, async () => {
    const { w, protokoll } = einrichten({ konto: { token: TOKEN, benutzername: 'Lukas', wolkeZeit: 100, gesichert: Date.now() - 2 * 3600000, frage: false } });
    await w.start(50);
    w.geaendert();
    w.hintergrund();
    await warten(); await warten();
    assert.equal(protokoll.uebernommen.length, 0, 'nichts still übernommen');
    assert.equal(w.ansicht.status, 'frage');
    assert.equal(kontoLaden().frage, true);
  });
});

test('0.69.0: Antwort aufs Hochladen geht verloren → beim Konflikt wird der eigene Stand erkannt, nichts übernommen', async () => {
  let serverZeit = 100; // was im Konto steht
  let erstes = true;
  await mitUmgebung({
    idlechurch_spielstand_laden: () => ({ spielstand: STAND_ALT, stand_zeit: serverZeit, benutzername: 'Lukas' }),
    idlechurch_spielstand_speichern: (b) => {
      if (erstes) { erstes = false; serverZeit = b.p_zeit; return 'offline'; } // kommt an, Antwort verloren (Funkloch)
      if (b.p_basis < serverZeit && !b.p_erzwingen) return { fehler: 'konflikt', stand_zeit: serverZeit };
      serverZeit = b.p_zeit; return { ok: true, stand_zeit: b.p_zeit };
    },
  }, async (umg) => {
    const { w, protokoll } = einrichten();
    await w.start(50);
    const bis = async (fertig) => { for (let i = 0; i < 200 && !fertig(); i++) await warten(); };
    w.geaendert(); w.hintergrund(); await bis(() => w.ansicht.status === 'offline'); // 1. Hochladen: Antwort fehlt
    assert.equal(kontoLaden().wolkeZeit, 100, 'Antwort fehlt: bekannte Zeit noch alt');
    w.geaendert(); w.hintergrund(); // 2. Hochladen → Konflikt → Abgleich → weiter hochladen (Basis passt jetzt)
    await bis(() => speichernAufrufe(umg).length >= 3 && w.ansicht.status === 'ok');
    assert.equal(protokoll.uebernommen.length, 0, 'eigener (älterer) Stand darf den lokalen nicht ersetzen');
    assert.equal(kontoLaden().wolkeZeit, serverZeit, 'bekannte Zeit nachgezogen');
  });
});

test('Wolke: erster Login – lokal leer → Wolke wird übernommen', async () => {
  await mitUmgebung({
    ...ANMELDEN,
    idlechurch_spielstand_laden: { spielstand: STAND_WOLKE, stand_zeit: 400, benutzername: 'Lukas' },
  }, async () => {
    const { w, protokoll } = einrichten({ konto: null, lokal: STAND_ALT });
    await w.aktion('anmelden', LOGIN);
    assert.deepEqual(protokoll.uebernommen, [STAND_WOLKE]);
    assert.equal(kontoLaden().frage, false);
    assert.equal(kontoLaden().wolkeZeit, 400);
  });
});

test('Wolke: erster Login – Wolke leer → lokaler Stand wird erzwungen hochgeladen', async () => {
  await mitUmgebung({
    ...ANMELDEN,
    idlechurch_spielstand_laden: { spielstand: STAND_ALT, stand_zeit: 5, benutzername: 'Lukas' },
    idlechurch_spielstand_speichern: { ok: true, stand_zeit: 1234 },
  }, async (umg) => {
    const { w, protokoll } = einrichten({ konto: null });
    await w.aktion('anmelden', LOGIN);
    assert.equal(protokoll.uebernommen.length, 0);
    const s = speichernAufrufe(umg);
    assert.equal(s.length, 1);
    assert.equal(s[0].body.p_erzwingen, true);
    assert.equal(kontoLaden().wolkeZeit, 1234);
  });
});

test('Wolke: beide Stände nennenswert → Frage; Hochladen gesperrt bis zur Antwort', async () => {
  await mitUmgebung({
    ...ANMELDEN,
    idlechurch_spielstand_laden: { spielstand: STAND_WOLKE, stand_zeit: 400, benutzername: 'Lukas' },
    idlechurch_spielstand_speichern: { ok: true, stand_zeit: 2000 },
  }, async (umg) => {
    const { w, protokoll } = einrichten({ konto: null });
    await w.aktion('anmelden', LOGIN);
    assert.equal(w.ansicht.status, 'frage');
    assert.equal(w.ansicht.frage.lokal.prestige, 3);
    assert.equal(w.ansicht.frage.wolke.prestige, 7);
    assert.equal(kontoLaden().frage, true, 'Frage überlebt einen Neustart');
    w.geaendert(); w.hintergrund();
    assert.equal(speichernAufrufe(umg).length, 0, 'solange die Frage offen ist, wird nichts hochgeladen');
    assert.equal(protokoll.uebernommen.length, 0);
  });
});

test('Wolke: behalten-lokal → Frage zu, lokaler Stand wird erzwungen hochgeladen', async () => {
  await mitUmgebung({
    ...ANMELDEN,
    idlechurch_spielstand_laden: { spielstand: STAND_WOLKE, stand_zeit: 400, benutzername: 'Lukas' },
    idlechurch_spielstand_speichern: { ok: true, stand_zeit: 2000 },
  }, async (umg) => {
    const { w, protokoll } = einrichten({ konto: null });
    await w.aktion('anmelden', LOGIN);
    await w.aktion('behalten-lokal');
    const s = speichernAufrufe(umg);
    assert.equal(s.length, 1);
    assert.equal(s[0].body.p_erzwingen, true);
    assert.equal(s[0].body.p_basis, 400, 'Basis = Zeit des Wolkenstands');
    assert.deepEqual(s[0].body.p_spielstand, STAND_LOKAL);
    assert.equal(protokoll.uebernommen.length, 0);
    assert.equal(kontoLaden().frage, false);
    assert.equal(w.ansicht.frage, null);
    await w.aktion('behalten-lokal'); // zweites Mal: nichts mehr offen
    assert.equal(speichernAufrufe(umg).length, 1);
  });
});

test('Wolke: behalten-wolke → Wolkenstand übernommen, nichts hochgeladen', async () => {
  await mitUmgebung({
    ...ANMELDEN,
    idlechurch_spielstand_laden: { spielstand: STAND_WOLKE, stand_zeit: 400, benutzername: 'Lukas' },
  }, async (umg) => {
    const { w, protokoll } = einrichten({ konto: null });
    await w.aktion('anmelden', LOGIN);
    w.aktion('behalten-wolke');
    assert.deepEqual(protokoll.uebernommen, [STAND_WOLKE]);
    assert.equal(kontoLaden().frage, false);
    assert.equal(kontoLaden().wolkeZeit, 400);
    assert.equal(speichernAufrufe(umg).length, 0);
    assert.equal(wolkeMeldungHolen(), true);
    w.geaendert(); w.hintergrund();
    assert.equal(speichernAufrufe(umg).length, 0, 'nach dem Übernehmen wird nicht mehr hochgeladen');
  });
});

test('Wolke: behalten-lokal/-wolke ohne offene Frage ändern nichts', async () => {
  await mitUmgebung({}, async (umg) => {
    const { w, protokoll } = einrichten();
    await w.aktion('behalten-lokal');
    w.aktion('behalten-wolke');
    assert.equal(umg.aufrufe.length, 0);
    assert.equal(protokoll.uebernommen.length, 0);
  });
});

test('Wolke: offline beim Start → Status offline, Konto und Stand unverändert', async () => {
  await mitUmgebung({ idlechurch_spielstand_laden: 'offline' }, async () => {
    const { w, protokoll } = einrichten();
    await w.start(10);
    assert.equal(w.ansicht.status, 'offline');
    assert.equal(w.angemeldet(), true);
    assert.equal(protokoll.uebernommen.length, 0);
    assert.equal(kontoLaden().wolkeZeit, 100);
  });
});

test('Wolke: offline beim Hochladen → später nochmal (Änderung bleibt vorgemerkt)', async () => {
  let online = false;
  await mitUmgebung({
    idlechurch_spielstand_speichern: () => (online ? { ok: true, stand_zeit: 42 } : 'offline'),
  }, async (umg) => {
    const { w } = einrichten();
    w.geaendert(); w.hintergrund();
    await warten();
    assert.equal(w.ansicht.status, 'offline');
    assert.equal(kontoLaden().wolkeZeit, 100, 'kein Zeitstempel bei Fehlschlag');
    online = true;
    w.hintergrund(); // geaendert ist weiter gesetzt
    await warten();
    assert.equal(speichernAufrufe(umg).length, 2);
    assert.equal(kontoLaden().wolkeZeit, 42);
    assert.equal(w.ansicht.status, 'ok');
  });
});

test('Wolke: Serverfehler beim Hochladen → Status fehler, kein Abmelden', async () => {
  await mitUmgebung({ idlechurch_spielstand_speichern: { fehler: 'irgendwas' } }, async () => {
    const { w } = einrichten();
    w.geaendert(); w.hintergrund();
    await warten();
    assert.equal(w.ansicht.status, 'fehler');
    assert.equal(w.angemeldet(), true);
  });
});

test('Wolke: Sitzung abgelaufen beim Start → lokal abgemeldet, Spielstand bleibt, Meldung sitzung', async () => {
  await mitUmgebung({ idlechurch_spielstand_laden: { fehler: 'sitzung' } }, async () => {
    const { w, protokoll } = einrichten();
    await w.start(10);
    assert.equal(w.angemeldet(), false);
    assert.equal(w.token(), null);
    assert.equal(kontoLaden(), null, 'Konto-Eintrag gelöscht');
    assert.equal(w.ansicht.meldung, 'sitzung');
    assert.equal(w.ansicht.angemeldet, false);
    assert.equal(protokoll.uebernommen.length, 0, 'lokaler Spielstand wird nicht angefasst');
  });
});

test('Wolke: Sitzung abgelaufen beim Hochladen → abgemeldet; danach keine Netzaufrufe mehr', async () => {
  await mitUmgebung({ idlechurch_spielstand_speichern: { fehler: 'sitzung' } }, async (umg) => {
    const { w } = einrichten();
    w.geaendert(); w.hintergrund();
    await warten();
    assert.equal(w.angemeldet(), false);
    assert.equal(w.ansicht.meldung, 'sitzung');
    const vorher = umg.aufrufe.length;
    w.geaendert(); w.hintergrund(); await w.vordergrund(1);
    assert.equal(umg.aufrufe.length, vorher);
  });
});

test('Wolke: Sitzung abgelaufen beim ersten Login-Abgleich → abgemeldet', async () => {
  await mitUmgebung({ ...ANMELDEN, idlechurch_spielstand_laden: { fehler: 'sitzung' } }, async () => {
    const { w } = einrichten({ konto: null });
    await w.aktion('anmelden', LOGIN);
    assert.equal(w.angemeldet(), false);
    assert.equal(w.ansicht.meldung, 'sitzung');
  });
});

test('Wolke: Anmelden – leere/falsche Eingaben zeigen Codes, kein Konto', async () => {
  await mitUmgebung({ idlechurch_anmelden: { fehler: 'falsch' } }, async (umg) => {
    const { w } = einrichten({ konto: null });
    await w.aktion('anmelden', { name: '', passwort: '' });
    assert.equal(w.ansicht.meldung, 'falsch');
    assert.equal(umg.aufrufe.length, 0, 'leere Eingabe geht gar nicht erst ins Netz');
    await w.aktion('anmelden', { name: 'Lukas', passwort: 'x' });
    assert.equal(w.ansicht.meldung, 'falsch');
    assert.equal(w.angemeldet(), false);
    assert.equal(w.ansicht.laedt, false);
  });
});

test('Wolke: Anmelden offline → Meldung offline, nicht hängen bleiben', async () => {
  await mitUmgebung({ idlechurch_anmelden: 'offline' }, async () => {
    const { w } = einrichten({ konto: null });
    await w.aktion('anmelden', LOGIN);
    assert.equal(w.ansicht.meldung, 'offline');
    assert.equal(w.ansicht.laedt, false);
    assert.equal(w.angemeldet(), false);
  });
});

test('Wolke: Abmelden lädt Geändertes hoch, meldet am Server ab, löscht nur das Konto', async () => {
  await mitUmgebung({
    idlechurch_spielstand_speichern: { ok: true, stand_zeit: 9 },
    idlechurch_abmelden: null,
  }, async (umg) => {
    const { w } = einrichten();
    w.geaendert();
    await w.aktion('abmelden');
    assert.deepEqual(umg.aufrufe.map((a) => a.name), ['idlechurch_spielstand_speichern', 'idlechurch_abmelden']);
    assert.equal(w.angemeldet(), false);
    assert.equal(kontoLaden(), null);
  });
});

test('Wolke: E-Mail-Weg ist ab 0.36.0 entfernt – alte E-Mail-Aktionen tun nichts', async () => {
  await mitUmgebung({}, async (umg) => {
    const { w } = einrichten({ konto: null });
    w.aktion('weg-email');
    assert.equal(w.ansicht.schritt, 'start');
    await w.aktion('code-senden', { email: 'a@b.de' });
    assert.equal(umg.aufrufe.length, 0);
    w.aktion('weg-passwort');
    assert.equal(w.ansicht.schritt, 'passwort');
    w.aktion('zurueck');
    assert.equal(w.ansicht.schritt, 'start');
  });
});

test('Wolke: pausiert (Spiel in anderem Fenster, B12) → kein Hochladen, kein Abgleich', async () => {
  await mitUmgebung({
    idlechurch_spielstand_laden: { spielstand: STAND_WOLKE, stand_zeit: 100, benutzername: 'Lukas' },
    idlechurch_spielstand_speichern: { ok: true, stand_zeit: 777 },
  }, async (umg) => {
    const { w, protokoll } = einrichten();
    w.pausieren();
    w.geaendert();
    await w.start(250);
    await w.vordergrund(250);
    w.hintergrund();
    assert.equal(umg.aufrufe.length, 0);
    assert.equal(protokoll.uebernommen.length, 0);
  });
});

// ab 0.56.0 (Wunsch Lukas): Server-Sicherungen selbst zurückholen
test('Wolke: Sicherungen – Liste laden, wählen, Sicherheitsabfrage, zurückholen übernimmt den Stand mit eigener Meldung', async () => {
  const liste = [{ id: 12, erstellt: 1_800_000_000_000, prestige: 9, karten: 4 }, { id: 11, erstellt: 1_799_000_000_000, prestige: 8, karten: 3 }];
  await mitUmgebung({
    idlechurch_sicherungen_liste: { liste },
    idlechurch_sicherung_zurueckholen: (b) => (b.p_id === 12 ? { ok: true, spielstand: STAND_WOLKE, stand_zeit: 777 } : { fehler: 'keine_sicherung' }),
  }, async (umg) => {
    const { w, protokoll } = einrichten();
    await w.aktion('sicherungen');
    assert.equal(w.ansicht.schritt, 'sicherungen');
    assert.deepEqual(w.ansicht.sicherungen, liste);
    w.aktion('sicherung-waehlen:12');
    assert.equal(w.ansicht.schritt, 'sicherung-frage');
    assert.equal(w.ansicht.sicherung.id, 12);
    assert.deepEqual(protokoll.uebernommen, [], 'erst nach „Ja“');
    await w.aktion('sicherung-ja');
    assert.deepEqual(protokoll.uebernommen, [STAND_WOLKE]);
    assert.equal(kontoLaden().wolkeZeit, 777);
    assert.equal(wolkeMeldungHolen(), 'zurueck');
    assert.ok(umg.aufrufe.some((a) => a.name === 'idlechurch_sicherung_zurueckholen' && a.body.p_id === 12 && a.body.p_token === TOKEN));
  });
});

test('Wolke: Sicherungen – unbekannte Sicherung, Zurück und Sitzung abgelaufen', async () => {
  await mitUmgebung({
    idlechurch_sicherungen_liste: { liste: [{ id: 5, erstellt: 1, prestige: 1, karten: 0 }] },
    idlechurch_sicherung_zurueckholen: { fehler: 'keine_sicherung' },
  }, async () => {
    const { w, protokoll } = einrichten();
    await w.aktion('sicherungen');
    w.aktion('sicherung-waehlen:99'); // gibt es nicht → bleibt in der Liste
    assert.equal(w.ansicht.schritt, 'sicherungen');
    w.aktion('sicherung-waehlen:5');
    await w.aktion('sicherung-ja');
    assert.equal(w.ansicht.meldung, 'keine_sicherung');
    assert.deepEqual(protokoll.uebernommen, []);
    w.aktion('zurueck');
    assert.equal(w.ansicht.schritt, 'start');
    assert.equal(w.ansicht.sicherungen, null);
  });
  await mitUmgebung({ idlechurch_sicherungen_liste: { fehler: 'sitzung' } }, async () => {
    const { w } = einrichten();
    await w.aktion('sicherungen');
    assert.equal(w.angemeldet(), false);
  });
});

// ---------- 1.5.3: Admin-Eingriff ----------
test('1.5.3: Admin hat den Stand gesetzt → Gerät übernimmt ohne Frage, auch bei weniger Prestige; nur einmal je Eingriff', async () => {
  const wenig = { lauf: { ministries: {} }, dauerhaft: { prestige: 1, segen: 5, karten: {}, mitarbeiter: {} }, zuletzt: 400 };
  await mitUmgebung({
    idlechurch_spielstand_laden: { spielstand: wenig, stand_zeit: 300, benutzername: 'Lukas', admin_zeit: 250 },
    idlechurch_spielstand_speichern: { ok: true, stand_zeit: 2000 },
  }, async (umg) => {
    const { w, protokoll } = einrichten();
    await w.start(900); // lokal neuer und mehr Prestige (3 > 1) – trotzdem gewinnt der Admin-Stand
    assert.deepEqual(protokoll.uebernommen, [wenig]);
    assert.equal(w.ansicht.frage, null, 'keine Auswahl');
    assert.equal(kontoLaden().adminFertig, 250);
    assert.equal(kontoLaden().wolkeZeit, 300);
    assert.equal(speichernAufrufe(umg).length, 0);
  });
  await mitUmgebung({
    idlechurch_spielstand_laden: { spielstand: wenig, stand_zeit: 300, benutzername: 'Lukas', admin_zeit: 250 },
    idlechurch_spielstand_speichern: { ok: true, stand_zeit: 2000 },
  }, async (umg) => {
    const { w, protokoll } = einrichten({ konto: { token: TOKEN, benutzername: 'Lukas', wolkeZeit: 300, gesichert: 0, frage: false, adminFertig: 250 } });
    await w.start(900);
    assert.equal(protokoll.uebernommen.length, 0, 'derselbe Eingriff wird nicht nochmal übernommen');
    assert.equal(speichernAufrufe(umg).length, 1, 'normal weiter hochladen');
  });
});

test('1.5.3: offene Frage + Admin-Eingriff → Frage weg, Admin-Stand übernommen', async () => {
  await mitUmgebung({
    idlechurch_spielstand_laden: { spielstand: STAND_ALT, stand_zeit: 300, benutzername: 'Lukas', admin_zeit: 250 },
  }, async (umg) => {
    const { w, protokoll } = einrichten({ konto: { token: TOKEN, benutzername: 'Lukas', wolkeZeit: 100, gesichert: 0, frage: true } });
    await w.start(900);
    assert.deepEqual(protokoll.uebernommen, [STAND_ALT]);
    assert.equal(kontoLaden().frage, false);
    assert.equal(speichernAufrufe(umg).length, 0);
  });
});

test('1.5.4: Server antwortet gesperrt → Konto-Stand wird geholt, auch wenn der Eingriff schon übernommen war', async () => {
  const wenig = { lauf: { ministries: {} }, dauerhaft: { prestige: 1, segen: 5, karten: {}, mitarbeiter: {} }, zuletzt: 400 };
  await mitUmgebung({
    idlechurch_spielstand_laden: { spielstand: wenig, stand_zeit: 300, benutzername: 'Lukas', admin_zeit: 250 },
    idlechurch_spielstand_speichern: { fehler: 'gesperrt', stand_zeit: 300 },
  }, async (umg) => {
    const { w, protokoll } = einrichten({ konto: { token: TOKEN, benutzername: 'Lukas', wolkeZeit: 300, gesichert: 0, frage: false, adminFertig: 250 } });
    await w.start(900); // lokal neuer → hochladen → gesperrt → Konto-Stand holen
    assert.deepEqual(protokoll.uebernommen, [wenig]);
    assert.equal(protokoll.admin, 'admin', 'als Admin-Stand übernommen');
    assert.equal(speichernAufrufe(umg).length, 1, 'kein Dauer-Hochladen');
  });
});

test('1.5.5: Server antwortet zu_schnell → Konto-Stand wird geholt (Art tempo), kein Dauer-Hochladen; ohne Admin-Eingriff', async () => {
  const wenig = { lauf: { ministries: {} }, dauerhaft: { prestige: 1, segen: 5, karten: {}, mitarbeiter: {} }, zuletzt: 400 };
  await mitUmgebung({
    idlechurch_spielstand_laden: { spielstand: wenig, stand_zeit: 100, benutzername: 'Lukas', admin_zeit: null },
    idlechurch_spielstand_speichern: { fehler: 'zu_schnell', stand_zeit: 100 },
  }, async (umg) => {
    const { w, protokoll } = einrichten();
    await w.start(900);
    assert.deepEqual(protokoll.uebernommen, [wenig]);
    assert.equal(protokoll.admin, 'tempo');
    assert.equal(kontoLaden().adminFertig, 0, 'kein Admin-Merker');
    assert.equal(speichernAufrufe(umg).length, 1);
  });
});
