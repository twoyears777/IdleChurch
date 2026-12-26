// INHALT: Texte des Match-Spiels in der Wüste (ab 1.26.0, Wunsch Lukas 26.12.2026). Alle Texte und der Name „Wüstenrunde“ sind
// Vorschlag Claude – von Lukas noch nicht freigegeben. Der Name steht nur hier (titel).
export const TEXTE_MATCH = {
  match: {
    titel: 'Wüstenrunde',
    test: 'Testversion',
    regel: 'Sammle Manna, werde stärker und bleib als Letzter wach.',
    los: 'Los geht’s',
    nochmal: 'Nochmal',
    waehlen: 'Figur wechseln',
    kirche: 'Zur Kirche',
    laedt: 'Die Wüste wird geladen …',
    fehlt: 'Die Bilder konnten nicht geladen werden. Bist du online?',
    figuren: {
      mose: { name: 'Mose', angriff: 'Wasserwelle: breit, kurz, trifft mehrere', spezial: 'Wasserwand: hält Schüsse und Gegner auf' },
      paulus: { name: 'Paulus', angriff: 'Zelthering: schmal und weit', spezial: 'Zelt: fängt vier Schüsse ab' },
    },
    bilanz: (runden, siege) => (runden ? `${runden} ${runden === 1 ? 'Runde' : 'Runden'} · ${siege} ${siege === 1 ? 'Sieg' : 'Siege'}` : 'Deine erste Runde'),
    gegner: (n) => `Du gegen ${n} Bots`,
    du: 'Du',
    bots: ['Bot Levi', 'Bot Ruth', 'Bot Amos', 'Bot Tirza', 'Bot Joel', 'Bot Debora', 'Bot Silas', 'Bot Naemi'], // offen als Bots gekennzeichnet
    uebrig: (n) => `Noch ${n}`,
    ruhe: (sek) => `Sammle Manna! ${sek}`,
    kampf: 'Los!',
    sturm: 'Der Sandsturm kommt!',
    imSturm: 'Raus aus dem Sturm!',
    hilfeLaufen: 'Hier ziehen: laufen',
    hilfeZielen: 'Tippen: schießen\nZiehen: genau zielen',
    spezialBereit: 'Spezial bereit!',
    ko: (name) => `${name} schläft`,
    manna: '+1',
    pause: 'Pause',
    weiter: 'Weiter',
    sieg: 'Sieg!',
    platz: (platz, von) => `Platz ${platz} von ${von}`,
    // je Platz ein kurzer Satz
    trost: { 1: 'Alle anderen schlafen.', 2: 'So knapp! Einer fehlte noch.', sonst: 'Kurz ausgeruht, gleich nochmal.' },
    werte: { ko: 'Schlafen gelegt', manna: 'Manna', dauer: 'Wach geblieben' },
    sekunden: (s) => `${s} s`,
    angriffLabel: 'Angreifen',
    spezialLabel: 'Spezialfähigkeit',
    pauseLabel: 'Pause',
  },
};
