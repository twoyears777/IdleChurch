# Idle Church – Stilrichtlinie für Grafiken

Festgelegt von Lukas am 29.11.2026. **Jede neue Grafik wird direkt in dem Stil gebaut, der zu ihrem Platz gehört.** Es gibt zwei Stile: die **Spielwelt** (flacher Cartoon) und die **Karten- und Objektbilder** (Aquarell mit feiner Tusche). Gibt es Zweifel, welcher Stil gilt, fragt Claude kurz nach.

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
Für die untere Leiste (`ui/leiste-*.webp`, 192 × 192; ersetzen seit 0.14.0 Lukas' Bleistift-Skizzen), den Rangliste-Knopf (`ui/rangliste.webp`) und kleine Spiel-Symbole (`ui/uhr.webp`, `ui/karte.webp`, `ui/level.webp`, `ui/zuruecksetzen.webp`, je 256 × 256). Ab 0.18.1 auch die Spenden-Münze (`ui/spenden.webp`, 512 × 512, Wunsch Lukas: wie der Tempo-Knopf). Ab 0.19.0 die Quest-Symbole (`ui/quest-stufen.webp`, `quest-charakterLevel.webp`, `quest-ministryLevel.webp`, `quest-truhen.webp`, `quest-karren.webp`, je 256 × 256, ein Canva-Bogen mit Tempo-Knopf und Münze als Stilreferenz). Segen und Prestige bleiben Aquarell.
- Dicke Mobile-Game-UI-Icons: flache kräftige Farben, höchstens ein heller Glanzpunkt, sehr dicke dunkelbraune Kontur `#3a2314`, keine Verläufe, keine Schatten, kein Text.
- Farben wie im Shop: Holz-Ocker `#e6a44e`, Gold `#ffd24a`, Mint `#5fd1a0`, Silberblau `#8fb3d9`, gedämpftes Rot, Creme.
- Quelle: ein Canva-Bogen mit allen 9 (Bild `MAHcSjmN_9Y`, Raster 3 × 3 auf Weiß), freigestellt.
- Lieber kein Symbol als ein unnötiges (Lukas, 0.14.0): Ministry-Symbole, Ertrag und Geschwindigkeit nur als Text; die Kopfzeile dagegen nur Symbole ohne Beschriftung.

## Offen
- **Figuren gibt es ab 0.11.0-4 doppelt** (Lukas, 29.11.2026): auf den Karten gemalt (`mitarbeiter/<id>.webp`, Aquarell), in der Spielwelt im flachen Cartoon-Stil (`mitarbeiter/welt/<id>.webp`, ab 0.17.0 960 × 1200 im klaren Stil der Gebäude: kräftige flache Farben, dicke dunkelbraune Kontur, wenige große Formen; freigestellt, Füße unten bündig). Neue Charaktere brauchen beide Versionen.
- **Ab 0.16.0 (Lukas: „genau das wollen wir als Stil“):** alle 13 Gebäude klarer und weniger detailreich – kräftige flache Farben, gleichmäßig dicke dunkelbraune Kontur, wenige große Formen, ovales Rasenstück. Ab 0.16.1 ohne Rasenstück (stehen direkt auf dem Hintergrund) und scharf: höchstens 2 Gebäude pro Canva-Bild (ein Bild hat nur ca. 1776 × 896 px), Bilder `MAHcTJ_CdwM`, `MAHcTCmY-Kk`, `MAHcTD3P0CQ`, `MAHcTIeCnaA`, `MAHcTEzXG7s`, `MAHcTDa7FeU`, `MAHcTLespgQ`.
- **Ministry-Gebäude sind ab 0.11.0-3 im flachen Cartoon-Stil** (Lukas, 29.11.2026): flache Farben, dünne dunkelbraune Kontur, leicht von vorne, jedes auf einem kleinen flachen Rasenstück mit Kontur; freigestellt, unten bündig, 540 × 520. Sie stehen auch auf den Ministry-Karten (vor dem Aquarell-Hintergrund).
