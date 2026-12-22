// INHALT: Texte – Karten, Charaktere, Sammelkarten, Seltenheit, Sammlung.
// Teil von TEXTE (js/inhalte/texte.js). Nur hier Texte ändern, nirgends sonst.
import { dauerText, uhrText } from './hilfen.js';


export const TEXTE_KARTEN = {
  karte: {
    // Tabelle auf der Ministry-Karte (ab 0.18.0, Wunsch Lukas): immer diese 4 Zeilen in dieser Reihenfolge
    tabelleGeschwindigkeit: 'Aktuelle Geschwindigkeit',
    leer: '–', // Wert, wenn das Ministry gerade nicht im Durchlauf ist
    // Fortschrittsbalken unten auf der Ministry-Karte (ab 0.22.0): Text Lukas; 'rahmen' und 'fertig' Vorschlag Claude
    fortschrittLook: 'Neuer Look und Rahmen',
    fortschrittRahmen: 'Neuer Rahmen',
    fortschrittFertig: 'Neuer Look und Rahmen freigeschaltet',
    fortschrittZiel: (level) => `Lv. ${level}`,
    keinBonus: '–',
    geschwindigkeit: 'Geschwindigkeit', // ab 0.7.0 statt „Dauer eines Durchlaufs“ (Lukas, 28.11.2026)
    proSekunde: 'Spenden pro Sekunde',
    faktor: (x) => `×${x}`,
    schliessen: 'Schließen',
    nichtImLauf: 'Du hast diese Karte für diesen Lauf nicht ausgewählt.', // ab 0.38.0 Wortlaut Lukas (vorher „In diesem Lauf nicht dabei“)
  },

  charakter: {
    zustaendig: 'Gehört zu', // steht über dem Ministry-Schildchen (ab 0.18.0 statt „Zuständig für“, ohne „Mitarbeiter“)
    zumMinistry: (ministry) => `${ministry} öffnen`, // für Vorlese-Hilfen
    level: (n) => `Level ${n}`,
    boni: 'Boni',
    ertrag: 'Spenden pro Durchlauf',
    geschwindigkeit: 'Geschwindigkeit',
    faktor: (x) => `×${x}`,
    // Besondere Charaktere ohne eigenes Ministry (ab 0.8.0-3, z. B. Maria)
    alleMinistries: 'alle Ministries',
    alleWirkung: 'Spenden aller Ministries',
    // Segen nach Zeit (ab 0.9.0-6, König David)
    segenBringer: 'bringt Segen',
    zeitSegenWirkung: 'Segen',
    zeitSegenWert: (segen, minuten) => `${segen} alle ${dauerText(minuten)}`,
    zeitSegenNaechster: (sek) => `Nächster Segen in ${uhrText(sek)}`,
    zeitSegenIstBereit: 'Segen ist bereit: über seinem Kopf antippen',
    // Karten nach Zeit (ab 0.10.0-4, Daniel)
    kartenBringer: 'bringt Karten',
    zeitKartenWirkung: 'Gewöhnliche Karten',
    zeitKartenWert: (karten, minuten) => `${karten} alle ${dauerText(minuten)}`,
    zeitKartenNaechster: (sek) => `Nächste Karte in ${uhrText(sek)}`,
    zeitKartenIstBereit: 'Karte ist bereit: über seinem Kopf antippen',
    zeitKartenAusAllen: 'Zufällig aus allen gewöhnlichen Karten, auch aus neuen',
    // Seltene Karten nach Zeit (ab 0.15.0, Abraham)
    zeitKartenWirkungSelten: 'Seltene Karten',
    zeitKartenAusAllenSelten: 'Zufällig aus allen seltenen Karten, auch aus neuen',
    // Bonus auf ein Ministry (ab 0.15.0, Lazarus)
    einWirkung: 'Spenden',
    einWirkungFuer: (name) => `Spenden ${name}`, // ab 0.18.0, Tabellen-Zeile bei Lazarus/Zachäus
    nurInRotation: (name) => `Wirkt, solange ${name} in der Rotation ist`,
    // Bonus auf die Geschwindigkeit (ab 0.20.0, Adam, Jona, Gideon, Elia; Ester auf alle Ministries)
    tempoWirkungFuer: (name) => `Geschwindigkeit ${name}`,
    alleTempoWirkung: 'Geschwindigkeit aller Ministries',
    // ab 0.24.0 (Josef, Hirte) – Vorschlag Claude, von Lukas freigegeben (01.12.2026)
    verstaerktWirkung: (name) => `Bonus von ${name}`,
    verstaerktBringer: (name) => `Verstärkt ${name}`,
    verstaerktFehlt: (name) => `Wirkt, sobald du ${name} hast.`,
    plus: (x) => `+${x}`,
    offlineWirkung: 'Offline-Belohnung',
    offlineAnteil: 'Offline gibt es',
    offlineBringer: 'Offline-Belohnung',
    offlineZeit: 'Offline höchstens', // ab 0.88.1 (Vorschlag Claude)
    prozent: (x) => `${x} %`,
    // Eva (ab 0.21.0): Tempo zum Antippen (Vorschlag Claude)
    evaBringer: 'Tempo zum Antippen',
    evaDauer: 'Dauer',
    evaDauerWert: (minuten) => dauerText(minuten),
    evaFaktor: 'Geschwindigkeit aller Ministries',
    evaAbklingzeit: 'Abklingzeit',
    evaErklaerung: (name) => `${name} auf dem Marktplatz antippen, um das Tempo zu starten`,
    evaIstBereit: 'Bereit: Eva auf dem Marktplatz antippen',
    evaLaeuft: (sek) => `Tempo läuft noch ${uhrText(sek)}`,
    evaWiederBereit: (sek) => `Wieder bereit in ${uhrText(sek)}`,
    // Jesus (ab 0.53.0): Wunder (Vorschlag Claude, sachlich – Design-Leitlinien)
    jesusBringer: 'Zeit vorspulen',
    jesusVorspulen: 'Vorspulen',
    jesusAbklingzeit: 'Abklingzeit',
    jesusErklaerung: (name) => `${name} auf dem Marktplatz antippen: Alle Ministries, Uhren und Truhen laufen, als wäre die Zeit vergangen – mit vollem Ertrag`,
    jesusIstBereit: 'Bereit: Jesus auf dem Marktplatz antippen',
    jesusWiederBereit: (sek) => `Nächstes Wunder in ${uhrText(sek)}`,
    // ab 1.0.0: Jahwe „Es werde …“ und Heiliger Geist „Pfingstfeuer“ (Vorschlag Claude, sachlich – Design-Leitlinien)
    jahweBringer: 'Erschafft ein Ministry',
    jahweErtrag: 'Ertrag des Ministrys',
    jahweErklaerung: (name) => `Spielt ${name} im Durchlauf mit, erschafft er ein zusätzliches Ministry auf einem leuchtenden Platz – außerhalb der 7 Plätze. Bauen und ausbauen wie jedes andere; es zählt nicht fürs Prestige`,
    jahweIstDa: (ministry) => `Erschaffen: ${ministry}`,
    geistBringer: 'Pfingstfeuer',
    // ab 1.23.0 (Vorschlag Claude): Kette mit immer kürzeren Flammen
    geistErtrag: 'Ertrag je Treffer',
    geistErtragWert: (sek) => `${sek} s aller Ministries`,
    geistTreffer: 'Treffer höchstens',
    geistKuerzer: 'Jede Flamme kürzer um',
    geistKuerzerWert: (prozent) => `${prozent} %`,
    geistAbklingzeit: 'Abklingzeit',
    geistErklaerung: (name, sek) => `${name} auf dem Marktplatz antippen: Auf einem Ministry brennt eine Flamme, zuerst ${sek} Sekunden lang. Tippst du sie an, bevor sie erlischt, bekommst du Spenden und sie springt weiter – jedes Mal brennt sie kürzer`,
    geistIstBereit: 'Bereit: Heiligen Geist auf dem Marktplatz antippen',
    geistBrennt: 'Die Flamme brennt!',
    geistWiederBereit: (sek) => `Nächstes Pfingstfeuer in ${uhrText(sek)}`,
    // Mose (ab 0.32.0): Manna am Morgen (Vorschlag Claude)
    mannaBringer: 'Manna am Morgen',
    mannaSegen: 'Segen',
    mannaSpenden: 'Spenden',
    mannaKarten: 'Karten',
    mannaSpanne: (min, max) => `${min}–${max}`,
    mannaSpendenWert: (min, max) => `${dauerText(min)}–${dauerText(max)}`,
    mannaErklaerung: (ab, bis) => `Jeden Morgen von ${ab} bis ${bis} Uhr liegt Manna bei Mose: Segen, Spenden und/oder Karten, jeden Tag anders. Danach verfällt es.`,
    mannaIstBereit: 'Manna liegt bereit: bei Mose antippen',
    mannaAbgeholt: 'Heute schon eingesammelt – morgen ab 4 Uhr wieder',
    mannaFrueh: (ab) => `Ab ${ab} Uhr liegt Manna bei Mose`,
    mannaVorbei: 'Das Manna für heute ist verfallen – morgen ab 4 Uhr wieder',
    // Paulus (ab 0.32.0): Mission – Baukosten-Rabatt und Missionsreise (Vorschlag Claude)
    paulusBringer: 'Missionsreise zum Antippen',
    paulusRabatt: 'Baukosten neuer Ministries',
    paulusRabattWert: (prozent) => `−${prozent} %`,
    paulusReise: 'Missionsreise',
    paulusReiseWert: (minuten) => dauerText(minuten),
    paulusBelohnung: 'Segen nach der Reise',
    paulusBelohnungWert: (min, max) => `${min}–${max}`,
    paulusEpisch: 'Stattdessen epische Karte',
    paulusEpischWert: (chance) => `${chance} %`,
    paulusErklaerung: (name) => `${name} auf dem Marktplatz antippen, um ihn auf Missionsreise zu schicken. Solange er unterwegs ist, gibt es keinen Baukosten-Bonus.`,
    paulusIstDa: 'Da: Baukosten-Bonus wirkt',
    paulusIstUnterwegs: (sek) => `Auf Missionsreise, zurück in ${uhrText(sek)}`,
    paulusIstZurueck: (name) => `Zurück: ${name} auf dem Marktplatz antippen`,
    // Salomo (ab 0.32.0, Vorschlag Claude): Spenden aller Ministries nach der Anzahl verschiedener Karten
    salomoBringer: 'Spenden nach Sammlung',
    salomoProKarte: 'Je verschiedener Karte',
    salomoProKarteWert: (prozent) => `+${prozent} %`,
    salomoKarten: 'Verschiedene Karten',
    salomoWirkung: 'Spenden aller Ministries',
    salomoErklaerung: 'Jede neue Karte in der Sammlung erhöht den Bonus, auch offline',
    // Ruth (ab 0.32.0, Vorschlag Claude): sammelt mit, was man von Hand einsammelt
    ruthBringer: 'sammelt Spenden',
    ruthFaktor: 'Von Hand eingesammelt',
    ruthFaktorWert: (x) => `×${x} dazu`,
    ruthAbklingzeit: 'Abklingzeit',
    ruthAbklingWert: (minuten) => dauerText(minuten),
    ruthErklaerung: (name) => `${name} legt von allem, was du von Hand einsammelst (nicht AUTO, nicht offline), noch einmal etwas zur Seite. ${name} im Dorf antippen, um es abzuholen.`,
    ruthVorrat: (betrag) => `Vorrat: ${betrag} Spenden`,
    ruthIstBereit: (name) => `Sammelt: ${name} im Dorf antippen, um abzuholen`,
    ruthWiederBereit: (sek) => `Sammelt wieder in ${uhrText(sek)}`,
    // Josua (ab 0.32.0; ab 0.35.0 neue Fähigkeit, Vorschlag Claude): Prüfungen neu würfeln oder streichen
    josuaBringer: 'Prüfungen würfeln',
    josuaWuerfeln: 'Neu würfeln',
    josuaWuerfelnWert: (n) => `${n}× pro Durchlauf`,
    josuaStreichen: 'Prüfung streichen',
    josuaStreichenWert: (n) => `${n}× pro Durchlauf`,
    josuaErklaerung: 'Nach dem Prestige darfst du auf der Seite „Neuer Durchlauf“ Prüfungen neu würfeln und später auch ganz streichen.',
    josuaNaechster: (level, was) => `Nächster Kartenbonus auf Level ${level}: ${was}`, // Muster Lukas
    josuaStufe: (wuerfeln, streichen, mauern = 0) => [wuerfeln ? `${wuerfeln}× neu würfeln` : '', streichen ? `${streichen}× streichen` : '', mauern ? `${mauern}× Mauern fallen` : ''].filter(Boolean).join(' · '),
    // ab 0.88.1 (Auswahl Lukas „Streichen + Segen“, Texte Vorschlag Claude): Die Mauern fallen (Jericho)
    josuaMauern: 'Die Mauern fallen',
    josuaMauernWert: (n, segen) => `${n}× pro Durchlauf streichen, +${segen} Segen`,
    josuaKeinBonus: 'Dieses Level bringt keinen neuen Kartenbonus',
    // Kain und Abel (ab 0.57.0, Vorschlag Claude)
    kainBedingung: (name, partner) => `Wirkt nur, wenn ${partner} auch auf dem Feld ist – dann nimmt ${name} ${partner} seine Gabe.`,
    kainOhnePartner: (name, partner) => `${partner} ist nicht auf dem Feld: ${name} bewirkt gerade nichts`,
    abelBedingung: (name, gegner) => `Ist ${gegner} auch auf dem Feld, ruht die Gabe von ${name}.`,
    abelRuht: (name, gegner) => `${gegner} ist auf dem Feld: die Gabe von ${name} ruht`,
    // Isaak (ab 0.57.0, Vorschlag Claude): Brunnen
    brunnenBringer: 'gräbt Brunnen',
    brunnenAlle: 'Neuer Brunnen',
    brunnenAlleWert: (minuten) => `alle ${dauerText(minuten)}`,
    brunnenMax: 'Höchstens',
    brunnenMaxWert: (n) => `${n} pro Durchlauf`,
    brunnenJe: 'Je Brunnen',
    brunnenJeWert: (prozent) => `+${prozent} % Spenden`,
    brunnenGegraben: 'Gegraben',
    brunnenGegrabenWert: (n, max) => `${n} von ${max}`,
    brunnenWirkung: 'Spenden aller Ministries',
    brunnenErklaerung: (name, rehobot) => `Ist ein Brunnen fertig, über dem Kopf von ${name} antippen. Jeder Brunnen bringt in diesem Durchlauf mehr Spenden für alle Ministries. Der ${rehobot}. Brunnen „Rehobot“ zählt doppelt. Im neuen Durchlauf gräbt ${name} von vorn.`,
    brunnenIstBereit: 'Brunnen ist fertig: über seinem Kopf antippen',
    brunnenNaechster: (sek) => `Nächster Brunnen in ${uhrText(sek)}`,
    brunnenAlleFertig: 'Alle Brunnen dieses Durchlaufs sind gegraben',
    // Jakob (ab 0.57.0, Vorschlag Claude): Sieben Jahre für Rahel
    dienstBringer: 'dient für Rahel',
    dienstDauer: 'Ein Dienst',
    dienstDauerWert: (minuten) => dauerText(minuten),
    dienstLea: '1. Dienst: Lea',
    dienstRahel: '2. Dienst: Rahel',
    dienstBelohnung: (segen, karten, selten, epischProzent) => [`${segen} Segen`, karten ? `${karten} ${karten === 1 ? 'Karte' : 'Karten'}` : '', selten ? `${selten} seltene` : '', epischProzent ? `${epischProzent} % episch` : ''].filter(Boolean).join(' + '),
    dienstEpischHinweis: (prozent) => `Rahel bringt außerdem mit ${prozent} % Chance eine epische Karte.`,
    dienstErklaerung: (name) => `${name} dient für Rahel. Nach dem ersten Dienst bekommt er … Lea. Also dient er noch einmal. Danach beginnt alles von vorn.`,
    dienstAlsNaechstes: (wer) => `Als Nächstes: ${wer}`,
    dienstLeaName: 'Lea',
    dienstRahelName: 'Rahel',
    dienstIstBereit: 'Dienst ist vorbei: über seinem Kopf antippen',
    dienstNaechster: (sek) => `Dienst endet in ${uhrText(sek)}`,
    // Familien-Bonus (ab 0.57.0, Vorschlag Claude)
    // ab 0.62.0 je Familie (REGELN.familienBoni): Titel + Text, wenn alle auf dem Feld sind
    familien: {
      erzvaeter: { titel: 'Gott Abrahams, Isaaks und Jakobs', aktiv: 'Familien-Bonus wirkt gerade' },
      geschwister: { titel: 'Mose, Aaron und Mirjam', aktiv: 'Geschwister-Bonus wirkt gerade' }, // Vorschlag Claude, Micha 6,4
    },
    familieBedingung: (titel, namen, prozent) => `${titel}: Sind ${namen} alle auf dem Feld, wirkt die Gabe +${prozent} % stärker.`,
    // Stephanus (ab 0.21.0): Spenden aller Ministries, solange ein Ministry nicht im Durchlauf ist
    ohneWirkung: 'Spenden aller Ministries',
    ohneAktiv: 'Wirkt gerade',
    ja: 'ja',
    nein: 'nein',
    ohneBedingung: (name) => `Wirkt nur, solange ${name} in diesem Durchlauf auf keinem Platz steht`,
    // Spenden nach Zeit (ab 0.18.0, Timotheus)
    spendenBringer: 'bringt Spenden',
    zeitSpendenWirkung: 'Spenden',
    zeitSpendenWert: (hochrechnung, minuten) => `${dauerText(hochrechnung)} alle ${dauerText(minuten)}`,
    zeitSpendenErklaerung: 'So viel, wie alle automatisierten Ministries in dieser Zeit bringen',
    zeitSpendenNaechster: (sek) => `Nächste Spenden in ${uhrText(sek)}`,
    zeitSpendenIstBereit: 'Spenden sind bereit: über seinem Kopf antippen',
    // Tabellen-Zeilen der Charakter-Karten (ab 0.18.0, gleiche Optik wie bei den Ministries)
    tabelleErtrag: 'Spenden pro Durchlauf',
    tabelleGeschwindigkeit: 'Geschwindigkeit',
    schliessen: 'Schließen',
  },

  // Sammelkarten (Ministry- und Charakter-Karten)
  tcg: {
    ministry: 'Ministry',
    mitarbeiter: 'Charakter', // ab 0.18.0 statt „Mitarbeiter“ (Wunsch Lukas)
    levelKurz: 'Lv.',
    nummer: (nr, gesamt) => `${String(nr).padStart(3, '0')}/${String(gesamt).padStart(3, '0')}`,
    fullartHinweis: 'Antippen fürs ganze Bild', // ab 0.58.2 (Vorschlag Claude, Variante 1 von Lukas gewählt)
  },

  seltenheit: {
    gewoehnlich: 'Gewöhnlich',
    selten: 'Selten',
    sehrSelten: 'Sehr Selten', // ab 0.15.0
    ultraSelten: 'Ultra Selten', // ab 0.20.0 (Wunsch Lukas)
    episch: 'Episch', // ab 0.32.0 (Wunsch Lukas)
    legendaer: 'Legendär', // ab 0.53.0 (Wunsch Lukas)
  },

  navigation: {
    zurueckZu: (ziel) => ziel, // Beschriftung des Zurück-Knopfs, z. B. „Karten“ (Pfeil kommt aus dem Design)
  },

  sammlung: {
    titel: 'Karten',
    ministryKarten: 'Ministry-Karten',
    charakterKarten: 'Charakter-Karten',
    // Sortieren und Auf-/Zuklappen (ab 0.10.0-8)
    sortieren: 'Sortieren',
    sortierung: { level: 'Level', seltenheit: 'Seltenheit', nummer: 'Nummer' },
    richtung: { auf: 'aufsteigend', ab: 'absteigend' }, // für Vorlese-Hilfen am Sortier-Knopf
    filter: { verbesserbar: 'Verbesserbar', live: 'Aktuell live', fehlende: 'Nicht gefundene Karten zeigen' }, // ab 0.38.0 (Haken, Wunsch Lukas; Text Vorschlag Claude)
    gruppeKlappen: (name, zu) => `${name} ${zu ? 'aufklappen' : 'zuklappen'}`, // ab 0.38.0, für Vorlese-Hilfen
    aufklappen: 'Aufklappen',
    zuklappen: 'Zuklappen',
    anzahl: (frei, gesamt) => `${frei}/${gesamt}`,
    level: (n) => `Lv. ${n}`,
    verbesserbar: 'Genug Karten für das nächste Level', // für Vorlese-Hilfen am Abzeichen
    karten: (hast, brauchst) => `${hast}/${brauchst}`, // kleiner Kartenbalken unter der Karte
    kartenMax: (hast) => `${hast}`, // höchstes Level: nur noch die Anzahl
    schliessen: 'Schließen',
    // Sammelalbum (ab 0.37.0, Vorschlag Claude)
    reiter: { ministry: 'Ministries', charakter: 'Charaktere' },
    gefunden: (frei, gesamt) => `${frei} von ${gesamt} gefunden`,
    prozent: (p) => `${p}%`,
    levelGesamt: 'Level gesamt',
    bereit: 'Bereit zum Aufsteigen',
    bereitKnopf: (n) => (n === 1 ? '1 Karte kann aufsteigen' : `${n} Karten können aufsteigen`),
    bereitAlle: 'Alle Karten zeigen', // Knopf, solange der Filter „Verbesserbar“ an ist
    sammlerZiel: 'Sammler-Ziel',
    sammlerZielText: (wert, ziel) => `${wert}/${ziel} verschiedene Karten`,
    sammlerAbholen: 'Belohnung abholen!',
    sammlerFertig: 'Alle Sammler-Ziele erreicht',
    komplett: 'Komplett!',
    fehlt: 'Noch nicht gefunden',
    fehltName: (name) => `${name}: noch nicht gefunden`, // Vorlese-Hilfe an der Schatten-Kachel
    fehltFrage: '?',
    max: 'MAX',
    leer: 'Keine Karte passt zum Filter.',
  },
};
