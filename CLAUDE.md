# Idle Church – Regeln für Claude Code

Idle-/Tycoon-Game (moderne Kirche), Web-App fürs iPhone (Hochformat, Homebildschirm-App). Entwickler: Lukas.
Live: https://twoyears777.github.io/IdleChurch/ (GitHub Pages aus `main`, Ordner `/`). Stand: 1.28.0 live (28.12.2026, 09:18, DESERT mit eigener Ankündigung im Vollbild, Match-Daten im Admin-Panel hinter Schalter `matchdaten`, läuft auf schwachen Handys, Schalter `match` weiter auf Tester; 1.27.0 live 28.12.2026, 07:15, Match-Spiel heißt jetzt „DESERT“, neues Logo und Menüs, Bremse für den Spielserver, Schalter `match` weiter auf Tester; 1.26.2 live 27.12.2026, 13:15, Datenschutzerklärung mit Cloudflare und Live-Matches, Link „Rechtliches“ auf der Gästeseite; 1.26.1 live 27.12.2026, 11:46, Knopf „Grrr“ nach dem Truhenkauf, Feedback #29; 1.26.0 live 27.12.2026, 11:42, Match-Spiel „Wüstenrunde“ allein und mit Freunden hinter Schalter `match` (erst Tester), Spielserver `https://match.idlechurch.de` bei Cloudflare, `server/match/LIES-MICH.md`; 1.25.3 live 26.12.2026, 09:19, „Empfohlen“ stellt starke eigene Charaktere wie Elia nicht mehr auf Platz 7, `empfohlenObenAnteil`; 1.25.2 live 26.12.2026, 06:54, Kosten nach der Stärke der ganzen Aufstellung – `kostenAufstellung` in `regeln.js`, ersetzt `kostenPrestige`; 1.25.1 live 25.12.2026, 11:15, Hotfix: Kosten steigen ab Prestige 30, höchstens ×5, mit 1.25.2 wieder raus; 1.25.0 live 25.12.2026, 09:21, 48-h-Event Arche Noah `arche-2026` 27.–29.12. 18 Uhr hinter Schalter `event:arche-2026` (erst Tester, Freigabe Lukas), eigene Quests mit Wimmelbild `js/logik/archequests.js`; 1.24.1 Hotfix Text „Hirten und Schafe“; 1.24.0 Weihnachtsaktion „Die Heilige Nacht“ 24.–26.12. mit Minispiel „Dem Stern nach“, Schalter `heiligenacht` an – auch danach an lassen, sonst fehlt der Profil-Hintergrund; 1.23.0 Heiliger Geist: Pfingstfeuer als Trefferkette – jeder Treffer sofort Ertrag aller Ministries, Flammen immer kürzer, Idee Feedback #27; 1.22.0 Sicherheits-/Ordnungs-Check: Umzug fragt vor dem Übernehmen eines Pakets mit Konto, Server-Bremsen `werkzeuge/sql/supabase-1.22.0-sicherheit.sql`, Belohnungen/Meldungen überleben verlorene Server-Antworten, Zwei-Geräte-Konflikt fragt nach, Diamant-/Diagnose-Altlasten raus, Helfer `merken`/`vergessen`/`gemerkt` in `js/logik/ablage.js` statt leerer catches; 1.21.0 Stabilitäts-/Performance-Check: Absturz-Melder auch im Event-Lauf, `404.html`, Event-Effekte unter Vollfenstern aus, Absturz-Meldung zeigt Aufteilung des Offline-Speichers – iPhone 390×844 stürzt weiter ab, Ursache offen; 1.20.7 Spur iPhone-Abstürze: über den Umzug angelegte Homebildschirm-App stürzt ab, normal angelegte nicht – Umzugs-Code wird nach dem Einspielen aus der Adresse genommen, Absturz-Meldung zeigt den Startlink; Wirkung noch zu bestätigen; 1.20.6 Diagnose-Schalter `diagbericht` (lokaler Speicher unauffällig); 1.20.5 Service Worker löst den alten Speicher `idlechurch-<version>` ab (war nicht die Ursache); 1.20.4 Absturz-Meldung mit Zustand des Offline-Speichers (Diagnose, vorübergehend) – Spur: alte Homebildschirm-App stürzt ab, Safari-Tab und frisch angelegte App nicht; 1.20.3 grobe Diagnose-Schalter `diagstill`/`diagstarr`/`diagbilder` (im Normalfall aus) – kein Treffer, fliegen wieder raus; 1.20.2 Diagnose-Schalter `diagmelder`/`diagwelt`/`diagruhe` (kein Treffer, wieder raus); 1.20.1 Hotfix iPhone-Abstürze (half nicht): drehende Strahlen als fertiges Bild `--strahlen-*` statt conic-gradient + Maske, Level-Up/Truhe ohne teure Filter – Ursache der Abstürze weiter offen; 1.20.0 Absturz-Melder genauer: Server legt denselben Absturz nicht doppelt an, Hinweis „evtl. weggewischt“ (Fokus) im Admin-Reiter; 1.19.0 Freunde einladen hinter Schalter `werben`: persönlicher Link/Benutzername beim Konto-Erstellen, Freund 100 Segen + epische Karte nach 10 Prestiges, Werber 30 Segen je Prestige des Freundes; 1.18.0 Stabilitäts-/Performance-Runde: Nacht-Ebene unter Fenstern aus, Event-Fenster halten die Welt an, Welt ruht bei offenem Fenster (`weltRuht()`), kleine Bilder für Mini-Karten/Prestige-Auswahl, `npm run leistung` mit Nacht-Zeilen; 1.17.3 Stabilität: Welt bleibt beim Fensterwechsel versteckt, Tageszeit-Schicht tagsüber aus, `npm run leistung` misst das Blättern Sammlung ↔ Karte; 1.17.2 Hotfix iPhone-Abstürze: Sammlung lädt kleine Vorschaubilder aus `assets/vorschau/` (`npm run vorschau`); 1.17.1 Hotfix iPhone-Abstürze: Welt hinter großen Fenstern aus (Menüs ≈ −40 % Grafikspeicher), Absturz-Melder genauer; 1.17.0 Performance-/Stabilitäts-Update: Absturz-Melder (Admin-Reiter „Fehler & Abstürze“), Speichern 1×/s, Rätsel im Web Worker, `npm run leistung` + Wächter-Test; 1.16.1 Hotfix iPhone-Abstürze: Grafikspeicher beim Karten-Anschauen ≈ halbiert, Bilder nicht mehr alle beim Start entpackt; 1.16.0 Himmelfahrt: Icon auf der Startseite + einmalige Segen-Preise der Rangliste am 31.12., 18 Uhr; 1.15.3 Hotfix Trade-Blase weicht dem Bibel-Karren aus: Feedback #26; 1.15.2 Hotfix epische Karten sparsamer: iPhone-Absturz Feedback #25; 1.15.1 Hotfix Himmelfahrt: Wischen/Tippen auf dem ganzen Bildschirm; 1.15.0 Minispiel Himmelfahrt hinter Schalter `himmelfahrt`; 1.14.0 Jünger-Rätsel mit Schwierigkeitsstufen; 1.13.0 Stabilitätsprüfung + Aufräumen; 1.12.3 Hotfix Gabe-Text lesbar + Rätsel bis 9×9; 1.12.2 Hotfix Update ohne Umkopieren in `sw.js`; 1.12.1 Hotfix Rätsel-Zeilen; 1.12.0 Jüngerschaftsschule hinter Schalter `juengerschule`), nächste Version 1.29.0. Koop (Schalter `multiplayer`) seit 21.12.2026 aus (geparkt). Neue Adresse **https://idlechurch.de** (Cloudflare Pages aus `main`, Konto Lukas); alte GitHub-Adresse läuft parallel, Umzug per Schalter `umzug`/`umzugpflicht`.
Alles auf Deutsch. Antworten kurz und kompakt.

## Wo was steht (nur lesen, wenn die Aufgabe es braucht)
| Datei | Wann lesen |
|---|---|
| `docs/START-ABLAUF.md` | Lukas schreibt „start“ |
| `.claude/skills/release-check/SKILL.md` | Lukas schreibt „Release-Check“ |
| `.claude/skills/werte-checken/SKILL.md` + `docs/BALANCING.md` | „Werte checken“, Balancing/Economy |
| `.claude/skills/feedback-checken/SKILL.md` | Lukas schreibt „Feedback checken“ |
| `.claude/skills/werte-live-checken/SKILL.md` | Lukas schreibt „Werte live checken“ (Nutzungsdaten aus Supabase vs. Simulation) |
| `docs/NAECHSTES-UPDATE.md` | Planen/Bauen der nächsten Version, Offen-Liste |
| `docs/EVENTS.md` | Event planen, wiederholen („abspielen“), Übersicht aller Events |
| `docs/ARBEITSWEISE.md` | Release, Google-Docs-Pflege, Canva, IDs aller Docs/Ordner |
| `docs/ARCHITEKTUR.md` | Code ändern – nur den passenden Abschnitt (per Grep) |
| `docs/SPIELKONZEPT.md` | Spielregeln/Balancing nachschlagen |
| `docs/BALANCING-PRUEFEN.md` | Zahl geändert (Regel 12) → Zeile eintragen |
| `assets/STIL.md` | neue Grafiken |
| Google Doc „Idle Church – Design-Leitlinien“ (`1TlK0WcVIJKHutDWIzLKwHRsZzlFN3ko87S6yNYHp2EU`) | Design, Szenen, Animationen, Humor (Lukas pflegt es, einmal pro Sitzung lesen) |
| `assets/LIES-MICH.md` | Bildmaße, Dateinamen |
| `docs/MONETARISIERUNG.md` | nur wenn Lukas danach fragt |

## Regeln von Lukas (immer)
1. Immer erst schreiben, was du machen willst, bevor du etwas startest.
2. Neue Funktionen erst planen und auf Lukas' **Go** warten. Rückfragen kurz, mit Auswahl.
3. **Live** erst bei „veröffentlichen“, „live“ oder „release“. Bis dahin eigener Zweig `vX.Y.Z` von `main`. Nie `--force`, kein Rebase gepushter Zweige. Ausnahme: Hotfix-Zeilen im Sheet (siehe START-ABLAUF).
4. Bei Vorschlägen/Annahmen immer die Quelle nennen („Vorschlag Claude“, „aus der Simulation“, „feste Regel“).
5. Logik, Inhalte, Design, Ansicht **strikt getrennt** (`js/logik/`, `js/inhalte/`, `design/`, `js/ansicht/`).
6. Sichtbare Texte für Spieler stehen nur in `js/inhalte/texte.js` (Teile in `js/inhalte/texte/`); Lukas' Formulierungen aus dem Sheet wörtlich übernehmen.
7. Keine Test-Knöpfe ins Spiel einbauen.
8. Wünsche fürs nächste Update sofort in `docs/NAECHSTES-UPDATE.md` **und** ins Release-Plan-Doc der nächsten Version (Google Doc) eintragen.
9. Datenschutz: Dateien mit personenbezogenen Daten (z. B. Listen mit Personen) nie automatisch öffnen. Stößt du darauf: sofort aufhören, nichts zitieren/speichern, Lukas Datei und Art der Daten nennen und fragen.
10. Canva: keine Markenvorlagen (Brand Templates) verwenden; KI-Guthaben sparen (vor jeder Generierung fragen, ob noch weitere Assets dazukommen; Motive bündeln, max. 2 scharfe Motive pro Bild). Alle Grafiken in Drive-Ordner „Idle Church – Assets“ + Übersicht-Sheet pflegen.
11. Subagents/kleinere Modelle (Haiku/Sonnet) automatisch nutzen, wenn das Tokens spart – Lukas jedes Mal kurz sagen, welches Modell wofür.
12. **Economy & Balancing hat einen eigenen Chat.** Zahlen (Kosten, Erträge, Multiplikatoren, Formeln, Drop-Raten, Timer, Belohnungen – v. a. `js/inhalte/*` außer `texte.js`, `js/logik/formeln.js`) dürfen andere Chats im Rahmen eines Updates ändern, müssen **jede** solche Änderung aber in `docs/BALANCING-PRUEFEN.md` eintragen (Status „offen“). Der Balancing-Chat prüft und hakt ab.

13. **Update-Meldungen:** Updates laufen versteckt (ab 0.89.0: gelten ab dem nächsten Öffnen, kein Neuladen im Spiel, keine Meldung „Spiel aktualisiert“). Das große Fenster „Neuigkeiten“ (`TEXTE.neuigkeitenMeldung` in `js/inhalte/texte/neuigkeiten.js`, neue `id` + Stichpunkte) kommt **nur, wenn Lukas es sagt**. Sind genug neue Funktionen zusammen, Lukas eine Neuigkeiten-Meldung vorschlagen.
14. **Changelog-Texte (Wunsch Lukas 17.12.2026, ausnahmslos):** JEDEN Neuigkeiten-/Changelog-Eintrag (`versionen` in `js/inhalte/texte/neuigkeiten.js`, auch bei Hotfixes und „Vorschlag Claude“) vorher Lukas wörtlich zeigen und fragen, ob er passt. Ohne sein Okay kein Eintrag, kein Release mit Eintrag.

## Nutzung sparen (wichtig)
- Diese Datei bleibt kurz. Docs nur bei Bedarf und nur den nötigen Abschnitt lesen (Grep statt ganze Datei; v. a. `design/elemente-*.css` (ehemals `elemente.css`, nach Abschnitt suchen), `js/ansicht/karten.js`, `js/inhalte/texte.js` sind groß).
- Google Docs/Sheets: pro Sitzung höchstens einmal komplett lesen, Änderungen gesammelt in einem Schritt schreiben, kein erneutes Einlesen zur Kontrolle.
- Tests knapp ausführen: `npm test 2>&1 | tail -15` (nur bei Fehlern mehr anzeigen).
- Browser-Screenshots (Playwright, 390 px + 440 px) nur bei sichtbaren Änderungen; Logik reicht mit Tests.
- Keine großen Dateien komplett neu schreiben – gezielt editieren.
- Nach jedem Release Lukas an `/clear` erinnern (neue Version = neue Sitzung).

## Ablauf pro Update (Kurzform, Details in docs/ARBEITSWEISE.md)
1. Plan → Go. 2. Zweig `vX.Y.Z`. 3. Bauen, `npm test` grün, bei Balancing `npm run sim` / `npm run sim:prestige` und vor dem Release `npm run balancing:check` (Zielbänder, ROT → Lukas fragen), nach neuen/geänderten Kartenbildern `npm run vorschau`, nach neuen/umbenannten Dateien `npm run dateien`, bei sichtbaren Änderungen vor dem Release `npm run geraete` (Android/iPhone-Größen: Schrift, Überlauf, Leiste).
4. `version.json` hochzählen (`X.Y.Z-n`), sonst lädt die Homebildschirm-App das Update nicht.
5. Release-Plan-Doc pflegen. 6. Bei „live“: Fast-Forward auf `main`, pushen, Live-Uhrzeit aus GitHub-Pages-Deployment, Studio-Log, Karten-Doc, Sheet „Erledigt“, Docs im Repo nachziehen. (Feedback checken nur noch auf Zuruf – Feedback steht im Admin-Panel.)

## Technik-Hinweise
- **Jeder Push auf `main` startet den Spielserver von DESERT (Match-Spiel, bis 27.12.2026 „Wüstenrunde“) neu, laufende Runden brechen ab.** Nicht pushen, während Lukas mit Freunden spielt (auch keine Docs).
- Spielstand: localStorage `idlechurch_lauf` (Prestige setzt zurück), `idlechurch_dauerhaft`, Sicherung `idlechurch_sicherung`; alte Spielstände in `speicher.js` → `ergaenzen()` lesbar halten.
- GitHub-Einstellungen (Pages, Zweige löschen) macht Lukas selbst.
