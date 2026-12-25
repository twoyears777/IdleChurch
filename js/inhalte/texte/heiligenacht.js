// INHALT: Texte – Weihnachtsaktion „Die Heilige Nacht“ (ab 1.24.0). Teil von TEXTE (js/inhalte/texte.js).
// Vorschlag Claude (sachlich und warm, kein Witz über das Kind – Design-Leitlinien); Lukas passt an.
export const TEXTE_HEILIGENACHT = {
  heiligenacht: {
    titel: 'Die Heilige Nacht',
    schliessen: 'Schließen',
    rest: (ms) => {
      const std = Math.floor(Math.max(0, ms) / 3600000);
      return std >= 48 ? `Noch ${Math.floor(std / 24)} Tage` : std >= 1 ? `Noch ${std} Std.` : 'Endet gleich';
    },
    bild: 'Deine Krippe',
    figuren: (hat, alle) => `${hat} von ${alle} Figuren`,
    komplett: 'Deine Krippe ist komplett',
    // Geschenke
    tag: (n) => `${n}. Dez.`,
    auspacken: 'Auspacken',
    morgen: 'Morgen',
    uebermorgen: 'Übermorgen',
    offen: 'Ausgepackt',
    tippen: 'Tipp das Geschenk an!',
    tippenNochmal: ['Da raschelt was …', 'Gleich!'],
    geschenkTitel: { heiligabend: 'Frohe Weihnachten!', tag1: 'Besuch vom Feld', tag2: 'Der Stall wird voll' },
    auftritt: {
      heiligabend: { titel: 'Maria, Josef und das Kind', text: 'Heute ist es so weit. Deine Krippe ist nicht mehr leer.' },
      tag1: { titel: 'Hirten und Schafe', text: 'Sie haben alles stehen und liegen lassen. Nur die Schafe mussten mit.' },
      tag2: { titel: 'Ochs und Esel', text: 'Eigentlich ist das ihr Stall. Sie rücken gern zusammen.' },
      weiser1: { titel: 'Der erste Weise ist da', text: 'Er bringt Gold.' },
      weiser2: { titel: 'Der zweite Weise ist da', text: 'Er bringt Weihrauch.' },
      weiser3: { titel: 'Der dritte Weise ist da', text: 'Er bringt Myrrhe.' },
    },
    weiter: 'In die Krippe stellen',
    // Weg der Weisen
    weg: 'Der Weg der Weisen',
    wegText: (fehlen) => (fehlen === 1 ? 'Noch 1 Quest-Truhe, dann geht der Weg weiter.' : `Noch ${fehlen} Quest-Truhen, dann geht der Weg weiter.`),
    wegDa: 'Bring den nächsten Weisen zur Krippe!',
    wegFertig: 'Alle drei sind da. Holst du überall drei Sterne?',
    etappe: (n) => `Etappe ${n}`,
    losreiten: 'Losreiten',
    // Minispiel „Dem Stern nach“
    ritt: {
      titel: 'Dem Stern nach',
      laedt: 'Kamele werden gesattelt …',
      fehlt: 'Das hat nicht geladen',
      fehltText: 'Bist du online? Versuch es gleich nochmal.',
      hinweisSprung: 'Tippen: springen\nNochmal tippen: höher',
      hinweisFlug: 'Halten: steigen',
      lob: ['Super!', 'Klasse!', 'Alle!', 'Stark!'],
      schaf: 'Määäh!',
      sterne: (n, alle) => `${n} von ${alle} Sternen`,
      geschafft: 'Etappe geschafft!',
      geschafftText: ['Alle Sterne? Da geht noch was.', 'Richtig gut geritten.', 'Besser geht es kaum.'],
      rast: 'Kurze Rast',
      rastText: 'Die Kamele brauchen eine Pause. Beim nächsten Versuch hast du ein Leben mehr.',
      rastTextVoll: 'Die Kamele brauchen eine Pause. Gleich nochmal?',
      nochmal: 'Nochmal reiten',
      zurueck: 'Zur Krippe',
    },
    weiser: { weiser1: 'Weiser mit Gold', weiser2: 'Weiser mit Weihrauch', weiser3: 'Weiser mit Myrrhe' },
    hinweisDa: 'Neue Etappe offen',
    hinweisDaText: 'Ein Weiser will zu deiner Krippe.',
    // Belohnung für die ganze Krippe
    hintergrund: 'Komplett? Dann gehört dir der Profil-Hintergrund „Heilige Nacht“.',
    hintergrundDa: 'Neu für dich: der Profil-Hintergrund „Heilige Nacht“ unter „Karte gestalten“.',
    // Weihnachtsgruß
    gruss: 'Weihnachtsgruß verschicken',
    grussTitel: 'Dein Weihnachtsgruß',
    grussText: 'Deine Krippe als Karte, für Familie und Freunde.',
    grussLaedt: 'Karte wird gemalt …',
    grussFehler: 'Die Karte ließ sich nicht malen. Versuch es später nochmal.',
    grussSenden: 'Verschicken',
    grussZurueck: 'Zurück zur Krippe',
    grussNachricht: (link) => `Frohe Weihnachten! Das ist meine Krippe aus Idle Church: ${link}`,
    grussGespeichert: 'Karte gespeichert',
    grussGespeichertText: 'Du findest sie in deinen Downloads.',
    karteGross: 'Frohe Weihnachten',
    karteKlein: 'idlechurch.de',
  },
};
