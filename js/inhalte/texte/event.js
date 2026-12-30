// INHALT: Texte – Vögel und Events.
// Teil von TEXTE (js/inhalte/texte.js). Nur hier Texte ändern, nirgends sonst.

import weihnachten2026 from './events/weihnachten-2026.js';
import rave2026 from './events/rave-2026.js';
import eisdisco2026 from './events/eisdisco-2026.js';
import kritzel2026 from './events/kritzel-2026.js'; // ab 0.83.0
import dschungel2026 from './events/dschungel-2026.js'; // ab 1.5.0
import goldrausch2026 from './events/goldrausch-2026.js'; // ab 1.10.0
import atlantis2026 from './events/atlantis-2026.js'; // ab 1.11.0
import arche2026 from './events/arche-2026.js'; // ab 1.25.0
import babel2026 from './events/babel-2026.js'; // ab 1.31.0
import david2027 from './events/david-2027.js'; // ab 1.33.0
import speisung2027 from './events/speisung-2027.js'; // ab 1.33.0
import jona2027 from './events/jona-2027.js'; // ab 1.33.0
import josef2027 from './events/josef-2027.js'; // ab 1.34.0
import kana2027 from './events/kana-2027.js'; // ab 1.34.0
import rotesmeer2027 from './events/rotesmeer-2027.js'; // ab 1.34.0
import block2026 from './events/block-2026.js'; // ab 0.90.0 (Dirt-Kirche)

export const TEXTE_EVENT = {
  // Vogel-Update (ab 0.33.0, Wunsch Lukas): Sprechblase beim Antippen eines Vogels in der Spielwelt.
  // Arten fest (Lukas), Funfacts Vorschlag Claude (Lukas passt an), je höchstens ca. 90 Zeichen.
  voegel: {
    label: 'Vogel antippen', // nur für Vorlese-Hilfen (verrät die Art nicht)
    neu: 'NEU!',
    entdeckt: (n, gesamt) => `${n} von ${gesamt} Vogelarten entdeckt`, // steht nur beim ersten Antippen einer Art
    arten: {
      amsel: { name: 'Amsel', fakt: 'Singt oft schon vor Sonnenaufgang – in der Stadt manchmal sogar nachts unter Laternen.' },
      rotkehlchen: { name: 'Rotkehlchen', fakt: 'Sieht niedlich aus, verteidigt sein Revier aber sogar gegen das eigene Spiegelbild.' },
      kohlmeise: { name: 'Kohlmeise', fakt: 'Ihr „Zi-zi-bäh“ ist schon im Januar zu hören – für viele der erste Frühlingsbote.' },
      blaumeise: { name: 'Blaumeise', fakt: 'Sieht UV-Licht: Für andere Blaumeisen leuchtet ihr blauer Scheitel noch viel stärker.' },
      spatz: { name: 'Spatz', fakt: 'Nimmt gern ein Staubbad – Wellness gegen lästige Federmilben.' },
      buchfink: { name: 'Buchfink', fakt: 'Hat Dialekte: Ein Buchfink aus Bayern singt anders als einer von der Küste.' },
      star: { name: 'Star', fakt: 'Ein Stimmenimitator: Er ahmt andere Vögel, Handyklingeln und sogar Alarmanlagen nach.' },
      elster: { name: 'Elster', fakt: 'Erkennt sich im Spiegel – das schaffen sonst fast nur Menschenaffen, Delfine und Elefanten.' },
      eichelhaeher: { name: 'Eichelhäher', fakt: 'Versteckt im Herbst Tausende Eicheln. Die vergessenen? Werden zu neuen Eichen.' },
      buntspecht: { name: 'Buntspecht', fakt: 'Trommelt über zehnmal pro Sekunde – und bekommt davon trotzdem kein Kopfweh.' },
      rauchschwalbe: { name: 'Rauchschwalbe', fakt: 'Fängt Insekten im Flug und trinkt im Tiefflug übers Wasser. Landen? Überbewertet.' },
      weissstorch: { name: 'Weißstorch', fakt: 'Bringt keine Babys – fliegt aber jeden Herbst bis zu 10.000 km nach Afrika.' },
      // ab 0.54.0 (Wunsch Lukas: Papageien und bunte Vögel; Funfacts Vorschlag Claude)
      halsbandsittich: { name: 'Halsbandsittich', fakt: 'Eigentlich aus Indien und Afrika – lebt aber längst wild in Köln, Düsseldorf und Heidelberg.' },
      eisvogel: { name: 'Eisvogel', fakt: 'Stürzt sich kopfüber ins Wasser. Sein Schnabel war Vorbild für japanische Schnellzüge.' },
      allfarblori: { name: 'Allfarblori', fakt: 'Hat eine Pinselzunge: Mit den feinen Borsten schleckt er Nektar und Pollen aus Blüten.' },
      ara: { name: 'Hellroter Ara', fakt: 'Kann über 50 Jahre alt werden – und bleibt seinem Partner meist ein Leben lang treu.' },
      riesentukan: { name: 'Riesentukan', fakt: 'Sein riesiger Schnabel ist federleicht und dient als Klimaanlage: Er gibt Wärme ab.' },
      // ab 0.63.0 (Wunsch Lukas „noch mehr Vögel“; Funfacts Vorschlag Claude)
      ringeltaube: { name: 'Ringeltaube', fakt: 'Bei Noah brachte eine Taube den Ölzweig. Heute holt sie sich lieber Krümel vom Kirchenkaffee.' },
      gruenfink: { name: 'Grünfink', fakt: 'Knackt Sonnenblumenkerne wie nichts – am Futterhaus oft der Chef im Ring.' },
      stieglitz: { name: 'Stieglitz', fakt: 'Heißt auch Distelfink: Er pickt Samen aus Disteln, ohne sich zu stechen.' },
      kleiber: { name: 'Kleiber', fakt: 'Läuft als einziger heimischer Vogel kopfüber den Baumstamm hinunter.' },
      hausrotschwanz: { name: 'Hausrotschwanz', fakt: 'Brütet gern in Nischen von Kirchtürmen und singt schon vor dem ersten Glockenläuten.' },
      zaunkoenig: { name: 'Zaunkönig', fakt: 'Einer der kleinsten Vögel bei uns – singt aber lauter als mancher Posaunenchor.' },
      mauersegler: { name: 'Mauersegler', fakt: 'Lebt fast nur in der Luft: Er frisst, trinkt und schläft sogar im Flug.' },
      turmfalke: { name: 'Turmfalke', fakt: 'Steht im Rüttelflug still in der Luft und sieht sogar die UV-Spuren von Mäusen.' },
      kolkrabe: { name: 'Kolkrabe', fakt: 'Raben brachten dem Propheten Elia Brot. Schlau sind sie bis heute: Sie planen voraus.' },
      wiedehopf: { name: 'Wiedehopf', fakt: 'Sein Nest stinkt mit Absicht – das schreckt Feinde ab. Eine Duftkerze wäre zu einfach.' },
      pirol: { name: 'Pirol', fakt: 'Leuchtend gelb und trotzdem kaum zu sehen: Er versteckt sich ganz oben in den Baumkronen.' },
      bienenfresser: { name: 'Bienenfresser', fakt: 'Fängt Bienen im Flug und reibt den Stachel vor dem Fressen an einem Ast ab.' },
      uhu: { name: 'Uhu', fakt: 'Eine der größten Eulen der Welt – und fliegt dank gezackter Federkanten fast lautlos.' },
      // ab 0.78.0: Nacht- und Dämmerungsvögel (Funfacts Vorschlag Claude; wann sie fliegen, steht bewusst nirgends)
      waldkauz: { name: 'Waldkauz', fakt: 'Das „Hu-hu-huuu“ aus jedem Krimi? Ist fast immer ein Waldkauz.' },
      waldohreule: { name: 'Waldohreule', fakt: 'Die „Ohren“ sind nur Federbüschel. Hören tut sie mit Ohren seitlich am Kopf.' },
      schleiereule: { name: 'Schleiereule', fakt: 'Wohnt gern im Kirchturm – manche nennen sie deshalb Kircheneule.' },
      nachtigall: { name: 'Nachtigall', fakt: 'Kennt über 200 Strophen. Da kann auch der beste Kirchenchor einpacken.' },
      nachtreiher: { name: 'Nachtreiher', fakt: 'Steht stundenlang reglos im Gebüsch – und geht erst später auf Fischfang.' },
      raufusskauz: { name: 'Raufußkauz', fakt: 'Hat gefiederte Füße bis zu den Zehen – quasi eingebaute Hausschuhe.' },
      waldschnepfe: { name: 'Waldschnepfe', fakt: 'Ihre Augen sitzen so weit hinten am Kopf, dass sie fast rundum sieht.' },
      ziegenmelker: { name: 'Ziegenmelker', fakt: 'Soll angeblich Ziegen melken. Tut er nicht – er fängt Motten im Flug.' },
      steinkauz: { name: 'Steinkauz', fakt: 'Heißt wissenschaftlich Athene – nach der griechischen Göttin der Weisheit.' },
      rohrdommel: { name: 'Rohrdommel', fakt: 'Ruft wie ein Nebelhorn, kilometerweit zu hören. Gesehen wird sie fast nie.' },
      triel: { name: 'Triel', fakt: 'Hat riesige gelbe Augen und rennt lieber, als zu fliegen.' },
      sperlingskauz: { name: 'Sperlingskauz', fakt: 'Unsere kleinste Eule: kaum größer als ein Spatz, aber ein mutiger Jäger.' },
      // ab 0.63.0: Event-Vögel (Weihnachten), Funfacts Vorschlag Claude
      gimpel: { name: 'Gimpel', fakt: 'Heißt auch Dompfaff – wohl nach den rot gekleideten Domherren. Im Winter gern am Futterhaus.' },
      bergfink: { name: 'Bergfink', fakt: 'Kommt im Winter aus Skandinavien – manchmal in Schwärmen mit Millionen Vögeln.' },
      seidenschwanz: { name: 'Seidenschwanz', fakt: 'Kommt nur in manchen Wintern aus dem hohen Norden und futtert dann Beeren ohne Ende.' },
      wintergoldhaehnchen: { name: 'Wintergoldhähnchen', fakt: 'Unser kleinster Vogel: wiegt nur etwa 5 g – so viel wie ein Teelöffel Zucker.' },
      schneeammer: { name: 'Schneeammer', fakt: 'Brütet in der Arktis und überwintert an Nord- und Ostsee. Schnee? Kennt sie.' },
      schneeeule: { name: 'Schneeeule', fakt: 'Jagt auch am Tag: Im arktischen Sommer geht die Sonne wochenlang nicht unter.' },
      // ab 0.72.0: Party-Gäste, nur auf der Map der 48h-Events (Funfacts Vorschlag Claude)
      flamingo: { name: 'Flamingo', fakt: 'Rosa wird er durchs Futter: Kleine Krebse färben sein Gefieder. Cool bleibt er von allein.' },
      rosakakadu: { name: 'Rosakakadu', fakt: 'Australiens Partyvogel: Rosakakadus schaukeln kopfüber an Stromleitungen – einfach so.' },
      papageitaucher: { name: 'Papageitaucher', fakt: 'Sein bunter Schnabel leuchtet nur zur Brutzeit – im Winter wird er grau. Der Schal bleibt.' },
      schneegans: { name: 'Schneegans', fakt: 'Fliegt jedes Jahr Tausende Kilometer aus der Arktis in den Süden – in Formation.' },
      kolibri: { name: 'Rubinkehl\u00adkolibri', // weicher Trennstrich: bricht in der Buch-Kachel sauber um
        fakt: 'Schlägt bis zu 50-mal pro Sekunde mit den Flügeln und kann sogar rückwärts fliegen.' },
      pfau: { name: 'Blauer Pfau', fakt: 'Seine Schleppe hat bis zu 200 Federn mit Augenflecken – und er tanzt, um sie zu zeigen.' },
    },
    // ab 0.63.0: Steckbrief im Vogelkunde-Buch (Vorschlag Claude): wissenschaftlicher Name, Größe (Länge), Lebensraum
    steckbrief: {
      amsel: ['Turdus merula', '24–29 cm', 'Gärten, Parks und Wälder'],
      rotkehlchen: ['Erithacus rubecula', '13–14 cm', 'Gärten, Hecken und Wälder'],
      kohlmeise: ['Parus major', '13–15 cm', 'Gärten, Parks und Wälder'],
      blaumeise: ['Cyanistes caeruleus', '10–12 cm', 'Gärten und Laubwälder'],
      spatz: ['Passer domesticus', '14–16 cm', 'Dörfer und Städte'],
      buchfink: ['Fringilla coelebs', '14–16 cm', 'Wälder, Parks und Gärten'],
      star: ['Sturnus vulgaris', '19–22 cm', 'Wiesen, Felder und Städte'],
      elster: ['Pica pica', '40–51 cm', 'Parks, Felder und Städte'],
      eichelhaeher: ['Garrulus glandarius', '32–35 cm', 'Eichen- und Mischwälder'],
      buntspecht: ['Dendrocopos major', '22–23 cm', 'Wälder und Parks'],
      rauchschwalbe: ['Hirundo rustica', '17–19 cm', 'Bauernhöfe, Ställe und Wiesen'],
      weissstorch: ['Ciconia ciconia', '95–110 cm', 'Feuchtwiesen, Dächer im Dorf'],
      halsbandsittich: ['Psittacula krameri', '37–43 cm', 'Stadtparks am Rhein'],
      eisvogel: ['Alcedo atthis', '16–17 cm', 'Klare Bäche und Seen'],
      allfarblori: ['Trichoglossus moluccanus', '25–30 cm', 'Küstenwälder Australiens'],
      ara: ['Ara macao', '81–96 cm', 'Regenwälder Südamerikas'],
      riesentukan: ['Ramphastos toco', '55–65 cm', 'Savannen und Wälder Südamerikas'],
      ringeltaube: ['Columba palumbus', '40–42 cm', 'Parks, Felder und Wälder'],
      gruenfink: ['Chloris chloris', '14–16 cm', 'Gärten und Parks'],
      stieglitz: ['Carduelis carduelis', '12–14 cm', 'Gärten und Brachen mit Disteln'],
      kleiber: ['Sitta europaea', '12–14 cm', 'Laubwälder und Parks'],
      hausrotschwanz: ['Phoenicurus ochruros', '13–15 cm', 'Dörfer, Städte, Kirchtürme'],
      zaunkoenig: ['Troglodytes troglodytes', '9–11 cm', 'Hecken, Gebüsch und Wälder'],
      mauersegler: ['Apus apus', '16–18 cm', 'Städte, Türme und der Himmel'],
      turmfalke: ['Falco tinnunculus', '31–37 cm', 'Felder und Kirchtürme'],
      kolkrabe: ['Corvus corax', '54–67 cm', 'Wälder, Gebirge und Küsten'],
      wiedehopf: ['Upupa epops', '25–29 cm', 'Weinberge und Streuobstwiesen'],
      pirol: ['Oriolus oriolus', '22–25 cm', 'Auwälder und hohe Laubbäume'],
      bienenfresser: ['Merops apiaster', '27–29 cm', 'Kiesgruben und warme Hänge'],
      uhu: ['Bubo bubo', '60–75 cm', 'Felsen, Steinbrüche und Wälder'],
      waldkauz: ['Strix aluco', '37–43 cm', 'Wälder, Parks und alte Friedhöfe'],
      waldohreule: ['Asio otus', '35–37 cm', 'Waldränder und Feldgehölze'],
      schleiereule: ['Tyto alba', '33–39 cm', 'Scheunen, Kirchtürme und Felder'],
      nachtigall: ['Luscinia megarhynchos', '15–17 cm', 'Dichte Hecken und Auwälder'],
      nachtreiher: ['Nycticorax nycticorax', '58–65 cm', 'Ufer mit Büschen und Bäumen'],
      raufusskauz: ['Aegolius funereus', '24–26 cm', 'Nadelwälder im Bergland'],
      waldschnepfe: ['Scolopax rusticola', '33–38 cm', 'Feuchte Laub- und Mischwälder'],
      ziegenmelker: ['Caprimulgus europaeus', '24–28 cm', 'Heiden und lichte Kiefernwälder'],
      steinkauz: ['Athene noctua', '21–23 cm', 'Streuobstwiesen und Kopfweiden'],
      rohrdommel: ['Botaurus stellaris', '69–81 cm', 'Große Schilfgebiete'],
      triel: ['Burhinus oedicnemus', '38–45 cm', 'Kiesflächen und trockene Wiesen'],
      sperlingskauz: ['Glaucidium passerinum', '15–19 cm', 'Nadelwälder im Gebirge'],
      gimpel: ['Pyrrhula pyrrhula', '14–16 cm', 'Wälder und Gärten'],
      bergfink: ['Fringilla montifringilla', '14–16 cm', 'Buchenwälder (Wintergast)'],
      seidenschwanz: ['Bombycilla garrulus', '18–21 cm', 'Taiga (Wintergast)'],
      wintergoldhaehnchen: ['Regulus regulus', '8–10 cm', 'Nadelwälder'],
      schneeammer: ['Plectrophenax nivalis', '15–17 cm', 'Arktis, im Winter an der Küste'],
      schneeeule: ['Bubo scandiacus', '52–71 cm', 'Arktische Tundra'],
      flamingo: ['Phoenicopterus roseus', '120–145 cm', 'Salzseen und Lagunen'],
      rosakakadu: ['Eolophus roseicapilla', '35–38 cm', 'Offenes Land in Australien'],
      papageitaucher: ['Fratercula arctica', '26–29 cm', 'Felsküsten am Nordatlantik'],
      schneegans: ['Anser caerulescens', '65–80 cm', 'Arktische Tundra'],
      kolibri: ['Archilochus colubris', '7–9 cm', 'Gärten Nordamerikas'],
      pfau: ['Pavo cristatus', 'bis 2,3 m mit Schleppe', 'Wälder in Indien'],
    },
  },

  // ab 0.63.0 (Wunsch Lukas): Vogelkunde-Buch – öffnet sich beim Antippen des Erfolgs „Entdeckte Vogelarten“ (Vorschlag Claude)
  vogelbuch: {
    titel: 'Vogelkunde',
    untertitel: 'Gesammelt rund um die Gemeinde',
    fortschritt: (n, gesamt) => `${n} von ${gesamt} entdeckt`,
    aufschlagen: 'Aufschlagen',
    inhalt: 'Inhalt',
    kapitel: { heimisch: 'Heimische Vögel', bunt: 'Bunte Gäste', nacht: 'Nachtaktive Vögel', daemmerung: 'Dämmerungsaktive Vögel', winter: 'Wintergäste', party: 'Party-Gäste' }, // nacht/daemmerung ab 0.78.0 (ohne Hinweis)
    kapitelHinweis: { winter: 'Fliegen nur während des Weihnachts-Events.', party: 'Fliegen nur auf der Map der 48-Stunden-Events.' },
    belohnungen: 'Belohnungen',
    belohnungenUnter: 'Für jede entdeckte Art gibt es Fortschritt beim Erfolg.',
    felder: { latein: 'Wissenschaftlich', groesse: 'Größe', lebensraum: 'Lebensraum', seltenheit: 'Im Spiel', entdeckt: 'Entdeckt am', fakt: 'Wusstest du?' },
    seltenheit: { haeufig: 'Häufig', gelegentlich: 'Gelegentlich', selten: 'Selten', sehrSelten: 'Sehr selten', event: 'Nur im Event' },
    unbekannt: '???',
    unbekanntText: 'Noch nicht entdeckt. Tippe fliegende Vögel an, um sie ins Buch zu bringen.',
    unbekanntEvent: 'Noch nicht entdeckt. Dieser Vogel fliegt nur während des Weihnachts-Events.',
    unbekanntParty: 'Noch nicht entdeckt. Dieser Vogel fliegt nur auf der Map der 48-Stunden-Events.', // ab 0.72.0
    // ab 0.64.0 (Wunsch Lukas): Vogelbuch eines anderen Spielers aus dem Profil, nur zum Anschauen (Vorschlag Claude)
    von: (name) => `Vogelbuch von ${name}`,
    unbekanntFremd: (name) => `${name} hat diesen Vogel noch nicht entdeckt.`,
    ohneDatum: 'vor dem Buch',
    seite: (n, gesamt) => `Seite ${n} / ${gesamt}`,
    zurueck: 'Vorige Seite',
    weiter: 'Nächste Seite',
    zumInhalt: 'Zum Inhalt',
    // ab 0.77.0 (Wunsch Lukas „übersichtlicher“, Vorschlag Claude): Filter und einklappbare Kapitel auf der Inhaltsseite
    filter: { alle: 'Alle', da: 'Gefunden', fehlt: 'Fehlend' },
    filterLeer: 'Keine Vögel in dieser Auswahl.',
    einband: 'Einband', // Zurück-Knopf auf der Inhaltsseite (ab 0.77.0)
    kapitelKlappen: (name, zu) => `${name} ${zu ? 'aufklappen' : 'zuklappen'}`,
    schliessen: 'Schließen',
  },

  // ── EVENTS (ab 0.24.0) ── Vorschlag Claude, von Lukas freigegeben (01.12.2026); Eventseite Absatz 1–2 Formulierung Lukas.
  // Neues Event: Datei in js/inhalte/texte/events/ anlegen (Vorlage kopieren) und hier eintragen, Schlüssel = id aus
  // js/inhalte/events/*.js. Ein wiederholtes Event mit vorlage braucht keinen Eintrag (ab 0.66.0).
  events: {
    'weihnachten-2026': weihnachten2026,
    'rave-2026': rave2026,
    'eisdisco-2026': eisdisco2026,
    'kritzel-2026': kritzel2026,
    'block-2026': block2026,
    'dschungel-2026': dschungel2026,
    'goldrausch-2026': goldrausch2026,
    'atlantis-2026': atlantis2026,
    'arche-2026': arche2026,
    'babel-2026': babel2026,
    'david-2027': david2027,
    'speisung-2027': speisung2027,
    'jona-2027': jona2027,
    'josef-2027': josef2027,
    'kana-2027': kana2027,
    'rotesmeer-2027': rotesmeer2027,
  },
};
