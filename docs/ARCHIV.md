# Idle Church – Archiv der Offen-Listen

Abschnitte aus `docs/NAECHSTES-UPDATE.md` zu bereits veröffentlichten Versionen (wörtlich verschoben, neueste oben). Nur bei Bedarf lesen.

## Aus 1.20.7 (Hotfix, live 21.12.2026 19:47, `1.20.7-1`, Commit `217a064`)
- ✅ **Umzugs-Code aus der Adresse (Go Lukas „Sí“):** `js/umzug.js` → `neuStart`: steht `?umzug=CODE` in der Adresse und ist der Stand schon eingespielt, nimmt `history.replaceState` den Code heraus (`data-startlink="umzug"` am `html` für die Meldung). `js/system/absturz.js`: Speicher-Hinweis beginnt mit „Start umzug/normal“. Vorübergehende Diagnose bleibt drin. 955 Tests, Lint. Auf dem iPhone nicht vorab testbar (nur `idlechurch.de`).

## Aus 1.20.6 (Hotfix, live 21.12.2026 19:29, `1.20.6-1`, Commit `729f3be`)
- ✅ **Diagnose-Bericht über den lokalen Speicher (Go Lukas „Ja“):** Schalter `diagbericht` (`js/inhalte/schalter.js`, Server `werkzeuge/sql/supabase-1.20.6-schalter-diagbericht.sql`): `js/system/absturz.js` meldet 6 s nach dem Start einmal eine Zeile „Diagnose-Bericht“ (Last-/Speicher-Hinweis in `meldung`, Namen/Größen der localStorage-Einträge in `stapel`, Werte nur bei kleinen Einstellungen). Vorübergehend. 955 Tests, Lint, Chromium-Probe.

## Aus 1.20.5 (Hotfix, live 21.12.2026 18:52, `1.20.5-1`, Commit `81d8d29`)
- ✅ **Service Worker löst den alten Speicher ab (Go Lukas „ja“):** `sw.js` – `versionLaden` lässt nichts mehr im alten Speicher `idlechurch-<version>` (keine `alt=`-Einträge), `hatAltes` + `aktualisieren` laden betroffene Versionen einmal frisch (auch ohne neue Version), `aufraeumen` löscht den alten Speicher. Anlass: #31 (alte Verknüpfung: 1047 Dateien im alten Speicher, frisch 0). Tests `tests/update.test.mjs` („1.20.5: …“, 3 neu, 2 ersetzt), 955 Tests, Lint, frische Installation in Chromium geprüft. Wirkung auf dem iPhone: `docs/NAECHSTES-UPDATE.md` → Offen.

## Aus 1.20.4 (Hotfix, live 21.12.2026 18:43, `1.20.4-1`, Commit `ad101ed`)
- ✅ **Absturz-Meldung mit Zustand des Offline-Speichers (Go Lukas „ja“ / „Stabil, 1.20.4 live“):** `speicherInfo` in `js/system/absturz.js` misst 2 s nach dem Start einmal: Service Worker aktiv/lädt/wartet, localStorage (KB, Einträge), belegter Platz/Kontingent, Anzahl Speicher und Dateien (`idlechurch-inhalt`, `idlechurch-meta`, sonstige) – wird an den Last-Hinweis gehängt. Nur Zahlen. Vorübergehend. Geprüft: 954 Tests, Lint, Chromium mit Service Worker (frisch: „Cache 2 (meta 2, inhalt 1148)“, 24 MB).

## Aus 1.20.3 (Hotfix, live 21.12.2026 18:22, `1.20.3-1`, Commit `584a2f0`)
- ✅ **Diagnose Runde 2 (Go Lukas „ja mach“):** Schalter `diagmelder`/`diagwelt`/`diagruhe` (kein Treffer: #22–#24) samt Server-Zeilen entfernt. Neu `diagstill` (Animationen/Übergänge aus), `diagstarr` (kein laufender Fenster-Abgleich), `diagbilder` (keine Bilder in Fenstern): `js/inhalte/schalter.js`, `js/ansicht/diagnose.js`, `design/elemente-15-animationen.css` (Abschnitt „Diagnose“), `js/main.js`, `js/system/absturz.js` (aktive Schalter im Last-Hinweis); Server `werkzeuge/sql/supabase-1.20.3-schalter-diagnose.sql` (eingespielt). Für Spieler ändert sich nichts. Geprüft: 954 Tests, Lint, Chromium-Probe mit allen drei Schaltern (kein Fehler, Fenster bedienbar). Stand der Diagnose: `docs/NAECHSTES-UPDATE.md` → Offen.

## Aus 1.20.2 (Hotfix, live 21.12.2026 18:02, `1.20.2-1`, Commit `bfe4923`)
- ✅ **Diagnose-Schalter für die iPhone-Abstürze (Go Lukas):** `diagmelder`, `diagwelt`, `diagruhe` in `js/inhalte/schalter.js` (Voreinstellung aus), abgefragt in `js/system/absturz.js`, `js/ansicht/welt/sicht.js`, `js/ansicht/dom.js`; Server-Zeilen `werkzeuge/sql/supabase-1.20.2-schalter-diagnose.sql` (eingespielt, alle `aus`). Für Spieler ändert sich nichts. Geprüft: 954 Tests, Lint, `npm run leistung` grün. Stand der Diagnose: `docs/NAECHSTES-UPDATE.md` → Offen.

## Aus 1.20.1 (Hotfix, live 21.12.2026 17:48, `1.20.1-1`, Commit `5c08bd5`)
- ✅ **Hotfix iPhone-Abstürze, Anlass:** Lukas stürzte selbst ab (#12 Karten-Detail nach „aufsteigen“, #13 Shop bei Goldtruhe; iPhone 17 Pro Max, Safari 27.2, Bilder nur 53–64 MB – kein Speicherproblem). Verdacht Claude (nicht bewiesen): drehende Strahlen aus `repeating-conic-gradient` + Maske und animierte Filter.
- ✅ **Änderung (Go Lukas „Bau“):** Strahlen an fünf Stellen (Level-Up, „Neue Karte“, Hinweis oben, Prestige, Truhen-Show) als fertiges SVG-Bild `--strahlen-*` in `design/thema.css`; Prestige-Strahlen 118 statt 190vmax; Level-Up ohne Helligkeits-Filter auf der Karte; Truhe ohne 40-/30-px-Schatten in der Animation; Wächter in `tests/leistung.test.mjs`.
- Geprüft: 954 Tests, Lint, `npm run leistung` grün, Alt/Neu-Vergleich der Strahlen im Browser. Nicht auf dem iPhone getestet. Die Abstürze im Fenster „Neuer Durchlauf“ (#14/#15) erklärt der Hotfix nicht – siehe `docs/NAECHSTES-UPDATE.md` → Offen.

## Aus 1.20.0 (live 21.12.2026 17:24, `1.20.0-1`, Commit `7a0ce75`)
- **Absturz-Melder genauer (Go Lukas 21.12.2026 „ja beides bauen“) – ✅ live:**
  - Server (schon live, `werkzeuge/sql/supabase-1.20.0-fehler-doppelt.sql`): derselbe Absturz (gleiche Version, Gerät, Ansicht, Verlauf, Last, Laufzeit) wird innerhalb von 24 h nicht doppelt angelegt. Anlass: #10/#11 unter 1.18.0 waren derselbe Absturz (Meldung blieb im Puffer, weil die Antwort nicht mehr ankam). #11 gelöscht.
  - Client: Lebenszeichen merkt sich den Fokus (`fokus`, sofort bei `blur`/`focus`). Stand die App zuletzt ohne Fokus da (App-Umschalter), beginnt die Meldung mit „ohne Fokus“; Admin-Reiter „Fehler & Abstürze“ zeigt „evtl. weggewischt“ und zählt „davon evtl. weggewischt“.
  - Geprüft: 953 Tests, Lint; Server-Probe (gleicher Inhalt → „doppelt“, keine neue Zeile). Nicht auf echtem iPhone getestet (Wegwisch-Test offen).

## Aus 1.19.0 (live 21.12.2026 16:36, `1.19.0-2`, Commit `927effd`)
- **Freunde werben als System (Wunsch Lukas 21.12.2026) – ✅ live, hinter Schalter `werben` (Server: tester), Migrationen eingespielt; Texte + Datenschutz-Absatz (Rechtliches Punkt 13) mit Okay Lukas 21.12.; offen: Test auf echtem iPhone mit zwei Konten, dann Schalter auf 'an':** „bisher ist freunde werben nur ein link. man könnte ein system draus machen, dass man für die ersten 10 prestige, die der geworbene freund sammelt, selbst auch 30 segen bekommt jeweils, also 300 Segen insgesamt“. Stand heute: Teilen-Link ist anonym (`js/logik/teilen.js`, RPC `idlechurch_teilen_melden` zählt nur je Tag) → braucht persönlichen Link, Zuordnung Werber ↔ Geworbener auf dem Server, Gutschrift je Prestige 1–10. Zahlen (30 Segen × 10) beim Bau in `docs/BALANCING-PRUEFEN.md`. **Entscheidungen Lukas 21.12.2026:** A) beliebig viele Freunde zählen (keine Obergrenze); B) der Freund bekommt bei Prestige 10 eine garantierte zufällige epische Karte; C) Schutz: nur neue Konten + vorhandene Prestige-Tempo-Sperre; D) Werber sieht den Benutzernamen des Freundes. **Wichtig (Lukas):** nicht „in your face“, Spieler sollen sich nicht gezwungen fühlen, sondern das Gefühl haben, etwas Smartes zu tun, und auch im Gespräch einladen können → Einbau/Ton erst mit Lukas abstimmen (Recherche andere Spiele lief am 21.12.), dann Go. **Nachtrag Lukas 21.12.:** die 300 Segen für den Werber sollen deutlich sichtbar sein, gleichwertig neben der Karte für den Freund; der Freund bekommt zusätzlich direkt zum Start einen Startbonus von 100 (Lukas schrieb „100 prestige“ – Rückfrage läuft, vermutlich 100 Segen). Richtung Claude (noch nicht bestätigt): kein Popup, fester Ort bei „Spiel teilen“, Einladen per Benutzername beim Konto-Erstellen + Link, Belohnung selbst abholen.
  - Gebaut: `js/inhalte/werben.js`, `js/logik/werben.js`, `js/system/werben.js`, `js/ansicht/karten/werben.js`, `js/inhalte/texte/werben.js`, Feld „Eingeladen von“ im Konto-Formular, Rechtliches Punkt 13, Server `werkzeuge/sql/supabase-1.19.0-werben.sql` (+ Schalter). Gezählt wird ab dem Prestige-Stand beim Eintragen; eintragen nur bei Konten ≤ 3 Tage; nicht gegenseitig (Entscheidungen Claude, Lukas informiert). Recherche vorab (andere Spiele, Forschung): Belohnung an Fortschritt koppeln, beide Seiten belohnen, kein Popup, Einladen per Name.
  - Geprüft: 952 Tests, Lint, Geräte-Check, Smoke; Server-Funktionen mit Testkonten in zurückgerollter Transaktion (19 Fälle); Fenster nur im Browser mit nachgestelltem Server, nicht auf echtem iPhone.

## Aus 1.18.0 (live 21.12.2026 15:36, `1.18.0-1`, Commit `b54ecb5`)
- **Stabilitäts-/Performance-Runde** (Auftrag Lukas 21.12.2026: „check nochmal alles auf Stabilität, Performance, auch Edge-Cases und optimiere wo möglich“) – ✅ live. 4 Prüfungen mit Sonnet-Subagents (Logik-Kern, Logik-Rest, System/Service Worker, Ansicht), jeder Fund von Claude nachgeprüft; Welt-Ebenen selbst gemessen. Kern-Logik: Fuzzing ohne Absturz, kein Fund.
  - **Nacht:** Nacht-Ebene blieb unter jedem Vollfenster gezeichnet (Menü Charaktere nachts 138 → 78 MB, Messung). Katze/Rauch der Nacht-Deko animierten auch tagsüber unsichtbar (Katze = 60 Layout-Durchläufe/s); jetzt nur bei Nacht und nur im Bild (`sicht.js` beobachtet `.nd-katze/.nd-haus/.nd-gluehwurm`).
  - **Event-Lauf:** Event-Fenster (Kalender, Info, Rangliste) halten die Welt an und verstecken sie wie im Hauptspiel (Atlantis, Info offen: 164 → 88 MB, laufende Animationen 52 → 0, Messung).
  - **Welt ruht bei offenem Fenster** (`weltRuht()` in `js/ansicht/dom.js`): keine neuen Flug-Zahlen (vorher ≈ 14 Elemente/s, die Hälfte außerhalb des Bildes), Passanten, Pfarrer, Vögel, Paulus-Blase; Sprechblase verschwindet beim Öffnen.
  - **Kleine Bilder** (`assets/vorschau/`) auch für Mini-Karten (Shop, Belohnung, Trades, Rangliste/Profil) und die Prestige-Auswahl (Bilder im Fenster ≈ 100 → 29 MB entpackt, Messung). Belohnung zeigt sie 6 % größer als die Datei – im Screenshot scharf.
  - **Absturz-Melder:** Last-Hinweis (alle Bilder/Elemente zählen) höchstens alle 2 s statt bei jeder Aktion (bis 20×/s).
  - **Sofort speichern** (`sichernJetzt`) bei Booster-Pack, Geschenk aus persönlicher Meldung, Event-Geschenken, Umzugs-Dank – die 1-s-Drossel aus 1.17.0 konnte sie bei einem Absturz verlieren, der Server hielt sie schon für abgeholt.
  - **Netz:** Spielstand laden/speichern/Sicherung zurückholen 20 s statt 8 s Zeitgrenze (schwaches Netz: Wolke wurde nie aktuell); Server-Zeit mit Zeitgrenze auch auf iOS < 16.
  - Kleines: QR-Scanner wertet alle 120 ms aus statt 60×/s; Event-Quests mit Infinity/NaN fliegen raus; Welt behält die Scroll-Stelle, wenn Jahwe sein Ministry erschafft/der Schalter umschaltet; Kalender-Format einmal angelegt.
  - `npm run leistung`: neue Zeilen „Welt (Nacht)“ (225 MB, Grenze 270 – Vorschlag Claude) und „Menü Charaktere (Nacht)“. +5 Tests (943).
  - Kein Neuigkeiten-Eintrag (rein technisch, Okay Lukas beim Release). Keine Migration, keine Spielzahl geändert.

## Aus 1.17.3 (live 21.12.2026 14:16, `1.17.3-1`, Commit `094a91e`)
Auftrag Lukas 21.12.2026: „Geh auf Basis des bisherigen weiter auf Suche. Verbesser Stabilität und Performance.“ Messungen Claude (Chromium 390×844, dpr 3).
- ✅ **Fensterwechsel ohne Welt:** `fenster()` blendete bei jedem Wechsel Fenster → Fenster (Sammlung → Karte → zurück) die ganze Welt für 260 ms wieder ein und ließ ihre Animationen anlaufen. Jetzt bleibt sie angehalten und versteckt (`entfernen(wechsel)`, `weltAnhalten(an, wechsel)` in `js/ansicht/karten/fenster.js`; `unterFensterVerbergen(blatt, wechsel)` in `js/ansicht/welt/sicht.js`). Grafikspeicher beim Blättern: Spitze 178 → 92 MB, Mittel 121 → 77 MB; Browser-Speicher nach 40 Karten 1068 → 981 MB.
- ✅ **Tageszeit-Schicht tagsüber aus:** `#tageszeit` lag unsichtbar (opacity 0) über dem ganzen Bild, ≈ 8–10 MB in jeder Ansicht; jetzt `visibility: hidden` bis `html[data-tageszeit]` (`design/elemente-17g-tageszeit.css`). Ein-/Ausblenden bei Dämmerung/Nacht geprüft.
- ✅ **Absturz-Melder:** „Bilder (MB)“ zählt jede Datei nur einmal (vorher z. B. das Spenden-Symbol 39× → 39 MB zu viel).
- ✅ **`npm run leistung`:** neue Zeile „Wechsel Sammlung ↔ Karte“ (alle 60 ms gemessen, Grenze 140 MB, Vorschlag Claude; gemessen 84 MB).
- ✅ **Geprüft, kein Befund:** kein Leck (120× Menü auf/zu: JS-Speicher 6–7 MB, Knoten/Listener gleich; der Seiten-Prozess wächst um ≈ 175 MB und bleibt dann stehen = Zwischenspeicher des Browsers). UI-Icons sind kein Problem (dieselbe Datei wird nur einmal entpackt – die „56–75 MB“ aus der Notiz zu 1.17.2 waren ein Zählfehler). JS braucht im Leerlauf nur 2,8 % CPU.

## Aus 1.17.2 (live 21.12.2026 13:08, `1.17.2-1`, Commit `e09aac0`)
- ✅ **Hotfix iPhone-Abstürze, Anlass:** 4 Absturz-Berichte (alle 1.17.0, 2 iPhones): immer in der ersten Minute (22–61 s), immer nach der Sammlung, Fenster verschieden (Login-Serie, Himmelfahrt, Sammlung, Shop) → nicht die Himmelfahrt. Messung Claude (Chromium 390×844, dpr 3): kein Leck, aber schnelles Wechseln Sammlung ↔ Karten treibt den Browser-Speicher in 25 s von 686 auf 1130 MB.
- ✅ **Änderung (Go Lukas):** Kacheln der Sammlung laden kleine Kopien (`assets/vorschau/…`, 85 Dateien, 1,3 MB; `werkzeuge/vorschau.py`, `npm run vorschau`, `bildKlein`/`vorschauPfad` in `design/assets.js`, Test `tests/vorschau.test.mjs`). Nachher: Bilder im Charakter-Menü 194 → 120 MB, Wechsel-Lauf nach 25 s 922 MB, Spitze im langen Lauf 1344 → 1075 MB. Keine Spielzahl, keine Migration, kein Neuigkeiten-Eintrag.

## Aus 1.17.1 (live 21.12.2026 12:34, `1.17.1-1`, Commit `b4b1238`)
- ✅ **Hotfix iPhone-Abstürze (Melder + Video Lukas, „Direkt Hotfix bauen“):** `js/ansicht/welt/sicht.js` setzt `body.welt-verdeckt`, wenn das Fenster bis unter die Quest-Leiste reicht → `#welt` `visibility: hidden` (`elemente-15-animationen.css`, Abstand `ANIMATION.weltVerdecktPx`). Messung Claude: Charaktere 140 → 82, Ministries 126 → 67, Shop 142 → 84, Erfolge 133 → 75, Jesus 248 → 190, Himmelfahrt 167 → 98 MB. Absturz-Melder: Lebenszeichen 50 ms nach jeder Aktion, `info` = Knoten/Bilder/geschätzt entpackt (`lastInfo`), Version erst beim Senden. `npm run leistung`: Menü-Grenze 160, Karte 260 MB.

## Aus 1.17.0 (live 21.12.2026 11:59, `1.17.0-1`, Commit `346ca00`)
- ✅ **Performance- und Stabilitäts-Update 1.17.0 (Wunsch Lukas 21.12.2026: „ausführliches Stabilitäts- und Performance-Update, öfters Berichte von Abstürzen oder Ruckeln“; Plan mit Go Lukas; Teil 1 ist als Hotfix 1.16.1 live) – gebaut auf Zweig `v1.17.0`:** C9 Absturz-Melder (`js/logik/absturz.js`, `js/system/absturz.js`: harte Abbrüche über Lebenszeichen `idlechurch_lebt`, Laufzeitfehler, Hänger ≥ 8 s; anonym, nur mit Nutzungsdaten an; Admin-Reiter „Fehler & Abstürze“; Migration `supabase-1.17.0-fehler.sql` eingespielt (21.12.2026, Go Lukas), Satz in der Datenschutzerklärung (Okay Lukas; „Stand“ beim Release setzen)), C11 Zeichnen-Fehler halten Rechnen/Speichern nicht mehr auf + Update-Downloads im SW mit 30-s-Zeitlimit, B6 Speichern höchstens 1×/s (beim Weggehen sofort), B7 Erfolge 1×/s, B8 Intervalle schlafen im Hintergrund, A4 Schnee/Sterne/Event-Schleier unter offenem Fenster angehalten + Welt außerhalb des Bildes unter Fenster nicht gezeichnet, B5 Rätsel im Web Worker (`js/system/raetselwerk.js`), C10 Himmelfahrt (Hintergrund, Zeitsprung, Start ohne Bühne), D12 `npm run leistung` + `tests/leistung.test.mjs`. Messung Claude (`npm run leistung`): Welt 164 MB, Charaktere 140 MB (1.16.0: ≈ 500), Jesus-Karte 248 MB (vorher 295), keine Lecks. A2 bewusst nicht angefasst (Lukas: Effekte bleiben) – legendäre Karte kostet ≈ +100 MB, nur eine gleichzeitig. Offen: B7-Rest (offene Fenster bauen ihr HTML weiter 4×/s als Text, Skript-Anteil laut Messung nur 5–7 %).

## Aus 1.16.1 (Hotfix, live 21.12.2026 11:20, `1.16.1-1`, Commit `5fe9291`)
- ✅ **iPhone-Abstürze (Grafikspeicher), Teil 1 des Performance-Updates** (Wunsch Lukas 21.12.2026, Go Lukas; Lukas hat den Absturz „Auf idlechurch.de ist wiederholt ein Problem aufgetreten“ auf dem iPhone 17 Pro Max nachgestellt: frisch öffnen, schnell Ministry-/Charakterkarten anschauen). Messung Claude (Chromium, dpr 3, später Spielstand), Ablauf nachgestellt: Grafik-Ebenen-Spitze ≈ 500 → ≈ 225 MB.
  - Misch-Effekte isoliert (`isolation: isolate` auf `.ak-bild`, `.tcg-bild`, `.sk-bild`, legendäre Karte; `design/elemente-15-animationen.css`): der Glanz auf seltenen Album-Kacheln machte je Kachel eine bildschirmgroße Ebene (≈ 200 MB). Aussehen per Pixel-Vergleich unverändert.
  - Welt-Teile weit außerhalb (`.weit-weg`, mehr als eine Bildschirmhöhe) und ganz unter einem offenen Fenster (`.unter-fenster`, nach dem Hochfahren; beim Runterziehen sofort wieder da über `body.fenster-zieht`) werden nicht gezeichnet (`js/ansicht/welt/sicht.js`, `fenster.js`).
  - Vorladen entpackt nur noch die 12 Kartenrahmen; der Rest wird ohne Service Worker nur heruntergeladen, mit Service Worker gar nicht (liegt dort schon); Pause bei offenem Fenster/Hintergrund (`js/system/vorladen.js`). Vorher ≈ 200 MB Bilder in den ersten Sekunden.
  - `.nacht-ebene` tagsüber `visibility: hidden` (weltgroße unsichtbare Ebene ≈ 35 MB).
  - Keine Migration, kein Neuigkeiten-Eintrag. Ob es bei Lukas und der Spielerin (Feedback #25) weg ist, steht aus.

## Aus 1.16.0 (live 21.12.2026 10:46, `1.16.0-1`, Commit `0933d3e`)
- ✅ **Himmelfahrt: Icon auf der Startseite + Segen-Preise (Wunsch Lukas 21.12.2026):**
  - Icon (Wolke im runden Himmel-Knopf, Motiv Vorschlag Claude, Auswahl Lukas) dort, wo der Koop-Knopf saß (links unter der Login-Serie); ist Koop wieder an, rutscht es einen Platz tiefer. Banner in der Sammlung (Reiter Charaktere) entfernt (Auswahl Lukas). `himmelfahrtKnopfBauen`/`-Zeigen` in `js/ansicht/karten/himmelfahrt.js`, CSS `design/elemente-17r-himmelfahrt.css`.
  - Einmalige Preise am 31.12.2026, 18:00 Uhr: Platz 1 867, 2 667, 3 567 Segen (Lukas), Platz 4–5 467, 6–10 367 (Vorschlag Claude, Auswahl Lukas „bis Platz 10“). Gleichstand = gleicher Betrag. Rangliste bleibt danach stehen, keine weiteren Preise (Auswahl Lukas). Hinweis im Fenster über der Rangliste bis zur Stichzeit (`HIMMELFAHRT.belohnung`, `belohnungStand`), Texte Vorschlag Claude mit Go Lukas.
  - Auszahlung auf dem Server als Geschenk-Meldung per pg_cron: `werkzeuge/sql/supabase-1.16.0-himmelfahrt-preise.sql` (Migration `idlechurch_1_16_0_himmelfahrt_preise`) – vor dem Push eingespielt, Probelauf ok. Nach dem 31.12.: `select cron.unschedule('himmelfahrt-preise');` und `belohnung` im Code kann raus.
  - Neuigkeiten-Eintrag (Text Vorschlag Claude, Okay Lukas 21.12.2026).

## Aus 1.15.3 (Hotfix, live 21.12.2026 09:35, `1.15.3-1`)
- ✅ **Trade-Blase weicht dem Bibel-Karren aus** (Feedback #26, Android 412 px: Karren lag hinter der Trade-Sprechblase und war erst nach dem Ablehnen antippbar). Die Blase sucht sich schon einen freien Platz (ab 0.42.0), der Karren fehlte in der Ausweich-Liste: `blaseLegen` in `js/ansicht/trade.js` prüft jetzt auch `.karren:not([hidden])`. Im Browser bei 412 px geprüft. Keine Migration.

## Aus 1.15.2 (Hotfix, live 21.12.2026 09:19, `1.15.2-1`)
- ✅ **Epische Karten sparsamer** (Feedback #25, Video an Lukas: Safari-Tab stürzt auf einem iPhone 390×844 beim Kartendetail der Jüngerschaftsschule und im Minispiel ab, „A problem repeatedly occurred“; bei Lukas nicht nachstellbar). Verdacht Grafikspeicher (Vorschlag Claude): `episch-leuchten` (animierter drop-shadow) entfernt → festes Leuchten; `episch-schimmer` per transform statt background-position, ohne mix-blend-mode (`design/elemente-07-selten-neu.css`); epische Ministry-Karte baut das versteckte Gebäude-/Hintergrundbild nicht mehr ein (`kartendetail.js`, `minikarten.js`). Welt-Pause bei offenem Fenster gab es schon (ab 0.56.0). Ob der Absturz weg ist, muss die Spielerin bestätigen. Keine Migration.

## Aus 1.15.1 (Hotfix, live 21.12.2026 08:29, `1.15.1-1`)
- ✅ **Himmelfahrt: Bedienung auf dem ganzen Bildschirm** (Meldung Lukas 21.12.2026: „manchmal geht wischen nicht, das muss immer über den ganzen Bildschirm gehen“): Bisher ging nur Tippen im Spielfeld. Jetzt wischen (links/rechts, auch mehrere Spuren in einem Zug) und tippen überall; während des Laufs scrollt das Fenster nicht, lässt sich nicht wegziehen und schließt nicht durch einen Tipper daneben (nur Schließen/Zurück). Text „bedienung“ angepasst (Vorschlag Claude). Keine Migration.

## Aus 1.15.0 (live 21.12.2026 08:16, `1.15.0-1`)
- ✅ **Himmelfahrt-Minispiel** (Wunsch Lukas 21.12.2026, Go Lukas „Mit Online-Rangliste“, live „hinter schalter“): Man steuert Jesus auf drei Spuren nach oben, Höhe in Metern = Punktestand, drei Treffer, ein Treffer bremst nur. Figur = Bild der Jesus-Karte, ruhig, ohne Gag (Design-Leitlinien: Lukas hat das Minispiel trotz „keine Witze über Jesus“ freigegeben; der Witz kommt nur von dem, was entgegenkommt). Hindernisse biblisch nach Höhe (Wunsch Lukas „was fliegt in der Bibel“): Wachteln, Manna, Rabe, Heuschrecken, Schleuderstein / Tuch, Schriftrolle, Feuerwagen, Himmelsleiter mit Engeln / Stern, Hesekiels Räder. Taube (+1 Treffer) und Feuerzunge (+50 m) zum Einsammeln (Lukas: „einsammeln ist gut“). Hananias und Saphira ausdrücklich nicht (Lukas). Bestwert dauerhaft, Online-Rangliste Top 20 (Migrationen `idlechurch_1_15_0_himmelfahrt`, `idlechurch_1_15_0_schalter_himmelfahrt`). Keine Belohnungen. Schalter `himmelfahrt` = tester, kein Neuigkeiten-Eintrag. Kein Nachbau eines bestehenden Spiels.

## Aus 1.14.0 (live 21.12.2026 07:34, `1.14.0-1`)
- ✅ **Jünger-Rätsel: Schwierigkeit steigt mit dem Level** (Wunsch Lukas 21.12.2026: „sollen auch mal richtig schwierig werden, aber lösbar“, Go Lukas): Messung vorher – nur die Brettgröße wuchs, ca. jedes zweite Rätsel brauchte auf jeder Größe nur einfache Schlüsse. Jetzt Stufen 0–4 (`RAETSEL.stufen`, ab Lv.4/9/15/22), Löser zählt die Schlüsse und kann „zwei Schritte voraus“ (nur Stufe 4), Erzeuger baut Bretter um statt wegzuwerfen. Immer eindeutig ohne Raten lösbar. Spielstand `raetsel.stufe` (alt = 0 = gleiches Brett). Nächstes Rätsel wird schon während „Geschafft“ erzeugt. Tests in `tests/raetsel.test.mjs`. Kein Neuigkeiten-Eintrag geplant (Lukas fragen).
- ~~Jünger-Rangliste statt Koop-Tab~~ (Vorschlag Claude 21.12.2026, Lukas: „lassen wir mal weg“).

## Aus 1.13.0 (live 21.12.2026 07:01, `1.13.0-1`)
- ✅ **Stabilitätsprüfung + Aufräumen** (Wunsch Lukas 20.12.2026, Go „Alles bauen“ 21.12.2026; gebaut `1.13.0-1`; 4 Prüfungen mit Sonnet-Subagents, Funde von Claude nachgeprüft, +10 Tests in `tests/stabil113.test.mjs`/`tests/update.test.mjs`). Kein Balancing, kein Changelog-Eintrag.
  - Koop: Start ohne Netz → zurück ins Hauptspiel (vorher nur „Neu laden“, Spiel gesperrt). Bonus Segen/Karten zeigt nichts mehr an, wenn das Speichern scheitert.
  - Service Worker (`sw.js`): Speicherfehler → Antwort aus dem Netz statt weißer Seite; Startseite `./` wird gegen die Prüfsumme von `index.html` geprüft; `versuchLesen`/`versuchMerken` zählen nur echte Prüfsummen-Fehler (vorher jeder Ladeversuch).
  - Belohnungen: Event-Rangliste und Koop-Woche – nur ein Versuch von **früher** macht aus „abgeholt“ ein „geben“ (`…VersuchMerken` gibt das zurück; vorher bekam ein zweites Gerät alles doppelt). Koop-Sieg: neuer Merker `dauerhaft.koopBelohntVersuch` (`js/logik/koopbelohnung.js`), verlorene Antwort wird beim nächsten Start nachgeholt (`versuchePruefen` in `js/koopmenue.js`).
  - Spielschleife: `nacheinander` (`js/system/schleife.js`) – ein kaputter 0,25-s-Schritt hält die anderen nicht mehr auf; `bildSchleife` meldet auch Fehler, die nur ab und zu auftreten (30 Fehler in 20 s).
  - Kleinkram: `start.js` ohne Speicher-Zugriff, Hochladen bei Uhr in der Zukunft fällig (`syncFaellig`), leere Schalter-Antwort wird ignoriert, Kamera aus wenn jsQR nicht lädt, Event-Stände erst nach dem Hauptstand übernehmen, Umzug-Rollback räumt halbe Einträge weg, Serverzeit mit Zeitgrenze, Wischen schließt nur das eigene Blatt, `ariaSetzen` (keine 30 gleichen DOM-Schreiber/s).
  - Aufgeräumt: Ordner `undefined/` (7 Screenshots, seit 1.9.0 mit live) und `g9-360-brett.png` gelöscht; `TEXTE.update` (Archiv 0.26–0.39) + 5 unbenutzte Texte raus; 7 unbenutzte CSS-Klassen raus; 16 unnötige `export` entfernt. Bewusst geblieben: Funktionen, die nur Tests/Simulation nutzen (z. B. `vogelArt`, `seitenWert`, `koopGewonnen`).

## Aus 1.12.3 (live 20.12.2026 20:28, `1.12.3-1`, Hotfix)
- ✅ **Gabe-Text auf epischen/legendären Ministry-Karten lesbar** (Wunsch Lukas „Schrift lesbarkeit“): Name gold, Wirkung/Status hell auf dunkler Unterlage (`elemente-07-selten-neu.css`, `--episch-gabe-aktiv`).
- ✅ **Jünger-Rätsel bis 9×9** (Wunsch Lukas „ruhig größer“, dann „nur bis 9“): 6×6 ab Lv.4, 7×7 ab 9, 8×8 ab 15, 9×9 ab 22; Löser mit Bitmasken (9×9 Ø 0,07 s, 0/200 Notfall-Rätsel); Speicher bis 81 Felder (`RAETSEL_MAX_FELDER`); Farbe `--rt-b8`. Kein Neuigkeiten-Eintrag.

## Aus 1.12.2 (live 20.12.2026 20:10, `1.12.2-1`, Hotfix)
- ✅ **Whitescreen + Neustart mitten im Spiel** (Meldung Lukas 20.12.2026, iPhone): Abstürze lagen jeweils 20–170 s nach dem App-Start, genau wenn der Service Worker eine neue Version vorbereitete (Konto-Daten: harte Abbrüche nur rund um die Releases 1.12.0-1 und 1.12.0-2). Ursache (Annahme Claude, auf iOS nicht nachstellbar): bei jedem Update wurden alle ~1046 Dateien (22 MB) in einen neuen Speicher kopiert. Jetzt ein Inhalts-Speicher nach Prüfsumme + Liste je Version (`sw.js`, `docs/ARCHITEKTUR.md`); ein Update schreibt nur noch geänderte Dateien (Browser-Test: 2 statt 1047). Das Update auf 1.12.2 selbst lief noch über den alten Weg – ob es hilft, zeigt erst das nächste Release.

## Aus 1.12.1 (live 20.12.2026 19:52, `1.12.1-1`, Hotfix)
- ✅ **Rätsel-Zeilen springen** (Wunsch Lukas 20.12.2026): Brett mit festen Zeilen/Spalten, Jünger eingepasst; gemessen 390 px vorher 36–94 px, jetzt 70,5 px.

## Aus 1.12.0 (live 20.12.2026 19:41, `1.12.0-2`)
- **Jüngerschaftsschule** (Wunsch Lukas 20.12.2026, Go; Idee nach dem Rätsel-Prinzip von „Meowdoku“/„Queens“/„Star Battle“, eigene Umsetzung): neues **episches** Ministry, stärker als alle bisherigen. Levelt **nicht** über Karten/Segen, sondern über gelöste **Jünger-Rätsel**: je Zeile, Spalte und Farbbereich genau ein Jünger, Jünger berühren sich nicht (auch nicht schräg). Rätsel unbegrenzt erzeugt, nur ohne Raten lösbar (Logik-Prüfer), Markier-Kreuze, kein Game Over. Feldgröße nach Level: Lv. 1–5 5×5, ab Lv. 6 6×6, ab Lv. 13 7×7, ab Lv. 22 8×8 (Rundenzeit-Ziel ≤ ca. 3 Min., Richtwerte Queens-Seiten: 6×6 ~1–1,5 Min., 7×7 ~2 Min., 8×8 ~3 Min. für Einsteiger). Leveln (Lukas: A): Lv. 2 = 3 Rätsel, je Level +1 (Lv. 30 = 31, gesamt ~490). Freischalten (Lukas: B): mit dem ersten gelösten Rätsel. Neue Gabe (Vorschlag Claude, Go Lukas): Spenden aller Ministries ×1,5 + 0,02/Lv. + 0,1 je 10 Lv. (Lv. 30 ×2,38; Orgel Lv. 30 ×1,69); `ministrySeltenFaktor.episch` 1,1 → 1,3. Hinter Schalter `juengerschule` (Voreinstellung aus, dann tester → an). Grafiken aus Canva (nur diese 4): Gebäude, Hintergrund, Jünger-Figur, Full-Art-Karte.

## Aus 1.11.1 (live 20.12.2026 15:02, `1.11.1-1`, Hotfix)
- ✅ **Gebäude verschwinden nach dem Drehen** (Feedback #24, Video Lukas 20.12.2026): `breiteBeobachten` misst die Layout-Breite statt `innerWidth` (iOS meldete sie verspätet), ResizeObserver + orientationchange + zweimal Nachmessen. Neuigkeiten-Eintrag auf Wunsch Lukas.

## Aus 1.11.0 (live 19.12.2026 19:42, `1.11.0-1`)
Release-Plan 1.11.0: `11xilx_7OUSg_VxvsoixkgI5M4tbwAw7WTe3t52ls_18`.
- ✅ **Neues 48h-Event „Atlantis“** (Wunsch Lukas 19.12.2026; Thema Unterwasser Vorschlag Claude, Name/Start Heiligabend/„Fische statt Vögel“ Lukas): `atlantis-2026`, 24.12. 18:00 – 26.12. 18:00, Schalter `event:atlantis-2026` (tester), Werte wie Goldrausch, `keineVoegel`, Deko-Arten `schwimmen`/`schweben`, Canva `DAHeMtq29dA` + `werkzeuge/atlantis.py`. SQL `supabase-1.11.0-atlantis.sql` + `supabase-1.11.0-schalter-atlantis.sql` angewendet.

## Aus 1.9.0 (live 17.12.2026 23:18, `1.9.0-9`)
Release-Plan 1.9.0: `1fJ7UODLE8n7WaPsdVWcuybq3VYVIL7fRIo3-fG1IL4w`. Neue Adresse idlechurch.de über Cloudflare Pages (aus `main`, www → Root per Redirect-Regel mit Query), eingerichtet 17.12.2026.
- ✅ **Admin: Spielsitzungen je Spieler** (Wunsch Lukas 17.12.2026, 15 Min. Pause) – vorgezogen als **1.8.1** live (Zweig `v1.8.1`, ohne Umzug/App-Symbol); SQL `werkzeuge/sql/supabase-1.9.0-spielsitzungen.sql` Teil 1 + 2 angewendet, erfasst ab 17.12.2026.
- ✅ **Umzug auf idlechurch.de** – gebaut auf `v1.9.0` (`1.9.0-1`, Schalter `umzug` = tester, `umzugpflicht` = aus; Migrationen `idlechurch_1_9_0_umzug` + `idlechurch_1_9_0_schalter_umzug` noch NICHT angewendet, erst beim Release; Release erst, wenn idlechurch.de läuft, da Teilen-/QR-Link schon auf idlechurch.de zeigen; Code-Wege: Link `?umzug=CODE`, getauschtes Manifest für die neue App, Code-Eingabe als Notlösung; Abbrechen jederzeit möglich). **Umzug auf idlechurch.de** (Wunsch Lukas 17.12.2026, aus dem Release-Plan; stand zuerst im Plan 1.8.0, 1.8.0 war da schon das Balancing-Update): beide Adressen erst parallel, Fenster „Idle Church zieht um“ mit „Jetzt umziehen“ (Spielstand per Einmal-Code mitnehmen, neue Seite zeigt „Zum Home-Bildschirm“), Notlösung Code zum Abtippen, hinter Schalter „umzug“ erst für Tester; nach ca. 7 Tagen alte Adresse nur noch Umzugs-Seite. Teilen-Link und QR-Codes auf idlechurch.de.
- ✅ **Neues App-Symbol** – gebaut auf `v1.9.0`: Kirche im Abendhimmel (Canva, Export-Design `DAHckpSpCPI` Seite 63, Vorschlag Claude), `icons/neu-180/192/512.png` + `manifest-neu.json`; nur auf idlechurch.de (js/umzug.js → `symboleSetzen`), alte Adresse behält `icons/icon-*`. **Neues App-Symbol** (Wunsch Lukas 17.12.2026): damit man altes und neues Symbol auf dem Homebildschirm unterscheidet.
- ✅ **Admin: Spieler-Detail ohne Scrollen in den Karten** (Wunsch Lukas 17.12.2026: „ich scroll immer in den einzelnen blöcken anstatt die seite“; Auswahl Lukas: nur Seite + „alle zeigen“) – gebaut auf `v1.9.0` (`1.9.0-5`): feste Höhe 440 px/Scrollen/klebende Spaltenköpfe aus 1.8.2 entfernt, Karten einer Reihe weiter gleich hoch; lange Listen (Sicherungen, Spielsitzungen, Geräte, Event-Sterne, Feedback, Meldungen) zeigen 10 Einträge + „Alle X zeigen“ (`gekuerzt()` in `admin/js/ansicht/dom.js`).

## Aus 1.8.0 (live 17.12.2026 08:26, `1.8.0-2`)
- **Balancing komplett prüfen + Kontrolle/Struktur** (Wunsch Lukas 17.12.2026: „gefühlt gar keine Kontrolle mehr“, Karten und Kartenlevel im Blick; Plan Phase 1–5 Vorschlag Claude, Go Lukas).

### 1.8.0 (Zweig `v1.8.0`, `1.8.0-1`; als 1.7.0 begonnen, 1.7.0 = Mond kam parallel)
Release-Plan 1.8.0: `1R46kxBLeYnMufmZ2JmPRUr1tsMHTuzjmIzgnydiMGcI`.
- **Balancing-Prüfung:** alle 82 offenen Zeilen in `docs/BALANCING-PRUEFEN.md` geprüft (77 ok, 5 Rückfragen zum Episch-Haushalt/Koop-Messung, siehe `docs/BALANCING.md` Abschnitt 5/7). Keine Spielzahl geändert.
- **`docs/BALANCING.md` neu:** Kontroll-Schleife, Zielbänder, Leitwährung Segen (Wechselkurse, „Viel-Tage“), Leistungs-Budget je Seltenheit, Karten & Kartenlevel, Quellen/Senken live + Sim, Live gegen Sim.
- **`npm run balancing:check`** (neu): Prestige-Sim viel/wenig/profi gegen 17 Zielbänder (`werkzeuge/balancing-ziele.mjs`), Stand je Version in `docs/balancing-stand/`, Unterschied zur Vorversion; im Release-Ablauf (CLAUDE.md, ARBEITSWEISE, Skill `werte-checken`). Test `tests/balancing-check.test.mjs`.
- **Prestige-Sim:** dritter Spielertyp „profi“ (Epische/Silber aus Ranglisten, Gold/Silber, Jesus/Jahwe/Geist), Kartenlevel nach Tag 7/14/30/60, JSON-Ausgabe (`SIM_JSON`).
- **Nutzungsdaten:** Event-Ranglisten- und Koop-Belohnungen eigene Quellen (`eventrangliste`, `koop`, `koopwoche`) statt „sonstiges“ (21 % der Segen) – `js/main.js`, `js/koopmenue.js`. Spieler merken nichts.
- Offen: nach einer Woche 1.6.0-Daten (ab 24.12.) Live gegen Sim erneut („Werte live checken“); Entscheidung Lukas zu den 5 Rückfragen.

### Admin-Panel Versionszeile (Zweig `admin-versionen`, mit 1.8.0 live)
- Übersicht zeigt als kleine Infozeile unter der Überschrift die live Version, seit wann und wie lange, und die zwei davor (Wunsch Lukas 17.12.2026). Quelle: GitHub-Pages-Deployments + `version.json` je Stand; ohne GitHub nur die aktuelle Version. Tests in `tests/admin.test.mjs`, im Browser geprüft (1280/390 px, Fehlerfall).

## Aus 1.7.0 (live 17.12.2026 07:40, `1.7.0-2`)
- ✅ **Mond scrollt mit** (Feedback #23 wendelin, 16.12.2026: „Mond klebt bei Nacht hässlich auf Bildschirm, nicht wegbewegbar“; Lösung A, Go Lukas 17.12.): Mond liegt nicht mehr in der festen Himmels-Schicht `#tageszeit`, sondern in der Nacht-Ebene der Welt oben im freien Streifen (`design/nachtdeko.js` `mond: x 0.47, oben 100`), scrollt mit. Sternschnuppen bleiben fest. Live 17.12.2026 07:40 (Commit `d7326f8`), `1.7.0-2` korrigiert nur die Neuigkeiten-Uhrzeit.

## Aus 1.6.2 (live 17.12.2026 07:23, `1.6.2-1`, Hotfix)
- ✅ **Passanten/Pfarrer blinken** (Video Lukas 17.12.2026, Feedback #21/#22 eines Spielers auf iPhone, Safari 27.3; bei Lukas mit 27.2.1 nicht): Figuren auf der Wegkurve wurden bei jedem zweiten, dritten Bild nicht gezeichnet. Der Hotfix 1.3.2 (Schein hinter Mose & Co.) war die falsche Stelle. Jetzt laufen Passanten als Web-Animation `passant-laufen` mit `transform` über die Wegpunkte (`js/ansicht/szenen.js`, `PASSANTEN.einblenden` in `design/szenen.js`), Fenster-Pause über `weltAnhalten` (`js/ansicht/karten/fenster.js`, Wartende im Stau bleiben stehen). Geprüft im Browser (390 px): Tempo, Weg, Ein-/Ausblenden, Pause bei offenem Fenster. Auf Safari 27.3 erst nach Rückmeldung des Spielers bestätigt. Kein Neuigkeiten-Eintrag, kein Release-Plan-Doc.

## Aus 1.6.1 (live 17.12.2026 07:06, `1.6.1-1`, Hotfix)
- ✅ **Nacht-Lichterketten am Marktplatz** (Wunsch Lukas 16.12.2026: „Die Lichterketten sehen komisch aus und sind überm Timer“; Auswahl Lukas: Ketten an die Stände, Plätze Vorschlag Claude): die freie untere Kette quer über den Platz ist weg (lag über den Uhren, z. B. Paulus' Reise-Schild und Gabriel). Dafür kurze Ketten an den Dachkanten: roter Stand → Fahnenmast, grüner Stand hinten, Brotstand. Nur `design/marktplatz.js` (`MARKTPLATZ.nacht.ketten`). Geprüft im Browser bei 360/390/440 px mit allen Charakteren: kein Lämpchen auf einer Uhr oder einem Level-Schild (bei 360 px streift nur der Schein). Kein Neuigkeiten-Eintrag, kein Release-Plan-Doc.

## Aus 1.6.0 (live 17.12.2026 06:07, `1.6.0-3`)
- **Ministry-Level auf Stufen-Kosten, Charaktere nur noch auf Stufen** (Wunsch Lukas 16.12.2026: „Erhöhe dringend den Einfluss von der Ministrystufe auf die Ausbaukosten … unabhängig vom Platzmodifikator, Verdopplung oder so“; Auswahl Lukas: Charaktere „Nur Stufen“, Karten-Level „Erst simulieren“). Gebaut auf `v1.6.0`: Bauen und AUTO kosten nur noch Platz-Preis × Ministry-Karte (Seltenheit, `bauFaktor()` in `js/logik/plaetze.js`); Charaktere (gedämpft, 1.5.1) und neu das Ministry-Karten-Level (`kartenLevelKostenFaktor()` in `js/logik/formeln.js`, `REGELN.kostenKartenLevelProLevel` 0,03 = +3 % je Level linear, Wert Lukas 17.12.2026) wirken nur auf `lauf.kosten` = Stufen-Preise. Sim: Viel-Spieler P. 11–45 ca. 1 Tag (heute 17–20 h), `1.6.0-2`. Kein neuer Spielstand-Wert; laufende Durchläufe: Bauen/AUTO sofort günstiger, Karten-Level erst ab dem nächsten Prestige. Tests in `tests/prestige.test.mjs`. Zahlen in `BALANCING-PRUEFEN.md` (offen).

## Aus 1.5.0 (live 15.12.2026 22:56, `1.5.0-1`)
- ✅ **Dschungel-Kirche** (Wunsch Lukas 15.12.2026): Kurz-Event 18.–20.12. 18 Uhr, Safari-Jeep, Bananen, Segen + epische Karten 3/2/1; Schalter `event:dschungel-2026` = tester. Details `docs/EVENTS.md`, Release-Plan 1.5.0.

## Aus 1.4.0 (live 15.12.2026 21:39, `1.4.0-2`)
- ✅ **Vorlagen beim Prestige** (Wunsch Lukas 15.12.2026: „beim Prestige Presets für Charaktere-Ministry-Kombis speichern, mehrere, und benennen“; Go Lukas: 5 Vorlagen, für alle). Gebaut `1.4.0-1` auf Zweig `v1.4.0`: Seite „Neuer Durchlauf“ → Abschnitt „Vorlagen x/5“ über den Ministries. Antippen = laden (nur, was gerade wählbar/im Besitz ist; sonst Hinweis „n Karten gerade nicht verfügbar“), „+ Speichern“ = aktuelle Auswahl mit Namen (max. 20 Zeichen) speichern, „Bearbeiten“ = Umbenennen / Löschen (mit Rückfrage) / Aktuelle Auswahl speichern (überschreiben). Spielstand `dauerhaft.vorlagen` (bleibt beim Prestige, geht mit dem Konto mit). Code `js/logik/vorlagen.js`, Test `tests/vorlagen.test.mjs`, Texte `TEXTE.pruefungen.vorlagen` (Vorschlag Claude). Keine Migration, kein Schalter. Neuigkeiten-Eintrag: nur wenn Lukas es sagt.

## Aus 1.3.0 (live 15.12.2026 21:12, `1.3.0-2`)
- **Charaktere ohne Einfluss auf die Kosten** (Wunsch Lukas 15.12.2026, Spieler beschweren sich über teures 7. Ministry) – gebaut `1.3.0-1`: Platzkosten nur noch nach der Ministry-Karte (`kostenStaerke` in `spiel.js`), laufende Durchläufe werden einmal neu gerechnet. Grund: „Empfohlen“ stellt das stärkste Ministry auf Platz 7, dessen Charakter-Stärke machte dort alles teurer. Live-Daten (ab 1.0, 14 Meldungen): Platz 7 nach Ø 11,6 h echt (Platz 6: 3,3 h).

## Aus 1.2.0 (live 14.12.2026 19:44, `1.2.0-3`)
Lukas 14.12.2026 („Bau das alles strukturiert selbstständig“ = Go), gebaut auf Zweig `v1.2.0` (`1.2.0-1`):
- **Offline höchstens 130 % statt 120 %** (Hirte, Schalter `gabenneu`): `REGELN.offlineAnteilMaxGabenNeu` 1,3.
- **Isaak: max. 5 Brunnen statt 3**: alle Stufen +2 (Vorschlag Claude, damit höhere Stufen nicht weniger haben).
- **Kritzel-Map: helle Balken oben/unten beim Laden** (Willkommen-zurück-Fenster): Ränder außerhalb des Spielbereichs (Statusleiste, Streifen unten) dunkeln jetzt mit ab, sobald ein Fenster offen ist (`design/elemente-02-fenster-karten.css`, gilt überall). Auf dem iPhone prüfen.
- **Neuer Pass, sobald der alte endet**: `rase2` „Die Jagd nach der Dreieinigkeit“ (Name Lukas), startet je Spieler direkt nach rase1. Nicht Abgeholtes aus rase1 wird beim Wechsel automatisch gutgeschrieben (keine Abholfrist mehr, weil der neue sofort läuft). Nachtrag Lukas: Belohnungen stärker (Auswahl „Stark + Episch“: Segen ca. ×1,5, Truhen eine Stufe besser, Stufe 24 Goldtruhe gratis, Stufe 21 Isaak episch, Bonus 9/10 Segen; Werte Vorschlag Claude) und eigenes Fenster „schöner, genretypischer, mehr Farbe“ (Nachthimmel, Titel-Band Gold/Blau/Flamme, bunte Felder je Belohnung/Seltenheit; Vorschlag Claude). Karten Salomo, Gideon, Ruth, Stephanus, Josua. Dreieinigkeit laut Lukas schon für alle live (Schalter).

## Aus 1.1.0 (live 14.12.2026 09:49, `1.1.0-3`)
- **Jesus und Heiliger Geist stärker** (Wunsch Lukas 14.12.2026: Jesus „zu weak“; Werte Vorschlag Claude, gebaut auf `v1.1.0`, Zeilen in `BALANCING-PRUEFEN.md`): Jesus Lv. 1 60 Min. / 18 h (vorher 30 Min. / 24 h), −0,5 h je Level; Geist Tempo ×10, Flamme 15 s, Abklingzeit 8 h.
- **Meldung kann Jesus-/Geist-Abklingzeit zurücksetzen** (Wunsch Lukas 14.12.2026, gebaut auf `v1.1.0`): Spalte `reset` in `idlechurch_meldungen`. Beim Release: SQL `werkzeuge/sql/supabase-1.1.0-meldung-reset.sql` vor dem Push, danach einem Spieler (Name nur im Chat) Meldung „Jesus ist stärker“ mit `reset = 'jesus'` schicken.

## Aus 1.0.0 (live 14.12.2026 09:17, `1.0.0-1`)
- **#1 Admin-Panel: Charakter- und Ministry-Übersicht mit Notizen** (Wunsch Lukas 10.12.2026, Go 14.12.): Reiter mit allen Charakteren/Ministries aus `js/inhalte/` (immer aktuell), Notizfeld je Eintrag + allgemeines Notizfeld, gespeichert in Supabase (nur Admins, Migration).
- **#2 Datenschutzerklärung um den Koop-Chat ergänzen** (Vorschlag Claude, Go Lukas).
- **#3 Dreieinigkeit: zwei neue legendäre Charaktere „Jahwe“ und „Heiliger Geist“** (Wunsch Lukas): wie Jesus nur aus der Goldtruhe; Darstellung ohne Gesicht (Jahwe: Licht/Wolken, Heiliger Geist: Taube mit Flammen), leuchtend, damit man sie von der Deko unterscheidet; auf dem Marktplatz neben Jesus; Lichtstrahl über allen dreien nur, wenn man alle drei hat (optische Krönung, kein Bonus); Hinweis „Vervollständige die Dreieinigkeit“ in der Goldtruhe mit 3 Silhouetten. Fähigkeiten (Ideen Claude, Auswahl Lukas): Jahwe **J1 „Es werde …“** = erschafft je Durchlauf ein 8. Ministry außerhalb der 7er-Rotation auf eigenem Platz; Heiliger Geist **G2 „Pfingstfeuer“** = Antippen entzündet eine Flamme, die von Ministry zu Ministry springt (×N), Antippen hält die Kette am Laufen, dann lange Abklingzeit.
- **#4 Mini-Event „Die Dreieinigkeit“** (Wunsch Lukas): ab Freigabe bis 31.12.2026 23:59 alle drei Legendären besitzen → Profil-Hintergrund „Dreieinigkeit“ + eigener Ladebildschirm (neue Einstellung). Banner mit Countdown; während der Aktion ist die sichere Legendäre (jede 10. Goldtruhe) immer eine noch fehlende.
- **#5 Nacht- und Dämmerungsvögel auch auf den Event-Maps** (Wunsch Lukas): zu ihren Zeiten, dort 4× so häufig (Faktor Vorschlag Claude).
- **#6 Neuigkeiten-Fenster 1.0.0** (Text Lukas, wörtlich), mystisch gestaltet.
- **Schalter `dreieinigkeit`** (Entscheidung Lukas): #3–#6 dahinter, beim Release `tester`; Lukas sieht das Fenster vorab und gibt dann im Admin-Panel frei.

## Aus 0.98.0 (live 12.12.2026 11:45, `0.98.0-3`)
- **KI-Sprechblasen: eigene Stimmen** (Wunsch Lukas 12.12.2026: „die KI-Stimmen sind irgendwie weird“; Vorschlag Claude A+B+C, Auswahl Lukas „A+B+C klingt gut“). Gebaut `0.98.0-1` auf Zweig `v0.98.0`, live 12.12.2026 11:45 (Edge Function Version 6 vorher eingespielt):
  - A Steckbriefe: `ROLLEN` in `js/inhalte/gespraech.js` mit „Spricht: …“ (Sprechweise je Figur, z. B. Petrus laut/spontan, Thomas „Echt jetzt?“, Salomo Sprichwörter, Kain grummelig, Aaron redet für Mose); Kaffee/Kuchen nur noch bei Gerda und Adam.
  - B Prompt (`werkzeuge/supabase/idlechurch-sprueche/index.ts`): Klischee-Liste (Butterkuchen, Klappstühle, Nudelsalat …) raus, Stimme der Figur steht im Mittelpunkt, nur etwa jede dritte Blase witzig, keine erzwungene Pointe, kein Motiv doppelt; Platzhalter {ministry} ohne Artikel/Präposition (Grammatik).
  - C Gedächtnis: die letzten 12 gezeigten Blasen (`gesagt` in `idlechurch_gespraech`, `gesagtMerken`) gehen an die KI → nichts wiederholen, darf darauf antworten. Alte Spielstände ok (`gespraechErgaenzen`).
  - Modell bleibt Haiku 5.5, gleiche Grenzen; Kosten ≈ gleich (etwas mehr Eingabe-Text).
  - `0.98.0-2` (Wunsch Lukas 12.12.2026: „ja entschlacke“): Ersatz-Sprüche ohne KI (`js/inhalte/texte/gespraech.js` → `ersatz`) ohne Klischees, neutral für jede Figur (Texte Vorschlag Claude).
  - **Vor „live“:** Edge Function `idlechurch-sprueche` neu einspielen (verify_jwt = false). Keine Migration. Altes Tages-Paket gilt bis zu 20 h weiter – neue Stimmen kommen mit dem nächsten Paket bzw. sofort bei großen Momenten.
- **Gemütliche Nacht-Deko** (Wunsch Lukas 12.12.2026: „ein bisschen mehr nach Assets, die nachts coole cozy Stimmung verbreiten“; Ideen Vorschlag Claude; Lukas: „erstmal nicht über Canva, zeig mir alles, ich segne ab“). Vorschau `0.97.0-2` mit 8 Ideen, **abgesegnet von Lukas 12.12.2026: alle außer 4 Lagerfeuer und 5 Teelichter** → gebaut `0.97.0-3` auf Zweig `v0.97.0`, nur normale Welt, Schalter `tagnacht`: Glühwürmchen (nachts), Mond (fest am Himmel, Dämmerung schwächer), Sternschnuppen (je ca. 1 s alle 45 s), Deko-Häuschen mit Fensterlicht (`assets/deko/haus-nacht.webp` per `werkzeuge/nachtlichter.py`) + hellem Rauch, Bodennebel (nur Dämmerung), schlafende Katze auf der Bank (nachts). Zeichnungen als SVG in `design/nachtdeko.js` (ohne Canva), Code `js/ansicht/welt/nachtdeko.js`, Look `design/elemente-17m-nachtdeko.css`. Keine Spielwerte → kein Eintrag in `BALANCING-PRUEFEN.md`. Kein Neuigkeiten-Eintrag (nur wenn Lukas es sagt). **Nicht live** (0.97.0 ging mit `0.97.0-1` raus) – mit 0.98.0 vom Zweig `v0.97.0` übernehmen.

## Aus 0.88.0 (live 10.12.2026 23:01, `0.88.0-1`)
- **Koop-Multiplayer** (gebaut auf Zweig `v0.88.0`, `0.88.0-1`; Plan siehe „Großes Projekt: Multiplayer“ unten): hinter Schalter `multiplayer` = `tester` (Spezial-Tester mit Häkchen möglich). Lukas testet mit zweitem Tester vor dem Release.
  - **Migration vor dem Release** (beide Dateien): `werkzeuge/sql/supabase-0.88.0-koop.sql` (`idlechurch_0_88_0_koop`) und `werkzeuge/sql/supabase-0.88.0-schalter-multiplayer.sql`.
  - Annahmen Claude: Stufen kaufen geht allein (nur Bauen braucht beide); Pack = Booster `danke`; `kostenFaktor` 1 (Sieg ≈ 36 h laut `npm run sim:koop`). Texte Vorschlag Claude (`js/inhalte/texte/koop.js`); Koop-Symbol als SVG (Canva-Grafik optional später).

## Aus 0.87.0 (live 10.12.2026 22:38, `0.87.0-1`)
- **Spezial-Tester** (Wunsch Lukas 10.12.2026: „bestimmte Tester sehen nur bestimmte Funktionen … um den Multiplayer zu testen“; Plan Vorschlag Claude, Go/Auswahl Lukas 10.12.2026: 1a eigene Rolle, 2b normale Tester sehen weiter alles). Gebaut `0.87.0-1`: Rolle „Spezial-Tester“ im Admin-Panel beim Spieler zuweisen, dort Häkchen je Schalter. Wirkung: Schalter auf „Nur Tester“ = an für alle Tester + Spezial-Tester mit Freigabe genau für diesen Schalter (keine neue Stufe nötig, Vorschlag Claude wegen 2b). Server `werkzeuge/sql/supabase-0.87.0-spezialtester.sql` (Tabellen `idlechurch_spezial_tester`, `idlechurch_spezial_freigaben`, RPC `idlechurch_tester_pruefen` liefert zusätzlich `freigaben`, neue RPC `idlechurch_admin_spezial`) – beim Release **vor** dem Push einspielen (additiv, in Transaktion mit Rollback geprüft). Spiel: `freigabenSetzen` in `js/logik/schalter.js`, `testerAbfragen`/`freigabenMerken` in `js/system/tester.js` (localStorage `idlechurch_freigaben`). Panel: Spieler-Seite Abschnitt „Spezial-Tester“, Schalter-Seite zeigt je Schalter die freigegebenen Konten. Kein Neuigkeiten-Eintrag (Spieler sehen nichts). Für den Multiplayer später: eigener Schalter `multiplayer` auf „Nur Tester“ + Häkchen bei den gewünschten Konten.

## Aus 0.64.0 (live 08.12.2026 22:05, Go Lukas; mit Hotfix 0.63.1)
- **Vogelbuch anderer Spieler im Profil** (Wunsch Lukas 08.12.2026, Plan Claude, Go Lukas 08.12.2026, gebaut `0.64.0-1`, zusammen mit Hotfix 0.63.1): Im Profil-Fenster (Rangliste → Spieler antippen) Knopf „Vogelbuch ansehen“ → dasselbe Buch nur zum Lesen mit den Vögeln des anderen. Dafür liefert `idlechurch_profil` zusätzlich die Liste `voegel` (+ Fund-Daten) aus dem gespeicherten Spielstand, nie mehr. SQL `werkzeuge/sql/supabase-0.64.0-profil-voegel.sql` **vor dem Release einspielen** (abwärtskompatibel, im Rollback gegen die Live-DB getestet). Fremdes Buch: Titel „Vogelbuch von …“, keine Belohnungsseite, „Zurück“ führt ins Profil.

### 0.63.1 (Hotfix, Bug-Video Lukas 08.12.2026, gebaut `0.63.1-1`, Zweig `v0.63.1`; geht mit 0.64.0 live, Entscheidung Lukas)
- Fenster nach unten ziehen und loslassen (springt zurück) → Fenster wurde zum schmalen, gequetschten „Knopf“ und hing unten. Ursache: `ziehen.js` setzte die Klasse `zurueck`, die auch der Zurück-Knopf hat (`.zurueck` = inline-flex, 36 px). Fix: Klasse heißt jetzt `federt`; Test `tests/ziehen.test.mjs` verhindert solche Kollisionen. Kein Neuigkeiten-Eintrag (Hotfix).

## Aus 0.63.0 (live 08.12.2026 21:25, Neuigkeiten-Fenster `0.63.0-3`, Go Lukas)
- **Vogel-Update + Vogelkunde-Buch** (Wunsch Lukas 08.12.2026, Go 08.12.2026, gebaut `0.63.0-1`, live 21:25): 13 neue heimische/bunte Vögel (Grünfink, Stieglitz, Kleiber, Zaunkönig, Hausrotschwanz, Mauersegler, Turmfalke, Ringeltaube, Kolkrabe, Wiedehopf, Bienenfresser, Pirol, Uhu) + 6 Event-Vögel nur während Weihnachten (Gimpel, Seidenschwanz, Schneeeule, Wintergoldhähnchen, Bergfink, Schneeammer; zählen mit, später bei anderen Events wieder einsetzbar über `events` in `js/inhalte/voegel.js`). Jetzt 36 Arten, alle mit Funfact + Steckbrief. Erfolg „Entdeckte Vogelarten“ bis 36 (Stufen 1/3/6/9/12/17/22/26/30/36). Antippen des Erfolgs öffnet das Vogelkunde-Buch (Einband, Inhalt mit ausgegrauten Vögeln, Steckbrief je Art mit Fund-Datum, Belohnungsseite; Blättern per Pfeil/Wischen). Bilder aus Canva (13 Generierungen). Gewichte, Funfacts, Steckbriefe, Stufen: Vorschlag Claude.

## Aus 0.62.0 (live 08.12.2026 16:49, Go Lukas)
- **Neues Kartenset „Mose, Aaron und Mirjam“ (Wunsch Lukas 08.12.2026: „neues Kartenset, wieder Geschwister/Familie“; Plan Claude, Go Lukas 08.12.2026, gebaut `0.62.0-1`):** 2 neue Charaktere am Dorfrand bei Mose. **Aaron** (sehr selten, „Der grünende Stab“): Segen nach Zeit wie David, Werte zwischen David und Abel. **Mirjam** (selten, „Mirjams Lied“): alle Ministries schneller wie Ester, Lv. 1 ×1,5 (+0,05/Level). **Geschwister-Bonus:** Mose + Aaron + Mirjam auf dem Feld → Gaben +25 % (Mose Manna-Mengen, Aaron Wartezeit ÷1,25, Mirjam Tempo ×1,25). Technik: `REGELN.familienBonus` → Liste `REGELN.familienBoni` (Erzväter unverändert), Texte `TEXTE.charakter.familien`. Werte Vorschlag Claude (BALANCING-PRUEFEN). Bilder ab `0.62.0-2` aus Canva (Export-Design `DAHckpSpCPI` S. 29 Karte/Aquarell, S. 30 Spielwelt/Cartoon; Stilreferenz Mose; Media `MAHdJytBHRM`, `MAHdJ7PosOU`).

## Aus 0.58.0 (live 07.12.2026 15:25, Go Lukas)
- **Login-Serie** (Wunsch Lukas 07.12.2026, Go; live 0.58.0-1): 7 Tage in Folge → Bonus. 1 Abholung pro Kalendertag (Gerätezeit), verpasster Tag = Tag 1, nach Tag 7 von vorn. Kein automatisches Fenster, Knopf 📅 links unter dem Feedback (ohne Login an dessen Stelle) mit rotem Punkt. Belohnungen Variante 1a (Vorschlag Claude): 5 Segen · Holztruhe · 10 Segen · 30 Min. Spenden · 15 Segen · Eisentruhe · Silbertruhe + 25 Segen. Titel „Ein echter Churchie“ (Lukas). Offen: Canva-Symbol statt 📅, Balancing-Zeile offen.

## Aus 0.57.0 (live 07.12.2026 14:36, Neuigkeiten-Fenster 14:40, Go Lukas)
- **4 neue Charaktere (Lukas, 07.12.2026; Go Lukas, gebaut auf `v0.57.0`):** Kain (Selten, wirkt nur mit Abel und nimmt ihm dann die Gabe, bringt viel Segen nach Zeit), Abel (Sehr Selten, Segen nach Zeit), Isaak (Episch, „Die Brunnen“: Brunnen im Durchlauf, je +x % Spenden, Rehobot doppelt), Jakob (Episch, „Sieben Jahre für Rahel“: abwechselnd Lea/Rahel), Familien-Bonus Abraham + Isaak + Jakob (+25 %). Karten je nach Seltenheit. Werte Vorschlag Claude, in `BALANCING-PRUEFEN.md` offen. Bilder aus Canva ✅ (0.57.0-2: 4 Karten-Figuren, 4 Spielwelt-Figuren, Full-Art Isaak/Jakob).
- **Karten leveln kostet Segen (Lukas, 07.12.2026; Go Lukas, gebaut auf `v0.57.0`, 0.57.0-3):** Charakter Level × Seltenheit, Ministry Level ÷ 2; Kollekten-Korb 1–3 → 3–6 Segen. Werte in `BALANCING-PRUEFEN.md` offen.
- Freunde werben (Wunsch Lukas 07.12.2026): Plan Claude, von Lukas gestrichen.

## Aus 0.56.0 (live 07.12.2026 11:49, Go Lukas)
- **Stand Bau 0.56.0 (07.12.2026, Zweig `v0.56.0`, `0.56.0-1`, Go Lukas für alles + Karren-Variante a):** ✅ gebaut: (1) Event-Grenze 1e10·(h+1)³ je Event einstellbar + Grenze pro Meldung, (2) Nutzungsdaten 40 Pakete/Gerät/Stunde + Obergrenzen, (4) Prestige-Zeit ohne Kennung/Spitzname, (5) Welt-Animationen unter Fenstern angehalten, (7) Server-Sicherungen in den Einstellungen zurückholen; Karren-Quest antippen scrollt zum Karren (sonst Hinweis „Der Bibel-Karren ist unterwegs“), Karren-Absicherung + Tests; Pass-Abholfrist 3 Tage; Prüfungen „Alles dauert länger“ 1,5 → 1,25, „Bauen wird teurer“ 2 → 1,3. **Server-SQL `werkzeuge/sql/supabase-0.56.0-sicherheit.sql` erst beim Release einspielen** (Teil A + B, in Rollback-Transaktion getestet). Entscheidung Lukas 07.12.2026: „Spenden halbiert“ (+142 %) und „Offline halbiert“ (+31 %) bleiben unverändert.
- **Aus dem Stabilitäts-Update 0.54.0 → nächstes Update 0.56.0** (Lukas, 07.12.2026: Go für alle, aber erst nach ausführlichem Balancing in 0.55.0; Plan Claude): (1) Event-Rangliste: Server erlaubt nur seit Event-Start realistisch erreichbare Sterne + Grenze pro Meldung (bisher erste Meldung bis 10^(9+0,5·h)); (2) `nutzung_melden`/`prestige_zeit_melden`: Grenze je Gerät pro Stunde, unsinnige Werte (bis 1e300) ablehnen; (4) Prestige-Zeit-Meldung: Geräte-Kennung + Spitzname nicht mehr mitschicken, nur die Zeit (Variante A, Lukas); (5) Welt-Animationen unter offenen Fenstern anhalten (sichtbar → Screenshots); (6) ✅ gebaut 0.55.0-2: Offline-Anteil erst ab 10 s Lücke; (7) Server-Sicherungen in den Einstellungen selbst zurückholen (Liste Datum/Prestige, Sicherheitsabfrage; neue Texte).
- **Feedback #12 – Karren nicht gefunden** (geprüft 07.12.2026, kein Fehler in der Logik): Der Karren stand da, aber außerhalb des sichtbaren Bereichs (seit dem Marktplatz 0.53.0 zeigt die Startansicht kein Ministry-Stück des Wegs außer der Bibelstunde). Entscheidung Lukas 07.12.2026: Variante a – Antippen der Karren-Quest scrollt zum Karren (gebaut 0.56.0).

## Aus 0.55.0 (live 07.12.2026 10:08, Go Lukas)
- ✅ **Zachäus wird „Treuer Diener“** (Wunsch Lukas, 07.12.2026, gebaut 0.55.0-1): Mitarbeiter der Krabbelgruppe (Spenden + Tempo nach Mitarbeiter-Leveln) statt Gast mit ×1,3 („Stammgast“, bleibt nur Lazarus). Steht in der Welt jetzt als Mitarbeiter am Gebäude. Balancing-Zeile offen. Noch ohne eigenen „Treuer Diener“: Jungschar (gar kein Charakter), Kirchencafé, Pfadfinder, Blasorchester (dort nur Tempo-Charaktere).
- **Gebaut (Zweig `v0.55.0`, 07.12.2026, Balancing-Chat, Go Lukas):** (1) 3. Prüfung ab Prestige 25 gestrichen (höchstens 2); (2) Quests: nie zweimal dieselbe Quest gleichzeitig und nicht sofort dieselbe nochmal – Hauptspiel und Event (Rave Night konnte doppelt ziehen); (3) Karren/Schlitten: Zeitstempel in der Zukunft hält ihn nicht mehr fest. Tests `tests/quests-nie-doppelt.test.mjs`.

## Aus 0.54.0 (live 06.12.2026 20:19, Go Lukas)
- ✅ **5 neue Vogelarten: Papageien und bunte Vögel** (Lukas, 06.12.2026: „passend zum event release bitte 5 weitere vogelarten, papageien und bunte vögel. aber echte wieder mit funfacts und grafiken so erstellt wie die bisherigen“; Antworten Lukas: dauerhaft im normalen Spiel als seltene Arten, zählen für den Erfolg mit einer weiteren Stufe, Arten wie vorgeschlagen). Hellroter Ara, Allfarblori, Halsbandsittich, Riesentukan, Eisvogel – Grafiken aus Canva (Export-Design Seiten 20–22), Funfacts und Gewichte Vorschlag Claude; Erfolg „Vogelarten“ Stufen 1/3/6/9/12/**17** (Karte ultra selten, Vorschlag Claude), Sammler-Rang bis 120.
- ✅ **Bug-, Performance-, Stabilitäts- und Sicherheitsupdate** (Lukas, 06.12.2026: „weil sowas wie fehlende backups waren jetzt tödlich“):
  - Tagessicherungen auf dem Gerät (`idlechurch_tage`, 5 Tage, Kopie mit mehr Prestige bleibt; in der Hilfsseite `rettung/` wählbar, die Seite kommt von selbst, wenn eine Tagessicherung mehr Prestige hat).
  - Server-Sicherungen länger (`werkzeuge/sql/supabase-0.54.0-sicherungen.sql`): 5 × erzwungen, alle 6 h für 7 Tage, 1 je Tag für 30 Tage, 10 × weniger Prestige, 10 × weniger Charaktere. Vorher reichten die 10 Stück nur ~2 Stunden zurück.
  - Sicherungskopie des Event-Stands (`idlechurch_eventkopie_<id>`), Browser wird um dauerhaften Speicher gebeten (`js/system/dauerspeicher.js`).
  - Service Worker: Code mit falscher Prüfsumme wird bis zu 3 Versuche abgelehnt (kein Gemisch aus alter und neuer Version direkt nach einem Release).
  - Passwort-Hash stärker (`werkzeuge/sql/supabase-0.54.0-passwort-hash.sql`): bcrypt-Kosten 10 statt 6, alte Hashes werden beim nächsten Login erneuert; mit Testkonto geprüft.
  - Kleine Fixes: Vögel/Passanten-Zeitgeber, Update-Prüfung, Messung stört Aktionen nie, Event-Ende nur einmal, Tab-Hinweis kommt immer.
- ✅ 0.53.1 (live 06.12.2026 19:26): Goldtruhe mit höheren Chancen als Silber (Episch wie Silber, ohne Garantie), Anzeige „5 % pro Truhe“. 0.53.2 (nur Server): Sterne-Grenze der Event-Rangliste angehoben.

## Aus 0.53.0 (live 06.12.2026 19:17, Go Lukas)
- ✅ **Neue Seltenheit „Legendär“** (Plan in SPIELKONZEPT: nach Episch, vor Rainbow): 1 Karte je Level wie Episch (max. Lv. 10), nicht im Kartenshop. Karte deutlich stärker animiert als Episch (genretypisch: Holo-Folie, Lichtstrahlen, Funken, pulsierender Rahmen, 3D-Kippen, eigene Truhenshow „LEGENDÄR!!!“). **Alle Grafiken aus Canva** (Wunsch Lukas), CSS bewegt sie nur.
- ✅ **Goldtruhe**: 100 Segen + 1 epische Karte nach Wahl; Inhalt wie Silbertruhe + 5 % Legendär, jede 10. garantiert (Zähler). Ohne epische Karte gesperrt mit Hinweis.
- ✅ **Jesus (Legendär), Fähigkeit „Wunder“**: spult die Zeit vor – alle Timer (Spenden, Pfarrer, Karren, Truhe …) laufen, als wäre die Zeit vergangen. Lv. 1: 30 min, Abklingzeit 24 h; je Level +10 min und −1 h (Vorschlag Claude) → Lv. 10: 2 h / 15 h.
- ✅ Assets (Canva): `mitarbeiter/jesus.webp`, `mitarbeiter/welt/jesus.webp`, `mitarbeiter/jesus-fullart.webp`, `karten/charakter-legendaer.webp`, Goldtruhe, Effekte Kranz/Goldstaub/Holo (statt Lichtstrahlen, Design-Leitlinien; Freigabe Lukas).
- ✅ Neuigkeiten-Fenster `0.53.0` (Freigabe Lukas): erster Punkt Wortlaut Lukas „„Ich bin das Licht der Welt!“ – Jesus ist gekommen!“ (aus „da“ wurde „das“), Eintrag in den Einstellungen.

## Aus 0.52.0 (live 06.12.2026 16:19, Chat-Wunsch Lukas)
- ✅ **Rave-Deko nicht hinter Ministries** (Lukas, 06.12.2026: „Mehrere Sachen wie das Rave-Schild sind hinter Ministrys. Die sollten eher dort sein, wo aktuell wenig los ist.“): Ursache – Plätze aus der Winter-Welt übernommen, Rave hat 6 statt 7 Ministries (Gebäude auf der anderen Seite). 7 Teile in `design/eventwelt.js` → `rave.deko` (Blöcke 3–5) neu gesetzt, Rechteck-Prüfung bei 360/390/440 px.
- ✅ Neuigkeiten in den Einstellungen: Eintrag 0.52.0 (Vorschlag Claude); kein Neuigkeiten-Fenster.

## Aus 0.49.0 (live 06.12.2026 15:39, Chat-Wunsch Lukas)
- ✅ **Sortierung auf „Neuer Durchlauf“ dauerhaft** (Lukas, 06.12.2026): `dauerhaft.auswahlSortierung = { ministries, charaktere }` ('standard' | 'level' | 'seltenheit'), bleibt über Neuladen und Prestige; alte Stände = Standard. Logik `sortierungLesen`/`sortierungSetzen` (charakterauswahl.js), Aktion `auswahlSortieren` (main.js). Im Browser geprüft (Neuladen behält „Seltenheit“).
- ✅ Bestätigt (Lukas, 06.12.2026): Plätze ordnet das Spiel selbst (Regel „Empfohlen“) – kein Tauschen nötig.
- ✅ Neuigkeiten in den Einstellungen: Eintrag 0.49.0 (Vorschlag Claude); kein Neuigkeiten-Fenster.

## Aus 0.48.0 (live 06.12.2026 15:34, Chat-Wünsche Lukas)
- ✅ **Pass öffnet beim aktuellen Stand** (Lukas, 06.12.2026): Beim Öffnen springt der Pass ohne Animation zur ersten abholbaren Stufe, sonst zur nächsten gesperrten (alles abgeholt: letzte Stufe), mittig im Fenster – kein Durchscrollen mehr. `js/ansicht/karten/pass.js` → `zumAktuellenStand()`. Getestet im Browser (390 px). Annahme Claude: Fortschrittsbalken oben ist dann weggescrollt (nach oben wischen zeigt ihn).
- ✅ **Neuer Durchlauf: Ministries per Haken + Sortieren** (Lukas, 06.12.2026): Ministries werden wie die Charaktere mit Haken gewählt (eine Liste, „Deine Ministries x/n“, „Los geht's!“ erst wenn alle Plätze voll, sonst „Noch x Ministries wählen“). Über beiden Listen „Sortieren: Standard · Level · Seltenheit“ (höchste zuerst, Gleichstand nach dem anderen Merkmal). Annahme Claude: Die Plätze verteilt das Spiel nach der Regel von „Empfohlen“ (Gegen-Ministries der Prüfungen zuerst, sonst stärkstes oben), die Nummer steht an der Zeile – selbst Plätze tauschen geht nicht mehr. Sortierung bleibt bis zum Neuladen. Logik: `auswahlUmschalten` (pruefungen.js, ersetzt `auswahlTauschen`), `auswahlOrdnen` (spiel.js), `auswahlSortieren` (charakterauswahl.js); Texte neu: `plaetzeTitel(n, soll)`, `erklaerung(soll)`, `nochMinistries`, `sortieren`, `sortierung`; entfernt: `reserveTitel`, `gewaehlt`.
- ✅ **AUTO-Preis beim Bauen festschreiben** (Meldung Lukas 06.12.2026: AUTO 4M → 20M nach Weiterbauen; Entscheidung Lukas Variante B): Bisher rechnete `autoPreis` live mit dem Einkommen aller gebauten Ministries, jedes neue Ministry verteuerte AUTO überall. Jetzt wird der Grundpreis beim Bauen in `lauf.ministries[id].autoBasis` gespeichert (`bauen`), Prüfung „AUTO teurer“/Gabe Jugendgottesdienst wirken weiter live. Alte Stände: `autoPreiseFestschreiben` beim Start (main.js) schreibt den aktuellen Preis einmal fest. `docs/BALANCING-PRUEFEN.md` Zeile offen.
- ✅ Neuigkeiten in den Einstellungen: Eintrag 0.48.0 mit 3 Punkten (Vorschlag Claude); kein Neuigkeiten-Fenster.

## Aus 0.47.0 (live 06.12.2026 07:43, Chat-Wunsch Lukas)
- ✅ **Events vorab testen (Tester-Konto)** (Wunsch Lukas, 05.12.2026; Weg 1 von 3; live mit `0.47.0-2`, Nachtrag `0.47.0-3` Neuigkeiten-Zeit + `dateien.json`): Event-Datei kann `testStart` haben, Konten in `idlechurch_tester` (Server-SQL `idlechurch_0470_tester`, eingetragen: „twoyears“) sehen den Event-Lauf ab dort. Nichts Dauerhaftes vorab (Truhen, Shop, Rangliste, Geschenke erst ab `start`), Test-Stand wird beim echten Start verworfen (Empfehlung a, keine Auswahl Lukas). Server nimmt Sterne erst ab `idlechurch_events.start` an. Kalender-Türchen gehen in der Testphase nach Datum (meist noch zu). Noch nicht an einem echten Event getestet.
- ✅ Neuigkeiten in den Einstellungen: Eintrag 0.47.0 „Vorbereitung für künftige Events“ (Vorschlag Claude); kein Neuigkeiten-Fenster.

## Aus 0.46.0 (live 05.12.2026 23:06, Chat-Wunsch Lukas)
- ✅ **„67“ auf dem Kontostand** (Wunsch Lukas, 05.12.2026; Variante 1, Werte Vorschlag Claude; live mit `0.46.0-2`): Einmal-Gutschriften (Segen überall, Spenden-Belohnungen, Offline-Ertrag) werden um höchstens 5 % aufgerundet, damit der neue Kontostand eine 67 zeigt (`js/logik/schnapszahl.js`, `REGELN.schnapszahlMaxAufschlag`). Sim: große Gutschriften danach ca. 45–60 % mit 67 (vorher 2 %). Nicht beim laufenden Ertrag pro Sekunde. Balancing-Zeile offen.
- ✅ Neuigkeiten in den Einstellungen: Eintrag 0.46.0 nur „67“ (Wortlaut Lukas); kein Neuigkeiten-Fenster (Regel 13, Lukas: „kein extra Fenster“).

## Aus 0.45.0 (live 05.12.2026 22:10, Chat-Wunsch Lukas)
- ✅ **Charaktere auf „Neuer Durchlauf“ mit Wirkung** (Wunsch Lukas 05.12.2026, Variante B): Liste wie die Ministries – Bild, Name, Level, Fähigkeit und was der Charakter bringt (gleiche Werte wie im aufgeklappten Bonus des Prestige-Fensters, gemeinsame Funktion `charakterWirkung` in `js/ansicht/karten/prestige.js`); Haken rechts; ist sein Ministry nicht dabei, grau mit Hinweis `TEXTE.pruefungen.charakterRuht` (Wortlaut Vorschlag Claude, Lukas prüft). Keine Zahlen geändert.
- ✅ **Geräte-Check prüft „Neuer Durchlauf“ wirklich** (Fund Claude): Test-Spielstand konnte kein Prestige, die Seite öffnete nie; jetzt mit Prestige-Stufe, sonst Abbruch mit Fehler.

## Aus 0.43.0 (live 05.12.2026 12:37, Chat-Wunsch Lukas)
1. Ministry-Karte: in der Mitte nur noch die Gabe (Symbol, Name, Wirkung, „Wirkt gerade“); Tabelle mit Spenden/Tempo/pro Sekunde und das Gabe-Kästchen darunter entfallen. Gabe-Namen neu (`TEXTE.pruefungen.gabeNamen`, Vorschlag Claude, Lukas ändert im Karten-Doc).
2. „Ministry-Level ohne Wirkung“ (Sheet Nr. 2): Ursache war die Rundung der Anzeige (2 Stellen, z. B. ×1,127 → „×1,13“); Gaben jetzt in Prozent mit einer Nachkommastelle (`prozentPlus`/`prozentBetrag` in `texte/hilfen.js`), jedes Level sichtbar. Werte unverändert (Variante b, Wahl Lukas). Ganzzahl-Gaben hatten schon die Chance auf eins mehr (seit 0.35.1).
3. Kein Neuigkeiten-Fenster (Regel 13); Lukas' Hinweis auf den Ertrag per Tipp auf die Spenden steht in den Neuigkeiten der Einstellungen (0.43.0).

## Aus 0.42.0 (live 05.12.2026 12:17, Spieler-Feedback über Lukas im Chat)
1. Amsel/Vögel flogen über dem Trade-Fenster → offenes Trade-Fenster liegt über Vögeln und Figuren.
2. Weißes Feld beim Start (Video Lukas: großer heller Kasten mit „Spielstand geladen“, nur iPhone; im Browser nicht nachstellbar) → Hinweis fest begrenzt (keine Safari-Knopf-Optik, max. Höhe) und erst 0,8 s nach dem Start. Auf dem iPhone nachprüfen.
3. Zwei Passanten liefen übereinander → jeder startet erst, wenn der Weg vor ihm frei ist (auch nach dem Stau am Karren).
4. Trade-Blase verdeckte den MAX-Knopf, nur die Blase war antippbar → Blase sucht freien Platz (über/neben/unter der Figur), Opa/Kind selbst antippbar.
5. Hinweis im Kartendetail („Eva … antippen“) dunkel auf Holz → hell mit Kontur wie der Rest.
6. Meldungen an einzelne Spieler mit Bild (Spalte `bild`, SQL 0.42.0). Beim Release: Meldung „67“ mit `assets/meldungen/kartoffelsalat.webp` an till67 und twoyears.
7. Karte über den Rand ziehen zeigte andere Fläche (Event: grüne Wiese) → kein Federn, Fläche dahinter in Weltfarbe (Event: Schnee).
8. Fenster oben nach unten ziehen zeigte leeres Holz → Fenster rutscht mit, dahinter die Karte; weit/schnell gezogen schließt es.
- Neuigkeiten-Meldung 0.42.0 (Wunsch Lukas, Stichpunkte Vorschlag Claude) mit den behobenen Fehlern.

## Aus 0.41.0 (live 05.12.2026 09:56, Chat-Wunsch Lukas, allein veröffentlicht)
- ✅ **Truhen-Show** (Lukas, 05.12.2026: „mehr Gambling-Animationen, richtig geil, Dopaminkicks beim Truhen öffnen“): nur Shop-Truhen; Truhe 3× antippen (Licht in Farbe der besten Karte), platzt auf, jede Karte einzeln antippen (seltene zittern vorher, ab Ultra Vollbild-Moment), „Überspringen“ jederzeit. Live mit 0.41.0 (`main` ea9c4b7).
- ✅ **Truhen-Aufwertung** (Lukas, 05.12.2026: „jede Truhe kann sich mit einer kleinen Wahrscheinlichkeit zur nächst besseren verbessern“): 5 % (Vorschlag Claude, `BALANCING-PRUEFEN.md` offen), Holz → Eisen → Bronze → Silber, Preis bleibt. In der Show sichtbar („Aufwertung!“).

## Aus 0.40.0-2, 0.40.1 und 0.40.2 (Hotfixes, live 04.12.2026 12:26, 13:43 und 13:50, Chat-Wünsche Lukas)
- **0.40.2** (`main` 13aaccf, `0.40.2-1`): im aufgeklappten Bonus zeigen die Charaktere, was sie bringen (normale: Ministry + Spenden/Tempo; besondere: Zeilen wie auf der Karte über `charakterZeilen` in `kartendetail.js`).
- **0.40.0-2** (`main` 7560363): keine eigene Update-Meldung für 0.40.0, wieder die von 0.38.0.
- **0.40.1** (`main` b944f01, `0.40.1-2`; erste Fassung 13:33 `6791356`): Bonus | Malus gleich aufgebaut – oben Gesamtwirkung (`js/logik/bonusmalus.js`), unten gleicher Aufklapp-Knopf mit Quellen; MAX-Knopf bricht „MAX +n“ nicht um; nach Updates nur Hinweis „Spiel aktualisiert“, Fenster „Neuigkeiten“ nur nach Freigabe (`TEXTE.neuigkeitenMeldung`, CLAUDE.md Regel 13). Die Fassung von 13:33 zeigte Spielern, die die 0.40.0-Meldung bestätigt hatten, die 0.38.0-Meldung noch einmal (Lukas auch).
- Offen: weißes Fenster, das beim Start kurz aufploppt (Lukas, Ursache unklar; Verdacht Konto-Abgleich oder Update-Neuladen mit Offline-Meldung) – Bildschirmaufnahme von Lukas abwarten.

## Aus 0.40.0 (live 04.12.2026 12:20, Sheet Update-Auftrag Nr. 3)
- **Prestige-Menü weiter ausbauen** (Sheet Update-Auftrag Nr. 3, Lukas): genretypisch mit Grafiken (Canva), oben direkter Vergleich „Aktueller Bonus / Aktueller Malus“, gern ein Malus mehr (Balancing-Chat). 0.39.0 hat nur die Ordnung/Ebenen gebaut (Chat-Wunsch Lukas 04.12.2026); Zeile im Sheet bleibt offen. Braucht Plan + Go.
- **Gebaut und live** (Go Lukas 04.12.2026, `0.40.0-1`): Prestige-Fenster – unter „Weg/Bleibt“ Vergleich „Aktueller Bonus“ (Zusammenfassung, Antippen = alle Boni: Prestige-Bonus, Gaben, Charaktere) | „Aktueller Malus“ (Prüfungen direkt, mit Ausgleich); Prüfungen unten in „Dein Durchlauf“ entfernt; Canva-Symbole Taube/Gewitterwolke (`assets/ui/bonus.webp`, `malus.webp`, Export-Design Seite 11); neue Prüfung „Tempo hält kürzer“ (×0,5, gegen Blasorchester, BALANCING-PRUEFEN offen). Symbole im Drive-Ordner „Symbole“ + Assets-Übersicht eingetragen.
- Die übrigen 0.40.0-Punkte (ntfy, Designupdate Teil 2, Balancing-Prüfungen, Baukosten, Supabase-Projekt, Ministry-Level Nr. 2) sind nach 0.41.0 verschoben.

## Aus 0.39.0 (live 04.12.2026 11:47, Wunsch Lukas im Chat)
- **Prestige-Fenster übersichtlicher** (Wunsch Lukas 04.12.2026, gebaut auf `v0.39.0`, `0.39.0-1`): Belohnung oben groß (Segen/Karten als Kacheln, Bonus als Abzeichen, ohne Prestige-Stufe Fortschrittsbalken), Knopf direkt darunter, „Weg/Bleibt“ klein, darunter offen „Dein Durchlauf“ (Ministries mit Gabe, gewählte Charaktere mit Fähigkeits-Titel + zuständigem Ministry, Prüfungen). Auswahl Lukas: Durchlauf offen, Charaktere als Liste; Chance auf seltene Karten nicht dazu. Neue Datei `design/elemente-17-prestige.css`, Texte Vorschlag Claude in `texte/fortschritt.js`.
- Update-Meldung: keine eigene für 0.39.0 (Wunsch Lukas), `neuigkeiten['0.39.0']` zeigt die Punkte von 0.38.0, damit alle sie sehen. Einstellungen-Neuigkeiten ohne 0.39.0-Eintrag.

## Aus 0.38.0 (live 04.12.2026 11:12, Wunsch Lukas + Feedback der Spieler)
- **Feedback der Spieler** (#2–#4, gesendet 02.12.2026 mit 0.34.0): Prestige-Bonus +0,2 % je Stufe des letzten Ministrys über Stufe 10 (max. +100 %, auf Segen und Karten; Wunsch Lukas), Hinweis „Du hast diese Karte für diesen Lauf nicht ausgewählt.“, MAX zeigt Anzahl und Preis.
- **Charaktere wählen** (Lukas, 04.12.2026): ab dem 1. Prestige 5 Charaktere pro Durchlauf (alle zählen, auch Event-Charaktere), Vorschlag „Empfohlen“; laufende Durchläufe behalten alle (`lauf.charaktere = null`). Sim: Viel-Spieler 41 → 53 Tage für 40 Prestiges → Balancing-Chat prüft (`docs/BALANCING-PRUEFEN.md`).
- Album: Schalter „Nicht gefundene Karten zeigen“, Seltenheits-Gruppen zuklappbar (nur bei Sortierung Seltenheit). Update-Meldung wird erst nach „OK“ als gesehen gemerkt (vorher ging sie verloren, wenn die App beim Update offen war). Feedback speichert Benutzername (über Konto) und bei Bugs Geräte-Infos (Server-SQL `supabase-0.38.0-feedback-geraet.sql` eingespielt).
- Offen / Annahme Claude: Josua wirkt auf der Auswahlseite immer; Texte Vorschläge; auf dem echten iPhone prüfen.

## Aus 0.37.0 (live 04.12.2026 10:10, Wunsch Lukas, selbstständig bis zum Release)
- **Sammelalbum** (Lukas, 04.12.2026: Kartenübersicht übersichtlicher, Lust aufs Vervollständigen; Aufbau Vorschlag Claude): Reiter Ministries | Charaktere, Kopf mit Fortschrittsring, Level gesamt, „bereit zum Aufsteigen“, Sammler-Ziel = Erfolg „Gesammelte Karten“ (abholbar). 4 Kacheln pro Reihe, Gruppen je Seltenheit mit Zähler/„Komplett!“, goldener Knopf = Filter „Verbesserbar“, Sortierung kompakt. Fehlende Karten als Schattenriss (ändert Regel 0.10.0 „fehlende Karten nicht zeigen“ – Lukas bestätigen); fehlende Event-Charaktere nur während ihres Events. Keine Canva-Assets nötig (CSS, vorhandene Kartenbilder). Keine Zahlen geändert.
- Offen / Vorschlag Claude: Grundeinstellung Sortierung „Seltenheit“ (nur neue Geräte; gemerkte Einstellung bleibt); Texte und Neuigkeiten sind Vorschläge; auf dem echten iPhone prüfen. Push bei neuem Feedback (ntfy) weiter offen (Token im Vault fehlt).

## Aus 0.36.1 (live 03.12.2026 22:33, Wunsch Lukas)
- **Profil in der Rangliste**: „Beste Karten“ wählt und sortiert jetzt Seltenheit → Level → Charakter vor Ministry → Kartennummer (vorher Level → Seltenheit; Reihenfolge Vorschlag Claude, Go Lukas). `js/logik/spielerprofil.js`. Neuigkeiten-Zeile: Vorschlag Claude.

## Aus 0.36.0 (live 03.12.2026 19:07) offen / auf dem Gerät prüfen
- **Aufräum-Analyse** (Lukas, 03.12.2026, alles angekreuzt; Claude Doc „Idle Church – Aufräum- & Qualitätsanalyse“): Auf Wunsch Lukas alles (B + C + D + S3/S4/S5/S9) in **einem** Update 0.36.0 mit **einem** gesammelten Neuigkeiten-Eintrag. Server-SQL `werkzeuge/sql/supabase-0.36.0-sicherheit.sql` (trocken getestet) erst beim Release einspielen, danach Schema-Export (T8). Danach: Tag-Skript `werkzeuge/tags-setzen.sh` (Lukas lokal), Zweige v0.18.1/v0.35.0 löschen (Lukas), S8 eigenes Supabase-Projekt nach Kosten-Rückfrage. Keine neuen Funktionen.
- Gebaut: alle Pakete der Aufräum-Analyse in einem Update (B5–B14, C1–C7, D1–D8, T1–T8 außer Schema-Export nach Release, L1–L3, S3/S4/S5/S9). Review (Opus) mit 5 Fixes; bewusst offen: Zeit in der Zukunft friert bis dahin ein, Android-Zurück nach Neuladen, Icon nicht weiter verkleinert. Auf dem iPhone prüfen: Zurück-Wischgeste schließt Fenster, Hinweis „Spiel ist woanders offen“, Gras/Leiste/Schnee nach der CSS-Aufteilung sichtbar.

## Aus 0.35.1 (live 03.12.2026 00:22, Wunsch Lukas) offen / auf dem Gerät prüfen
- **Ministry-Level nur noch Gabe**: Karten-Level geben keine Spenden-/Tempo-Boni mehr, sie verbessern nur die Gabe (Sprung bei Lv. 10/20/30, offen nach oben für spätere höhere Level, `REGELN.ministryMaxLevel`). Zähl-Gaben mit Rest-Chance. Laufende Spielstände rechnen ihre Platzkosten einmal neu. Sim: 40 Prestiges viel 42 → 42 Tage, wenig 110 → 103. 3 Zeilen in `docs/BALANCING-PRUEFEN.md` (offen).
- Offen / Vorschlag Claude: Update-Meldung 0.35.1 enthält die Punkte von 0.35.0 mit (die meisten springen von 0.34.0); Pfarrer-Gabe bleibt in ganzen Segen (gerundet); Versionsverlauf 0.33.0/0.34.0 nachgetragen.

## Aus 0.35.0 (live 03.12.2026 00:03) offen / auf dem Gerät prüfen
- **Ministries selbst wählen, Prüfungen und Gaben** (Idee Lukas, selbstständig gebaut und veröffentlicht auf Auftrag Lukas): Seite „Neuer Durchlauf“ nach jedem Prestige, 10 Prüfungen (ab Prestige 3/10/25: 1/2/3), 13 Gaben, Josua würfelt/streicht Prüfungen. Werte `js/inhalte/pruefungen.js`.
- Aus der Simulation (`npm run sim:prestige`, 40 Prestiges Ø Tage viel/wenig): vorher (mit Pfarrer 5) 41/115; neu volle Gaben ≈ 25 % schneller → Faktor-Gaben halbiert → 41/109 (viel gleich, wenig etwas schneller); ohne Gaben 62/142. 5 neue Zeilen in `docs/BALANCING-PRUEFEN.md` (offen).
- **Weniger Segen**: Pfarrer 10 → 5 Segen (Go Lukas), Zeile in `docs/BALANCING-PRUEFEN.md` offen. Hinweis Review: Pfarrer-Segen wird gerundet (Prüfung ×0,5 → 3, Gabe ×1,25 → 6).
- Offen / Vorschlag Claude: alle Werte, Prüfungs-/Gaben-Texte und Neuigkeiten sind Vorschläge; kein eigenes Symbol oben für laufende Prüfungen (sichtbar im Prestige-Fenster und auf der Auswahlseite); vor „Los geht's!“ läuft der Durchlauf im Hintergrund schon (Platz 1 gebaut, vernachlässigbar); die Simulation nimmt immer „Empfohlen“. Nur Chromium geprüft (360/384/390/440 px), echtes iPhone steht aus.

## Aus 0.34.0 (live 02.12.2026 12:46) offen / auf dem Gerät prüfen
- Aus dem Sheet (Haken „Alles bauen“, 02.12.2026): Zierleiste auch unter der Kopfleiste (gespiegelt, nur Hauptspiel), ×3-Feld am Tempo-Knopf nicht mehr von der Leisten-Kante verdeckt (auch im Event), Spenden oben groß mit „+x/s“ daneben (`spendenEinpassen` in `rahmen.js`, Variablen in `design/thema.css`), Quest-Fenster ca. 8 % niedriger.
- Profil-Karte in der Rangliste (Zeile antippen, auch man selbst; kein Schalter – Wunsch Lukas): Platz, Prestige, Ministry-Stufen, Charaktere, beste 3 Karten klein. Server-RPC `idlechurch_profil` (angewendet).
- Push bei neuem Feedback: Auslöser auf dem Server gebaut (Meldung ohne Text, Thema im Vault). **Offen:** ntfy.sh lehnt Meldungen vom Supabase-Server ohne Konto ab (429, geteilte Server-Adresse) → Lukas legt ein kostenloses ntfy-Konto an und trägt ein Zugangs-Token im Supabase Vault als `idlechurch_ntfy_token` ein; danach Test-Meldung. **Verschoben** auf Wunsch Lukas (02.12.2026, Sheet-Status „Verschoben“); der Auslöser bleibt auf dem Server und stört nicht (Fehler beim Senden werden geschluckt).
- Offen / Vorschlag Claude: dritte Statistik ist „Charaktere“ statt „schnellste Prestige-Zeit“ (steht nicht im Spielstand); Texte `TEXTE.profil` und Neuigkeiten sind Vorschläge; bei langen Zahlen wird der Spenden-Betrag kleiner eingepasst (390 px: ca. 24 px statt 34 px), bei 360 px bzw. extremen Werten rutscht „+x/s“ unter den Betrag – immer daneben ginge nur, wenn ein anderes Kopf-Feld schmaler wird; Event-Rangliste ist nicht antippbar; Hinweistext beim Laden der Rangliste ist dunkel auf Holz (im Profil-Fenster hell). Nur in Chromium geprüft (360/390/440 px), echtes iPhone steht aus.

## Aus 0.33.0 (live 02.12.2026 11:43) offen / auf dem Gerät prüfen
- **Balancing zentral** (Auftrag Lukas, 02.12.2026, Balancing-Chat; gebaut auf `v0.33.0`, `0.33.0-1`): Werkzeug liest alle Dateien in `js/inhalte/` (neu: Pass, Karten-Shop, Trades, Event; Test gegen vergessene Dateien), Balancing-Sheet auf 0.32.0 + Tabs „Pass & Shop“/„Event“, `npm run sim:prestige` mit Segen-Haushalt, alle 20 offenen Zeilen in `docs/BALANCING-PRUEFEN.md` geprüft. Werte (Go Lukas): Pfarrer-Pause 10 → 30 min, Paulus 40–60 → 15–25 Segen, Salomo 1 % + 0,25 → 0,5 % + 0,1 je Level.
- **Prestige-Tempo** (Wunsch Lukas, Go 02.12.2026; gebaut `0.33.0-2`): `kostenStaerkeHochzahl` 0,9 → 1 (viel ab Prestige 6 ca. 24 h) und neuer Rabatt im allerersten Durchlauf `ersterLaufKostenFaktor` 0,05 (erstes Prestige viel ca. 8,6 h statt 17 h, aus der Simulation). Nach einer Woche mit „Werte live checken“ nachprüfen.
- Aus dem Sheet (Haken „Alles bauen“, 02.12.2026): Erfolge erweitert (mehr Stufen, 20 Karten-Belohnungen, neu: Prestige, Quests, Events in den Top 10, Entdeckte Vogelarten), Hinweis-Pfeil (`js/logik/hinweise.js`), Vogel-Update (12 Arten, `js/inhalte/voegel.js`, `js/logik/voegel.js`, `design/voegel.js`), Event-Landschaft (Deko je Ministry in `design/eventwelt.js`, Start auf dem ersten Ministry), Zierleiste über der unteren Leiste (`--leiste-kante`), App-Icon (Kirche), Shop-Reroll (25 Segen, ×2, Reset 0 Uhr), Balancing (schon vorher gebaut).
- Prestige-Zeiten: Server speichert alles; der Nutzungsdaten-Tracker zählte Prestiges doppelt (Aktion „prestige“ + „prestigeAusfuehren“) → behoben. Der erste Prestige nach dem Update auf 0.23.0 wird weiter absichtlich nicht gemeldet (Messung unvollständig).
- Nebenbei behoben: Event-Wiese lud nicht (relativer Pfad in `--wiese-bild`, 404), Medaillen lagen beim Scrollen über der Kopfleiste.
- Canva: neues Export-Design `DAHckpSpCPI` Seiten 2–9 (8 Generierungen, 26 Bilder), alle im Drive + Übersicht-Sheet (Zeilen 270–295). Ein versehentlich angelegtes leeres Canva-Doc `DAHckqDnY9U` kann Lukas löschen.
- Zahlen: 7 neue Zeilen 0.33.0 in `docs/BALANCING-PRUEFEN.md` (offen): Reroll, Vögel, Erfolge (5).
- Auf dem Gerät prüfen (nur Chromium 390/440 px): Pfeil kann Teile der Welt verdecken (z. B. Dach, BAUEN-Knopf); Vogel-Sprechblase am rechten Rand unter den festen Knöpfen; Schneemänner/Iglu sind hell auf hellem Schnee; Tempo-Knopf liegt bei 360 px im Event über der Krippe; App-Icon auf dem Homebildschirm (ggf. App neu hinzufügen).
- Offen / Vorschlag Claude: alle 12 Funfacts, Erfolgs-Stufen und Neuigkeiten sind Vorschläge; Elster-Funfact (Spiegeltest) ist umstritten; Event-Quests zählen nicht für „Abgeschlossene Quests“; Eva, Pfarrer, Trades und Ministry-Münzen lösen keinen Pfeil aus; Reroll-Ausgaben laufen im Tracker unter eigener Quelle; alte Bilder `assets/welt/vogel-1/2.webp` sind unbenutzt; Vögel fliegen auch bei „Bewegung reduzieren“ (ohne Flügelschlag).

## Aus 0.32.0 (live 02.12.2026 09:57) offen / auf dem Gerät prüfen
- Aus dem Sheet (Haken „Alles bauen“): Fähigkeiten-Titel, Hitbox Pfarrer + Eva, Truhen-Bestätigung mit Verteilung, Trades, Seltenheit Episch, Mose, Paulus, Salomo, Ruth, Josua. Zahlen: 9 Zeilen in `docs/BALANCING-PRUEFEN.md` (offen).
- Canva: Export-Design Seiten 92–102 (11 Generierungen): Spielwelt- und Karten-Figuren der 5 Charaktere, Full-Art Mose/Paulus, Episch-Rahmen, Dornbusch + Flamme, Manna, Getreidefeld, Trade-Sprechblase, Truhen-Tafel – 19 Dateien aus Canva + 1 selbst gezeichnet (Trade-Zipfel); alle 20 im Drive „Idle Church – Assets“ und im Übersicht-Sheet (Zeilen 250–269).
- Auf dem Gerät prüfen (nur Chromium 390/440 px geprüft): Tippflächen Pfarrer/Eva, Trade-Fenster (ab 0.32.0-2: Blase in 9 Teilen unverzerrt + eigener Zipfel, hängt unter der Figur, wenn oben kein Platz ist), Full-Art-Karten (Lesbarkeit, Schimmer), Manna 4–12 Uhr, Paulus-Reise über 3 h, Josua-Auswahl beim Prestige, Ruth-Vorrat.
- Offen / Vorschlag Claude: Paulus „läuft von Ministry zu Ministry“ nicht gebaut; Pfarrer ist ganz oben unter Kopfzeile/Quests nicht antippbar; Garantie-Zähler zählt nur gekaufte Silbertruhen; per Trade gibt es nur Karten, die man schon hat; Titel der 25 alten Fähigkeiten und alle Neuigkeiten sind Vorschläge; Balancing-Sheet „Wert im Spiel“ aktualisieren (Skill `werte-checken`, Teil C).
- Anweisung Lukas (02.12.2026, Sheet-Tab „Anweisungen“ Nr. 3): Alles soll nicht „brauchbar“ aussehen, sondern sauber gearbeitet sein.

## Aus 0.31.0 (live 02.12.2026 00:03) offen / auf dem Gerät prüfen
- **Lukas testet:** A16 als Homebildschirm-App mit Gestensteuerung (untere Leiste bündig?) – der Fehler ist nur simuliert (24–30 px unter dem Rand), nicht auf echtem Gerät bestätigt. Gezeichnete Zeichen ▼, ▾ und Haken ✓ bei fertigen Erfolgen ansehen (im Check nur ✕, ▲, ▸ gesehen).
- Android (gebaut): Lücken-Ausgleich nur noch iOS (`js/system/bildschirm.js`), Zeichen ✕ ▲ ▼ ▸ ▾ ✓ als SVG (`design/aussehen.js`, `.zeichen`), Geräte-Check `npm run geraete` (frischer Spielstand, Chromium – kein echter Samsung-Browser, kein Event-Lauf). ∞ bleibt Systemschrift.
- Vorschlag Claude, nicht gebaut: Hinweis „Browser aktualisieren“ für sehr alte Browser (< Chrome 105 / Samsung Internet 20, sonst braune Fläche).
- Stau vor dem Bibel-Karren: nur in Chromium (390/440 px) geprüft; Abstände und Zeiten Vorschlag Claude. Neuigkeiten 0.31.0 sind Vorschlag Claude (B2 war leer) – Lukas kann sie anpassen.

## Aus 0.30.0 (live 01.12.2026 23:14) offen / auf dem Gerät prüfen
- Dorfrand oben (Teich, Pavillon, Picknicktisch, Heuballen, Rosenbogen, Zaun, Hecke; Feldwege seit 0.30.1 entfernt) + Zaun/Hecke/Mauer/Rosenbogen zwischen den Ministries. Geprüft nur in Chromium (390/440 px), Deko-Prüfer nicht im Repo. Oben rechts liegen feste Knöpfe (Event/Shop) – dort nichts hinstellen.
- Kulisse (Pavillon, Steg, Picknicktisch, Rosenbogen) ist für spätere Charaktere gedacht (Lukas). Bei mehr Plätzen nach Prestiges: `DORF_DEKO` skaliert wie die Deko (`DEKO_WELTHOEHE`), neu prüfen.

## Aus 0.29.0 (live 01.12.2026 22:59) offen / auf dem Gerät prüfen
- Passanten über die ganze Straße (bis 4 gleichzeitig), 5 neue Passanten + Pfarrer (Canva Export-Design Seiten 85–87). Pfarrer läuft in eigener Ebene vor den Gebäuden (sonst nicht antippbar). Nur in Chromium geprüft: auf dem iPhone Antippen, Größe der Tippfläche, Akku/Ruckeln bei 4–5 Figuren prüfen.
- Balancing-Chat: Zeile 0.29.0 in `docs/BALANCING-PRUEFEN.md` (Pfarrer 10 Segen / 5 min / 10 min Pause) – Status offen.
- Neuigkeiten 0.29.0 und die neuen Passanten-Motive sind Vorschläge von Claude – Lukas kann sie anpassen.

## Aus 0.27.0/0.27.1/0.28.0 (live 01.12.2026) offen / auf dem Gerät prüfen
- Brot-Szene (nach ≥ 30 min weg, auf dem Wiesenstreifen unter dem Markt), Passanten (alle 25–45 s), Marktplatz quadratisch + neue Plätze, Straße unten als Serpentine, Weihnachts-Bereich neu, Deko zwischen den Ministries mit Animationen (Rauch, Taube, Gießen, Drachen) – alles nur im Browser (Chromium) geprüft, nicht in Safari/WebKit (hier nicht installiert).
- Prüf-Werkzeuge (nicht im Repo, bei Bedarf neu schreiben): Marktplatz-Prüfer (alle Plätze sichtbar, Straße/Uhren/Tempo-Knopf), Deko-Prüfer (Straße, Ministry-Teile, Deko untereinander; mehrfach laufen lassen, weil die Ministries zufällig gezogen werden).
- Deko skaliert mit der Welthöhe (`DEKO_WELTHOEHE`): bei mehr Plätzen nach vielen Prestiges neu prüfen.
- Neuigkeiten 0.27.0/0.28.0 sind Vorschläge von Claude (B2 war leer) – Lukas kann sie anpassen.

## Aus 0.26.0 (live 01.12.2026 20:58) offen / auf dem Gerät prüfen
- Straße (Serpentine, Haupt- + Event-Welt), Schmetterlinge vor Marktständen (liegen jetzt auch vor Gebäuden), Pass-Belohnungsbahn (Zustände „Abholen“/Haken nur im Code geprüft, Screenshot nur mit gesperrten Stufen), Ultra-Rahmen auf Elias/Evas Karte, Update-Meldung mit „OK“ (nicht im Browser angesehen). Canva Export-Design Seiten 74–76.
- Neuigkeiten-Feld A2/B2 im Update-Auftrag: nach „Alles bauen“ Vorschlag eintragen, beim Release nach `TEXTE.update.neuigkeiten`.
- Vorschlag Claude: Bei 390/440 px schwingt die Straße nur ±44 px (Ringe/Knöpfe begrenzen) – mehr Schwung ginge nur hinter den Knöpfen.

## Aus 0.25.0 (live 01.12.2026 15:46) offen / auf dem Gerät prüfen
- Lichterkette an allen Event-Ministries (auch ungebaut), Geschenke im Event mit Truhen-Animation, Winterwonderland-Deko (Tanne, Rentier, Marktbude, Schneezaun, Eislaufbahn; Canva Export-Design Seiten 71–73), Event-Quests wie im Hauptspiel, Karten-Shop (3 Felder, alle 4 h), Nutzungsdaten (Schalter „Nutzungsdaten teilen“, Supabase-Migration `werkzeuge/sql/supabase-0.25.0-nutzungsdaten.sql` schon angewendet, Skill „Werte live checken“).
- 0.25.0-2: Event-Rangliste lesbar (dunkle Schrift in den Zeilen, Bugfix Lukas).
- Offen (Vorschlag Claude, Lukas entscheidet): Pass-XP für Karten-Shop-Kauf? Belohnungsfenster nach Kauf? Shop-Karten antippbar? Lichterkette an ausgegrauten Gebäuden zu hell? Silbertruhe pro Segen günstiger als Karten-Shop (Balancing-Chat).
- Balancing-Chat: Zeilen 0.25.0 in `docs/BALANCING-PRUEFEN.md` (Event-Quests, Karten-Shop) – Status offen.
- Auf dem Gerät prüfen: Karten-Shop (Kauf, Countdown, Neuladen 0/4/8/… Uhr), Schalter „Nutzungsdaten teilen“, erste Daten in Supabase (`idlechurch_nutzung_*`), Event-Deko und Lichterketten auf dem iPhone, Event-Rangliste lesbar.

## 0.24.1 (Event-Nachbesserung, Wunsch Lukas 01.12.2026)
- Event-Ministries alle baubar, aber Baupreise über 24 Tage (`bauenKosten`, Sim `werkzeuge/event-simulation.mjs`), Schneehaube statt Linie, Kalender ohne Texte, Knopf „Zurück zum Spiel“ oben links, Eventseite neu (Banner, Countdown, Pokale, Top-Karten), Event für alle zurückgesetzt (Stand-Version 2, Türchen wieder zu, Rangliste geleert).

## Aus 0.24.0 (Weihnachts-Event, live 01.12.2026 14:07) offen / auf dem Gerät prüfen
- Event endet 25.12.2026 18:00 (Rangliste 24.12. 18:00), danach verschwinden Knopf und Lauf automatisch. Für das nächste Event: neue Datei in `js/inhalte/events/` (Vorlage `weihnachten-2026.js`), Texte-Block in `TEXTE.events`, Bilder in `assets/events/<bilder>/`, Server-Zeile in `idlechurch_events`.
- Auf dem Gerät prüfen: echte Event-Rangliste mit Konto (Sterne melden, Platz), Belohnung am 24.12. ab 18:00, Schneefall/Lichterketten auf dem iPhone, Konto-Sync des Event-Stands zwischen zwei Geräten.
- Supabase: Migration `werkzeuge/sql/supabase-0.24.0-event.sql` angewendet. Schummeln bei den Sternen ist nicht abgesichert (nur „steigt nur“ + 20 s Abstand) – Plausibilitätsprüfung offen.
- Balancing-Chat: Zeilen 0.24.0 in `docs/BALANCING-PRUEFEN.md` (Offline 50 %, Hirte, Josef, Gabriel, Weihnachts-Truhe, Staffeln, Kalender) – Status offen.
- Abzeichen „Weihnachten 2026“ nur auf der großen Karte, nicht in der Kartenübersicht.

## Aus 0.23.0 (live 01.12.2026 12:38) offen / auf dem Gerät prüfen
- Release-Plan-Doc 0.23.0: `1qylSh7oXfnQZVJcD-Q9XXYhMvNu5aPeNfNSq1y8T-Os`. Supabase: Tabellen `idlechurch_prestige_zeiten`, `idlechurch_feedback` (beide schon vor dem Release angewendet).
- Pass: Symbol-Position (verdeckt rechts oben teils ein Ministry-Schild), Tempo- und Karten-Belohnungen, Ablauf nach 14 Tagen auf dem Gerät prüfen. Karten im Pass 1: siehe `docs/SPIELKONZEPT.md` → Pass.
- Feedback einmal echt senden und mit „Feedback checken“ lesen; Prestige-Zeiten nach dem ersten echten Prestige in Supabase prüfen.
- Balancing: alle Werte in `docs/BALANCING-PRUEFEN.md` geprüft (0.23.1). Offen: `npm run balancing -- export` kennt `js/inhalte/pass.js` noch nicht (Pass-Werte fehlen im Balancing-Sheet) – Vorschlag Claude, beim nächsten Update ergänzen.

## Aus 0.22.1 (Sicherheit, live 01.12.2026 11:47) offen
- Release-Plan-Doc 0.22.1: `1UpLLxWHaX6ypxEqkeI-0dr2QIM73tWFPUoSIDrvBLtY`. Server-Teil 1 + 2 angewendet.
- E-Mail-Login aus seit Hotfix 0.22.0-3 (`REGELN.emailLogin`, Server-Funktion `idlechurch_email_anmelden` gesperrt). Wieder an: Schalter true + `grant execute … to authenticated`.
- Lukas entscheidet: E-Mail-Provider in „manna“ abschalten? Prestige-Plausibilitätsprüfung für die Rangliste? Eigene Domain/eigenes Supabase-Projekt?
- CSP auf iPhone/Android noch nicht auf dem Gerät geprüft (nur Chromium).
- Beim Sheet-Schreiben: Bereich direkt vorher neu lesen (0.22.1 wurde eine frisch eingetragene Zeile überschrieben).

## Aus 0.22.0 offen / auf dem Gerät prüfen
- Neue-Karte-Animation bei Quest-Truhe, Korb, Prestige, Daniel/Abraham nur eingebaut, im Browser nur mit Silbertruhe getestet.
- Glanz beim Look-Wechsel (Lv. 10) in der Spielwelt nicht per Screenshot geprüft.
- Marktplatz nur mit 7 Plätzen geprüft; Brunnen berührt leicht den Apfelbaum, Ester bei 440 px knapp an einer Blume.
- Feste Animations-Zahlen in `js/ansicht/karten.js` (900/600 ms, Funken) gehören nach `ANIMATION` (aussehen.js).
- Event-Schalter: App-Icon/Manifest nicht umschaltbar; Event-Bilder würden auch bei aus mit in den Offline-Speicher.
- Ungenutzt: Toast-Code „Neue Karte!“ in meldung.js, `TEXTE.flug.neueKarte`.
- Balancing-Werte Lv. 10–30 in `docs/BALANCING-PRUEFEN.md` (Status offen) – prüft der Balancing-Chat.

## Aus 0.21.0 offen / auf dem Gerät prüfen
- E-Mail-Login: Supabase-Dashboard „manna“ → E-Mail-Vorlagen „Magic Link“/„Confirm signup“ um `{{ .Token }}` ergänzen, eigenes SMTP einrichten (sonst kommen keine Codes an). Name + Passwort läuft ohne.
- Entscheidung Lukas: „manna“ wird mit einer anderen App geteilt (gemeinsame Auth-Nutzer) – eigenes Supabase-Projekt für Idle Church?
- Ende-zu-Ende-Test Login vom iPhone (aus dem Container ist Supabase per HTTP nicht erreichbar).
- Fahnenspitze berührt AUTO-Knopf des ersten Ministrys (390 px) – auf Gerät prüfen.
- Unbenutzt: `KARTE_MASSE.charakterBereich`, `weganfangFrei` (aussehen.js), alte Spitzname-Texte in texte.js.

## Auf dem Gerät prüfen (aus 0.20.0)
- Kartenansicht lädt sofort (iPhone); Titel-Kontur Samsung A16 (Grenze Chrome 123 / Samsung Internet 27 = Annahme Claude); Titelschrift A14 (Browser-Version erfragen).
- Ultra-Selten-Rahmenbild fehlt (CSS-Ersatz); bei 360 px Wegrand unter AUTO; Tempo-Knopf kann Ertrag unten rechts verdecken.
