# Plan für die Match-Karte „Jericho“ (Vorschlag Claude, Go Lukas 27.12.2026, gebaut)

Wunsch Lukas 27.12.2026: Map größer und gründlich überarbeiten, „taktisch spielbar … strategisch … und fair“.

- `plan-jericho.webp`: der Entwurf in zwei Bildern. `karte.txt`: dasselbe als Raster (`#` Fels, `B` Busch, `S` Stadtmauer).
- `node plan.mjs [Ausgabe.png]` baut die Karte aus einem Achtel (gespiegelt und gedreht, deshalb für alle vier Ecken gleich), prüft sie und zeichnet sie.

Gemessen: 32 × 32 statt 24 × 24 Felder (Fläche +78 %). Keine Sackgasse, keine Stelle schmaler als zwei Felder, kein Startplatz sieht einen anderen. 6,6 s bis zum nächsten Gegner, 5,0 s in die Mitte. Alte Karte (6000 Runden, Bots): Die Lage des Startplatzes ändert die Siege kaum (24 bis 26 %), aber nur 4 % der Fläche sind Felsen und 4 % Büsche.

Die gespielte Karte steht in `js/inhalte/match.js` → `karte` (dieselbe wie `karte.txt`, dazu `P` für die vier Startplätze). Wer hier etwas ändert, trägt es dort nach; `tests/match.test.mjs` prüft sie.
