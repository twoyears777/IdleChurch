# Match-Spiel „Riesen“ (Prototyp, kein Spielcode, wird nirgends geladen)

Zwischenstand vom 27.12.2026. **Vorschlag Claude, noch kein Go von Lukas.** Wunsch Lukas 27.12.2026: „Wir brauchen ja ein klaren unterschied zu brawlstars, sofort erkennbar. Sonst sind wir nur brawlstars in schlechter.“

![Probebild](vorschlag-riesen.webp)

## Die Idee
Manna ist Größe, Kraft und Leben in einem. Wer sammelt, wird sichtbar zum Riesen. Jeder Treffer lässt Manna herausplatzen, das sich jeder schnappen kann. Raus ist, wer mit 0 Manna getroffen wird. Riesen sind langsamer, leichter zu treffen und verlieren von selbst Manna (gehortetes Manna verdirbt, 2. Mose 16,20). Lebensbalken und Farbringe der Gegner fallen weg. Steuerung, Wüste, Mose, Paulus und Sandsturm bleiben.

## Werte und Ergebnis (aus der Simulation, 1000 Runden, Bots gegen Bots, ohne Spezialfähigkeiten)
`node sim.mjs 1000 '{"start":3,"jeTreffer":3,"anteil":0.3,"schutz":1.5,"streu":2}'` (mit einem dritten Wert, z. B. `alt`: dasselbe fürs heutige Spiel)

| | heute | Riesen |
|---|---|---|
| Dauer kurz/mittel/lang | 44/63/71 s | 31/63/72 s |
| erster raus | 21 s | 18 s |
| der Größte wechselt | 3-mal | 13-mal |
| Größter bei 25 s gewinnt / Kleinster gewinnt | 47 % / 17 % | 55 % / 18 % |
| Siege bei Können 0,2 / 0,9 (Gegner 0,5) | 5 % / 50 % | 15 % / 51 % |

Bedeutung der Werte: `start` Manna am Anfang, `jeTreffer` + `anteil` = so viel platzt je Treffer raus, `schutz` Sekunden unverwundbar bei 0, `streu` wie weit es fliegt, `zug` 0,6 = wie weit zum Schützen hin, `schwer`/`verfall` = ab 14 Manna alle 1,5 s eins weg, `klein`/`je` = Größe 0,65 + 0,075 je Manna, `zu` 70 = Sturm ganz zu.

## Noch offen
- Spezialfähigkeiten sind im Prototyp aus, Mose und Paulus noch nicht gegeneinander abgestimmt.
- Die Bots im Spiel brauchen die neue Taktik aus `kern.mjs`: Können steuert nur Zielen, Ausweichen und Reaktion. Mit der alten Taktik zählte Können nicht.
- `kern.mjs` nutzt an einer Stelle `**`. Fürs Spiel durch Malnehmen ersetzen (Regel: gleiche Runde in jedem Browser, siehe `tests/match.test.mjs`).
- Kamera: Ein Riese darf auf dem kleinen iPhone nicht das halbe Bild verdecken.

Dateien: `kern.mjs` Regeln + Bot, `sim.mjs` Simulation, `bild.py` → `bild.mjs`/`bild.html` Probebild.
