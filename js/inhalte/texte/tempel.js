// INHALT: Texte des Minispiels „Salomos Tempel“ (ab 1.44.0, Wunsch Lukas 02.01.2027).
// Alle Texte Vorschlag Claude – von Lukas noch nicht freigegeben.
export const TEXTE_TEMPEL = {
  tempel: {
    titel: 'Salomos Tempel',
    schliessen: 'Schließen',
    regel: 'Mach die Reihen voll und bau den Tempel. Liegen die Steine bis oben, ist Schluss.',
    bedienung: 'Wischen schiebt, tippen dreht, runterwischen setzt ab.',
    bibel: 'Die Steine waren schon fertig behauen, kein Hammer war zu hören (1. Könige 6,7).',
    idee: 'Idee von wendelin', // Name mit Zustimmung (Häkchen bei der eingeschickten Idee)
    start: 'Los geht’s',
    nochmal: 'Nochmal',
    zurueck: 'Zur Übersicht',
    punkte: 'Punkte',
    naechster: 'Gleich',
    punkteWert: (n) => `${n}`,
    best: (n) => `Bestwert: ${n} Punkte`,
    keinBest: 'Noch kein Bestwert',
    ende: 'Feierabend!',
    endeFertig: 'Der Tempel steht!',
    ergebnis: (punkte, reihen) => `${punkte} Punkte mit ${reihen} ${reihen === 1 ? 'Reihe' : 'Reihen'}`,
    gebaut: (n, von) => `${n} von ${von} Teilen gebaut`,
    neuerBest: 'Neuer Bestwert!',
    teile: {
      fundament: 'Das Fundament liegt!', mauer1: 'Die Mauern wachsen!', mauer2: 'Die Mauern wachsen!', mauer3: 'Die Mauern stehen!',
      jachin: 'Säule Jachin steht!', boas: 'Säule Boas steht!', gebaelk: 'Zedernholz ist drauf!', dach: 'Das Dach ist drauf!',
      tor: 'Das Tor ist drin!', gold: 'Der Tempel steht!',
    },
    // Online-Rangliste
    rangliste: 'Rangliste',
    name: 'Name',
    spalteWert: 'Punkte',
    platz: (n) => `${n}.`,
    du: (name) => `${name} (du)`,
    laedt: 'Rangliste lädt …',
    fehler: 'Rangliste gerade nicht erreichbar.',
    leer: 'Noch niemand in der Rangliste.',
    ohneKonto: 'Melde dich in den Einstellungen an, um in der Rangliste zu stehen.',
    preise: 'Bis 06.01., 18 Uhr: Die besten 10 bekommen Segen.',
    preisZeile: (von, bis, segen) => `Platz ${von === bis ? von : `${von}–${bis}`}: ${segen}`,
    preisTrenner: ' · ',
  },
};
