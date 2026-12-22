// SYSTEM: Spiel teilen (ab 0.84.0, Wunsch Lukas 10.12.2026). Teilen-Menü des Handys (Web Share API), sonst Link kopieren.
// Zählt anonym (nur Anzahl je Tag, keine Konto-/Geräte-ID) über RPC idlechurch_teilen_melden
// (werkzeuge/sql/supabase-0.84.0-teilen.sql) – nur wenn „Nutzungsdaten teilen“ an ist. Logik: js/logik/teilen.js.
import { rufen } from './rangliste.js';
import { TEXTE } from '../inhalte/texte.js';
import {
  teilenStandPruefen, teilenLink, linkGeoeffnet, kontoErstellt, verschickt, gemeldet, ohneKennzeichen, istTeilenLink,
} from '../logik/teilen.js';
import { lokal, schreiben } from '../logik/ablage.js';
import { anMelder } from './absturz.js';

const GEMERKT = 'idlechurch_teilen';

function laden() {
  try { return teilenStandPruefen(JSON.parse(localStorage.getItem(GEMERKT) || 'null')); } catch { return teilenStandPruefen(null); }
}
function speichern(s) {
  schreiben(lokal(), GEMERKT, s);
}

// nutzungAn = () => true/false (Schalter „Nutzungsdaten teilen“)
export function teilenEinrichten({ nutzungAn }) {
  let stand = laden();
  let sendet = false;
  const darf = () => { try { return !!nutzungAn(); } catch { return false; } };

  function aendern(neu) { stand = neu; speichern(stand); senden(); }

  async function senden() {
    if (sendet || !stand.offen.length || !darf()) return;
    sendet = true;
    try {
      while (stand.offen.length) {
        const art = stand.offen[0];
        let r;
        try { r = await rufen('idlechurch_teilen_melden', { p_art: art }); } catch (f) {
          if (!(f?.status >= 400 && f.status < 500 && f.status !== 429)) break; // offline/Server: später nochmal
          r = { ok: false }; // Anfrage ungültig (z. B. Server noch ohne Funktion): verwerfen
        }
        if (r?.fehler === 'zu_oft') break;
        stand = gemeldet(stand, art);
        speichern(stand);
      }
    } finally { sendet = false; }
  }

  // Start über einen geteilten Link: zählen (wenn erlaubt) und das Kennzeichen aus der Adresse nehmen
  try {
    if (istTeilenLink(location.search)) {
      if (darf()) { stand = linkGeoeffnet(stand, location.search); speichern(stand); } // ohne Erlaubnis: gar nichts merken
      history.replaceState(history.state, '', location.pathname + ohneKennzeichen(location.search) + location.hash);
    }
  } catch { /* Teilen darf das Spiel nie stören */ }
  setTimeout(senden, 5000); // Gemerktes von früher nachsenden

  return {
    // Knopf „Spiel teilen“. Muss direkt im Tippen laufen (sonst blockt Safari das Teilen-Menü).
    // beiKopiert(ok) = Hinweis zeigen, wenn statt des Menüs der Link kopiert wurde (ok = false: ging nicht)
    teilen(beiKopiert) {
      const T = TEXTE.einstellungen;
      const url = teilenLink();
      const zaehlen = (art) => { if (darf()) aendern(verschickt(stand, art)); };
      if (navigator.share) {
        navigator.share({ text: T.teilenText, url }).then(() => zaehlen('geteilt'), () => { /* abgebrochen */ });
        return;
      }
      const kopieren = navigator.clipboard?.writeText(`${T.teilenText} ${url}`);
      if (!kopieren) { beiKopiert(false); return; }
      kopieren.then(() => { zaehlen('kopiert'); beiKopiert(true); }, () => beiKopiert(false));
    },
    // neues Konto registriert (js/system/wolke.js → beiRegistriert)
    kontoErstellt() {
      try { if (darf()) aendern(kontoErstellt(stand)); } catch (f) { anMelder(f, 'teilen'); }
    },
  };
}
