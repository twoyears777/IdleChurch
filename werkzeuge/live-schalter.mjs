// WERKZEUG (ab 1.5.2, Prüfung 16.12.2026): Die Simulationen rechnen mit den Schaltern, die auf dem Server AN sind.
// Vorher galten die Voreinstellungen aus js/inhalte/schalter.js (alles Neue aus) – die Zahlen passten nicht zum Live-Spiel.
// Stand der Liste: Server-Tabelle idlechurch_schalter am 16.12.2026. Legt Lukas einen Schalter um, hier nachziehen.
// Mit Voreinstellungen rechnen: SCHALTER=aus npm run sim
import { schalterSetzen } from '../js/logik/schalter.js';
import { schalterCharaktereAnwenden } from '../js/logik/dreieinigkeit.js';

export const LIVE_SCHALTER = { charakterlevel30: true, gabenneu: true, dreieinigkeit: true, passbonus: true, multiplayer: true, juengerschule: true };
if (process.env.SCHALTER !== 'aus') {
  schalterSetzen(LIVE_SCHALTER);
  schalterCharaktereAnwenden();
}
