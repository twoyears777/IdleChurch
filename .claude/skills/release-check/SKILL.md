---
name: release-check
description: Idle Church Bestandsaufnahme im Sheet „Idle Church – Planung“ + Haken „Alles bauen“/„Release“ im Sammel-Sheet. Auslöser: Lukas schreibt „Release-Check“.
---

# Release-Check

Regeln aus CLAUDE.md gelten (v. a. Nutzung sparen). IDs: Sheet in `docs/START-ABLAUF.md`, Karten-Doc in `docs/ARBEITSWEISE.md`.

## 1. Lesen (so wenig wie möglich)
- `'Anweisungen'!A3:G40` zuerst: alle Zeilen mit Status „Aktiv“ gelten für die ganze Sitzung (wie Regeln aus CLAUDE.md). Unklare Anweisung → Rückfrage in Spalte E; Antwort in F → Inhalt kurz als „Geklärt: …“ in G übernehmen, E und F leeren. Anweisungen von Lukas nie umformulieren; ändern/neu anlegen nur, wenn Lukas es im Chat sagt.
- `'Update-Auftrag'!A1:K40` (kein offener Bereich: Haken-Spalte liefert sonst ~290 leere Zeilen; nur erweitern, wenn Zeile 40 belegt) und `'Charaktere'!A1:L` per `get_values`.
- „Letzter Check: …“ steht am Ende von B3.
- `'Erledigt'!J1` lesen: steht dort „⚠ … x von y geprüft“, Lukas im Chat kurz daran erinnern, die orangen Zeilen zu testen und abzuhaken.
- Steht im Update-Auftrag Spalte L („Bezug“) ein Code (z. B. `0.20-07`): die Zeile mit diesem Code in „Erledigt“ (Spalte I) gezielt nachschlagen, um zu wissen, welche Änderung gemeint ist.
- Karten-Doc: erst Drive `get_file_metadata` (excludeContentSnippets). Nur wenn `modifiedTime` nach dem letzten Check liegt → `read_file_content` (kompakt).

## 2. Abgleich mit dem Code
- Nur Zeilen mit Status `Neu`/leer oder neuer Antwort per Grep in `js/inhalte/` und `js/logik/` prüfen, keine ganzen Dateien lesen.
- Zeilen auf `Klar zum Bauen` nur neu prüfen, wenn `git log origin/main --since=<letzter Check>` Code-Änderungen zeigt.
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
Eine Zeile: Live-Version / nächste Version, Anzahl klar / Rückfragen, ob sich das Update lohnt (Vorschlag Claude). Am Ende: „· Letzter Check: TT.MM.JJJJ HH:MM“ (deutsche Zeit).

## 6. Haken oben im Update-Auftrag
F1/F2 zeigen per Formel „Noch zu tun: …“ (was Lukas tun muss) oder „✓ Bereit …“.
- **E1 „Alles bauen“** angehakt und F1 beginnt mit „✓“ (keine Zeile in beiden Tabs auf `Neu`/leer/`Rückfrage offen`; `Gebaut` und `Verschoben` zählen nicht): zuerst `docs/ZEITEN.md` lesen, dann grobe Prognose als Uhrzeit (deutsche Zeit) in **G1** schreiben („Fertig gebaut ca. HH:MM (Prognose Claude)“) und nach jedem fertigen Bau-Schritt kurz neu schätzen und G1 aktualisieren („…, Stand HH:MM: x von y fertig“), Plan kurz nennen und direkt bauen (Ablauf CLAUDE.md, Zweig `vX.Y.Z`, `npm test`, `version.json`). Gebaute Zeilen → `Gebaut`. Danach 2–3 Neuigkeiten als Vorschlag in B2 schreiben (je Zeile einer, gleich in `js/inhalte/texte/neuigkeiten.js`). Haken danach auf FALSE. Am Ende Zeile in `docs/ZEITEN.md` ergänzen (Prognose vs. echt) und Faustregeln anpassen.
- **E2 „Release“** angehakt und F2 beginnt mit „✓“ (alle Zeilen außer `Verschoben` auf `Gebaut`): Release wie bei „live“ (docs/ARBEITSWEISE.md, Schritt 6 ff.). Steht etwas in B2 (Neuigkeiten) und hat Lukas eine Neuigkeiten-Meldung freigegeben: wörtlich in `TEXTE.neuigkeitenMeldung` übernehmen (neue `id`, je Zeile ein Punkt); sonst keine Meldung (ab 0.40.1 nur Hinweis „Spiel aktualisiert“). Haken danach auf FALSE. Beim Verschieben nach „Erledigt“: erst letzte belegte Zeile in Spalte A suchen und direkt darunter mit `update_values` schreiben (kein `append_values`: der Tab hat vorformatierte Zeilen bis 500; kein Ausschneiden/Einfügen), H als echtes Boolean und ohne Text-Format (sonst zeigt das Kästchen „UNGÜLTIG“, auch beim späteren Anklicken). H = FALSE (Lukas hakt nach eigenem Test ab, Zeile ist bis dahin orange), I = Code: Update-Auftrag `X.Y-01`, `-02` … in Nr-Reihenfolge, Charaktere `X.Y-C1` …, Hotfix `X.Y.Z-01` …; danach B1 auf nächste Version, B3/G1 neu, Nr-Formeln unten auffüllen.
- Haken gesetzt, Bedingung nicht erfüllt: nichts bauen/releasen, Lukas sagen, was fehlt.
- **Hotfix-Haken (Spalte B):** immer zuerst, unabhängig von E1/E2. Alle angehakten Hotfix-Zeilen zusammen in EINER Unterversion bauen (Codes `X.Y.Z-01`, `-02` …). Fehlen bei einem Hotfix Infos: Frage direkt im Chat stellen (kurz, mit Auswahl, Wunsch Lukas), nicht ins Sheet; nach der Antwort alle Hotfixes zusammen bauen und live bringen. Ohne weiteres Go: Unterversion der letzten Live-Version: Zweig `vX.Y.(Z+1)` von `main` (z. B. nach 0.20.0 → 0.20.1, version.json `0.20.1-1`), bauen, `npm test`, `version.json`, direkt live (Fast-Forward auf `main`), Zeile nach „Erledigt“ (Spalte Hotfix = Ja). Danach `main` in den laufenden Update-Zweig mergen (nie rebase).

## 7. Chat
Nur 3 Zeilen: geprüft / klar zum Bauen / Rückfragen (bzw. was gebaut oder released wurde). Dann warten.
