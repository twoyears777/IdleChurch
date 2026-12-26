> **Veraltet (26.12.2026):** Lukas will es einfacher: Manna sammeln, stärker werden, der Letzte gewinnt. Aktueller Plan: https://claude.ai/artifact/1dt4YuUgyTzSLfSLAQdqQU

# Entwurf „Schäfchen klauen“ (Arbeitstitel) – Spielprinzip

Stand 26.12.2026. Entwurf von Claude auf Wunsch von Lukas, **noch kein Go, nichts gebaut**. Alle Zahlen sind Startwerte (Vorschlag Claude) und ungetestet.

Woher eine Begründung kommt: **[L]** Lukas · **[R]** Recherche (Quellen unten; gelesen wurden Zusammenfassungen, nicht die ganzen Texte) · **[S]** steht schon so im Spiel oder in seinen Leitlinien · **[A]** Annahme von Claude, muss der Prototyp zeigen.

## In einem Satz
Sammle in 2 Minuten mehr Schafe ein als die anderen und bring sie in deinen Stall, bevor dir jemand die Herde auseinanderrempelt.

Die eine Entscheidung, um die sich alles dreht: **Jetzt heim oder noch ein paar mitnehmen?**

## So läuft ein Match
1. **0:00** Vier Hirten starten an ihren Ställen in den Ecken. Überall laufen Schafe.
2. Du läufst durch Schafe durch, sie schließen sich dir an.
3. Im Stall werden sie zu Punkten. Unterwegs kann man sie dir abjagen.
4. **0:40 und 1:10** Das verlorene Schaf taucht in der Mitte auf. Alle wollen hin.
5. **1:30** Finale: Abliefern zählt doppelt.
6. **2:00** Schluss. Was nicht im Stall ist, zählt nicht.

## Jede Mechanik und warum

### Steuerung
| Mechanik | Genau | Warum so |
|---|---|---|
| Laufen | Daumen irgendwo auflegen und ziehen | Der Steuerknopf entsteht unter dem Daumen, man muss nicht hinschauen. Archero macht es genauso [R] |
| Rempler | Daumen loslassen = kurzer Stoß in Laufrichtung, 3 s Ladezeit | Ein Finger kann alles, kein zweiter Knopf. Gutes Timing ist das, was man lernen kann [R: leicht rein, schwer zu meistern]. Ob Loslassen besser ist als ein Knopf, testen wir [A] |
| Danebenrempeln | 0,6 s langsam | Sonst rempelt man einfach dauernd. So ist jeder Stoß eine Wette [A] |

### Schafe
| Mechanik | Genau | Warum so |
|---|---|---|
| Einsammeln | Berühren reicht | In Sekunden kapiert [R] |
| Lockere Herde | Die Schafe laufen als Haufen um dich herum, keine Schlange | Die Schlange fand Lukas komisch [L]. Man sieht trotzdem sofort, wer viel dabeihat |
| Bonus je Schaf | Rempler reicht je Schaf 4 % weiter, höchstens +40 % | Jedes Schaf fühlt sich sofort gut an [L] |
| Preis je Schaf | Je Schaf 2 % langsamer, höchstens −20 % | Sonst gewinnt, wer einmal vorne liegt. Ein Vorteil, der sich selbst verstärkt, entscheidet Runden zu früh [R] |
| Nachschub | Höchstens 24 freie Schafe, etwa 1 neues pro Sekunde | Nie Leerlauf, aber um gute Stellen gibt es Streit [A]. Die Grenze schont auch das iPhone |

### Klauen
| Mechanik | Genau | Warum so |
|---|---|---|
| Treffer | Der Getroffene verliert die **halbe** Herde, aufgerundet | Tut weh, aber du bist nicht raus. Bei Gem Grab verliert man alles [R]; für 2 Minuten allein ist mir das zu hart [A] |
| Schafe spritzen auseinander | Sie gehören erst mal niemandem | Es entsteht ein Gewusel, in dem auch der Dritte zuschlagen kann. Und du kannst dir welche zurückholen |
| Schutz | 1,5 s nach einem Treffer unverwundbar | Zwei Gegner sollen dich nicht festhalten können |
| Kein Leben, kein Tod | Niemand scheidet aus | Zuschauen ist Langeweile. Passt auch zum Thema |

### Abliefern
| Mechanik | Genau | Warum so |
|---|---|---|
| Punkte erst im Stall | 1 Schaf = 1 Punkt, Abgeliefertes ist sicher | Macht aus Sammeln eine Wette. Das ist der Kern [R: Agar.io, Gem Grab] |
| Große Herde lohnt | Ab 5 Schafen +2, ab 10 +8, ab 15 +18 Punkte | Ohne Bonus wäre ständiges Heimlaufen immer richtig, und die Entscheidung wäre weg |
| Reinlaufen | Schafe hüpfen einzeln rein, 0,1 s je Schaf, Ton wird höher | Der Belohnungsmoment. Rückmeldung spürbar, aber nicht übertrieben [R] |
| Stall ist geschützt | Im eigenen Kreis kann dich keiner rempeln | Sonst lauert jeder nur vor dem Stall |

### Spannungsbogen
| Mechanik | Genau | Warum so |
|---|---|---|
| Das verlorene Schaf | Kommt 2×, 3 s vorher angekündigt, 5 Punkte | Holt alle in die Mitte, damit garantiert was passiert. Thema aus Lukas 15, spielerisch statt aufgesetzt [L: Bibel ernst nehmen, nicht cringe] |
| Finale | Letzte 30 s doppelt | Man kann hinten liegen und noch gewinnen. Clash Royale zieht am Ende auch an [R] |
| Harter Schluss | Schafe unterwegs = 0 Punkte | Macht echte „Boah, fast!“-Momente [R]. **Regel:** knapp muss echt sein, wir tricksen nie an Ergebnis oder Anzeige |
| 2 Minuten | Plus 3 s Countdown | Kurz genug für „eins geht noch“. Clash Royale liegt bei etwa 3 Minuten [R] |
| Krone | Wer führt, trägt sie sichtbar | Alle wissen, wen sie jagen müssen. Bremst den Ersten, ohne dass das Spiel schummelt |

### Danach
| Mechanik | Genau | Warum so |
|---|---|---|
| „Nochmal“ | Nach höchstens 2 s antippbar, liegt unter dem Daumen | Jede Sekunde Warten ist ein Grund aufzuhören [A] |
| Ein Satz | „Dir fehlten 3 Punkte auf Anna“ | Ein erreichbares Ziel statt einer nackten Zahl [R: Können spüren] |

## Gegner
- **3 Bots, offen als Bots gekennzeichnet.** Heimliche Bots nehmen Spieler übel [R].
- Drei Typen: **Sammler** (geht dir aus dem Weg, liefert oft ab), **Rempler** (jagt die größte Herde), **Zocker** (sammelt riesig, liefert spät). Grund: Man lernt, sie zu lesen, und das ist das Können gegen Bots.
- Sie spielen nach denselben Regeln wie du und werden mit deinem Können besser.

## Miteinander, auch wenn gerade keiner online ist
- **Herde des Tages:** Alle bekommen am selben Tag dieselbe Karte, dieselben Schafe und dieselben Bots. Beliebig viele Versuche, der beste zählt. Grund: Highscores ziehen bei uns schon [L], und der Vergleich ist fair.
- **Herausforderung per Link:** „Ich hab 64, schaffst du mehr?“ Der Freund landet ohne Konto direkt im selben Match. Grund: Es ist eine Webseite, das ist unser Vorteil [L].
- **Live gegeneinander:** erst Stufe 3, zuerst nur per Einladung. Freie Plätze füllen Bots.

## Figuren
Jede Figur hat **genau eine** Fähigkeit. Nach 8 eingesammelten Schafen ist sie geladen, der nächste Rempler löst sie aus. Kein weiterer Knopf nötig.

| Figur | Fähigkeit | Spielgefühl |
|---|---|---|
| Hirtenjunge (hat jeder) | Rempler lädt sofort neu | einfach, nie schlecht |
| Mose | Hinterlässt 3 s eine Wasserwand | Wege abschneiden |
| Jakob | Bekommt die geklauten Schafe direkt | Dieb. Der hat schon seinen Bruder ausgetrickst |
| Isaak | Setzt einen Brunnen, der 4 s Schafe anlockt | Sammler |
| Paulus | Sehr weiter Stoß | immer auf Reisen |

- **Nur episch und legendär** [L]: kleine Auswahl, jede Figur klar anders.
- **Kartenlevel zählen nicht.** Sonst verliert ein neuer Freund jedes Match. Karten geben Abwechslung, keine Übermacht.
- **Jesus, Heiliger Geist und Jahwe rempeln und klauen nicht.** Die Leitlinien wollen sie würdevoll [S], und Jesus als Schafdieb wäre das Gegenteil vom guten Hirten (Johannes 10). Stattdessen spielt man den Hirtenjungen **mit Beistand**, der seine Fähigkeit ersetzt:
  - Jesus: bringt nach einem Treffer verlorene Schafe zurück.
  - Heiliger Geist: Rückenwind, kurz schneller.
  - Jahwe: ein Lichtkreis schützt kurz die Herde.

## Rainbow-Karte
Langes Ziel über viele Wochen, nur durch Spielen, nicht durch Glück. Der genaue Weg kommt erst, wenn der Kern Spaß macht. Belohnungen müssen in den Balancing-Chat.

## Grafik
- Muss nicht perfekt sein, aber **lesbar**: eigene Farbe je Hirte, Herdengröße auf einen Blick.
- Was von Anfang an stimmen muss, ist das **Gefühl**: sofortige Reaktion, kurzer Ruck beim Treffer, Blöken, der Ablieferton.
- Technik wie „Dem Stern nach“ (gerenderte Bilder auf Canvas), wegen der iPhone-Abstürze sparsam.

## Bauen in Stufen
1. **Kern:** eine Karte, Hirtenjunge, 3 Bots, einfache Grafik, nur für Tester. **Keine Belohnung**, sonst testen wir die Belohnung und nicht den Spaß.
2. **Hook:** Herde des Tages, Link, die Figuren, schöne Grafik.
3. **Live:** Spielräume per Einladung über einen eigenen Spielserver (Kandidat: Cloudflare Durable Objects, gibt es auch im Gratis-Tarif [R]). Erst danach Trophäenleiter.

**Weiter nach Stufe 1 nur, wenn** mindestens die Hälfte der Tester beim ersten Mal 5 Matches oder mehr spielt und am nächsten Tag von selbst wiederkommt. Sonst Kern ändern oder wegwerfen.

## Größte Risiken
1. **Bots sind langweilig.** Dann trägt das Spiel ohne Live-Gegner nicht. Zeigt Stufe 1.
2. **Loslassen löst aus Versehen aus.** Ausweichplan: ein Knopf.
3. **Nähe zu Squad Busters:** Auch dort lief ein Trupp mit, und das Spiel wurde eingestellt. Kritiker nannten zu wenig Lernkurve [R]. Bei uns muss Können aus Rempler-Timing und Heimweg-Entscheidung kommen.

## Quellen
- Clash Royale: https://en.wikipedia.org/wiki/Clash_Royale
- Gem Grab: https://brawlstars.fandom.com/wiki/Gem_Grab
- Brawl Stars (leicht rein, schwer zu meistern): https://www.pocketgamer.biz/frank-keienburg-brawl-stars-game-lead-on-supercellian-culture-and-what-other-platforms-can-learn-from-mobile
- Archero-Steuerung: https://www.deconstructoroffun.com/blog/2019/8/9/why-archero-banked-25m-but-leaves-25m-hanging-hlx9n
- Agar.io/Slither.io: https://www.gameskinny.com/opinion/why-are-io-games-so-popular/
- Knappes Scheitern (Candy Crush, 60 Spieler): https://www.ncbi.nlm.nih.gov/pmc/articles/PMC5445157/
- Können, Freiheit, Miteinander: https://www.doi.org/10.1007/S11031-006-9051-8
- Dosierte Effekte (rund 3.000 Leute): https://www.x-mol.com/paper/1307980428882448384
- Selbstverstärkende Vorteile: https://code.tutsplus.com/the-snowball-effect-and-how-to-avoid-it-in-game-design--cms-21892a
- Bots in der Spielersuche: https://naavik.co/digest/guide-to-matchmaking/ · Ärger über Bots: https://pcgamer.com/naraka-bladepoint-bots
- Squad Busters: https://www.deconstructoroffun.com/blog/2024/5/26/squad-busters-supercell-hits-the-apex-or-spins-off-track
- Durable Objects: https://developers.cloudflare.com/changelog/2025-04-07-durable-objects-free-tier
