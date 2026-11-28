// INHALT: alle Texte, die im Spiel sichtbar sind.
// Nur hier Texte ändern, nirgends sonst.

export const TEXTE = {
  waehrung: {
    spenden: 'Spenden',
    segen: 'Segen',
  },
  proSekunde: (wert) => `+${wert}/s`,

  leiste: {
    karten: 'Karten',
    shop: 'Shop',
    erfolge: 'Erfolge',
    einstellungen: 'Einstellungen',
  },

  welt: {
    bauen: 'BAUEN!',
    plusEins: '+1',
    max: 'MAX',
    maxAnzahl: (n) => `+${n}`,
    nichtsKaufbar: '–',
    stufe: (n) => `Stufe ${n}`,
    bisBonus: (stufe, bonus) => `${stufe}/${bonus}`,
    nochNichtGebaut: 'Noch nicht gebaut',
    einsammeln: 'Einsammeln!',
    auto: 'AUTO',
  },

  flug: {
    bonus: 'BONUS ×2!',
    segen: (n) => `+${n} Segen`,
  },

  karte: {
    ministryNr: (nr, gesamt) => `Ministry ${nr} von ${gesamt}`,
    spendenProDurchlauf: 'Spenden pro Durchlauf',
    dauer: 'Dauer eines Durchlaufs',
    proSekunde: 'Spenden pro Sekunde',
    naechsterBonus: 'Nächster Bonus',
    naechsterBonusWert: (n) => `Stufe ${n}`,
    verbessern: 'Verbessern',
    schliessen: 'Schließen',
    ausgebaut: '✓',
    mitarbeiter: 'Mitarbeiter',
    keinMitarbeiter: 'Kommt mit dem Bauen',
    laeuftAutomatisch: 'Läuft automatisch',
    automatisierenKostet: 'Automatisieren kostet',
  },

  charakter: {
    zustaendig: (ministry) => `Zuständig für ${ministry}`,
    level: (n) => `Level ${n}`,
    boni: 'Boni',
    ertrag: 'Spenden pro Durchlauf',
    tempo: 'Dauer eines Durchlaufs',
    faktor: (x) => `×${x}`,
    naechstesLevel: (n) => `Level ${n} bringt`,
    maxLevel: 'Höchstes Level erreicht',
    schliessen: 'Schließen',
  },

  upgrades: {
    ausstattung: { titel: 'Ausstattung', text: 'Mehr Spenden pro Durchlauf' },
    tempo: { titel: 'Tempo', text: 'Kürzere Durchläufe' },
  },

  sammlung: {
    titel: 'Karten',
    ministryKarten: 'Ministry-Karten',
    charakterKarten: 'Charakter-Karten',
    anzahl: (frei, gesamt) => `${frei}/${gesamt}`,
    level: (n) => `Lv. ${n}`,
    ausbau: (n) => `${n}× verbessert`,
    schliessen: 'Schließen',
  },

  offline: {
    titel: 'Willkommen zurück!',
    text: (dauer) => `Während du weg warst (${dauer}):`,
    knopf: 'Super!',
  },
};
