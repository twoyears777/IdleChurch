// INHALT: Spielregeln, die für alle Ministries gelten.
// Nur Werte, keine Logik. Zum Anpassen einfach die Zahlen ändern.

export const REGELN = {
  // Ab diesen Stufen gibt es einen Bonus (Ertrag ×2).
  // Danach geht es alle `bonusAbstandDanach` Stufen weiter (150, 200, 250 …).
  bonusStufen: [10, 25, 50, 100],
  bonusAbstandDanach: 50,
  bonusFaktor: 2,

  // So viel Segen gibt jeder erreichte Bonus.
  segenProBonus: 1,

  // Mitarbeiter-Level: ab Level 2 gibt jedes Level abwechselnd
  // mehr Ertrag (gerade Level) und mehr Geschwindigkeit (ungerade Level).
  mitarbeiterStartLevel: 1,
  mitarbeiterMaxLevel: 10,
  mitarbeiterErtragFaktor: 1.5,   // Spenden pro Durchlauf ×1,5
  mitarbeiterGeschwindigkeitFaktor: 2, // doppelt so schnell (Wunsch Lukas, 28.11.2026; vorher Dauer ×0,9)
  // Segen-Preis für Level 2, 3, … 10 eines Mitarbeiters
  mitarbeiterLevelKosten: [2, 3, 5, 8, 12, 18, 25, 35, 50],

  // Prestige: geht, sobald man mehr Spenden auf dem Konto hat, als das Bauen des
  // höchsten Platzes kostet. Spenden, Stufen und AUTO werden zurückgesetzt, danach werden
  // die Ministries neu gezogen. Segen pro Prestige = segenGrund + segenProPrestige × (Nummer
  // dieses Prestiges), also 6, 7, 8 … (Entscheidung Lukas, 28.11.2026).
  prestigeSegenGrund: 5,
  prestigeSegenProPrestige: 1,

  // Offline-Einnahmen (nur automatisierte Ministries) höchstens so viele Stunden.
  offlineMaxStunden: 8,
  // Meldung "Willkommen zurück" erst, wenn man mindestens so viele Sekunden weg war.
  // Kürzer weg: keine Meldung, die Spenden kommen trotzdem dazu.
  offlineMeldungAbSekunden: 60,

  // Ring über dem Ministry (ab 0.7.0, Wunsch Lukas): Ist ein Durchlauf kürzer als so viele
  // Sekunden, läuft der Ring nicht mehr, sondern leuchtet nur noch (Vorschlag Claude: 0,5 s,
  // darunter würde er nur noch flackern). Aussehen in design/ (--ring-leuchten).
  ringLeuchtenUnterSek: 0.5,

  // Alle wie viele Sekunden automatisch gespeichert wird.
  speichernAlleSek: 5,
  // Alle wie viele Sekunden zusätzlich eine Sicherungskopie geschrieben wird (ab 0.7.0).
  // Ist der Spielstand einmal kaputt, wird sie beim Start genommen.
  sicherungAlleSek: 60,

  // Seltenheitsstufen der Karten, von gewöhnlich aufwärts. Jede Karte trägt ihre Stufe
  // in ihrer Datei (seltenheit: '…'). Namen in texte.js, Aussehen in design/aussehen.js.
  // Weitere Stufen legt Lukas später fest.
  seltenheiten: ['gewoehnlich'],

  // Level-Rahmen (ab 0.6.0): Farbe des Kartenrahmens je nach Karten-Level.
  // ab = ab welchem Level die Stufe gilt. Farben und Animation in design/ (thema.css, elemente.css).
  // Gilt für Ministry- und Charakter-Karten. Die Seltenheit zeigt sich später NICHT über den Rahmen.
  levelRahmen: [
    { ab: 1, stufe: 'bronze' },
    { ab: 10, stufe: 'silber' },
    { ab: 20, stufe: 'gold' },
    { ab: 30, stufe: 'smaragd' },
    { ab: 40, stufe: 'amethyst' },
    { ab: 50, stufe: 'regenbogen' },
  ],
};
