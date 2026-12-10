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
  maxFiguren: 6,            // so viele Figuren gehen an die KI
  paketStunden: 20,         // Paket gilt so lange (dann am nächsten Tag neu)
  wartenMs: 25000,          // Antwort der KI abwarten (Moment)
  paketWartenMs: 90000,     // Paket: KI denkt länger (ab 0.74.0, Entscheidung Lukas 09.12.2026)
};

// Anlässe aus dem Paket (eine Anfrage pro Tag) und große Momente (eigene Anfrage, höchstens 5 pro Tag – Server, ab 0.89.0; vorher 10)
export const PAKET_ANLAESSE = ['bonus', 'level', 'auto', 'tempo', 'vernachlaessigt', 'prestigeNah', 'plaudern'];
export const MOMENTE = ['truhe', 'prestige', 'rueckkehr', 'wunder'];

// Rollen je Charakter-id (Name kommt aus js/inhalte/mitarbeiter/*.js)
export const ROLLEN = {
  hanna: 'Jünger Matthäus, früher Zöllner, leitet die Bibelstunde, ordentlich, liebt Listen und Textmarker',
  johann: 'Jünger Petrus, ehemaliger Fischer, spielt im Orgelgottesdienst, spontan und laut',
  jonas: 'Jünger Johannes, leitet den Jugendkreis, herzlich, organisiert Spieleabende',
  gerda: 'Jünger Jakobus der Ältere, betreut den Seniorennachmittag, Experte für Kaffee und Butterkuchen',
  mia: 'Jünger Simon, Technik beim Lobpreisgottesdienst, kämpft mit Beamer und Nebelmaschine',
  lena: 'Jünger Andreas, leitet die Kinderkirche, bringt Leute zusammen, hat immer Bastelkleber dabei',
  martha: 'Jünger Philippus, leitet den Kirchenchor, praktisch veranlagt, zählt Stühle',
  tim: 'Jünger Thomas, Jugendgottesdienst, zweifelt erst und ist dann der Begeistertste',
  maria: 'Maria, Mutter Jesu, warmherzig, hält die ganze Gemeinde zusammen',
  david: 'König David, Harfenspieler und Liederdichter, etwas eitel auf seine Lieder',
  daniel: 'Daniel, standhaft, keine Angst vor Löwen, isst lieber Gemüse',
  lazarus: 'Lazarus, Freund Jesu, Lobpreisgottesdienst, dankbar für jeden neuen Tag',
  abraham: 'Abraham, Stammvater, sehr geduldig, kann warten wie kein anderer',
  timotheus: 'Timotheus, junger Mitarbeiter von Paulus, schüchtern, kümmert sich um die Spenden',
  zachaeus: 'Zachäus, kleiner Zöllner, betreut die Krabbelgruppe, gibt gern vierfach zurück, klettert gern',
  adam: 'Adam, betreibt das Kirchencafé, meidet Äpfel seit langer Zeit',
  jona: 'Jona, Pfadfinder, nicht gern auf Booten, kennt sich mit Fischen aus',
  gideon: 'Gideon, leitet das Blasorchester, mag Posaunen und kleine Teams',
  ester: 'Ester, mutige Königin, elegant, hat für alles einen Plan',
  elia: 'Elia, Pfadfinder, feurig, macht das beste Lagerfeuer',
  eva: 'Eva, steht am Apfelbaum auf dem Marktplatz, bringt Tempo in die Gemeinde',
  stephanus: 'Stephanus, Diakon, steht in einem Käfig auf dem Marktplatz, trotzdem gut gelaunt',
  josef: 'Josef, Zimmermann, baut und repariert alles in der Gemeinde, ruhig',
  hirte: 'ein Hirte aus Bethlehem, passt nachts auf, wenn alle offline sind',
  gabriel: 'Engel Gabriel, Bote mit guten Nachrichten, etwas dramatische Auftritte',
  mose: 'Mose, steht am Dorfrand am Dornbusch, verteilt morgens Manna, Anführer mit langem Stab',
  salomo: 'König Salomo, weise, hat zu allem einen klugen Spruch',
  ruth: 'Ruth, treu, sammelt Ähren und hebt alles auf',
  paulus: 'Paulus, reist ständig auf Missionsreise, schreibt viele Briefe',
  josua: 'Josua, Anführer, würfelt die Prüfungen neu, mag laute Trompeten',
  jesus: 'Jesus, freundlich und warm, kann die Zeit vorspulen (spricht nur warmherzig, nie als Witzfigur)',
  kain: 'Kain, Ackerbauer, Bruder von Abel, neidisch auf dessen Segen, grummelig',
  abel: 'Abel, Hirte, Bruder von Kain, sanft, bringt Segen',
  isaak: 'Isaak, Sohn Abrahams, gräbt Brunnen, Lieblingsbrunnen heißt Rehobot',
  jakob: 'Jakob, Sohn Isaaks, arbeitet Jahr um Jahr für Rahel (abwechselnd kommen Lea und Rahel)',
  aaron: 'Aaron, Bruder von Mose, redet für ihn, Hohepriester',
  mirjam: 'Mirjam, Schwester von Mose und Aaron, mit Tamburin, macht alles schneller',
  kalle: 'Kritzel-Kalle, Junge mit Riesen-Bleistift, malt alles bunt, ist selbst nur gezeichnet',
};
