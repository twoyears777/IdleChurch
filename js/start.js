// ARCHITEKTUR: Einstieg (ab 0.24.0). Entscheidet, ob das normale Spiel (js/main.js) oder der Event-Lauf (js/event.js) startet.
// Der Event-Lauf startet nur, wenn der Spieler über den Event-Knopf hineingewechselt ist (localStorage idlechurch_modus = Event-id)
// und das Event noch läuft. Ist das Event vorbei, wird der Schalter gelöscht und das normale Spiel startet.
// Ab 0.35.2 (Aufräum-Analyse, Bug B1): Stürzt der Start beim Laden ab, wird trotzdem nach Updates gesucht
// (js/system/update.js → notfallUpdate). Vorher blieb die App dann für immer auf der kaputten Version.
// Darum wird hier nur update.js fest importiert; alles andere (auch logik/events.js) wird abgefangen nachgeladen.
import { notfallUpdate } from './system/update.js'; // als Erstes: merkt sich die laufende Version

const MODUS = 'idlechurch_modus';

async function starten() {
  // ab 0.52.3 (Wunsch Lukas, Meldung Till67): Liegt auf dem Gerät eine Spielstand-Kopie mit mehr Prestige als der aktuelle
  // Stand, kommt vor dem Spiel die Hilfsseite „Spielstand retten“ (rettung/) – bevor irgendetwas gespeichert wird.
  // Geht dabei etwas schief, startet das Spiel normal.
  try {
    const { rettungNoetig } = await import('./logik/rettung.js');
    if (rettungNoetig()) {
      const { rettungZeigen } = await import('../rettung/rettung.js');
      rettungZeigen(() => location.reload(), true);
      globalThis.__idlechurchGestartet = true; // kein Hinweis „Gerät zu alt“ (js/system/altgeraet.js)
      return;
    }
  } catch { /* Spiel normal starten */ }
  // ab 0.54.0: Browser bitten, den Speicher (Spielstand) nicht von sich aus zu leeren; Antwort wird nicht abgewartet
  import('./system/dauerspeicher.js').then((m) => m.dauerspeicherAnfragen()).catch(() => {});
  const { laufendesEvent, testerSetzen } = await import('./logik/events.js');
  let event = null;
  try {
    // ab 0.47.0: Tester-Konto (gemerkte Server-Antwort, js/system/tester.js) sieht Events schon ab testStart
    testerSetzen(localStorage.getItem('idlechurch_tester') === '1');
    const modus = localStorage.getItem(MODUS);
    const laeuft = modus ? laufendesEvent(modus) : null; // ab 0.50.0: mehrere Events gleichzeitig möglich
    if (laeuft) event = laeuft;
    else if (modus) localStorage.removeItem(MODUS);
  } catch { event = null; }

  if (event) {
    globalThis.__idlechurchEventId = event.id; // ab 0.50.0: welches Event (js/event.js)
    globalThis.__idlechurchEventBilder = event.bilder; // Event-Bilder (design/assets.js → EVENT), nur im Event-Lauf
    await import('./event.js');
  } else {
    await import('./main.js');
  }
}

starten().catch((fehler) => {
  console.error(fehler);
  notfallUpdate();
  // ab 0.40.3: Syntaxfehler = Browser zu alt für den Spielcode → Hinweis „Gerät zu alt“ (js/system/altgeraet.js), Neuladen hilft da nicht
  if (typeof globalThis.idlechurchAltgeraet === 'function' && globalThis.idlechurchAltgeraet(fehler)) return;
  // ab 0.36.0 (B11): Hinweis statt weißem Bildschirm (falls die Meldung selbst laden kann)
  import('./ansicht/meldung.js')
    .then(({ fehlerMelden }) => fehlerMelden(document.getElementById('ebene'), () => location.reload()))
    .catch(() => {});
});
