// ARCHITEKTUR: Koop-Multiplayer im Hauptspiel (ab 0.88.0, Wunsch Lukas) – verdrahtet Knopf, Koop-Fenster, Server und Belohnung.
// Aus main.js: koopMenueEinrichten({...}) einmal, danach aktualisieren() bei jedem Anzeigen und pruefen() bei Rückkehr.
// Sichtbar nur eingeloggt und mit Schalter `multiplayer` (erst `tester`). Wechsel in die Koop-Kirche: localStorage
// idlechurch_modus = 'koop' und neu laden (js/start.js lädt dann js/koop.js).
import { TEXTE } from './inhalte/texte.js';
import { KOOP } from './inhalte/koop.js';
import { schalterAn } from './logik/schalter.js';
import {
  partiePruefen, koopPlaetzeZiehen, koopCharakterWahl, koopCharaktereSenden, koopCharakterUmschalten, koopZustand,
  koopMinistries, koopFaktoren,
} from './logik/koop.js';
import { koopBelohnen, koopBelohnt } from './logik/koopbelohnung.js';
import { koopLesen, koopEinladen, koopAnnehmen, koopAufgeben, koopBelohnungHolen, koopGesehen, koopRanglisteLesen } from './system/koop.js';
import { koopKnopfBauen, koopKnopfZeigen, koopFensterOeffnen, koopFensterAktualisieren, koopFensterArt, koopSchliessen, koopName } from './ansicht/koop.js';

export const KOOP_MODUS = 'koop';
const ABFRAGE_MS = 60000; // im Hauptspiel: Stand für den roten Punkt höchstens jede Minute (Vorschlag Claude)

// optionen = { ebene, zustand: () => Zustand, token: () => Token|null, angemeldet: () => bool, sichern, zufall: () => fn,
//              belohnungZeigen(r), wechseln() }
export function koopMenueEinrichten(o) {
  const d = {
    status: 'laedt', geladen: false, partie: null, warten: null, jetzt: 0, empfangen: 0,
    wahl: [], auswahl: [], meldung: '', sendet: false, ansicht: 'start', rangliste: null,
  };
  let zuletzt = 0;
  let laeuft = false;
  const aktiv = () => schalterAn('multiplayer') && o.angemeldet();
  const T = TEXTE.koop;
  const fehlerText = (code) => T.fehlerCodes[code] || T.fehlerCodes.wert;
  const neuZeichnen = () => koopFensterAktualisieren();

  function antwortSetzen(r) {
    if (!r || r.fehler) { d.status = 'fehler'; return; }
    d.partie = partiePruefen(r.partie);
    d.warten = Number(r.warten) || null;
    d.jetzt = Number(r.jetzt) || Date.now();
    d.empfangen = Date.now();
    d.status = 'fertig'; d.geladen = true;
  }
  function laden() {
    if (!aktiv() || laeuft) return Promise.resolve();
    laeuft = true; zuletzt = Date.now();
    if (!d.geladen) d.status = 'laedt';
    return koopLesen(o.token()).then(antwortSetzen).catch(() => { d.status = 'fehler'; })
      .finally(() => { laeuft = false; neuZeichnen(); });
  }

  // Roter Punkt: Einladung an mich, Partner will bauen, Sieg abholbar, Partie vom Partner beendet
  function punkt() {
    const p = d.partie;
    if (!p) return false;
    if (p.status === 'eingeladen') return p.ich === 'b';
    if (p.status === 'laufend') return p.bauPartner.some((b, i) => b && !p.bauIch[i] && p.stufen[i] === 0);
    if (p.status === 'gewonnen') return !p.belohnt;
    return true;
  }

  function oeffnen() {
    if (!aktiv()) return;
    const dauer = o.zustand().dauerhaft;
    d.wahl = koopCharakterWahl(dauer).map((id) => ({ id, level: Math.floor(dauer.mitarbeiter[id].level) }));
    d.auswahl = d.auswahl.filter((id) => d.wahl.some((c) => c.id === id));
    d.meldung = ''; d.sendet = false; d.ansicht = 'start';
    koopFensterOeffnen(o.ebene, { koop: aktion }, d);
    laden();
  }

  // Server-Antwort auf eine Aktion: neuer Stand oder Fehlertext
  function nachAktion(r) {
    d.sendet = false;
    if (r?.partie) { d.partie = partiePruefen(r.partie); d.empfangen = Date.now(); }
    if (r?.fehler) d.meldung = fehlerText(r.fehler);
    if (r?.ok || r?.fehler) laden(); else neuZeichnen();
  }
  function senden(versprechen) {
    d.sendet = true; d.meldung = ''; neuZeichnen();
    versprechen.then(nachAktion).catch(() => { d.sendet = false; d.meldung = T.fehler; neuZeichnen(); });
  }

  function aktion(art, wert, el) {
    const p = d.partie;
    const dauer = o.zustand().dauerhaft;
    if (art === 'schliessen') return koopSchliessen();
    if (art === 'charakter') { d.auswahl = koopCharakterUmschalten(d.auswahl, wert); return neuZeichnen(); }
    if (art === 'nochmal') return laden();
    if (art === 'rangliste') {
      d.ansicht = 'rangliste'; d.rangliste = { status: 'laedt', liste: [] }; neuZeichnen();
      koopRanglisteLesen(o.token(), KOOP.ranglisteAnzahl)
        .then((liste) => { d.rangliste = { status: 'fertig', liste }; })
        .catch(() => { d.rangliste = { status: 'fehler', liste: [] }; })
        .finally(neuZeichnen);
      return;
    }
    if (art === 'zurueck') { d.ansicht = 'start'; return neuZeichnen(); }
    if (d.sendet) return;
    if (art === 'einladen') {
      const name = koopName(el);
      if (!name) { d.meldung = T.fehlerCodes.name; return neuZeichnen(); }
      return senden(koopEinladen(o.token(), name, koopPlaetzeZiehen(o.zufall()), koopCharaktereSenden(dauer, d.auswahl)));
    }
    if (!p) return;
    if (art === 'annehmen' && p.status === 'eingeladen' && p.ich === 'b') {
      // Faktoren mit allen 4 Charakteren (meine Auswahl + die des Partners), wie sie danach im Koop-Lauf wirken
      const meine = koopCharaktereSenden(dauer, d.auswahl);
      const mit = { ...p, charaktereIch: meine };
      const faktoren = koopFaktoren(koopZustand(mit), koopMinistries(mit));
      return senden(koopAnnehmen(o.token(), p.id, meine, faktoren));
    }
    if (art === 'aufgeben') return senden(koopAufgeben(o.token(), p.id));
    if (art === 'kirche' && p.status === 'laufend') { koopSchliessen(); return o.wechseln(); }
    if (art === 'gesehen') { koopGesehen(o.token(), p.id); d.partie = null; return laden(); }
    if (art === 'ok') { d.partie = null; return laden(); }
    if (art === 'abholen' && p.status === 'gewonnen') {
      d.sendet = true; neuZeichnen();
      koopBelohnungHolen(o.token(), p.id).then((r) => {
        d.sendet = false;
        if (r?.ok && !koopBelohnt(o.zustand(), p.id)) {
          const b = koopBelohnen(o.zustand(), p.id, o.zufall());
          if (b) { o.sichern(); koopSchliessen(); o.belohnungZeigen(b); }
        } else if (r?.fehler) d.meldung = fehlerText(r.fehler);
        laden();
      }).catch(() => { d.sendet = false; d.meldung = T.fehler; neuZeichnen(); });
    }
  }

  const knopf = koopKnopfBauen(oeffnen);
  return {
    aktualisieren() {
      const an = aktiv();
      koopKnopfZeigen(knopf, an, an && punkt());
      if (an && !laeuft && Date.now() - zuletzt > ABFRAGE_MS) laden();
      if (koopFensterArt()) neuZeichnen();
    },
    pruefen() { zuletzt = 0; },
  };
}
