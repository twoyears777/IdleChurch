---
name: release-check
description: Idle Church Bestandsaufnahme + Haken „Alles bauen“/„Release“ im Sammel-Sheet. Auslöser: Lukas schreibt „Release-Check“.
---

# Release-Check

Regeln aus CLAUDE.md gelten (v. a. Nutzung sparen). IDs: Sheet in `docs/START-ABLAUF.md`, Karten-Doc in `docs/ARBEITSWEISE.md`.

## 1. Lesen (je einmal, nur benutzte Bereiche)
- `'Update-Auftrag'!A1:K` und `'Charaktere'!A1:L` per `get_values`.
- Karten-Doc per Drive `read_file_content` (kompakt).

## 2. Abgleich mit dem Code
- Jede Zeile gezielt per Grep in `js/inhalte/` und `js/logik/` prüfen, keine ganzen Dateien lesen.
- Karten-Doc: Spalte „Neuer Name“, geänderte Zahlen, „Weitere Wünsche“ mit Code vergleichen. Neues, das nicht im Spiel ist → eigene Zeile im Update-Auftrag, Bereich „Karten-Doc“, Status „Klar zum Bauen“.

## 3. Status setzen (nur Werte aus der Auswahlliste!)
Erlaubt: `Neu`, `Rückfrage offen`, `Klar zum Bauen`, `Gebaut`, `Verschoben`.
- schon im Spiel → `Gebaut` (kommt nach dem Release nach „Erledigt“)
- teilweise gebaut → `Klar zum Bauen`, Fehlendes kurz in Notizen (Charaktere: Spalte J)
- alle Infos da → `Klar zum Bauen`
- Infos fehlen → `Rückfrage offen` + Frage in „Rückfrage von Claude“ (kurz, Quelle bei Vorschlägen, z. B. „Vorschlag Claude“)
- Texte von Lukas nie ändern, nichts löschen.

- Antworten von Lukas: Inhalt kurz als „Geklärt: …“ plus Antwort wörtlich in Details (Update-Auftrag F) bzw. Notizen (Charaktere J) übernehmen, dann Rückfrage und Antwort leeren (gelb verschwindet). Bleibt etwas offen: neue Rückfrage.

## 4. Sortieren (Update-Auftrag ab Zeile 5, Zeile 4 = Kopfzeile)
Hotfix-Haken → Klar zum Bauen → Rückfrage offen → Neu → Gebaut → Verschoben. Spalten B:K umschreiben, Spalte A (Nr-Formeln) nicht anfassen, danach A kurz prüfen.

## 5. B3 „Hinweis zum Release“
Eine Zeile: Live-Version / nächste Version, Anzahl klar / Rückfragen, ob sich das Update lohnt (Vorschlag Claude).

## 6. Haken oben im Update-Auftrag
F1/F2 zeigen per Formel „Noch zu tun: …“ (was Lukas tun muss) oder „✓ Bereit …“.
- **E1 „Alles bauen“** angehakt und F1 beginnt mit „✓“ (keine Zeile in beiden Tabs auf `Neu`/leer/`Rückfrage offen`; `Gebaut` und `Verschoben` zählen nicht): Plan kurz nennen und direkt bauen (Ablauf CLAUDE.md, Zweig `vX.Y.Z`, `npm test`, `version.json`). Gebaute Zeilen → `Gebaut`. Haken danach auf FALSE.
- **E2 „Release“** angehakt und F2 beginnt mit „✓“ (alle Zeilen außer `Verschoben` auf `Gebaut`): Release wie bei „live“ (docs/ARBEITSWEISE.md, Schritt 6 ff.). Haken danach auf FALSE.
- Haken gesetzt, Bedingung nicht erfüllt: nichts bauen/releasen, Lukas sagen, was fehlt.
- Hotfix-Zeilen weiter wie in `docs/START-ABLAUF.md`.

## 7. Chat
Nur 3 Zeilen: geprüft / klar zum Bauen / Rückfragen (bzw. was gebaut oder released wurde). Dann warten.
