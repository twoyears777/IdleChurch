// ARCHITEKTUR: Einstieg (ab 0.24.0). Entscheidet, ob das normale Spiel (js/main.js) oder der Event-Lauf (js/event.js) startet.
// Der Event-Lauf startet nur, wenn der Spieler über den Event-Knopf hineingewechselt ist (localStorage idlechurch_modus = Event-id)
// und das Event noch läuft. Ist das Event vorbei, wird der Schalter gelöscht und das normale Spiel startet.
import { aktuellesEvent } from './logik/events.js';

const MODUS = 'idlechurch_modus';
let event = null;
try {
  const modus = localStorage.getItem(MODUS);
  const laeuft = aktuellesEvent();
  if (modus && laeuft && modus === laeuft.id) event = laeuft;
  else if (modus) localStorage.removeItem(MODUS);
} catch { event = null; }

if (event) {
  globalThis.__idlechurchEventBilder = event.bilder; // Event-Bilder (design/assets.js → EVENT), nur im Event-Lauf
  import('./event.js');
} else {
  import('./main.js');
}
