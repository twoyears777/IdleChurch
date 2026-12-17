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
  standInfo, importEntscheiden, manifestMitCode,
} from './logik/umzug.js';
import * as sys from './system/umzug.js';
import { umzugSeite, umzugSchliessen } from './ansicht/umzug.js';
import { sitzung, lokal } from './logik/ablage.js';

let SYMBOL = UMZUG.symbolAlt; // Seiten-Symbol; auf der neuen Adresse das neue (symboleSetzen)
const BROWSER_SITZUNG = 'idlechurch_umzug_browser'; // sessionStorage: „Erst mal im Browser spielen“ gilt bis zum Schließen
const T = () => TEXTE.umzug;
const homebildschirm = () => !!(globalThis.navigator?.standalone || globalThis.matchMedia?.('(display-mode: standalone)')?.matches);
const neuLaden = () => { location.replace(location.href); return new Promise(() => {}); };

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
  if (m?.code && !m.abgeholt) await sys.abgeholtPruefen(UMZUG.statusWartenMs);
  const start = altBildschirm(sys.altMerker(), Date.now(), pflicht);
  if (!start) return true;

  return new Promise((fertig) => {
    let pruefung = null;
    const pruefenStopp = () => {
      if (pruefung) { clearInterval(pruefung); document.removeEventListener('visibilitychange', pruefenJetzt); pruefung = null; }
    };
    async function pruefenJetzt() {
      if (document.hidden) return;
      if (await sys.abgeholtPruefen(UMZUG.statusWartenMs)) { pruefenStopp(); umgezogen(); }
    }
    const weiterspielen = () => {
      pruefenStopp();
      sys.altMerkerSetzen({ spaeterBis: Date.now() + UMZUG.spaeterStunden * 3600000 });
      umzugSchliessen();
      fertig(true);
    };
    const t = T();

    function ankuendigung() {
      zeigen({
        symbol: SYMBOL, titel: t.titel,
        teile: [
          { art: 'gross', text: t.einleitung },
          { art: 'text', text: t.grund },
          { art: 'liste', titel: t.schritteTitel, punkte: t.schritte },
          { art: 'leise', text: t.dauer },
        ],
        knoepfe: [{ text: t.knopfJetzt, aktion: packen }, !pflicht && { text: t.knopfSpaeter, art: 'leise', aktion: weiterspielen }],
      });
    }

    async function packen() {
      pruefenStopp();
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
      const link = neuerLink(code, location.search);
      zeigen({
        symbol: SYMBOL, schritt: t.schritt(2), titel: t.bereitTitel,
        teile: [
          { art: 'liste', punkte: t.schritte, fertig: 1 },
          { art: 'text', text: t.bereitText },
          { art: 'code', titel: t.codeTitel, code: codeAnzeigen(code), text: t.codeText, knopf: kopierKnopf(t.knopfKopieren, codeAnzeigen(code)) },
          { art: 'leise', text: t.bereitWarten },
        ],
        knoepfe: [{ text: t.knopfOeffnen, href: link }, !pflicht && { text: t.knopfSpaeter, art: 'leise', aktion: weiterspielen }],
      });
      pruefenStopp();
      pruefung = setInterval(pruefenJetzt, 5000);
      document.addEventListener('visibilitychange', pruefenJetzt);
    }

    function umgezogen() {
      const code = sys.altMerker()?.code;
      zeigen({
        symbol: SYMBOL, titel: t.umgezogenTitel,
        teile: [
          { art: 'gut', text: t.umgezogenText },
          { art: 'liste', titel: t.loeschenTitel, punkte: t.loeschen },
          { art: 'leise', text: t.loeschenHinweis },
          !pflicht && { art: 'leise', text: t.hierWeiterHinweis },
        ].filter(Boolean),
        knoepfe: [
          { text: t.knopfZuNeu, href: neuerLink(code, location.search) },
          { text: t.knopfNochmalUmziehen, art: 'neben', aktion: packen },
          !pflicht && { text: t.knopfHierWeiter, art: 'leise', aktion: weiterspielen },
        ],
      });
    }

    if (start === 'umgezogen') umgezogen(); else ankuendigung();
  });
}

// ---------------- neue Adresse ----------------
function neuStart(zeigen) {
  const code = codeAusAdresse(location.search, location.hash);
  const m = sys.neuMerker();
  const app = homebildschirm();
  if (code && !(m?.code === code && m.importiert)) return holen(zeigen, code, false);
  const b = neuBildschirm(m, app);
  if (b === 'geschafft') return geschafft(zeigen);
  let imBrowser = false;
  try { imBrowser = sitzung()?.getItem(BROWSER_SITZUNG) === '1'; } catch { imBrowser = false; }
  if (b === 'installieren' && !imBrowser) return installieren(zeigen, m.code);
  let hatStand = false;
  try { hatStand = !!lokal()?.getItem('idlechurch_dauerhaft'); } catch { hatStand = false; }
  if (!code && app && !hatStand && !m) return willkommen(zeigen);
  return true;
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
  const merken = () => { sys.neuMerkerSetzen({ code, importiert: Date.now(), fertig: false }); return neuLaden(); };
  const einspielen = () => {
    if (sys.einspielen(paket.eintraege, code)) return neuLaden();
    return willkommen(zeigen, t.holenKaputt, codeAnzeigen(code));
  };
  const wahl = importEntscheiden(hier, mit);
  if (wahl === 'uebernehmen') return einspielen();
  if (wahl === 'gleich') return merken();
  return new Promise((fertig) => zeigen({
    symbol: SYMBOL, titel: t.fragenTitel,
    teile: [{ art: 'text', text: t.fragenText }, { art: 'karte', teile: [{ art: 'gross', text: t.standMit(mit.prestige) }] },
      { art: 'karte', teile: [{ art: 'gross', text: t.standHier(hier.prestige) }] }],
    knoepfe: [{ text: t.knopfMit, aktion: () => einspielen().then(fertig) }, { text: t.knopfHier, art: 'neben', aktion: () => merken() }],
  }));
}

// Schritt 3: Anleitung „Zum Home-Bildschirm“ (je nach Gerät)
function installieren(zeigen, code) {
  const t = T();
  manifestTauschen(code);
  const p = plattform(navigator.userAgent, navigator.maxTouchPoints);
  return new Promise((fertig) => {
    const imBrowser = () => {
      try { sitzung()?.setItem(BROWSER_SITZUNG, '1'); } catch { /* egal */ }
      umzugSchliessen();
      fertig(true);
    };
    const computerFertig = () => { sys.neuMerkerErgaenzen({ fertig: true }); umzugSchliessen(); fertig(true); };
    let installiert = false;
    const seite = () => zeigen({
      symbol: SYMBOL, schritt: t.schritt(3), titel: t.installierenTitel,
      teile: [
        { art: 'liste', punkte: TEXTE.umzug.schritte, fertig: 2 },
        installiert ? { art: 'gut', text: t.installiertText } : { art: 'text', text: t.installierenText },
        { art: 'liste', punkte: t.anleitung[p] },
        p === 'ios-safari' && { art: 'leise', text: t.iosKeinSafari },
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
  return new Promise((fertig) => zeigen({
    symbol: SYMBOL, titel: t.geschafftTitel,
    teile: [{ art: 'gut', text: t.geschafftText }, { art: 'liste', titel: t.loeschenTitel, punkte: t.loeschen }, { art: 'leise', text: t.loeschenHinweis }],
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
