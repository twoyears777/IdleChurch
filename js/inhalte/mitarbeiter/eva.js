// INHALT: Charakter Eva – ultra seltene Karte (ab 0.21.0, Wunsch Lukas).
// Eva gehört zu keinem Ministry und steht auf dem Marktplatz neben dem Apfelbaum.
// Antippen in der Spielwelt: alle Ministries laufen eine Zeit lang schneller (wie der Tempo-Knopf, multipliziert sich mit ihm),
// danach Abklingzeit. Nur in der laufenden App, beim Nachholen (offline) nicht (wie Tempo-Knopf).
// Karten gibt es wie bei Elia nur mit viel Glück aus der Silbertruhe und beim Prestige.
// Name hier einfach ändern (die id bleibt, sonst geht der Spielstand verloren). Aussehen in design/aussehen.js.
export default {
  id: 'eva',
  name: 'Eva',
  seltenheit: 'ultraSelten',
  ministry: null,
  // Lv. 1: alle Ministries ×2 Geschwindigkeit für 5 Minuten (Wunsch Lukas), danach 30 Minuten Abklingzeit (Vorschlag Claude).
  // Steigerung abwechselnd (Wunsch Lukas): gerade Level +dauerProStufe Minuten (Lv. 2, 4, …), ungerade Level ab 3 +faktorProStufe (Lv. 3, 5, …).
  evaBoost: { minuten: 5, faktor: 2, abklingMinuten: 30, dauerProStufe: 2, faktorProStufe: 0.5 },
};
