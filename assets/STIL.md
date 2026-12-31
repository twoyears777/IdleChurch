# Idle Church – Stilrichtlinie für Grafiken

Festgelegt von Lukas am 29.11.2026. **Jede neue Grafik wird direkt in dem Stil gebaut, der zu ihrem Platz gehört.** Es gibt zwei Stile: die **Spielwelt** (flacher Cartoon) und die **Karten- und Objektbilder** (Aquarell mit feiner Tusche). Gibt es Zweifel, welcher Stil gilt, fragt Claude kurz nach.

**Ton, Humor und Szenen** (ab 0.27.0): Google Doc „Idle Church – Design-Leitlinien“ (`1TlK0WcVIJKHutDWIzLKwHRsZzlFN3ko87S6yNYHp2EU`). Das Doc gilt vor dieser Datei, wenn sich etwas widerspricht.

## 1. Spielwelt: flacher Cartoon-Stil (ab 0.9.0-12)

**Gilt für:** Boden, Weg und alle Assets, die in der Spielwelt (auf der Karte zum Hochscrollen) liegen, z. B. Deko wie Bäume, Büsche, Zäune, Steine, Blumenbeete.

**Vorbild:** Aufbau wie bei Idle Miner Tycoon (Screenshot von Lukas), nur als Wiese mit Weg statt als Mine. Nur der Stil ist Vorbild, nichts davon wird nachgebaut.

**Merkmale**
- Flache Farbflächen, keine Verläufe, keine Unschärfe, keine Foto- oder Malstruktur.
- Klare, dünne dunkle Kontur (Wegrand `#5c4028`, Motive dunkelgrün bzw. dunkelbraun).
- Ruhig und aufgeräumt: viel freie Fläche, einzelne Details locker verteilt. **Nicht wimmelig** (Lukas: Probe mit vielen Büscheln „viel zu wimmelig“), aber auch **nicht leer** (fast leere Probe → „etwas mehr Details“). Maßstab ist die jetzige Wiese: ca. 8–10 kleine Büschel, 2–3 Blümchen und ein paar Pünktchen pro Kachel.
- Draufsicht bzw. leicht frontal für Objekte, keine 3D-Perspektive, keine Inseln/Dioramen.
- Farben: Wiese `#5d9b56` (Grund), Büschel heller und dunkler grün, Blümchen weiß/creme; Weg `#dec29e` (Grund), Kiesel hellbraun/hellgrau.

**Bodenkacheln** (`welt/wiese.webp`, `welt/weg.webp`): 768 × 768, nahtlos, ohne Transparenz. Nahtlos machen: Grundfarbe flach neu füllen, nur Motive behalten, die den Bildrand nicht berühren.

**Deko-Objekte** (`assets/deko/<name>.webp`): freigestellt (transparent), etwa 3× so groß wie angezeigt, unten bündig, gleiche Kontur und Farbwelt wie der Boden; Eintrag in `design/deko.js`.

**Canva-Beschreibung (Vorlage, technisch formulieren, sonst kommen Szenen):**
- Kachel: „Nahtlos kachelbare Bodentextur, exakt von oben (Draufsicht), sauberer flacher 2D-Cartoon-Vektorstil wie in Mobile-Idle-Games. Ruhige, flache Fläche in … ohne Verlauf. Darauf locker verteilt etwa acht … mit dezenter, dünner Kontur. Clean und aufgeräumt mit viel freier Fläche, aber nicht leer. Keine Objekte, kein Horizont, nur die Fläche bis an alle Bildkanten.“
- Objekt: „Einzelnes … im sauberen flachen 2D-Cartoon-Vektorstil wie in Mobile-Idle-Games, flache Farben ohne Verlauf, dünne dunkle Kontur, leicht von vorne, freigestellt auf transparentem Hintergrund, keine Szene, kein Boden.“

**Szenen-Figuren** (ab 0.27.0, `assets/szenen/`): Nebenfiguren (Bäcker, Passanten) im Stil der Spielwelt-Figuren. Bei Canva immer eine bestehende Spielwelt-Figur als Stilvorlage mitgeben (`upload-asset-from-url` mit raw.githubusercontent-URL aus `main`), sonst wird die Kontur zu dünn (0.27.0-3). Bewegliche Teile (Arm) getrennt generieren und auf dieselbe Leinwand setzen.

## 2. Karten- und Objektbilder: Aquarell mit feiner Tusche (ab 0.5.0)

**Gilt für:** Karten-Hintergründe, Charakter-Figuren, Kartenrahmen, Truhen, Erfolgs-Symbole und Medaillen, also alles, was auf Karten, im Shop und in Fenstern erscheint.

**Merkmale**
- Gemalter Aquarell-Look mit feinen Tusche-Linien, warm und gemütlich, detailreich.
- Warme Palette: Holz, Ocker, Gold, Creme, gedämpftes Rot und Grün; Licht warm-golden.
- **Karten-Hintergründe** (`ministries/<id>/hintergrund.webp`): passender Innenraum bzw. Ort des Ministrys, warmes Licht, Mitte unten ruhig (dort steht das Gebäude bzw. die Figur).
- **Figuren** (`mitarbeiter/<id>.webp`): ganze Figur von Kopf bis Fuß, freundlich, biblisch-zeitlose Kleidung mit modernen Details, freigestellt, Füße unten bündig.
- **Kartenrahmen** (`karten/*.webp`): Pergament/Creme mit warmem Holz-/Braunrand; Seltenheit über Farbe (Selten: silberblau), Kartenlevel über die Rahmenfarbe des Spiels.
- **Truhen, Medaillen, Erfolgs-Symbole**: gleicher Aquarell-Look, Metall in Gold/Messing, freigestellt.
- Maße und Dateinamen stehen in `assets/LIES-MICH.md`.

## 3. Menü-Symbole (ab 0.14.0, Lukas: „im Stil der Menüs“)
Für die untere Leiste (`ui/leiste-*.webp`, 192 × 192; ersetzen seit 0.14.0 Lukas' Bleistift-Skizzen), den Rangliste-Knopf (`ui/rangliste.webp`) und kleine Spiel-Symbole (`ui/uhr.webp`, `ui/karte.webp`, `ui/level.webp`, `ui/zuruecksetzen.webp`, je 256 × 256). Ab 0.20.0 auch Segen-Tropfen, Prestige-Krone und Tempo-Uhr; ab 0.18.1 auch die Spenden-Münze (`ui/spenden.webp`, 512 × 512, Wunsch Lukas: wie der Tempo-Knopf). Ab 0.19.0 die Quest-Symbole (`ui/quest-stufen.webp`, `quest-charakterLevel.webp`, `quest-ministryLevel.webp`, `quest-truhen.webp`, `quest-karren.webp`, je 256 × 256, ein Canva-Bogen mit Tempo-Knopf und Münze als Stilreferenz). Segen und Prestige bleiben Aquarell. Ab 0.23.0 auch Pass-Symbol + Titel-Banner (`ui/pass.webp`, `ui/pass-banner.webp`, ein Bogen) und Feedback-Symbol (`ui/feedback.webp`), Stilreferenz Tempo-Knopf. Ab 0.26.0 die Pass-Belohnungsbahn (`ui/pass-feld.webp`, `pass-raute.webp`, `pass-schloss.webp`, `pass-haken.webp`, zwei Bögen, Stilreferenz Pass-Banner). Kartenrahmen „Ultra selten“ (`karten/charakter-ultraSelten.webp`) bleibt Aquarell, Referenz Rahmen „Sehr Selten“.
- Dicke Mobile-Game-UI-Icons: flache kräftige Farben, höchstens ein heller Glanzpunkt, sehr dicke dunkelbraune Kontur `#3a2314`, keine Verläufe, keine Schatten, kein Text.
- **Farbbedeutung der Knöpfe (ab 1.36.0, Go Lukas):** Grün = kaufen, verbessern, bestätigen (Menüs kräftig `#72d42e`, Karte matt `#a3c96a`), Gelb = Belohnung, Besonderes und Knöpfe in Meldungen („Super!“), Blau matt = AUTO, Rot = schließen, Hinweis, Gegner. Auf der Karte keine knalligen Knöpfe.
- Farben wie im Shop: Holz-Ocker `#e6a44e`, Gold `#ffd24a`, Mint `#5fd1a0`, Silberblau `#8fb3d9`, gedämpftes Rot, Creme.
- Quelle: ein Canva-Bogen mit allen 9 (Bild `MAHcSjmN_9Y`, Raster 3 × 3 auf Weiß), freigestellt.
- Lieber kein Symbol als ein unnötiges (Lukas, 0.14.0): Ministry-Symbole, Ertrag und Geschwindigkeit nur als Text; die Kopfzeile dagegen nur Symbole ohne Beschriftung.

## Gebäude und Figuren (Stand 0.17.0)
- **3D-Gebäude (ab 29.12.2026, Wunsch Lukas: „richtig schönen detaillierten 3d grafiken“):** neue Ministries entstehen als 3D-Modell mit eigenem Baukasten (`werkzeuge/ministries/LIES-MICH.md`): echtes Licht und mehr Details, aber dieselbe dunkelbraune Kontur und kräftige Farben, damit sie neben den alten Gebäuden stehen können. Noch nicht im Spiel.
- **Figuren gibt es ab 0.11.0-4 doppelt** (Lukas, 29.11.2026): auf den Karten gemalt (`mitarbeiter/<id>.webp`, Aquarell), in der Spielwelt im flachen Cartoon-Stil (`mitarbeiter/welt/<id>.webp`, ab 0.17.0 960 × 1200 im klaren Stil der Gebäude: kräftige flache Farben, dicke dunkelbraune Kontur, wenige große Formen; freigestellt, Füße unten bündig). Neue Charaktere brauchen beide Versionen.
- **Ab 0.16.0 (Lukas: „genau das wollen wir als Stil“):** alle 13 Gebäude klarer und weniger detailreich – kräftige flache Farben, gleichmäßig dicke dunkelbraune Kontur, wenige große Formen, ovales Rasenstück. Ab 0.16.1 ohne Rasenstück (stehen direkt auf dem Hintergrund) und scharf: höchstens 2 Gebäude pro Canva-Bild (ein Bild hat nur ca. 1776 × 896 px), Bilder `MAHcTJ_CdwM`, `MAHcTCmY-Kk`, `MAHcTD3P0CQ`, `MAHcTIeCnaA`, `MAHcTEzXG7s`, `MAHcTDa7FeU`, `MAHcTLespgQ`.
- **Göttliche Figuren ohne Gesicht** (Wunsch Lukas, ab 1.0.0): Jahwe = Licht und Wolken, Heiliger Geist = weiße Taube mit Flammen; leuchtend (goldener Schein per CSS), damit man sie von der Deko unterscheidet. Gott nie als Person mit Gesicht zeigen.
- **Ministry-Gebäude sind ab 0.11.0-3 im flachen Cartoon-Stil** (Lukas, 29.11.2026): flache Farben, dünne dunkelbraune Kontur, leicht von vorne, jedes auf einem kleinen flachen Rasenstück mit Kontur; freigestellt, unten bündig, 540 × 520. Sie stehen auch auf den Ministry-Karten (vor dem Aquarell-Hintergrund).

## 4. Menü-Stil für Fenster und Bedienelemente („Shop-Stil“, Lukas: „peak“)
Ab 0.11.0 für alle Fenster, nach und nach auch für Bedienelemente auf der Spielwelt. **Neue Fenster/Bedienelemente gleich so bauen.** Variablen `--menue-*`, `--quest-*`, `--tempo-*`, `--titel-schatten` in `design/thema.css`; Block „Alle Fenster im Menü-Stil“ und je Version ein Block am Ende von `design/elemente.css`.
- Farben: Kontur/harte Schatten `#3a2314`; Holzleiste `#a8743f` (hell `#c99560`, dunkel `#8a5c2f`); Planken `#7a5434`/`#6a4629`; Sticker/„Fertig“ `#ffd24a`; Zahl im Kontostand `#ffd86b`; Hauptaktion mint `#5fd1a0`; ausgegraut `#9aa39f`; Schließen/„NEU!“ rot `#e0533d`; Text weiß.
- Schrift: Lilita One für Zahlen, Titel, Knöpfe, Werte (nur eine Stärke); Nunito 800 für Text. Leisten und Quests ab 1.37.0: Cinzel 900 (Zahlen oben), Almendra 700 (Namen, Quest-Titel; keine Zahlen, die 1 sieht aus wie ein I).
- Titel: weiß, Kontur per `-webkit-text-stroke` (Fenstertitel ~5px, Schild 4px, klein 2,5px), `paint-order: stroke fill`, Schatten über `filter: var(--titel-schatten)` (nicht `text-shadow`, Safari).
- Holzleiste als Kopf (sticky), rechts Kontostand-Pille und roter runder Schließen-Knopf; Hintergrund dunkle Holzplanken.
- Panels: eigene Farbe je Element (Korb grün `#8fc46a`, Holz ocker `#e6a44e`, Eisen/Selten silberblau `#8fb3d9`, Silbertruhe violett), Kontur 3px, Radius 12–20px, harter Schatten `0 4–6px 0 #3a2314`, gedrückt 2px tiefer. Symbolzeilen statt Sätzen, gleiche Formulierung überall.
- Knöpfe: dicke Pille mit Kontur und hartem Schatten; Auswahl-Knöpfe hell, aktiv gelb. Balken: dunkler Grund, Füllung mint, geschafft gold; Stufen-Balken `#2f9e44` mit Glanz `#63c96f` auf `#cfc2a6`.
- Spielwelt-Elemente: Quest-Tafeln (3 oben, ab 1.37.0 cremefarben im HUD-Rahmen, Höhe 70px), Tempo-Knopf 62px unten rechts, Ministry-Schild Lilita 15px mit Kontur, leuchtende Münze im Ring, Sprechblase, „Neue Karte!“ mit goldenen Strahlen. Animationen immer mit `prefers-reduced-motion` abschaltbar.
- Noch im alten Papier-Stil (Lukas fragen, ob angleichen): Kauf-Knöpfe am Ministry, Toasts/Hinweise, Level-Schild über Figuren.

## 4b. Match-Spiel „DESERT“: jede Farbe hat eine Aufgabe (Vorschlag Claude, 27.12.2026, gemessen)
- **Grün = du** (Ring, Munition, „Du“), **Rot = Gefahr oder Ziel** (Ring unter dem Gegner, Landekreis), **Gelb = Belohnung** (Manna, Spezialfähigkeit bereit, wichtige Ansagen), **Blau = Brunnen**, **Weiß = deine Zielhilfe**.
- Farbe nie allein: Gefahr ist zusätzlich rot-weiß gestreift, das Ziel hat vier Bögen, du hast einen geschlossenen Ring.
- Boden ruhig und hell (Sand, Pflaster), Hindernisse dunkler und kühler (Fels grau-violett, Mauer Kalkstein), Büsche dunkelgrün mit klarer Kante. Figuren sind immer das Bunteste im Bild.
- Alles, was man treffen oder meiden muss, hat eine dunkle Kante (mindestens 3 : 1 gegen den Boden) und zeigt genau die Fläche, die im Regelkern zählt.
- Sturm: dunkler Staub ohne schwarze Kontur, einzelne Bauschen, oben heller. Nicht heller als der Sand (sonst zieht er den Blick) und ohne Kringel (sah aus wie Zimtschnecken).
- Blinken höchstens dreimal je Sekunde. Prüfen mit `werkzeuge/match/pruefen/farben.mjs` und `farben.py`, auch mit Rot-, Grün- und Blauschwäche. Ziel ist ein Farbabstand von mindestens 20. Wo das nicht geht (Manna auf Sand, Mauer auf Sand, die Figuren untereinander bei Farbschwäche), müssen dunkle Kontur und Form reichen: Stab, Glatze, Mütze, Kopftuch.
- **Menüs** (Wunsch Lukas 27.12.2026: Logo und Menü genretypisch, klar und intuitiv; Aufbau Vorschlag Claude): Gelb = hier geht es weiter (ein Hauptknopf je Bildschirm, unten rechts, am größten), Blau = mit Freunden, Braun = alles andere, Rot = Schließen. Zurück oben links, Hilfe und Kirche oben rechts, deine Figur groß in der Mitte auf dem Steinsockel. Kein Textblock auf dem Startbildschirm, Regeln als vier Bilder hinter „?“.
- **Logo:** `logo.webp` (Schriftzug vor der Sonne, Lilita One in 3D, Gelb nach Orange, dicke dunkle Kontur) und `knopf.webp` (Mose vor Sonnenstrahlen, für die Startseite). Beides, die Sockel-Figuren und `wueste.webp` kommen aus `werkzeuge/match/menuebilder.py` und `menuepacken.py`.
- **Ankündigung** (28.12.2026, `werkzeuge/match/ansagebilder.py` → `ansagepacken.py`): `kampf-*.webp` (Angriffspose von schräg unten), `flut`, `wurf`, `hand`, `krug-gross`, `platsch` (Angriffe groß), `jericho-turm/-wand/-tor.webp` (Mauer von vorne mit Rissen), zusammen 145 KB. Alles eigene Blender-Bilder.

## 5. Seltenheitsstufen (Planung, Lukas 29.11.2026)
Gewöhnlich · Selten (blau `#4a6fd6`, silberblaues Holo) · Sehr Selten (violett `#8a4fd6`, Regenbogen-Holo) · Ultra Selten (ab 0.20.0: Lava – orange/rot glühend, leicht animiert, noch steigerbar; Hintergrund `karten/hintergrund-ultraSelten.webp`, Rahmen vorläufig per CSS) · Episch (ab 0.32.0: Full-Art – Aquarell-Szene über die ganze Karte, Nachtblau-Violett mit warmem Licht, goldener Rahmen mit violetten Steinen, laufender Schimmer + Puls; Text auf halbdurchsichtigen Unterlagen; keine Lichtstrahlen aus dem Himmel) · Legendär (geplant: Full-Art wie Episch, aber deutlich mehr Effekte) · Rainbow. Seltenheit **nicht** über den Rahmen (der zeigt das Karten-Level: Bronze, Silber, Gold, Smaragd, Amethyst, ab ca. Lv. 50 animierter Regenbogen), sondern über Kartenfarbe, Full-Art, Holo.

## 6. Werte auf den Karten (feste Regel, Lukas 29.11.2026)
Immer als Tabelle (`.tcg-tabelle`/`.tt-zeile`: Bezeichnung links Nunito, Wert rechts Lilita, gestrichelte Trennlinien, kein Gitter); jede Karte einer Art mit denselben Zeilen. Ministry-Karten genau 4 Zeilen: Spenden pro Durchlauf · Aktuelle Geschwindigkeit · Aktuelle Spenden pro Sekunde · Bonus durch Kartenlevel (nicht im Durchlauf: „–“, Annahme Claude).

**Fenster und Meldungen (ab 1.38.0, Entwurf B, Lukas):** Grund einfarbig dunkelblau (kein Verlauf), Kopf helles Holz mit normalen runden Ecken und Seil, Tafeln cremefarben mit blau-goldenem Rahmen. Schrift nur die Spielschrift, auf Holz hell mit dunkler Kontur (dunkle Almendra auf Holz: „schlecht lesbar, wirkt random“).
