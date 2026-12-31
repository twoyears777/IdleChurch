// SYSTEM: Einstieg neuer Spieler – anonyme Zähler (ab 1.35.0, Wunsch Lukas 31.12.2026). Meldet je Gerät jede Art höchstens
// einmal über RPC idlechurch_einstieg_melden (werkzeuge/sql/supabase-1.35.0-einstieg.sql), nur wenn „Nutzungsdaten teilen“
// an ist. Was schon gezählt ist, steht im Spielstand (dauerhaft.einstieg.gezaehlt, js/logik/einstieg.js); hier nur die
// Warteschlange der noch nicht gesendeten Meldungen (offline).
import { rufen } from './rangliste.js';
import { EINSTIEG } from '../inhalte/einstieg.js';
import { lokal, schreiben } from '../logik/ablage.js';

const GEMERKT = 'idlechurch_einstieg_offen';
const ARTEN = new Set(EINSTIEG.arten);

function laden() {
  try {
    const roh = JSON.parse(localStorage.getItem(GEMERKT) || '[]');
    return Array.isArray(roh) ? roh.filter((a) => ARTEN.has(a)).slice(0, EINSTIEG.offenMax) : [];
  } catch { return []; }
}

// nutzungAn = () => true/false (Schalter „Nutzungsdaten teilen“)
export function einstiegZaehlerEinrichten({ nutzungAn }) {
  let offen = laden();
  let sendet = false;
  const darf = () => { try { return !!nutzungAn(); } catch { return false; } };
  const speichern = () => schreiben(lokal(), GEMERKT, offen);

  async function senden() {
    if (sendet || !offen.length || !darf()) return;
    sendet = true;
    try {
      while (offen.length) {
        let r;
        try { r = await rufen('idlechurch_einstieg_melden', { p_art: offen[0] }); } catch (f) {
          if (!(f?.status >= 400 && f.status < 500 && f.status !== 429)) break; // offline/Server: später nochmal
          r = { ok: false }; // Anfrage ungültig (z. B. Server noch ohne Funktion): verwerfen
        }
        if (r?.fehler === 'zu_oft') break;
        offen = offen.slice(1);
        speichern();
      }
    } finally { sendet = false; }
  }
  setTimeout(senden, 5000); // Gemerktes von früher nachsenden

  return {
    // arten = neue Meilensteine aus einstiegMeilensteine (schon als gezählt eingetragen). Ohne Erlaubnis: nichts merken.
    melden(arten) {
      if (!arten?.length || !darf()) return;
      for (const a of arten) if (ARTEN.has(a) && offen.length < EINSTIEG.offenMax) offen.push(a);
      speichern();
      senden();
    },
  };
}
