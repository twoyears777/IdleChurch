// INHALT: Prüfungen (Mali) und Gaben (einzigartige Boni der Ministries) – ab 0.35.0, Wunsch Lukas 02.12.2026.
// Idee Lukas: Nach jedem Prestige wählt man die Ministries selbst aus. Jeder Durchlauf hat eigene Prüfungen
// (z. B. „Spenden halbiert“), jedes Ministry eine eigene Gabe. Man gleicht eine Prüfung mit dem passenden Ministry aus
// oder nimmt sie in Kauf und stärkt etwas anderes.
// Nur Werte, keine Logik (js/logik/pruefungen.js). Namen/Texte in js/inhalte/texte.js → pruefungen / gaben.
// Alle Zahlen Vorschlag Claude (Balancing-Chat prüft, docs/BALANCING-PRUEFEN.md). Faktor-Gaben nach Simulation halbiert:
// mit voller Stärke 40 Prestiges ~25 % schneller als 0.34, mit halber etwa gleich schnell, ohne Gaben ~50 % langsamer.

// Wie viele Prüfungen ein Durchlauf hat, nach der Nummer des Prestiges, das ihn gestartet hat.
// abPrestige aufsteigend; das letzte passende gilt. Prestige 1–2: keine (man lernt die Auswahl erst kennen).
// ab 0.55.0 (Balancing-Chat, Go Lukas 07.12.2026): die 3. Prüfung ab Prestige 25 ist gestrichen. Aus der Simulation
// (npm run sim:prestige, 6 Durchgänge): Viel-Spieler Prestige 31–45 ca. 43 h → 29 h (Ziel ca. 24 h); noch kein Spieler war bei 25.
export const PRUEFUNGEN_ANZAHL = [
  { abPrestige: 1, anzahl: 0 },
  { abPrestige: 3, anzahl: 1 },
  { abPrestige: 10, anzahl: 2 },
];

// Prüfungen. art = was sie verändert (Logik), faktor = so stark, gegen = das Ministry, dessen Gabe sie ausgleicht.
// Gezogen werden nur Prüfungen, deren Gegen-Ministry man schon wählen kann (Start-Ministry oder Karte frei).
//  spenden       Spenden aller Ministries ×faktor
//  dauer         Durchläufe dauern ×faktor
//  offline       Offline-Anteil ×faktor
//  quests        höchstens so viele Quests gleichzeitig (anzahl)
//  abklingen     Abklingzeiten (Tempo-Knopf, Charaktere mit Segen/Karten/Spenden nach Zeit) ×faktor
//  kosten        Bauen und Stufen ×faktor
//  auto          AUTO-Preis ×faktor
//  karren        Abstand des Bibel-Karrens ×faktor
//  bonusKarten   Chance auf eine Karte je Bonus ×faktor
//  pfarrer       Segen vom Pfarrer ×faktor
//  tempo         Tempo-Knopf hält ×faktor so lange (ab 0.40.0)
export const PRUEFUNGEN = [
  { id: 'spendenHalb', art: 'spenden', faktor: 0.5, gegen: 'orgel' },
  { id: 'langsam', art: 'dauer', faktor: 1.25, gegen: 'lobpreis' }, // ab 0.56.0: 1,5 → 1,25 (Sim: +65 % → +23 % Zeit je Prestige)
  { id: 'offlineWenig', art: 'offline', faktor: 0.5, gegen: 'bibel' },
  { id: 'eineQuest', art: 'quests', anzahl: 1, gegen: 'kinderkirche' },
  { id: 'abklingDoppelt', art: 'abklingen', faktor: 2, gegen: 'jugendkreis' },
  { id: 'teuer', art: 'kosten', faktor: 1.3, gegen: 'kirchenchor' }, // ab 0.56.0: 2 → 1,3 (Sim: +80 % → +21 %)
  { id: 'autoTeuer', art: 'auto', faktor: 4, gegen: 'jugendgottesdienst' },
  { id: 'karrenSelten', art: 'karren', faktor: 2, gegen: 'senioren' },
  { id: 'wenigerKarten', art: 'bonusKarten', faktor: 0.5, gegen: 'krabbelgruppe' },
  { id: 'pfarrerWenig', art: 'pfarrer', faktor: 0.5, gegen: 'pfadfinder' },
  // ab 0.40.0 (Wunsch Lukas „ein Malus mehr“, Vorschlag Claude; Balancing-Chat prüft)
  { id: 'tempoKurz', art: 'tempo', faktor: 0.5, gegen: 'blasorchester' },
];

// Gaben der Ministries (wirken nur, solange das Ministry im Durchlauf GEBAUT ist – frühe Plätze wirken also früher).
// Ab 0.35.1 (Wunsch Lukas) sind die Gaben das EINZIGE, was ein Karten-Level verbessert (keine Spenden-/Tempo-Boni mehr).
// Stärke = start + proLevel × (Karten-Level − 1) + sprung × ⌊Level / 10⌋ (Sprung bei Lv. 10, 20, 30 …). Offen nach oben,
// damit spätere höhere Level weiter wirken; grenze nur, wo nötig (fallende Faktoren: nicht kleiner; Karten-Chance: nicht größer).
//  spenden       Spenden aller Ministries ×Stärke
//  geschwindigkeit  alle Ministries laufen Stärke-mal so schnell
//  offline       Offline-Anteil ×Stärke (insgesamt höchstens 100 %)
//  quests        +1 Quest gleichzeitig (höchstens so viele wie normal) und Quest-Truhen +⌊Stärke⌋ Karten
//  abklingen     Abklingzeiten ×Stärke
//  kosten        Bauen und Stufen ×Stärke
//  auto          AUTO-Preis ×Stärke
//  karren        Abstand des Bibel-Karrens ×Stärke, dazu +karrenSegen Segen je Karren
//  bonusKarten   Chance auf eine Karte je Bonus +Stärke (Prozentpunkte als Anteil, 0.1 = +10 %)
//  pfarrer       Segen vom Pfarrer ×Stärke
//  tempo         Tempo-Knopf hält Stärke-mal so lange
//  prestigeKarten  beim Prestige +⌊Stärke⌋ Karten
//  bonusSegen    jeder Bonus (Stufe 10, 25 …) +⌊Stärke⌋ Segen
//  ernte         Spenden aller Ministries +Stärke % je Stunde im Durchlauf, wächst höchstens vollNachStd Stunden lang (ab 1.31.0)
//  offlineStunden  höchste Offline-Zeit +Stärke Stunden (ab 1.31.0)
//  rueckenwind   alle REGELN.rueckenwind.abstandSek Sekunden laufen alle Ministries Stärke Sekunden lang schneller (ab 1.31.0)
// Werte bei Lv. 30 etwa wie in 0.35.0 (dort mit Obergrenze), Simulation siehe docs/BALANCING-PRUEFEN.md.
export const GABEN = {
  orgel: { art: 'spenden', start: 1.25, proLevel: 0.01, sprung: 0.05 },
  lobpreis: { art: 'geschwindigkeit', start: 1.12, proLevel: 0.007, sprung: 0.03 },
  bibel: { art: 'offline', start: 1.25, proLevel: 0.015, sprung: 0.05 },
  kinderkirche: { art: 'quests', start: 1, proLevel: 0.05, sprung: 0.5 },
  jugendkreis: { art: 'abklingen', start: 0.88, proLevel: -0.003, sprung: -0.02, grenze: 0.5 },
  kirchenchor: { art: 'kosten', start: 0.88, proLevel: -0.003, sprung: -0.02, grenze: 0.5 },
  jugendgottesdienst: { art: 'auto', start: 0.75, proLevel: -0.004, sprung: -0.02, grenze: 0.25 },
  senioren: { art: 'karren', start: 0.83, proLevel: -0.003, sprung: -0.02, grenze: 0.5, karrenSegen: 2 },
  krabbelgruppe: { art: 'bonusKarten', start: 0.1, proLevel: 0.004, sprung: 0.01, grenze: 0.3 },
  pfadfinder: { art: 'pfarrer', start: 1.25, proLevel: 0.015, sprung: 0.05 },
  blasorchester: { art: 'tempo', start: 1.25, proLevel: 0.02, sprung: 0.05 },
  jungschar: { art: 'prestigeKarten', start: 5, proLevel: 0.15, sprung: 0.5 },
  kirchencafe: { art: 'bonusSegen', start: 1, proLevel: 0.05, sprung: 0.5 },
  // ab 1.12.0 (Wunsch Lukas „neue Gabe“, Zahlen Vorschlag Claude): Spenden aller Ministries, Lv. 1 ×1,5 → Lv. 30 ×2,38
  // (Orgel Lv. 30 ×1,69). Eigene art, wirkt zusätzlich zu 'spenden'. Nur mit Schalter 'juengerschule'.
  juengerschule: { art: 'juengerschaft', start: 1.5, proLevel: 0.02, sprung: 0.1 },
  // ab 1.31.0 (Go Lukas 29.12.2026, Zahlen Vorschlag Claude; nur mit Schalter 'neueministries')
  gemeindegarten: { art: 'ernte', start: 3, proLevel: 0.07, sprung: 0.3, vollNachStd: 13.3333 }, // Lv. 1 höchstens +40 %, Lv. 30 +5,9 % je Stunde, höchstens +79 %
  livestream: { art: 'offlineStunden', start: 2, proLevel: 0.05, sprung: 0.5 }, // Lv. 30 +4,95 h
  missionsflieger: { art: 'rueckenwind', start: 60, proLevel: 1, sprung: 5 }, // Lv. 30 104 s
};
