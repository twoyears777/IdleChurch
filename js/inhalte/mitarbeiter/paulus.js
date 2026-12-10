// INHALT: Charakter Paulus – epische Karte (ab 0.32.0, Wunsch Lukas).
// Paulus gehört zu keinem Ministry und steht auf dem Marktplatz (Reserve-Platz, design/marktplatz.js).
// Fähigkeit „Mission“ (Wunsch Lukas): reduziert die Baukosten für neue Ministries (nur das Bauen eines Platzes,
// nicht Stufen/AUTO; nur im Hauptspiel). Antippen: auf Missionsreise schicken – dann ist er weg und gibt keinen Rabatt.
// Ist er zurück, bringt Antippen viel Segen oder mit kleiner Chance eine epische Karte. Logik: js/logik/paulus.js.
// Name hier einfach ändern (die id bleibt, sonst geht der Spielstand verloren). Aussehen in design/aussehen.js.
export default {
  id: 'paulus',
  name: 'Paulus',
  seltenheit: 'episch',
  ministry: null,
  paulusMission: {
    // Baukosten neuer Ministries: Lv. 1 −10 %, je Level weitere −3 Punkte, höchstens −40 % (Werte Vorschlag Claude;
    // Steigerung pro Level Wunsch Lukas). Lv. 10 = −37 %.
    baukostenRabatt: 0.10,
    rabattProStufe: 0.03,
    rabattMax: 0.40,
    // Missionsreise: 3 h auf Lv. 1 (Wunsch Lukas), je Level 0,1 h (6 min) kürzer, nie unter 2 h (Vorschlag Claude). Lv. 10 = 2 h 6 min.
    reiseStunden: 3,
    reiseKuerzerProStufe: 0.1,
    reiseMinStunden: 2,
    // „große Menge Segen“ (Wunsch Lukas) je Reise, zufällig zwischen min und max (ab 0.33.0 Balancing-Chat, Go Lukas: 15–25, vorher 40–60 = bis ca. 200 Segen am Tag;
    // Silbertruhe kostet 100 Segen, Pfarrer gibt 10). Steigt nicht mit dem Level.
    segenMin: 15,
    segenMax: 25,
    // Lv. 11–30 (ab 0.86.0, Wunsch Lukas; Vorschlag Claude): Rabatt und Reise sind ab Lv. 11 am Anschlag, deshalb
    // je Level über 10 +3 % Segen pro Reise (Lv. 30: ×1,6 = 24–40 Segen)
    segenProStufeAb11: 0.03,
    // Chance auf eine epische Karte statt Segen je Reise (Lukas: „mach 0,5% pro missionsreise draus“)
    epischChance: 0.005,
  },
};
