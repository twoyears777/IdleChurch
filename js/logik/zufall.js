// LOGIK: Fester Zufall pro Spielstand (ab 0.58.2, Wunsch Lukas 07.12.2026: „Truhen-Trick“ verhindern).
// Truhen, Korb, Kartenshop-Reroll, Quest-Truhen, Prestige-Karten usw. würfeln nicht mehr mit Math.random, sondern mit
// einer Zahlenfolge, die nur vom Spielstand abhängt (Saat + Zähler in dauerhaft). Holt man eine alte Sicherung zurück
// und öffnet dieselbe Truhe noch einmal, kommt genau dasselbe heraus. Kein HTML, keine Texte, keine Farben.

// Kleine, schnelle Zahlenfolge (mulberry32) → Funktion wie Math.random (0 ≤ x < 1)
export function zufallAus(start) { return folge(start); } // ab 1.25.0: feste Folge aus einer Saat (Arche-Quests)
function folge(start) {
  let a = start >>> 0;
  return () => {
    a = (a + 0x6D2B79F5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Text → 32-Bit-Zahl (FNV-1a)
function streuwert(text) {
  let h = 0x811C9DC5;
  for (let i = 0; i < text.length; i++) h = Math.imul(h ^ text.charCodeAt(i), 0x01000193);
  return h >>> 0;
}

// Saat für alte Spielstände ohne Saat: aus dem Spielstand selbst (gleicher Stand → gleiche Saat), nicht zufällig –
// sonst würde jede alte Sicherung beim Zurückholen eine neue Saat bekommen und der Trick ginge dort weiter.
function saatAusStand(d) {
  const karten = Object.entries(d.mitarbeiter || {}).map(([id, k]) => `${id}:${k?.level || 0}:${k?.anzahl || 0}`).sort().join('|');
  return streuwert(`${Math.floor(Number(d.prestige) || 0)}#${karten}`);
}

// Wie spielZufall, zählt den Zähler aber erst beim ersten echten Würfeln weiter (ab 0.69.0) – für Aufrufe, die oft
// gar nicht würfeln (Karten-Shop-Zeitblock prüfen, Stufen kaufen ohne Bonus-Stufe).
export function spaeterZufall(zustand) {
  let f = null;
  return () => { if (!f) f = spielZufall(zustand); return f(); };
}

// Zufallsfunktion für die nächste Aktion; jeder Aufruf zählt den Zähler im Spielstand weiter.
export function spielZufall(zustand) {
  const d = zustand.dauerhaft;
  if (!Number.isInteger(d.zufallSaat) || d.zufallSaat < 0) {
    // ab 1.5.2: ein ganz neuer Spielstand (kein Prestige, keine Karten) bekommt eine zufällige Saat – vorher starteten alle
    // neuen Spieler mit derselben Saat und zogen dieselben ersten Karten.
    const neu = !(Number(d.prestige) > 0) && !Object.keys(d.mitarbeiter || {}).length;
    d.zufallSaat = neu ? Math.floor(Math.random() * 0x100000000) : saatAusStand(d);
  }
  d.zufallZaehler = Math.max(0, Math.floor(Number(d.zufallZaehler) || 0)) + 1;
  return folge(d.zufallSaat ^ Math.imul(d.zufallZaehler, 0x9E3779B1));
}
