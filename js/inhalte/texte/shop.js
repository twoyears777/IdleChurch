// INHALT: Texte – Shop, Belohnungen, Offline, Trades.
// Teil von TEXTE (js/inhalte/texte.js). Nur hier Texte ändern, nirgends sonst.
import { uhrText } from './hilfen.js';


export const TEXTE_SHOP = {
  // Shop (ab 0.8.0). Weitere Truhen: Namen hier unter truhen eintragen (id wie in js/inhalte/truhen.js).
  shop: {
    titel: 'Shop',
    truhen: {
      holz: { name: 'Holztruhe' },
      // Eisentruhe (ab 0.8.0-3); inhalt ersetzt hier den allgemeinen Text darunter
      eisen: { name: 'Eisentruhe', inhalt: (karten) => `${karten} zufällige Karten, oft Spenden und mit Glück eine seltene Karte` },
      // Bronzetruhe (ab 0.20.0, Name Lukas): Inhalt der bisherigen Silbertruhe
      bronze: { name: 'Bronzetruhe', inhalt: (karten) => `${karten} zufällige Karten, oft Spenden, öfter seltene und mit Glück eine sehr seltene Karte` },
      // Silbertruhe (ab 0.15.0, ab 0.20.0 neu mit Ultra Selten)
      silber: { name: 'Silbertruhe', inhalt: (karten) => `${karten} zufällige Karten, oft Spenden, viele seltene, öfter sehr seltene und mit viel Glück eine ultra seltene Karte` },
      // ab 0.24.0 (Weihnachts-Event, nur während des Events) – Vorschlag Claude, von Lukas freigegeben (01.12.2026)
      // Goldtruhe (ab 0.53.0, Wunsch Lukas) – Text Vorschlag Claude
      gold: { name: 'Goldtruhe', inhalt: (karten) => `${karten} Karten wie in der Silbertruhe und mit Glück eine legendäre Karte` },
      weihnachten: { name: 'Weihnachts-Truhe', inhalt: (karten) => `${karten} Karten wie in der Silbertruhe, dazu viele Karten von Josef, Hirte und Engel Gabriel` },
    },
    inhalt: (karten) => `${karten} zufällige Karten, manchmal auch Spenden`,
    // Kollekten-Korb (ab 0.8.0-2)
    korb: {
      name: 'Kollekten-Korb',
      inhalt: (karten, min, max) => `${karten} zufällige Karten, ${min}\u2060–\u2060${max}\u00a0Segen und mit viel Glück eine seltene Karte`,
      abholen: 'Abholen',
      gratis: 'Gratis',
      wartet: 'Nächster in',
    },
    kaufen: 'Öffnen',
    schliessen: 'Schließen',
    // Neues Shop-Design (ab 0.11.0-5, Skizze von Lukas abgenommen 29.11.2026)
    karten: (n) => (n === 1 ? '1 Karte' : `${n} Karten`),
    spendenChance: (prozent) => `${prozent}\u00a0% Chance auf Spenden`, // Formulierung bei allen Truhen gleich (Lukas)
    segenSpanne: (min, max) => `${min}\u2060–\u2060${max}`,
    chanceAuf: 'Chance auf:',
    chanceMehr: '…', // ab 0.15.1: steht hinter den Mini-Porträts, wenn nicht alle in eine Reihe passen
    neu: 'NEU!',
    abholen: 'Abholen!',
    kontoSegen: 'Dein Segen',
    // ab 0.32.0 (Wunsch Lukas „ganz minimal ein Counter“): kleiner Zähler an der Silbertruhe bis zur garantierten epischen Karte (Text Vorschlag Claude)
    epischIn: (n) => (n === 1 ? 'Episch: nächste Truhe' : `Episch in ${n}`),
    epischHilfe: (n) => (n === 1 ? 'Die nächste Silbertruhe enthält sicher eine epische Karte' : `In ${n} Silbertruhen ist sicher eine epische Karte`),
    // ab 0.53.0 (Goldtruhe, Wunsch Lukas) – Texte Vorschlag Claude
    legendaerIn: (n) => (n === 1 ? 'Legendär: nächste Truhe' : `Legendär in ${n}`),
    legendaerHilfe: (n) => (n === 1 ? 'Die nächste Goldtruhe enthält sicher eine legendäre Karte' : `In ${n} Goldtruhen ist sicher eine legendäre Karte`),
    preisEpisch: '+ 1 epische Karte',
    goldGesperrt: 'Du brauchst eine übrige epische Karte',
    // Bestätigungsfenster vor dem Kauf einer Truhe (ab 0.32.0, Wunsch Lukas) – Texte Vorschlag Claude
    bestaetigung: {
      titel: 'Truhe kaufen?',
      drin: 'Das steckt drin',
      hinweis: 'Erwarteter Anteil der Karten in dieser Truhe',
      kaufen: 'Kaufen',
      abbrechen: 'Abbrechen',
      zuWenig: 'Zu wenig Segen',
      // ab 0.53.0 (Goldtruhe): epische Karte als Preis wählen – Vorschlag Claude
      epischWaehlen: 'Welche epische Karte gibst du ab?',
      epischUebrig: (n) => `${n} übrig`,
      keineEpische: 'Keine übrige epische Karte',
      anteilProTruhe: (zahl) => `${zahl}\u00a0% pro Truhe`, // ab 0.53.1: Legendär in der Goldtruhe
      anteil: (zahl) => `${zahl}\u00a0%`, // zahl ist schon formatiert, z. B. „80“, „12,3“ oder „0,05“
    },
    // Karten-Shop (ab 0.25.0, Wunsch Lukas) – Texte Vorschlag Claude
    kartenshop: {
      titel: 'Karten',
      stueck: (n) => `×${n}`,
      neuIn: (zeit) => `Neu in ${zeit}`,
      ausverkauft: 'Ausverkauft',
      kaufen: (name) => `Kaufen: ${name}`,
      // Reroll (ab 0.33.0, Wunsch Lukas) – Texte Vorschlag Claude
      reroll: 'Neu würfeln',
      rerollKnopf: (preis) => `Karten neu würfeln für ${preis} Segen`,
      rerollHinweis: (start) => `Preis steigt je Reroll, um Mitternacht wieder ${start}`,
    },
  },

  // Fenster mit den neuen Karten (nach einer Truhe oder einem Prestige)
  belohnung: {
    truhe: (name) => `${name} geöffnet!`,
    prestige: 'Prestige-Belohnung',
    prestigeMitTruhe: (truhe) => `Prestige-Belohnung + ${truhe}`, // ab 0.67.0, Meilenstein-Truhe (Vorschlag Claude)
    manna: 'Manna eingesammelt!', // ab 0.32.0, Mose (Vorschlag Claude)
    karten: (n) => (n === 1 ? '1 neue Karte' : `${n} neue Karten`),
    plus: (n) => `+${n}`,
    spenden: 'Spenden',
    segen: 'Segen',
    neu: 'Neu!', // Abzeichen an einer seltenen Karte, die man zum ersten Mal bekommt (ab 0.8.0-3)
    neueKarte: 'Neue Karte!', // Banner über einer neu freigeschalteten Karte beim Aufdecken (ab 0.16.0)
    neueKarteWeiter: 'Tippen zum Weiter', // Hinweis unter der großen neuen Karte in der Mitte (ab 0.22.0)
    knopf: 'Super!',
    knopfGrrr: 'Grrr', // ab 1.26.1 (Feedback #29, Wortlaut Lukas): zweiter Knopf nur nach dem Truhenkauf im Shop, macht dasselbe wie „Super!“
    schliessen: 'Schließen',
    // Truhen-Show (ab 0.41.0, Wunsch Lukas „richtig geile Animationen beim Truhen öffnen“) – Texte Vorschlag Claude
    show: {
      tippen: 'Tippe die Truhe an!',
      fester: 'Fester!',
      gleich: 'Gleich …!',
      aufwertung: 'Aufwertung!',
      jetzt: (name) => `Jetzt: ${name}`,
      weiter: 'Tippen zum Aufdecken',
      zaehler: (nr, gesamt) => `${nr}/${gesamt}`,
      mal: (n) => `×${n}`,
      ueberspringen: 'Überspringen',
      ausruf: { selten: 'Selten!', sehrSelten: 'Sehr selten!', ultraSelten: 'ULTRA SELTEN!', episch: 'EPISCH!!', legendaer: 'LEGENDÄR!!!' },
      label: 'Truhe öffnen',
    },
  },

  // Booster-Pack (ab 0.75.0, Wunsch Lukas). Titel/Text der Danke-Meldung kommen vom Server (Tabelle idlechurch_meldungen).
  // Texte Vorschlag Claude.
  booster: {
    belohnungTitel: 'Dein Booster-Pack',
    label: 'Booster-Pack aufreißen',
    reissen: 'Wisch über die Kante oder tipp drauf!',
    fester: 'Noch mal!',
    karten: 'Tipp eine Karte zum Aufdecken',
    alle: 'Alle aufdecken',
    weiter: 'Weiter',
  },

  offline: {
    titel: 'Willkommen zurück!',
    text: (dauer) => `Während du weg warst (${dauer}):`,
    knopf: 'Super!',
  },

  // Trades (ab 0.32.0): Sprechblase wörtlich Lukas, Rest Vorschlag Claude (lockerer Ton der Figuren)
  trades: {
    blase: 'joo sollen wir traden, bro?', // Wunsch Lukas (wörtlich)
    wer: { opa: 'Opa auf der Bank', kind: 'Kind mit Drachen' }, // nur für Vorlese-Hilfen
    blaseLabel: (wer) => `${wer} will tauschen`,
    titel: { opa: 'Kleiner Tausch, bro?', kind: 'Deal, bro?' },
    duGibst: 'Du gibst',
    duBekommst: 'Du bekommst',
    duHast: (n) => `du hast: ${n}`,
    mal: (n) => `×${n}`,
    rest: (sek) => `noch ${uhrText(sek)}`,
    annehmen: 'Annehmen',
    ablehnen: 'Ablehnen',
    zuWenig: 'Reicht noch nicht',
    schliessen: 'Schließen',
    danke: 'Deal! 🤝',
    schade: 'Okay, bro.',
  },
};
