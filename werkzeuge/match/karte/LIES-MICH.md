# Plan für die neue Match-Karte „Jericho“ (Vorschlag Claude 27.12.2026, noch kein Go)

Wunsch Lukas 27.12.2026: Map größer und gründlich überarbeiten, „taktisch spielbar … strategisch … und fair“.

- `plan-jericho.webp`: der Entwurf in zwei Bildern. `karte.txt`: dasselbe als Raster (`#` Fels, `B` Busch, `S` Stadtmauer).
- `node plan.mjs [Ausgabe.png]` baut die Karte aus einem Achtel (gespiegelt und gedreht, deshalb für alle vier Ecken gleich), prüft sie und zeichnet sie.

Gemessen: 32 × 32 statt 24 × 24 Felder (Fläche +78 %). Keine Sackgasse, keine Stelle schmaler als zwei Felder, kein Startplatz sieht einen anderen. 6,6 s bis zum nächsten Gegner, 5,0 s in die Mitte. Alte Karte (6000 Runden, Bots): Die Lage des Startplatzes ändert die Siege kaum (24 bis 26 %), aber nur 4 % der Fläche sind Felsen und 4 % Büsche.

Beim Bauen nötig: Mauern als Kästen statt Kreise im Kern, Wegsuche für die Bots (heute weichen sie nur einzelnen Hindernissen aus), feste Startplätze, Sturm immer zur Mitte, danach Dauer und Figuren neu abstimmen.
