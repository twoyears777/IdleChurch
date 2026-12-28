// ARCHITEKTUR: Einstieg (ab 0.24.0). Entscheidet, ob das normale Spiel (js/main.js) oder der Event-Lauf (js/event.js) startet.
// Der Event-Lauf startet nur, wenn der Spieler über den Event-Knopf hineingewechselt ist (localStorage idlechurch_modus = Event-id)
// und das Event noch läuft. Ist das Event vorbei, wird der Schalter gelöscht und das normale Spiel startet.
// Ab 0.35.2 (Aufräum-Analyse, Bug B1): Stürzt der Start beim Laden ab, wird trotzdem nach Updates gesucht
// (js/system/update.js → notfallUpdate). Vorher blieb die App dann für immer auf der kaputten Version.
// Darum wird hier nur update.js fest importiert; alles andere (auch logik/events.js) wird abgefangen nachgeladen.
import { notfallUpdate } from './system/update.js'; // als Erstes: merkt sich die laufende Version

const MODUS = 'idlechurch_modus';

// ab 0.60.0 (Wunsch Lukas, Start ruckelig): Ladebildschirm (js/system/laden.js) erst ausblenden, wenn die Welt gebaut ist und
// die Bilder im sichtbaren Bereich geladen sind – höchstens ANIMATION.ladenBilderWartenMs, damit ein langsames Bild den Start nicht aufhält.
const ladeEnde = () => { try { globalThis.idlechurchLadeEnde?.(); } catch { /* ohne Ladebildschirm */ } };
async function ladenBeenden() {
  const { ANIMATION } = await import('../design/aussehen.js');
  await new Promise((weiter) => requestAnimationFrame(() => requestAnimationFrame(weiter)));
  const sichtbar = [...document.querySelectorAll('#kopf img, #welt img, #leiste img')]
    .filter((b) => !b.complete && b.getBoundingClientRect().top < innerHeight);
  const bilder = Promise.all(sichtbar.map((b) => new Promise((ok) => { b.addEventListener('load', ok, { once: true }); b.addEventListener('error', ok, { once: true }); })));
  const schriften = document.fonts?.ready ?? Promise.resolve();
  await Promise.race([Promise.all([bilder, schriften]), new Promise((ok) => setTimeout(ok, ANIMATION.ladenBilderWartenMs))]);
  ladeEnde();
}

async function starten() {
  // ab 0.52.3 (Wunsch Lukas, Meldung Till67): Liegt auf dem Gerät eine Spielstand-Kopie mit mehr Prestige als der aktuelle
  // Stand, kommt vor dem Spiel die Hilfsseite „Spielstand retten“ (rettung/) – bevor irgendetwas gespeichert wird.
  // Geht dabei etwas schief, startet das Spiel normal.
  try {
    const { rettungNoetig } = await import('./logik/rettung.js');
    if (rettungNoetig()) {
      const { rettungZeigen } = await import('../rettung/rettung.js');
      ladeEnde();
      rettungZeigen(() => location.reload(), true);
      globalThis.__idlechurchGestartet = true; // kein Hinweis „Gerät zu alt“ (js/system/altgeraet.js)
      return;
    }
  } catch { /* Spiel normal starten */ }
  // ab 0.54.0: Browser bitten, den Speicher (Spielstand) nicht von sich aus zu leeren; Antwort wird nicht abgewartet
  import('./system/dauerspeicher.js').then((m) => m.dauerspeicherAnfragen()).catch(() => {});
  const { laufendesEvent, testerSetzen } = await import('./logik/events.js');
  // ab 0.83.0: gemerkte Server-Schalter vor der Event-Prüfung laden (Event mit Voreinstellung AUS, z. B. Kritzel-Kirche)
  try { await import('./system/schalter.js'); } catch { /* Voreinstellung gilt */ }
  let event = null;
  try {
    // ab 0.47.0: Tester-Konto (gemerkte Server-Antwort, js/system/tester.js) sieht Events schon ab testStart
    testerSetzen(localStorage.getItem('idlechurch_tester') === '1');
    const modus = localStorage.getItem(MODUS);
    const eigener = modus === 'koop' || modus === 'match'; // ab 1.26.0: auch das Match-Spiel ist ein eigener Modus
    const laeuft = modus && !eigener ? laufendesEvent(modus) : null; // ab 0.50.0: mehrere Events gleichzeitig möglich
    if (laeuft) event = laeuft;
    else if (modus && !eigener) localStorage.removeItem(MODUS); // ab 0.88.0: 'koop' (und 'match') prüft der Block unten
  } catch { event = null; }

  // ab 1.9.0 (Wunsch Lukas): Umzug auf idlechurch.de (js/umzug.js) – vor dem Spiel, nur auf der alten bzw. neuen Adresse.
  // Gibt false zurück, solange die Umzugs-Seite offen bleibt; jeder Fehler → Spiel startet normal.
  try {
    const { umzugVorStart } = await import('./umzug.js');
    if (!(await umzugVorStart(ladeEnde))) { globalThis.__idlechurchGestartet = true; return; }
  } catch { /* Spiel normal starten */ }

  // ab 0.88.0 (Koop-Multiplayer): idlechurch_modus = 'koop' → Koop-Kirche (js/koop.js), nur solange der Schalter an ist
  // ab 1.13.0 (Stabilitäts-Check): Speicher gesperrt (z. B. privater Modus) → kein Absturz beim Start, Spiel läuft ohne Speicher
  // ab 1.26.0: 'match' → Match-Spiel in der Wüste (js/match.js), Schalter 'match' – gleicher Ablauf wie Koop
  let modusEigen = null;
  try { const m = localStorage.getItem(MODUS); modusEigen = m === 'koop' || m === 'match' ? m : null; } catch { modusEigen = null; }
  if (modusEigen) {
    let an = false;
    try {
      const { schalterAn } = await import('./logik/schalter.js'); an = schalterAn(modusEigen === 'koop' ? 'multiplayer' : 'match');
      if (an && modusEigen === 'match') { const { startVersuchen } = await import('./system/startwache.js'); an = startVersuchen(); } // ab 1.29.0: zweimal beim Laden abgestürzt → Kirche
      if (an && modusEigen === 'match' && schalterAn('matchdaten')) document.documentElement.dataset.matchDaten = 'an'; // ab 1.28.0: js/system/matchmeldung.js
    } catch { an = false; }
    if (an) {
      try { await (modusEigen === 'koop' ? import('./koop.js') : import('./match.js')); } catch (fehler) { try { localStorage.removeItem(MODUS); } catch { /* Speicher gesperrt: dann steht auch kein Modus drin, der Start geht weiter */ } throw fehler; }
      ladenBeenden().catch(ladeEnde);
      return;
    }
    try { localStorage.removeItem(MODUS); } catch { /* Speicher gesperrt: dann steht auch kein Modus drin, der Start geht weiter */ }
  }
  if (event) {
    globalThis.__idlechurchEventId = event.id; // ab 0.50.0: welches Event (js/event.js)
    globalThis.__idlechurchEventBilder = event.bilder; // Event-Bilder (design/assets.js → EVENT), nur im Event-Lauf
    // ab 0.69.0 (Code-Check Claude): stürzt der Event-Lauf beim Start ab, den Schalter löschen – sonst landet jeder
    // weitere Start wieder im Absturz, bis das Event vorbei ist. Nach „Neu laden“ kommt das Hauptspiel.
    try { await import('./event.js'); } catch (fehler) { try { localStorage.removeItem(MODUS); } catch { /* Speicher gesperrt: dann steht auch kein Modus drin, der Start geht weiter */ } throw fehler; }
  } else {
    await import('./main.js');
  }
  ladenBeenden().catch(ladeEnde);
}

starten().catch((fehler) => {
  console.error(fehler);
  ladeEnde();
  notfallUpdate();
  // ab 0.40.3: Syntaxfehler = Browser zu alt für den Spielcode → Hinweis „Gerät zu alt“ (js/system/altgeraet.js), Neuladen hilft da nicht
  if (typeof globalThis.idlechurchAltgeraet === 'function' && globalThis.idlechurchAltgeraet(fehler)) return;
  // ab 0.36.0 (B11): Hinweis statt weißem Bildschirm (falls die Meldung selbst laden kann)
  import('./ansicht/meldung.js')
    .then(({ fehlerMelden }) => fehlerMelden(document.getElementById('ebene'), () => location.reload()))
    .catch(() => {});
});
