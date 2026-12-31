// ARCHITEKTUR: Umzug auf idlechurch.de (ab 1.9.0, Wunsch Lukas 17.12.2026: „das guiding muss perfekt und intuitiv sein.
// wenn jemand zwischendurch abbricht muss alles trotzdem klappen“). Läuft in js/start.js vor dem Spiel.
//
// Alte Adresse (twoyears777.github.io, Schalter 'umzug' bzw. 'umzugpflicht'):
//   Ankündigung → „Jetzt umziehen“ → (1) Gerätespeicher mit Code auf den Server → (2) Knopf öffnet idlechurch.de?umzug=CODE,
//   Code steht zum Abtippen daneben → sobald abgeholt: „Umzug geschafft“ + altes Symbol löschen. „Später“: 12 h Ruhe.
// Neue Adresse (idlechurch.de, ohne Schalter):
//   ?umzug=CODE → Stand holen und einspielen (bisheriger Stand dieses Geräts → „Spielstand retten“) → neu laden →
//   (3) Anleitung „Zum Home-Bildschirm“ → in der neuen App: „Willkommen im neuen Zuhause“ + altes Symbol löschen.
//   Leere neue App ohne Code (iPhone: App und Safari haben getrennte Speicher) → Code eingeben oder „Ich bin neu“.
// Abbrüche: Der Code bleibt 60 Tage gültig und kann beliebig oft abgeholt werden; jeder Schritt erkennt am Merker, wo es
// weitergeht. Ein Fehler hier darf das Spiel nie blockieren (start.js startet dann normal).
// → umzugVorStart(ladeEnde): Promise<true> = Spiel starten, sonst bleibt die Umzugs-Seite (bzw. die Seite lädt neu).
import { UMZUG } from './inhalte/umzug.js';
import { TEXTE } from './inhalte/texte.js';
import {
  hostArt, codeAusAdresse, codeAnzeigen, codeGueltig, codeSauber, neuerLink, plattform, altBildschirm, neuBildschirm,
  standInfo, importEntscheiden, manifestMitCode, ausAppLink, dankFaellig,
} from './logik/umzug.js';
import * as sys from './system/umzug.js';
import { umzugSeite, umzugSchliessen } from './ansicht/umzug.js';
import { sitzung, lokal, merken } from './logik/ablage.js';

let SYMBOL = UMZUG.symbolAlt; // Seiten-Symbol; auf der neuen Adresse das neue (symboleSetzen)
const BROWSER_SITZUNG = 'idlechurch_umzug_browser'; // sessionStorage: „Erst mal im Browser spielen“ gilt bis zum Schließen
const FENSTER_SITZUNG = 'idlechurch_umzug_fenster'; // sessionStorage (ab 1.9.2): Seite läuft im Fenster über der alten App
const T = () => TEXTE.umzug;
const homebildschirm = () => !!(globalThis.navigator?.standalone || globalThis.matchMedia?.('(display-mode: standalone)')?.matches);
const neuLaden = () => { location.replace(location.href); return new Promise(() => {}); };
// Schritte je nach Gerät (ab 1.9.2): 'ios-app' | 'ios' | 'android-app' | 'android' | 'computer'
function geraet() {
  const p = plattform(navigator.userAgent, navigator.maxTouchPoints);
  const basis = p.startsWith('ios') ? 'ios' : p;
  return basis !== 'computer' && homebildschirm() ? `${basis}-app` : basis;
}

async function kopieren(text) {
  try { await navigator.clipboard.writeText(text); return true; } catch { /* alter Weg */ }
  try {
    const f = document.createElement('textarea');
    f.value = text; f.setAttribute('readonly', ''); f.style.position = 'fixed'; f.style.opacity = '0';
    document.body.appendChild(f); f.select(); const ok = document.execCommand('copy'); f.remove(); return ok;
  } catch { return false; }
}
function kopierKnopf(text, wert) {
  return { text, art: 'neben', aktion: async (b) => { if (await kopieren(wert)) { b.textContent = T().kopiert; setTimeout(() => { b.textContent = text; }, 1800); } } };
}

export async function umzugVorStart(ladeEnde = () => {}) {
  const art = hostArt(location.hostname);
  if (!art) return true;
  if (art === 'neu') symboleSetzen();
  const zeigen = (seite) => { ladeEnde(); return umzugSeite(seite); };
  return art === 'neu' ? neuStart(zeigen) : altStart(zeigen);
}

// ---------------- alte Adresse ----------------
async function altStart(zeigen) {
  const { schalterAn } = await import('./logik/schalter.js');
  const pflicht = schalterAn('umzugpflicht');
  if (!pflicht && !schalterAn('umzug')) return true;
  const m = sys.altMerker();
  if (m?.code && !m.angekommen) await sys.abgeholtPruefen(UMZUG.statusWartenMs);
  let hatStand = false;
  try { hatStand = !!lokal()?.getItem('idlechurch_dauerhaft'); } catch { hatStand = false; }
  const start = altBildschirm(sys.altMerker(), Date.now(), pflicht, hatStand);
  if (!start) return true;
  // ab 1.9.2: nichts mitzunehmen (neuer Spieler, gelöschter Speicher) → im Browser direkt weiter, in der App ein Hinweis
  if (start === 'leer' && !homebildschirm()) { location.replace(neuerLink(null, location.search)); return new Promise(() => {}); }

  return new Promise((fertig) => {
    const g = geraet();
    const ausApp = g.endsWith('-app');
    const link = (code) => neuerLink(code, location.search, UMZUG, ausApp);
    const computer = g === 'computer';
    let pruefung = null;
    let stand = start; // was gerade gezeigt wird: 'bereit' | 'fast' | 'umgezogen' | …
    const pruefenStopp = () => {
      if (pruefung) { clearInterval(pruefung); document.removeEventListener('visibilitychange', pruefenJetzt); pruefung = null; }
    };
    const pruefenStart = () => {
      pruefenStopp();
      pruefung = setInterval(pruefenJetzt, 5000);
      document.addEventListener('visibilitychange', pruefenJetzt);
    };
    async function pruefenJetzt() {
      if (document.hidden) return;
      const a = await sys.abgeholtPruefen(UMZUG.statusWartenMs);
      if (!a) return;
      if (a.angekommen) { pruefenStopp(); umgezogen(); } else if (a.abgeholt && stand !== 'fast') fast();
    }
    const weiterspielen = () => {
      pruefenStopp();
      sys.altMerkerSetzen({ spaeterBis: Date.now() + UMZUG.spaeterStunden * 3600000 });
      umzugSchliessen();
      fertig(true);
    };
    const t = T();
    const spaeter = !pflicht && { text: t.knopfSpaeter, art: 'leise', aktion: weiterspielen };
    // genaue Schritte + Code (Schritt 2 und „fast geschafft“)
    const weg = (code, fertigBis) => [
      { art: 'liste', punkte: t.so[g], fertig: fertigBis },
      { art: 'wichtig', text: computer ? t.wichtigComputer : t.wichtig },
      { art: 'code', titel: t.codeTitel, code: codeAnzeigen(code), text: t.codeText, knopf: kopierKnopf(t.knopfKopieren, codeAnzeigen(code)) },
    ];

    function ankuendigung() {
      stand = 'ankuendigung';
      zeigen({
        symbol: SYMBOL, titel: t.titel,
        teile: [
          { art: 'gross', text: t.einleitung },
          { art: 'text', text: t.grund },
          { art: 'liste', titel: t.schritteTitel, punkte: t.schritte },
          { art: 'gut', text: t.dankHinweis(UMZUG.dankSegen) },
          { art: 'leise', text: t.dauer },
        ],
        knoepfe: [{ text: t.knopfJetzt, aktion: packen }, spaeter],
      });
    }

    async function packen() {
      pruefenStopp();
      stand = 'packen';
      zeigen({ symbol: SYMBOL, schritt: t.schritt(1), titel: t.titel, teile: [{ art: 'laden', text: t.packen }] });
      try {
        bereit(await sys.ablegen());
      } catch {
        zeigen({
          symbol: SYMBOL, schritt: t.schritt(1), titel: t.titel, teile: [{ art: 'fehler', text: t.packenFehler }],
          knoepfe: [{ text: t.knopfNochmal, aktion: packen }, { text: t.knopfZurueck, art: 'leise', aktion: ankuendigung }],
        });
      }
    }

    function bereit(code) {
      stand = 'bereit';
      zeigen({
        symbol: SYMBOL, schritt: t.schritt(2), titel: t.bereitTitel,
        teile: [{ art: 'text', text: t.bereitText }, ...weg(code, 0), { art: 'leise', text: t.bereitWarten }],
        knoepfe: [{ text: t.knopfOeffnen, href: link(code) }, spaeter],
      });
      pruefenStart();
    }

    // Stand abgeholt, aber noch nicht in der neuen App (z. B. nur im Fenster über der alten App geöffnet)
    function fast() {
      stand = 'fast';
      const code = sys.altMerker()?.code;
      zeigen({
        symbol: SYMBOL, schritt: t.schritt(3), titel: t.fastTitel,
        teile: [{ art: 'gut', text: t.fastText }, ...weg(code, 0), { art: 'leise', text: t.fastWarten }],
        knoepfe: [
          { text: t.knopfOeffnen, href: link(code) },
          { text: t.knopfNeuEinpacken, art: 'neben', aktion: packen },
          spaeter,
        ],
      });
      pruefenStart();
    }

    function umgezogen() {
      stand = 'umgezogen';
      pruefenStopp();
      zeigen({
        symbol: SYMBOL, titel: t.umgezogenTitel,
        teile: [
          { art: 'gut', text: t.umgezogenText },
          !computer && { art: 'liste', titel: t.loeschenTitel, punkte: t.loeschen },
          !computer && { art: 'leise', text: t.loeschenHinweis },
          !pflicht && { art: 'leise', text: t.hierWeiterHinweis },
        ].filter(Boolean),
        knoepfe: [
          { text: t.knopfZuNeu, href: neuerLink(null, location.search) },
          !pflicht && { text: t.knopfHierWeiter, art: 'leise', aktion: weiterspielen },
        ],
      });
    }

    // Kein Spielstand hier (nur in der Homebildschirm-App, im Browser geht es direkt weiter)
    function leer() {
      stand = 'leer';
      zeigen({
        symbol: SYMBOL, titel: t.leerTitel,
        teile: [{ art: 'text', text: t.leerText }, { art: 'liste', punkte: t.so[g] }, { art: 'wichtig', text: t.wichtig }, { art: 'leise', text: t.leerKonto }],
        knoepfe: [{ text: t.knopfOeffnen, href: link(null) }, spaeter],
      });
    }

    if (start === 'umgezogen') umgezogen();
    else if (start === 'fast') fast();
    else if (start === 'leer') leer();
    else ankuendigung();
  });
}

// ---------------- neue Adresse ----------------
async function neuStart(zeigen) {
  const code = codeAusAdresse(location.search, location.hash);
  const m = sys.neuMerker();
  const app = homebildschirm();
  // ab 1.9.2: ?aus=app → Seite läuft im Fenster über der alten App. Merken (nur dieses Fenster) und aus der Adresse nehmen,
  // damit „In Safari/Chrome öffnen“ die normale Adresse (mit Code) mitnimmt.
  if (ausAppLink(location.search)) {
    merken(FENSTER_SITZUNG, '1', sitzung());
    try { history.replaceState(history.state, '', neuerLink(code, location.search).replace(UMZUG.neueAdresse, location.pathname) + location.hash); } catch { /* Adresse nicht änderbar: Startlink bleibt stehen, die App läuft trotzdem */ }
  }
  // ab 1.20.7 (iPhone-Abstürze, Messung Lukas 21.12.2026: die über den Umzug angelegte Homebildschirm-App stürzt ständig ab,
  // eine normal angelegte nicht): Die Umzugs-App startet immer mit ?umzug=CODE. Ist der Stand schon eingespielt, den Code aus
  // der Adresse nehmen – die App läuft dann auf derselben Adresse wie eine normal angelegte. data-startlink nur für die
  // Absturz-Meldung (js/system/absturz.js, vorübergehend).
  if (code && m?.code === code && m.importiert) {
    try { document.documentElement.dataset.startlink = 'umzug'; } catch { /* nur Diagnose-Hinweis für die Absturz-Meldung */ }
    try { history.replaceState(history.state, '', neuerLink(null, location.search).replace(UMZUG.neueAdresse, location.pathname) + location.hash); } catch { /* Adresse nicht änderbar: Startlink bleibt stehen, die App läuft trotzdem */ }
  }
  // In der neuen App (bzw. am Computer fertig) angekommen → alte Seite darf „geschafft“ sagen; offline: beim nächsten Start nochmal
  if (m?.code && m.importiert && !m.gemeldet && (app || m.fertig)) melden(m.code);
  if (code && !(m?.code === code && m.importiert)) return holen(zeigen, code, false);
  const b = neuBildschirm(m, app);
  if (b === 'geschafft') return geschafft(zeigen);
  let imBrowser = false;
  try { imBrowser = sitzung()?.getItem(BROWSER_SITZUNG) === '1'; } catch { imBrowser = false; }
  if (b === 'installieren' && !imBrowser) return installieren(zeigen, m.code);
  let hatStand = false;
  try { hatStand = !!lokal()?.getItem('idlechurch_dauerhaft'); } catch { hatStand = false; }
  // ab 1.9.2 auch im Browser: wer ohne Code und ohne Spielstand kommt, kann seinen Code eingeben oder neu anfangen
  // ab 1.35.0 (Wunsch Lukas 31.12.2026, Einstieg): mit Schalter 'einstieg' landen Neue direkt im Spiel – das Fenster mit dem
  // Umzugs-Code war der erste Eindruck für ganz neue Spieler. Wer umzieht, kommt über den Link der alten App (mit Code).
  if (!code && !hatStand && !m) {
    if (await einstiegAn()) { sys.neuMerkerSetzen({ fertig: true, neu: true }); return true; }
    return willkommen(zeigen);
  }
  return true;
}
async function einstiegAn() {
  try { const { schalterAn } = await import('./logik/schalter.js'); return schalterAn('einstieg'); } catch { return false; }
}

function melden(code) {
  sys.angekommenMelden(code).then((ok) => { if (ok) sys.neuMerkerErgaenzen({ gemeldet: true }); });
}

// Stand mit Code holen und einspielen; ausWillkommen: Fehler zurück zur Code-Eingabe
async function holen(zeigen, code, ausWillkommen) {
  const t = T();
  zeigen({ symbol: SYMBOL, titel: t.titel, teile: [{ art: 'laden', text: t.holen }] });
  let paket;
  try {
    paket = await sys.holen(code);
  } catch {
    return new Promise((fertig) => zeigen({
      symbol: SYMBOL, titel: t.titel, teile: [{ art: 'fehler', text: t.holenOffline }],
      knoepfe: [
        { text: t.knopfNochmal, aktion: () => holen(zeigen, code, ausWillkommen).then(fertig) },
        ausWillkommen && { text: t.knopfZurueck, art: 'leise', aktion: () => willkommen(zeigen).then(fertig) },
      ],
    }));
  }
  if (paket.fehler) {
    const text = paket.fehler === 'unbekannt' ? t.holenUnbekannt : t.holenKaputt;
    return willkommen(zeigen, text, codeAnzeigen(code));
  }
  const hier = standInfo(sys.speicherEintraege());
  const mit = standInfo(paket.eintraege);
  const nurMerken = () => { sys.neuMerkerSetzen({ code, importiert: Date.now(), fertig: false }); return neuLaden(); };
  const einspielen = () => {
    if (sys.einspielen(paket.eintraege, code)) return neuLaden();
    return willkommen(zeigen, t.holenKaputt, codeAnzeigen(code));
  };
  const wahl = importEntscheiden(hier, mit);
  if (wahl === 'uebernehmen') return einspielen();
  if (wahl === 'gleich') return nurMerken();
  if (wahl === 'bestaetigen') {
    return new Promise((fertig) => zeigen({
      symbol: SYMBOL, titel: t.bestaetigenTitel,
      teile: [{ art: 'text', text: t.bestaetigenText }, { art: 'karte', teile: [{ art: 'gross', text: t.standKonto(mit.konto, mit.prestige) }] }],
      knoepfe: [{ text: t.knopfJa, aktion: () => einspielen().then(fertig) }, { text: t.knopfNein, art: 'neben', aktion: () => willkommen(zeigen).then(fertig) }],
    }));
  }
  return new Promise((fertig) => zeigen({
    symbol: SYMBOL, titel: t.fragenTitel,
    teile: [{ art: 'text', text: t.fragenText }, { art: 'karte', teile: [{ art: 'gross', text: t.standMit(mit.prestige) }] },
      { art: 'karte', teile: [{ art: 'gross', text: t.standHier(hier.prestige) }] }],
    knoepfe: [{ text: t.knopfMit, aktion: () => einspielen().then(fertig) }, { text: t.knopfHier, art: 'neben', aktion: () => nurMerken() }],
  }));
}

// Schritt 3: Anleitung „Zum Home-Bildschirm“ (je nach Gerät)
function installieren(zeigen, code) {
  const t = T();
  manifestTauschen(code);
  const p = plattform(navigator.userAgent, navigator.maxTouchPoints);
  let imFenster = false;
  try { imFenster = sitzung()?.getItem(FENSTER_SITZUNG) === '1'; } catch { imFenster = false; }
  const fensterText = imFenster && (p.startsWith('ios') ? t.fenster.ios : p === 'android' ? t.fenster.android : '');
  return new Promise((fertig) => {
    const imBrowser = () => {
      merken(BROWSER_SITZUNG, '1', sitzung());
      umzugSchliessen();
      fertig(true);
    };
    const computerFertig = () => { sys.neuMerkerErgaenzen({ fertig: true }); melden(code); umzugSchliessen(); fertig(true); };
    let installiert = false;
    const seite = () => zeigen({
      symbol: SYMBOL, schritt: t.schritt(3), titel: t.installierenTitel,
      teile: [
        { art: 'liste', punkte: TEXTE.umzug.schritte, fertig: 2 },
        installiert ? { art: 'gut', text: t.installiertText } : { art: 'text', text: t.installierenText },
        fensterText && !installiert && { art: 'wichtig', text: fensterText },
        { art: 'liste', punkte: t.anleitung[p] },
        p === 'ios-safari' && !fensterText && { art: 'leise', text: t.iosKeinSafari },
        p !== 'computer' && { art: 'wichtig', text: t.installierenWichtig },
        p !== 'computer' && { art: 'code', titel: t.codeTitel, code: codeAnzeigen(code), text: t.installierenCode, knopf: kopierKnopf(t.knopfKopieren, codeAnzeigen(code)) },
      ].filter(Boolean),
      knoepfe: [
        p === 'android' && installBitte && !installiert && { text: t.knopfInstallieren, aktion: async () => {
          try { installBitte.prompt(); const w = await installBitte.userChoice; if (w?.outcome === 'accepted') { installiert = true; installBitte = null; seite(); } } catch { /* Anleitung bleibt */ }
        } },
        p === 'ios-anders' && kopierKnopf(t.knopfLinkKopieren, neuerLink(code)),
        p === 'computer' ? { text: t.knopfComputerWeiter, aktion: computerFertig } : { text: t.knopfImBrowser, art: 'leise', aktion: imBrowser },
      ].filter(Boolean),
    });
    seite();
  });
}

// In der neuen Homebildschirm-App angekommen
function geschafft(zeigen) {
  const t = T();
  const m = sys.neuMerker();
  if (m?.code && !m.gemeldet) melden(m.code);
  let dauerhaft = null;
  try { dauerhaft = JSON.parse(lokal()?.getItem('idlechurch_dauerhaft') || 'null'); } catch { dauerhaft = null; }
  const dank = dankFaellig(m, dauerhaft);
  return new Promise((fertig) => zeigen({
    symbol: SYMBOL, titel: t.geschafftTitel,
    teile: [{ art: 'gut', text: t.geschafftText }, dank && { art: 'gut', text: t.geschafftDank(dank) },
      { art: 'liste', titel: t.loeschenTitel, punkte: t.loeschen }, { art: 'leise', text: t.loeschenHinweis }].filter(Boolean),
    knoepfe: [{ text: t.knopfLos, aktion: () => { sys.neuMerkerErgaenzen({ fertig: true }); umzugSchliessen(); fertig(true); } }],
  }));
}

// Leere neue App: Code eingeben oder neu starten
function willkommen(zeigen, fehler = '', wert = '') {
  const t = T();
  return new Promise((fertig) => {
    let eingabe = wert;
    const los = () => {
      if (!codeGueltig(eingabe)) return seite(t.codeFalsch);
      return holen(zeigen, codeSauber(eingabe), true).then(fertig);
    };
    const seite = (meldung) => zeigen({
      symbol: SYMBOL, titel: t.willkommenTitel,
      teile: [
        { art: 'text', text: t.willkommenText },
        meldung && { art: 'fehler', text: meldung },
        { art: 'eingabe', platzhalter: t.eingabePlatzhalter, wert: eingabe, beiEingabe: (w) => { eingabe = w; }, beiEnter: (w) => { eingabe = w; los(); },
          knopf: { text: t.knopfEinfuegen, aktion: async (input) => {
            try { const w = await navigator.clipboard.readText(); if (w) { input.value = codeAnzeigen(w.trim()); eingabe = input.value; } } catch { input.focus(); }
          } } },
        { art: 'leise', text: t.loginHinweis },
      ].filter(Boolean),
      knoepfe: [
        { text: t.knopfCodeLos, aktion: los },
        { text: t.knopfNeu, art: 'leise', aktion: () => { sys.neuMerkerSetzen({ fertig: true, neu: true }); umzugSchliessen(); fertig(true); } },
      ],
    });
    seite(fehler);
  });
}

// Android: Installations-Bitte des Browsers merken (nur auf der neuen Adresse, nur während der Anleitung genutzt)
let installBitte = null;
if (hostArt(globalThis.location?.hostname) === 'neu') {
  globalThis.addEventListener?.('beforeinstallprompt', (e) => {
    if (sys.neuMerker()?.importiert && !sys.neuMerker()?.fertig) { e.preventDefault(); installBitte = e; }
  });
}

// iPhone: neue Homebildschirm-App hat einen eigenen Speicher → Code im Start-Link mitgeben (Manifest mit start_url ?umzug=CODE).
// Klappt das nicht, startet die App mit dem Link dieser Seite (enthält den Code auch) oder fragt nach dem Code.
async function manifestTauschen(code) {
  try {
    const link = document.querySelector('link[rel="manifest"]');
    if (!link) return;
    const roh = await (await fetch(UMZUG.manifestNeu)).json();
    link.href = 'data:application/manifest+json,' + encodeURIComponent(JSON.stringify(manifestMitCode(roh, code)));
  } catch { /* Standard-Manifest bleibt */ }
}

// Neue Adresse: neues App-Symbol (Apple-Symbol, Favicon, Manifest), die alte Adresse behält das alte (gleiche Dateien aus main)
function symboleSetzen() {
  SYMBOL = UMZUG.symbolApple;
  const setzen = (rel, href) => { const l = document.querySelector(`link[rel="${rel}"]`); if (l) l.setAttribute('href', href); };
  setzen('apple-touch-icon', UMZUG.symbolApple);
  setzen('icon', UMZUG.symbolKlein);
  setzen('manifest', UMZUG.manifestNeu);
}
