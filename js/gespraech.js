// VERDRAHTUNG: Sprechende Charaktere (ab 0.73.0, Wunsch Lukas 09.12.2026) – wie main.js eine Verbindungsstelle der Schichten.
// main.js meldet Anlässe (klein: aus dem Tages-Paket der KI, groß: eigene KI-Anfrage) und ruft schritt() in der Spielschleife.
// Nur eingeloggt und mit Schalter „Sprechende Charaktere“ (Einstellungen, Standard an). Ohne Antwort der KI: Ersatz-Sprüche.
// Logik: js/logik/gespraech.js · Werte/Rollen: js/inhalte/gespraech.js · Texte: js/inhalte/texte/gespraech.js
// Server: js/system/gespraech.js · Blase: js/ansicht/sprechblase.js
import { GESPRAECH, ROLLEN } from './inhalte/gespraech.js';
import { TEXTE } from './inhalte/texte.js';
import { ALLE_CHARAKTERE } from './inhalte/mitarbeiter/index.js';
import { aktiverCharakter } from './logik/charakterauswahl.js';
import {
  ereignisMerken, darfBlase, blaseGezeigt, paketGueltig, paketSetzen, spruchAusPaket, ersatzSpruch, sprecherWaehlen,
  vernachlaessigtesMinistry, prestigeNah, anfrageDaten,
} from './logik/gespraech.js';
import { gespraechLaden, gespraechSpeichern, gespraechAn, gespraechSchalten, spruecheHolen } from './system/gespraech.js';
import { sichtbareSprecher, sprechblaseZeigen, sprechblasenWeg } from './ansicht/sprechblase.js';

// d = { zustand: () => zustand, aktive: () => [Ministries], token: () => string|null, fensterOffen: () => bool }
export function gespraechEinrichten(d) {
  const g = gespraechLaden();
  let an = gespraechAn();
  let schlange = []; // [{ von, text, art, ab, bis, ohne }] – wartet auf eine sichtbare Figur und ein freies Bild
  let paketLaeuft = false, paketVersuch = 0, momentLaeuft = false, pruefZuletzt = 0, prestigeNahBei = -1;
  const start = Date.now(); // Plaudern frühestens plaudernNachSek nach dem Start
  const T = TEXTE.gespraech;

  const aktiv = () => an && !!d.token();
  const speichern = () => gespraechSpeichern(g);

  function figuren() {
    const z = d.zustand();
    const liste = Array.isArray(z.lauf.charaktere) ? z.lauf.charaktere : ALLE_CHARAKTERE.map((c) => c.id);
    return liste.filter((id) => aktiverCharakter(z, id)).slice(0, GESPRAECH.maxFiguren)
      .map((id) => ({ id, name: ALLE_CHARAKTERE.find((c) => c.id === id)?.name || id, rolle: ROLLEN[id] || '' }));
  }
  function stufen() {
    const z = d.zustand();
    return d.aktive().map((m) => ({ id: m.id, name: m.name, stufe: z.lauf.ministries[m.id]?.stufe || 0 }));
  }
  function stand() {
    const z = d.zustand();
    return {
      prestige: z.dauerhaft.prestige || 0,
      ministries: stufen().filter((m) => m.stufe > 0).map(({ name, stufe }) => ({ name, stufe })),
      pruefungen: (z.lauf.pruefungen || []).map((id) => TEXTE.pruefungen.namen[id] || id),
    };
  }

  // Tages-Paket holen (einmal pro Tag; Fehler/Grenze → bis morgen Ersatz-Sprüche; Netzfehler → in 10 min nochmal)
  function paketPruefen(jetzt) {
    if (!aktiv() || paketLaeuft || paketGueltig(g, jetzt) || jetzt - paketVersuch < 600000) return;
    const f = figuren();
    if (!f.length) return;
    paketLaeuft = true; paketVersuch = jetzt;
    spruecheHolen(d.token(), anfrageDaten(g, 'paket', f, stand())).then((r) => {
      paketLaeuft = false;
      if (!r) return; // Netz weg
      paketSetzen(g, r.sprueche || {}, Date.now()); // auch bei { fehler }: leeres Paket bis morgen
      speichern();
    });
  }

  function einreihen(spruch, art, ohne = null, spaeterMs = 0) {
    const jetzt = Date.now();
    schlange.push({ ...spruch, art, ohne, ab: jetzt + spaeterMs, bis: jetzt + 120000 });
  }

  // kleiner Anlass: Spruch aus dem Paket (oder Ersatz), nur wenn seit der letzten Blase genug Zeit vergangen ist
  function klein(anlass, werte, ereignis) {
    ereignisMerken(g, ereignis);
    if (!aktiv() || schlange.length || !darfBlase(g, 'klein', Date.now())) return;
    const ersatz = ersatzSpruch(T.ersatz[anlass], werte);
    const s = spruchAusPaket(g, anlass, werte, sichtbareSprecher()) || ersatz;
    if (s) einreihen({ ...s, ersatz: ersatz?.text }, 'klein');
  }

  // großer Moment: eigene KI-Anfrage (Mini-Gespräch mit 1–2 Blasen), sonst ein Ersatz-Spruch
  function moment(anlass, ereignis, anlassText) {
    ereignisMerken(g, ereignis);
    speichern();
    if (!aktiv() || momentLaeuft || !darfBlase(g, 'moment', Date.now())) return;
    const f = figuren();
    if (!f.length) return;
    momentLaeuft = true;
    spruecheHolen(d.token(), anfrageDaten(g, 'moment', f, stand(), anlassText)).then((r) => {
      momentLaeuft = false;
      const liste = Array.isArray(r?.sprueche) ? r.sprueche : [];
      if (!liste.length) { const s = ersatzSpruch(T.ersatz[anlass], {}); if (s) einreihen(s, 'moment'); return; }
      einreihen({ ...liste[0], ersatz: ersatzSpruch(T.ersatz[anlass], {})?.text }, 'moment');
      if (liste[1]) einreihen(liste[1], 'antwort', liste[0].von, GESPRAECH.zweiteNachMs);
    });
  }

  // in Ruhe: kurz vor Prestige (einmal je Durchlauf), vernachlässigtes Ministry oder Plaudern
  function ruhePruefen(jetzt) {
    if (jetzt - Math.max(g.letzteBlase, start) < GESPRAECH.plaudernNachSek * 1000 || schlange.length) return;
    const z = d.zustand();
    const s = stufen();
    if (s.length && prestigeNah(s[s.length - 1].stufe) && prestigeNahBei !== z.dauerhaft.prestige) {
      prestigeNahBei = z.dauerhaft.prestige;
      return klein('prestigeNah', {}, null);
    }
    const v = vernachlaessigtesMinistry(s);
    if (v && Math.random() < 0.5) return klein('vernachlaessigt', { ministry: v.name, stufe: v.stufe }, null);
    klein('plaudern', {}, null);
  }

  // jede Viertelsekunde aus der Spielschleife (main.js)
  function schritt() {
    if (!aktiv()) { schlange = []; return; }
    const jetzt = Date.now();
    if (jetzt - pruefZuletzt > GESPRAECH.pruefenSek * 1000) {
      pruefZuletzt = jetzt;
      paketPruefen(jetzt);
      ruhePruefen(jetzt);
    }
    schlange = schlange.filter((s) => s.bis > jetzt);
    const s = schlange[0];
    if (!s || s.ab > jetzt || d.fensterOffen() || document.hidden) return;
    const sichtbar = sichtbareSprecher();
    if (!sichtbar.length) return;
    let von = sprecherWaehlen(s.von, sichtbar, Math.random, s.ohne);
    // KI-Satz, dessen Figur nicht zu sehen ist: allgemeiner Ersatz-Spruch von einer sichtbaren Figur, sonst weglassen
    if (!von && s.von) {
      if (!s.ersatz) { schlange.shift(); return; }
      Object.assign(s, { von: null, text: s.ersatz, ersatz: null });
      von = sprecherWaehlen(null, sichtbar, Math.random, s.ohne);
    }
    if (!von || !sprechblaseZeigen(von, s.text)) return;
    schlange.shift();
    if (schlange[0]?.art === 'antwort') { schlange[0].ohne = von; schlange[0].ab = Math.max(schlange[0].ab, jetzt + GESPRAECH.zweiteNachMs); }
    blaseGezeigt(g, s.art === 'klein' ? 'klein' : 'moment', jetzt);
    speichern();
  }

  return {
    klein,
    moment,
    schritt,
    an: () => an,
    umschalten() { an = !an; gespraechSchalten(an); if (!an) { schlange = []; sprechblasenWeg(); } },
    weg: sprechblasenWeg,
  };
}
