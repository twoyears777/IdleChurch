# Idle Church – Event-Archiv (ab 0.66.0)

Wunsch Lukas (08.12.2026): Events gezielt sammeln, damit wir sie später „einfach nur abspielen“ können.

**Event-Schalter automatisch (seit 31.12.2026, Wunsch Lukas):** Jedes 48-h-Event geht 48 h vor dem Start auf „tester“ und 24 h vor dem Start auf „an“ (Migration `idlechurch_event_schalter_automatik`, pg_cron alle 5 Min., Zeiten aus `idlechurch_events.start`, Skript `werkzeuge/sql/supabase-event-schalter-automatik.sql`). Jeder Schritt läuft je Event einmal; nach dem Tester-Schritt von Hand auf „aus“ → bleibt aus. **Neue 48-h-Events:** Schalter beim Anlegen auf „aus“ (nicht „tester“), Zeile in `idlechurch_events` muss da sein, Event muss vorher live auf `main` sein.

## Alle Events

| id | Name | Zeitraum | Dauer | Bilder-Ordner | Besonderheiten |
|---|---|---|---|---|---|
| `weihnachten-2026` | Stern über Bethlehem | 01.12.–25.12.2026 | 24 Tage | `weihnachten` | Adventskalender, Event-Charaktere (Hirte, Josef, Gabriel), Event-Truhe, Abzeichen |
| `rave-2026` | Rave Night | 06.12. 18:00 – 08.12. 18:00 | 48 h | `rave` | Nacht + Neon, Equipment-Van, Countdown |
| `eisdisco-2026` | Eisdisco | 09.12. 18:00 – 11.12. 18:00 | 48 h | `eisdisco` | Schlittschuharena, Eisläufer gleiten, Schlitten, Countdown; ab 0.69.0 Platz 1–3 zusätzlich Isaak/Jakob (+ Abraham Platz 1–2, + Josua/Aaron/Mose Platz 1) |
| `block-2026` | Dirt-Kirche | 12.12. 18:00 – 14.12. 18:00 (Ankündigung, sobald Schalter an) | 48 h | `block` | Klötzchen-Welt per Skript (`werkzeuge/block/bauen.py`, Voxel + eigene 16×16-Texturen, Stil B), Weg aus Blöcken (`wegBloecke`), Lore statt Van, Währung Klötzchen, Gebäude ungebaut als Baustelle, viel Landschaft (34 Motive, Easter Eggs), Pixel-Schrift Jersey 10; keine Event-Karten/-Charaktere; Belohnungen Segen + Platz 1–3 je 3/2/1 zufällige epische Karten (Lukas 11.12.2026); optional eigene Musik (`musik`) |
| `kritzel-2026` | Kritzel-Kirche | 15.12. 18:00 – 17.12. 18:00 (ab 0.90.0, vorher 12.–14.12.; Ankündigung, sobald Schalter an) | 48 h | `kritzel` | Strichmännchen-Stil per Skript (`werkzeuge/kritzel/bauen.py`), Papierflieger statt Van, Buntstifte, Gebäude ungebaut als Skizze, Event-Charakter Kritzel-Kalle (sehr selten, eigener Rahmen); Platz 1–2 zufällige epische Karten (`episch`), Platz 1–3 Kalle-Karten |
| `dreieinigkeit-2026` | Die Dreieinigkeit | Release 1.0.0 – 31.12.2026 23:59 | ca. 3 Wochen | – (kein Event-Lauf, normale Welt) | Mini-Event hinter Schalter `dreieinigkeit` (Voreinstellung aus, beim Release `tester`); Jesus + Jahwe + Heiliger Geist besitzen → Profil-Hintergrund „dreieinigkeit“ + Ladebildschirm (`dauerhaft.eventBelohnungen['dreieinigkeit-2026']`); Garantie: jede 10. Goldtruhe enthält eine fehlende Legendäre; Streifen mit Countdown an der Goldtruhe im Shop; Werte `js/inhalte/dreieinigkeit.js`, Texte `js/inhalte/texte/dreieinigkeit.js` |
| `dschungel-2026` | Dschungel-Kirche | 18.12. 18:00 – 20.12. 18:00 (Ankündigung ab 17.12. 18:00, sobald Schalter an) | 48 h | `dschungel` | Urwald (1.5.0): Canva-Gebäude/Deko/Jeep/Bananen + `werkzeuge/dschungel.py` (Urwaldboden nahtlos, Trampelpfad, Glühwürmchen-Lichter, Dickicht-Ränder, Blätterdach), Safari-Jeep statt Van, Währung Bananen, Animation `baumeln` (Affe/Faultier/Lianen), fallende Blätter, Glühwürmchen, Sonnenstrahlen; keine Event-Karten/-Charaktere; Platz 1–3 je 3/2/1 zufällige epische Karten (Lukas 15.12.2026) |
| `goldrausch-2026` | Goldrausch | 21.12. 18:00 – 23.12. 18:00 (Ankündigung sofort, sobald Schalter an) | 48 h | `goldrausch` | Wildwest (1.10.0): Canva-Gebäude/Deko/Postkutsche/Nugget/Boden + `werkzeuge/goldrausch.py` (Straße umgefärbt, Laternen-Lichter), Postkutsche statt Van, Währung Goldnuggets, neue Deko-Animation `rollen` (Steppenläufer), Geier/Pferd wackeln, Windrad schwingt, Laternen flackern, Staub weht, Goldfunkeln, Abendsonne; keine Event-Karten/-Charaktere; Platz 1–3 je 3/2/1 zufällige epische Karten wie Dschungel |
| `atlantis-2026` | Atlantis | 24.12. 18:00 – 26.12. 18:00 (Ankündigung sofort, sobald Schalter an) | 48 h | `atlantis` | Unterwasser (1.11.0): Canva-Gebäude/Deko/U-Boot/Perle/Boden + `werkzeuge/atlantis.py` (heller Sandweg, Leuchtperlen-Lichter), U-Boot statt Van, Währung Perlen, **keine Vögel** (`keineVoegel: true`), stattdessen neue Deko-Animationen `schwimmen` (Clownfisch, Fischschwarm, Schildkröte) und `schweben` (Qualle), Seetang wiegt sich, Krake/Seepferdchen/Schatzkiste wackeln, Luftblasen steigen, Lichtflecken; keine Event-Karten/-Charaktere; Platz 1–3 je 3/2/1 zufällige epische Karten wie Goldrausch |
| `arche-2026` | Arche Noah | 27.12. 18:00 – 29.12. 18:00 (Ankündigung sofort, sobald Schalter an) | 48 h | `arche` | Wuchtiger Comic-Look (1.25.0, Lukas 25.12.2026 „typisch supercell“): dicke Formen, satte Farben, Laternen, Tierpaare; alles 3D per Skript (`werkzeuge/arche/`, kein Canva), Elefant statt Van, Währung Ölzweige, Glühwürmchen statt Schnee; eigene Quests zum Selberspielen (Wimmelbild, Laternen-Kette, Kisten, Arche-Truhe) |
| `babel-2026` | Turmbau zu Babel | 30.12. 18:00 – 01.01.2027 18:00 (Ankündigung sofort, sobald Schalter an) | 48 h | `babel` | Nach dem Arche-System (1.31.0, Wunsch Lukas 29.12.2026, Thema B): gleicher Comic-Look, Lehmstadt in der Abendsonne, alles 3D per Skript (`werkzeuge/babel/`, baut auf `werkzeuge/arche/` auf), Lastkamel statt Elefant, Währung Ziegel, Funken statt Glühwürmchen; Quests: Minispiel „Fang die Ziegel“ (Korb unter den Kran, Krüge meiden, Combo ×1–×4, `js/ansicht/ziegelfangen.js`; ab 1.32.0 statt Wimmelbild „Finde die Sprachpaare“, Wunsch Lukas nach seinem Test), Kamel entladen, Minispiel „Bau den Turm höher“ (Etagen stapeln, ab 1.32.0 Ziegel je Etage nach Knapp/Gut/Perfekt, `js/ansicht/turmstapeln.js`), Turm-Truhe nach 6 Stockwerken (= Arche-Truhe). Straße ab 1.32.0 Lehmweg |
| `david-2027` | David gegen Goliath | 02.01.2027 18:00 – 04.01. 18:00 (Ankündigung ab 01.01. 18:00, Ende von Babel, sobald Schalter an) | 48 h | `david` | Nach dem Arche-/Babel-System (1.33.0, Wunsch Lukas 30.12.2026, nur Look & Stimmung, keine Charakterkarte): grünes Hügeltal Elah am Morgen, Esel mit Proviantkörben, Währung Kiesel. Minispiele „Schleuder“ (`schleuder`, 25 Krüge, 5 Steine) und „Schafe treiben“ (`schafe`, 25 Schafe, Löwe und Bär). Truhe nach 5 glatten Steinen (1. Sam 17,40). Bilder 3D per Skript (`werkzeuge/david/`). Schalter `event:david-2027` |
| `speisung-2027` | Die Speisung der 5000 | 05.01.2027 18:00 – 07.01. 18:00 (Ankündigung ab 04.01. 18:00, Ende von David, sobald Schalter an) | 48 h | `speisung` | 1.33.0 (Thema statt Jericho, Wahl Lukas): See Genezareth am Nachmittag, Fischerboot, Währung Brote. Minispiele „Brot brechen“ (`brot`, wischen, 60 Stücke) und „Alle satt!“ (`satt`, Brot/Fisch zu Gruppen ziehen, 30). Truhe nach 5 Broten + 2 Fischen (Joh 6,9). Bilder `werkzeuge/speisung/`. Schalter `event:speisung-2027` |
| `jona-2027` | Jona und der große Fisch | 08.01.2027 18:00 – 10.01. 18:00 (Ankündigung ab 07.01. 18:00, Ende von Speisung, sobald Schalter an) | 48 h | `jona` | 1.33.0: Hafen von Jafo im Sturm, kleiner Wal mit Fässern, Währung Fische, Regen statt Schnee. Minispiele „Ladung über Bord!“ (`ladung`, 30 Kisten, Fässer bleiben) und „Tauch ab!“ (`tauchen`, halten/loslassen, 50 Fische). Truhe nach 3 Tagen (Jona 2,1). Bilder `werkzeuge/jona/`. Schalter `event:jona-2027` |
| `josef-2027` | Josef in Ägypten | 11.01.2027 18:00 – 13.01. 18:00 (Ankündigung ab 10.01. 18:00, Ende von Jona, sobald Schalter an) | 48 h | `josef` | 1.34.0: Nilufer in der Mittagssonne, Pyramide, Kornspeicher, Ochsenkarren mit Säcken, Währung Ähren, Wüstenstaub statt Schnee. Minispiele „Träume deuten“ (`traum`, Bilder merken und nachtippen, 40 Bilder) und „Kornkammer“ (`korn`, volle Ähren links in den Speicher, dürre und Mäuse rechts zur Kuh, 40). Truhe nach 7 fetten Jahren (1. Mose 41). Bilder `werkzeuge/josef/`. Schalter `event:josef-2027` |
| `kana-2027` | Die Hochzeit zu Kana | 14.01.2027 18:00 – 16.01. 18:00 (Ankündigung ab 13.01. 18:00, Ende von Josef, sobald Schalter an) | 48 h | `kana` | 1.34.0: Dorffest am Abend mit Lampions, Handwagen mit Krügen, Währung Trauben, Blütenblätter statt Schnee. Minispiele „Krüge füllen“ (`kruege`, halten = gießen, an der goldenen Linie loslassen, 25 Krüge, Perfekt doppelt) und „Tanz mit!“ (`tanz`, drei Bahnen im Takt tippen, 50 Schritte, 5 Leben). Truhe nach 6 Steinkrügen (Joh 2,6). Bilder `werkzeuge/kana/`. Schalter `event:kana-2027` |
| `rotesmeer-2027` | Durchs Rote Meer | 17.01.2027 18:00 – 19.01. 18:00 (Ankündigung ab 16.01. 18:00, Ende von Kana, sobald Schalter an) | 48 h | `rotesmeer` | 1.34.0: Lager am geteilten Meer bei Nacht, Feuersäule, Handkarren mit Bündeln, Währung Manna, Funken statt Schnee. Minispiele „Teil das Meer!“ (`meer`, Wellen nach außen zurückwischen, 40) und „Folge der Wolke“ (`wolke`, Gruppe lenken, Manna sammeln, Felsen/Dornen/Schlangen meiden, 50). Truhe nach 10 Tafeln (Gebote). Bilder `werkzeuge/rotesmeer/`. Schalter `event:rotesmeer-2027` |
| `heilige-nacht-2026` | Die Heilige Nacht | 24.12. 0 Uhr – 26.12. 24 Uhr | 3 Tage | – (kein Event-Lauf, normale Welt) | Mini-Aktion hinter Schalter `heiligenacht` (1.24.0): Krippe füllen (3 Geschenke; Weg der Weisen = Minispiel „Dem Stern nach“ mit 3 Etappen, Etappe 2/3 öffnen nach 3/6 Quest-Truhen), Weihnachtsgruß mit Einladungslink, Profil-Hintergrund „heiligenacht“ (`dauerhaft.eventBelohnungen['heilige-nacht-2026']`); keine Rangliste, keine Karten. Wiederholen: Daten und `id` in `js/inhalte/heiligenacht.js` |

Ab 0.72.0 fliegen auf der Map jedes Events mit höchstens 72 h Dauer automatisch die 6 Party-Vögel (`kurzEvent` in `js/inhalte/voegel.js`) – beim Wiederholen eines 48h-Events nichts extra nötig. Ab 1.11.0 schaltet `keineVoegel: true` in der Event-Datei alle Vögel auf der Map ab (Atlantis: Fische als Deko statt Vögeln).

## Wo ein Event steckt (je Event eigene Dateien)

| Teil | Datei |
|---|---|
| Werte und Zeitraum | `js/inhalte/events/<id>.js` (eingetragen in `js/inhalte/events/index.js`) |
| Texte | `js/inhalte/texte/events/<id>.js` (eingetragen in `js/inhalte/texte/event.js`) – Daten als Platzhalter `{endeTag}` usw. |
| Welt (Deko, Schnee/Konfetti) | `design/eventwelt/<bilder>.js` |
| Look (Farben, Kopf/Leiste, Licht) | `design/event-<bilder>.css` (in `index.html` verlinkt) |
| Bilder | `assets/events/<bilder>/` (+ Eintrag in `design/assets.js` → `EVENT_BILDER`) |
| Rangliste (Server) | eine Zeile in `idlechurch_events`, erzeugt mit `node werkzeuge/event-sql.mjs <id>` |
| Minispiele (ab 1.33.0) | Quest-Art in `js/logik/archequests.js` → `SELBST_SPIELEN` und `js/logik/minispiele.js` → `MINISPIEL_ARTEN`, Spiel `js/ansicht/minispiele/<art>.js` (Rahmen `js/ansicht/minispiel.js`), Eintrag in `MINISPIELE` (`js/event.js`), Farben/Maße `design/minispiele.js`, Werte `event.<art>`, Texte `texte.<art>`. Durchspielen: `node werkzeuge/minispiele/spielen.mjs <ordner> <id>` |

## Event wieder abspielen (Beispiel Rave Night 2027)

1. Datei `js/inhalte/events/rave-2027.js` anlegen:
   ```js
   export default {
     id: 'rave-2027',
     vorlage: 'rave-2026',
     testStart: '2027-03-05T12:00:00+01:00',      // optional: Tester sehen es früher
     ankuendigungAb: '2027-03-05T12:00:00+01:00', // optional: Knopf mit „Start …“ schon vorher
     start: '2027-03-05T18:00:00+01:00',
     ende: '2027-03-07T18:00:00+01:00',
     ranglisteEnde: '2027-03-07T18:00:00+01:00',
     belohnungBis: '2027-03-14T00:00:00+01:00',
   };
   ```
   Alles andere (Werte, Texte, Welt, Look, Bilder) kommt von der Vorlage. Einzelne Werte lassen sich überschreiben
   (z. B. `belohnungen: [...]`) – Zahlen dann in `docs/BALANCING-PRUEFEN.md` eintragen (Regel 12).
2. In `js/inhalte/events/index.js` importieren und in `ROH` eintragen.
3. `node werkzeuge/event-sql.mjs rave-2027` → Ausgabe in Supabase ausführen (Rangliste).
4. `npm run dateien`, `npm test`, `version.json` hochzählen, Release wie immer.

Hinweise: Die Rangliste startet frisch (neue id). Daten in Texten (Start, Ende, letzter Abholtag, Jahr im Abzeichen)
werden automatisch aus den neuen Zeiten gesetzt (`js/ansicht/eventtexte.js`). Eigene Texte für die Wiederholung: Datei
`js/inhalte/texte/events/rave-2027.js` anlegen und eintragen – dann gelten diese.

## Event wiederholen im Admin-Kalender (ab 0.92.0, ohne App-Update)
Im Admin-Panel → „Event-Kalender“ ein Vorlagen-Kärtchen in den Kalender ziehen (oder antippen): id, Zeiten und Belohnungen
prüfen, „Anlegen“. Das Event ist sofort auf dem Server (Rangliste + Schalter `event:<id>` = tester) und im Spiel da, sobald
Schalter `serverevents` an ist (bei „tester“ nur für Tester). Bilder, Texte, Welt und Werte kommen von der Vorlage im Code.
Verschieben = Block ziehen, Ende = Griff rechts, Belohnungen/Schalter/Löschen = Block antippen. Danach das Event hier in die
Tabelle oben eintragen. Vorlage muss in der App-Version des Spielers stecken (ältere Versionen ohne die Vorlage zeigen das Event nicht).

## Neues Event (nicht wiederholt)
Eine vorhandene Event-Datei, Text-Datei, Welt-Datei und CSS-Datei kopieren und anpassen; Bilder-Ordner anlegen und in
`design/assets.js` → `EVENT_BILDER` eintragen; neue CSS-Datei in `index.html` nach den anderen `design/event-*.css` verlinken.
Danach diese Tabelle oben ergänzen.
