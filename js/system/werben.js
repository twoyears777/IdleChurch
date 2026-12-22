// SYSTEM: Freunde einladen (ab 1.19.0, Wunsch Lukas 21.12.2026). Merkt den Werber aus dem Link (localStorage
// idlechurch_werber), ruft den Server (werkzeuge/sql/supabase-1.19.0-werben.sql) und teilt den persönlichen Link.
// Logik: js/logik/werben.js. Hier wird nichts gutgeschrieben – das macht js/main.js mit der Logik.
import { rufen } from './rangliste.js';
import { werberAusSuche, ohneWerber, werbenLink, standPruefen } from '../logik/werben.js';

const GEMERKT = 'idlechurch_werber';

function gemerktLesen() { try { return String(localStorage.getItem(GEMERKT) || ''); } catch { return ''; } }

// an = () => true/false (Schalter 'werben'); token = () => Sitzungs-Token oder null
export function werbenEinrichten({ an, token }) {
  // Fenster-Daten (werden hier geändert, das Fenster zeichnet sich alle 0,25 s neu)
  const ansicht = { laedt: false, fehler: false, stand: null, meldung: null, arbeitet: false };

  // Start über einen persönlichen Link: Namen merken und aus der Adresse nehmen
  try {
    const w = werberAusSuche(location.search);
    if (w) {
      try { localStorage.setItem(GEMERKT, w); } catch { /* egal */ }
      history.replaceState(history.state, '', location.pathname + ohneWerber(location.search) + location.hash);
    }
  } catch { /* darf das Spiel nie stören */ }

  // → frischer Stand oder null (nicht eingeloggt, kein Netz); ansicht.stand behält dann den alten
  async function laden() {
    const t = token();
    if (!t) { ansicht.stand = null; return null; }
    ansicht.laedt = true; ansicht.fehler = false;
    let neu = null;
    try {
      const r = await rufen('idlechurch_werben_stand', { p_token: t });
      if (!r || r.fehler) throw new Error('fehler');
      neu = ansicht.stand = standPruefen(r);
    } catch { ansicht.fehler = true; } finally { ansicht.laedt = false; }
    return neu;
  }

  return {
    ansicht,
    an,
    gemerkt: gemerktLesen, // Name aus dem Link (für das Feld beim Konto-Erstellen)
    vergessen() { try { localStorage.removeItem(GEMERKT); } catch { /* egal */ } },
    laden,
    // → { ok, werber } | { fehler } (Netz weg: { fehler: 'offline' })
    async eintragen(werber, prestige, t = token()) {
      if (!t) return { fehler: 'sitzung' };
      try { return (await rufen('idlechurch_werben_eintragen', { p_token: t, p_werber: werber, p_prestige: prestige })) || { fehler: 'offline' }; } catch { return { fehler: 'offline' }; }
    },
    // → { ok, prestiges } | { fehler }
    async abholen() {
      const t = token();
      if (!t) return { fehler: 'sitzung' };
      try { return (await rufen('idlechurch_werben_abholen', { p_token: t })) || { fehler: 'offline' }; } catch { return { fehler: 'offline' }; }
    },
    // → { ok } | { schon } | { fehler }
    async karte() {
      const t = token();
      if (!t) return { fehler: 'sitzung' };
      try { return (await rufen('idlechurch_werben_karte', { p_token: t })) || { fehler: 'offline' }; } catch { return { fehler: 'offline' }; }
    },
    // Knopf „Einladung teilen“. Muss direkt im Tippen laufen (Safari). beiKopiert(ok) wie in js/system/teilen.js
    teilen(benutzername, text, beiKopiert) {
      const url = werbenLink(benutzername);
      if (navigator.share) { navigator.share({ text, url }).catch(() => { /* abgebrochen */ }); return; }
      const kopieren = navigator.clipboard?.writeText(`${text} ${url}`);
      if (!kopieren) { beiKopiert(false); return; }
      kopieren.then(() => beiKopiert(true), () => beiKopiert(false));
    },
  };
}
