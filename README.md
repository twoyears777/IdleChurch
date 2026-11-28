# Idle Church

Idle-/Tycoon-Game mit moderner Kirche als Thema. Web-App fürs iPhone (Hochformat), lässt sich auf dem Homescreen installieren. Der Spielstand liegt auf dem Gerät.

## Ministries
Die Stufen heißen Ministries. Jedes hat eine eigene Datei in `js/ministries/` (nur Werte und Texte).
Neues Ministry: Datei anlegen, in `js/ministries/index.js` importieren und in die Liste eintragen.

## Währungen
- **Spenden**: bringen die Ministries, damit kauft man Stufen und baut neue Ministries.
- **Segen**: bezahlt die Verbesserungen auf den Ministry-Karten (Mitarbeiter, Ausstattung, Tempo). Wie man Segen bekommt, kommt später.

## Spielstand
Zwei Teile im localStorage:
- `idlechurch_lauf`: aktueller Durchlauf (Spenden, Stufen), wird bei einem späteren Prestige zurückgesetzt
- `idlechurch_dauerhaft`: Segen und Ministry-Karten, bleiben bei Prestige

## Tests
`npm test` (Node 20+)
