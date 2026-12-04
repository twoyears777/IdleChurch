# Idle Church – Ablauf mit „start“

Lukas sammelt alle Wünsche, neuen Charaktere und Änderungen im Google Sheet „Idle Church – Planung“ (bis 01.12.2026 „Neue Charaktere“) (Ordner „Idle Church – Release-Pläne“, ID `1Qe9nmkmnTBx7goLuDkmJPS84gxT4Pf8hWLMLnrXe6sI`). Im Chat schreibt er nur **„start“**. Claude beobachtet das Sheet nicht laufend.

## Tabs
- **Anweisungen** (sheetId 3, erster Tab): dauerhafte Anweisungen von Lukas an Claude. A Nr, B Anweisung, C Seit, D Status (Aktiv/Pausiert), E Rückfrage von Claude, F Antwort Lukas, G Notizen. Bei „start“ und „Release-Check“ zuerst lesen; „Aktiv“ gilt wie eine Regel aus CLAUDE.md. Lukas kann Anweisungen auch im Chat geben/ändern lassen → Claude trägt sie hier ein.
- **Charaktere** (sheetId 0): A Name, B Seltenheit, C Steht bei, D Wirkung Lv. 1, E Steigerung, F Herkunft, G Bildidee, H Version, I Status, J Notizen, K Rückfrage von Claude, L Antwort Lukas. Charaktere stehen NICHT zusätzlich im Update-Auftrag.
- **Update-Auftrag** (sheetId 1): B1 Version, A2/B2 Neuigkeiten (ab 0.40.1: nur noch, wenn Lukas eine Neuigkeiten-Meldung freigibt; dann wörtlich nach `js/inhalte/texte/neuigkeiten.js` → `TEXTE.neuigkeitenMeldung` mit neuer `id`. Sonst kommt nach Updates nur der kleine Hinweis „Spiel aktualisiert“, B2 bleibt leer), B3 Hinweis zum Release, D1/E1/F1 Haken „Alles bauen“ + Anzeige, D2/E2/F2 Haken „Release“ + Anzeige, Zeile 4 Kopfzeile (Erklärzeile hat Lukas am 01.12.2026 entfernt). Ab Zeile 5 je Änderung: A Nr (je Zeile Formel `=IF(C5&D5="";"";ROW()-ROW($A$4))` bis Zeile 294, Semikolon, keine ARRAYFORMULA), B Hotfix (Häkchen), C Bereich, D Was, E Betrifft, F Details/Werte, G Sichtbarer Text (Lukas' Formulierung, wörtlich übernehmen), H Grafik nötig?, I Status, J Rückfrage von Claude, K Antwort Lukas, L Bezug (Code aus „Erledigt“, optional).
- **Erledigt** (sheetId 2): A Version, B Live am, C Aus Tab, D Name / Was, E Details, F Hotfix, G Notizen, H „Läuft ✓“ (Haken von Lukas nach eigenem Test; ungeprüft = orange, geprüft = grün), I Code (`X.Y-NN`, Charaktere `X.Y-CN`, Hotfix `X.Y.Z-NN`), J1 Zähler „x von y geprüft“ der neuesten Version.
- Status nur aus der Auswahlliste: Neu, Rückfrage offen, Klar zum Bauen, Gebaut, Verschoben.
- Zeilen werden per bedingter Formatierung gelb, solange eine Rückfrage steht und die Antwort leer ist.

## Was bei „start“ passiert
1. Alle Tabs einmal auslesen (nur die benutzten Bereiche).
2. Antworten verarbeiten: Antwort in die passenden Felder übernehmen, dann Antwort und erledigte Rückfrage löschen. Bleibt etwas offen, neue Rückfrage eintragen. Sonst nichts löschen.
3. **Hotfix-Zeilen** (Haken in B): direkt bauen und sicher live bringen, ohne weiteres Go (vorher prüfen, dass nichts kaputtgeht).
4. Übrige Zeilen und neue Charaktere: Lukas kurz sagen, ob sich ein Update lohnt und was hineinkommt (Ziel: Nutzung sparen, gezielt sammeln). Gebaut wird erst nach Go.
5. Fehlendes als Rückfrage in die Rückfrage-Spalte (mit Quelle bei Vorschlägen).
## „Release-Check“
Lukas schreibt **„Release-Check“** → Ablauf in `.claude/skills/release-check/SKILL.md` (Bestandsaufnahme, Status, Sortierung, B3, Haken „Alles bauen“/„Release“).

## Nach dem Update
6. Beim Update die Charaktere aus dem Tab Charaktere einbauen. Nach dem Live-Gang alles Gebaute nach „Erledigt“ verschieben (dort anlegen, im Ursprung löschen, danach Nr-Formeln in Spalte A am Ende wieder auffüllen).
