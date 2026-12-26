# Technik-Probe Match-Spiel (kein Spielcode, wird nirgends geladen)

Stand 26.12.2026. Zeigt, dass dieselben Spielregeln im Handy (gegen Bots) und auf dem Server (gegen Freunde) laufen.

| Datei | Wofür |
|---|---|
| `kern.mjs` | Spielregeln + Bot, reine Logik, 30 Schritte je Sekunde, eigener Zufall. Kein `Math.sin/cos/atan2/hypot/pow` (je Browser verschieden) |
| `post.mjs` | Nachrichten als kleine Binärpakete, liest vom Handy nur erlaubte Werte |
| `raum.mjs` | Ein Match-Raum (Sitze, Eingaben, Bot-Vertretung, Revanche, Grenzen), ohne Netz testbar |
| `gast.mjs` | Handy-Seite: vorausrechnen, abgleichen, Uhr nachstellen |
| `server.mjs`, `config.capnp` | Dünner Cloudflare-Teil (Durable Object), lokal mit `workerd` |

Tests (die ersten vier brauchen nur Node):

- `node gleich.mjs` – 60 Runden, Prüfsumme und Regel-Prüfungen. Mit `bun gleich.mjs` (Safari-Maschine) muss dieselbe Prüfsumme kommen.
- `node netztest.mjs lte 12 60` – Runden mit künstlichem Netz (`wlan`, `lte`, `schlecht`, `mies`), davor `SAAT=1` setzen.
- `node aussetzer.mjs` – App kurz weg, wie schnell ist man wieder drin.
- `bash fair.sh` – gewinnt, wer das bessere Netz hat?
- `workerd serve config.capnp`, dann `PAKETE=<Ordner mit node_modules/ws> node echt.mjs stoer` und `… echt.mjs runde` – echte Verbindungen.

Fehlt noch: Spezialfähigkeiten, Büsche (Versteckte darf der Server gar nicht erst schicken), Bild der Einladung, echtes iPhone.
