// ARCHITEKTUR: Koop-Multiplayer im Hauptspiel (ab 0.88.0, Wunsch Lukas) – verdrahtet Knopf, Koop-Fenster, Server und Belohnung.
// Aus main.js: koopMenueEinrichten({...}) einmal, danach aktualisieren() bei jedem Anzeigen und pruefen() bei Rückkehr.
// Sichtbar nur eingeloggt und mit Schalter `multiplayer` (erst `tester`). Wechsel in die Koop-Kirche: localStorage
// idlechurch_modus = 'koop' und neu laden (js/start.js lädt dann js/koop.js).
import { TEXTE } from './inhalte/texte.js';
import { schalterAn } from './logik/schalter.js';
import {
  partiePruefen, koopPlaetzeZiehen, koopCharakterWahl, koopCharaktereSenden, koopCharakterUmschalten, koopZustand,
  koopMinistries, koopFaktoren,
} from './logik/koop.js';
import { koopBelohnen, koopBelohnt, koopVersuchMerken, koopBelohnungAntwort, koopVersuchOffen, koopVersuchLoeschen } from './logik/koopbelohnung.js';
import { koopLesen, koopEinladen, koopAnnehmen, koopAufgeben, koopBelohnungHolen, koopGesehen, koopChatGelesen,
  koopWochenpreiseLesen, koopWochenpreisAbholen } from './system/koop.js';
import { wochenPreisePruefen, wocheAbgeholt, wocheVersuchMerken, wocheAntwort, wocheBelohnen, wocheMarkieren } from './logik/koopwoche.js';
import { koopKnopfBauen, koopKnopfZeigen, koopFensterOeffnen, koopFensterAktualisieren, koopFensterArt, koopSchliessen, koopName } from './ansicht/koop.js';
import { netzOderMelden } from './system/absturz.js';

export const KOOP_MODUS = 'koop';
const ABFRAGE_MS = 60000; // im Hauptspiel: Stand für den roten Punkt höchstens jede Minute (Vorschlag Claude)

// optionen = { ebene, zustand: () => Zustand, token: () => Token|null, angemeldet: () => bool, sichern, zufall: () => fn,
//              belohnungZeigen(r), wechseln(), fensterOffen() → bool, wocheZeigen(b) (ab 0.97.0) }
export function koopMenueEinrichten(o) {
  // ab 1.8.0 (Balancing-Prüfung): Belohnungen in den Nutzungsdaten als eigene Quelle buchen (ohne o.messen: einfach ausführen)
  const messen = (quelle, fn) => (typeof o.messen === 'function' ? o.messen(quelle, fn) : fn());
  const d = {
    status: 'laedt', geladen: false, partie: null, warten: null, jetzt: 0, empfangen: 0,
    wahl: [], auswahl: [], meldung: '', sendet: false,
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
    d.chatNeu = chatNeu(); // ab 0.91.0: ungelesene Chat-Nachricht vom Partner
  }
  const chatNeu = () => d.partie?.status === 'laufend' && d.partie.chatPartner > koopChatGelesen(d.partie.id);
  function laden() {
    if (!aktiv() || laeuft) return Promise.resolve();
    laeuft = true; zuletzt = Date.now();
    if (!d.geladen) d.status = 'laedt';
    return koopLesen(o.token()).then(antwortSetzen).catch(netzOderMelden('koop', () => { d.status = 'fehler'; }))
      .finally(() => { laeuft = false; neuZeichnen(); });
  }

  // Roter Punkt: Einladung an mich, Partner will bauen, Sieg abholbar, Partie vom Partner beendet
  function punkt() {
    const p = d.partie;
    if (!p) return false;
    if (p.status === 'eingeladen') return p.ich === 'b';
    if (p.status === 'laufend') return chatNeu() || p.bauPartner.some((b, i) => b && !p.bauIch[i] && p.stufen[i] === 0);
    if (p.status === 'gewonnen') return !p.belohnt;
    return true;
  }

  function oeffnen() {
    if (!aktiv()) return;
    const dauer = o.zustand().dauerhaft;
    d.wahl = koopCharakterWahl(dauer).map((id) => ({ id, level: Math.floor(dauer.mitarbeiter[id].level) }));
    d.auswahl = d.auswahl.filter((id) => d.wahl.some((c) => c.id === id));
    d.meldung = ''; d.sendet = false;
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
    versprechen.then(nachAktion).catch(netzOderMelden('koopaktion', () => { d.sendet = false; d.meldung = T.fehler; neuZeichnen(); }));
  }

  function aktion(art, wert, el) {
    const p = d.partie;
    const dauer = o.zustand().dauerhaft;
    if (art === 'schliessen') return koopSchliessen();
    if (art === 'charakter') { d.auswahl = koopCharakterUmschalten(d.auswahl, wert); return neuZeichnen(); }
    if (art === 'nochmal') return laden();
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
      const versucht = koopVersuchMerken(o.zustand(), p.id); o.sichern(); // ab 1.13.0: vor dem Abholen merken (koopbelohnung.js)
      koopBelohnungHolen(o.token(), p.id).then((r) => {
        d.sendet = false;
        if (koopBelohnungAntwort(r, versucht) === 'geben' && !koopBelohnt(o.zustand(), p.id)) {
          const b = messen('koop', () => koopBelohnen(o.zustand(), p.id, o.zufall()));
          if (b) { o.sichern(); koopSchliessen(); o.belohnungZeigen(b); }
        } else if (r?.fehler) d.meldung = fehlerText(r.fehler);
        laden();
      }).catch(netzOderMelden('koopabholen', () => { d.sendet = false; d.meldung = T.fehler; neuZeichnen(); }));
    }
  }

  // ab 1.13.0 (Stabilitäts-Check): Sieg-Belohnung, deren Server-Antwort verloren ging (Versuch gemerkt, nichts bekommen).
  // Die Partie ist dann auf dem Server schon „gesehen“ und taucht nicht mehr auf → einmal je Start von selbst nachholen.
  let versuchGeprueft = false;
  function versuchePruefen() {
    versuchGeprueft = true;
    const id = koopVersuchOffen(o.zustand())[0];
    if (!id) return;
    koopBelohnungHolen(o.token(), id).then((r) => {
      if (koopBelohnungAntwort(r, true) !== 'geben') {
        if (r?.fehler === 'partie' || r?.fehler === 'status') { koopVersuchLoeschen(o.zustand(), id); o.sichern(); } // Partie gibt es nicht (mehr)
        return;
      }
      const b = messen('koop', () => koopBelohnen(o.zustand(), id, o.zufall()));
      if (!b) return;
      o.sichern();
      if (!o.fensterOffen() && !koopFensterArt()) o.belohnungZeigen(b);
    }).catch(netzOderMelden('koopnachholen')); // kein Netz: beim nächsten Start
  }

  // ab 0.97.0 (Wunsch Lukas): Koop-Wochenbelohnung – nach Sonntag 24 Uhr beim nächsten Öffnen, eine Woche nach der anderen
  // (je Woche ein Fenster, nur wenn gerade kein anderes Fenster offen ist). Fehler/keine Verbindung → beim nächsten pruefen() nochmal.
  let wocheGeprueft = false;
  function wochePruefen() {
    wocheGeprueft = true;
    const token = o.token();
    koopWochenpreiseLesen(token).then((r) => {
      const z = o.zustand();
      const offen = wochenPreisePruefen(r).filter((w) => !wocheAbgeholt(z, w.woche));
      const w = offen[0];
      if (!w) return;
      const versucht = wocheVersuchMerken(z, w.woche); o.sichern();
      return koopWochenpreisAbholen(token, w.woche).then((a) => {
        const art = wocheAntwort(o.zustand(), w.woche, a, versucht); // ab 1.13.0: nur ein Versuch von früher zählt
        if (art === 'markieren') { wocheMarkieren(o.zustand(), w.woche); o.sichern(); }
        if (art === 'geben') {
          const b = messen('koopwoche', () => wocheBelohnen(o.zustand(), w.woche, Number(a?.platz) || w.platz, o.zufall()));
          if (b) { o.sichern(); o.wocheZeigen(b); }
        }
        if (art !== 'fehler' && offen.length > 1) wocheGeprueft = false; // nächste Woche beim nächsten Anzeigen
      });
    }).catch(netzOderMelden('koopwoche')); // keine Verbindung: beim nächsten pruefen() nochmal
  }

  const knopf = koopKnopfBauen(oeffnen);
  return {
    aktualisieren() {
      const an = aktiv();
      koopKnopfZeigen(knopf, an, an && punkt());
      if (an && !laeuft && Date.now() - zuletzt > ABFRAGE_MS) laden();
      if (an && !wocheGeprueft && !o.fensterOffen() && !koopFensterArt()) wochePruefen();
      if (an && !versuchGeprueft && !o.fensterOffen() && !koopFensterArt()) versuchePruefen();
      if (koopFensterArt()) neuZeichnen();
    },
    pruefen() { zuletzt = 0; wocheGeprueft = false; versuchGeprueft = false; },
  };
}
