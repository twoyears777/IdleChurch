// INHALT: Prüfungen (Mali) und Gaben (einzigartige Boni der Ministries) – ab 0.35.0, Wunsch Lukas 02.12.2026.
// Idee Lukas: Nach jedem Prestige wählt man die Ministries selbst aus. Jeder Durchlauf hat eigene Prüfungen
// (z. B. „Spenden halbiert“), jedes Ministry eine eigene Gabe. Man gleicht eine Prüfung mit dem passenden Ministry aus
// oder nimmt sie in Kauf und stärkt etwas anderes.
// Nur Werte, keine Logik (js/logik/pruefungen.js). Namen/Texte in js/inhalte/texte.js → pruefungen / gaben.
// Alle Zahlen Vorschlag Claude (Balancing-Chat prüft, docs/BALANCING-PRUEFEN.md). Faktor-Gaben nach Simulation halbiert:
// mit voller Stärke 40 Prestiges ~25 % schneller als 0.34, mit halber etwa gleich schnell, ohne Gaben ~50 % langsamer.

// Wie viele Prüfungen ein Durchlauf hat, nach der Nummer des Prestiges, das ihn gestartet hat.
// abPrestige aufsteigend; das letzte passende gilt. Prestige 1–2: keine (man lernt die Auswahl erst kennen).
export const PRUEFUNGEN_ANZAHL = [
  { abPrestige: 1, anzahl: 0 },
  { abPrestige: 3, anzahl: 1 },
  { abPrestige: 10, anzahl: 2 },
  { abPrestige: 25, anzahl: 3 },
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
export const PRUEFUNGEN = [
  { id: 'spendenHalb', art: 'spenden', faktor: 0.5, gegen: 'orgel' },
  { id: 'langsam', art: 'dauer', faktor: 1.5, gegen: 'lobpreis' },
  { id: 'offlineWenig', art: 'offline', faktor: 0.5, gegen: 'bibel' },
  { id: 'eineQuest', art: 'quests', anzahl: 1, gegen: 'kinderkirche' },
  { id: 'abklingDoppelt', art: 'abklingen', faktor: 2, gegen: 'jugendkreis' },
  { id: 'teuer', art: 'kosten', faktor: 2, gegen: 'kirchenchor' },
  { id: 'autoTeuer', art: 'auto', faktor: 4, gegen: 'jugendgottesdienst' },
  { id: 'karrenSelten', art: 'karren', faktor: 2, gegen: 'senioren' },
  { id: 'wenigerKarten', art: 'bonusKarten', faktor: 0.5, gegen: 'krabbelgruppe' },
  { id: 'pfarrerWenig', art: 'pfarrer', faktor: 0.5, gegen: 'pfadfinder' },
];

// Gaben der Ministries (wirken nur, solange das Ministry im Durchlauf GEBAUT ist – frühe Plätze wirken also früher).
// Stärke = start + proLevel × (Karten-Level − 1), begrenzt auf grenze (bei Faktoren unter 1: nicht kleiner als grenze).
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
export const GABEN = {
  orgel: { art: 'spenden', start: 1.25, proLevel: 0.015, grenze: 1.75 },
  lobpreis: { art: 'geschwindigkeit', start: 1.12, proLevel: 0.01, grenze: 1.5 },
  bibel: { art: 'offline', start: 1.25, proLevel: 0.025, grenze: 1.75 },
  kinderkirche: { art: 'quests', start: 1, proLevel: 0.1, grenze: 3 },
  jugendkreis: { art: 'abklingen', start: 0.88, proLevel: -0.005, grenze: 0.75 },
  kirchenchor: { art: 'kosten', start: 0.88, proLevel: -0.005, grenze: 0.75 },
  jugendgottesdienst: { art: 'auto', start: 0.75, proLevel: -0.005, grenze: 0.6 },
  senioren: { art: 'karren', start: 0.83, proLevel: -0.005, grenze: 0.75, karrenSegen: 2 },
  krabbelgruppe: { art: 'bonusKarten', start: 0.1, proLevel: 0.005, grenze: 0.25 },
  pfadfinder: { art: 'pfarrer', start: 1.25, proLevel: 0.025, grenze: 1.75 },
  blasorchester: { art: 'tempo', start: 1.25, proLevel: 0.025, grenze: 2 },
  jungschar: { art: 'prestigeKarten', start: 5, proLevel: 0.2, grenze: 10 },
  maennerchor: { art: 'bonusSegen', start: 1, proLevel: 0.1, grenze: 3 },
};
