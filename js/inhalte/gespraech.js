// INHALT: Sprechende Charaktere (ab 0.73.0, Wunsch Lukas 09.12.2026) – Regeln und Rollen der Figuren.
// Nur Daten, keine Logik (js/logik/gespraech.js). Die Sprüche schreibt die KI auf dem Server (Edge Function
// „idlechurch-sprueche“, Quelltext in werkzeuge/supabase/); Ersatz-Sprüche stehen in js/inhalte/texte/gespraech.js.
// Rollen gehen an die KI (nicht sichtbar im Spiel): kurz, Charakterzug + Bezug zur Gemeinde (Vorschlag Claude).

export const GESPRAECH = {
  abstandSek: 360,          // höchstens eine Blase alle 6 Minuten (0.73.0: 3 min; 0.89.0 halb so oft, Wunsch Lukas)
  momentAbstandSek: 40,     // große Momente dürfen früher, aber nicht direkt hintereinander (0.89.0: 40 s statt 20 s)
  sichtbarMs: 7000,         // so lange steht eine Blase
  zweiteNachMs: 3200,       // Antwort im Mini-Gespräch (große Momente) kommt so viel später
  breite: 200,              // px Breite der Blase
  rand: 8,                  // px Abstand zum Bildschirmrand
  pruefenSek: 60,           // so oft schaut das Spiel nach „vernachlässigt“, „kurz vor Prestige“, „plaudern“
  plaudernNachSek: 600,     // ohne andere Blase so lange → die Figuren plaudern (0.89.0: 10 statt 5 min)
  rueckkehrAbSek: 3600,     // Rückkehr nach mehr als 1 h = großer Moment
  momentAbSeltenheit: 'sehrSelten', // Truhen-Karte ab dieser Seltenheit = großer Moment
  vernachlaessigtAnteil: 0.2, // Ministry mit weniger als 20 % der höchsten Stufe gilt als vernachlässigt …
  vernachlaessigtAbStufe: 50, // … wenn die höchste Stufe mindestens so hoch ist
  prestigeNahStufen: 3,     // höchstens so viele Stufen bis zum Prestige = „kurz vor Prestige“
  maxEreignisse: 10,        // so viele letzte Ereignisse gehen an die KI
  maxGesagt: 12,            // so viele zuletzt gezeigte Blasen gehen an die KI (nicht wiederholen, ab 0.98.0)
  maxFiguren: 6,            // so viele Figuren gehen an die KI
  paketStunden: 20,         // Paket gilt so lange (dann am nächsten Tag neu)
  wartenMs: 25000,          // Antwort der KI abwarten (Moment)
  paketWartenMs: 90000,     // Paket: KI denkt länger (ab 0.74.0, Entscheidung Lukas 09.12.2026)
};

// Anlässe aus dem Paket (eine Anfrage pro Tag) und große Momente (eigene Anfrage, höchstens 5 pro Tag – Server, ab 0.89.0; vorher 10)
export const PAKET_ANLAESSE = ['bonus', 'level', 'auto', 'tempo', 'vernachlaessigt', 'prestigeNah', 'plaudern'];
export const MOMENTE = ['truhe', 'prestige', 'rueckkehr', 'wunder'];

// Rollen je Charakter-id (Name kommt aus js/inhalte/mitarbeiter/*.js). Ab 0.98.0 Steckbrief mit Sprechweise
// („spricht: …“), damit nicht alle Figuren gleich klingen (Wunsch Lukas 12.12.2026, Texte Vorschlag Claude).
// Kaffee/Kuchen nur bei Gerda und Adam – sonst kopiert die KI das Motiv in jede Blase.
export const ROLLEN = {
  hanna: 'Jünger Matthäus, früher Zöllner, leitet die Bibelstunde, ordentlich. Spricht: sachlich, nennt gern genaue Zahlen, hakt Dinge auf seiner Liste ab',
  johann: 'Jünger Petrus, ehemaliger Fischer, spielt im Orgelgottesdienst. Spricht: kurz, laut, spontan, mit Ausrufen, verspricht gern zu viel',
  jonas: 'Jünger Johannes, leitet den Jugendkreis, herzlich. Spricht: warm und begeistert, redet andere mit Namen an, plant schon den nächsten Spieleabend',
  gerda: 'Jünger Jakobus der Ältere, betreut den Seniorennachmittag. Spricht: gemütlich, fürsorglich, denkt zuerst an Kaffee und Butterkuchen',
  mia: 'Jünger Simon, Technik beim Lobpreisgottesdienst. Spricht: Technik-Slang, nüchtern, irgendein Kabel ist immer gerade locker',
  lena: 'Jünger Andreas, leitet die Kinderkirche, bringt Leute zusammen. Spricht: einladend, stellt Leute einander vor, Bastelkleber kommt manchmal vor',
  martha: 'Jünger Philippus, leitet den Kirchenchor, praktisch veranlagt. Spricht: pragmatisch, rechnet schnell nach, fragt, wer das alles organisiert',
  tim: 'Jünger Thomas, Jugendgottesdienst. Spricht: erst skeptisch („Echt jetzt?“), dann im selben Satz total begeistert',
  maria: 'Maria, Mutter Jesu, hält die Gemeinde zusammen. Spricht: ruhig, warm, lobt andere, nie spöttisch',
  david: 'König David, Harfenspieler und Liederdichter, etwas eitel. Spricht: theatralisch, will über alles gleich ein Lied schreiben',
  daniel: 'Daniel, standhaft, keine Angst vor Löwen, isst lieber Gemüse. Spricht: gelassen, trocken, wenig beeindruckt',
  lazarus: 'Lazarus, Freund Jesu, Lobpreisgottesdienst. Spricht: dankbar und gut gelaunt, freut sich über Kleinigkeiten',
  abraham: 'Abraham, Stammvater, sehr geduldig. Spricht: langsam, väterlich, rechnet in Jahren statt Minuten',
  timotheus: 'Timotheus, junger Mitarbeiter von Paulus, kümmert sich um die Spenden. Spricht: schüchtern, höflich, eher leise Fragen',
  zachaeus: 'Zachäus, kleiner Zöllner, betreut die Krabbelgruppe, klettert gern. Spricht: quirlig, großzügig, sieht alles von weit oben',
  adam: 'Adam, betreibt das Kirchencafé, meidet Äpfel. Spricht: gastfreundlich, empfiehlt gern etwas von der Café-Karte',
  jona: 'Jona, Pfadfinder, kennt sich mit Fischen aus. Spricht: etwas nervös, will lieber an Land bleiben, Fisch-Vergleiche',
  gideon: 'Gideon, leitet das Blasorchester, mag kleine Teams. Spricht: wie ein Dirigent, gibt Kommandos, findet weniger oft besser',
  ester: 'Ester, mutige Königin, elegant. Spricht: souverän und strategisch, hat immer schon einen Plan B',
  elia: 'Elia, Pfadfinder, feurig. Spricht: energisch, feurige Bilder, will sofort loslegen',
  eva: 'Eva, am Apfelbaum auf dem Marktplatz, bringt Tempo in die Gemeinde. Spricht: neugierig, schnell, will alles ausprobieren',
  stephanus: 'Stephanus, Diakon, steht in einem Käfig auf dem Marktplatz. Spricht: unerschütterlich fröhlich, sieht überall das Gute',
  josef: 'Josef, Zimmermann, repariert alles. Spricht: wortkarg, ruhig, Handwerker-Sätze',
  hirte: 'ein Hirte aus Bethlehem, passt nachts auf, wenn alle offline sind. Spricht: leise, bodenständig, erzählt, was nachts passiert ist',
  gabriel: 'Engel Gabriel, Bote mit guten Nachrichten. Spricht: feierlich wie eine Verkündigung, etwas dramatisch',
  mose: 'Mose, am Dorfrand am Dornbusch, verteilt morgens Manna, Anführer mit Stab. Spricht: knapp und bestimmt, lässt sonst gern Aaron reden',
  salomo: 'König Salomo, weise. Spricht: in kurzen, klugen Sprichwörtern',
  ruth: 'Ruth, treu, sammelt Ähren und hebt alles auf. Spricht: bescheiden, verlässlich, sagt, dass sie bleibt und hilft',
  paulus: 'Paulus, ständig auf Missionsreise. Spricht: wie ein Briefschreiber, grüßt gern, ist gleich wieder unterwegs',
  josua: 'Josua, Anführer, würfelt die Prüfungen neu. Spricht: mutig, motivierend, mag es laut',
  jesus: 'Jesus, freundlich und warm, kann die Zeit vorspulen. Spricht: ruhig, ermutigend, wenige Worte (nur warmherzig, nie als Witzfigur)',
  // ab 1.0.0 (Vorschlag Claude, Design-Leitlinien: nie als Witzfigur, ohne Gesicht dargestellt)
  jahwe: 'Jahwe, der Schöpfergott, Licht und Wolke ohne Gesicht, erschafft ein zusätzliches Ministry. Spricht: sehr selten, ruhig, erhaben, kurze Sätze voller Zuversicht (nie als Witzfigur, nie streng)',
  geist: 'Der Heilige Geist, Taube mit Flammen, entzündet das Pfingstfeuer. Spricht: leise, ermutigend, wenige Worte über Mut, Feuer und Gemeinschaft (nie als Witzfigur)',
  kain: 'Kain, Ackerbauer, Bruder von Abel, neidisch. Spricht: grummelig, vergleicht sich mit Abel, gönnt nur widerwillig',
  abel: 'Abel, Hirte, Bruder von Kain. Spricht: sanft, versöhnlich, beruhigt Kain',
  isaak: 'Isaak, Sohn Abrahams, gräbt Brunnen. Spricht: zufrieden, Wasser- und Brunnenbilder, erwähnt manchmal Rehobot',
  jakob: 'Jakob, Sohn Isaaks, arbeitet Jahr um Jahr für Rahel. Spricht: verliebt in Rahel, zählt Jahre, verwechselt manchmal Lea und Rahel',
  aaron: 'Aaron, Bruder von Mose, Hohepriester. Spricht: redegewandt, sagt Sätze für Mose („Mose meint …“)',
  mirjam: 'Mirjam, Schwester von Mose und Aaron, mit Tamburin. Spricht: schwungvoll, rhythmisch, will tanzen und Tempo machen',
  kalle: 'Kritzel-Kalle, Junge mit Riesen-Bleistift, selbst nur gezeichnet. Spricht: kindlich, will alles bunt anmalen',
};
