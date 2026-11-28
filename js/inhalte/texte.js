// INHALT: alle Texte, die im Spiel sichtbar sind.
// Nur hier Texte ändern, nirgends sonst.

export const TEXTE = {
  waehrung: {
    spenden: 'Spenden',
    segen: 'Segen',
    prestige: 'Prestige', // Zähler oben im Kopf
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
    ministryNr: (nr, gesamt) => `Platz ${nr} von ${gesamt}`,
    spendenProDurchlauf: 'Spenden pro Durchlauf',
    dauer: 'Dauer eines Durchlaufs',
    proSekunde: 'Spenden pro Sekunde',
    naechsterBonus: 'Nächster Bonus',
    naechsterBonusWert: (n) => `Stufe ${n}`,
    schliessen: 'Schließen',
    level: (n) => `Level ${n}`,
    automatisierung: 'Automatisierung',
    automatisierenNachBauen: 'Möglich, sobald das Ministry gebaut ist',
    laeuftAutomatisch: 'Läuft automatisch',
    automatisierenKostet: 'Automatisieren kostet',
    nichtImLauf: 'In diesem Lauf nicht dabei',
  },

  level: {
    naechstes: 'Nächstes Level',
    bringt: (n) => `Level ${n} bringt`,
    ertrag: (x) => `Spenden pro Durchlauf ×${x}`,
    tempo: (x) => `Dauer eines Durchlaufs ×${x}`,
    hoechstes: 'Höchstes Level erreicht',
  },

  charakter: {
    zustaendig: 'Zuständig für', // steht über dem Ministry-Schildchen
    zumMinistry: (ministry) => `${ministry} öffnen`, // für Vorlese-Hilfen
    level: (n) => `Level ${n}`,
    boni: 'Boni',
    ertrag: 'Spenden pro Durchlauf',
    tempo: 'Dauer eines Durchlaufs',
    faktor: (x) => `×${x}`,
    schliessen: 'Schließen',
  },

  // Sammelkarten (Ministry- und Charakter-Karten)
  tcg: {
    ministry: 'Ministry',
    mitarbeiter: 'Mitarbeiter',
    levelKurz: 'Lv.',
    nummer: (nr, gesamt) => `${String(nr).padStart(3, '0')}/${String(gesamt).padStart(3, '0')}`,
    kartenBonus: 'Karten-Bonus',
    keinKartenBonus: 'Noch kein Bonus',
  },
  seltenheit: {
    gewoehnlich: 'Gewöhnlich',
  },

  navigation: {
    zurueckZu: (ziel) => ziel, // Beschriftung des Zurück-Knopfs, z. B. „Karten“ (Pfeil kommt aus dem Design)
  },

  sammlung: {
    titel: 'Karten',
    ministryKarten: 'Ministry-Karten',
    charakterKarten: 'Charakter-Karten',
    anzahl: (frei, gesamt) => `${frei}/${gesamt}`,
    level: (n) => `Lv. ${n}`,
    verbesserbar: 'Kann mit deinem Segen verbessert werden', // für Vorlese-Hilfen am Abzeichen
    schliessen: 'Schließen',
  },

  spendenUebersicht: {
    titel: 'Spenden pro Sekunde',
    gesamt: 'Zusammen',
    stufe: (n) => `Stufe ${n}`,
    anteil: (prozent) => `${prozent} %`,
    leer: 'Noch kein Ministry automatisiert',
    schliessen: 'Schließen',
  },

  // Fenster beim Antippen des Prestige-Zählers (Platzhalter-Texte, Lukas kann sie ändern)
  prestige: {
    titel: 'Prestige',
    bisher: (n) => `Bisher ${n}× Prestige`,
    text: (anzahl) => `Neu anfangen: ${anzahl} Ministries werden zufällig neu gezogen und verteilt.`,
    bekommst: 'Du bekommst',
    zurueckgesetzt: 'Wird zurückgesetzt',
    zurueckgesetztWas: 'Spenden, Stufen und AUTO',
    bleibt: 'Bleibt',
    bleibtWas: 'Segen, Karten-Level und Mitarbeiter',
    knopf: 'Prestige!',
    abKontostand: 'Möglich ab einem Kontostand von',
    schliessen: 'Schließen',
  },

  // Erfolge (Platzhalter-Texte, Lukas kann sie ändern)
  erfolge: {
    titel: 'Erfolge',
    rang: 'Sammler-Rang',
    rangText: 'Jede erreichte Erfolgs-Stufe gibt 1 Punkt',
    boni: { name: 'Boni-Sammler', text: (ziel) => `Sammle ${ziel} Boni` },
    charakter: { name: 'Jünger-Mentor', text: (ziel) => `Verbessere Charakter-Karten ${ziel}×` },
    ministry: { name: 'Gemeinde-Bauer', text: (ziel) => `Verbessere Ministry-Karten ${ziel}×` },
    stufe: (n, gesamt) => `Stufe ${n}/${gesamt}`,
    stufeBand: (n, gesamt) => `${n}/${gesamt}`, // Band unter der Medaille
    fortschritt: (wert, ziel) => `${wert} / ${ziel}`,
    einsammeln: 'Einsammeln',
    belohnung: 'Belohnung',
    fertig: 'Alle Stufen geschafft!',
    erreicht: 'Erfolg erreicht!',
    schliessen: 'Schließen',
  },

  offline: {
    titel: 'Willkommen zurück!',
    text: (dauer) => `Während du weg warst (${dauer}):`,
    knopf: 'Super!',
  },
};
