// INHALT: Texte des Minispiels „Himmelfahrt“ (ab 1.15.0, Wunsch Lukas 21.12.2026).
// Alle Texte Vorschlag Claude – von Lukas noch nicht freigegeben.
export const TEXTE_HIMMELFAHRT = {
  himmelfahrt: {
    titel: 'Himmelfahrt',
    schliessen: 'Schließen',
    regel: 'Flieg so hoch du kannst und weich allem aus, was dir entgegenkommt. Taube und Feuerzunge darfst du einsammeln.',
    bedienung: 'Wischen oder tippen wechselt die Spur – überall auf dem Bildschirm.',
    start: 'Los geht’s',
    nochmal: 'Nochmal',
    zurueck: 'Zur Übersicht',
    hoehe: (m) => `${m} m`,
    best: (m) => `Bestwert: ${m} m`,
    keinBest: 'Noch kein Bestwert',
    ende: 'Angekommen!',
    ergebnis: (m) => `Du hast ${m} m geschafft.`,
    neuerBest: 'Neuer Bestwert!',
    lebenLabel: (n) => `Noch ${n} Treffer frei`,
    links: 'Nach links',
    rechts: 'Nach rechts',
    // Online-Rangliste
    rangliste: 'Rangliste',
    name: 'Name',
    spalteHoehe: 'Höhe',
    platz: (n) => `${n}.`,
    du: (name) => `${name} (du)`,
    laedt: 'Rangliste lädt …',
    fehler: 'Rangliste gerade nicht erreichbar.',
    leer: 'Noch niemand in der Rangliste.',
    ohneKonto: 'Melde dich in den Einstellungen an, um in der Rangliste zu stehen.',
    // ab 1.16.0: Segen-Preise der Rangliste (Texte Vorschlag Claude, Go Lukas 21.12.2026; Werte: HIMMELFAHRT.belohnung)
    preise: 'Bis 31.12., 18 Uhr: Die besten 10 bekommen Segen.',
    preisZeile: (von, bis, segen) => `Platz ${von === bis ? von : `${von}–${bis}`}: ${segen}`,
    preisTrenner: ' · ',
  },
};
