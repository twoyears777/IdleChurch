# Match mit Freunden prüfen

- `node werkzeuge/match/netz/netztest.mjs [wlan|lte|schlecht|mies|a+b] [Runden]`: echter Raum und vier echte Handy-Seiten mit künstlichem Netz in virtueller Zeit, ohne Browser. Zeigt, wie oft die eigene Figur richtiggestellt werden muss, wie viele Eingaben zu spät kommen und wie lang die Runden sind. `wlan+lte` = je zwei Spieler: gewinnt das bessere Netz? `AB=100` = andere Runden, für mehrere Läufe nebeneinander.
- `node werkzeuge/match/netz/handys.cjs [Ordner für Bilder] [wlan|lte|schlecht]`: drei Browser-Handys gegen den laufenden Server (vorher `server/match/LIES-MICH.md` → „Hier starten“): Raum, Link, ganze Runde, Neuladen mitten in der Runde, Funkloch, Ergebnis, Revanche, Verlassen. Dauert zwei bis drei Minuten. „Schlechtes Netz“ steht dort oft, weil drei Handys sich einen Rechner teilen.
- `node werkzeuge/match/netz/zufall.mjs [Saat] [neu]`: Zufallstest ohne Browser (Gerüst `welt.mjs`: echter Server-Code, echte Handy-Seite, künstliche Uhr). Handys verlieren das Netz, werden gesperrt, laden neu, gehen, starten; am Ende muss jedes zeigen, was der Server gerade tut. `neu` = auch der Server startet zwischendurch neu.
- Tests: `tests/matchnetz.test.mjs`.

Alte Handys können nicht mit einem neuen Server spielen: `server/match/bauen.mjs` setzt auf beiden Seiten dieselbe Prüfsumme als `VERSION` ein.
